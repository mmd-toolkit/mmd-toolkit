---
"prettier-plugin-mmd": minor
---

Print no whitespace before a hidden `%%{ }%%` form that stands beside a port
colon of an `architecture` edge: `a: %%{!x}%% R -- L:b` becomes
`a:%%{!x}%% R -- L:b`. 0.11.1 kept the space before such a form as written, so
the colon had a space on one side where a form stood beside it. That space is
now removed, as beside any port colon, and the space after the form stays, since
mermaid.js rejects the text without it.
