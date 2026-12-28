---
title: "What is the contract between equals() and hashCode()?"
---
<!-- answer -->

**Short answer:** Objects that are equal must have the same hash code. The reverse is not required: different objects may share a hash code. Override both or neither.

#### Explanation

If you override only `equals`, two equal objects usually get different hash codes, so `HashMap` and `HashSet` look in the wrong bucket.

```java
final class Point {
    private final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override public boolean equals(Object o) {
        return o instanceof Point p && p.x == x && p.y == y;
    }
    @Override public int hashCode() {
        return Objects.hash(x, y);
    }
}
```

`equals` must also be reflexive, symmetric, transitive, consistent and return `false` for `null`. Since Java 16, a `record` generates both methods for you.
