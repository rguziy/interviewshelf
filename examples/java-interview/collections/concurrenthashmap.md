---
title: "How is ConcurrentHashMap different from a synchronized HashMap?"
---
<!-- answer -->

**Short answer:** A synchronized map locks the whole map for every call. `ConcurrentHashMap` lets reads proceed without locking and locks only the bucket being updated, so it scales much better.

#### Explanation

- Since Java 8 it uses CAS to fill an empty bucket and `synchronized` on the first node otherwise. Older versions used segment locks.
- `null` keys and values are not allowed.
- Iterators are weakly consistent; `size()` is only an estimate while other threads write.
- A check followed by an action is not atomic. Use the atomic methods:

```java
counts.merge(word, 1, Integer::sum);
cache.computeIfAbsent(key, this::load);
```
