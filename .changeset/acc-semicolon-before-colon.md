---
"prettier-plugin-mmd": minor
---

Leave out a `;` that mermaid.js ignores between `accTitle` or `accDescr` and its
`:`, where it is the only one of its line: `%%{! style:#x }%% accTitle;: Access`
is now printed `%%{! style:#x }%% accTitle: Access`.
