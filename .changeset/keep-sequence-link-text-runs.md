---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs inside the name and the URL of a `link`, inside the
strings of the JSON of `links` and `properties`, and inside the text of a
`details`, in a `sequenceDiagram`: `link A: Docs @ https://x.y/?q=a   b` is no
longer printed `link A: Docs @ https://x.y/?q=a b`. 0.6.0 began to print one
space in the texts of a sequence diagram because mermaid.js draws SVG text
without the runs, but a URL with a run is another link target than one with one
space, two link names that differ only by a run are two links, and the text of a
`details` is the `id` of an element of the page, which the browser compares as
written, so formatting changed the figure. The runs now stay inside the name,
the URL, the strings, and the text of a `details`, and a run outside them is
still printed as one space.
