import Link from "next/link";
import { loadShelf } from "@/lib/shelf";

export default async function Home() {
  const topics = await loadShelf();
  return (
    <>
      <h1 className="h3">Your shelf</h1>
      <p className="text-body-secondary">Refresh what you know before the interview.</p>
      {topics.length === 0 ? (
        <div className="alert alert-info">
          The shelf is empty. Unzip a Pack into <code>data/topics/</code> and reload this page.
        </div>
      ) : (
        <div className="list-group">
          {topics.map((t) => (
            <Link key={t.id} href={`/topics/${t.id}`} className="list-group-item list-group-item-action">
              <div className="fw-semibold">{t.title}</div>
              <div className="small text-body-secondary">
                {t.description} · {t.sections.reduce((n, s) => n + s.questions.length, 0)} questions
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
