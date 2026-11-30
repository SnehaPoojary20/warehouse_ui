import { useCallback, useEffect, useState } from "react";

import {
  createUser,
  deleteUser,
  getUsers,
  type CreateUserPayload,
} from "../api/usersApi";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Loader from "../components/common/Loader";
import type { User, UserRole } from "../types/auth";
import "./AdminUsersPage.css";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "TECHNICIAN" as UserRole,
  });

  const refresh = useCallback(async () => {
    try {
      const data = await getUsers();
      setUsers(data);
      setError(null);
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const payload: CreateUserPayload = {
      username: form.username,
      password: form.password,
      role: form.role,
    };

    try {
      await createUser(payload);
      setSuccess(`User ${form.username} created.`);
      setForm({
        username: "",
        password: "",
        role: "TECHNICIAN",
      });
      await refresh();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    }
  }

  async function handleDelete(targetUser: User) {
    setError(null);
    setSuccess(null);

    try {
      await deleteUser(targetUser.id);
      setSuccess(`User ${targetUser.username} removed.`);
      await refresh();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    }
  }

  if (isLoading) {
    return <Loader label="Loading users…" />;
  }

  return (
    <div className="users-page">
      <h1>User administration</h1>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      <form className="user-form" onSubmit={handleCreate} noValidate>
        <Input
          label="Username"
          value={form.username}
          onChange={(event) =>
            setForm((previous) => ({
              ...previous,
              username: event.target.value,
            }))
          }
          required
        />

        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(event) =>
            setForm((previous) => ({
              ...previous,
              password: event.target.value,
            }))
          }
          required
          minLength={12}
        />

        <label className="field">
          <span>Role</span>
          <select
            value={form.role}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                role: event.target.value as UserRole,
              }))
            }
          >
            <option value="TECHNICIAN">Technician</option>
            <option value="AUDITOR">Auditor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>

        <Button type="submit">Create user</Button>
      </form>

      <div className="user-list">
        {users.map((listUser) => (
          <div className="user-row" key={listUser.id}>
            <div>
              <strong>{listUser.username}</strong>
              <span className="user-role">{listUser.role}</span>
            </div>

            {listUser.id !== user?.id ? (
              <Button
                type="button"
                variant="danger"
                onClick={() => handleDelete(listUser)}
              >
                Remove access
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}