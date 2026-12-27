---
"prettier-plugin-mmd": patch
---

Fix a C4 `title` or `accDescription` line with a directive right after the
keyword and only directives and spaces after it, which was printed with part of
the directive twice: `title%%{x}%%` with spaces became `title %%{x}%% %{x}%%`
and is now kept as written.
