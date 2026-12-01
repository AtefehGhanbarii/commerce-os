"use client";

import { useRouter } from "next/navigation";
import { RegisterForm } from "@/src/features/auth/components/RegisterForm";
import { useAuth } from "@/src/features/auth/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  async function handleRegister(values: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    const user = await register(values);

    router.replace(user.role === "ADMIN" ? "/admin" : "/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-sm">
        <RegisterForm onSubmit={handleRegister} />
      </div>
    </main>
  );
}
