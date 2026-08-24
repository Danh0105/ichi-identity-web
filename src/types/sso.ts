export interface SsoStatus {
  enabled: boolean;
  configured: boolean;
  spEntityId: string | null;
  acsUrl: string | null;
  signInUrl: string | null;
  signOutUrl: string | null;
  metadataUrl: string | null;
  samlReachable: boolean;
  error: string | null;
}
