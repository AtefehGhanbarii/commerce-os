import { apiRequest } from "@/src/lib/api/client";

import type {
  LoginFormValues,
  RegisterFormValues,
} from "../schemas/auth.schema";

export type AuthUser = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  role: "USER" | "ADMIN";
  createdAt?: string;
};

type AuthResponse = {
  message: string;
  data: { user: AuthUser };
};

type CurrentUserResponse = { data: AuthUser };

export function loginUser(values: LoginFormValues): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", { method: "POST", body: values });
}

export function loginWithPhonePassword(identifier: string, password: string): Promise<AuthResponse> {
  const value = identifier.trim();
  const body = value.includes("@")
    ? { email: value.toLowerCase(), password }
    : { phone: value, password };

  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body,
  });
}

export type OtpRequestResponse = {
  message: string;
  data: { phone: string; expiresIn: number; accepted: boolean; developmentCode?: string };
};

export function requestPhoneOtp(phone: string): Promise<OtpRequestResponse> {
  return apiRequest<OtpRequestResponse>("/auth/otp/request", {
    method: "POST",
    body: { phone },
  });
}

export function verifyPhoneOtp(phone: string, code: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/otp/verify", {
    method: "POST",
    body: { phone, code },
  });
}

export function requestPasswordReset(phone: string): Promise<{ message: string; data: { phone: string; expiresIn: number; developmentCode?: string } }> {
  return apiRequest<{ message: string; data: { phone: string; expiresIn: number; developmentCode?: string } }>("/auth/password/forgot", {
    method: "POST",
    body: { phone },
  });
}

export function resetPassword(phone: string, code: string, newPassword: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/password/reset", {
    method: "POST",
    body: { phone, code, newPassword },
  });
}

export function registerUser(values: RegisterFormValues): Promise<{ message: string; data: AuthUser }> {
  return apiRequest<{ message: string; data: AuthUser }>("/auth/register", {
    method: "POST",
    body: values,
  });
}

export function getCurrentUser(): Promise<CurrentUserResponse> {
  return apiRequest<CurrentUserResponse>("/auth/me");
}

export function logoutUser(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/logout", { method: "POST" });
}
