---
"prettier-plugin-mmd": minor
---

Print one space between the `:` and the second description of a `state` alias:
`state "d" as A :two` becomes `state "d" as A : two`. The spaces had been kept
because mermaid.js reads them as a part of the description, but it draws the
description without them. A diagram that declares `white-space` keeps them.
