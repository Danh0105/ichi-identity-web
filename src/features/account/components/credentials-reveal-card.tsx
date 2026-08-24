"use client";

import { useState } from "react";
import { Eye, EyeOff, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/feedback/toast-provider";
import { toUserMessage } from "@/services/api/api-error";
import type { UseQueryResult } from "@tanstack/react-query";
import type { StoredCredentials } from "@/types/credentials";

function PasswordRow({ label, value }: { label: string; value: string | null }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    showToast("Đã sao chép mật khẩu", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <code className="text-sm font-semibold text-slate-900">{value ?? "Chưa có mật khẩu được lưu"}</code>
      </div>
      {value && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Sao chép ${label}`}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
        >
          {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
        </button>
      )}
    </div>
  );
}

/**
 * Nothing is fetched until the user explicitly clicks "Hiện mật khẩu" (the
 * query is `enabled: false` at the call site) — and "Ẩn" only hides it from
 * view locally, it doesn't purge the already-fetched cache, matching how
 * every other sensitive-reveal control in this app behaves.
 */
export function CredentialsRevealCard({
  title,
  query,
}: {
  title: string;
  query: UseQueryResult<StoredCredentials>;
}) {
  const [revealed, setRevealed] = useState(false);
  const { showToast } = useToast();

  async function handleReveal() {
    try {
      await query.refetch();
      setRevealed(true);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {revealed ? (
          <Button variant="outline" size="sm" onClick={() => setRevealed(false)}>
            <EyeOff className="size-4" />
            Ẩn
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={handleReveal} loading={query.isFetching}>
            <Eye className="size-4" />
            Hiện mật khẩu
          </Button>
        )}
      </div>

      {revealed && query.data && (
        <div className="flex flex-col gap-2">
          <PasswordRow label="Mật khẩu ICHI (Keycloak)" value={query.data.keycloakPassword} />
          <PasswordRow label="Mật khẩu Google Workspace" value={query.data.googleWorkspacePassword} />
          <p className="text-xs text-amber-700">
            Đây là mật khẩu tạm được cấp gần nhất. Nếu tài khoản đã tự đổi mật khẩu sau đó, giá trị này sẽ
            không còn đúng — hãy đặt lại mật khẩu nếu cần một giá trị chắc chắn dùng được.
          </p>
        </div>
      )}
    </section>
  );
}
