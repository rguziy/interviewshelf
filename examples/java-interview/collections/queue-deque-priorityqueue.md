---
title: "When do you use ArrayDeque and PriorityQueue?"
---
<!-- answer -->

**Short answer:** `ArrayDeque` is the default stack and FIFO queue. `PriorityQueue` returns the smallest element first, according to natural order or a `Comparator`.

#### Explanation

- `ArrayDeque`: add and remove at both ends in amortized O(1); no `null` elements. Prefer it to the legacy `Stack` class.
- `PriorityQueue`: a binary heap; `offer` and `poll` are O(log n), `peek` is O(1). Iterating over it does not give sorted order.
- For producer and consumer threads use a `BlockingQueue` such as `ArrayBlockingQueue` or `LinkedBlockingQueue`.
