---
"prettier-plugin-mmd": minor
---

Print the value of a `sankey` link without quotes also where it holds a
character such as `&` or `+`, and with runs of spaces as one space: `a,b,"+1"`
becomes `a,b,1`. Earlier versions kept these as written because only plain texts
and names had been compared, although mermaid.js draws them the same.
