---
"prettier-plugin-mmd": patch
---

Print each run of spaces beside a directive at the start of a `mindmap` class or
icon, or at the end of an icon, as one space, and drop the one before the `)`:
`::: %%{wrap}%%  hot` is now `::: %%{wrap}%% hot`, and
`::icon(fa  %%{wrap}%%  )` is now `::icon(fa %%{wrap}%%)`.
