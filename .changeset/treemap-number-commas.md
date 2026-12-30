---
"prettier-plugin-mmd": minor
---

Print the values of `treemap` leaves without the `,` that mermaid.js takes out
before it reads them: `"Comma": 1,234.50` becomes `"Comma": 1234.5`. The `,`
were kept as part of the spelling of a number, so equal values were printed
differently. They are now left out since mermaid.js does not read them, and a
value with a sign, or with a `,` that may stand for a decimal point, as in
`1,00`, still stays as written.
