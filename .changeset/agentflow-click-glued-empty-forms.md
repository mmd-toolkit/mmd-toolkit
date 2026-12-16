---
"@mmd-toolkit/spec": patch
---

Say in Click, call, and href of `diagrams/agentflow.md` that an empty
description block, an empty string, an empty markdown string, or an empty call
before a tooltip may also touch the URL or the `)` before it, with the one space
after it, as in `click A href "/u"accDescr {} "tip"`, while an erased click
there takes that space, so `click A href "/u"click "tip"` is rejected.
