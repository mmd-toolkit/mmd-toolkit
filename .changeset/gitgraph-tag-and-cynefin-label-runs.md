---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs as one space in a `gitGraph` tag and in the label
of a `cynefin-beta` transition: `commit tag: "release   one"` becomes
`commit tag: "release one"`. Earlier versions kept such a run as written, since
another spelling of a value can change which commit it names, so the text looked
wider than mermaid.js draws it. Nothing refers to a tag or to such a label, and
a text that is looked up still keeps its runs, such as the `id` of a commit.
