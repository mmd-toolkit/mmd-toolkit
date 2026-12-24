---
"prettier-plugin-mmd": minor
---

Print one space in the gaps of `agentflow` style, class, and click statements:
`style A  fill:red` becomes `style A fill: red`. The gaps had been kept because
the grammar takes exactly one whitespace character there, so one diagram could
hold both forms. Only the spaces that change the drawing stay, such as in
`linkStyle 0  stroke:red`.
