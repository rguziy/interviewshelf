---
title: "What is the difference between HashSet, LinkedHashSet and TreeSet?"
---
<!-- answer -->

**Short answer:** `HashSet` provides no iteration-order guarantee and is usually the general-purpose choice. `LinkedHashSet` preserves insertion order. `TreeSet` keeps elements sorted according to their natural ordering or a supplied `Comparator`.

#### Explanation

| Implementation | Iteration order | Typical operation cost | Notes |
| --- | --- | --- | --- |
| `HashSet` | No guaranteed order | O(1) average for basic operations | Backed by a `HashMap` |
| `LinkedHashSet` | Insertion order | O(1) average for basic operations | Maintains a linked list of entries |
| `TreeSet` | Sorted order | O(log n) | Supports range and navigation operations |

Choose:
- `HashSet` when uniqueness matters and ordering does not.
- `LinkedHashSet` when you also need predictable insertion order.
- `TreeSet` when you need sorted iteration or operations such as `first()`, `last()`, `floor()` and `ceiling()`.

The average-time figures for hash-based sets assume a good hash distribution.

