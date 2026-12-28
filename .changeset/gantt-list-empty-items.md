---
"prettier-plugin-mmd": minor
---

Leave out the commas of empty items in `includes` and `excludes` of a `gantt`
chart: `includes ,a,` becomes `includes a`. They were printed as written so that
formatting changed only whitespace, which left commas that separate nothing. Now
they are left out, and a list of commas alone still keeps one.
