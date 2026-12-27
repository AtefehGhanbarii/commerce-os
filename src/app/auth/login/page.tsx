"use client";

import { useRouter } from "next/navigation";

import { LoginForm } from "@/src/features/auth/components/LoginForm";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import type { AuthUser } from "@/src/features/auth/services/auth.service";

export default function LoginPage() {
  const { verifyPhoneOtp, loginWithPhonePassword, login } = useAuth();
  const router = useRouter();

  function redirectAfterLogin(user: AuthUser) {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    const isValidRedirect =
      redirect &&
      redirect.startsWith("/") &&
      !redirect.startsWith("//") &&
      !redirect.startsWith("/auth");
    const isAdminRoute = redirect?.startsWith("/admin");

    if (isValidRedirect && !(user.role !== "ADMIN" && isAdminRoute)) {
      router.replace(redirect);
      return;
    }
    router.replace(user.role === "ADMIN" ? "/admin" : "/");
  }

  async function handleVerifyOtp(phone: string, code: string) {
    const user = await verifyPhoneOtp(phone, code);
    redirectAfterLogin(user);
  }

  async function handlePasswordLogin(phone: string, password: string) {
    const user = await loginWithPhonePassword(phone, password);
    redirectAfterLogin(user);
  }

  async function handleEmailLogin(email: string, password: string) {
    const user = await login({ email, password });
    redirectAfterLogin(user);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-7 shadow-sm sm:p-8">
        <LoginForm
          onVerifyOtp={handleVerifyOtp}
          onLoginWithPassword={handlePasswordLogin}
          onLoginWithEmail={handleEmailLogin}
        />
      </div>
    </main>
  );
}
