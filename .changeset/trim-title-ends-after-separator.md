---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 right before the directives that end a `title`,
`accTitle:`, or `accDescr:` line as one space also where spaces follow the last
directive: `title T`, U+2028, `%%{x}%%`, and two spaces become
`title T %%{x}%%`. Earlier versions printed the character so only where the line
ended right after the directive, and kept any other such line as written, so one
title came out in two forms. mermaid.js removes the directives and trims the
text, so both are now printed the same, while a line with a space between two
directives keeps the character.
