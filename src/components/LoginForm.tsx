"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "./api";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const reply = await call("/api/login", "POST", { user: form.get("user"), password: form.get("password") });
    setBusy(false);
    if (!reply.ok) return setError(reply.data.error ?? "Sign in failed.");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <label className="form-label" htmlFor="user">User</label>
      <input className="form-control mb-3" id="user" name="user" autoComplete="username" required />
      <label className="form-label" htmlFor="password">Password</label>
      <input className="form-control mb-3" id="password" name="password" type="password" autoComplete="current-password" required />
      <button className="btn btn-primary w-100" type="submit" disabled={busy}>🔑 Sign in</button>
    </form>
  );
}
