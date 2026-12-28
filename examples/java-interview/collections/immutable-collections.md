---
title: "What is the difference between List.of() and Collections.unmodifiableList()?"
---
<!-- answer -->

**Short answer:** `unmodifiableList` is a read-only view: changes to the original list show through it. `List.of` (Java 9) creates an unmodifiable list with its own data and rejects `null`.

#### Explanation

```java
List<String> src = new ArrayList<>(List.of("a"));
List<String> view = Collections.unmodifiableList(src);
List<String> copy = List.copyOf(src);   // Java 10
src.add("b");
// view: [a, b]   copy: [a]
```

Both throw `UnsupportedOperationException` on modification. Neither makes the elements themselves immutable.
