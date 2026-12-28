---
title: "What is the difference between Comparable and Comparator?"
---
<!-- answer -->

**Short answer:** `Comparable` defines the natural order inside the class (`compareTo`). `Comparator` is a separate object (`compare`), so you can have many orders.

#### Explanation

Since Java 8 comparators are easy to compose:

```java
people.sort(Comparator.comparing(Person::lastName)
        .thenComparing(Person::age, Comparator.reverseOrder()));
```

Do not implement comparison with subtraction (`a - b`): it can overflow. Use `Integer.compare(a, b)`.
