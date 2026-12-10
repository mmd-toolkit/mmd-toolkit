---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs at the ends of the text of a `mindmap` node and of its
shape, and of a `kanban` label, and around the directives that end a `mindmap`
node without a shape: `a[  long text  ]` was printed `a[long text]`. 0.6.0 began
to print them without those spaces and tabs, since mermaid.js draws the same
node, but current versions of mermaid.js draw a text long enough to wrap
differently without them, and the formatter cannot tell from the text whether it
wraps. The spaces and tabs that are drawn the same either way, such as those
after a shape, are still left out.
