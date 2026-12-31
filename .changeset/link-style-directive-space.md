---
"prettier-plugin-mmd": patch
---

Fix formatting that changed the drawing of a numbered `linkStyle` with a
directive that touches `fill`: `linkStyle 0 %%{init: {}}%%fill:red` no longer
gets a space before `fill`, which some versions of mermaid.js draw with
`fill:none` added to the link.
