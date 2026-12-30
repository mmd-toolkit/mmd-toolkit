---
"prettier-plugin-mmd": minor
---

Print each row of a `treemap` on a line of its own also where its line holds a
`;`: `"style:#red;":2 "Following":3` becomes two lines. Such a line was left as
written because splitting it can change which `;` mermaid.js ignores, which also
left ordinary rows unformatted. Now a line is left as written only where
splitting it would change that, such as `"style:#x;": 1 "b;": 2`, or, as before,
with a directive between two rows or a U+2028 after an ignored `;`.
