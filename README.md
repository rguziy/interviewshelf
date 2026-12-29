# 📚 InterviewShelf

![Version](https://img.shields.io/badge/version-0.3.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)

Refresh what you know before the interview. A self-hosted site that shows interview questions with
hidden answers: read, answer in your head, reveal.

- 📚 **Shelf**: the topics installed on your site
- 📦 **Pack**: one topic as a portable zip file
- 🃏 **Deck**: the cards for one practice session, built from the sections you select

## 🚀 Quick start

```bash
mkdir -p data
docker compose up -d --build
```

Open http://localhost:3000, choose **Admin**, sign in with `admin` / `admin`, set a new password
and import `examples/java-interview.zip`.

The container runs as user id 1000 and writes to `./data`. If your id differs:
`PUID=$(id -u) PGID=$(id -g) docker compose up -d`.

Without Docker (Node.js 22+): `npm ci && npm run dev`.

## 📦 Managing topics

| Action | Who |
| --- | --- |
| Browse, practice, export | everyone |
| Import, replace, delete | admin |

Importing a Pack with an existing topic id asks for confirmation and replaces the topic completely.
You can also edit files in `data/topics/` directly and reload the page.

**Forgot the password?** Delete `data/auth.json`; the default `admin` / `admin` returns.

The site speaks plain HTTP. To open it to the internet, put it behind an HTTPS reverse proxy that sets
`X-Forwarded-Proto` and `X-Forwarded-Host`. After 10 failed logins in 5 minutes, sign-in is paused.

Limits can be changed with `MAX_ZIP_MB`, `MAX_UNPACKED_MB`, `MAX_IMAGE_MB` and `MAX_PACK_FILES`.

## 🤖 Creating a Pack

Give [AUTHORING.md](AUTHORING.md) to your AI together with a topic name.

## 🗺️ Status

Done: browsing, hidden answers, practice (mixed or in order, resumes on the same device), mobile layout,
admin login, Pack import with validation, export, delete.

Later: self-rating, repetition of weak questions, statistics, search.

## 📄 License

© 2026 [Ruslan Huzii](https://github.com/rguziy) — [MIT License](LICENSE)
