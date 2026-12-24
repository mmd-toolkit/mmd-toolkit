---
"prettier-plugin-mmd": minor
---

Print the directives that end an agentflow flow or connector name with one space
before them where whitespace is written: `flow F   %%{init: {}}%% [T]` becomes
`flow F %%{init: {}}%% ["T"]`. Since 0.6.0 that whitespace had been kept as
written, or left out where the title touched the directive, because a name that
holds a directive was kept as written, so the same directive stood in three
ways.
