---
"prettier-plugin-mmd": minor
---

Move the first statement of an `eventmodeling` diagram to the line after the
header also where a `%%{{...}}%%` or a YAML block follows it on that line:
`eventmodeling tf 01 evt A %%{{x}}%%` becomes `eventmodeling` and
`tf 01 evt A %%{{x}}%%`.
