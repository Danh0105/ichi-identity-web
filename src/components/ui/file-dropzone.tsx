"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/cn";

const ACCEPTED_EXTENSIONS = [".xlsx", ".csv"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export function FileDropzone({
  onFileSelected,
  error,
}: {
  onFileSelected: (file: File) => void;
  error?: string;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!ACCEPTED_EXTENSIONS.includes(extension)) return;
      if (file.size > MAX_SIZE_BYTES) return;
      onFileSelected(file);
    },
    [onFileSelected],
  );

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) validateAndSelect(file);
        }}
        className={cn(
          "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          isDragging ? "border-indigo-400 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100",
        )}
      >
        <UploadCloud className="size-8 text-slate-400" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-700">Kéo thả tệp vào đây hoặc bấm để chọn</p>
        <p className="text-xs text-slate-500">Hỗ trợ .xlsx, .csv - tối đa 10MB</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) validateAndSelect(file);
        }}
      />
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
