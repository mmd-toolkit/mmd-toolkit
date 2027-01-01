---
"prettier-plugin-mmd": minor
---

Print one space between a directive and a form such as `%%{!x}%%`, which
mermaid.js does not read as a directive, where the two end the line of a
statement, or of a title or an accessibility line in an `architecture`,
`cynefin`, `info`, `packet`, `radar`, `railroad`, or `wardley` diagram:
`title a %%{x}%%   %%{!x}%%` becomes `title a %%{x}%% %%{!x}%%`, and
`axis a %%{x}%% %%{!x}%%` is no longer printed as `axis a %%{x}%%%%{!x}%%`.
