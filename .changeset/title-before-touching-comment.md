---
"prettier-plugin-mmd": patch
---

Fix a `title`, `accTitle:`, or `accDescr:` line that took two formattings to
settle where a `%%` comment touches a directive after a no-break space or a
similar character, in diagram types such as `pie` and `radar-beta`: the
`%%{x}%%%%{y}%%` at the start of such a line is now printed `%%{x}%% %%{y}%%` at
once.
