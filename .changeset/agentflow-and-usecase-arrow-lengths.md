---
"prettier-plugin-mmd": minor
---

Print an arrow of an `agentflow` or a `usecase` diagram with the length of the
documentation examples, `A---->B` as `A --> B`. Such arrows kept their written
length because the `dagre` layout draws a longer one apart, which left extra
dashes in texts that do not select such a layout. Now a text keeps its dashes
where it selects a layout that reads the length, such as `layout: dagre`, or
where the formatter may miss a setting.
