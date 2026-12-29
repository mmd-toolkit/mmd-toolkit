---
"prettier-plugin-mmd": minor
---

Set the whitespace before the colon of a `gantt` task that has a directive
before it on its line, or a name that ends with one, as for the other tasks of
its section: `%%{init: {}}%% A task:a2, 2d` is now
`%%{init: {}}%% A task : a2, 2d`. Earlier versions left such a task out of the
column so that the whitespace beside a directive stayed as written, so its colon
was not lined up. Only the whitespace between the name and the colon is set now,
and a colon that touches a directive still does.
