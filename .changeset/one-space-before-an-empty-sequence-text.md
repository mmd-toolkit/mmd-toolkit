---
"prettier-plugin-mmd": minor
---

Print one space after the `:` of a sequence message, note, or link statement
with an empty text: `A->>B:%%{init: {}}%%` followed by spaces becomes
`A ->> B: %%{init: {}}%%`. 0.9.0 began to keep the whitespace character written
there, because mermaid.js 10.9.8 rejects a `:` with nothing after it, so a tab
stayed a tab and some lines with a directive were left unformatted. A space now
gives that character, and a line with a `;` right after the `:` still stays as
written.
