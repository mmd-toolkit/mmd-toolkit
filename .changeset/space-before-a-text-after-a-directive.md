---
"prettier-plugin-mmd": minor
---

Print one space between a directive and a `;` or a `%%` that starts the text
after it: `title %%{x}%%;` becomes `title %%{x}%% ;`, and `title %%{x}%% %% c`
keeps its space. 0.6.0 began to print both against the directive, so that the
line printed as it does without one, but there they are text and read as a
separator or a comment. They are now spaced as a letter is, while a comment
still stays against the directive.
