# ICHI SKILL — Identity & Learning Portal

Frontend for the ICHI SKILL platform: a single-account learning portal for students, teachers, school admins, and ICHI admins.

## Tech stack

- **Next.js 16** (App Router, Turbopack, React 19)
- **TypeScript** (strict)
- **Tailwind CSS v4** (CSS-based theme, no `tailwind.config.js`)
- **TanStack Query** for server state
- **React Hook Form + Zod** for forms/validation
- **keycloak-js** for OpenID Connect / Authorization Code Flow with PKCE

## Folder structure

```
src/
  app/                 routes (App Router) - thin pages, no business logic
  components/
    ui/                generic reusable primitives (Button, Modal, Table, ...)
    layout/             shell/layout components (Sidebar, Topbar, Logo)
    navigation/         nav-specific pieces (SidebarNav, BottomNav, UserMenu)
    feedback/           Skeleton, EmptyState, ErrorState, AccessDenied, Toast
    data-display/       DataTable, StatCard, ProgressBar
  features/
    auth/               Keycloak abstraction, AuthProvider, guards, useAuth
    students/ teachers/ schools/ classes/ applications/ courses/
    assignments/ audit/ imports/ account/
                        each: hooks.ts (React Query) + domain-specific components/forms
  services/api/         client.ts (fetch wrapper), api-error.ts, *.service.ts
  mocks/                dev-only fixtures + handlers, gated by NEXT_PUBLIC_USE_MOCK_API
  hooks/                cross-cutting hooks (useCurrentUser, useDebouncedValue, useQueryParams)
  lib/                  cn, date formatting, status-badge config, permissions
  types/                shared TypeScript types (mirrors backend DTOs)
  config/                env, nav config, role config
```

## Environment

Copy `.env.example` to `.env.local` (git-ignored) and fill in values:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_KEYCLOAK_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=ichi
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=ichi-student-web
NEXT_PUBLIC_USE_MOCK_API=false
```

Only variables prefixed `NEXT_PUBLIC_` are exposed to the browser — never put secrets here.

## Run development

```bash
npm install
npm run dev
```

App runs at http://localhost:3000 (or the next free port).

## Backend connection

The app talks to the NestJS API through `src/services/api/client.ts`, which:

- prefixes every request with `NEXT_PUBLIC_API_URL`
- attaches `Authorization: Bearer <access_token>` from the Keycloak session
- unwraps the `{ success, data }` / `{ success: false, error }` envelope into `ApiError`
- on a `401`, calls Keycloak's `updateToken()` once and retries; if that fails, logs the user out (no infinite refresh loops)
- enforces a 15s request timeout

## Keycloak configuration

Authentication is Authorization Code Flow + PKCE (S256), handled entirely by `keycloak-js` behind `src/features/auth/`:

- `idp-client.ts` — the only file that imports `keycloak-js` directly (swap identity providers here later)
- `auth-provider.tsx` — initializes Keycloak (`onLoad: "check-sso"` via a silent iframe at `/public/silent-check-sso.html`), keeps the token refreshed every 20s, and exposes `login()` / `logout()` / `openAccountManagement()`
- `auth-guard.tsx` — redirects unauthenticated users to Keycloak login
- `role-guard.tsx` — shows `AccessDenied` for users missing an allowed role (UI-only; the backend re-checks every request)

The frontend never sees a password: it only handles tokens, session state, and redirects.

## Login flow / role routing

```
/  → AuthProvider checks Keycloak SSO
   → unauthenticated → Keycloak login → callback → token
   → GET /me → CurrentUser { roles, schools, classes }
   → resolveHomePath(roles) redirects to:
       STUDENT            → /student/dashboard
       TEACHER            → /teacher/dashboard
       SCHOOL_ADMIN/ICHI_ADMIN → /admin/dashboard
```

`/me` (not the JWT) is the source of truth for display name, roles, schools, and classes.

## API layer

- `src/services/api/*.service.ts` — one file per domain (students, teachers, schools, classes, applications, courses, assignments, audit, imports), each exposing typed methods
- `src/features/<domain>/hooks.ts` — React Query hooks (`useStudents`, `useStudent`, mutations with cache invalidation) — pages never call `fetch`/services directly
- List pages keep `page` / `search` / filters / status in the URL query string (`useQueryParams`) so reloads and shared links preserve state

## Mock mode

Set `NEXT_PUBLIC_USE_MOCK_API=true` to run the full UI without a backend or without Keycloak reachable for business data. Every `*.service.ts` branches to `src/mocks/handlers/*` in that mode; fixtures live in `src/mocks/data/*`. Mock data is never imported outside `src/mocks/` and `*.service.ts`'s mock branch. `/me` is derived from the real Keycloak realm roles on the token even in mock mode, so the login round-trip stays genuine — only the business profile (name/school/class) is stubbed.

**Currently mocked because the backend endpoint doesn't exist yet:**
- Everything (`NEXT_PUBLIC_USE_MOCK_API=true` in the committed `.env.local`) — there is no live NestJS/Keycloak instance in this environment. Point `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_KEYCLOAK_URL` at real services and flip the flag to `false` to go live.

## Build

```bash
npm run lint
npm run build
```

Both must pass with zero errors before merging.

## Deployment

Standard Next.js production build/start:

```bash
npm run build
npm run start
```

Set the four `NEXT_PUBLIC_*` env vars (and leave `NEXT_PUBLIC_USE_MOCK_API` unset or `false`) in the hosting platform's environment configuration — never bake production URLs into source.
