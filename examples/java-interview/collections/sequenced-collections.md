---
title: "What are sequenced collections in Java 21?"
---
<!-- answer -->

**Short answer:** New interfaces `SequencedCollection`, `SequencedSet` and `SequencedMap` give one API for collections with a defined encounter order: first and last element access and a reversed view.

#### Explanation

```java
list.getFirst();          // instead of list.get(0)
list.getLast();           // instead of list.get(list.size() - 1)
for (var x : list.reversed()) { }
linkedMap.firstEntry();
```

`List`, `Deque`, `LinkedHashSet`, `SortedSet`, `LinkedHashMap` and `SortedMap` take part.
