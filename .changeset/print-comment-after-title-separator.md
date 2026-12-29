---
"prettier-plugin-mmd": minor
---

Print the comment after a U+2028 or U+2029 on a `title`, `accTitle:`, or
`accDescr:` line on its own line when no statement follows it: `title T`,
U+2028, and `%% c` become `title T` and `%% c`. The character used to be kept
because a space in its place would make the comment part of the title, which
left an invisible character in your file. A line break now stands there, which
draws the same, and the character stays where a statement follows the comment.
