---
"prettier-plugin-mmd": minor
---

Print one space between the `:` and the second description of a `state` alias:
`state "d" as A :  two` and `state "d" as A :two` become `state "d" as A : two`.
The spaces had been kept as written because mermaid.js reads them as part of the
description, but it draws the description without them, so they only made like
statements look different. A diagram that declares `white-space` keeps the
description as written.
