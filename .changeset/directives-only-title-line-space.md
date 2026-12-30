---
"prettier-plugin-mmd": patch
---

Print one space before the first directive of a title or accessibility line that
holds only directives, also where another one follows after a space, in
`architecture`, `cynefin`, `gitGraph`, `info`, `packet`, `pie`, `radar`,
`railroad`, `treeView`, `treemap`, `usecase`, and `wardley` diagrams:
`accTitle:%%{x}%% %%{y}%%` becomes `accTitle: %%{x}%% %%{y}%%`. A line that an
older version of mermaid.js reads as the value of the `accTitle:` or `accDescr:`
above it, in `gitGraph` and `pie`, stays as written.
