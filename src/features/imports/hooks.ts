"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { importService } from "@/services/api/import.service";

export function useUploadImport() {
  return useMutation({ mutationFn: (file: File) => importService.upload(file) });
}

export function useImportStatus(jobId: string | null) {
  return useQuery({
    queryKey: ["imports", jobId, "status"],
    queryFn: () => importService.getStatus(jobId as string),
    enabled: !!jobId,
    refetchInterval: (query) => (query.state.data?.status === "DONE" ? false : 1000),
  });
}

export function useImportResult(jobId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["imports", jobId, "result"],
    queryFn: () => importService.getResult(jobId as string),
    enabled: !!jobId && enabled,
  });
}
