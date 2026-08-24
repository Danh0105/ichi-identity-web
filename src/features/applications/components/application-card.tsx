"use client";

import { useRef, useState } from "react";
import { Grid2x2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLaunchApplication } from "@/features/applications/hooks";
import {
  applyApplicationLaunchNavigation,
  toApplicationLaunchErrorMessage,
} from "@/features/applications/application-launch";
import { useToast } from "@/components/feedback/toast-provider";
import type { Application } from "@/types/application";

export function ApplicationCard({ application }: { application: Application }) {
  const launch = useLaunchApplication();
  const { showToast } = useToast();
  const [popupBlocked, setPopupBlocked] = useState(false);
  const launchInFlight = useRef(false);

  async function handleLaunch() {
    if (launchInFlight.current) return;
    launchInFlight.current = true;
    setPopupBlocked(false);

    // Reserve a user-initiated tab before awaiting the API so NEW_TAB is not
    // blocked by popup protection. The backend response remains the only
    // source of the final redirect URL.
    const reservedTab = window.open("about:blank", "_blank");
    if (reservedTab) {
      reservedTab.opener = null;
      reservedTab.document.title = "Đang mở ứng dụng...";
    }

    try {
      const result = await launch.mutateAsync(application.id);
      const navigationOutcome = applyApplicationLaunchNavigation(result, reservedTab, window.location);
      if (navigationOutcome === "POPUP_BLOCKED") {
        setPopupBlocked(true);
        showToast("Trình duyệt đã chặn tab mới. Vui lòng nhấn thử mở lại.", "error");
        return;
      }
      if (navigationOutcome === "UNSUPPORTED") {
        showToast("Loại tích hợp này chưa được hệ thống hỗ trợ.", "error");
      }
    } catch (error) {
      reservedTab?.close();
      showToast(toApplicationLaunchErrorMessage(error), "error");
    } finally {
      launchInFlight.current = false;
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <span className="flex size-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Grid2x2 className="size-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-slate-900">{application.name}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{application.description}</p>
        {application.integrationType === "SAML" && (
          <Badge tone="info" className="mt-2">Đăng nhập một lần</Badge>
        )}
      </div>
      <Button
        size="sm"
        loading={launch.isPending}
        disabled={launch.isPending}
        onClick={handleLaunch}
      >
        Mở ứng dụng
      </Button>
      {popupBlocked && (
        <button
          type="button"
          onClick={handleLaunch}
          className="text-center text-xs font-medium text-indigo-600 underline hover:text-indigo-500"
        >
          Thử mở lại trong tab mới
        </button>
      )}
    </div>
  );
}
