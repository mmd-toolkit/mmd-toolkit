---
"prettier-plugin-mmd": minor
---

Print a directive that ends a `journey` task name with one space before it and
the colon touching it: `B%%{init: {}}%% : 3` becomes `B %%{init: {}}%%: 3`.
0.9.0 and 0.11.0 left such a task as written because they set no spacing around
a directive there, which kept spaces before the colon that the diagram does not
show. A directive now has one form there, and a task named `title` or `section`
still stays as written, so that it remains a task.
