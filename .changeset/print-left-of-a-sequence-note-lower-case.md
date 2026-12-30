---
"prettier-plugin-mmd": minor
---

Print `left` of a note in a sequence diagram in lower case: `Note LEFT of A`
becomes `Note left of A`. `prettier-plugin-mmd@0.6.0` began to print keywords in
the case of the documentation but left this one as written, since the examples
of sequence diagrams do not write it, so it stayed in capitals beside `right`;
it is now counted across all diagram types, and a word whose case changes the
figure, such as `LEFT` in a state diagram note, still stays.
