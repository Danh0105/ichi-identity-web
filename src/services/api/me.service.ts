import { apiClient } from "./client";
import type { CurrentUser } from "@/types/user";
import type { StoredCredentials } from "@/types/credentials";

export const meService = {
  getCurrentUser() {
    return apiClient.get<CurrentUser>("/me");
  },
  /** Always my own account — the backend derives the target from the verified token, never a param. */
  getCredentials() {
    return apiClient.get<StoredCredentials>("/me/credentials");
  },
};
