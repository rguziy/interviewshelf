---
title: "Why do you get ConcurrentModificationException, and how do you avoid it?"
---
<!-- answer -->

**Short answer:** Iterators of `ArrayList`, `HashMap` and similar classes are fail-fast: if the collection is structurally modified other than through the iterator, they throw. It happens even in a single thread.

#### Explanation

```java
for (String s : list) {
    if (s.isEmpty()) list.remove(s);   // may throw
}
list.removeIf(String::isEmpty);        // correct, since Java 8
```

`Iterator.remove()` is also safe. Fail-fast behavior is best effort, so do not rely on it for correctness. Concurrent collections have weakly consistent or snapshot iterators that do not throw it.
