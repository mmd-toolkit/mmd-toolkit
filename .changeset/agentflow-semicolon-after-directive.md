---
"prettier-plugin-mmd": patch
---

Print the ignored `;` between a directive and the title or data block of an
`agentflow` flow or connector touching both, at the first formatting:
`connector style:#x %%{a}%% ; [T]` is now printed
`connector style:#x %%{a}%%;[T]`.
