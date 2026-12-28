---
"prettier-plugin-mmd": minor
---

Remove the colon of a `radar` or `cynefin` header before a `%%{` that is not
closed where a comment comes next: `radar-beta:%%{x y` followed by the line
`%% c` is printed `radar-beta%%{x y`. Earlier versions kept every colon that
such a `%%{` touches, since the next statement would otherwise join the header,
so this header had a colon that changes nothing. A comment does not join the
header, and the colon still stays before a statement, such as `axis North`.
