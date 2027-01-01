---
"prettier-plugin-mmd": minor
---

Print no whitespace before a hidden `%%{ }%%` form that stands beside a port
colon of an `architecture` edge: `a: %%{!x}%% R -- L:b` becomes
`a:%%{!x}%% R -- L:b`. 0.11.1 kept the spaces around such a form as written,
because mermaid.js rejects the text without the one after it, so the colon had a
space on one side where a form stood beside it. The space before the form is now
removed, as beside any port colon, and the one after it stays.
