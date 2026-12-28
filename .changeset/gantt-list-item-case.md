---
"prettier-plugin-mmd": minor
---

Print `weekends` and the day names of a `gantt` chart in lower case, in
`includes`, `excludes`, `weekday`, and `weekend`: `excludes Weekends, Tuesday`
becomes `excludes weekends, tuesday`. List items were printed as written, and a
day other than `monday` and `friday` too, which left words of one set in
different cases. Now all of them are in lower case, and every other item stays
as written.
