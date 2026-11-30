import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { register } from "../api/authApi";
import { getApiErrorMessage } from "../api/client";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import type { UserRole } from "../types/auth";
import "./RegisterPage.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<UserRole, "ADMIN">>(
    "TECHNICIAN"
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await register({ username, password, role });
      navigate("/login", { replace: true });
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Create account</h1>
        <p className="auth-subtitle">
          Register for warehouse access. Admin accounts are provisioned by an
          administrator.
        </p>

        {error ? <Alert tone="error">{error}</Alert> : null}

        <Input
          label="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={12}
        />

        <label className="field">
          <span>Role</span>
          <select
            value={role}
            onChange={(event) =>
              setRole(event.target.value as Exclude<UserRole, "ADMIN">)
            }
          >
            <option value="TECHNICIAN">Technician</option>
            <option value="AUDITOR">Auditor</option>
          </select>
        </label>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}