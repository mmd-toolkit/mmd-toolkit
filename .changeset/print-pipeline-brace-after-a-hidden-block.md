---
"prettier-plugin-mmd": minor
---

Print the `}` of a `wardley` pipeline that follows a hidden `---` block on its
line on a line of its own, as other closing braces are: `---  }` becomes `---`
and `}` on two lines. Earlier versions kept it on that line because such a block
takes the line break that follows it, but the `}` needs none.
