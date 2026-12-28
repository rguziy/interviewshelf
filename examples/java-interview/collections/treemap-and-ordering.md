---
title: "How do HashMap, LinkedHashMap and TreeMap differ in iteration order?"
---
<!-- answer -->

**Short answer:** `HashMap` guarantees no order. `LinkedHashMap` keeps insertion order (or access order). `TreeMap` keeps keys sorted, with O(log n) operations.

#### Explanation

`TreeMap` is a red-black tree. It offers range and neighbor methods such as `floorKey`, `ceilingKey`, `headMap` and `tailMap`. It treats keys as the same when `compareTo` or the `Comparator` returns 0, even if `equals` returns `false`.

An LRU cache is a classic use of `LinkedHashMap`:

```java
class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int max;
    LruCache(int max) { super(16, 0.75f, true); this.max = max; }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) {
        return size() > max;
    }
}
```
