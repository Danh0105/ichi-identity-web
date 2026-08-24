export interface ApiErrorDetails {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  status: number;
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: Record<string, unknown>;

  constructor({ code, message, status, details }: ApiErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Maps a raw fetch/network failure to a friendly Vietnamese message. */
export function toUserMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.status === 0) return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng.";
    if (error.status === 401) return "Phiên đăng nhập đã hết hạn.";
    if (error.status === 403) return "Bạn không có quyền thực hiện thao tác này.";
    if (error.status === 404) return "Không tìm thấy dữ liệu.";
    return error.message || "Có lỗi xảy ra. Vui lòng thử lại.";
  }
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}
