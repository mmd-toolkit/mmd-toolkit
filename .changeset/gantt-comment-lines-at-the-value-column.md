---
"prettier-plugin-mmd": minor
---

Print a comment line or a directive line between a `gantt` keyword and its
value, such as between `section` and the name, at the column of the value:
`%% c` written at the first column above `  S` is now printed above `  S` as
`  %% c`. Earlier versions kept a `title`, `section`, setting, or task statement
written over several lines as written, comment lines included, so that joining
its lines could not change a value, which left a comment line at a column that
said nothing about its level. Now only those lines move, and the values keep
their lines and columns.
