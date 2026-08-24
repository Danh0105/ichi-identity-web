export type ImportRowStatus = "SUCCESS" | "DUPLICATE" | "FAILED";

export interface ImportErrorRow {
  row: number;
  code?: string;
  displayName?: string;
  reason: string;
}

export interface ImportJob {
  id: string;
  fileName: string;
  status: "UPLOADING" | "VALIDATING" | "IMPORTING" | "DONE" | "ERROR";
  total: number;
  processed: number;
}

export interface ImportResult {
  total: number;
  success: number;
  duplicate: number;
  failed: number;
  errors: ImportErrorRow[];
  errorFileUrl?: string;
}
