---
title: "How can you create a thread-safe Set in Java?"
---
<!-- answer -->

**Short answer:** The right choice depends on the concurrency pattern. `ConcurrentHashMap.newKeySet()` is a common choice for concurrent access, `Collections.synchronizedSet()` wraps a regular set with synchronization, and `CopyOnWriteArraySet` can suit small sets with many reads and few writes.

#### Explanation

```java
Set<String> concurrent = ConcurrentHashMap.newKeySet();

Set<String> synchronizedSet =
        Collections.synchronizedSet(new HashSet<>());

Set<String> readMostly = new CopyOnWriteArraySet<>();
```

Key differences:

- **`ConcurrentHashMap.newKeySet()`** supports concurrent additions, removals, and lookups without locking the entire set for every operation. Its iterators are weakly consistent.
- **`Collections.synchronizedSet()`** synchronizes individual method calls. When iterating, synchronize on the wrapper yourself:

```java
synchronized (synchronizedSet) {
    for (String value : synchronizedSet) {
        // process value
    }
}
```

- **`CopyOnWriteArraySet`** copies its underlying array on mutations. Iteration is snapshot-based and does not require external synchronization, but writes are expensive.

Avoid choosing a concurrent collection automatically: consider the expected number of reads and writes, set size, and required iteration behavior.

