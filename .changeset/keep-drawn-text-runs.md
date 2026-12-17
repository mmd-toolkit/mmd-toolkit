---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs between the words of `class` members (up to a
`%%` comment), `requirement` field values, `flowchart` subgraph titles, and the
labels of a `block` diagram whose settings set `flowchart.htmlLabels` to false,
and at the ends of a `requirement` value in quotes: `alpha  beta` is no longer
printed `alpha beta` there, and `text: "  alpha  "` is no longer printed
`text: " alpha "`. 0.6.0 began to print one space in these texts to give one
form to texts that are drawn the same, but some versions of mermaid.js draw the
runs, for example when a long text wraps, so formatting changed the figure. The
runs now stay at every length, also after the visibility mark of a `class`
attribute where the settings set `flowchart.htmlLabels` to false, and a run at
an end of a subgraph title is printed as one space.
