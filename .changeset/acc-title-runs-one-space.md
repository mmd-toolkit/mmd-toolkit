---
"prettier-plugin-mmd": minor
---

Print a run of two or more spaces and tabs in the `accTitle` of an
`architecture`, `C4`, `cynefin`, `info`, `packet`, `radar`, `railroad`,
`timeline`, `treemap`, `treeView`, or `wardley` diagram as one space:
`accTitle: Sales   report` becomes `accTitle: Sales report`. 0.6.0, which began
to print other runs as one space, kept these because a browser shows an
`accTitle` as a tooltip, so the source kept spacing that no tooltip or figure of
these diagrams shows. The runs are now printed as one space, and a tab that
stands alone still stays where a tooltip shows it, in every diagram type named
here but `C4`, `info`, and `timeline`.
