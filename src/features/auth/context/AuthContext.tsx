"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  loginWithPhonePassword as loginWithPhonePasswordRequest,
  verifyPhoneOtp as verifyPhoneOtpRequest,
  logoutUser,
  registerUser,
  type AuthUser,
} from "../services/auth.service";

import type {
  LoginFormValues,
  RegisterFormValues,
} from "../schemas/auth.schema";

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (values: LoginFormValues) => Promise<AuthUser>;
  loginWithPhonePassword: (phone: string, password: string) => Promise<AuthUser>;
  verifyPhoneOtp: (phone: string, code: string) => Promise<AuthUser>;
  register: (values: RegisterFormValues) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((response) => setUser(response.data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (values: LoginFormValues) => {
    const response = await loginUser(values);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const loginWithPhonePassword = useCallback(async (phone: string, password: string) => {
    const response = await loginWithPhonePasswordRequest(phone, password);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const verifyPhoneOtp = useCallback(async (phone: string, code: string) => {
    const response = await verifyPhoneOtpRequest(phone, code);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const register = useCallback(async (values: RegisterFormValues) => {
    await registerUser(values);
    const response = await loginUser({ email: values.email, password: values.password });
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithPhonePassword,
        verifyPhoneOtp,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
