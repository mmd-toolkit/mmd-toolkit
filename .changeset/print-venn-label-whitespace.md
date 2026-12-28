---
"prettier-plugin-mmd": minor
---

Print runs of spaces and tabs in the label of a Venn `text` statement as one
space, and drop the spaces next to the brackets of a label that holds a comment
or a directive: `set A[ %%{x}%% T ]` becomes `set A[%%{x}%% T]`. Earlier
versions left both as written, so spaces that the diagram does not draw stayed
in the text. Runs still stay where a declared `white-space` makes them show.
