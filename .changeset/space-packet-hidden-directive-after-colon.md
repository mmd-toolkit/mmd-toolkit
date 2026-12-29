---
"prettier-plugin-mmd": minor
---

Print one space before a hidden directive after the `:` of a `packet` field, and
between it and a directive that follows it: `0:%%{!owner}%%%%{wrap}%% "A"`
becomes `0: %%{!owner}%% %%{wrap}%% "A"`. Earlier versions kept the spacing
around a hidden directive as written, because changing it can change how
mermaid.js reads the text, so it could touch the `:` unlike other directives
there. These spaces change nothing in the figure, while spacing that can matter,
as in `0%%{!a}%% :`, is still kept.
