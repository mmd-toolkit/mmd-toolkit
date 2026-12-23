---
"prettier-plugin-mmd": minor
---

Print the runs of spaces and tabs inside a title or an accessibility line that
starts with a directive as one space: `title %%{x}%%  A  b` becomes
`title %%{x}%% A b`. Such a line kept the runs, although the same line without
the directive had each of them printed as one space, so a directive that
mermaid.js removes before it reads the line changed how the text came out. Now
the directives before a text change nothing in it.
