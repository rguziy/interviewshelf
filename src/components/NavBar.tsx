"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function NavBar({ topics }: { topics: { id: string; title: string; icon: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-dark">
      <div className="container page">
        <Link className="navbar-brand" href="/" onClick={() => setOpen(false)}>📚 InterviewShelf</Link>
        <button className="navbar-toggler" type="button" aria-label="Toggle menu" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${open ? " show" : ""}`}>
          <ul className="navbar-nav flex-grow-1">
            {topics.map((t) => (
              <li className="nav-item" key={t.id}>
                <Link className={`nav-link${pathname.startsWith(`/topics/${t.id}`) ? " active" : ""}`}
                  href={`/topics/${t.id}`} onClick={() => setOpen(false)}>
                  <span aria-hidden="true">{t.icon}</span> {t.title}
                </Link>
              </li>
            ))}
            <li className="nav-item ms-md-auto">
              <Link className={`nav-link${pathname === "/admin" || pathname === "/login" ? " active" : ""}`}
                href="/admin" onClick={() => setOpen(false)}>⚙️ Admin</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
