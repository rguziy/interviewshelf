# InterviewShelf Pack Authoring Guide

This file is for an AI assistant (or a person) who creates or updates an InterviewShelf **Pack**.
A Pack is one topic, such as "Java Interview", delivered as a zip file.

**How to use:** give this file to your AI and say, for example:
"Create a Pack for a DevOps interview" or "Add a question about `==` vs `equals()` to this Pack".

## 1. Goal of the content

The reader is refreshing knowledge before an interview. They read a question, answer it mentally,
then reveal the answer. Write to restore memory, not to trick or grade.

## 2. Package layout

```text
java-interview/            <- topic folder, same name as the topic id
  topic.yaml
  collections/             <- one folder per section
    hashmap-internals.md   <- one file per question
    images/
      hashmap-buckets.png
```

Zip the topic folder to get the Pack: `java-interview.zip`.

## 3. topic.yaml

```yaml
formatVersion: 1
id: java-interview
title: Java Interview
icon: "☕"
version: "1.0"
description: Core Java questions
sections:
  - id: collections
    title: Collections
```

| Field | Required | Meaning |
| --- | --- | --- |
| `formatVersion` | yes | Always `1` |
| `id` | yes | Unique topic id. Keep it unchanged when you update the Pack |
| `title` | yes | Name shown in the menu |
| `description` | no | Short text under the title |
| `icon` | no | One emoji shown next to the title |
| `version` | no | Pack version as a quoted string, for example `"1.1"`: letters, digits, dots, hyphens, up to 20 |
| `sections` | no | Section order and titles; `id` is the folder name |

## 4. Question file

````markdown
---
title: "What is the difference between == and equals()?"
---
Optional details or code that belong to the question.

<!-- answer -->

**Short answer:** `==` compares references, `equals()` compares content
when the class overrides it.

#### Explanation

...
````

- Always put `title` in double quotes.
- Everything before `<!-- answer -->` is the question; everything after it is the answer.
- The question body may be empty when the title says it all. The answer must not be empty.
- The `<!-- answer -->` line appears exactly once, on its own line, outside code blocks.

## 5. Rules the importer enforces

- Topic, section and file names: lowercase letters, digits and hyphens. The file name is the question id.
- Only `topic.yaml`, `.md` files and PNG, JPEG, GIF or WebP images. No SVG.
- Images live in the section's `images/` folder and are linked with relative paths: `![Buckets](images/hashmap-buckets.png)`.
- No raw HTML or scripts.
- No nested sections. The section name `practice` is reserved.
- Limits: zip 20 MB, unpacked 50 MB, 5000 files, question file 100 KB, image 2 MB.

## 6. Writing guidelines

- Pick the questions interviewers actually ask about the topic. Put fundamentals and frequent questions first in your work, then the deeper ones.
- One question per file, one idea per question.
- Write the question the way an interviewer would say it.
- Start the answer with **Short answer:** (two to four sentences the reader could say aloud).
- Then `#### Explanation`: how and why it works, common pitfalls, and a small code example where it helps.
- State the version a fact applies to when it matters ("since Java 8").
- Verify technical facts. If you are not sure, check official documentation or leave the claim out.
- Write your own text; do not copy from books or websites.
- Default language is English. Another language is fine if the whole Pack uses it.

## 7. Updating an existing Pack

1. Unzip it and list the file names. They are descriptive, so this is enough to find duplicates.
2. Add or change only the files you need. Do not rewrite other questions.
3. Do not rename files or change the topic `id`.
   Raise `version`: `1.0` to `1.1` for changes, `2.0` for a large rework.
4. Edit `topic.yaml` only to add or reorder a section.
5. Zip the topic folder again and include every file. A Pack with a new `version` is installed next to the
   old one; a Pack with the same `id` and `version` replaces it completely.

## 8. Checklist before delivery

- [ ] `topic.yaml` is valid and `id` matches the folder name
- [ ] Every question file has a quoted `title` and exactly one `<!-- answer -->`
- [ ] No duplicate questions
- [ ] All image links point to files in the Pack
- [ ] Code examples are correct for the stated version
