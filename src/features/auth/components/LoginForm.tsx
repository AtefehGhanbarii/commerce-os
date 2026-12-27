"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

import { Button } from "@/src/components/ui/button/Button";
import { Heading } from "@/src/components/ui/heading/Heading";
import { Input } from "@/src/components/ui/input/Input";
import { FormField } from "@/src/components/ui/form/FormField";
import { FormError } from "@/src/components/ui/form/FormError";
import { PasswordToggle } from "@/src/components/ui/input/PasswordToggle";

import {
  requestPhoneOtp,
  requestPasswordReset,
  resetPassword,
} from "../services/auth.service";

type LoginFormProps = {
  onVerifyOtp: (phone: string, code: string) => Promise<void>;
  onLoginWithPassword: (phone: string, password: string) => Promise<void>;
  onLoginWithEmail: (email: string, password: string) => Promise<void>;
};

type Step = "phone" | "otp" | "password" | "forgot" | "reset" | "email";

function normalizePhoneInput(value: string) {
  return value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function LoginForm({ onVerifyOtp, onLoginWithPassword, onLoginWithEmail }: LoginFormProps) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [developmentCode, setDevelopmentCode] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const formattedCountdown = `${String(Math.floor(countdown / 60)).padStart(2, "0")}:${String(countdown % 60).padStart(2, "0")}`;

  async function sendLoginCode() {
    setServerError("");
    setNotice("");
    setDevelopmentCode("");
    const normalized = normalizePhoneInput(phone).trim();
    if (!/^09\d{9}$/.test(normalized)) {
      setServerError("شماره موبایل را به‌درستی وارد کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await requestPhoneOtp(normalized);
      setPhone(normalized);
      setCode("");
      setCountdown(60);
      setDevelopmentCode(response.data.developmentCode ?? "");
      setNotice("کد تأیید برای شماره موبایل شما ارسال شد.");
      setStep("otp");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "ارسال کد با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    if (!/^\d{6}$/.test(code)) {
      setServerError("کد تأیید باید ۶ رقم باشد.");
      return;
    }
    setLoading(true);
    try {
      await onVerifyOtp(phone, code);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "کد تأیید معتبر نیست.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setLoading(true);
    try {
      await onLoginWithPassword(phone, password);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "ورود ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setServerError("ایمیل را به‌درستی وارد کنید.");
      return;
    }
    setLoading(true);
    try {
      await onLoginWithEmail(email.trim(), password);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "ورود ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setNotice("");
    const normalized = normalizePhoneInput(phone).trim();
    if (!/^09\d{9}$/.test(normalized)) {
      setServerError("شماره موبایل را به‌درستی وارد کنید.");
      return;
    }
    setLoading(true);
    try {
      const response = await requestPasswordReset(normalized);
      setPhone(normalized);
      setCode("");
      setDevelopmentCode(response.data.developmentCode ?? "");
      setCountdown(60);
      setNotice("در صورت وجود حساب تأییدشده، کد بازیابی ارسال می‌شود.");
      setStep("reset");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "ارسال کد بازیابی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    if (!/^\d{6}$/.test(code)) {
      setServerError("کد تأیید باید ۶ رقم باشد.");
      return;
    }
    if (newPassword.length < 8) {
      setServerError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(phone, code, newPassword);
      setNotice("رمز عبور تغییر کرد. اکنون می‌توانید وارد شوید.");
      setPassword("");
      setNewPassword("");
      setCode("");
      setDevelopmentCode("");
      setStep("password");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "تغییر رمز عبور ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    if (countdown > 0) return;
    setServerError("");
    setLoading(true);
    try {
      const response = step === "reset"
        ? await requestPasswordReset(phone)
        : await requestPhoneOtp(phone);
      setCountdown(60);
      setDevelopmentCode(response.data?.developmentCode ?? "");
      setNotice("کد جدید درخواست شد.");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "ارسال مجدد کد ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  function goTo(next: Step) {
    setServerError("");
    setNotice("");
    setStep(next);
  }

  return (
    <div dir="rtl" className="flex w-full flex-col gap-6">
      <div className="flex flex-col items-center gap-2">
        <div className="text-2xl font-black tracking-tight text-foreground">
          nova<span className="text-primary">gadget</span>
        </div>
        <span className="text-xs text-muted-foreground">ورود و ثبت‌نام</span>
      </div>

      {step === "phone" && (
        <form onSubmit={(event) => { event.preventDefault(); void sendLoginCode(); }} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">ورود | ثبت‌نام</Heading>
            <p className="text-sm text-muted-foreground">برای ادامه، شماره موبایل خود را وارد کنید.</p>
          </div>
          <FormField label="شماره موبایل" htmlFor="phone">
            <Input id="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" value={phone} onChange={(event) => setPhone(normalizePhoneInput(event.target.value))} />
          </FormField>
          <FormError message={serverError} />
          <Button type="submit" block loading={loading}>دریافت کد تأیید</Button>
          <p className="text-center text-xs leading-6 text-muted-foreground">
            با ورود یا ثبت‌نام، قوانین و مقررات فروشگاه را می‌پذیرید.
          </p>
          <button type="button" onClick={() => goTo("email")} className="text-sm text-muted-foreground hover:text-primary">
            ورود با ایمیل و رمز عبور (حساب‌های قبلی)
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerify} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">کد تأیید را وارد کنید</Heading>
            <p className="text-sm text-muted-foreground">کد تأیید برای شماره <bdi dir="ltr" className="font-semibold text-foreground">{phone}</bdi> پیامک شد.</p>
          </div>
          <FormField label="کد تأیید" htmlFor="otp-code">
            <Input id="otp-code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="------" value={code} onChange={(event) => setCode(normalizePhoneInput(event.target.value).replace(/\D/g, "").slice(0, 6))} className="text-center text-xl tracking-[0.5em]" />
          </FormField>
          {developmentCode && <p className="rounded-lg bg-surface p-3 text-center text-xs text-muted-foreground">کد آزمایشی محیط توسعه: <bdi dir="ltr">{developmentCode}</bdi></p>}
          <FormError message={serverError} />
          {notice && <p className="text-center text-sm text-muted-foreground">{notice}</p>}
          <Button type="submit" block loading={loading}>تأیید و ورود</Button>
          <div className="flex flex-col items-center gap-3 text-sm">
            <button type="button" onClick={() => goTo("password")} className="font-semibold text-primary hover:underline">ورود با رمز عبور</button>
            <button type="button" disabled={countdown > 0 || loading} onClick={() => void resendCode()} className="text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60">
              {countdown > 0 ? `دریافت مجدد کد تا ${formattedCountdown}` : "دریافت مجدد کد"}
            </button>
            <button type="button" onClick={() => goTo("phone")} className="text-muted-foreground hover:text-foreground">ویرایش شماره موبایل</button>
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={handlePasswordLogin} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">رمز عبور را وارد کنید</Heading>
            <p className="text-sm text-muted-foreground">ورود برای شماره <bdi dir="ltr" className="font-semibold text-foreground">{phone}</bdi></p>
          </div>
          <FormField label="رمز عبور" htmlFor="password">
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="رمز عبور خود را وارد کنید" value={password} onChange={(event) => setPassword(event.target.value)} className="pl-11" />
              <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />
            </div>
          </FormField>
          <FormError message={serverError} />
          {notice && <p className="text-center text-sm text-success">{notice}</p>}
          <Button type="submit" block loading={loading}>ورود</Button>
          <div className="flex flex-col items-center gap-3 text-sm">
            <button type="button" onClick={() => goTo("otp")} className="font-semibold text-primary hover:underline">ورود با رمز یک‌بارمصرف</button>
            <button type="button" onClick={() => goTo("forgot")} className="text-muted-foreground hover:text-foreground">فراموشی رمز عبور</button>
            <button type="button" onClick={() => goTo("phone")} className="text-muted-foreground hover:text-foreground">تغییر شماره موبایل</button>
          </div>
        </form>
      )}

      {step === "forgot" && (
        <form onSubmit={handleForgotPassword} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">بازیابی رمز عبور</Heading>
            <p className="text-sm text-muted-foreground">شماره موبایل حساب خود را وارد کنید تا کد بازیابی برایتان ارسال شود.</p>
          </div>
          <FormField label="شماره موبایل" htmlFor="forgot-phone">
            <Input id="forgot-phone" type="tel" inputMode="numeric" value={phone} onChange={(event) => setPhone(normalizePhoneInput(event.target.value))} placeholder="۰۹۱۲۳۴۵۶۷۸۹" />
          </FormField>
          <FormError message={serverError} />
          <Button type="submit" block loading={loading}>ارسال کد بازیابی</Button>
          <button type="button" onClick={() => goTo("password")} className="text-sm text-primary hover:underline">بازگشت به ورود با رمز عبور</button>
        </form>
      )}

      {step === "email" && (
        <form onSubmit={handleEmailLogin} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">ورود با ایمیل</Heading>
            <p className="text-sm text-muted-foreground">این روش برای حساب‌هایی است که پیش از ورود پیامکی ساخته شده‌اند.</p>
          </div>
          <FormField label="ایمیل" htmlFor="legacy-email">
            <Input id="legacy-email" type="email" autoComplete="email" placeholder="example@email.com" value={email} onChange={(event) => setEmail(event.target.value)} />
          </FormField>
          <FormField label="رمز عبور" htmlFor="legacy-password">
            <Input id="legacy-password" type="password" autoComplete="current-password" placeholder="رمز عبور" value={password} onChange={(event) => setPassword(event.target.value)} />
          </FormField>
          <FormError message={serverError} />
          <Button type="submit" block loading={loading}>ورود</Button>
          <button type="button" onClick={() => goTo("phone")} className="text-sm text-primary hover:underline">بازگشت به ورود با شماره موبایل</button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Heading level={1} variant="h2">تعیین رمز عبور جدید</Heading>
            <p className="text-sm text-muted-foreground">کد بازیابی ارسال‌شده به <bdi dir="ltr">{phone}</bdi> را وارد کنید.</p>
          </div>
          <FormField label="کد تأیید" htmlFor="reset-code">
            <Input id="reset-code" dir="ltr" inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="------" value={code} onChange={(event) => setCode(normalizePhoneInput(event.target.value).replace(/\D/g, "").slice(0, 6))} className="text-center tracking-[0.5em]" />
          </FormField>
          <FormField label="رمز عبور جدید" htmlFor="new-password">
            <Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="حداقل ۸ کاراکتر" />
          </FormField>
          {developmentCode && <p className="rounded-lg bg-surface p-3 text-center text-xs text-muted-foreground">کد آزمایشی محیط توسعه: <bdi dir="ltr">{developmentCode}</bdi></p>}
          <FormError message={serverError} />
          {notice && <p className="text-center text-sm text-muted-foreground">{notice}</p>}
          <Button type="submit" block loading={loading}>ثبت رمز عبور جدید</Button>
          <button type="button" disabled={countdown > 0 || loading} onClick={() => void resendCode()} className="text-sm text-muted-foreground disabled:opacity-50">
            {countdown > 0 ? `دریافت مجدد کد تا ${formattedCountdown}` : "دریافت مجدد کد"}
          </button>
        </form>
      )}

      <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
        بازگشت به <Link href="/" className="font-medium text-primary hover:underline">فروشگاه</Link>
      </div>
    </div>
  );
}
