---
"prettier-plugin-mmd": minor
---

Join a line break after a directive inside a statement also where the line
before or after the statement is a `direction` statement: `A %%{init: {}}%%`,
`--> B %%{init: {}}%%`, and `direction LR` on three lines are now printed as
`A %%{init: {}}%% --> B %%{init: {}}%%` and `direction LR`.
