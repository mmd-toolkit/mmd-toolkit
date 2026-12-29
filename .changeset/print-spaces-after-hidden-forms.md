---
"prettier-plugin-mmd": minor
---

Print the spaces and tabs between a hidden `---` block or a form such as
`%%{!x}%%` and a statement or comment after it on its line as one space:
`---   "A": 1` in a `pie` chart becomes `--- "A": 1`. Earlier versions kept them
as written because such a form takes the line break that follows it, so spaces
before a line break can decide whether a statement ends. A statement or comment
on the same line leaves no such line break, so they are now one space, while
spaces before a line break that a statement needs still stay.
