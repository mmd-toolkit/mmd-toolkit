---
"prettier-plugin-mmd": patch
---

Keep the line break after a line that holds `%%}%%`, and do not split such a
line at a `;`, where another line follows it. Before, a `]` on a line of its own
could move up to it, and mermaid.js then read a directive that it had skipped,
which could change the theme.
