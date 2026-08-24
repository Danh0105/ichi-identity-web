import { describe, expect, it } from "vitest";
import { ApiError, isApiError, toUserMessage } from "./api-error";

describe("ApiError / toUserMessage mapping", () => {
  it("maps network failures (status 0) to a connectivity message", () => {
    const error = new ApiError({ code: "NETWORK_ERROR", message: "boom", status: 0 });
    expect(toUserMessage(error)).toMatch(/kết nối/i);
  });

  it("maps 401 to a session-expired message", () => {
    const error = new ApiError({ code: "UNAUTHORIZED", message: "boom", status: 401 });
    expect(toUserMessage(error)).toMatch(/phiên đăng nhập/i);
  });

  it("maps 403 to a permission message", () => {
    const error = new ApiError({ code: "FORBIDDEN", message: "boom", status: 403 });
    expect(toUserMessage(error)).toMatch(/không có quyền/i);
  });

  it("maps 404 to a not-found message", () => {
    const error = new ApiError({ code: "NOT_FOUND", message: "boom", status: 404 });
    expect(toUserMessage(error)).toMatch(/không tìm thấy/i);
  });

  it("falls back to the server-provided message for other statuses", () => {
    const error = new ApiError({ code: "VALIDATION_ERROR", message: "Mã học sinh đã tồn tại", status: 422 });
    expect(toUserMessage(error)).toBe("Mã học sinh đã tồn tại");
  });

  it("falls back to a generic message for non-ApiError values", () => {
    expect(toUserMessage(new Error("plain error"))).toMatch(/có lỗi xảy ra/i);
    expect(toUserMessage("some string")).toMatch(/có lỗi xảy ra/i);
  });

  it("isApiError narrows correctly", () => {
    expect(isApiError(new ApiError({ code: "X", message: "x", status: 500 }))).toBe(true);
    expect(isApiError(new Error("x"))).toBe(false);
    expect(isApiError(null)).toBe(false);
  });
});
