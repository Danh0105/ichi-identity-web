import { describe, expect, it } from "vitest";
import { createKeycloakInitOptions } from "./auth-config";

describe("createKeycloakInitOptions", () => {
  it("uses Authorization Code Flow with PKCE S256 and silent SSO", () => {
    const options = createKeycloakInitOptions("https://portal.example.test");

    expect(options.flow).toBe("standard");
    expect(options.pkceMethod).toBe("S256");
    expect(options.onLoad).toBe("check-sso");
    expect(options.silentCheckSsoRedirectUri).toBe(
      "https://portal.example.test/silent-check-sso.html",
    );
  });
});
