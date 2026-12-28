---
title: "ArrayList or LinkedList: what is the difference and which do you use?"
---
<!-- answer -->

**Short answer:** `ArrayList` is backed by an array: access by index is O(1), insert or remove in the middle is O(n). `LinkedList` is a doubly linked list: access by index is O(n). In practice `ArrayList` is the default choice.

#### Explanation

- `ArrayList.add` at the end is amortized O(1). When the array is full it grows by about 1.5 times.
- `LinkedList` inserts in O(1) only when you already hold the position, for example through a `ListIterator`. Finding the position is still O(n).
- `LinkedList` allocates a node per element and has poor CPU cache locality.
- For a queue or a stack, `ArrayDeque` is usually better than `LinkedList`.
