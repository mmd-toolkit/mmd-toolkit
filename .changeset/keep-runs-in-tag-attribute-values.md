---
"prettier-plugin-mmd": patch
---

Keep the runs of spaces and tabs in quoted attribute values of HTML tags in
`block` labels, `architecture` icon texts, `agentflow` `flow` titles, and, where
they hold a `$$…$$` formula, `sequence` messages, notes, and `as` descriptions,
so that a link target or a tooltip is not changed: `<a href='/a   b'>` stays as
written there instead of becoming `<a href='/a b'>`.
