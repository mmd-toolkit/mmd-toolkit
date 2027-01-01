---
"prettier-plugin-mmd": minor
---

Join a line break after a directive inside a statement also where the line
before or after the statement is a `direction` statement: `A %%{init: {}}%%`,
`--> B %%{init: {}}%%`, and `direction LR` on three lines are now printed as
`A %%{init: {}}%% --> B %%{init: {}}%%` and `direction LR`. Since 0.11.0 such a
break stayed beside every `direction` line, so that joining could not make a
second one, although a statement is never joined to the one after it. The break
now stays only where the joined lines of the statement itself would hold
`direction` and a value.
