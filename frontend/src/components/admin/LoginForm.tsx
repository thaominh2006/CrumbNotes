"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/admin-actions";
import type { AdminActionResult } from "@/lib/admin-types";

const INITIAL_STATE: AdminActionResult = { ok: true };

/**
 * Biểu mẫu đăng nhập quản trị viên sử dụng Server Action.
 */
export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-3xl border border-[#e4d4c2] bg-white p-6 shadow-sm sm:p-8"
    >
      {!state.ok && state.message ? (
        <div
          role="alert"
          className="rounded-xl border border-[#d69e8e] bg-[#fff5f2] p-4 text-base font-medium text-[#5f1d10]"
        >
          {state.message}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="login-username"
          className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
        >
          Tên đăng nhập
        </label>
        <input
          id="login-username"
          name="username"
          type="text"
          required
          autoComplete="username"
          disabled={isPending}
          className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
        />
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
        >
          Mật khẩu
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          disabled={isPending}
          className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#8b3e13] px-6 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
