---
"prettier-plugin-mmd": patch
---

Fix a `linkStyle` with an empty or form-feed `stroke:` that changed the color of
the arrowheads when formatted: `linkStyle default stroke:%%{x}%%` is now printed
as written, and a form feed that ends a `linkStyle default stroke:` statement is
no longer removed.
