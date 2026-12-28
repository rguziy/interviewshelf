---
title: "How does HashMap work internally?"
---
<!-- answer -->

**Short answer:** `HashMap` keeps an array of buckets. The key's hash selects a bucket, and `equals()` finds the entry inside it. Average `get` and `put` are O(1).

![HashMap buckets with a collision chain](images/hashmap-buckets.png)

#### Explanation

1. The hash is spread as `h ^ (h >>> 16)`, so high bits also affect the index.
2. The index is `(n - 1) & hash`, where the table size `n` is a power of two.
3. Colliding entries form a linked list in the bucket.
4. Since Java 8, a bucket with more than 8 entries turns into a red-black tree, if the table has at least 64 buckets (otherwise the table is resized). Worst case improves from O(n) to O(log n) when keys are comparable.
5. When size exceeds capacity times load factor (16 and 0.75 by default), the table doubles.

One `null` key is allowed. `HashMap` is not thread-safe.
