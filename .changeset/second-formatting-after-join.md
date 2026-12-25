---
"prettier-plugin-mmd": patch
---

Fix inputs that formatting a second time changed again, such as
`x-axis Revenue %%{x}%% 1-->2` in an XY chart, which now becomes
`x-axis "Revenue" %%{x}%% 1 --> 2` the first time.
