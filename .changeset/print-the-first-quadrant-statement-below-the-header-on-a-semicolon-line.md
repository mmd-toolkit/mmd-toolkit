---
"prettier-plugin-mmd": minor
---

Print the first statement of a `quadrantChart` below the header also where its
line holds a `;` that Mermaid reads: `quadrantChart x-axis style; title a:#b;c`
is printed as `quadrantChart` and `x-axis style; title a:#b;c` on the next line.
Earlier versions kept it beside the header, since moving a statement can change
which `;` Mermaid ignores, so such a chart looked unlike others. Moving it off
the header word changes nothing, so it moves now, and stays only where a `;`
stands between the two.
