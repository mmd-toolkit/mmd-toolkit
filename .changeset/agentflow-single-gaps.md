---
"prettier-plugin-mmd": minor
---

Print one space in the gaps of `agentflow` style, class, and click statements:
`style A  fill:red` becomes `style A fill: red`, and a tab between `class` and
`A` becomes a space. These gaps had been kept as written because the grammar
takes exactly one whitespace character there, so one diagram could hold both
forms, although mermaid.js draws them the same. Only the spaces that change the
drawing stay, such as those before `stroke:` in `linkStyle 0  stroke:red`.
