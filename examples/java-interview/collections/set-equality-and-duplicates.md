---
title: "How does a Set determine whether an element is a duplicate?"
---
<!-- answer -->

**Short answer:** A `Set` does not allow duplicate elements, but the way it identifies duplicates depends on the implementation. `HashSet` uses `hashCode()` and `equals()`, while `TreeSet` uses its natural ordering or a `Comparator`.

#### Explanation

For a `HashSet`, the hash code helps locate a bucket, and `equals()` determines whether an equal element is already present. Therefore, classes used in a `HashSet` should implement the `equals()` and `hashCode()` contract correctly.

```java
Set<String> names = new HashSet<>();
names.add(new String("Alex"));
names.add(new String("Alex"));

System.out.println(names.size()); // 1
```

A `TreeSet` considers two elements duplicates when its comparison returns `0`. This can differ from `equals()`, so its ordering should generally be consistent with `equals()` to satisfy the usual `Set` contract.

