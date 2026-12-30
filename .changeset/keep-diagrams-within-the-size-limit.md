---
"prettier-plugin-mmd": patch
---

Leave a diagram as written where formatting would make it longer than the
default `maxTextSize` of mermaid.js, 50000 characters, so that it still draws: a
flowchart of 49999 characters is no longer indented over the limit.
