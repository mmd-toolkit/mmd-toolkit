---
"prettier-plugin-mmd": minor
---

Print a space after a directive between two parts of a line in every diagram
type: `A %%{init: {}}%%--> B` becomes `A %%{init: {}}%% --> B`, and
`title %%{init: {}}%%T` becomes `title %%{init: {}}%% T`. 0.6.0 began to print a
directive touching what follows it, so that a word that mermaid.js reads after
exactly one space would not be left with two, but that also removed the space
that you had written after a directive everywhere else. The space is printed
again, and a directive still touches what follows it where the space would make
mermaid.js reject the text or draw it differently, such as
`note %%{init: {}}%%for A "t"`.
