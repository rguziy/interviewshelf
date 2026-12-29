"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, type Reply } from "./api";

type Item = { id: string; title: string; icon: string; version: string; questions: number };
type Message = { type: string; text: string; problems?: string[] };

export default function AdminTopics({ topics }: { topics: Item[] }) {
  const router = useRouter();
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);

  const failure = (reply: Reply): Message =>
    ({ type: "danger", text: reply.data.error ?? `Request failed (${reply.status}).`, problems: reply.data.problems });

  async function importPack(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage(null);
    let reply = await call("/api/topics", "POST", file);
    if (reply.status === 409 && reply.data.changes) {
      const { added, changed, removed } = reply.data.changes;
      const question = `${reply.data.error}\nReplace it?\n\nFiles added: ${added}, changed: ${changed}, removed: ${removed}`;
      if (!window.confirm(question)) {
        input.value = "";
        setBusy(false);
        return;
      }
      reply = await call("/api/topics?replace=1", "POST", file);
    }
    input.value = "";
    setBusy(false);
    if (!reply.ok) return setMessage(failure(reply));
    setMessage({ type: "success", text: `${reply.data.replaced ? "Replaced" : "Imported"}: ${reply.data.title}` });
    router.refresh();
  }

  async function remove(topic: Item) {
    const label = topic.version ? `${topic.title} v${topic.version}` : topic.title;
    if (!window.confirm(`Delete "${label}" with all its questions?`)) return;
    const reply = await call(`/api/topics/${topic.id}`, "DELETE");
    if (!reply.ok) return setMessage(failure(reply));
    setMessage({ type: "success", text: `Deleted: ${label}` });
    router.refresh();
  }

  return (
    <>
      {message && (
        <div className={`alert alert-${message.type}`} role="alert">
          {message.text}
          {message.problems && <ul className="mb-0 mt-2 small text-break">{message.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        </div>
      )}
      <label className="form-label" htmlFor="pack">📥 Import a Pack (zip)</label>
      <input className="form-control mb-3" id="pack" type="file" accept=".zip,application/zip" onChange={importPack} disabled={busy} />
      <ul className="list-group">
        {topics.map((t) => (
          <li key={t.id} className="list-group-item d-flex flex-wrap align-items-center gap-2">
            <div className="flex-grow-1">
              <span aria-hidden="true">{t.icon}</span> {t.title}
              <div className="small text-body-secondary">{t.questions} questions{t.version && ` · v${t.version}`}</div>
            </div>
            <a className="btn btn-sm btn-outline-secondary" href={`/api/topics/${t.id}/export`} download>📤 Export</a>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(t)}>🗑️ Delete</button>
          </li>
        ))}
        {topics.length === 0 && <li className="list-group-item text-body-secondary">The shelf is empty.</li>}
      </ul>
    </>
  );
}
