import { redirect } from "next/navigation";
import AdminTopics from "@/components/AdminTopics";
import LogoutButton from "@/components/LogoutButton";
import PasswordForm from "@/components/PasswordForm";
import { MIN_PASSWORD, getSession } from "@/lib/auth";
import { loadShelf } from "@/lib/shelf";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const topics = session.mustChange ? [] : (await loadShelf()).map((t) => ({
    id: t.id, title: t.title, icon: t.icon, version: t.version,
    questions: t.sections.reduce((n, s) => n + s.questions.length, 0),
  }));

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 m-0">⚙️ Admin</h1>
        <LogoutButton />
      </div>
      {session.mustChange ? (
        <>
          <div className="alert alert-warning">Change the default password before you continue.</div>
          <PasswordForm minLength={MIN_PASSWORD} />
        </>
      ) : (
        <>
          <AdminTopics topics={topics} />
          <details className="mt-4">
            <summary className="mb-3">Change password</summary>
            <PasswordForm minLength={MIN_PASSWORD} />
          </details>
        </>
      )}
    </>
  );
}
