# 📚 InterviewShelf

![Version](https://img.shields.io/badge/version-0.2.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)

Refresh what you know before the interview. A self-hosted site that shows interview questions with
hidden answers: read, answer in your head, reveal.

- 📚 **Shelf**: the topics installed on your site
- 📦 **Pack**: one topic as a portable zip file
- 🃏 **Deck**: the cards for one practice session, built from the sections you select

## 🚀 Quick start

```bash
mkdir -p data/topics
unzip examples/java-interview.zip -d data/topics
docker compose up -d --build
```

Open http://localhost:3000.

Without Docker (Node.js 22+): `npm ci && npm run dev`.

## 📦 Adding and removing topics

For now, unzip a Pack into `data/topics/` or delete its folder, then reload the page.
Invalid files are skipped; the reason is in `docker compose logs`.

Unzip only Packs you trust: import validation is not implemented yet.

## 🤖 Creating a Pack

Give [AUTHORING.md](AUTHORING.md) to your AI together with a topic name.

## 🗺️ Status

Done: browsing, hidden answers, practice (mixed or in order, resumes on the same device), mobile layout.

Planned: admin login, Pack import with validation, export, delete.

## 📄 License

© 2026 [Ruslan Huzii](https://github.com/rguziy) — [MIT License](LICENSE)
