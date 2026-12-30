---
"prettier-plugin-mmd": minor
---

Leave out a form feed at either end of the `accDescription` of a `C4` diagram:
`accDescription`, a space, a form feed, `D`, and a form feed becomes
`accDescription D`. The formatter kept it as a part of the description, but it
cannot be seen and a browser reads out the same description without it. It is
now left out, and still stays on a line that holds a directive.
