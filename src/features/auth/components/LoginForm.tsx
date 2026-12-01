"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";

import { Button } from "@/src/components/ui/button/Button";
import { Heading } from "@/src/components/ui/heading/Heading";
import { Input } from "@/src/components/ui/input/Input";
import { FormField } from "@/src/components/ui/form/FormField";
import { FormError } from "@/src/components/ui/form/FormError";
import { PasswordToggle } from "@/src/components/ui/input/PasswordToggle";

type LoginFormProps = {
  onSubmit: (values: LoginFormValues) => Promise<void>;
};

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleLogin(data: LoginFormValues) {
    setServerError("");

    try {
      await onSubmit(data);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "ورود با خطا مواجه شد. دوباره تلاش کنید.",
      );
    }
  }

  return (
    <form
      dir="rtl"
      onSubmit={handleSubmit(handleLogin)}
      className="flex w-full flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <Heading level={1} variant="h2">
          ورود به حساب کاربری
        </Heading>

        <p className="text-sm text-muted-foreground">
          برای ادامه، اطلاعات حساب خود را وارد کنید.
        </p>
      </div>

      <FormField label="ایمیل" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          placeholder="example@email.com"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>

      <FormField
        label="رمز عبور"
        htmlFor="password"
        error={errors.password?.message}
      >
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="رمز عبور خود را وارد کنید"
            autoComplete="current-password"
            className="pl-11"
            {...register("password")}
          />

          <PasswordToggle
            visible={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
          />
        </div>
      </FormField>

      <FormError message={serverError} />

      <Button type="submit" block loading={isSubmitting}>
        ورود
      </Button>
    </form>
  );
}
