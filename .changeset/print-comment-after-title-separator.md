---
"prettier-plugin-mmd": minor
---

Print a comment that follows a U+2028 or U+2029 on a `title`, `accTitle:`, or
`accDescr:` line on a line of its own in more cases, for example in a `pie`
chart: `title T;`, U+2028, and `%% c` on one line become the two lines
`title T;` and `%% c`. The character used to be kept because a space in its
place would make the comment part of the title, which left an invisible
character in your file. A line break draws the same, and the character still
stays where the next line holds text of the title.
