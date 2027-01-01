---
"prettier-plugin-mmd": patch
---

Keep the space between a directive and a form such as `%%{!x}%%`, which
mermaid.js does not read as a directive, where the two end the line of a
statement: `axis a %%{x}%% %%{!x}%%` is no longer printed as
`axis a %%{x}%%%%{!x}%%`.
