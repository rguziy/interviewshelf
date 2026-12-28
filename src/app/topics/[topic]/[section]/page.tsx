import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "@/components/Markdown";
import Reveal from "@/components/Reveal";
import { loadTopic } from "@/lib/shelf";

export default async function SectionPage({ params }: { params: Promise<{ topic: string; section: string }> }) {
  const { topic: topicId, section: sectionId } = await params;
  const topic = await loadTopic(topicId);
  const section = topic?.sections.find((s) => s.id === sectionId);
  if (!topic || !section) notFound();

  return (
    <>
      <Link href={`/topics/${topic.id}`}>← {topic.title}</Link>
      <h1 className="h3 mt-2">{section.title}</h1>
      {section.questions.map((q) => (
        <article key={q.id} className="card mb-3">
          <div className="card-body">
            <h2 className="h5">{q.title}</h2>
            {q.body && <Markdown text={q.body} topic={topic.id} section={section.id} />}
            <Reveal>
              <Markdown text={q.answer} topic={topic.id} section={section.id} />
            </Reveal>
          </div>
        </article>
      ))}
    </>
  );
}
