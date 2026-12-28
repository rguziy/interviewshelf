import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Markdown from "@/components/Markdown";
import Practice from "@/components/Practice";
import { loadTopic } from "@/lib/shelf";

type Props = {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ s?: string | string[]; order?: string }>;
};

export default async function PracticePage({ params, searchParams }: Props) {
  const topic = await loadTopic((await params).topic);
  if (!topic) notFound();

  const { s, order } = await searchParams;
  const wanted = new Set([s ?? []].flat());
  const sections = topic.sections.filter((section) => wanted.has(section.id));
  if (sections.length === 0) redirect(`/topics/${topic.id}`);

  const mixed = order !== "sequential";
  const cards = sections.flatMap((section) =>
    section.questions.map((q) => ({
      id: `${section.id}/${q.id}`,
      section: section.title,
      question: (
        <>
          <h2 className="h5">{q.title}</h2>
          {q.body && <Markdown text={q.body} topic={topic.id} section={section.id} />}
        </>
      ),
      answer: <Markdown text={q.answer} topic={topic.id} section={section.id} />,
    })),
  );

  const deckKey = `deck:${topic.id}:${mixed ? "mixed" : "sequential"}:${sections.map((x) => x.id).join(",")}`;

  return (
    <>
      <Link href={`/topics/${topic.id}`}>← {topic.title}</Link>
      <Practice key={deckKey} deckKey={deckKey} mixed={mixed} cards={cards} />
    </>
  );
}
