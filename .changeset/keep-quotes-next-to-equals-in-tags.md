---
"prettier-plugin-mmd": patch
---

Keep a `"` written against the `=` of a thick link or of an EBNF rule where a
space would change what mermaid.js reads in an HTML tag, in `flowchart`,
`swimlane`, `block`, and `railroad`: in a `flowchart` after `A["<a"]`,
`B =="y"==> C` was printed `B == "y" ==> C`, which changes the link text from
`'y'` to `y`, and is now printed `B =="y" ==> C`.
