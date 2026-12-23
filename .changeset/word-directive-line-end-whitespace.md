---
"prettier-plugin-mmd": minor
---

Print no whitespace at the end of a line where a `%%{` directive that is not
closed takes it after an argument that is a word: `%%{x y` followed by two
spaces or by U+2028 is now printed `%%{x y`. The formatter kept that whitespace
so that the word stays apart from what follows it, but at the end of a line a
line break does that; whitespace between the word and text on the same line
stays.
