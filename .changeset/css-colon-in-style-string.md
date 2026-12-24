---
"prettier-plugin-mmd": patch
---

Fix a `:` inside a string, a `url(`, or a rule of a style being taken as the
colon of its key: `style A fill:red,url(http://x)` in a `state` diagram was
printed `style A fill: red, url(http: //x)` and is now printed
`style A fill: red, url(http://x)`.
