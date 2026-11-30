"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Mark } from "@/components/site/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="w-full max-w-[24rem] animate-[up_0.8s_var(--ease-out)]">
      <Mark className="h-14 text-red" />
      <h1 className="t-display mt-10 text-[2.8rem]">Store admin</h1>
      <p className="mt-2 text-[0.92rem] text-ash">Phones, prices, photos and enquiries.</p>
      <div className="mt-8 grid gap-1">
        <label className="uf">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="username" />
        </label>
        <label className="uf">
          <span>Password</span>
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
      </div>
      {state?.error && (
        <p role="alert" className="mt-4 text-[0.9rem] text-red">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="block-btn mt-8 !bg-paper !text-ink">
        <span>{pending ? "Signing in…" : "Sign in"}</span>
        <span aria-hidden>→</span>
      </button>
    </form>
  );
}
