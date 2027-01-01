---
"prettier-plugin-mmd": patch
---

Keep runs of spaces and tabs in a text and the case of colors where `themeCSS`
written as a list has CSS that reads them: under
`"themeCSS": ["* { white-space: pre }"]`, a sequence `A->>B: x    y` stays
instead of becoming `A ->> B: x y`, which drew fewer spaces.
