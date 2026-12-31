---
"prettier-plugin-mmd": minor
---

Print one space after a `,` of the directions of a `block` arrow also on a line
whose texts hold `style:` and a later `#`: `a<["style:"]>(x,down)  b["#y;"]`
becomes `a<["style:"]>(x, down) b["#y;"]`.
