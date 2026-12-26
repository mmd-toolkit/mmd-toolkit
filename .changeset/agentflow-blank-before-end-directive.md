---
"prettier-plugin-mmd": patch
---

Stop adding an extra blank line before `end` in an `agentflow` flow when
splitting `%%{wrap}%% end` after `click A href click "/go"`, so `end` now
immediately follows the `%%{wrap}%%` line on the first format.
