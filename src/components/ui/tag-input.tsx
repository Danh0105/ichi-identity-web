"use client";

import { type KeyboardEvent, useId, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TagInputProps {
  label?: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}

function splitTags(value: string): string[] {
  return value
    .split(/[\s,;]+/)
    .map((tag) => tag.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
}

export function TagInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  disabled,
}: TagInputProps) {
  const inputId = useId();
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const [draft, setDraft] = useState("");

  function commitDraft() {
    const additions = splitTags(draft).filter((tag) => !value.includes(tag));
    if (additions.length > 0) onChange([...value, ...additions]);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === "," || event.key === ";") {
      event.preventDefault();
      commitDraft();
    }
    if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20",
          disabled && "bg-slate-50 text-slate-400",
          error && "border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/20",
        )}
      >
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
            {tag}
            <button
              type="button"
              aria-label={`Xóa miền ${tag}`}
              className="rounded-sm text-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed"
              disabled={disabled}
              onClick={() => onChange(value.filter((item) => item !== tag))}
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={errorId ?? hintId}
          placeholder={value.length === 0 ? placeholder : undefined}
          className="min-w-32 flex-1 bg-transparent px-0.5 py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400 disabled:text-slate-400"
        />
      </div>
      {hintId && <p id={hintId} className="text-xs text-slate-500">{hint}</p>}
      {errorId && <p id={errorId} className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
