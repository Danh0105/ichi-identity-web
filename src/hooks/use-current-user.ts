"use client";

import { useAuth } from "@/features/auth/use-auth";

export function useCurrentUser() {
  const { currentUser, isLoadingCurrentUser, currentUserError } = useAuth();
  return { user: currentUser, isLoading: isLoadingCurrentUser, error: currentUserError };
}
