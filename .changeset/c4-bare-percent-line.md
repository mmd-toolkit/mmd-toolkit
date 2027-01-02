---
"@mmd-toolkit/parser": patch
---

Accept a line of only `%%` after the header of a `C4` diagram, or one that
starts with `%%{` without being a directive, also after a comment that ends a
line.
