---
"prettier-plugin-mmd": minor
---

Print `showData` on the header line of a `pie` chart when a directive ends that
line: `pie %%{}%%` with `showData` on the next line becomes
`pie %%{}%% showData`. Earlier versions kept the line break because a form that
mermaid.js does not read takes the line break after it, but `showData` needs
none, so the line is now joined as after other directives, while the line break
after a hidden `---` block stays.
