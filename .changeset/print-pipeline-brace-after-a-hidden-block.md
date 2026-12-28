---
"prettier-plugin-mmd": minor
---

Print the `}` of a `wardley` pipeline that follows a hidden `---` block on a
line of its own also where two directives follow the `}`:
`---  } %%{!one}%% %%{!two}%%` becomes `---` and `} %%{!one}%% %%{!two}%%` on
two lines, as it does without the directives.
