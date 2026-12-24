---
"prettier-plugin-mmd": minor
---

Keep the nesting of the lines in an `eventmodeling` `data` or `note` body: a
line `sku: SHIRT-M` that stands two spaces deeper than the line `order:` above
it keeps these two spaces. Since 0.3.0 every line was given the same
indentation, to line the body up inside its block, which removed the nesting of
JSON, lists, and prose. The body is now moved as a whole, its shallowest line
one level in.
