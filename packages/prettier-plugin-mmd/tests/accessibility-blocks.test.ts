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
    name: "accessibility blocks: pie U+3000-at-the-end-of-the-last-line",
    input: 'pie\naccDescr {\nx\ny\u3000\n}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie form-feed-at-the-end-of-the-last-line",
    input: 'pie\naccDescr {\nx\ny\f\n}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-at-line-ends",
    input: "gitGraph\naccDescr {\nx\u00a0\ny\u00a0\n}\ncommit\n",
    output: "gitGraph\n  accDescr {\n    x\u00a0\n    y\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: gitgraph whitespace-before-line-separators-kept",
    input:
      "gitGraph\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\ncommit\n",
    output:
      "gitGraph\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-before-brace-one-space",
    input:
      "architecture-beta\naccDescr {\nx\u00a0\ny\u00a0}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    x\n    y\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: cynefin no-break-space-before-brace-one-space",
    input: "cynefin-beta\naccDescr {\nx\u00a0\ny\u00a0}\n",
    output: "cynefin-beta\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-before-brace-one-space",
    input: "gitGraph\naccDescr {\nx\u00a0\ny\u00a0}\ncommit\n",
    output: "gitGraph\n  accDescr {\n    x\u00a0\n    y\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: info no-break-space-before-brace-one-space",
    input: "info\naccDescr {\nx\u00a0\ny\u00a0}\n",
    output: "info\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-before-brace-one-space",
    input: 'packet-beta\naccDescr {\nx\u00a0\ny\u00a0}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr {\n    x\n    y\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-before-brace-one-space",
    input: 'pie\naccDescr {\nx\u00a0\ny\u00a0}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\u00a0\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-before-brace-one-space",
    input: "radar-beta\naccDescr {\nx\u00a0\ny\u00a0}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    x\n    y\n  }\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: railroad no-break-space-before-brace-one-space",
    input: 'railroad-beta\naccDescr {\nx\u00a0\ny\u00a0}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    x\n    y\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: treemap no-break-space-before-brace-one-space",
    input: 'treemap-beta\naccDescr {\nx\u00a0\ny\u00a0}\n"A": 1\n',
    output: 'treemap\naccDescr {\n  x\n  y\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-before-brace-one-space",
    input: 'treeView-beta\naccDescr {\nx\u00a0\ny\u00a0}\n"a"\n',
    output: 'treeView-beta\n  accDescr {\n    x\n    y\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: wardley no-break-space-before-brace-one-space",
    input:
      "wardley-beta\naccDescr {\nx\u00a0\ny\u00a0}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    x\n    y\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: agentflow no-break space on the line of the brace before a directive line",
    input: "agentflow-beta TB\naccDescr {x\u00a0\n%%{init: {}}%%\n} %% c\n",
    output: "agentflow-beta TB\n  accDescr {x\n    %%{init: {}}%%\n  } %% c\n",
  },
  {
    name: "accessibility blocks: class no-break space on the line of the brace before a directive line",
    input: "classDiagram\naccDescr {x\u00a0\n%%{init: {}}%%\n} %% c\n",
    output: "classDiagram\n  accDescr {x\n    %%{init: {}}%%\n  } %% c\n",
  },
  {
    name: "accessibility blocks: pie no-break space on the line of the brace before a directive line",
    input: "pie\naccDescr {x\u00a0\n%%{init: {}}%%\n} %% c\n",
    output: "pie\n  accDescr {x\u00a0\n    %%{init: {}}%%\n  } %% c\n",
  },
  {
    name: "accessibility blocks: c4 no-break space on the line of the brace before a directive line",
    input: "C4Context\naccDescr {x\u00a0\n%%{init: {}}%%\n} %% c\n",
    output: "C4Context\n  accDescr {x\u00a0\n    %%{init: {}}%%\n  } %% c\n",
  },
  {
    name: "accessibility blocks: flowchart line-separator-kept-after-a-separator-with-an-ignored-semicolon",
    input: "flowchart LR\nA; accDescr {\u2028  a style:#x  ; c}\n",
    output: "flowchart LR\n  A; accDescr {\u2028  a style:#x ; c}\n",
  },
  {
    name: "accessibility blocks: pie line-separator-before-a-text-with-an-ignored-semicolon-dropped",
    input: "pie\naccDescr {\u2028  a style:#x  ; c}\n",
    output: "pie\n  accDescr: a style:#x ; c\n",
  },
  {
    name: "accessibility blocks: flowchart ignored semicolon in the text after a separator keeps the braces",
    input: "flowchart TD\nA; accDescr {style:#x;y}\n",
    output: "flowchart TD\n  A; accDescr {style:#x;y}\n",
  },
  {
    name: "accessibility blocks: flowchart ignored semicolon in a block over lines whose separator ends the line before",
    input: "flowchart TD\nA; accDescr {\nstyle:#x;y\n}\n",
    output: "flowchart TD\n  A\n  accDescr: style:#x;y\n",
  },
  {
    name: "accessibility blocks: sequence ignored semicolon in a block over lines whose separator ends the line before",
    input: "sequenceDiagram\nparticipant A; accDescr {\nstyle:#x;y\n}\n",
    output: "sequenceDiagram\n  participant A\n  accDescr: style:#x;y\n",
  },
  {
    name: "accessibility blocks: flowchart ignored semicolon in a text with a directive after a separator",
    input: "flowchart TD\nA; accDescr {%%{x}%%style:#x;y}\n",
    output: "flowchart TD\n  A; accDescr {%%{x}%%style:#x;y}\n",
  },
  {
    name: "accessibility blocks: er ignored semicolon in the text after a semicolon in a string",
    input: 'erDiagram\nA["a;b"] accDescr {style:#x;y}\n',
    output: 'erDiagram\n  A["a;b"] accDescr: style:#x;y\n',
  },
  {
    name: "accessibility blocks: pie ignored semicolon in a text with a directive",
    input: "pie\naccDescr {style:#x;%%{init: {}}%%y}\n",
    output: "pie\n  accDescr: style:#x;%%{init: {}}%%y\n",
  },
  {
    name: "accessibility blocks: pie ignored semicolon in a text at the end of the diagram text",
    input: "pie\n\naccDescr {style:#x;y}",
    output: "pie\n  accDescr: style:#x;y\n",
  },
  {
    name: "accessibility blocks: pie ignored semicolon in a text before a comment",
    input: "pie\naccDescr {style:#x;y} %% c\n",
    output: "pie\n  accDescr {style:#x;y} %% c\n",
  },
  {
    name: "accessibility blocks: pie line-separator-that-a-space-would-make-the-line-rule-read-kept",
    input: "pie\naccDescr {style\u2028:#x ; c}\n",
    output: "pie\n  accDescr {style\u2028:#x ; c}\n",
  },
  {
    name: "accessibility blocks: pie line-separator-between-a-directive-and-the-text-kept",
    input: 'pie\naccDescr {%%{x}%%\u2028a}\n"A": 1\n',
    output: 'pie\n  accDescr: %%{x}%%\u2028a\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: c4 line-separator-after-the-brace-of-a-block-with-a-semicolon",
    input: "C4Context\naccDescr {\u2028  a ;\nc}\n",
    output: "C4Context\n  accDescr {\n    a ;\n    c\n  }\n",
  },
  {
    name: "accessibility blocks: state line-separator-before-a-brace-in-the-text-converted",
    input: "stateDiagram-v2\naccDescr {\u2028a {b}\n",
    output: "stateDiagram-v2\n  accDescr: a {b\n",
  },
  {
    name: "accessibility blocks: state line-separator-before-a-directive-after-the-text-converted",
    input: "stateDiagram-v2\naccDescr {\u2028a %%{x}%%}\n",
    output: "stateDiagram-v2\n  accDescr: a %%{x}%%\n",
  },
  {
    name: "accessibility blocks: state line-separators-before-and-inside-the-text-converted",
    input: "stateDiagram-v2\naccDescr {\u2028a\u2028b}\n",
    output: "stateDiagram-v2\n  accDescr: a\u2028b\n",
  },
  {
    name: "accessibility blocks: agentflow line-separator-at-the-end-of-a-block-on-one-line",
    input: "agentflow-beta TB\naccDescr {x y  \u2028}\nA\n",
    output: "agentflow-beta TB\n  accDescr: x y\n  A\n",
  },
  {
    name: "accessibility blocks: agentflow line-separator-after-the-opening-brace",
    input: "agentflow-beta TB\naccDescr {\u2028  x\ny}\nA\n",
    output: "agentflow-beta TB\n  accDescr {\n    x\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: architecture line-separator-at-the-end-of-a-block-on-one-line",
    input: "architecture-beta\naccDescr {x y  \u2028}\nservice a(server)[A]\n",
    output: "architecture-beta\n  accDescr: x y\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: architecture line-separator-after-the-opening-brace",
    input: "architecture-beta\naccDescr {\u2028  x\ny}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    x\n    y\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: c4 line-separator-at-the-end-of-a-block-on-one-line",
    input: 'C4Context\naccDescr {x y  \u2028}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr: x y\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 line-separator-after-the-opening-brace",
    input: 'C4Context\naccDescr {\u2028  x\ny}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr {\n    x\n    y\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: class line-separator-at-the-end-of-a-block-on-one-line",
    input: "classDiagram\naccDescr {x y  \u2028}\nclass A\n",
    output: "classDiagram\n  accDescr: x y\n  class A\n",
  },
  {
    name: "accessibility blocks: class line-separator-after-the-opening-brace",
    input: "classDiagram\naccDescr {\u2028  x\ny}\nclass A\n",
    output: "classDiagram\n  accDescr {\n    x\n    y\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: cynefin line-separator-at-the-end-of-a-block-on-one-line",
    input: "cynefin-beta\naccDescr {x y  \u2028}\n",
    output: "cynefin-beta\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: cynefin line-separator-after-the-opening-brace",
    input: "cynefin-beta\naccDescr {\u2028  x\ny}\n",
    output: "cynefin-beta\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: er line-separator-at-the-end-of-a-block-on-one-line",
    input: "erDiagram\naccDescr {x y  \u2028}\nA\n",
    output: "erDiagram\n  accDescr: x y\n  A\n",
  },
  {
    name: "accessibility blocks: er line-separator-after-the-opening-brace",
    input: "erDiagram\naccDescr {\u2028  x\ny}\nA\n",
    output: "erDiagram\n  accDescr {\n    x\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart line-separator-at-the-end-of-a-block-on-one-line",
    input: "flowchart TD\naccDescr {x y  \u2028}\nA\n",
    output: "flowchart TD\n  accDescr: x y\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart line-separator-after-the-opening-brace",
    input: "flowchart TD\naccDescr {\u2028  x\ny}\nA\n",
    output: "flowchart TD\n  accDescr {\n    x\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: gantt line-separator-at-the-end-of-a-block-on-one-line",
    input: "gantt\naccDescr {x y  \u2028}\n",
    output: "gantt\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: gantt line-separator-after-the-opening-brace",
    input: "gantt\naccDescr {\u2028  x\ny}\n",
    output: "gantt\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: gitgraph line-separator-at-the-end-of-a-block-on-one-line",
    input: "gitGraph\naccDescr {x y  \u2028}\ncommit\n",
    output: "gitGraph\n  accDescr: x y\n  commit\n",
  },
  {
    name: "accessibility blocks: gitgraph line-separator-after-the-opening-brace",
    input: "gitGraph\naccDescr {\u2028  x\ny}\ncommit\n",
    output: "gitGraph\n  accDescr {\n    x\n    y\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: info line-separator-at-the-end-of-a-block-on-one-line",
    input: "info\naccDescr {x y  \u2028}\n",
    output: "info\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: info line-separator-after-the-opening-brace",
    input: "info\naccDescr {\u2028  x\ny}\n",
    output: "info\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: journey line-separator-at-the-end-of-a-block-on-one-line",
    input: "journey\naccDescr {x y  \u2028}\n",
    output: "journey\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: journey line-separator-after-the-opening-brace",
    input: "journey\naccDescr {\u2028  x\ny}\n",
    output: "journey\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: packet line-separator-at-the-end-of-a-block-on-one-line",
    input: 'packet-beta\naccDescr {x y  \u2028}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr: x y\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: packet line-separator-after-the-opening-brace",
    input: 'packet-beta\naccDescr {\u2028  x\ny}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr {\n    x\n    y\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: pie line-separator-at-the-end-of-a-block-on-one-line",
    input: 'pie\naccDescr {x y  \u2028}\n"A": 1\n',
    output: 'pie\n  accDescr: x y\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie line-separator-after-the-opening-brace",
    input: 'pie\naccDescr {\u2028  x\ny}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: quadrant line-separator-at-the-end-of-a-block-on-one-line",
    input: "quadrantChart\naccDescr {x y  \u2028}\nquadrant-1 A\n",
    output: "quadrantChart\n  accDescr: x y\n  quadrant-1 A\n",
  },
  {
    name: "accessibility blocks: quadrant line-separator-after-the-opening-brace",
    input: "quadrantChart\naccDescr {\u2028  x\ny}\nquadrant-1 A\n",
    output: "quadrantChart\n  accDescr {\n    x\n    y\n  }\n  quadrant-1 A\n",
  },
  {
    name: "accessibility blocks: radar line-separator-at-the-end-of-a-block-on-one-line",
    input: "radar-beta\naccDescr {x y  \u2028}\naxis a\ncurve c{1}\n",
    output: "radar-beta\n  accDescr: x y\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: radar line-separator-after-the-opening-brace",
    input: "radar-beta\naccDescr {\u2028  x\ny}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    x\n    y\n  }\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: railroad line-separator-at-the-end-of-a-block-on-one-line",
    input: 'railroad-beta\naccDescr {x y  \u2028}\nr=terminal("x");\n',
    output: 'railroad-beta\n  accDescr: x y\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: railroad line-separator-after-the-opening-brace",
    input: 'railroad-beta\naccDescr {\u2028  x\ny}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    x\n    y\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: requirement line-separator-at-the-end-of-a-block-on-one-line",
    input: "requirementDiagram\naccDescr {x y  \u2028}\n",
    output: "requirementDiagram\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: requirement line-separator-after-the-opening-brace",
    input: "requirementDiagram\naccDescr {\u2028  x\ny}\n",
    output: "requirementDiagram\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: sequence line-separator-at-the-end-of-a-block-on-one-line",
    input: "sequenceDiagram\naccDescr {x y  \u2028}\nA->>B: x\n",
    output: "sequenceDiagram\n  accDescr: x y\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: sequence line-separator-after-the-opening-brace",
    input: "sequenceDiagram\naccDescr {\u2028  x\ny}\nA->>B: x\n",
    output: "sequenceDiagram\n  accDescr {\n    x\n    y\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: state line-separator-at-the-end-of-a-block-on-one-line",
    input: "stateDiagram-v2\naccDescr {x y  \u2028}\nA\n",
    output: "stateDiagram-v2\n  accDescr: x y\n  A\n",
  },
  {
    name: "accessibility blocks: state line-separator-after-the-opening-brace",
    input: "stateDiagram-v2\naccDescr {\u2028  x\ny}\nA\n",
    output: "stateDiagram-v2\n  accDescr {\n    x\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: timeline line-separator-at-the-end-of-a-block-on-one-line",
    input: "timeline\naccDescr {x y  \u2028}\n",
    output: "timeline\n  accDescr: x y\n",
  },
  {
    name: "accessibility blocks: timeline line-separator-after-the-opening-brace",
    input: "timeline\naccDescr {\u2028  x\ny}\n",
    output: "timeline\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: treemap line-separator-at-the-end-of-a-block-on-one-line",
    input: 'treemap-beta\naccDescr {x y  \u2028}\n"A": 1\n',
    output: 'treemap\naccDescr: x y\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treemap line-separator-after-the-opening-brace",
    input: 'treemap-beta\naccDescr {\u2028  x\ny}\n"A": 1\n',
    output: 'treemap\naccDescr {\n  x\n  y\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview line-separator-at-the-end-of-a-block-on-one-line",
    input: 'treeView-beta\naccDescr {x y  \u2028}\n"a"\n',
    output: 'treeView-beta\n  accDescr: x y\n  "a"\n',
  },
  {
    name: "accessibility blocks: treeview line-separator-after-the-opening-brace",
    input: 'treeView-beta\naccDescr {\u2028  x\ny}\n"a"\n',
    output: 'treeView-beta\n  accDescr {\n    x\n    y\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: usecase line-separator-at-the-end-of-a-block-on-one-line",
    input: "usecase-beta\naccDescr {x y  \u2028}\nA\n",
    output: "usecase-beta\n  accDescr: x y\n  A\n",
  },
  {
    name: "accessibility blocks: usecase line-separator-after-the-opening-brace",
    input: "usecase-beta\naccDescr {\u2028  x\ny}\nA\n",
    output: "usecase-beta\n  accDescr {\n    x\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: usecase spaces-and-tabs-before-the-brace",
    input: "usecase-beta\naccDescr \t{a}\nA\n",
    output: "usecase-beta\n  accDescr: a\n  A\n",
  },
  {
    name: "accessibility blocks: usecase text-between-lines-direction-kept",
    input: "usecase-beta\naccDescr {\ndirection RL\n}\nA\n",
    output: "usecase-beta\n  accDescr {\n    direction RL\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: wardley line-separator-at-the-end-of-a-block-on-one-line",
    input: "wardley-beta\naccDescr {x y  \u2028}\ncomponent A [0.5, 0.5]\n",
    output: "wardley-beta\n  accDescr: x y\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: wardley line-separator-after-the-opening-brace",
    input: "wardley-beta\naccDescr {\u2028  x\ny}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    x\n    y\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: xychart line-separator-at-the-end-of-a-block-on-one-line",
    input: "xychart\naccDescr {x y  \u2028}\nline [1]\n",
    output: "xychart\n  accDescr: x y\n  line [1]\n",
  },
  {
    name: "accessibility blocks: xychart line-separator-after-the-opening-brace",
    input: "xychart\naccDescr {\u2028  x\ny}\nline [1]\n",
    output: "xychart\n  accDescr {\n    x\n    y\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: pie directive-touching-the-end-of-a-text-printed-with-the-colon",
    input: 'pie\naccDescr {D%%{x}%%}\n"A": 1\n',
    output: 'pie\n  accDescr: D %%{x}%%\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie directive-touching-a-line-of-a-block-kept",
    input: 'pie\naccDescr {D%%{x}%%\nc}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    D%%{x}%%\n    c\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: c4 no-break-space-before-brace-one-space",
    input: 'C4Context\naccDescr {\nx\u00a0\ny\u00a0}\nPerson(a,"A")\n',
    output:
      'C4Context\n  accDescr {\n    x\u00a0\n    y\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: gantt no-break-space-before-brace-one-space",
    input: "gantt\naccDescr {\nx\u00a0\ny\u00a0}\n",
    output: "gantt\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: journey no-break-space-before-brace-one-space",
    input: "journey\naccDescr {\nx\u00a0\ny\u00a0}\n",
    output: "journey\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: quadrant no-break-space-before-brace-one-space",
    input: "quadrantChart\naccDescr {\nx\u00a0\ny\u00a0}\nquadrant-1 A\n",
    output:
      "quadrantChart\n  accDescr {\n    x\u00a0\n    y\n  }\n  quadrant-1 A\n",
  },
  {
    name: "accessibility blocks: requirement no-break-space-before-brace-one-space",
    input: "requirementDiagram\naccDescr {\nx\u00a0\ny\u00a0}\n",
    output: "requirementDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: sequence no-break-space-before-brace-one-space",
    input: "sequenceDiagram\naccDescr {\nx\u00a0\ny\u00a0}\nA->>B: x\n",
    output:
      "sequenceDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: pie no-break-space-at-line-ends",
    input: 'pie\naccDescr {\nx\u00a0\ny\u00a0\n}\n"A": 1\n',
    output: 'pie\n  accDescr {\n    x\u00a0\n    y\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie whitespace-before-line-separators-kept",
    input: 'pie\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n"A": 1\n',
    output:
      'pie\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: requirement no-break-space-at-line-ends",
    input: "requirementDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "requirementDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: requirement whitespace-before-line-separators-kept",
    input:
      "requirementDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "requirementDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
  },
  {
    name: "accessibility blocks: timeline no-break-space-at-line-ends",
    input: "timeline\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "timeline\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: timeline whitespace-before-line-separators-kept",
    input: "timeline\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "timeline\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-at-line-ends",
    input:
      "architecture-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    x\n    y\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: architecture whitespace-before-line-separators-kept",
    input:
      "architecture-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: cynefin no-break-space-at-line-ends",
    input: "cynefin-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "cynefin-beta\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: cynefin whitespace-before-line-separators-kept",
    input:
      "cynefin-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "cynefin-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
  },
  {
    name: "accessibility blocks: info no-break-space-at-line-ends",
    input: "info\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "info\n  accDescr {\n    x\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: info whitespace-before-line-separators-kept",
    input: "info\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "info\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-at-line-ends",
    input: 'packet-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr {\n    x\n    y\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: packet whitespace-before-line-separators-kept",
    input:
      'packet-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n0-7: "a"\n',
    output:
      'packet-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-at-line-ends",
    input: "radar-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    x\n    y\n  }\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: radar whitespace-before-line-separators-kept",
    input:
      "radar-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: railroad no-break-space-at-line-ends",
    input: 'railroad-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    x\n    y\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: railroad whitespace-before-line-separators-kept",
    input:
      'railroad-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: wardley no-break-space-at-line-ends",
    input:
      "wardley-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    x\n    y\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: wardley whitespace-before-line-separators-kept",
    input:
      "wardley-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: agentflow no-break-space-at-line-ends",
    input: "agentflow-beta TB\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "agentflow-beta TB\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: agentflow whitespace-before-line-separators-kept",
    input:
      "agentflow-beta TB\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA\n",
    output:
      "agentflow-beta TB\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A\n",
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
      'C4Context\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nPerson(a,"A")\n',
    output:
      'C4Context\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: class no-break-space-at-line-ends",
    input: "classDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\nclass A\n",
    output: "classDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: class whitespace-before-line-separators-kept",
    input:
      "classDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nclass A\n",
    output:
      "classDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: er no-break-space-at-line-ends",
    input: "erDiagram\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "erDiagram\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: er whitespace-before-line-separators-kept",
    input:
      "erDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: er run-before-directive-on-a-separator-line",
    input:
      "erDiagram\naccDescr {\na\u2028b  %%{init: {}}%%\nc  %%{init: {}}%%\u2029\nd\n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    a\u2028b %%{init: {}}%%\n    c  %%{init: {}}%%\u2029\n    d\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart no-break-space-at-line-ends",
    input: "flowchart TD\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "flowchart TD\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart whitespace-before-line-separators-kept",
    input:
      "flowchart TD\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA\n",
    output:
      "flowchart TD\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: gantt no-break-space-at-line-ends",
    input: "gantt\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "gantt\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: gantt whitespace-before-line-separators-kept",
    input: "gantt\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "gantt\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
  },
  {
    name: "accessibility blocks: journey no-break-space-at-line-ends",
    input: "journey\naccDescr {\nx\u00a0\ny\u00a0\n}\n",
    output: "journey\n  accDescr {\n    x\u00a0\n    y\n  }\n",
  },
  {
    name: "accessibility blocks: journey whitespace-before-line-separators-kept",
    input: "journey\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n",
    output:
      "journey\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n",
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
      "quadrantChart\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nquadrant-1 A\n",
    output:
      "quadrantChart\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  quadrant-1 A\n",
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
      "sequenceDiagram\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA->>B: x\n",
    output:
      "sequenceDiagram\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: state no-break-space-at-line-ends",
    input: "stateDiagram-v2\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "stateDiagram-v2\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: state whitespace-before-line-separators-kept",
    input:
      "stateDiagram-v2\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA\n",
    output:
      "stateDiagram-v2\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line that a comment line joins before the brace",
    input: "timeline TD accDescr {\n A\u2028%% c\n   B  \n}\n",
    output: "timeline TD accDescr {\n A\u2028%% c\n   B  \n}\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line that a comment line after U+2028 on its closing line joins",
    input: "timeline TD accDescr {\n a  \n   b  \n} p\u2028%% c\n : q\n",
    output: "timeline TD accDescr {\n a  \n   b  \n} p\u2028%% c\n : q\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line that a comment line after U+2029 on its closing line joins",
    input: "timeline TD accDescr {\n a  \n   b  \n} p\u2029%% c\n : q\n",
    output: "timeline TD accDescr {\n a  \n   b  \n} p\u2029%% c\n : q\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line that a comment line joins where a later block ends",
    input:
      "timeline TD accDescr {\n a  \n} accDescr {\n b  \n} p\u2028%% c\n : q\n",
    output:
      "timeline TD accDescr {\n a  \n} accDescr {\n b  \n} p\u2028%% c\n : q\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line that a comment line joins on an event line after it",
    input: "timeline TD accDescr {\n a  \n} p\n : q\u2028%% c\n : r\n",
    output: "timeline TD accDescr {\n a  \n} p\n : q\u2028%% c\n : r\n",
  },
  {
    name: "accessibility blocks: a timeline block on the header line before a later line that a comment line joins",
    input: "timeline TD accDescr {\n a  \n   b  \n}\n p\u2028%% c\n : q\n",
    output: "timeline TD accDescr {\n  a\n  b\n}\n  p\u2028%% c\n : q\n",
  },
  {
    name: "accessibility blocks: a timeline block on a header line without a direction that a comment line joins before the brace",
    input: "timeline accDescr {\n A\u2028%% c\n   B  \n}\n",
    output: "timeline\n  accDescr {\n    A\u2028%% c\n   B\n  }\n",
  },
  {
    name: "accessibility blocks: a timeline block on its own line after a direction that a comment line joins before the brace",
    input: "timeline TD\naccDescr {\n A\u2028%% c\n   B  \n}\n",
    output: "timeline TD\n  accDescr {\n    A\u2028%% c\n   B\n  }\n",
  },
  {
    name: "accessibility blocks: er tabs-and-wide-spaces-on-a-line-joined-to-the-brace-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny\t\u00a0\u3000\n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er earlier-line-spaces-on-a-block-joined-to-the-brace-kept",
    input: "erDiagram\naccDescr {\u2028%% c\nx  \ny  \n\n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\nx  \ny\n\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er whitespace-line-after-a-line-joined-to-the-brace-kept",
    input: "erDiagram\naccDescr {\u2028%% c\ny  \n  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny\n  \n}\n  A\n",
  },
  {
    name: "accessibility blocks: er comment-line-last-on-the-line-of-the-brace-trimmed",
    input: "erDiagram\naccDescr {\u2028%% c  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-before-a-line-separator-before-the-brace-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny  \u2028  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny\u2028\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-after-an-ignored-semicolon-before-the-brace-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny;  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny;\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-after-a-directive-before-the-brace-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny %%{init: {}}%%  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny %%{init: {}}%%\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-after-an-unclosed-directive-before-the-brace-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny %%{init: x  \n}\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny %%{init: x\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-before-a-brace-that-a-statement-follows-left-out",
    input: "erDiagram\naccDescr {\u2028%% c\ny  \n}A\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny\n}\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-before-a-brace-on-the-line-of-the-text-kept",
    input: "erDiagram\naccDescr {\u2028%% c\ny  }\nA\n",
    output: "erDiagram\n  accDescr {\u2028%% c\ny  }\n  A\n",
  },
  {
    name: "accessibility blocks: er spaces-on-a-joined-line-in-a-subgraph-left-out",
    input: "erDiagram\nsubgraph s\naccDescr {\u2028%% c\ny  \n}\nend\n",
    output: "erDiagram\n  subgraph s\n    accDescr {\u2028%% c\ny\n}\n  end\n",
  },
  {
    name: "accessibility blocks: sequence spaces-on-a-joined-line-in-a-loop-left-out",
    input: "sequenceDiagram\nloop l\naccDescr {\u2028%% c\ny  \n}\nend\n",
    output:
      "sequenceDiagram\n  loop l\n    accDescr {\u2028%% c\ny\n}\n  end\n",
  },
  {
    name: "accessibility blocks: er spaces-on-a-joined-line-of-a-block-on-the-header-line-left-out",
    input: "erDiagram accDescr {\u2028%% c\ny  \n}\nA\n",
    output: "erDiagram accDescr {\u2028%% c\ny\n}\n  A\n",
  },
  {
    name: "accessibility blocks: timeline spaces-on-a-joined-line-after-a-direction-left-out",
    input: "timeline TD\naccDescr {\u2028%% c\ny  \n}\n",
    output: "timeline TD\n  accDescr {\u2028%% c\ny\n}\n",
  },
  {
    name: "accessibility blocks: timeline spaces-on-a-joined-line-of-a-header-line-block-without-a-direction-left-out",
    input: "timeline accDescr {\u2028%% c\ny  \n}\n",
    output: "timeline accDescr {\u2028%% c\ny\n}\n",
  },
  {
    name: "accessibility blocks: timeline spaces-on-a-joined-line-of-a-header-line-block-kept",
    input: "timeline TD accDescr {\u2028%% c\ny  \n}\n",
    output: "timeline TD accDescr {\u2028%% c\ny  \n}\n",
  },
  {
    name: "accessibility blocks: c4 semicolon-block-joined-to-the-brace-kept",
    input: "C4Context\naccDescr {\u2028%% c\na;b  \n}\n",
    output: "C4Context\n  accDescr {\u2028%% c\na;b  \n}\n",
  },
  {
    name: "accessibility blocks: flowchart spaces-on-a-line-joined-to-the-brace-kept",
    input: "flowchart TD\naccDescr {\u2028%% c\ny  \n}\nA\n",
    output: "flowchart TD\n  accDescr {\u2028%% c\ny  \n}\n  A\n",
  },
  {
    name: "accessibility blocks: swimlane spaces-on-a-line-joined-to-the-brace-kept",
    input: "swimlane-beta TB\naccDescr {\u2028%% c\ny  \n}\nA\n",
    output: "swimlane-beta TB\n  accDescr {\u2028%% c\ny  \n}\n  A\n",
  },
  {
    name: "accessibility blocks: treeview spaces-on-a-joined-line-left-out",
    input: "treeView-beta\naccDescr {\u2028%% c\nx  \ny  \n}\na\n",
    output: "treeView-beta\n  accDescr {\u2028%% c\nx  \ny\n}\n  a\n",
  },
  {
    name: "accessibility blocks: treeview other-whitespace-on-a-joined-line-left-out",
    input: "treeView-beta\naccDescr {\u2028%% c\ny\t\u2028\u00a0\u3000\n}\na\n",
    output: "treeView-beta\n  accDescr {\u2028%% c\ny\u2028\n}\n  a\n",
  },
  {
    name: "accessibility blocks: flowchart line joined by a comment line keeps its spaces",
    input:
      "flowchart TB\naccDescr {\n A\u2028%% c\n   B  \n C\u2029%% d\n   D  \n E\n}\nA-->B\n",
    output:
      "flowchart TD\n  accDescr {\n A\u2028%% c\n   B  \n C\u2029%% d\n   D  \n E\n}\n  A --> B\n",
  },
  {
    name: "accessibility blocks: flowchart line joined by a comment line before the brace",
    input:
      "flowchart TB\naccDescr {\n A\u2028%% c\n   B  \n}\naccDescr {\n A\u2029%% c\n   B  \n}\nA-->B\n",
    output:
      "flowchart TD\n  accDescr {\n A\u2028%% c\n   B  \n}\n  accDescr {\n A\u2029%% c\n   B  \n}\n  A --> B\n",
  },
  {
    name: "accessibility blocks: swimlane line joined by a comment line keeps its spaces",
    input:
      "swimlane-beta TB\naccDescr {\n A\u2028%% c\n   B  \n C\u2029%% d\n   D  \n E\n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n A\u2028%% c\n   B  \n C\u2029%% d\n   D  \n E\n}\n  A --> B\n",
  },
  {
    name: "accessibility blocks: swimlane line joined by a comment line before the brace",
    input:
      "swimlane-beta TB\naccDescr {\n A\u2028%% c\n   B  \n}\naccDescr {\n A\u2029%% c\n   B  \n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n A\u2028%% c\n   B  \n}\n  accDescr {\n A\u2029%% c\n   B  \n}\n  A --> B\n",
  },
  {
    name: "accessibility blocks: swimlane no-break-space-at-line-ends",
    input: "swimlane-beta TB\naccDescr {\nx\u00a0\ny\u00a0\n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n    x\u00a0\n    y\n  }\n  A --> B\n",
  },
  {
    name: "accessibility blocks: swimlane whitespace-before-line-separators-kept",
    input:
      "swimlane-beta TB\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA-->B\n",
    output:
      "swimlane-beta TB\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A --> B\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-at-line-ends",
    input: "usecase-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\nA\n",
    output: "usecase-beta\n  accDescr {\n    x\u00a0\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: usecase whitespace-before-line-separators-kept",
    input:
      "usecase-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nA\n",
    output:
      "usecase-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: xychart no-break-space-at-line-ends",
    input: "xychart\naccDescr {\nx\u00a0\ny\u00a0\n}\nline [1]\n",
    output: "xychart\n  accDescr {\n    x\u00a0\n    y\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: xychart whitespace-before-line-separators-kept",
    input:
      "xychart\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\nline [1]\n",
    output:
      "xychart\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-at-line-ends",
    input: 'treemap-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n"A": 1\n',
    output: 'treemap\naccDescr {\n  x\n  y\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treemap whitespace-before-line-separators-kept",
    input:
      'treemap-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n"A": 1\n',
    output:
      'treemap\naccDescr {\n  a  \u2028b\n  c  \u2029\n  d\n  e  \u2029f\n}\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: agentflow whitespace-at-the-end-of-the-text",
    input:
      "agentflow-beta TB\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA\n",
    output:
      "agentflow-beta TB\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: architecture whitespace-at-the-end-of-the-text",
    input:
      "architecture-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: c4 whitespace-at-the-end-of-the-text",
    input:
      'C4Context\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr { style:#x  ; }\nPerson(a, "A")\n',
    output:
      'C4Context\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr: style:#x\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: class whitespace-at-the-end-of-the-text",
    input:
      "classDiagram\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nclass A\n",
    output:
      "classDiagram\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  class A\n",
  },
  {
    name: "accessibility blocks: cynefin whitespace-at-the-end-of-the-text",
    input:
      "cynefin-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n",
    output:
      "cynefin-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n",
  },
  {
    name: "accessibility blocks: er whitespace-at-the-end-of-the-text",
    input:
      "erDiagram\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart whitespace-at-the-end-of-the-text",
    input:
      "flowchart LR\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA\n",
    output:
      "flowchart LR\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: gantt whitespace-at-the-end-of-the-text",
    input:
      "gantt\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\na : 1d\n",
    output:
      "gantt\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  a : 1d\n",
  },
  {
    name: "accessibility blocks: gitgraph whitespace-at-the-end-of-the-text",
    input:
      "gitGraph\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\ncommit\n",
    output:
      "gitGraph\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  commit\n",
  },
  {
    name: "accessibility blocks: info whitespace-at-the-end-of-the-text",
    input:
      "info\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n",
    output:
      "info\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n",
  },
  {
    name: "accessibility blocks: journey whitespace-at-the-end-of-the-text",
    input:
      "journey\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\na: 5: me\n",
    output:
      "journey\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  a: 5: me\n",
  },
  {
    name: "accessibility blocks: packet whitespace-at-the-end-of-the-text",
    input:
      'packet-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n0-7: "a"\n',
    output:
      'packet-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: pie whitespace-at-the-end-of-the-text",
    input:
      'pie\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n"a": 1\n',
    output:
      'pie\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  "a": 1\n',
  },
  {
    name: "accessibility blocks: quadrant whitespace-at-the-end-of-the-text",
    input:
      "quadrantChart\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA: [0.5, 0.5]\n",
    output:
      "quadrantChart\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A: [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: radar whitespace-at-the-end-of-the-text",
    input:
      "radar-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naxis a\ncurve c{1}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n",
    output:
      "radar-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  axis a\n  curve c {1}\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n",
  },
  {
    name: "accessibility blocks: railroad whitespace-at-the-end-of-the-text",
    input:
      'railroad-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\nr=terminal("x");\n',
    output:
      'railroad-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  r = terminal("x");\n',
  },
  {
    name: "accessibility blocks: requirement whitespace-at-the-end-of-the-text",
    input:
      "requirementDiagram\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nelement a {\n}\n",
    output:
      "requirementDiagram\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  element a {\n  }\n",
  },
  {
    name: "accessibility blocks: sequence whitespace-at-the-end-of-the-text",
    input:
      "sequenceDiagram\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA->>B: x\n",
    output:
      "sequenceDiagram\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A ->> B: x\n",
  },
  {
    name: "accessibility blocks: state whitespace-at-the-end-of-the-text",
    input:
      "stateDiagram-v2\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA\n",
    output:
      "stateDiagram-v2\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: swimlane whitespace-at-the-end-of-the-text",
    input:
      "swimlane-beta LR\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nA\n",
    output:
      "swimlane-beta LR\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: timeline whitespace-at-the-end-of-the-text",
    input:
      "timeline\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\na : b\n",
    output:
      "timeline\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  a : b\n",
  },
  {
    name: "accessibility blocks: treemap whitespace-at-the-end-of-the-text",
    input:
      'treemap-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n"a": 1\n',
    output:
      'treemap\naccDescr {\n  y\n  style:#x\n}\naccDescr: style:#x\naccDescr {\n  y\n  style:#x\n}\naccDescr {\n  y\n  style:#x %%{x}%%\n}\naccDescr {\n  y\n  style:#x  ;;\n}\naccDescr {\n  y\n  a\n}\naccDescr {\n  y\n  a\n}\naccDescr {\n  y\n  style:#x\n}\naccDescr {\n  y\n  style:#x\n}\naccDescr {\n  y\n  style:#x;%%{x}%%;\n}\naccDescr {\n  y\n  a\n}\naccDescr {\n  y\n  style:#x;;\n}\naccDescr {\n  y\n  style:#x;;x\n}\n  "a": 1\n',
  },
  {
    name: "accessibility blocks: treeview whitespace-at-the-end-of-the-text",
    input:
      'treeView-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\n"a"\n',
    output:
      'treeView-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: usecase whitespace-at-the-end-of-the-text",
    input:
      "usecase-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\n%% c\nstyle:#x  ;\n}\naccDescr {\n%%{x}%%\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n%% c\n}\naccDescr {\nstyle:#x  ;\n%% c\n  }\naccDescr {\nstyle:#x  ;\n%% c\n\n}\naccDescr {%% c\nstyle:#x  ;\n}\naccDescr { style:#x  ;\n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {%%{x}%%\nstyle:#x  ;\n}\naccDescr {%%{x}%%%%{y}%%\nstyle:#x  ;\n}\naccDescr {%%{x}%% %%{y}%%\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n%%{x}%%\n%% c\n}\naccDescr {\nstyle:#x  ;\n\n%% c\n}\naccDescr {\nstyle:#x  ;\n%% c\n%%{x}%%\n}\naccDescr {\nstyle:#x  ;\n%%{x}%% %% c\n}\naccDescr {\nstyle:#x  ;  ;\n%% c\n}\naccDescr {\nstyle:#x  ;%%{x}%%\n%% c\n}\naccDescr {\nstyle:#x  ;y\n%% c\n}\nA\n",
    output:
      "usecase-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    %% c\n    style:#x\n  }\n  accDescr {\n    %%{x}%%\n    style:#x\n  }\n  accDescr {\n    style:#x\n    %% c\n  }\n  accDescr {\n    style:#x\n    %% c\n  }\n  accDescr {\n    style:#x\n    %% c\n  }\n  accDescr {%% c\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    %%{x}%%\n    style:#x\n  }\n  accDescr {\n    %%{x}%%%%{y}%%\n    style:#x\n  }\n  accDescr {\n    %%{x}%% %%{y}%%\n    style:#x\n  }\n  accDescr {\n    style:#x\n    %%{x}%%\n    %% c\n  }\n  accDescr {\n    style:#x\n\n    %% c\n  }\n  accDescr {\n    style:#x\n    %% c\n    %%{x}%%\n  }\n  accDescr {\n    style:#x\n    %%{x}%% %% c\n  }\n  accDescr {\n    style:#x ;;\n    %% c\n  }\n  accDescr {\n    style:#x %%{x}%%\n    %% c\n  }\n  accDescr {\n    style:#x  ;y\n    %% c\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: wardley whitespace-at-the-end-of-the-text",
    input:
      "wardley-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\naccDescr {\ny\nstyle:#x;;  }\naccDescr {\ny\nstyle:#x;;x  }\ncomponent A [0.5, 0.5]\n",
    output:
      "wardley-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x;;\n  }\n  accDescr {\n    y\n    style:#x;;x\n  }\n  component A [0.5, 0.5]\n",
  },
  {
    name: "accessibility blocks: xychart whitespace-at-the-end-of-the-text",
    input:
      "xychart-beta\naccDescr {\ny\nstyle:#x  ;\n}\naccDescr {\nstyle:#x  ;\n}\naccDescr {\ny\nstyle:#x  ;}\naccDescr {\ny\nstyle:#x  ;  %%{x}%% }\naccDescr {\ny\nstyle:#x  ;  ;}\naccDescr {\ny\na  \u2028\n}\naccDescr {\ny\na  \u2029\n}\naccDescr {\ny\nstyle:#x;  }\naccDescr {\ny\nstyle:#x;}\naccDescr {\ny\nstyle:#x;%%{x}%%  ;}\naccDescr {\ny\na\u2028  \n}\nline [1]\n",
    output:
      "xychart-beta\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr: style:#x\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x %%{x}%%\n  }\n  accDescr {\n    y\n    style:#x  ;;\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    a\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x\n  }\n  accDescr {\n    y\n    style:#x;%%{x}%%;\n  }\n  accDescr {\n    y\n    a\n  }\n  line [1]\n",
  },
  {
    name: "accessibility blocks: treeview no-break-space-at-line-ends",
    input: 'treeView-beta\naccDescr {\nx\u00a0\ny\u00a0\n}\n"a"\n',
    output: 'treeView-beta\n  accDescr {\n    x\n    y\n  }\n  "a"\n',
  },
  {
    name: "accessibility blocks: treeview whitespace-before-line-separators-kept",
    input:
      'treeView-beta\naccDescr {\na  \u2028b\nc  \u2029\nd\ne  \u2029f\n}\n"a"\n',
    output:
      'treeView-beta\n  accDescr {\n    a  \u2028b\n    c  \u2029\n    d\n    e  \u2029f\n  }\n  "a"\n',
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
    name: "accessibility blocks: state text-with-ls-converted",
    input: "stateDiagram-v2\naccDescr {a\u2028b}\nA --> B",
    output: "stateDiagram-v2\n  accDescr: a\u2028b\n  A --> B\n",
  },
  {
    name: "accessibility blocks: requirement ls-before-direction-string-kept",
    input:
      'requirementDiagram\naccDescr {\u2028"direction LR"}\nrequirement a {\nid: 1\n}',
    output:
      'requirementDiagram\n  accDescr {\u2028"direction LR"}\n  requirement a {\n    id: 1\n  }\n',
  },
  {
    name: "accessibility blocks: er ps-before-direction-string-kept",
    input: 'erDiagram\naccDescr {\u2029"direction LR"}\nA',
    output: 'erDiagram\n  accDescr {\u2029"direction LR"}\n  A\n',
  },
  {
    name: "accessibility blocks: flowchart ls-before-a-direction-statement-on-its-line-kept",
    input: 'flowchart TD\naccDescr {\u2028"D;"} direction LR\nA',
    output: 'flowchart TD\n  accDescr {\u2028"D;"} direction LR\n  A\n',
  },
  {
    name: "accessibility blocks: agentflow ls-before-a-direction-statement-on-its-line-kept",
    input: "agentflow-beta TB\naccDescr {\u2028D;} direction LR\nA",
    output: "agentflow-beta TB\n  accDescr {\u2028D;} direction LR\n  A\n",
  },
  {
    name: "accessibility blocks: requirement ls-after-a-directive-before-direction-kept",
    input:
      'requirementDiagram\naccDescr {%%{init: {}}%%\u2028"direction LR"}\nrequirement a {\nid: 1\n}',
    output:
      'requirementDiagram\n  accDescr {%%{init: {}}%%\u2028"direction LR"}\n  requirement a {\n    id: 1\n  }\n',
  },
  {
    name: "accessibility blocks: requirement ls-on-a-later-line-before-direction-kept",
    input:
      'requirementDiagram\naccDescr {\n\u2028"direction LR"}\nrequirement a {\nid: 1\n}',
    output:
      'requirementDiagram\n  accDescr {\n    \u2028"direction LR"}\n  requirement a {\n    id: 1\n  }\n',
  },
  {
    name: "accessibility blocks: requirement ls-before-a-direction-past-another-converted",
    input:
      'requirementDiagram\naccDescr {\u2028"x\u2028direction LR"}\nrequirement a {\nid: 1\n}',
    output:
      'requirementDiagram\n  accDescr: "x\u2028direction LR"\n  requirement a {\n    id: 1\n  }\n',
  },
  {
    name: "accessibility blocks: class ls-before-direction-without-a-value-converted",
    input: "classDiagram\naccDescr {\u2028direction}",
    output: "classDiagram\n  accDescr: direction\n",
  },
  {
    name: "accessibility blocks: state ps-before-direction-without-a-value-converted",
    input: "stateDiagram-v2\naccDescr {\u2029direction}",
    output: "stateDiagram-v2\n  accDescr: direction\n",
  },
  {
    name: "accessibility blocks: er ls-before-direction-without-a-value-converted",
    input: "erDiagram\naccDescr {\u2028direction}\nA",
    output: "erDiagram\n  accDescr: direction\n  A\n",
  },
  {
    name: "accessibility blocks: requirement ls-before-direction-without-a-value-converted",
    input:
      "requirementDiagram\naccDescr {\u2028direction}\nrequirement a {\nid: 1\n}",
    output:
      "requirementDiagram\n  accDescr: direction\n  requirement a {\n    id: 1\n  }\n",
  },
  {
    name: "accessibility blocks: flowchart ls-before-direction-without-a-value-converted",
    input: "flowchart TD\naccDescr {\u2028direction}\nA",
    output: "flowchart TD\n  accDescr: direction\n  A\n",
  },
  {
    name: "accessibility blocks: agentflow ls-before-direction-without-a-value-converted",
    input: "agentflow-beta TB\naccDescr {\u2028direction}\nA",
    output: "agentflow-beta TB\n  accDescr: direction\n  A\n",
  },
  {
    name: "accessibility blocks: c4 ls-before-direction-without-a-value-converted",
    input: 'C4Context\naccDescr {\u2028direction}\nPerson(a,"A")',
    output: 'C4Context\n  accDescr: direction\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: usecase ls-before-direction-without-a-value-converted",
    input: "usecase-beta\naccDescr {\u2028direction}\nactor a",
    output: "usecase-beta\n  accDescr: direction\n  actor a\n",
  },
  {
    name: "accessibility blocks: er ls-before-direction-before-a-value-kept",
    input: "erDiagram\naccDescr {\u2028direction}\nLR",
    output: "erDiagram\n  accDescr { direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: flowchart direction-before-a-value-kept",
    input: "flowchart TD\naccDescr {x direction}\nLR",
    output: "flowchart TD\n  accDescr { x direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: swimlane direction-before-a-value-kept",
    input: "swimlane-beta TB\naccDescr {x direction}\nLR",
    output: "swimlane-beta TB\n  accDescr { x direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: agentflow direction-before-a-value-kept",
    input: "agentflow-beta TB\naccDescr {x direction}\nLR",
    output: "agentflow-beta TB\n  accDescr { x direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-value-kept",
    input: "classDiagram\naccDescr {x direction}\nLR",
    output: "classDiagram\n  accDescr { x direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: state direction-before-a-value-kept",
    input: "stateDiagram-v2\naccDescr {x direction}\nLR",
    output: "stateDiagram-v2\n  accDescr { x direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: requirement direction-before-a-value-kept",
    input: "requirementDiagram\naccDescr {x direction}\nLR - contains -> b",
    output:
      "requirementDiagram\n  accDescr { x direction }\n  LR - contains -> b\n",
  },
  {
    name: "accessibility blocks: flowchart direction-before-td-kept",
    input: "flowchart TD\naccDescr {direction}\nTD",
    output: "flowchart TD\n  accDescr { direction }\n  TD\n",
  },
  {
    name: "accessibility blocks: er upper-case-direction-before-a-lower-case-value-kept",
    input: "erDiagram\naccDescr {Direction}\nlr",
    output: "erDiagram\n  accDescr { Direction }\n  lr\n",
  },
  {
    name: "accessibility blocks: flowchart direction-before-a-lower-case-word-converted",
    input: "flowchart TD\naccDescr {direction}\nlr",
    output: "flowchart TD\n  accDescr: direction\n  lr\n",
  },
  {
    name: "accessibility blocks: er direction-before-a-value-past-a-comment-line-kept",
    input: "erDiagram\naccDescr {direction}\n%% c\nLR",
    output: "erDiagram\n  accDescr { direction }\n  %% c\n  LR\n",
  },
  {
    name: "accessibility blocks: er direction-before-a-value-past-a-directive-kept",
    input: "erDiagram\naccDescr {direction}\n%%{init: {}}%%\nLR",
    output: "erDiagram\n  accDescr { direction }\n  %%{init: {}}%%\n  LR\n",
  },
  {
    name: "accessibility blocks: flowchart direction-before-a-value-past-a-semicolon-kept",
    input: "flowchart TD\naccDescr {direction};\nLR",
    output: "flowchart TD\n  accDescr { direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: er direction-before-a-value-that-touches-the-brace-kept",
    input: "erDiagram\naccDescr {direction}LR",
    output: "erDiagram\n  accDescr { direction }\n  LR\n",
  },
  {
    name: "accessibility blocks: er ls-before-a-direction-statement-on-a-line-kept-for-a-direction-text",
    input:
      'erDiagram\naccDescr {direction TB} accDescr {\u2028"D"} direction LR\nA\n',
    output:
      'erDiagram\naccDescr { direction TB } accDescr {\u2028"D"} direction LR\n  A\n',
  },
  {
    name: "accessibility blocks: flowchart ls-before-a-word-on-a-line-kept-after-a-word",
    input: "flowchart TB\nA-->click;accDescr {\u2028word} direction LR\nZ\n",
    output:
      "flowchart TD\n  A --> click;accDescr {\u2028word} direction LR\n  Z\n",
  },
  {
    name: "accessibility blocks: er ls-before-a-word-after-a-direction-statement-that-moves-converted",
    input:
      "erDiagram\naccDescr {\u2028direction LR} accDescr {\u2029direction}\nA\n",
    output:
      "erDiagram\n  accDescr {\u2028direction LR}\n  accDescr: direction\n  A\n",
  },
  {
    name: "accessibility blocks: er ls-before-a-string-before-a-direction-on-the-next-line-converted",
    input: 'erDiagram\naccDescr {\u2028"heading"\ndirection LR}\nA\n',
    output:
      'erDiagram\n  accDescr {\n    "heading"\n    direction LR\n  }\n  A\n',
  },
  {
    name: "accessibility blocks: flowchart direction-before-a-value-past-a-printed-semicolon-converted",
    input:
      'flowchart TB\nsubgraph S\naccDescr {direction}\n;\nLR\nend\nsubgraph ";"\nend\n',
    output:
      'flowchart TB\n  subgraph S\n    accDescr: direction\n    ;\n    LR\n  end\n  subgraph ";"\n  end\n',
  },
  {
    name: "accessibility blocks: class direction-before-a-value-past-a-percent-line-converted",
    input: "classDiagram\naccDescr {direction}\n%% \nBTItem\n",
    output: "classDiagram\n  accDescr: direction\n  %%\n  BTItem\n",
  },
  {
    name: "accessibility blocks: er direction-after-a-ls-before-a-value-converted",
    input: "erDiagram\naccDescr {label\u2028direction}LRname\n",
    output: "erDiagram\n  accDescr: label\u2028direction\n  LRname\n",
  },
  {
    name: "accessibility blocks: er ls-before-direction-before-a-spaced-percent-line-kept",
    input: "erDiagram\naccDescr {\u2028direction}\n%% \nLR {\nint id\n}\n",
    output:
      "erDiagram\n  accDescr { direction }\n  %% \n  LR {\n    int id\n  }\n",
  },
  {
    name: "accessibility blocks: flowchart ps-before-direction-before-a-spaced-percent-line-kept",
    input: "flowchart TD\naccDescr {\u2029direction}\n%% \nLR\n",
    output: "flowchart TD\n  accDescr { direction }\n  %% \n  LR\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-percent-line-with-a-no-break-space-kept",
    input: "classDiagram\naccDescr {direction}\n%%\u00a0\nLR\n",
    output: "classDiagram\n  accDescr { direction }\n  %%\u00a0\n  LR\n",
  },
  {
    name: "accessibility blocks: er direction-before-a-value-past-a-spaced-percent-line-kept",
    input: "erDiagram\naccDescr {direction}\n%% \nLR\n",
    output: "erDiagram\n  accDescr { direction }\n  %% \n  LR\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-percent-line-with-a-directive-converted",
    input: "classDiagram\naccDescr {direction}\n%%%%{x}%% \nBTItem\n",
    output: "classDiagram\n  accDescr: direction\n  %%%%{x}%%\n  BTItem\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-percent-and-directive-line-kept",
    input: "classDiagram\naccDescr {direction}\n%%{x}%% %% \nBTItem\n",
    output: "classDiagram\n  accDescr { direction }\n  %%{x}%% %% \n  BTItem\n",
  },
  {
    name: "accessibility blocks: flowchart direction-before-a-value-past-a-semicolon-on-a-kept-line-converted",
    input: "flowchart TD\naccDescr {direction}\n;LR[x;]\n",
    output: "flowchart TD\n  accDescr: direction\n  ;LR[x;]\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-percent-line-after-a-ls-with-a-blank-line-converted",
    input: "classDiagram\naccDescr {direction}\u2028%% \n\nBTItem\n",
    output: "classDiagram\n  accDescr: direction\n  %%\n\n  BTItem\n",
  },
  {
    name: "accessibility blocks: class direction-before-a-percent-and-directive-line-after-a-ps-converted",
    input: "classDiagram\naccDescr {direction}\u2029%%%%{x}%% \n\nBTItem\n",
    output: "classDiagram\n  accDescr: direction\n  %%%%{x}%%\n\n  BTItem\n",
  },
  {
    name: "accessibility blocks: state direction-before-an-id-that-starts-with-a-semicolon-converted",
    input: "stateDiagram-v2\naccDescr {direction}\n;LR\n",
    output: "stateDiagram-v2\n  accDescr: direction\n  ;LR\n",
  },
  {
    name: "accessibility blocks: agentflow direction-before-a-value-past-a-comment-line-converted",
    input: "agentflow-beta TB\naccDescr {direction}\n%% note\nLR\n",
    output: "agentflow-beta TB\n  accDescr: direction\n  %% note\n  LR\n",
  },
  {
    name: "accessibility blocks: state ls-before-direction-after-a-directive-converted",
    input: "stateDiagram-v2\naccDescr {%%{x}%%a\u2028direction}\nLR\n",
    output: "stateDiagram-v2\n  accDescr: %%{x}%%a\u2028direction\n  LR\n",
  },
  {
    name: "accessibility blocks: usecase direction-after-a-line-break-after-the-brace-kept",
    input: "usecase-beta\naccDescr {\ndirection RL}\nactor a\n",
    output: "usecase-beta\n  accDescr {\n    direction RL}\n  actor a\n",
  },
  {
    name: "accessibility blocks: usecase direction-before-a-line-break-and-the-closing-brace-kept",
    input: "usecase-beta\naccDescr {direction RL\n}\nactor a\n",
    output: "usecase-beta\n  accDescr {direction RL\n  }\n  actor a\n",
  },
  {
    name: "accessibility blocks: er direction-directive-at-the-first-column-converted",
    input: "erDiagram\naccDescr {%%{init: {}}%%direction}\nLR",
    output: "erDiagram\naccDescr: %%{init: {}}%% direction\n  LR\n",
  },
  {
    name: "accessibility blocks: er direction-line-at-the-first-column-converted",
    input: "erDiagram\naccDescr {direction TB x direction}\nLR",
    output: "erDiagram\naccDescr: direction TB x direction\n  LR\n",
  },
  {
    name: "accessibility blocks: requirement direction-directive-at-the-first-column-converted",
    input:
      "requirementDiagram\naccDescr {%%{init: {}}%%direction}\nLR - contains -> b\n",
    output:
      "requirementDiagram\naccDescr: %%{init: {}}%% direction\n  LR - contains -> b\n",
  },
  {
    name: "accessibility blocks: requirement direction-line-at-the-first-column-converted",
    input:
      "requirementDiagram\naccDescr {direction TB x direction}\nLR - contains -> b\n",
    output:
      "requirementDiagram\naccDescr: direction TB x direction\n  LR - contains -> b\n",
  },
  {
    name: "accessibility blocks: flowchart direction-directive-at-the-first-column-converted",
    input: "flowchart TD\naccDescr {%%{x}%%direction}\nLR\n",
    output: "flowchart TD\naccDescr: %%{x}%% direction\nLR\n",
  },
  {
    name: "accessibility blocks: swimlane direction-directive-at-the-first-column-converted",
    input: "swimlane-beta TB\naccDescr {%%{x}%%direction}\nLR\n",
    output: "swimlane-beta TB\naccDescr: %%{x}%% direction\nLR\n",
  },
  {
    name: "accessibility blocks: agentflow direction-directive-at-the-first-column-converted",
    input: "agentflow-beta TB\naccDescr {%%{x}%%direction}\nLR\n",
    output: "agentflow-beta TB\naccDescr: %%{x}%% direction\nLR\n",
  },
  {
    name: "accessibility blocks: er direction-directive-after-an-indentation-kept",
    input: "erDiagram\n  accDescr {%%{init: {}}%%direction}\nLR",
    output: "erDiagram\n  accDescr {%%{init: {}}%%direction}\n  LR\n",
  },
  {
    name: "accessibility blocks: state ls-before-direction-before-a-value-converted",
    input: "stateDiagram-v2\naccDescr {a\u2028direction}\nLR",
    output: "stateDiagram-v2\n  accDescr: a\u2028direction\n  LR\n",
  },
  {
    name: "accessibility blocks: er ls-before-a-direction-statement-that-moves-converted",
    input: 'erDiagram\naccDescr {\u2028"direction"} direction LR\nA',
    output: 'erDiagram\n  accDescr: "direction"\n  direction LR\n  A\n',
  },
  {
    name: "accessibility blocks: er ls-before-a-word-and-a-direction-statement-that-moves-converted",
    input: "erDiagram\naccDescr {\u2028direction} direction LR\nA",
    output: "erDiagram\n  accDescr: direction\n  direction LR\n  A\n",
  },
  {
    name: "accessibility blocks: flowchart ls-before-a-word-and-a-direction-statement-that-moves-converted",
    input: "flowchart TD\naccDescr {\u2028direction} direction LR\nA",
    output: "flowchart TD\n  accDescr: direction\n  direction LR\n  A\n",
  },
  {
    name: "accessibility blocks: requirement ls-before-a-word-and-a-direction-statement-that-moves-converted",
    input:
      "requirementDiagram\naccDescr {\u2028direction} direction LR\nrequirement a {\nid: 1\n}",
    output:
      "requirementDiagram\n  accDescr: direction\n  direction LR\n  requirement a {\n    id: 1\n  }\n",
  },
  {
    name: "accessibility blocks: state ls-before-a-word-and-a-direction-statement-converted",
    input: "stateDiagram-v2\naccDescr {\u2028direction} direction LR\nA",
    output: "stateDiagram-v2\n  accDescr: direction\n  direction LR\n  A\n",
  },
  {
    name: "accessibility blocks: requirement ls-before-a-string-on-the-line-after-the-keyword-converted",
    input:
      'requirementDiagram\naccDescr\n{\u2028"direction"} direction LR\nrequirement a {\nid: 1\n}',
    output:
      'requirementDiagram\n  accDescr\n    { "direction" }\n  direction LR\n  requirement a {\n    id: 1\n  }\n',
  },
  {
    name: "accessibility blocks: er ls-between-the-keyword-and-the-brace-before-a-direction-string",
    input: 'erDiagram\naccDescr\u2028{\u2029"direction LR"}\nA',
    output: 'erDiagram\n  accDescr\u2028{ "direction LR" }\n  A\n',
  },
  {
    name: "accessibility blocks: er line-break-between-the-keyword-and-the-brace-before-a-direction-string",
    input: 'erDiagram\naccDescr\n{\u2028"direction LR"}\nA',
    output: 'erDiagram\n  accDescr\n    { "direction LR" }\n  A\n',
  },
  {
    name: "accessibility blocks: er ls-twice-before-a-direction-statement-on-its-line",
    input: "erDiagram\naccDescr {\u2028x\u2028} direction LR;\nA",
    output: "erDiagram\n  accDescr: x\n  direction LR;\n  A\n",
  },
  {
    name: "accessibility blocks: c4 block-cr-close",
    input:
      'C4Context\raccDescr {\r first block line\r   %% block note\r second block line\r      }\rPerson(p,"CR closer")',
    output:
      'C4Context\n  accDescr {\n    first block line\n    %% block note\n    second block line\n  }\n  Person(p, "CR closer")\n',
  },
  {
    name: "accessibility blocks: c4 semicolon-block-with-line-separator",
    input: 'C4Context\naccDescr   {a;\u2028b} %% c\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr {a;\u2028b} %% c\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 semicolon-block-with-paragraph-separator",
    input: 'C4Context\naccDescr   {a;\u2029b} %% c\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr {a;\u2029b} %% c\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 semicolon-block-over-cr-lines",
    input: 'C4Context\raccDescr   {\r a;\r b\r }\rPerson(a,"A")\r',
    output: 'C4Context\n  accDescr {\n    a;\n    b\n  }\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u00a0}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u00a0 ;}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "gitGraph\naccDescr { a style:#x  ;\u00a0}\ncommit\n",
    output: "gitGraph\n  accDescr: a style:#x\n  commit\n",
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-before-ignored-semicolon-dropped",
    input: "gitGraph\naccDescr { a style:#x \u00a0 ;}\ncommit\n",
    output: "gitGraph\n  accDescr: a style:#x\n  commit\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'C4Context\naccDescr { a style:#x  ;\u00a0}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr: a style:#x\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: c4 no-break-space-before-ignored-semicolon-dropped",
    input: 'C4Context\naccDescr { a style:#x \u00a0 ;}\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr: a style:#x\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: cynefin no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "cynefin-beta\naccDescr { a style:#x  ;\u00a0}\n",
    output: "cynefin-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: cynefin no-break-space-before-ignored-semicolon-dropped",
    input: "cynefin-beta\naccDescr { a style:#x \u00a0 ;}\n",
    output: "cynefin-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "usecase-beta\naccDescr { a style:#x  ;\u00a0}\nA\n",
    output: "usecase-beta\n  accDescr: a style:#x\n  A\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-before-ignored-semicolon-dropped",
    input: "usecase-beta\naccDescr { a style:#x \u00a0 ;}\nA\n",
    output: "usecase-beta\n  accDescr: a style:#x\n  A\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-after-ignored-semicolon-blanks-dropped",
    input:
      "architecture-beta\naccDescr { a style:#x  ;\u00a0}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr: a style:#x\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-before-ignored-semicolon-dropped",
    input:
      "architecture-beta\naccDescr { a style:#x \u00a0 ;}\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr: a style:#x\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: info no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "info\naccDescr { a style:#x  ;\u00a0}\n",
    output: "info\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: info no-break-space-before-ignored-semicolon-dropped",
    input: "info\naccDescr { a style:#x \u00a0 ;}\n",
    output: "info\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'packet-beta\naccDescr { a style:#x  ;\u00a0}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr: a style:#x\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: packet no-break-space-before-ignored-semicolon-dropped",
    input: 'packet-beta\naccDescr { a style:#x \u00a0 ;}\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr: a style:#x\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-after-ignored-semicolon-blanks-dropped",
    input: "radar-beta\naccDescr { a style:#x  ;\u00a0}\naxis a\ncurve c{1}\n",
    output: "radar-beta\n  accDescr: a style:#x\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: radar no-break-space-before-ignored-semicolon-dropped",
    input: "radar-beta\naccDescr { a style:#x \u00a0 ;}\naxis a\ncurve c{1}\n",
    output: "radar-beta\n  accDescr: a style:#x\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'treemap-beta\naccDescr { a style:#x  ;\u00a0}\n"A": 1\n',
    output: 'treemap\naccDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treemap no-break-space-before-ignored-semicolon-dropped",
    input: 'treemap-beta\naccDescr { a style:#x \u00a0 ;}\n"A": 1\n',
    output: 'treemap\naccDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-after-ignored-semicolon-blanks-dropped",
    input: 'treeView-beta\naccDescr { a style:#x  ;\u00a0}\n"a"\n',
    output: 'treeView-beta\n  accDescr: a style:#x\n  "a"\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-before-ignored-semicolon-dropped",
    input: 'treeView-beta\naccDescr { a style:#x \u00a0 ;}\n"a"\n',
    output: 'treeView-beta\n  accDescr: a style:#x\n  "a"\n',
  },
  {
    name: "accessibility blocks: pie ideographic-space-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u3000}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie ideographic-space-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u3000 ;}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie vertical-tab-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\u000b}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie vertical-tab-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \u000b ;}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie form-feed-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\f}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie form-feed-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \f ;}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie byte-order-mark-after-ignored-semicolon-blanks-dropped",
    input: 'pie\naccDescr { a style:#x  ;\ufeff}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: flowchart a no-break space after an ignored semicolon at the end of a line",
    input: "flowchart LR\naccDescr {x style:#y ;\u00a0\nz}\n",
    output: "flowchart LR\n  accDescr {\n    x style:#y \u00a0\n    z\n  }\n",
  },
  {
    name: "accessibility blocks: pie byte-order-mark-before-ignored-semicolon-dropped",
    input: 'pie\naccDescr { a style:#x \ufeff ;}\n"A": 1\n',
    output: 'pie\n  accDescr: a style:#x\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: pie no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: 'pie\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"A": 1\n',
    output: 'pie\n  accDescr: a b style:#x %%{x}%%\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: gitgraph no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: "gitGraph\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\ncommit\n",
    output: "gitGraph\n  accDescr: a b style:#x %%{x}%%\n  commit\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-between-ignored-semicolon-and-directive-dropped",
    input:
      'C4Context\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nPerson(a,"A")\n',
    output: 'C4Context\n  accDescr: a b style:#x %%{x}%%\n  Person(a, "A")\n',
  },
  {
    name: "accessibility blocks: cynefin no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: "cynefin-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
    output: "cynefin-beta\n  accDescr: a b style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: "usecase-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nA\n",
    output: "usecase-beta\n  accDescr: a b style:#x %%{x}%%\n  A\n",
  },
  {
    name: "accessibility blocks: architecture no-break-space-between-ignored-semicolon-and-directive-dropped",
    input:
      "architecture-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\nservice a(server)[A]\n",
    output:
      "architecture-beta\n  accDescr: a b style:#x %%{x}%%\n  service a(server)[A]\n",
  },
  {
    name: "accessibility blocks: info no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: "info\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n",
    output: "info\n  accDescr: a b style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: packet no-break-space-between-ignored-semicolon-and-directive-dropped",
    input:
      'packet-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n0-7: "a"\n',
    output: 'packet-beta\n  accDescr: a b style:#x %%{x}%%\n  0-7: "a"\n',
  },
  {
    name: "accessibility blocks: radar no-break-space-between-ignored-semicolon-and-directive-dropped",
    input:
      "radar-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\naxis a\ncurve c{1}\n",
    output:
      "radar-beta\n  accDescr: a b style:#x %%{x}%%\n  axis a\n  curve c {1}\n",
  },
  {
    name: "accessibility blocks: treemap no-break-space-between-ignored-semicolon-and-directive-dropped",
    input:
      'treemap-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"A": 1\n',
    output: 'treemap\naccDescr: a b style:#x %%{x}%%\n  "A": 1\n',
  },
  {
    name: "accessibility blocks: treeview no-break-space-between-ignored-semicolon-and-directive-dropped",
    input: 'treeView-beta\naccDescr { a   b style:#x  ;\u00a0%%{x}%% }\n"a"\n',
    output: 'treeView-beta\n  accDescr: a b style:#x %%{x}%%\n  "a"\n',
  },
  {
    name: "pie one-line block padded at once after a U+2028",
    input: "pie\naccDescr { \u2028  a b} %% c\n",
    output: "pie\n  accDescr { a b } %% c\n",
  },
  {
    name: "class one-line block padded at once after a U+2029",
    input: "classDiagram\naccDescr {\u2029a b} %% c\n",
    output: "classDiagram\n  accDescr { a b } %% c\n",
  },
  {
    name: "accessibility blocks: c4 ls-before-direction-converted-before-a-statement-with-a-direction-line",
    input:
      'C4Context\naccDescr {\u2028direction} Person(a,"x\u2029direction LR")\n',
    output:
      'C4Context\n  accDescr: direction\n  Person(a, "x\u2029direction LR")\n',
  },
  {
    name: "C4 one-line block padded at once after a U+2028",
    input: "C4Context\naccDescr {\u2028a b} %% c\n",
    output: "C4Context\n  accDescr { a b } %% c\n",
  },
  {
    name: "quadrant one-line block padded at once after a U+2028",
    input: "quadrantChart\naccDescr {\u2028a b}; %% c\n",
    output: "quadrantChart\n  accDescr { a b }; %% c\n",
  },
  {
    name: "accessibility blocks: class ignored-semicolon-on-the-brace-line-then-U+2028-dropped",
    input: "classDiagram\naccDescr {a style:#x  ;  \u2028\n}\n",
    output: "classDiagram\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: class ignored-semicolon-after-another-on-the-brace-line-converted",
    input: "classDiagram\naccDescr {a style:#x  ;  ;\n}\n",
    output: "classDiagram\n  accDescr: a style:#x ;;\n",
  },
  {
    name: "accessibility blocks: class ignored-semicolon-after-another-with-the-brace-on-its-own-line",
    input: "classDiagram\naccDescr\n{a style:#x  ;  ;\n}\n",
    output: "classDiagram\n  accDescr: a style:#x ;;\n",
  },
  {
    name: "accessibility blocks: treeview ignored-semicolon-on-the-brace-line-then-U+2028-dropped",
    input: "treeView-beta\naccDescr {a style:#x  ;  \u2028\n}\n",
    output: "treeView-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: treeview ignored-semicolon-after-another-on-the-brace-line-converted",
    input: "treeView-beta\naccDescr {a style:#x  ;  ;\n}\n",
    output: "treeView-beta\n  accDescr: a style:#x ;;\n",
  },
  {
    name: "accessibility blocks: treeview ignored-semicolon-after-another-with-the-brace-on-its-own-line",
    input: "treeView-beta\naccDescr\n{a style:#x  ;  ;\n}\n",
    output: "treeView-beta\n  accDescr: a style:#x ;;\n",
  },
  {
    name: "accessibility blocks: usecase ignored-semicolon-on-the-brace-line-then-U+2028-dropped",
    input: "usecase-beta\naccDescr {a style:#x  ;  \u2028\n}\n",
    output: "usecase-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: class U+2029-after-an-ignored-semicolon-before-the-brace",
    input: "classDiagram\naccDescr {a style:#x  ;  \u2029}\n",
    output: "classDiagram\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: class directive-after-an-ignored-semicolon-with-no-text-on-the-brace-line",
    input: "classDiagram\naccDescr {\na style:#x  ; %%{x}%%}\n",
    output: "classDiagram\n  accDescr: a style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: class directive-after-an-ignored-semicolon-with-text-on-the-brace-line",
    input: "classDiagram\naccDescr {x\na style:#x  ; %%{x}%%}\n",
    output:
      "classDiagram\n  accDescr {\n    x\n    a style:#x\n    %%{x}%%\n  }\n",
  },
  {
    name: "accessibility blocks: pie U+2029-after-an-ignored-semicolon-before-the-brace-dropped",
    input: "pie\naccDescr {a style:#x  ;  \u2029}\n",
    output: "pie\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: pie spaces-after-a-U+2028-before-the-brace-kept",
    input: "pie\naccDescr {\nb\nc\u2028  }\n",
    output: "pie\n  accDescr {\n    b\n    c\n  }\n",
  },
  {
    name: "accessibility blocks: pie no-break-space-between-an-ignored-semicolon-and-a-directive-dropped",
    input: "pie\naccDescr {a style:#x  ;\u00a0%%{x}%%}\n",
    output: "pie\n  accDescr: a style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: treeview no-break-space-between-an-ignored-semicolon-and-a-directive-dropped",
    input: "treeView-beta\naccDescr {a style:#x  ;\u00a0%%{x}%%}\n",
    output: "treeView-beta\n  accDescr: a style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: c4 no-break-space-between-an-ignored-semicolon-and-a-directive-dropped",
    input: "C4Context\naccDescr {a style:#x  ;\u00a0%%{x}%%}\n",
    output: "C4Context\n  accDescr: a style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: usecase no-break-space-between-an-ignored-semicolon-and-a-directive-dropped",
    input: "usecase-beta\naccDescr {a style:#x  ;\u00a0%%{x}%%}\n",
    output: "usecase-beta\n  accDescr: a style:#x %%{x}%%\n",
  },
  {
    name: "accessibility blocks: usecase ignored-semicolon-after-another-before-the-brace-on-the-brace-line-converted",
    input: "usecase-beta\naccDescr {a style:#x  ;  ;  }\n",
    output: "usecase-beta\n  accDescr: a style:#x ;;\n",
  },
  {
    name: "accessibility blocks: usecase U+2029-after-an-ignored-semicolon-before-the-brace",
    input: "usecase-beta\naccDescr {\na style:#x  ;\u2029}\n",
    output: "usecase-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: usecase spaces-after-a-U+2028-before-the-brace-dropped",
    input: "usecase-beta\naccDescr {\na style:#x  ;\u2028  }\n",
    output: "usecase-beta\n  accDescr: a style:#x\n",
  },
  {
    name: "accessibility blocks: er run-before-a-directive-in-a-subgraph",
    input: "erDiagram\nsubgraph S\naccDescr {\nb  %%{x}%%\na\n}\nend\n",
    output:
      "erDiagram\n  subgraph S\n    accDescr {\n      b %%{x}%%\n      a\n    }\n  end\n",
  },
  {
    name: "accessibility blocks: agentflow run-before-a-directive-in-a-flow",
    input: "agentflow-beta TB\nflow S\naccDescr {\nb  %%{x}%%\na\n}\nend\n",
    output:
      "agentflow-beta TB\n  flow S\n    accDescr {\n      b %%{x}%%\n      a\n    }\n  end\n",
  },
  {
    name: "accessibility blocks: flowchart form-feed-in-a-member-that-would-become-a-name-kept",
    input:
      'flowchart LR\nsubgraph "a\n      b"[T]\nx\nend\nsubgraph S\naccDescr {\na\f\nb\n}\nend\n',
    output:
      'flowchart LR\n  subgraph "a\n      b"[T]\n    x\n  end\n  subgraph S\n    accDescr {\n      a\f\nb\n    }\n  end\n',
  },
  {
    name: "accessibility blocks: agentflow form-feed-in-a-member-that-would-become-a-name-kept",
    input:
      'agentflow-beta TB\nflow "a\n      b"\n  x\nend\nflow S\n  accDescr {\n  a\f\n  b\n  }\nend\n',
    output:
      'agentflow-beta TB\n  flow "a\n      b"\n    x\n  end\n  flow S\n    accDescr {\n      a\f\n  b\n    }\n  end\n',
  },
  {
    name: "accessibility blocks: flowchart form-feed-in-a-member-that-names-nothing-left-out",
    input: "flowchart LR\nsubgraph S\naccDescr {\na\f\nb\n}\nend\n",
    output:
      "flowchart LR\n  subgraph S\n    accDescr {\n      a\n      b\n    }\n  end\n",
  },
  {
    name: "accessibility blocks: er spaces-before-a-directive-on-a-joined-line-kept",
    input: "erDiagram\naccDescr {\nx\u2028%% c\ny  %%{init: {}}%%\nz\n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    x\u2028%% c\ny  %%{init: {}}%%\n    z\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: er form-feeds-before-a-directive-on-a-joined-line-kept",
    input: "erDiagram\naccDescr {\nx\u2028%% c\ny\f\f%%{init: {}}%%\nz\n}\nA\n",
    output:
      "erDiagram\n  accDescr {\n    x\u2028%% c\ny\f\f%%{init: {}}%%\n    z\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: architecture no-break-spaces-before-a-directive-on-a-joined-line-kept",
    input:
      "architecture-beta\naccDescr {\nx\u2028%% c\ny\u00a0\u00a0%%{init: {}}%%\nz\n}\n",
    output:
      "architecture-beta\n  accDescr {\n    x\u2028%% c\ny\u00a0\u00a0%%{init: {}}%%\n    z\n  }\n",
  },
  {
    name: "accessibility blocks: er form-feed-before-a-directive-one-space",
    input: "erDiagram\naccDescr {\nx\f%%{init: {}}%%\ny\n}\nA\n",
    output: "erDiagram\n  accDescr {\n    x %%{init: {}}%%\n    y\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: architecture other-whitespace-at-line-ends-left-out",
    input:
      "architecture-beta\naccDescr {\na\u3000\nb\u000b\nc\u1680\nd\u2000\ne\u2001\nf\u2002\ng\u2003\nh\u2004\ni\u2005\nj\u2006\nk\u2007\nl\u2008\nm\u2009\nn\u200a\no\u202f\np\u205f\nq\ufeff\nr\n}\n",
    output:
      "architecture-beta\n  accDescr {\n    a\n    b\n    c\n    d\n    e\n    f\n    g\n    h\n    i\n    j\n    k\n    l\n    m\n    n\n    o\n    p\n    q\n    r\n  }\n",
  },
  {
    name: "accessibility blocks: flowchart spaces-at-the-end-of-a-line-with-a-line-separator-left-out",
    input: "flowchart TD\naccDescr {\nx\u2028y  \nz\n}\nA\n",
    output: "flowchart TD\n  accDescr {\n    x\u2028y\n    z\n  }\n  A\n",
  },
  {
    name: "accessibility blocks: pie comment-line-right-after-the-brace-then-one-space",
    input: "pie\naccDescr {\u2028%% c\ny  %%{init: {}}%%\nz\n}\n",
    output: "pie\n  accDescr {\n    %% c\n    y %%{init: {}}%%\n    z\n  }\n",
  },
]

/** Formats the input to the output, again to the same, with the Db kept. */
async function expectFormatted(input: string, output: string): Promise<void> {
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
}

describe("accessibility blocks", () => {
  it.each(cases)("$name", async ({ input, output }) => {
    await expectFormatted(input, output)
  })

  // The whitespace after the `{` is part of the opener, so a `%%` after it
  // starts the text and would start a comment on a line of its own.
  it.each([
    { name: "a no-break space", space: "\u00a0" },
    { name: "an ideographic space", space: "\u3000" },
  ])(
    "keeps the braces around a text that starts with %% after $name",
    async ({ space }) => {
      await expectFormatted(
        `flowchart LR\naccDescr {${space}%% c\nx}\nA\n`,
        "flowchart LR\n  accDescr { %% c\n    x}\n  A\n",
      )
    },
  )
})

/**
 * The eleven diagram types whose `accDescr { }` block that ends with a `;`
 * that the line rule ignores is printed by the shared layout (docs/
 * compatibility.md, A description block on one line), each with the header
 * of its diagram, the indentation of the block as printed, and a body that
 * it accepts.
 */
const semicolonBlockTypes: readonly {
  readonly type: string
  readonly header: string
  readonly blockIndent: string
  readonly body: readonly string[]
}[] = [
  { type: "a pie chart", header: "pie", blockIndent: "  ", body: ['"a": 1'] },
  {
    type: "a gitGraph",
    header: "gitGraph",
    blockIndent: "  ",
    body: ["commit"],
  },
  {
    type: "a C4 diagram",
    header: "C4Context",
    blockIndent: "  ",
    body: ['Person(a, "A")'],
  },
  {
    type: "a cynefin diagram",
    header: "cynefin-beta",
    blockIndent: "  ",
    body: [],
  },
  {
    type: "a use case diagram",
    header: "usecase-beta",
    blockIndent: "  ",
    body: ["actor A"],
  },
  {
    type: "an architecture diagram",
    header: "architecture-beta",
    blockIndent: "  ",
    body: ["service a(server)[A]"],
  },
  { type: "an info diagram", header: "info", blockIndent: "  ", body: [] },
  {
    type: "a packet diagram",
    header: "packet-beta",
    blockIndent: "  ",
    body: ['0-7: "x"'],
  },
  {
    type: "a radar chart",
    header: "radar-beta",
    blockIndent: "  ",
    body: ["axis a, b", "curve c {1, 2}"],
  },
  { type: "a treemap", header: "treemap", blockIndent: "", body: ['"a": 1'] },
  {
    type: "a treeView diagram",
    header: "treeView-beta",
    blockIndent: "  ",
    body: ['"a"'],
  },
]

/**
 * A block whose text ends with a `;` that the line rule ignores, as written and
 * as printed (as written where `printed` is missing), in every one of those
 * types: the `;` is left out where only whitespace, a U+2028 or a U+2029
 * included, and closed directives stand between it and the `}`, and the
 * whitespace characters that are no space or tab are dropped beside the `;` as
 * a space is.
 */
const semicolonBlockCases: readonly {
  readonly name: string
  readonly written: string
  readonly printed?: string
}[] = [
  {
    name: "accessibility blocks: U+2028 between an ignored semicolon and the closing brace",
    written: "accDescr { a   b style:#x  ;\u2028}",
    printed: "accDescr: a b style:#x",
  },
  {
    name: "accessibility blocks: U+2029 between an ignored semicolon and the closing brace",
    written: "accDescr { a   b style:#x  ;\u2029}",
    printed: "accDescr: a b style:#x",
  },
  {
    name: "accessibility blocks: U+2028 between an ignored semicolon and a directive",
    written: "accDescr { a   b style:#x  ;\u2028 %%{x}%% }",
    printed: "accDescr: a b style:#x %%{x}%%",
  },
  {
    name: "accessibility blocks: U+2029 between an ignored semicolon and a directive",
    written: "accDescr { a   b style:#x  ;\u2029 %%{x}%% }",
    printed: "accDescr: a b style:#x %%{x}%%",
  },
  {
    name: "accessibility blocks: U+2028 after a directive after an ignored semicolon",
    written: "accDescr { a   b style:#x  ;  %%{x}%%\u2028}",
    printed: "accDescr: a b style:#x %%{x}%%",
  },
  {
    name: "accessibility blocks: U+2029 after a directive after an ignored semicolon",
    written: "accDescr { a   b style:#x  ;  %%{x}%%\u2029}",
    printed: "accDescr: a b style:#x %%{x}%%",
  },
  {
    name: "accessibility blocks: spaces beside U+2028 after an ignored semicolon",
    written: "accDescr {   a   b style:#x  ;\u2028  }",
    printed: "accDescr: a b style:#x",
  },
  {
    name: "accessibility blocks: spaces beside U+2029 after an ignored semicolon",
    written: "accDescr {   a   b style:#x  ;\u2029  }",
    printed: "accDescr: a b style:#x",
  },
  {
    name: "accessibility blocks: U+3000 between an ignored semicolon and the closing brace",
    written: "accDescr { a style:#x  ;\u3000}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: U+3000 between the text and an ignored semicolon",
    written: "accDescr { a style:#x \u3000 ;}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: a vertical tab between an ignored semicolon and the closing brace",
    written: "accDescr { a style:#x  ;\u000b}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: a vertical tab between the text and an ignored semicolon",
    written: "accDescr { a style:#x \u000b ;}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: a form feed between an ignored semicolon and the closing brace",
    written: "accDescr { a style:#x  ;\f}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: a form feed between the text and an ignored semicolon",
    written: "accDescr { a style:#x \f ;}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: U+FEFF between an ignored semicolon and the closing brace",
    written: "accDescr { a style:#x  ;\ufeff}",
    printed: "accDescr: a style:#x",
  },
  {
    name: "accessibility blocks: U+FEFF between the text and an ignored semicolon",
    written: "accDescr { a style:#x \ufeff ;}",
    printed: "accDescr: a style:#x",
  },
]

describe.each(semicolonBlockCases)(
  "$name",
  ({ written, printed = written }) => {
    it.each(semicolonBlockTypes)(
      "in $type",
      async ({ header, blockIndent, body }) => {
        const input = `${[header, written, ...body].join("\n")}\n`
        const output = `${[
          header,
          blockIndent + printed,
          ...body.map((line) => `  ${line}`),
        ].join("\n")}\n`
        await expectFormatted(input, output)
      },
    )
  },
)

/**
 * The diagram types whose rules documents state where a no-break space at the
 * end of a line of a description block stays, and what a run before a `;` that
 * text follows is printed as, each with its header.
 */
const lineEndTypes: readonly (readonly [string, string])[] = [
  ["agentflow", "agentflow-beta TB"],
  ["architecture", "architecture-beta"],
  ["c4", "C4Context"],
  ["class", "classDiagram"],
  ["cynefin", "cynefin-beta"],
  ["er", "erDiagram"],
  ["flowchart", "flowchart LR"],
  ["gantt", "gantt"],
  ["gitgraph", "gitGraph"],
  ["info", "info"],
  ["journey", "journey"],
  ["packet", "packet-beta"],
  ["pie", "pie"],
  ["quadrant", "quadrantChart"],
  ["radar", "radar-beta"],
  ["railroad", "railroad-beta"],
  ["requirement", "requirementDiagram"],
  ["sequence", "sequenceDiagram"],
  ["state", "stateDiagram-v2"],
  ["swimlane", "swimlane-beta TB"],
  ["timeline", "timeline"],
  ["treemap", "treemap"],
  ["treeview", "treeView-beta"],
  ["usecase", "usecase-beta"],
  ["wardley", "wardley-beta"],
  ["xychart", "xychart-beta"],
]

/**
 * The diagram types where a comment line after the only line of text, on the
 * line of the `{`, does not keep a no-break space at the end of that line.
 */
const openingLineSpaceTypes: ReadonlySet<string> = new Set([
  "class",
  "er",
  "flowchart",
  "gantt",
  "journey",
  "quadrant",
  "requirement",
  "sequence",
  "state",
  "swimlane",
  "timeline",
  "xychart",
])

/**
 * The diagram types that leave out every whitespace character but U+2028 and
 * U+2029 at the end of a line of a description block.
 */
const everySpaceDroppedTypes: ReadonlySet<string> = new Set([
  "architecture",
  "cynefin",
  "info",
  "packet",
  "radar",
  "railroad",
  "treemap",
  "treeview",
  "wardley",
])

const keptSpaceTypes = lineEndTypes.filter(
  ([diagram]) => !everySpaceDroppedTypes.has(diagram),
)
const droppedSpaceTypes = lineEndTypes.filter(([diagram]) =>
  everySpaceDroppedTypes.has(diagram),
)

/** The indentation of a statement of the body: a treemap has none. */
function statementIndent(diagram: string): string {
  return diagram === "treemap" ? "" : "  "
}

describe("whitespace at the end of a line and before an ignored semicolon", () => {
  it.each(keptSpaceTypes)(
    "accessibility blocks: %s no-break space before a comment line stays",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {\nx\u00a0\n%% c\n}\n`,
        `${header}\n${indent}accDescr {\n${indent}  x\u00a0\n${indent}  %% c\n${indent}}\n`,
      )
    },
  )
  it.each(keptSpaceTypes)(
    "accessibility blocks: %s no-break space before a directive line after text stays",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {\nb\nx\u00a0\n%%{init: {}}%%\n}\n`,
        `${header}\n${indent}accDescr {\n${indent}  b\n${indent}  x\u00a0\n${indent}  %%{init: {}}%%\n${indent}}\n`,
      )
    },
  )
  it.each(droppedSpaceTypes)(
    "accessibility blocks: %s no-break space before a comment line is left out",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {\nx\u00a0\n%% c\n}\n`,
        `${header}\n${indent}accDescr {\n${indent}  x\n${indent}  %% c\n${indent}}\n`,
      )
    },
  )
  it.each(droppedSpaceTypes)(
    "accessibility blocks: %s no-break space before a directive line after text is left out",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {\nb\nx\u00a0\n%%{init: {}}%%\n}\n`,
        `${header}\n${indent}accDescr {\n${indent}  b\n${indent}  x\n${indent}  %%{init: {}}%%\n${indent}}\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s no-break space in a block printed with the colon is left out",
    async (diagram, header) => {
      await expectFormatted(
        `${header}\naccDescr {\nx\u00a0\n}\n`,
        `${header}\n${statementIndent(diagram)}accDescr: x\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s no-break space on the line of the brace before a comment line",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      const space =
        openingLineSpaceTypes.has(diagram) ||
        everySpaceDroppedTypes.has(diagram)
          ? ""
          : "\u00a0"
      // Only an agentflow diagram reads the comment line as text of the block.
      const opening =
        diagram === "agentflow" ? `{\n${indent}  x${space}` : `{x${space}`
      await expectFormatted(
        `${header}\naccDescr {x\u00a0\n%% c\n}\n`,
        `${header}\n${indent}accDescr ${opening}\n${indent}  %% c\n${indent}}\n`,
      )
    },
  )
  // An agentflow diagram of this size keeps its comment lines, and a flowchart
  // and a swimlane diagram keep the whole block: the named cases hold those.
  const joinedLineTypes = lineEndTypes.filter(
    ([diagram]) => !["agentflow", "flowchart", "swimlane"].includes(diagram),
  )
  it.each(joinedLineTypes)(
    "accessibility blocks: %s line joined by a comment line keeps its spaces",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {\n A\u2028%% c\n   B  \n C\u2029%% d\n   D  \n E\n}\n`,
        `${header}\n${indent}accDescr {\n${indent}  A\u2028%% c\n   B  \n${indent}  C\u2029%% d\n   D  \n${indent}  E\n${indent}}\n`,
      )
    },
  )
  it.each(joinedLineTypes)(
    "accessibility blocks: %s line joined by a comment line before the brace",
    async (diagram, header) => {
      const indent = statementIndent(diagram)

      /** The printed block whose comment line follows `separator`. */
      function block(separator: string): string {
        return `${indent}accDescr {\n${indent}  A${separator}%% c\n   B\n${indent}}`
      }

      await expectFormatted(
        `${header}\naccDescr {\n A\u2028%% c\n   B  \n}\naccDescr {\n A\u2029%% c\n   B  \n}\n`,
        `${header}\n${block("\u2028")}\n${block("\u2029")}\n`,
      )
    },
  )
  const braceJoinedTypes: readonly (readonly [string, string])[] = [
    ...joinedLineTypes.filter(([diagram]) =>
      openingLineSpaceTypes.has(diagram),
    ),
    ["c4", "C4Context"],
  ]
  it.each(braceJoinedTypes)(
    "accessibility blocks: %s line joined to that of the brace by a comment line",
    async (diagram, header) => {
      const indent = statementIndent(diagram)

      /** The block whose comment line follows `separator`. */
      function block(separator: string, spaces: string): string {
        return `{${separator}%% c\ny${spaces}\n}`
      }

      await expectFormatted(
        `${header}\naccDescr ${block("\u2028", "  ")}\naccDescr ${block("\u2029", "  ")}\n`,
        `${header}\n${indent}accDescr ${block("\u2028", "")}\n${indent}accDescr ${block("\u2029", "")}\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s ignored semicolon inside the text of one line",
    async (diagram, header) => {
      await expectFormatted(
        `${header}\naccDescr {style:#x;y}\n`,
        `${header}\n${statementIndent(diagram)}accDescr: style:#x;y\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s runs before an ignored semicolon that text follows",
    async (diagram, header) => {
      await expectFormatted(
        `${header}\naccDescr {a   b style:#x  ; c}\n`,
        `${header}\n${statementIndent(diagram)}accDescr: a b style:#x ; c\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s runs before an ignored semicolon in a text of two lines",
    async (diagram, header) => {
      const indent = statementIndent(diagram)
      await expectFormatted(
        `${header}\naccDescr {a   b style:#x  ; c\nd}\n`,
        `${header}\n${indent}accDescr {\n${indent}  a   b style:#x  ; c\n${indent}  d\n${indent}}\n`,
      )
    },
  )
  it.each(lineEndTypes)(
    "accessibility blocks: %s runs before an ignored semicolon that only a directive follows",
    async (diagram, header) => {
      // The `;` ends the line of the text, so it is left out, and the text of
      // one line goes to the form with the colon.
      await expectFormatted(
        `${header}\naccDescr {a   b style:#x  ; %%{init: {}}%%\n}\n`,
        `${header}\n${statementIndent(diagram)}accDescr: a b style:#x %%{init: {}}%%\n`,
      )
    },
  )
})
