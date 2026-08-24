import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/api/api-error";
import {
  applyApplicationLaunchNavigation,
  toApplicationLaunchErrorMessage,
} from "./application-launch";

describe("toApplicationLaunchErrorMessage", () => {
  it.each([
    [
      new ApiError({ code: "EMAIL_REQUIRED", message: "SAML requires a school email address", status: 400 }),
      "Tài khoản chưa có email trường. Vui lòng liên hệ quản trị viên nhà trường.",
    ],
    [
      new ApiError({ code: "DOMAIN", message: "Email domain is not allowed", status: 400 }),
      "Tên miền email của tài khoản chưa được nhà trường cho phép sử dụng Canva.",
    ],
    [
      new ApiError({ code: "SAML_CONFIG", message: "SAML client is not configured", status: 400 }),
      "Canva SSO chưa được quản trị viên cấu hình hoàn tất.",
    ],
    [
      new ApiError({ code: "FORBIDDEN", message: "Forbidden", status: 403 }),
      "Bạn chưa được cấp quyền sử dụng ứng dụng này.",
    ],
    [
      new ApiError({ code: "NOT_IMPLEMENTED", message: "Not implemented", status: 501 }),
      "Loại tích hợp này chưa được hệ thống hỗ trợ.",
    ],
  ])("maps launch errors to actionable messages", (error, expected) => {
    expect(toApplicationLaunchErrorMessage(error)).toBe(expected);
  });
});

describe("applyApplicationLaunchNavigation", () => {
  it("uses the backend URL for a current-tab redirect", () => {
    const currentAssign = vi.fn();
    const reservedClose = vi.fn();
    const reservedAssign = vi.fn();

    const outcome = applyApplicationLaunchNavigation(
      { redirectUrl: "https://identity.example.test/saml", launchMethod: "REDIRECT" },
      { close: reservedClose, location: { assign: reservedAssign } },
      { assign: currentAssign },
    );

    expect(outcome).toBe("NAVIGATED");
    expect(reservedClose).toHaveBeenCalledOnce();
    expect(currentAssign).toHaveBeenCalledWith("https://identity.example.test/saml");
    expect(reservedAssign).not.toHaveBeenCalled();
  });

  it("navigates the pre-opened tab for NEW_TAB", () => {
    const tabAssign = vi.fn();
    const currentAssign = vi.fn();
    const outcome = applyApplicationLaunchNavigation(
      { redirectUrl: "https://app.example.test/launch", launchMethod: "NEW_TAB" },
      { close: vi.fn(), location: { assign: tabAssign } },
      { assign: currentAssign },
    );

    expect(outcome).toBe("NAVIGATED");
    expect(tabAssign).toHaveBeenCalledWith("https://app.example.test/launch");
    expect(currentAssign).not.toHaveBeenCalled();
  });

  it("reports a blocked popup without attempting an async popup", () => {
    expect(
      applyApplicationLaunchNavigation(
        { redirectUrl: "https://app.example.test/launch", launchMethod: "NEW_TAB" },
        null,
        { assign: vi.fn() },
      ),
    ).toBe("POPUP_BLOCKED");
  });
});
