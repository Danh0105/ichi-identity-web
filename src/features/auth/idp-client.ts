import Keycloak from "keycloak-js";
import { env } from "@/config/env";

/**
 * The only file in the app allowed to import `keycloak-js` directly. Every
 * other module talks to auth through `useAuth()` / `AuthGuard` /
 * `RoleGuard`, so swapping identity providers later only touches this file
 * and `auth-provider.tsx`.
 */
let client: Keycloak | null = null;

export function getIdentityProviderClient(): Keycloak {
  if (!client) {
    client = new Keycloak({
      url: env.keycloak.url,
      realm: env.keycloak.realm,
      clientId: env.keycloak.clientId,
    });
  }
  return client;
}
