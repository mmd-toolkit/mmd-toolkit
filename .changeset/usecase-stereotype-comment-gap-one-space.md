---
"prettier-plugin-mmd": minor
---

Print one space between a U+2028 or U+2029 inside the stereotype of an actor or
of a use case and the comment line that starts after it: `actor A << x`, U+2028,
and `%% c` is now printed with a space before `%% c`, and two spaces, a tab, or
another whitespace character in that place are printed as one space. mermaid.js
removes that whitespace with the comment line, and every version of it that
counts draws the same figure from the printed form as from the written one. The
character, the whitespace before it, and the rest of the text stay as written.
