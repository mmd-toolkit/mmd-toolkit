---
"@mmd-toolkit/parser": patch
---

Accept a line of only `%%` after the header of a `C4` diagram, also after a
comment that ends a line. The line feeds after a `C4` comment now separate
statements only where no other line break does.
