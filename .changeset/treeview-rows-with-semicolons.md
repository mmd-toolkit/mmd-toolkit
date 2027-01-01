---
"prettier-plugin-mmd": minor
---

Give each node of a `treeView` line its own line where the line holds a `;` of
its own and splitting it keeps the `;` that mermaid.js ignores, or where that
`;` follows a directive between two nodes and is left out: `└─ "style:" "#x;"`
now prints as two branches, and `"a" "b";` as `"a"` and `"b";`.
