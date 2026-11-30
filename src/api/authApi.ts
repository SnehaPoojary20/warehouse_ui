import api from "./client";
import type {
  LoginCredentials,
  RegisterCredentials,
  User,
} from "../types/auth";

export async function login(
  credentials: LoginCredentials
): Promise<User> {
  const response = await api.post<User>("/api/auth/login/", credentials);
  return response.data;
}

export async function register(
  credentials: RegisterCredentials
): Promise<User> {
  const response = await api.post<User>("/api/auth/register/", credentials);
  return response.data;
}

export async function logout(): Promise<void> {
  await api.post("/api/auth/logout/");
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<User>("/api/me/");
  return response.data;
}