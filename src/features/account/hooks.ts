"use client";

import { useQuery } from "@tanstack/react-query";
import { meService } from "@/services/api/me.service";

/**
 * Always my own account — the backend derives the target from the verified
 * token, never a param. `enabled: false` so nothing sensitive is fetched
 * until the user explicitly asks to reveal it (call `refetch`).
 */
export function useMyCredentials() {
  return useQuery({
    queryKey: ["me", "credentials"],
    queryFn: () => meService.getCredentials(),
    enabled: false,
  });
}
