---
"prettier-plugin-mmd": minor
---

Print the directives that end an agentflow flow or connector name with one space
before them where whitespace is written: `flow F   %%{init: {}}%% [T]` becomes
`flow F %%{init: {}}%% ["T"]`. Earlier versions kept that whitespace as written,
or left it out where the title touched the directive, because the name was taken
to run through the directive, so the same directive stood in three ways.
mermaid.js removes the directive before it reads the name, so it now stands as
after any other text, and whether whitespace was written on each side of it is
still kept.
