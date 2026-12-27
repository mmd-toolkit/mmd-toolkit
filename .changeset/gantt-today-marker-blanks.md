---
"prettier-plugin-mmd": minor
---

Print the value of `todayMarker` of a `gantt` chart without the spaces and tabs
at its ends: `todayMarker stroke:#0f0` followed by two spaces loses them. The
whole value was printed as written because `todayMarker off` with spaces after
it draws the line of today, which also kept spaces that draw nothing after every
other value. Now only a value that is `off` without those spaces, or that is
blank, stays as written.
