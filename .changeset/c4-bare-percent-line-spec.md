---
"@mmd-toolkit/spec": minor
---

Change the line feeds after a `C4` comment to make a `newline` only where no
other one separates the two sides, so that a line of only `%%` after the header,
or one that starts with `%%{` without being a directive, is accepted. The
sections "Whitespace and line terminators", "The top-level context", and
"Comments" of the `C4` diagram changed.
