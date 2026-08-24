export type BadgeTone = "success" | "warning" | "danger" | "neutral" | "info";

export interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

/**
 * Centralized status -> (label, tone) mapping so Vietnamese copy and badge
 * colors for a given status code are defined exactly once.
 */
export const ACCOUNT_STATUS_MAP: Record<string, StatusMeta> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  LOCKED: { label: "Đã khóa", tone: "danger" },
  SUSPENDED: { label: "Tạm ngưng", tone: "warning" },
  PROVISIONING: { label: "Đang khởi tạo", tone: "info" },
  FAILED: { label: "Khởi tạo thất bại", tone: "danger" },
};

export const SCHOOL_STATUS_MAP: Record<string, StatusMeta> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  INACTIVE: { label: "Ngừng hoạt động", tone: "neutral" },
  ARCHIVED: { label: "Đã lưu trữ", tone: "neutral" },
};

export const CLASS_STATUS_MAP: Record<string, StatusMeta> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  ARCHIVED: { label: "Đã lưu trữ", tone: "neutral" },
};

export const COURSE_STATUS_MAP: Record<string, StatusMeta> = {
  NOT_STARTED: { label: "Chưa bắt đầu", tone: "neutral" },
  IN_PROGRESS: { label: "Đang học", tone: "info" },
  COMPLETED: { label: "Hoàn thành", tone: "success" },
};

export const ASSIGNMENT_STATUS_MAP: Record<string, StatusMeta> = {
  TODO: { label: "Cần làm", tone: "warning" },
  IN_PROGRESS: { label: "Đang làm", tone: "info" },
  COMPLETED: { label: "Đã hoàn thành", tone: "success" },
};

export const APPLICATION_STATUS_MAP: Record<string, StatusMeta> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  INACTIVE: { label: "Ngừng hoạt động", tone: "neutral" },
};

export const GOOGLE_WORKSPACE_STATUS_MAP: Record<string, StatusMeta> = {
  PENDING: { label: "Đang chờ", tone: "neutral" },
  PROVISIONING: { label: "Đang cấp phát", tone: "info" },
  ACTIVE: { label: "Hoạt động", tone: "success" },
  SUSPENDED: { label: "Đã tạm khóa", tone: "warning" },
  FAILED: { label: "Thất bại", tone: "danger" },
  DEPROVISIONED: { label: "Đã hủy", tone: "neutral" },
};

export const ORG_UNIT_STATUS_MAP: Record<string, StatusMeta> = {
  NOT_CONFIGURED: { label: "Chưa cấu hình", tone: "neutral" },
  PENDING: { label: "Đang chờ", tone: "neutral" },
  PROCESSING: { label: "Đang xử lý", tone: "info" },
  RETRYING: { label: "Đang thử lại", tone: "warning" },
  SUCCESS: { label: "Đã tạo", tone: "success" },
  FAILED: { label: "Thất bại", tone: "danger" },
};

export const IMPORT_ROW_STATUS_MAP: Record<string, StatusMeta> = {
  SUCCESS: { label: "Thành công", tone: "success" },
  DUPLICATE: { label: "Trùng lặp", tone: "warning" },
  FAILED: { label: "Thất bại", tone: "danger" },
};

export const INTEGRATION_TYPE_LABEL: Record<string, string> = {
  ICHI_NATIVE: "ICHI Native",
  OIDC: "OIDC",
  SAML: "SAML",
  GOOGLE: "Google",
  MICROSOFT: "Microsoft",
  REST_API: "REST API",
  LTI: "LTI",
  EXTERNAL_LINK: "Liên kết ngoài",
};

export function resolveStatus(map: Record<string, StatusMeta>, status: string): StatusMeta {
  return map[status] ?? { label: status, tone: "neutral" };
}
