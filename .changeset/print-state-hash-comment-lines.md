---
"prettier-plugin-mmd": minor
---

Print a `%%` comment that follows U+2028 or U+2029 on a `#` comment line of a
state diagram on a line of its own where the next line holds no statement:
`# c`, U+2028, `%% c`, and `# d` below become three lines. Earlier versions kept
these lines as written so that no statement could leave the `#` comment, which
left an invisible character where no statement follows.
