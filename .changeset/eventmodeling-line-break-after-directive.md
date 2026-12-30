---
"prettier-plugin-mmd": minor
---

Print a line break after a `%%{{...}}%%` inside an `eventmodeling` statement as
a space, except before a clause or an item of a `gwt` statement:
`tf 01 %%{{x}}%%` with `evt A` on the next line becomes `tf 01 %%{{x}}%% evt A`.
