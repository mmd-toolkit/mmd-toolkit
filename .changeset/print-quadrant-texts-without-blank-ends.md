---
"prettier-plugin-mmd": minor
---

Leave out U+2028, U+2029, U+00A0, U+3000, and U+FEFF at the ends of a text or a
name in a `quadrantChart`: `quadrant-1 A` followed by U+2028 becomes
`quadrant-1 A`. Earlier versions kept them because they are letters of a word
there, which left characters that the drawing does not show. They are still kept
where leaving them out would change the drawing, such as before the arrow of an
axis that has no second text.
