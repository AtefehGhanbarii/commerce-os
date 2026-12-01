"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";

import { Button } from "@/src/components/ui/button/Button";
import { Heading } from "@/src/components/ui/heading/Heading";
import { Input } from "@/src/components/ui/input/Input";
import { FormField } from "@/src/components/ui/form/FormField";
import { FormError } from "@/src/components/ui/form/FormError";
import { PasswordToggle } from "@/src/components/ui/input/PasswordToggle";

type RegisterFormProps = {
  onSubmit: (values: RegisterFormValues) => Promise<void>;
};

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function handleRegister(data: RegisterFormValues) {
    setServerError("");

    try {
      await onSubmit(data);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "ثبت‌نام با خطا مواجه شد. دوباره تلاش کنید.",
      );
    }
  }

  return (
    <form
      dir="rtl"
      onSubmit={handleSubmit(handleRegister)}
      className="flex w-full flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <Heading level={1} variant="h2">
          ایجاد حساب کاربری
        </Heading>

        <p className="text-sm text-muted-foreground">
          برای ساخت حساب، اطلاعات زیر را وارد کنید.
        </p>
      </div>

      <FormField label="نام" htmlFor="name" error={errors.name?.message}>
        <Input
          id="name"
          type="text"
          placeholder="نام خود را وارد کنید"
          autoComplete="name"
          {...register("name")}
        />
      </FormField>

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
            placeholder="حداقل ۸ کاراکتر"
            autoComplete="new-password"
            className="pl-11"
            {...register("password")}
          />

          <PasswordToggle
            visible={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
          />
        </div>
      </FormField>

      <FormField
        label="تکرار رمز عبور"
        htmlFor="confirmPassword"
        error={errors.confirmPassword?.message}
      >
        <div className="relative">
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="رمز عبور را دوباره وارد کنید"
            autoComplete="new-password"
            className="pl-11"
            {...register("confirmPassword")}
          />

          <PasswordToggle
            visible={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((prev) => !prev)}
          />
        </div>
      </FormField>

      <FormError message={serverError} />

      <Button type="submit" block loading={isSubmitting}>
        ثبت‌نام
      </Button>
    </form>
  );
}
