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

export async function logoutUser(): Promise<void> {
  await api.post("/auth/logout");
}
