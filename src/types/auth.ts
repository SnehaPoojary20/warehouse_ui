export type UserRole = "ADMIN" | "AUDITOR" | "TECHNICIAN";

export type User = {
  id: number;
  username: string;
  role: UserRole;
};

export type LoginCredentials = {
  username: string;
  password: string;
};

export type RegisterCredentials = {
  username: string;
  password: string;
  role: Exclude<UserRole, "ADMIN">;
};