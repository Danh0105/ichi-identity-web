"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpenCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { FullPageLoader } from "@/components/feedback/full-page-loader";
import { ErrorState } from "@/components/feedback/error-state";
import { useAuth } from "@/features/auth/use-auth";
import { resolveHomePath } from "@/config/roles";
import { toUserMessage } from "@/services/api/api-error";

export default function LoginPage() {
  const { status, currentUser, currentUserError, isLoadingCurrentUser, refetchCurrentUser, login, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && currentUser) {
      router.replace(resolveHomePath(currentUser.roles));
    }
  }, [status, currentUser, router]);

  if (status === "authenticated" && currentUserError && !isLoadingCurrentUser) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sky-50 px-6 py-12">
        <div className="absolute -left-28 -top-28 size-80 rounded-full bg-sky-200/50 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 -right-20 size-96 rounded-full bg-lime-200/40 blur-3xl" aria-hidden="true" />
        <div className="relative w-full max-w-md rounded-[2rem] border border-white/80 bg-white/90 p-7 shadow-2xl shadow-sky-950/10 backdrop-blur sm:p-9">
          <Logo variant="full" className="mx-auto mb-6 w-24" preload />
          <ErrorState
            title="Không thể tải thông tin tài khoản"
            description={toUserMessage(currentUserError)}
            onRetry={refetchCurrentUser}
          />
          <button type="button" onClick={logout} className="mt-3 w-full text-center text-sm font-medium text-slate-500 hover:text-slate-700">
            Đăng xuất và thử lại
          </button>
        </div>
      </main>
    );
  }

  if (status === "initializing" || status === "authenticated") {
    return <FullPageLoader label="Đang kiểm tra phiên đăng nhập..." />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f5fbff]">
      <div className="absolute -left-32 -top-40 size-[28rem] rounded-full bg-sky-200/50 blur-3xl lg:hidden" aria-hidden="true" />
      <div className="absolute -bottom-40 -right-32 size-[30rem] rounded-full bg-lime-200/40 blur-3xl lg:hidden" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#075f9f] via-[#0785cf] to-[#18a58f] px-12 py-10 text-white lg:flex lg:flex-col xl:px-20 xl:py-14">
          <div className="absolute -left-24 top-1/3 size-80 rounded-full border-[56px] border-white/5" aria-hidden="true" />
          <div className="absolute -right-28 -top-20 size-96 rounded-full bg-lime-300/15 blur-2xl" aria-hidden="true" />
          <div className="absolute bottom-[-9rem] right-[-5rem] size-[28rem] rounded-full border-[72px] border-white/5" aria-hidden="true" />

          <div className="relative">
            <span className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-sky-950/10">
              <Logo />
            </span>
          </div>

          <div className="relative my-auto max-w-2xl py-14">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-sky-50 backdrop-blur">
              <Sparkles className="size-4 text-lime-300" aria-hidden="true" />
              NỀN TẢNG HỌC TẬP TOÀN DIỆN
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-6xl">
              Khơi mở tiềm năng,
              <span className="mt-2 block text-lime-300">kiến tạo tương lai.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-sky-50/85 xl:text-lg xl:leading-8">
              Một tài khoản duy nhất để học tập, rèn luyện kỹ năng và kết nối cùng cộng đồng ICHI SKILL.
            </p>

            <div className="mt-10 grid max-w-xl gap-3 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <BookOpenCheck className="size-5 text-lime-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold leading-5">Lộ trình học tập cá nhân</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <Sparkles className="size-5 text-amber-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold leading-5">Trải nghiệm học tập thú vị</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <ShieldCheck className="size-5 text-sky-200" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold leading-5">An toàn và bảo mật</p>
              </div>
            </div>
          </div>

          <p className="relative text-sm font-medium text-white/65">Học tập · Thực hành · Trưởng thành</p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
          <div className="w-full max-w-md">
            <div className="mb-8 flex justify-center lg:hidden">
              <Logo variant="full" className="w-24" preload />
            </div>

            <div className="rounded-[2rem] border border-white bg-white/90 p-7 shadow-2xl shadow-sky-950/10 backdrop-blur sm:p-10">
              <div className="mb-7 inline-flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                <BookOpenCheck className="size-6" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Cổng học tập ICHI</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Chào mừng bạn trở lại
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-500 sm:text-base">
                Đăng nhập bằng tài khoản ICHI SKILL để tiếp tục hành trình học tập của bạn.
              </p>

              <Button
                fullWidth
                size="lg"
                onClick={() => login()}
                className="mt-8 h-14 rounded-xl bg-gradient-to-r from-[#087fce] to-[#0a9f91] text-base font-bold shadow-lg shadow-sky-700/20 hover:from-[#076faf] hover:to-[#078779] focus-visible:outline-sky-600"
              >
                Đăng nhập ngay
                <ArrowRight className="size-5" aria-hidden="true" />
              </Button>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3.5 text-left">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">Đăng nhập an toàn</p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-500">
                    Bạn sẽ được chuyển đến hệ thống xác thực ICHI SKILL.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-7 text-center text-xs leading-5 text-slate-400">
              Bằng việc đăng nhập, bạn đồng ý tuân thủ quy định sử dụng của ICHI SKILL.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
