---
"prettier-plugin-mmd": minor
---

Print the directives that end an `agentflow-beta` flow or connector name with
one space before them where whitespace is written: `flow F   %%{init: {}}%% [T]`
becomes `flow F %%{init: {}}%% ["T"]`. Earlier versions took the name to run
through the directive, so they kept or removed that whitespace by what followed,
though mermaid.js removes the directive before it reads the name.
