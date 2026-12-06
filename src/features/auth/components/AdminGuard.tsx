"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../context/AuthContext";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const isAdmin = !isLoading && user?.role === "ADMIN";

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    if (user.role !== "ADMIN") {
      router.replace("/");
    }
  }, [user, isLoading, router]);

  if (!isAdmin) {
    const message = isLoading
      ? "در حال بررسی دسترسی..."
      : !user
        ? "در حال انتقال به صفحه ورود..."
        : "شما اجازه دسترسی به پنل مدیریت را ندارید.";

    return (
      <div className="flex min-h-screen items-center justify-center">
        {message}
      </div>
    );
  }

  return children;
}
