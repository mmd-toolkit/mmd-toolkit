---
"prettier-plugin-mmd": patch
---

Fix a `title` that took two formattings to settle, in diagram types such as
`pie` and `radar-beta`, where a directive follows two or more spaces or tabs:
`title    %%{init: {}}%% ;` is now printed `title %%{init: {}}%%;` at once.
