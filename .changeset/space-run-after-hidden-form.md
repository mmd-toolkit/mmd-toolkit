---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs after a `%%{ … }%%` that mermaid.js does not read
as a directive as one space: `chaotic --> %%{!x}%%   confusion` becomes
`chaotic --> %%{!x}%% confusion`. The run had been kept as written because some
versions of mermaid.js reject the text with no space there, so the spaces of two
like statements stayed different; one space is enough for every version. A
`gitGraph` keeps the run, since one space changes its drawing.
