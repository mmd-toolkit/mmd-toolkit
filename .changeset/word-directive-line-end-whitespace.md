---
"prettier-plugin-mmd": minor
---

Print no whitespace at the end of a line after a `%%{` directive that is not
closed and takes a word as its argument: `%%{x y` followed by two spaces or by
U+2028 is now printed `%%{x y`. The formatter kept all the whitespace after such
a directive, so that the word stays apart from what follows it, which also left
whitespace that nobody sees at the ends of lines. A line break ends the word as
well, so the whitespace before it now goes, while whitespace between the word
and text on the same line stays.
