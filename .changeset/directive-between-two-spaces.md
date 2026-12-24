---
"prettier-plugin-mmd": minor
---

Print a space after a directive between two parts of a line in every diagram
type: `A %%{init: {}}%%--> B` becomes `A %%{init: {}}%% --> B`. 0.6.0 began to
print a directive touching what follows it, to leave no second space before a
word, but that also removed the space that you had written. A directive still
touches what follows it where the space would change the diagram, such as
`note %%{init: {}}%%for A "t"`.
