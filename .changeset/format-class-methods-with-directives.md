---
"prettier-plugin-mmd": minor
---

Format the gaps of a `class` method that holds a directive:
`+pay( %%{wrap}%% card )   Receipt` becomes `+pay(%%{wrap}%%card) Receipt`.
Since 0.3.0 a method was formatted only without a directive, so that adding one
to a method left its spaces as they were written. A method that holds a `;` or a
line break still stays as written.
