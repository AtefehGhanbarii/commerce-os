import { z } from "zod";

// اعتبارسنجی فرم ورود
export const loginSchema = z.object({
  email: z.string().min(1, "ایمیل الزامی است").email("فرمت ایمیل معتبر نیست"),

  password: z.string().min(1, "رمز عبور الزامی است"),
});

// اعتبارسنجی فرم ثبت‌نام
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "نام باید حداقل ۲ کاراکتر باشد")
      .max(100, "نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),

    email: z.string().min(1, "ایمیل الزامی است").email("فرمت ایمیل معتبر نیست"),

    password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد"),

    confirmPassword: z.string().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });

// Type خروجی فرم ورود
export type LoginFormValues = z.infer<typeof loginSchema>;

// Type خروجی فرم ثبت‌نام
export type RegisterFormValues = z.infer<typeof registerSchema>;
