"use client";

import { useState } from "react";
import { CheckCircle2, Download, FileSpreadsheet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { useUploadImport, useImportStatus, useImportResult } from "@/features/imports/hooks";
import { useToast } from "@/components/feedback/toast-provider";
import { toUserMessage } from "@/services/api/api-error";
import type { ImportErrorRow } from "@/types/import";

type Step = "upload" | "confirm" | "importing" | "result";

const STEP_LABELS: { key: Step; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "confirm", label: "Kiểm tra" },
  { key: "importing", label: "Import" },
  { key: "result", label: "Kết quả" },
];

const errorColumns: DataTableColumn<ImportErrorRow>[] = [
  { key: "row", header: "Dòng", render: (e) => e.row },
  { key: "code", header: "Mã học sinh", render: (e) => e.code ?? "—" },
  { key: "displayName", header: "Họ tên", render: (e) => e.displayName ?? "—" },
  { key: "reason", header: "Lý do lỗi", render: (e) => e.reason },
];

export default function AdminImportsPage() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const { showToast } = useToast();

  const upload = useUploadImport();
  const status = useImportStatus(step === "importing" ? jobId : null);
  // Derived, not stored: once polling reports DONE, the wizard advances on
  // its own without a setState-in-effect round trip.
  const displayStep: Step = step === "importing" && status.data?.status === "DONE" ? "result" : step;
  const result = useImportResult(jobId, displayStep === "result");

  async function handleStartImport() {
    if (!file) return;
    try {
      const job = await upload.mutateAsync(file);
      setJobId(job.id);
      setStep("importing");
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  function handleReset() {
    setFile(null);
    setJobId(null);
    setStep("upload");
  }

  const currentIndex = STEP_LABELS.findIndex((s) => s.key === displayStep);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Import học sinh" description="Nhập danh sách học sinh hàng loạt từ tệp Excel/CSV." />

      <ol className="flex items-center gap-2 text-sm">
        {STEP_LABELS.map((s, index) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
                index <= currentIndex ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
              }`}
            >
              {index + 1}
            </span>
            <span className={index <= currentIndex ? "font-medium text-slate-900" : "text-slate-400"}>{s.label}</span>
            {index < STEP_LABELS.length - 1 && <span className="mx-1 h-px w-6 bg-slate-200" />}
          </li>
        ))}
      </ol>

      {displayStep === "upload" && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <FileDropzone onFileSelected={(f) => setFile(f)} />
          {file && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <FileSpreadsheet className="size-4 text-slate-400" />
                {file.name}
              </div>
              <span className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB</span>
            </div>
          )}
          <div className="flex justify-end">
            <Button disabled={!file} onClick={() => setStep("confirm")}>
              Tiếp tục
            </Button>
          </div>
        </div>
      )}

      {displayStep === "confirm" && file && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-600">
            Xác nhận nhập dữ liệu từ tệp <span className="font-medium text-slate-900">{file.name}</span>. Hệ thống sẽ
            kiểm tra và nhập từng dòng dữ liệu.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStep("upload")}>
              Quay lại
            </Button>
            <Button loading={upload.isPending} onClick={handleStartImport}>
              Bắt đầu import
            </Button>
          </div>
        </div>
      )}

      {displayStep === "importing" && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">Đang nhập dữ liệu...</p>
          <div className="w-full max-w-sm">
            <ProgressBar
              value={status.data ? Math.round((status.data.processed / status.data.total) * 100) : 0}
              showLabel
            />
          </div>
          <p className="text-xs text-slate-500">
            {status.data?.processed ?? 0} / {status.data?.total ?? "—"}
          </p>
        </div>
      )}

      {displayStep === "result" && (
        <div className="flex flex-col gap-6">
          {result.isLoading && <p className="text-sm text-slate-500">Đang tải kết quả...</p>}
          {result.data && (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
                <CheckCircle2 className="size-6 text-emerald-600" />
                <div className="flex flex-wrap gap-4 text-sm">
                  <span>
                    <strong>{result.data.total}</strong> tổng
                  </span>
                  <Badge tone="success">{result.data.success} thành công</Badge>
                  <Badge tone="warning">{result.data.duplicate} trùng lặp</Badge>
                  <Badge tone="danger">{result.data.failed} thất bại</Badge>
                </div>
              </div>

              {result.data.errors.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">Danh sách lỗi</h2>
                    {result.data.errorFileUrl && (
                      <a
                        href={result.data.errorFileUrl}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        <Download className="size-4" />
                        Tải tệp lỗi
                      </a>
                    )}
                  </div>
                  <DataTable columns={errorColumns} data={result.data.errors} rowKey={(e) => String(e.row)} />
                </div>
              )}

              <div>
                <Button variant="outline" onClick={handleReset}>
                  Import tệp khác
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
