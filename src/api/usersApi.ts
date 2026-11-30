import api from "./client";
import type { User, UserRole } from "../types/auth";

export type CreateUserPayload = {
  username: string;
  password: string;
  role: UserRole;
};

export async function getUsers(): Promise<User[]> {
  const response = await api.get<User[]>("/api/users/");
  return response.data;
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  const response = await api.post<User>("/api/users/", payload);
  return response.data;
}

export async function updateUser(
  userId: number,
  payload: Partial<CreateUserPayload>
): Promise<User> {
  const response = await api.patch<User>(`/api/users/${userId}/`, payload);
  return response.data;
}

export async function deleteUser(userId: number): Promise<void> {
  await api.delete(`/api/users/${userId}/`);
}