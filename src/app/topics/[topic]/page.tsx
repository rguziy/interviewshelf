import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTopic } from "@/lib/shelf";

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const topic = await loadTopic((await params).topic);
  if (!topic) notFound();

  return (
    <>
      <h1 className="h3">
        <span aria-hidden="true">{topic.icon}</span> {topic.title}
        {topic.version && <span className="badge text-bg-light border ms-2 fs-6">v{topic.version}</span>}
      </h1>
      <p className="text-body-secondary">{topic.description}</p>
      <p><a className="btn btn-sm btn-outline-secondary" href={`/api/topics/${topic.id}/export`} download>📤 Export Pack</a></p>
      <form action={`/topics/${topic.id}/practice`} method="get">
        <ul className="list-group mb-3">
          {topic.sections.map((s) => (
            <li key={s.id} className="list-group-item d-flex align-items-center gap-3">
              <input className="form-check-input m-0" type="checkbox" name="s" value={s.id} id={`s-${s.id}`} defaultChecked />
              <label className="flex-grow-1" htmlFor={`s-${s.id}`}>
                {s.title} <span className="badge text-bg-secondary">{s.questions.length}</span>
              </label>
              <Link className="btn btn-sm btn-outline-secondary" href={`/topics/${topic.id}/${s.id}`}>👀 Browse</Link>
            </li>
          ))}
        </ul>
        <div className="d-flex flex-wrap align-items-center gap-3">
          <div className="form-check">
            <input className="form-check-input" type="radio" name="order" value="mixed" id="mixed" defaultChecked />
            <label className="form-check-label" htmlFor="mixed">🔀 Mixed</label>
          </div>
          <div className="form-check">
            <input className="form-check-input" type="radio" name="order" value="sequential" id="sequential" />
            <label className="form-check-label" htmlFor="sequential">➡️ In order</label>
          </div>
          <button className="btn btn-primary ms-auto" type="submit">🎯 Practice</button>
        </div>
      </form>
    </>
  );
}
