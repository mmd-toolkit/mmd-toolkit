---
"prettier-plugin-mmd": patch
---

Add no space between a thick link and a `"` that mermaid.js reads as `'` inside
an HTML tag, in `flowchart`, `swimlane`, and `block`: in a `flowchart` after
`A["<a"]`, `B =="y"==> C` was printed `B == "y" ==> C`, which changes the link
text from `'y'` to `y`, and is now printed `B =="y" ==> C`.
