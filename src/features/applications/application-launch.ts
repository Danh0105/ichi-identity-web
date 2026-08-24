import { isApiError, toUserMessage } from "@/services/api/api-error";
import type { ApplicationLaunchResult } from "@/types/application";

const SAML_CONFIGURATION_TERMS = [
  "saml",
  "idp-initiated",
  "sp-initiated",
  "identity provider",
  "service provider",
  "entity id",
  "relaystate",
  "not configured",
  "configuration",
];

export function toApplicationLaunchErrorMessage(error: unknown): string {
  if (!isApiError(error)) return toUserMessage(error);

  const message = error.message.toLowerCase();
  if (error.status === 400 && message.includes("requires a school email address")) {
    return "Tài khoản chưa có email trường. Vui lòng liên hệ quản trị viên nhà trường.";
  }
  if (error.status === 400 && message.includes("email domain is not allowed")) {
    return "Tên miền email của tài khoản chưa được nhà trường cho phép sử dụng Canva.";
  }
  if (error.status === 400 && SAML_CONFIGURATION_TERMS.some((term) => message.includes(term))) {
    return "Canva SSO chưa được quản trị viên cấu hình hoàn tất.";
  }
  if (error.status === 403) {
    return "Bạn chưa được cấp quyền sử dụng ứng dụng này.";
  }
  if (error.status === 501) {
    return "Loại tích hợp này chưa được hệ thống hỗ trợ.";
  }
  return toUserMessage(error);
}

interface AssignableLocation {
  assign: (url: string) => void;
}

interface ReservedLaunchWindow {
  close: () => void;
  location: AssignableLocation;
}

export type LaunchNavigationOutcome = "NAVIGATED" | "POPUP_BLOCKED" | "UNSUPPORTED";

export function applyApplicationLaunchNavigation(
  result: ApplicationLaunchResult,
  reservedTab: ReservedLaunchWindow | null,
  currentLocation: AssignableLocation,
): LaunchNavigationOutcome {
  if (result.launchMethod === "REDIRECT") {
    reservedTab?.close();
    currentLocation.assign(result.redirectUrl);
    return "NAVIGATED";
  }
  if (result.launchMethod === "NEW_TAB") {
    if (!reservedTab) return "POPUP_BLOCKED";
    reservedTab.location.assign(result.redirectUrl);
    return "NAVIGATED";
  }

  reservedTab?.close();
  return "UNSUPPORTED";
}
