---
"prettier-plugin-mmd": patch
---

Fix a second format changing a swimlane or agentflow link label that stands
beside a no-break space or another such space: `A -- a --> B` in a swimlane
diagram, written with one before `a`, is now printed `A -->|a| B` at once.
