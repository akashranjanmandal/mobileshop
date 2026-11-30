import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in · Store admin", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="sky grain relative grid min-h-[100svh] place-items-center overflow-hidden p-5">
      <div className="orb left-[-10%] top-[-10%] size-[30rem] bg-blue-soft" />
      <div className="orb bottom-[-15%] right-[-10%] size-[28rem] bg-red-soft" />
      <LoginForm />
    </main>
  );
}
