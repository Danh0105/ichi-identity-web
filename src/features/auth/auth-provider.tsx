"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./auth-context";
import type { AuthStatus } from "./auth-types";
import { getIdentityProviderClient } from "./idp-client";
import { configureApiClient } from "@/services/api/client";
import { meService } from "@/services/api/me.service";
import { env } from "@/config/env";
import { buildMockCurrentUser } from "@/mocks/data/users";
import { clearLoginAttempts } from "./login-attempt-guard";
import { createKeycloakInitOptions } from "./auth-config";
import type { Role } from "@/types/user";

const TOKEN_REFRESH_INTERVAL_MS = 20_000;
const TOKEN_MIN_VALIDITY_SECONDS = 30;
const INIT_TIMEOUT_MS = 8_000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("initializing");
  const queryClient = useQueryClient();
  const didInit = useRef(false);
  const refreshTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleSessionExpired = useCallback(() => {
    setStatus("unauthenticated");
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    const kc = getIdentityProviderClient();

    configureApiClient({
      getToken: () => kc.token,
      onUnauthorized: async () => {
        try {
          return await kc.updateToken(TOKEN_MIN_VALIDITY_SECONDS);
        } catch {
          return false;
        }
      },
      onSessionExpired: handleSessionExpired,
    });

    kc.onAuthRefreshError = () => handleSessionExpired();
    kc.onAuthLogout = () => handleSessionExpired();
    kc.onTokenExpired = () => {
      kc.updateToken(TOKEN_MIN_VALIDITY_SECONDS).catch(() => handleSessionExpired());
    };

    // The silent-SSO iframe depends on the Keycloak server responding and
    // posting a message back; a blocked/unreachable server otherwise leaves
    // init() pending forever with no way for the user to reach the login
    // screen. This timeout guarantees the app always settles.
    let settled = false;
    const initTimeout = setTimeout(() => {
      if (!settled) setStatus("unauthenticated");
    }, INIT_TIMEOUT_MS);

    kc.init(createKeycloakInitOptions(window.location.origin))
      .then((authenticated) => {
        settled = true;
        clearTimeout(initTimeout);
        setStatus(authenticated ? "authenticated" : "unauthenticated");
        if (authenticated) {
          refreshTimer.current = setInterval(() => {
            kc.updateToken(TOKEN_MIN_VALIDITY_SECONDS).catch(() => handleSessionExpired());
          }, TOKEN_REFRESH_INTERVAL_MS);
        }
      })
      .catch(() => {
        settled = true;
        clearTimeout(initTimeout);
        setStatus("unauthenticated");
      });

    // No cleanup here: `didInit` already guarantees this setup runs exactly
    // once for the provider's lifetime. In dev, Strict Mode replays effects
    // (mount -> cleanup -> mount) but skips the second mount via that guard,
    // so a cleanup function here would tear down the timers after the first
    // mount and never get a chance to reschedule them.
  }, [handleSessionExpired]);

  const currentUserQuery = useQuery({
    queryKey: ["me"],
    queryFn: env.useMockApi
      ? () => buildMockCurrentUser(getIdentityProviderClient().realmAccess?.roles ?? [])
      : meService.getCurrentUser,
    enabled: status === "authenticated",
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    if (currentUserQuery.isSuccess) {
      clearLoginAttempts();
    }
  }, [currentUserQuery.isSuccess]);

  const login = useCallback((redirectPath?: string) => {
    const kc = getIdentityProviderClient();
    const redirectUri = redirectPath
      ? `${window.location.origin}${redirectPath}`
      : window.location.href;
    kc.login({ redirectUri });
  }, []);

  const logout = useCallback(() => {
    const kc = getIdentityProviderClient();
    queryClient.clear();
    kc.logout({ redirectUri: `${window.location.origin}/login` });
  }, [queryClient]);

  const openAccountManagement = useCallback(() => {
    getIdentityProviderClient().accountManagement();
  }, []);

  const hasRole = useCallback(
    (roles: Role[]) => {
      const userRoles = currentUserQuery.data?.roles ?? [];
      return roles.some((role) => userRoles.includes(role));
    },
    [currentUserQuery.data],
  );

  const refetchCurrentUser = useCallback(() => {
    currentUserQuery.refetch();
  }, [currentUserQuery]);

  const value = useMemo(
    () => ({
      status,
      isAuthenticated: status === "authenticated",
      currentUser: currentUserQuery.data ?? null,
      isLoadingCurrentUser: status === "authenticated" && currentUserQuery.isLoading,
      currentUserError: currentUserQuery.error,
      refetchCurrentUser,
      login,
      logout,
      openAccountManagement,
      hasRole,
    }),
    [
      status,
      currentUserQuery.data,
      currentUserQuery.isLoading,
      currentUserQuery.error,
      refetchCurrentUser,
      login,
      logout,
      openAccountManagement,
      hasRole,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
