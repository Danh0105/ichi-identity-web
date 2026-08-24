import { env } from "@/config/env";
import { ApiError } from "./api-error";
import type { ApiFailure, ApiPaginationMeta, ApiResponse, PaginatedData } from "@/types/api";

const REQUEST_TIMEOUT_MS = 15000;

type TokenProvider = () => string | undefined;
/** Returns true if the token was refreshed and the original request should retry. */
type UnauthorizedHandler = () => Promise<boolean>;
type SessionExpiredHandler = () => void;

let tokenProvider: TokenProvider = () => undefined;
let unauthorizedHandler: UnauthorizedHandler = async () => false;
let sessionExpiredHandler: SessionExpiredHandler = () => {};

/** Wired up once by the auth provider so the client never imports auth directly. */
export function configureApiClient(options: {
  getToken: TokenProvider;
  onUnauthorized: UnauthorizedHandler;
  onSessionExpired: SessionExpiredHandler;
}) {
  tokenProvider = options.getToken;
  unauthorizedHandler = options.onUnauthorized;
  sessionExpiredHandler = options.onSessionExpired;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  /** Skip the Authorization header for public/unauthenticated calls. */
  skipAuth?: boolean;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = new URL(`${env.apiUrl}${path.startsWith("/") ? path : `/${path}`}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      const isBlankString = typeof value === "string" && value.trim() === "";
      if (value !== undefined && value !== null && !isBlankString) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

interface Envelope<T> {
  data: T;
  meta?: ApiPaginationMeta;
}

async function performRequestEnvelope<T>(
  path: string,
  options: RequestOptions,
  isRetry: boolean,
): Promise<Envelope<T>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  if (options.signal) {
    options.signal.addEventListener("abort", () => controller.abort());
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (!options.skipAuth) {
    const token = tokenProvider();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError({ code: "TIMEOUT", message: "Yêu cầu quá thời gian chờ.", status: 0 });
    }
    throw new ApiError({ code: "NETWORK_ERROR", message: "Không thể kết nối máy chủ.", status: 0 });
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 401 && !options.skipAuth && !isRetry) {
    const refreshed = await unauthorizedHandler();
    if (refreshed) {
      return performRequestEnvelope<T>(path, options, true);
    }
    sessionExpiredHandler();
    throw new ApiError({ code: "UNAUTHORIZED", message: "Phiên đăng nhập đã hết hạn.", status: 401 });
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const failure = payload as { error?: { code?: string; message?: string; details?: Record<string, unknown> } } | undefined;
    throw new ApiError({
      code: failure?.error?.code ?? "UNKNOWN_ERROR",
      message: failure?.error?.message ?? `Yêu cầu thất bại (${response.status}).`,
      details: failure?.error?.details,
      status: response.status,
    });
  }

  const body = payload as ApiResponse<T> | undefined;
  if (body && typeof body === "object" && "success" in body) {
    if (body.success) {
      return { data: body.data, meta: body.meta };
    }
    throw new ApiError({
      code: body.error.code,
      message: body.error.message,
      details: body.error.details,
      status: response.status,
    });
  }

  return { data: payload as T };
}

/** Unwraps to just `data` — use for single-resource endpoints and non-paginated lists. */
async function performRequest<T>(path: string, options: RequestOptions, isRetry: boolean): Promise<T> {
  const envelope = await performRequestEnvelope<T>(path, options, isRetry);
  return envelope.data;
}

/**
 * For paginated list endpoints. The backend's envelope puts pagination info
 * in `meta`, as a sibling of `data` (which is the flat array) — NOT nested
 * inside `data`. This combines them into the `PaginatedData<T>` shape the
 * rest of the app expects (`{items, page, limit, total, totalPages}`).
 */
async function performPaginatedRequest<T>(
  path: string,
  options: RequestOptions,
): Promise<PaginatedData<T>> {
  const envelope = await performRequestEnvelope<T[]>(path, options, false);
  const meta = envelope.meta;
  return {
    items: envelope.data ?? [],
    page: meta?.page ?? 1,
    limit: meta?.limit ?? envelope.data?.length ?? 0,
    total: meta?.total ?? envelope.data?.length ?? 0,
    totalPages: meta?.totalPages ?? 1,
  };
}

export const apiClient = {
  get<T>(path: string, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performRequest<T>(path, { ...options, method: "GET" }, false);
  },
  getPaginated<T>(path: string, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performPaginatedRequest<T>(path, { ...options, method: "GET" });
  },
  post<T>(path: string, body?: unknown, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performRequest<T>(path, { ...options, method: "POST", body }, false);
  },
  put<T>(path: string, body?: unknown, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performRequest<T>(path, { ...options, method: "PUT", body }, false);
  },
  patch<T>(path: string, body?: unknown, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performRequest<T>(path, { ...options, method: "PATCH", body }, false);
  },
  delete<T>(path: string, options: Omit<RequestOptions, "method" | "body"> = {}) {
    return performRequest<T>(path, { ...options, method: "DELETE" }, false);
  },
  async upload<T>(path: string, formData: FormData): Promise<T> {
    const token = tokenProvider();
    const response = await fetch(buildUrl(path), {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    });

    const payload = (await response.json().catch(() => undefined)) as ApiResponse<T> | undefined;

    if (!response.ok || !payload?.success) {
      const errorPayload = payload as ApiFailure | undefined;
      throw new ApiError({
        code: errorPayload?.error.code ?? "UPLOAD_FAILED",
        message: errorPayload?.error.message ?? "Tải tệp lên thất bại.",
        status: response.status,
      });
    }

    return payload.data;
  },
};
