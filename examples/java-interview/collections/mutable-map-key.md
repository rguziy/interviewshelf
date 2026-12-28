---
title: "What happens if you change a key object after putting it into a HashMap?"
---
```java
List<String> key = new ArrayList<>(List.of("a"));
Map<List<String>, Integer> map = new HashMap<>();
map.put(key, 1);
key.add("b");
System.out.println(map.get(key));
```

<!-- answer -->

**Short answer:** It prints `null`. The hash code changed, but the entry stays in the bucket chosen by the old hash, so the lookup misses it.

#### Explanation

The entry is still counted by `size()` and visible during iteration, but `get`, `containsKey` and `remove` normally fail for it. Use immutable keys: `String`, boxed primitives, enums or records with immutable components.
