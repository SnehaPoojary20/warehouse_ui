import api, { TOKEN_KEY } from "./client";
import type { LoginCredentials, User } from "../types/auth";

type LoginResponse = User & { token: string };

export async function login(credentials: LoginCredentials): Promise<User> {
  const response = await api.post<LoginResponse>("/api/auth/login/", credentials);
  const { token, ...user } = response.data;

  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage unavailable: the session will not survive a page reload
  }

  return user;
}

export async function logout(): Promise<void> {
  try {
    await api.post("/api/auth/logout/");
  } finally {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  }
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<User>("/api/me/");
  return response.data;
}