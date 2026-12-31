---
"prettier-plugin-mmd": minor
---

Drop a form feed at the end of a line of an `accDescr { … }` block, and in
`architecture`, `cynefin`, `info`, `packet`, `radar`, `railroad`, `treemap`,
`treeView`, and `wardley` diagrams a no-break space and other whitespace there
too: a line of `x` and a no-break space is printed as `x`. Earlier versions kept
these because a no-break space changes the description that a screen reader gets
in some other diagram types, but where it changes nothing, a character that no
one sees stayed in the file. They are now removed there, and kept where removing
them would change what is read or drawn, such as a no-break space in a
`flowchart` description.
