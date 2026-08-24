import "@testing-library/jest-dom/vitest";

process.env.NEXT_PUBLIC_API_URL ??= "http://localhost:3001/api/v1";
process.env.NEXT_PUBLIC_KEYCLOAK_URL ??= "http://localhost:8080";
process.env.NEXT_PUBLIC_KEYCLOAK_REALM ??= "ichi";
process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID ??= "ichi-student-web";
