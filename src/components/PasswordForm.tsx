"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "./api";

export default function PasswordForm({ minLength }: { minLength: number }) {
  const router = useRouter();
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("next") !== data.get("repeat")) return setMessage({ type: "danger", text: "The new passwords differ." });
    const reply = await call("/api/password", "POST", { current: data.get("current"), next: data.get("next") });
    if (!reply.ok) return setMessage({ type: "danger", text: reply.data.error ?? "Password not changed." });
    form.reset();
    setMessage({ type: "success", text: "Password changed." });
    router.refresh();
  }

  const fields = [
    { name: "current", label: "Current password", auto: "current-password" },
    { name: "next", label: `New password (at least ${minLength} characters)`, auto: "new-password" },
    { name: "repeat", label: "Repeat new password", auto: "new-password" },
  ];

  return (
    <form onSubmit={submit}>
      {message && <div className={`alert alert-${message.type}`} role="alert">{message.text}</div>}
      {fields.map((f) => (
        <div className="mb-3" key={f.name}>
          <label className="form-label" htmlFor={f.name}>{f.label}</label>
          <input className="form-control" id={f.name} name={f.name} type="password" autoComplete={f.auto} required />
        </div>
      ))}
      <button className="btn btn-primary" type="submit">Change password</button>
    </form>
  );
}
