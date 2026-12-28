"use client";

import { useEffect, useState } from "react";

type Card = { id: string; section: string; question: React.ReactNode; answer: React.ReactNode };
type Deck = { ids: string[]; position: number };

function shuffle(ids: string[]): string[] {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Restores the saved deck, or builds a new one if the set of cards has changed. */
function openDeck(key: string, ids: string[], mixed: boolean): Deck {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Deck | null;
    const known = new Set(ids);
    if (saved && saved.ids.length === ids.length && saved.ids.every((id) => known.has(id))
      && Number.isInteger(saved.position) && saved.position >= 0 && saved.position < ids.length) {
      return saved;
    }
  } catch {
    // Storage is unavailable or damaged: start a new deck.
  }
  return { ids: mixed ? shuffle(ids) : ids, position: 0 };
}

export default function Practice({ deckKey, mixed, cards }: { deckKey: string; mixed: boolean; cards: Card[] }) {
  const [deck, setDeck] = useState<Deck | null>(null);
  const [shown, setShown] = useState(false);
  const allIds = cards.map((c) => c.id);
  const signature = allIds.join("|");

  useEffect(() => {
    setDeck(openDeck(deckKey, signature.split("|"), mixed));
  }, [deckKey, signature, mixed]);

  useEffect(() => {
    if (!deck) return;
    try {
      localStorage.setItem(deckKey, JSON.stringify(deck));
    } catch {
      // Practice still works without saving.
    }
  }, [deckKey, deck]);

  if (!deck) return <p className="mt-3 text-body-secondary">Loading…</p>;
  const card = cards.find((c) => c.id === deck.ids[deck.position]);
  if (!card) return null;

  const go = (position: number) => {
    setShown(false);
    setDeck({ ...deck, position });
  };
  const restart = () => {
    setShown(false);
    setDeck({ ids: mixed ? shuffle(allIds) : allIds, position: 0 });
  };
  const last = deck.position === deck.ids.length - 1;

  return (
    <div className="mt-3">
      <div className="d-flex justify-content-between small text-body-secondary mb-2">
        <span>{card.section}</span>
        <span>{deck.position + 1} / {deck.ids.length}</span>
      </div>
      <div className="card mb-3">
        <div className="card-body">
          {card.question}
          {shown && <div className="border-top mt-3 pt-3">{card.answer}</div>}
        </div>
      </div>
      <div className="d-grid gap-2 mb-2">
        <button type="button" className="btn btn-primary btn-lg" aria-expanded={shown} onClick={() => setShown(!shown)}>
          {shown ? "🙈 Hide answer" : "💡 Show answer"}
        </button>
      </div>
      <div className="d-flex gap-2">
        <button type="button" className="btn btn-outline-secondary flex-fill" disabled={deck.position === 0}
          onClick={() => go(deck.position - 1)}>Previous</button>
        {last ? (
          <button type="button" className="btn btn-success flex-fill" onClick={restart}>Start again</button>
        ) : (
          <button type="button" className="btn btn-outline-secondary flex-fill" onClick={() => go(deck.position + 1)}>Next</button>
        )}
      </div>
      <div className="text-center mt-2">
        <button type="button" className="btn btn-link btn-sm" onClick={restart}>
          {mixed ? "🔀 Reshuffle" : "⏮️ Back to first"}
        </button>
      </div>
    </div>
  );
}
