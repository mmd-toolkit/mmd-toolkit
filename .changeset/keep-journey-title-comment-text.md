---
"prettier-plugin-mmd": patch
---

Fix a `journey` title on a later line losing text from a comment in it: with
`title`, a comment line `%% c`, and `style:#x;` on lines of their own, the `#x;`
is no longer removed.
