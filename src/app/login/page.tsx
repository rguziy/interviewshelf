import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getSession } from "@/lib/auth";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="mx-auto" style={{ maxWidth: 360 }}>
      <h1 className="h3">Admin sign in</h1>
      <LoginForm />
    </div>
  );
}
