---
"prettier-plugin-mmd": minor
---

Format the colon of a `quadrantChart` style on a line that holds a `;` like
elsewhere: after `"style:#x;y": [0.3, 0.6]`, `radius :  10` becomes
`radius: 10`. 0.3.0 began to format this colon, but left such a line as written,
since a change on it can change which `;` Mermaid ignores, so its styles stayed
unformatted. Now they are formatted, and a space stays only where removing it
would change that.
