"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/src/features/auth/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading || user) return;

    const returnTo =
      pathname + (typeof window !== "undefined" ? window.location.search : "");

    router.replace(`/auth/login?redirect=${encodeURIComponent(returnTo)}`);
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-border border-t-primary" />

          <p className="text-sm text-muted-foreground">
            در حال بررسی وضعیت ورود...
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
