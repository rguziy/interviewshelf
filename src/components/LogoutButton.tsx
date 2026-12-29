"use client";

import { useRouter } from "next/navigation";
import { call } from "./api";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await call("/api/logout", "POST");
    router.replace("/");
    router.refresh();
  }
  return <button type="button" className="btn btn-sm btn-outline-secondary" onClick={logout}>Sign out</button>;
}
