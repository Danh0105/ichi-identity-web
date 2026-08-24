import { apiClient } from "./client";
import { env } from "@/config/env";
import { importMockHandlers } from "@/mocks/handlers/imports";
import type { ImportJob, ImportResult } from "@/types/import";

export const importService = {
  upload(file: File): Promise<ImportJob> {
    if (env.useMockApi) return importMockHandlers.upload(file);
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.upload<ImportJob>("/imports/students", formData);
  },
  getStatus(jobId: string): Promise<ImportJob> {
    if (env.useMockApi) return importMockHandlers.getStatus(jobId);
    return apiClient.get<ImportJob>(`/imports/${jobId}`);
  },
  getResult(jobId: string): Promise<ImportResult> {
    if (env.useMockApi) return importMockHandlers.getResult(jobId);
    return apiClient.get<ImportResult>(`/imports/${jobId}/result`);
  },
};
