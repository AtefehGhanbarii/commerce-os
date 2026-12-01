"use client";

import { useRouter } from "next/navigation";

import { LoginForm } from "@/src/features/auth/components/LoginForm";
import { useAuth } from "@/src/features/auth/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  async function handleLogin(values: { email: string; password: string }) {
    const user = await login(values);

    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");

    // جلوگیری از Redirect به آدرس‌های خارجی یا نامعتبر
    const isValidRedirect =
      redirect &&
      redirect.startsWith("/") &&
      !redirect.startsWith("//") &&
      !redirect.startsWith("/auth");

    // کاربر عادی اجازه ورود به مسیرهای مدیریت را ندارد
    const isAdminRoute = redirect?.startsWith("/admin");

    if (isValidRedirect && !(user.role !== "ADMIN" && isAdminRoute)) {
      router.replace(redirect);
      return;
    }

    router.replace(user.role === "ADMIN" ? "/admin" : "/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-sm">
        <LoginForm onSubmit={handleLogin} />
      </div>
    </main>
  );
}
