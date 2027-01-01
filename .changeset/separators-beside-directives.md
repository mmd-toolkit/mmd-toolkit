---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 beside a directive as a space in sequence, block,
quadrant, XY chart, and requirement diagrams, in `direction` statements of
class, ER, and state diagrams, and in `accTitle` and `accDescr` lines of
agentflow, C4, class, ER, Gantt, journey, quadrant, requirement, sequence,
timeline, and XY chart diagrams: `A`, U+2028, `%%{init: {}}%% ->> B: x` is now
printed `A %%{init: {}}%% ->> B: x`.
