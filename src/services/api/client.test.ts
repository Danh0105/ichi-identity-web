import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./client";

describe("apiClient query parameters", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("omits blank filters so optional API validators do not reject list requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiClient.get<unknown[]>("/classes", {
      query: {
        schoolId: "",
        academicYearId: "   ",
        grade: "",
        page: 1,
        includeArchived: false,
        offset: 0,
      },
    });

    const requestUrl = new URL(fetchMock.mock.calls[0][0] as string);
    expect(requestUrl.searchParams.has("schoolId")).toBe(false);
    expect(requestUrl.searchParams.has("academicYearId")).toBe(false);
    expect(requestUrl.searchParams.has("grade")).toBe(false);
    expect(requestUrl.searchParams.get("page")).toBe("1");
    expect(requestUrl.searchParams.get("includeArchived")).toBe("false");
    expect(requestUrl.searchParams.get("offset")).toBe("0");
  });
});
