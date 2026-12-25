---
"prettier-plugin-mmd": patch
---

Keep the padding in a `usecase-beta` stereotype when removing it changes the
quotes mermaid.js draws, as in `actor A << role key="staff" >>`, previously
printed as `actor A <<role key="staff">>`.
