---
"@mmd-toolkit/parser": patch
---

Accept an `agentflow-beta` click whose empty description block, empty string,
empty markdown string, or empty call touches the URL or the `)` before the one
space of its tooltip, as in `click A href "/u"accDescr {} "tip"`, which the
parser rejected with an error.
