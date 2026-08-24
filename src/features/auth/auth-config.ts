import type { KeycloakInitOptions } from "keycloak-js";

export function createKeycloakInitOptions(origin: string): KeycloakInitOptions {
  return {
    onLoad: "check-sso",
    flow: "standard",
    pkceMethod: "S256",
    silentCheckSsoRedirectUri: `${origin}/silent-check-sso.html`,
    checkLoginIframe: false,
  };
}
