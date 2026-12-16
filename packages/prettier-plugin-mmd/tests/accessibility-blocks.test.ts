/** Escaped accessibility blocks cover Unicode gaps and CR closing lines. */
import { describe, expect, it } from "vitest"
import { dbForFormattingComparison } from "./db-comparison.ts"
import { formatMermaid } from "./helpers.ts"
import {
  dbOfText,
  defaultEmbedded,
  writtenEmbeddedTexts,
} from "./db-reading.ts"

const cases = [
  {
    name: "accessibility blocks: gitgraph no-break-space-at-line-ends",
    input: "gitGraph\naccDescr {\nx\u00a0\ny\u00a0\n}\ncommit\n",
    output: "gitGraph\n  accDescr {\n    x\u00a0\n    y\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: gitgraph whitespace-before-line-separators-kept",
    input: "gitGraph\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\ncommit\n",
    output:
      "gitGraph\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: pie no-break-space-at-line-ends",
    input: 'pie\naccDescr {\nx\u00a0\ny\u00a0\n}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\u00a0\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie whitespace-before-line-separators-kept",
    input: 'pie\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n"A": 1\n',
    output:
      'pie\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: requirement no-break-space-at-line-ends",
    input: "requirementDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "requirementDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: requirement whitespace-before-line-separators-kept",
    input: "requirementDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output:
      "requirementDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: timeline no-break-space-at-line-ends",
    input: "timeline\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "timeline\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: timeline whitespace-before-line-separators-kept",
    input: "timeline\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output:
      "timeline\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-at-line-ends",
    input:
      "architecture-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: architecture whitespace-before-line-separators-kept",
    input:
      "architecture-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: cynefin no-break-space-at-line-ends",
    input: "cynefin-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "cynefin-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: cynefin whitespace-before-line-separators-kept",
    input: "cynefin-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output:
      "cynefin-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: info no-break-space-at-line-ends",
    input: "info\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "info\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: info whitespace-before-line-separators-kept",
    input: "info\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output: "info\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-at-line-ends",
    input: 'packet-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: packet whitespace-before-line-separators-kept",
    input: 'packet-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n0-7: "a"\n',
    output:
      'packet-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-at-line-ends",
    input: "radar-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  axis a\n  curve c{1}\n",
  },
  {
    name: "accessibility blocks: radar whitespace-before-line-separators-kept",
    input:
      "radar-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  axis a\n  curve c{1}\n",
  },
  {
    name: "accessibility blocks: railroad no-break-space-at-line-ends",
    input: 'railroad-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: railroad whitespace-before-line-separators-kept",
    input:
      'railroad-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: wardley no-break-space-at-line-ends",
    input:
      "wardley-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: wardley whitespace-before-line-separators-kept",
    input:
      "wardley-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: agentflow no-break-space-at-line-ends",
    input: "agentflow-beta TB\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "agentflow-beta TB\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: agentflow whitespace-before-line-separators-kept",
    input: "agentflow-beta TB\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA\n",
    output:
      "agentflow-beta TB\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-at-line-ends",
    input: 'C4Context\naccDescr {\nx\u00a0\ny\u00a0\n}\nPerson(a,"A")\n',
    output:
      'C4Context\n  accDescr {\n    x\u00a0\n    y\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 whitespace-before-line-separators-kept",
    input:
      'C4Context\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nPerson(a,"A")\n',
    output:
      'C4Context\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: class no-break-space-at-line-ends",
    input: "classDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\nclass A\n",
    output: "classDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: class whitespace-before-line-separators-kept",
    input: "classDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nclass A\n",
    output:
      "classDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: er no-break-space-at-line-ends",
    input: "erDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "erDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: er whitespace-before-line-separators-kept",
    input: "erDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart no-break-space-at-line-ends",
    input: "flowchart TD\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "flowchart TD\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart whitespace-before-line-separators-kept",
    input: "flowchart TD\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA\n",
    output:
      "flowchart TD\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: gantt no-break-space-at-line-ends",
    input: "gantt\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "gantt\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: gantt whitespace-before-line-separators-kept",
    input: "gantt\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output: "gantt\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: journey no-break-space-at-line-ends",
    input: "journey\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "journey\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: journey whitespace-before-line-separators-kept",
    input: "journey\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n",
    output:
      "journey\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n",
  },
  {
    name: "accessibility blocks: quadrant no-break-space-at-line-ends",
    input: "quadrantChart\naccDescr {\nx\u00a0\ny\u00a0\n}\nquadrant-1 A\n",
    output:
      "quadrantChart\n  accDescr {\n    x\u00a0\n    y\n  }\n  quadrant-1 A\n",
  },
  {
    name: "accessibility blocks: quadrant whitespace-before-line-separators-kept",
    input:
      "quadrantChart\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nquadrant-1 A\n",
    output:
      "quadrantChart\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  quadrant-1 A\n",
  },
  {
    name: "accessibility blocks: sequence no-break-space-at-line-ends",
    input: "sequenceDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\nA->>B: x\n",
    output:
      "sequenceDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: sequence whitespace-before-line-separators-kept",
    input:
      "sequenceDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA->>B: x\n",
    output:
      "sequenceDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: state no-break-space-at-line-ends",
    input: "stateDiagram-v2\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "stateDiagram-v2\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: state whitespace-before-line-separators-kept",
    input: "stateDiagram-v2\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA\n",
    output:
      "stateDiagram-v2\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: swimlane no-break-space-at-line-ends",
    input: "swimlane-beta TB\naccDescr {\nx\u00a0\ny\u00a0\n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n    x\u00a0\n    y\n  }\n  A --> B\n",
  },
  {
    name: "accessibility blocks: swimlane whitespace-before-line-separators-kept",
    input: "swimlane-beta TB\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A --> B\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-at-line-ends",
    input: "usecase-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "usecase-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: usecase whitespace-before-line-separators-kept",
    input: "usecase-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nA\n",
    output:
      "usecase-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: xychart no-break-space-at-line-ends",
    input: "xychart\naccDescr {\nx\u00a0\ny\u00a0\n}\nline [1]\n",
    output: "xychart\n  accDescr {\n    x\u00a0\n    y\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: xychart whitespace-before-line-separators-kept",
    input: "xychart\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\nline [1]\n",
    output:
      "xychart\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-at-line-ends",
    input: 'treemap-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n"A": 1\n',
    output: 'treemap\naccDescr {\n  x\u00a0\n  y\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treemap whitespace-before-line-separators-kept",
    input: 'treemap-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n"A": 1\n',
    output:
      'treemap\naccDescr {\n  a  \u2028b\n  c  \u2029\n  d\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-at-line-ends",
    input: 'treeView-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n"a"\n',
    output: 'treeView-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: treeview whitespace-before-line-separators-kept",
    input: 'treeView-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\n}\n"a"\n',
    output:
      'treeView-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: flowchart empty-block-unicode",
    input: "flowchart LR\naccDescr {\u00a0\u2028\u2029}\nA[Unicode empty]",
    output: "flowchart LR\n  accDescr {}\n  A[Unicode empty]\n",
  },
  {
    name: "accessibility blocks: agentflow empty-block-unicode",
    input: "agentflow-beta TB\naccDescr {\u00a0\u2028\u2029}\nA[Unicode empty]",
    output: 'agentflow-beta TB\n  accDescr {}\n  A["Unicode empty"]\n',
  },
  {
    name: "accessibility blocks: class brace-after-ls-direction-kept",
    input: "classDiagram\naccDescr\u2028{direction RL}\nclass A",
    output: "classDiagram\n  accDescr\u2028{ direction RL }\n  class A\n",
  },
  {
    name: "accessibility blocks: class text-between-ls-direction-kept",
    input: "classDiagram\naccDescr {\u2028direction RL\u2028}\nclass A",
    output: "classDiagram\n  accDescr {\u2028direction RL\u2028}\n  class A\n",
  },
  {
    name: "accessibility blocks: er text-between-ps-direction-kept",
    input: "erDiagram\naccDescr {\u2029direction RL\u2029}\nA ||--o{ B : has",
    output:
      "erDiagram\n  accDescr {\u2029direction RL\u2029}\n  A ||--o{ B : has\n",
  },
  {
    name: "accessibility blocks: requirement brace-after-ps-direction-kept",
    input: "requirementDiagram\naccDescr\u2029{direction RL}",
    output: "requirementDiagram\n  accDescr\u2029{ direction RL }\n",
  },
  {
    name: "accessibility blocks: pie brace-after-ls-direction-converted",
    input: 'pie\naccDescr\u2028{direction RL}\n"A": 1',
    output: 'pie\n  accDescr: direction RL\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie separator-inside-directive-converted",
    input: "pie\naccDescr {a%%{x:\u2028}%%b}",
    output: "pie\n  accDescr: a%%{x:\u2028}%%b\n",
  },
  {
    name: "accessibility blocks: flowchart removed-comment-after-block-converted",
    input: "flowchart LR\naccDescr {x}\u2028%% c\n",
    output: "flowchart LR\n  accDescr: x\n  %% c\n",
  },
  {
    name: "accessibility blocks: state text-with-ls-kept",
    input: "stateDiagram-v2\naccDescr {a\u2028b}\nA --> B",
    output: "stateDiagram-v2\n  accDescr {a\u2028b}\n  A --> B\n",
  },
  {
    name: "accessibility blocks: c4 block-cr-close",
    input:
      'C4Context\raccDescr {\r first block line\r   %% block note\r second block line\r      }\rPerson(p,"CR closer")',
    output:
      'C4Context\n  accDescr {\n    first block line\n    %% block note\n    second block line\n  }\n  Person(p, "CR closer")\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u00a0}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u00a0 ;}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "gitGraph\naccDescr { a style:#x  ;\u00a0}\ncommit\n",
    output: "gitGraph\n  accDescr { a style:#x; }\n  commit\n",
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-before-ignored-semicolon-dropped",
    input: "gitGraph\naccDescr { a style:#x \u00a0 ;}\ncommit\n",
    output: "gitGraph\n  accDescr { a style:#x;}\n  commit\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'C4Context\naccDescr { a style:#x  ;\u00a0}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr { a style:#x; }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 no-break-space-before-ignored-semicolon-dropped",
    input: 'C4Context\naccDescr { a style:#x \u00a0 ;}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr { a style:#x;}\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: cynefin no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "cynefin-beta\naccDescr { a style:#x  ;\u00a0}\n",
    output: "cynefin-beta\n  accDescr { a style:#x; }\n",
  },
  {
    name: "accessibility blocks: cynefin no-break-space-before-ignored-semicolon-dropped",
    input: "cynefin-beta\naccDescr { a style:#x \u00a0 ;}\n",
    output: "cynefin-beta\n  accDescr { a style:#x;}\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "usecase-beta\naccDescr { a style:#x  ;\u00a0}\nA\n",
    output: "usecase-beta\n  accDescr { a style:#x; }\n  A\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-before-ignored-semicolon-dropped",
    input: "usecase-beta\naccDescr { a style:#x \u00a0 ;}\nA\n",
    output: "usecase-beta\n  accDescr { a style:#x;}\n  A\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-after-ignored-semicolon-blanks-dropped",
    input:
      "architecture-beta\naccDescr { a style:#x  ;\u00a0}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr { a style:#x; }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-before-ignored-semicolon-dropped",
    input:
      "architecture-beta\naccDescr { a style:#x \u00a0 ;}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr { a style:#x;}\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: info no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "info\naccDescr { a style:#x  ;\u00a0}\n",
    output: "info\n  accDescr { a style:#x; }\n",
  },
  {
    name: "accessibility blocks: info no-break-space-before-ignored-semicolon-dropped",
    input: "info\naccDescr { a style:#x \u00a0 ;}\n",
    output: "info\n  accDescr { a style:#x;}\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'packet-beta\naccDescr { a style:#x  ;\u00a0}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr { a style:#x; }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: packet no-break-space-before-ignored-semicolon-dropped",
    input: 'packet-beta\naccDescr { a style:#x \u00a0 ;}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr { a style:#x;}\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "radar-beta\naccDescr { a style:#x  ;\u00a0}\naxis a\ncurve c{1}\n",
    output: "radar-beta\n  accDescr { a style:#x; }\n  axis a\n  curve c{1}\n",
  },
  {
    name: "accessibility blocks: radar no-break-space-before-ignored-semicolon-dropped",
    input: "radar-beta\naccDescr { a style:#x \u00a0 ;}\naxis a\ncurve c{1}\n",
    output: "radar-beta\n  accDescr { a style:#x;}\n  axis a\n  curve c{1}\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'treemap-beta\naccDescr { a style:#x  ;\u00a0}\n"A": 1\n',
    output: 'treemap\naccDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treemap no-break-space-before-ignored-semicolon-dropped",
    input: 'treemap-beta\naccDescr { a style:#x \u00a0 ;}\n"A": 1\n',
    output: 'treemap\naccDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'treeView-beta\naccDescr { a style:#x  ;\u00a0}\n"a"\n',
    output: 'treeView-beta\n  accDescr { a style:#x; }\n  "a"\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-before-ignored-semicolon-dropped",
    input: 'treeView-beta\naccDescr { a style:#x \u00a0 ;}\n"a"\n',
    output: 'treeView-beta\n  accDescr { a style:#x;}\n  "a"\n',
  },
  {
    name: "accessibility blocks: pie ideographic-space-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u3000}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie ideographic-space-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u3000 ;}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie vertical-tab-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u000b}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie vertical-tab-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u000b ;}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie form-feed-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\f}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie form-feed-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \f ;}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie byte-order-mark-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\ufeff}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x; }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie byte-order-mark-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \ufeff ;}\n"A": 1\n',
    output: 'pie\n  accDescr { a style:#x;}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-between-ignored-semicolon-and-directive-kept",
    input: 'pie\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"A": 1\n',
    output: 'pie\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-between-ignored-semicolon-and-directive-kept",
    input: "gitGraph\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\ncommit\n",
    output:
      "gitGraph\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  commit\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-between-ignored-semicolon-and-directive-kept",
    input:
      'C4Context\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nPerson(a,"A")\n',
    output:
      'C4Context\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: cynefin no-break-space-between-ignored-semicolon-and-directive-kept",
    input: "cynefin-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
    output: "cynefin-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-between-ignored-semicolon-and-directive-kept",
    input: "usecase-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nA\n",
    output:
      "usecase-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  A\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-between-ignored-semicolon-and-directive-kept",
    input:
      "architecture-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: info no-break-space-between-ignored-semicolon-and-directive-kept",
    input: "info\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
    output: "info\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-between-ignored-semicolon-and-directive-kept",
    input:
      'packet-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n0-7: "a"\n',
    output:
      'packet-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-between-ignored-semicolon-and-directive-kept",
    input:
      "radar-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  axis a\n  curve c{1}\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-between-ignored-semicolon-and-directive-kept",
    input:
      'treemap-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"A": 1\n',
    output: 'treemap\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-between-ignored-semicolon-and-directive-kept",
    input: 'treeView-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"a"\n',
    output:
      'treeView-beta\n  accDescr { a   b style:#x  ;\u00a0%%{x}%% }\n  "a"\n',
  },
]

describe("accessibility blocks", () => {
  it.each(cases)("$name", async ({ input, output }) => {
    expect(await formatMermaid(input)).toBe(output)
    expect(await formatMermaid(output)).toBe(output)
    const dbBefore = dbOfText(input, defaultEmbedded())
    expect(
      dbForFormattingComparison(
        dbBefore,
        dbOfText(output, defaultEmbedded()),
        input,
        output,
      ),
    ).toEqual(dbBefore)
    expect(writtenEmbeddedTexts(output)).toEqual(writtenEmbeddedTexts(input))
  })
})
