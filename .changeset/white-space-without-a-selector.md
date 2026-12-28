---
"prettier-plugin-mmd": patch
---

Fix formatting that changed how a `pie`, `gantt`, or `ishikawa` chart is drawn
where its `themeCSS` declares `white-space` without a selector. Its runs of
spaces are now kept as written, so `title A  b` stays.
