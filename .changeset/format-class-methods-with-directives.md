---
"prettier-plugin-mmd": minor
---

Format the gaps of a `class` method that holds a directive:
`+pay( %%{wrap}%% card )   Receipt` becomes `+pay(%%{wrap}%%card) Receipt`.
Since 0.3.0 such a method was left as written, although a directive changes
nothing in how mermaid.js reads those gaps, so its spaces stayed uneven. The
directive stays where it is, and a method that holds a `;` is still left as
written.
