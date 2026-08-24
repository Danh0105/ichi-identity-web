export type GoogleWorkspaceIdentityStatus =
  | "PENDING"
  | "PROVISIONING"
  | "ACTIVE"
  | "SUSPENDED"
  | "FAILED"
  | "DEPROVISIONED";

export interface ExternalIdentity {
  provider: string;
  externalEmail: string | null;
  status: GoogleWorkspaceIdentityStatus;
  orgUnitPath: string | null;
  lastSyncedAt: string | null;
  /** Only set when status is FAILED — often a real Google Workspace tenant condition (quota, plan limit), not a code bug. */
  lastError: string | null;
}

export interface GoogleWorkspaceIntegrationStatus {
  enabled: boolean;
  configured: boolean;
  apiReachable: boolean;
  studentDomain: string | null;
  authMode: string | null;
  error: string | null;
}

export interface GoogleWorkspaceStats {
  pending: number;
  provisioning: number;
  active: number;
  suspended: number;
  failed: number;
  deprovisioned: number;
}

export type OrgUnitEnsureStatus = "NOT_CONFIGURED" | "PENDING" | "PROCESSING" | "SUCCESS" | "FAILED" | "RETRYING";

export interface OrgUnitStatus {
  orgUnitPath: string;
  status: OrgUnitEnsureStatus;
  lastError: string | null;
  lastSyncedAt: string | null;
}
