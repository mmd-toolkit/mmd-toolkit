---
"prettier-plugin-mmd": minor
---

Leave out the colon after a `radar-beta` or `cynefin-beta` header where a closed
directive stands before it too: `radar-beta%%{wrap}%%:` becomes
`radar-beta %%{wrap}%%`. Since 0.6.0 the colon had been left out right after the
header word only, so the same diagram came out in two forms.
