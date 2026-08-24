import type { CurrentUser, Role } from "@/types/user";

export type AuthStatus = "initializing" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  currentUser: CurrentUser | null;
  isLoadingCurrentUser: boolean;
  currentUserError: unknown;
  refetchCurrentUser: () => void;
  /** Redirects to Keycloak login. `redirectPath` is where the app should land after auth. */
  login: (redirectPath?: string) => void;
  /** Clears local/query state and redirects through Keycloak logout. */
  logout: () => void;
  /** Opens the Keycloak Account Management console (used for change-password etc.). */
  openAccountManagement: () => void;
  hasRole: (roles: Role[]) => boolean;
}
