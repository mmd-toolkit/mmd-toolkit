---
"prettier-plugin-mmd": minor
---

Print a directive with a space on each side where the gap it stands in has a
space, in every diagram type: `A %%{init: {}}%%--> B` becomes
`A %%{init: {}}%% --> B`. 0.6.0 began to print the directive touching the unit
after it, so that a unit that mermaid.js reads after exactly one whitespace
character, such as the `for` of a class `note for`, is not left with two, but
that also joined the directive to the next unit everywhere and took away the
space that the writer put after it. The directive now touches the unit after it
only before a unit for which the form with the space is rejected or draws
something else, as in `note %%{init: {}}%%for A "t"`, and keeps the space of the
gap everywhere else, also after the keyword of a title: `title %%{init: {}}%%T`
becomes `title %%{init: {}}%% T`.
