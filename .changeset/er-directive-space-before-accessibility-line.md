---
"prettier-plugin-mmd": patch
---

Keep the space between a directive and a `title`, `accTitle`, or `accDescr` that
stays on the line before it: `end %%{init: {}}%% accTitle:` and
`gantt %%{init: {}}%% accDescr {` are no longer printed with the directive
touching the word after it.
