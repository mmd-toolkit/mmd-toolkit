---
"prettier-plugin-mmd": minor
---

Print one space before a directive that ends a line or an agentflow name, and
after one between two parts of a line: `A --> B%%{wrap}%%` becomes
`A --> B %%{wrap}%%`, and `A %%{wrap}%%--> B` becomes `A %%{wrap}%% --> B`.
Earlier versions left them as written because mermaid.js can read the space as a
part of the text (since 0.6.0 where a directive holds a `;` or a line break),
and 0.6.0 also removed a space that you had written after one. A directive still
touches where the space would change the diagram, as in
`note %%{init: {}}%%for A "t"`.
