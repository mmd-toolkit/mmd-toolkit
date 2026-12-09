---
"prettier-plugin-mmd": patch
---

Keep the spaces and tabs at the ends of the text of a `mindmap` node and of its
shape, and of a `kanban` label: `a[  long text  ]` was printed `a[long text]`.
0.6.0 began to print them without those spaces and tabs, since mermaid.js draws
the same node, but a text long enough to wrap is drawn differently without them
in mermaid.js 11.17.2, 12.0.0, and 12.3.0, and the formatter cannot tell from
the text whether it wraps. The spaces and tabs that are drawn the same either
way, such as those before a shape and after it, are still left out.
