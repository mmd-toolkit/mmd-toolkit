---
"prettier-plugin-mmd": minor
---

Print a line break in place of a line or paragraph separator (U+2028, U+2029)
that stands before a comment line, after `%%` text in `block` diagrams, at the
end of an `ishikawa` node, and before the last comment after a `gantt` date
format or a `gantt` or `journey` section name: `b %% x`, U+2028, and `%% c`
become `b %% x` and `%% c` on two lines. 0.11.0 kept the separator there because
the comment starts right after it, which left an invisible character where a
line break reads the same. The line break now starts the comment, and the
separator stays where a statement follows the comment line, in a `block` diagram
with no blank line before that statement.
