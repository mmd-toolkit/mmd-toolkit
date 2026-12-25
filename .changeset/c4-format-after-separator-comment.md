---
"prettier-plugin-mmd": patch
---

Print a line break for a U+2028 or U+2029 between a `C4` boundary's `{`, or the
`}` of its `accDescr`, and a comment, and format the lines after it: `%% c` and
`%% d` after `accDescr { d }` and U+2028 are printed on two lines below
`accDescr: d`. The formatter kept such lines as written so that no comment moved
to where mermaid.js does not read it, which left the next call unformatted or in
need of a second formatting, or printed a boundary that mermaid.js rejects. The
lines are still kept where a comment after the `{` is a bare `%%`.
