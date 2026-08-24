import { simulateLatency, nextMockId } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type { ImportJob, ImportResult } from "@/types/import";

interface JobState {
  id: string;
  fileName: string;
  total: number;
  startedAt: number;
  durationMs: number;
}

const jobs = new Map<string, JobState>();

function requireJob(id: string): JobState {
  const job = jobs.get(id);
  if (!job) {
    throw new ApiError({ code: "IMPORT_JOB_NOT_FOUND", message: "Không tìm thấy tiến trình nhập.", status: 404 });
  }
  return job;
}

export const importMockHandlers = {
  async upload(file: File): Promise<ImportJob> {
    const id = nextMockId("import");
    const total = 60 + Math.floor(Math.random() * 400);
    jobs.set(id, { id, fileName: file.name, total, startedAt: Date.now(), durationMs: 5000 });
    return simulateLatency({ id, fileName: file.name, status: "IMPORTING", total, processed: 0 }, 600);
  },

  async getStatus(id: string): Promise<ImportJob> {
    const job = requireJob(id);
    const elapsed = Date.now() - job.startedAt;
    const ratio = Math.min(1, elapsed / job.durationMs);
    const processed = Math.floor(job.total * ratio);
    return simulateLatency(
      { id: job.id, fileName: job.fileName, status: ratio >= 1 ? "DONE" : "IMPORTING", total: job.total, processed },
      200,
    );
  },

  async getResult(id: string): Promise<ImportResult> {
    const job = requireJob(id);
    const failed = Math.max(1, Math.floor(job.total * 0.02));
    const duplicate = Math.max(1, Math.floor(job.total * 0.02));
    const success = job.total - failed - duplicate;
    const errors = Array.from({ length: failed }).map((_, index) => ({
      row: index + 2,
      code: `HS9${String(index).padStart(5, "0")}`,
      displayName: "Dữ liệu chưa hợp lệ",
      reason: index % 2 === 0 ? "Thiếu ngày sinh" : "Mã lớp không tồn tại",
    }));
    return simulateLatency({ total: job.total, success, duplicate, failed, errors });
  },
};
