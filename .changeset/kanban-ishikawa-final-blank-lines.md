---
"prettier-plugin-mmd": minor
---

End a kanban board and an ishikawa diagram with one line break after a final
comment: `kanban`, ` S`, a line of `%%`, and two empty lines, which stayed as
written, are now printed as `kanban`, `  S`, and `  %%`, and lines there that
hold only whitespace, U+2028 and U+2029 included, are dropped too. Earlier
versions kept that gap as written, as they keep it between two statements where
it can indent what follows, but at the end nothing follows, and the file ended
with blank lines that draw nothing. The gap is now dropped only at the end of
the text, so one between two statements is still kept, such as the one between a
comment and a card.
