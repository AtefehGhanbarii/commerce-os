import { apiRequest } from "@/src/lib/api/client";

import type {
  LoginFormValues,
  RegisterFormValues,
} from "../schemas/auth.schema";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

type AuthResponse = {
  message: string;
  data: {
    user: AuthUser;
  };
};

type CurrentUserResponse = {
  data: AuthUser;
};

export function loginUser(values: LoginFormValues): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: values,
  });
}

export function registerUser(
  values: RegisterFormValues,
): Promise<AuthResponse> {
  const { confirmPassword, ...data } = values;

  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: data,
  });
}

export function getCurrentUser(): Promise<CurrentUserResponse> {
  return apiRequest<CurrentUserResponse>("/auth/me");
}

export function logoutUser(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}
