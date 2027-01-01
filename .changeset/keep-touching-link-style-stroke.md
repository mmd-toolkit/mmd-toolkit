---
"prettier-plugin-mmd": patch
---

Fix a `linkStyle` whose empty `stroke:` touches a directive:
`linkStyle default stroke:%%{x}%%` is now printed as written, since the space
added before the directive changed the color of the arrowheads.
