import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "highlight.js/styles/github.css";
import "./globals.css";
import NavBar from "@/components/NavBar";
import { loadShelf } from "@/lib/shelf";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "InterviewShelf",
  description: "Refresh what you know before the interview.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const topics = (await loadShelf()).map(({ id, title }) => ({ id, title }));
  return (
    <html lang="en">
      <body>
        <NavBar topics={topics} />
        <main className="container py-4 page">{children}</main>
      </body>
    </html>
  );
}
