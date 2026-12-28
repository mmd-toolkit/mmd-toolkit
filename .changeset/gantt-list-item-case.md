---
"prettier-plugin-mmd": minor
---

Print `weekends` and the day names of a `gantt` chart in lower case, in
`includes`, `excludes`, `weekday`, and `weekend`: `excludes Weekends, Tuesday`
becomes `excludes weekends, tuesday`. These words were printed as written
because they are the author's text, except `monday` and `friday` after `weekday`
and `weekend`, which left words of one set in different cases. Now all of them
are in lower case, and every other item stays as written.
