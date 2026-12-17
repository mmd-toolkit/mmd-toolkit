---
"prettier-plugin-mmd": patch
---

Fix a colon inside a `/* … */` comment, a string, or `url(` in a style being
taken as the colon of its key. `style A fill:red,url(http://x)` in a
`stateDiagram-v2` is now printed `style A fill: red, url(http://x)`; it was
printed `style A fill: red, url(http: //x)`.
