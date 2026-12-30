# 📚 InterviewShelf

![Version](https://img.shields.io/badge/version-1.0.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)

Refresh what you know before the interview. A self-hosted site that shows interview questions with
hidden answers: read, answer in your head, reveal. Six interview topics are included and ready to use.

- 📚 **Shelf**: the topics installed on your site
- 📦 **Pack**: one topic as a portable zip file
- 🃏 **Deck**: the cards for one practice session, built from the sections you select

## 🎒 Included topics

Your shelf is filled on the first start:

| Topic | Questions | Covers |
| --- | --- | --- |
| ☕ Java Interview | 108 | OOP, strings, collections, generics, exceptions, streams, concurrency, JVM, modern Java, Spring |
| 🍃 Spring Boot Interview | 72 | Spring Boot 4 |
| 🐹 Go Interview | 83 | Go |
| 🤖 AI Engineer Interview | 78 | AI application development with Python |
| 🌿 Git Interview | 58 | everyday and advanced Git |
| 🏛️ System Design Interview | 86 | monolith or microservices, reverse proxies, Redis, auth tokens, database sharding and more |

Need another topic? [Make your own Pack with AI](#-creating-a-pack).

## 📸 Screenshots

![Your shelf](docs/screenshots/shelf.png)

| Topic | Practice | Admin |
| --- | --- | --- |
| ![Topic](docs/screenshots/topic.png) | ![Practice](docs/screenshots/practice.png) | ![Admin](docs/screenshots/admin.png) |

## 🚀 Quick start

```bash
mkdir -p data
docker compose up -d --build
```

Open http://localhost:3000 and pick a topic. To import or delete topics, choose **Admin**, sign in with
`admin` / `admin` and set a new password.

The container runs as user id 1000 and writes to `./data`. If your id differs:
`PUID=$(id -u) PGID=$(id -g) docker compose up -d`.

Without Docker (Node.js 22+): `npm ci && npm run dev`.

## 📦 Managing topics

| Action | Who |
| --- | --- |
| Browse, practice, export | everyone |
| Import, replace, delete | admin |

Versions of a topic can stand on the shelf together: they are stored as `data/topics/<id>@<version>/`.
Importing a Pack whose `id` and `version` are both already installed asks for confirmation and replaces it.
You can also edit files in `data/topics/` directly and reload the page.

**Included topics** come from `examples/*.zip`. On start, each one that is new to your shelf is added once:

- a topic you delete stays deleted after a restart or update;
- an installed topic is never overwritten, so your edits stay;
- a newer version shipped with an update appears next to the old one.

The list of added topics is kept in `data/seeded.json`; delete that file and restart to get missing
ones back. To start with an empty shelf, set `SEED_EXAMPLES=false` (in `compose.yaml` under `environment:`)
before the first start.

**Forgot the password?** Delete `data/auth.json`; the default `admin` / `admin` returns.

The site speaks plain HTTP. To open it to the internet, put it behind an HTTPS reverse proxy that sets
`X-Forwarded-Proto` and `X-Forwarded-Host`. After 10 failed logins in 5 minutes, sign-in is paused.

Limits can be changed with `MAX_ZIP_MB`, `MAX_UNPACKED_MB`, `MAX_IMAGE_MB` and `MAX_PACK_FILES`.

## 🤖 Creating a Pack

1. Give [AUTHORING.md](AUTHORING.md) to your AI assistant and name the topic, for example:
   *"Using this guide, make a Kubernetes interview Pack for a middle DevOps engineer."*
2. Ask for the result as a zip file.
3. In **Admin**, import it. If something is wrong with the format, the site lists the problems:
   send them back to the AI.

AI can be wrong, so check answers that look doubtful. New Packs are welcome: add the zip to `examples/`
and open a pull request.

## 🗺️ Status

Done: browsing, hidden answers, practice (mixed or in order, resumes on the same device), mobile layout,
admin login, Pack import with validation, export, delete.

Later: self-rating, repetition of weak questions, statistics, search.

## 📄 License

© 2026 [Ruslan Huzii](https://github.com/rguziy) — [MIT License](LICENSE)
