function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  apiUrl: required(process.env.NEXT_PUBLIC_API_URL, "NEXT_PUBLIC_API_URL"),
  keycloak: {
    url: required(process.env.NEXT_PUBLIC_KEYCLOAK_URL, "NEXT_PUBLIC_KEYCLOAK_URL"),
    realm: required(process.env.NEXT_PUBLIC_KEYCLOAK_REALM, "NEXT_PUBLIC_KEYCLOAK_REALM"),
    clientId: required(process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID, "NEXT_PUBLIC_KEYCLOAK_CLIENT_ID"),
  },
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === "true",
} as const;
