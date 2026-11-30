"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Btn, Logo } from "@/components/site/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="glass relative w-full max-w-[26rem] animate-[rise_0.9s_var(--ease-dream)] rounded-[2rem] p-8 md:p-10">
      <Logo name="Store admin" />
      <h1 className="display mt-10 text-[3rem]">
        Welcome <em>back.</em>
      </h1>
      <p className="mt-2 text-[0.9rem] text-ink/55">Sign in to manage phones, prices and enquiries.</p>
      <div className="mt-8 grid gap-3">
        <div className="field">
          <input id="email" name="email" type="email" required autoComplete="username" placeholder=" " />
          <label htmlFor="email">Email</label>
        </div>
        <div className="field">
          <input id="password" name="password" type="password" required autoComplete="current-password" placeholder=" " />
          <label htmlFor="password">Password</label>
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="mt-4 text-[0.9rem] text-red">
          {state.error}
        </p>
      )}
      <div className="mt-8">
        <Btn type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Btn>
      </div>
    </form>
  );
}
