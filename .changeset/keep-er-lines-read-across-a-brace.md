---
"prettier-plugin-mmd": patch
---

Keep an `erDiagram` line as written where an older mermaid.js reads one word
across a `}` on it, as on `A { int a "x" } B { List~k~ b }`: formatting it
changed the attributes drawn there.
