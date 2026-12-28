---
title: "What are the main interfaces of the Java Collections Framework?"
---
<!-- answer -->

**Short answer:** `Collection` is the root for `List` (ordered, duplicates allowed), `Set` (no duplicates) and `Queue`/`Deque` (processing order). `Map` stores key-value pairs and does not extend `Collection`.

#### Explanation

| Interface | Typical implementations | Choose it when |
| --- | --- | --- |
| `List` | `ArrayList`, `LinkedList` | position matters |
| `Set` | `HashSet`, `LinkedHashSet`, `TreeSet` | elements must be unique |
| `Queue` / `Deque` | `ArrayDeque`, `PriorityQueue` | you process elements in turn |
| `Map` | `HashMap`, `LinkedHashMap`, `TreeMap` | you look up by key |

`HashSet` is implemented on top of `HashMap`: elements are stored as keys.
