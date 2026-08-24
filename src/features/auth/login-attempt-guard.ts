"use client";

/**
 * Circuit breaker for automatic Keycloak redirects.
 *
 * `AuthGuard` auto-redirects to Keycloak whenever auth status is
 * "unauthenticated" - including when a *persistent* 401 from the backend
 * (e.g. a token-validation misconfiguration, not a truly expired token)
 * calls `handleSessionExpired()`. Because Keycloak instantly re-approves an
 * active session, that 401 -> re-login -> 401 sequence becomes an infinite
 * full-page reload loop with no user-visible pause to break out of.
 *
 * sessionStorage (not a ref/useState) is required here because each cycle
 * is a genuine full page reload, which wipes all in-memory JS state.
 */
const STORAGE_KEY = "ichi_auth_login_attempts";
const MAX_ATTEMPTS = 3;
const ATTEMPT_WINDOW_MS = 15_000;

function readAttempts(): number[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}

/** Pure read: has the recent-attempt limit already been hit? Safe to call during render. */
export function hasExceededLoginAttempts(): boolean {
  const now = Date.now();
  return readAttempts().filter((t) => now - t < ATTEMPT_WINDOW_MS).length >= MAX_ATTEMPTS;
}

/** Records one auto-login attempt. Call only from an effect/event handler, never during render. */
export function registerLoginAttempt(): void {
  const now = Date.now();
  const recent = readAttempts().filter((t) => now - t < ATTEMPT_WINDOW_MS);
  recent.push(now);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  } catch {
    // sessionStorage unavailable (private mode, etc.) - fail open, nothing to guard.
  }
}

/** Call once a session is confirmed fully working (authenticated AND /me succeeded). */
export function clearLoginAttempts(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
