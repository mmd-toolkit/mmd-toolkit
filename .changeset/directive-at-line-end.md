---
"prettier-plugin-mmd": minor
---

Print one space before a directive that ends a line, in most diagram types, and
after one between two parts of a line: `A --> B%%{wrap}%%` becomes
`A --> B %%{wrap}%%`, and `A %%{wrap}%%--> B` becomes `A %%{wrap}%% --> B`.
Earlier versions left the whitespace there as written because mermaid.js can
read it as a part of the text (since 0.6.0 beside a directive that holds a `;`
or a line break), and 0.6.0 also removed a space that you had written after one,
to leave no second space before a word. A directive still touches where the
space would change the diagram, as in `note %%{init: {}}%%for A "t"`.
