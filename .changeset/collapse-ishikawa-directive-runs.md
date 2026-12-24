---
"prettier-plugin-mmd": minor
---

Print the runs of spaces and tabs as one space in an `ishikawa` line that holds
a directive between words: `A  %%{x}%%  b  c` becomes `A %%{x}%% b c`. Earlier
versions kept the whole line as written, because removing the directive joins
the words beside it, so a run stayed that no drawing shows. A word that touches
the directive still touches it, so the joined text is the same.
