---
"prettier-plugin-mmd": minor
---

Print a directive between two spaces where the gap it stands in has a space, in
every diagram type: `A %%{init: {}}%%--> B` becomes `A %%{init: {}}%% --> B`. A
unit that mermaid.js reads after exactly one whitespace character, such as the
`for` of a class `note for`, keeps its form with the directive after one space.
