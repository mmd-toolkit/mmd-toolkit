---
"prettier-plugin-mmd": minor
---

Print a `railroad` group around one term, and a `sequence` or `choice` of one
argument, as the term: `r = ("a");` becomes `r = "a";`. The first release kept
them to keep the structure as written, but they read as a term that something
was meant to be added to and draw nothing more; parentheses around two or more
terms stay.
