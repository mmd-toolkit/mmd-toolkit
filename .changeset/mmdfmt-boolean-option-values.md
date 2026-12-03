---
"mmdfmt": minor
---

Read `true` or `false` written after `=` on `--write`, `--check`, and
`--list-different` as the value of the option, as Prettier does: `--write=false`
is no `--write`, and any other value there is an error.
