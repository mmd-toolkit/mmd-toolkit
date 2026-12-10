---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs between the words of `class` members,
`requirement` field values, `flowchart` subgraph titles, and the labels of a
`block` diagram whose settings set `flowchart.htmlLabels` to false:
`alpha  beta` is no longer printed `alpha beta` there, and a value or a name
that keeps a tab keeps its quotes. 0.6.0 began to print one space in these texts
to give one form to texts that are drawn the same, but some versions of
mermaid.js draw the runs, for example when a long text wraps, so formatting
changed the figure. The runs of these texts now stay at every length, and texts
that every version draws the same, such as a `title`, still get one space.
