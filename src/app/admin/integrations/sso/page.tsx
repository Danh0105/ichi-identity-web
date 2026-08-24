"use client";

import { AlertTriangle, CheckCircle2, RefreshCcw, XCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyField } from "@/components/data-display/copy-field";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { AccessDenied } from "@/components/feedback/access-denied";
import { useCurrentUser } from "@/hooks/use-current-user";
import { isIchiAdmin } from "@/lib/permissions";
import { useSsoStatus } from "@/features/integrations/sso/hooks";
import { toUserMessage } from "@/services/api/api-error";

export default function SsoIntegrationPage() {
  const { user } = useCurrentUser();
  const status = useSsoStatus();

  if (!isIchiAdmin(user?.roles)) {
    return <AccessDenied description="Chỉ ICHI_ADMIN mới có quyền xem trạng thái SSO." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="ICHI Account SSO"
        description="Học sinh đăng nhập Google Workspace (Gmail, Classroom, Drive, Meet) bằng tài khoản ICHI — không cần số điện thoại cá nhân."
        actions={
          <Button variant="outline" onClick={() => status.refetch()} loading={status.isFetching}>
            <RefreshCcw className="size-4" />
            Làm mới
          </Button>
        }
      />

      {status.isLoading && <SkeletonCard />}
      {status.isError && <ErrorState description={toUserMessage(status.error)} onRetry={status.refetch} />}

      {status.data && (
        <>
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={status.data.enabled ? "success" : "neutral"}>
                {status.data.enabled ? "Đã bật" : "Đã tắt"}
              </Badge>
              {status.data.enabled && (
                <Badge tone={status.data.configured ? "success" : "warning"}>
                  {status.data.configured ? "Đã cấu hình" : "Thiếu cấu hình Google"}
                </Badge>
              )}
              {status.data.enabled && (
                <Badge tone={status.data.samlReachable ? "success" : "danger"}>
                  {status.data.samlReachable ? "Keycloak SAML sẵn sàng" : "Không kết nối được Keycloak"}
                </Badge>
              )}
            </div>

            {!status.data.enabled && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <XCircle className="size-4 shrink-0" aria-hidden="true" />
                SSO đang tắt (ICHI_SSO_ENABLED=false). Bật trong cấu hình môi trường để tiếp tục thiết lập.
              </div>
            )}

            {status.data.enabled && !status.data.samlReachable && status.data.error && (
              <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-rose-800">Không kết nối được tới Keycloak</p>
                  <p className="mt-0.5 text-sm text-rose-700">{status.data.error}</p>
                </div>
              </div>
            )}

            {status.data.enabled && status.data.samlReachable && (
              <div className="flex items-center gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                Keycloak đang phát hành metadata SAML bình thường.
              </div>
            )}
          </div>

          {status.data.enabled && (
            <section className="flex flex-col gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Giá trị cần nhập vào Google Admin Console</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Vào <strong>Security → Authentication → SSO with third-party IdP</strong>, chọn OU{" "}
                  <code className="rounded bg-slate-100 px-1 py-0.5">/Students</code> (không chọn toàn tổ chức), rồi dán các
                  giá trị dưới đây.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <CopyField label="Sign-in page URL" value={status.data.signInUrl} />
                <CopyField label="Sign-out page URL" value={status.data.signOutUrl} />
                <CopyField label="Metadata / Certificate URL" value={status.data.metadataUrl} />
              </div>
              <p className="text-xs text-slate-500">
                Tải certificate ký từ đường dẫn Metadata ở trên (thẻ <code>&lt;X509Certificate&gt;</code> trong{" "}
                <code>&lt;KeyDescriptor use=&quot;signing&quot;&gt;</code>), dán vào ô{" "}
                <strong>Verification certificate</strong>.
              </p>
            </section>
          )}

          {status.data.enabled && (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-slate-900">Cấu hình phía Google (SP)</h2>
              <div className="flex flex-col gap-3">
                <CopyField label="Google SP Entity ID" value={status.data.spEntityId} />
                <CopyField label="Google ACS URL" value={status.data.acsUrl} />
              </div>
              {!status.data.configured && (
                <p className="text-sm text-amber-700">
                  Chưa cấu hình GOOGLE_SAML_SP_ENTITY_ID / GOOGLE_SAML_ACS_URL — chạy{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5">node scripts/setup-google-saml.js</code> sau khi thêm 2
                  biến này vào môi trường.
                </p>
              )}
            </section>
          )}

          {status.data.enabled && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">Sau khi dán xong ở Google Admin Console</h2>
              <ol className="mt-3 flex flex-col gap-2 text-sm text-slate-700">
                <li>1. Gán SSO profile này cho đúng OU <code className="rounded bg-slate-100 px-1 py-0.5">/Students</code> — không gán cho toàn tổ chức, không gán cho OU chứa tài khoản Super Admin.</li>
                <li>
                  2. Vào <strong>Security → Authentication → Login challenges → Post-SSO verification</strong>, bật{" "}
                  <strong>&quot;Don&apos;t ask users for additional verifications&quot;</strong> cho cùng OU — đây là bước thực sự
                  loại bỏ yêu cầu số điện thoại sau khi đăng nhập qua ICHI.
                </li>
                <li>3. Đảm bảo có ít nhất 2 tài khoản Super Admin dùng 2 bước xác minh/passkey, nằm ngoài luồng SSO này.</li>
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
}
