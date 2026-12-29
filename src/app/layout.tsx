import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "highlight.js/styles/github.css";
import "./globals.css";
import pkg from "../../package.json";
import NavBar from "@/components/NavBar";
import { loadShelf } from "@/lib/shelf";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "InterviewShelf",
  description: "Refresh what you know before the interview.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const topics = (await loadShelf()).map(({ id, title, icon, version }, _, all) => ({
    id, icon,
    // show the version in the menu only when titles repeat
    title: version && all.filter((t) => t.title === title).length > 1 ? `${title} v${version}` : title,
  }));
  return (
    <html lang="en">
      <body className="d-flex flex-column min-vh-100">
        <NavBar topics={topics} />
        <main className="container py-4 page flex-grow-1">{children}</main>
        <footer className="border-top py-3 text-center small text-body-secondary">
          © 2026 <a href="https://github.com/rguziy" target="_blank" rel="noopener noreferrer">Ruslan Huzii</a> — MIT License
          <span className="ms-2">v{pkg.version}</span>
        </footer>
      </body>
    </html>
  );
}
