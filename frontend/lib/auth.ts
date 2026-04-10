import api from "@/lib/api";
import { TokenResponse } from "@/types";

export async function loginUser(
  email: string,
  password: string
): Promise<TokenResponse> {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function registerUser(
  email: string,
  password: string,
  fullName?: string
): Promise<TokenResponse> {
  const { data } = await api.post("/auth/register", {
    email,
    password,
    full_name: fullName,
  });
  return data;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function setStoredToken(token: string) {
  localStorage.setItem("access_token", token);
}

export function clearStoredToken() {
  localStorage.removeItem("access_token");
}
