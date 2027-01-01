/**
 * Ties the statements whose styles can make mermaid.js draw a text with its
 * runs to the parser's node types, and the texts that formatting collapses to
 * the diagram types whose styles were drawn with them, so that a `style`,
 * `classDef`, or `linkStyle` statement, or a collapsed text, added to the tree
 * of a diagram type is placed on purpose (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). It also formats the one
 * spelling of the property that a fixture file cannot hold, since it has a
 * no-break space: no fixture file holds that character literally.
 */
import { visitorKeys } from "@mmd-toolkit/parser"
import * as prettier from "prettier"
import { describe, expect, it } from "vitest"
import plugin from "../src/index.ts"
import {
  blankTextSlots,
  endTextSlots,
  keptTextSlots,
  textSlots,
} from "../src/printers/text-slots.ts"

/**
 * The statements of the tree that give styles to CSS and reach a text that
 * formatting collapses, when a style of theirs names `white-space`
 * (`findStyledTexts` in `styled-texts.ts`): the label of a shape of a block
 * diagram, the title of a flow of an agentflow diagram, the type of an attribute
 * of an entity of an ER diagram, the name of a section and of a leaf of a
 * treemap, and the ends of the second description of a state, by any
 * `classDef` or `style` of a state diagram. A `classDef` of a block, class, or
 * state diagram or of a treemap also reaches, through a rule other than that of
 * its class, the texts that its class does not name, as the label of a
 * namespace.
 */
const reachesText = new Set([
  "BlockClassDefStatement",
  "BlockStyleStatement",
  "AgentflowClassDefStatement",
  "AgentflowStyleStatement",
  "ErClassDefStatement",
  "ErStyleStatement",
  "TreemapClassDefStatement",
  "ClassClassDefStatement",
  "StateClassDefStatement",
  "StateStyleStatement",
])

/**
 * The statements of the tree that give styles to CSS and reach no text that
 * formatting collapses, and why. Each was drawn with the word written plainly
 * and with `white\-space` and `white#45;space` in its styles, wherever
 * mermaid.js accepts them, and with each text of its diagram type that is drawn
 * and that formatting collapses (`textsOfStyledDiagrams`) written with a run of
 * spaces and with one space, in every version of the diagram type that counts
 * (10.9.8, 11.7.0, 11.17.2, 12.0.0, and 12.3.0, with dagre and with ELK for
 * 12.x, and with the ELK renderer for a flowchart of 10.9.8; a treemap also in
 * 11.8.1, a Venn diagram also in 11.13.0, and each type only in the versions
 * that have it): the drawing is the same. The same statements changed the drawing of the runs between the
 * words of a text of the same kind with the word written plainly, which
 * formatting never changes, so that each statement was live. The accessibility
 * texts are not among them: the browser computes the accessible description
 * from them whatever style or setting the diagram has.
 */
const drawnTheSame = new Set([
  "FlowchartClassDefStatement",
  "FlowchartDefaultLinkStyleStatement",
  "FlowchartLinkStyleStatement",
  "FlowchartStyleStatement",
  "AgentflowLinkStyleStatement",
  "AgentflowDefaultLinkStyleStatement",
  "ClassStyleStatement",
  "RequirementClassDefStatement",
  "RequirementStyleStatement",
  "VennStyleStatement",
])

/**
 * The statements whose styles cannot name `white-space`: the styles of a
 * quadrant chart are `radius`, `color`, `stroke-color`, and `stroke-width`, and
 * mermaid.js rejects every other, with every spelling of the word
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
const rejectsTheWord = new Set(["QuadrantClassDefStatement"])

/**
 * The statements of a diagram type whose every text keeps its runs, so that no
 * style reaches a text that formatting collapses: a use case diagram.
 */
const keepsEveryText = new Set([
  "UsecaseClassDefStatement",
  "UsecaseStyleStatement",
])

/**
 * The node types of the texts that formatting collapses (`textSlots`,
 * `endTextSlots`, `keptTextSlots`, and `blankTextSlots`) in the diagram types
 * that have styles, by the prefix of the node types of the diagram type, and
 * how the styles were checked against each. The titles of the subgraphs of a
 * flowchart and of the flows of an agentflow diagram, which
 * `collectSubgraphTexts` takes from the tree, are drawn texts too.
 */
const textsOfStyledDiagrams: Readonly<Record<string, readonly string[]>> = {
  Flowchart: [],
  Agentflow: [],
  Block: ["BlockArrowShape", "BlockClassStatement", "BlockShape"],
  Class: ["ClassAttribute", "ClassMethod", "ClassNamespaceStatement"],
  // The class names of a `class` statement are not drawn: mermaid.js writes
  // them into the `class` attribute of a state.
  State: ["StateClassStatement"],
  Er: ["ErAttribute"],
  Treemap: ["TreemapLeaf", "TreemapSection"],
  // `style item white-space:pre` was drawn on the label of a text too: mermaid.js
  // gives the element no `white-space`.
  Venn: ["VennSubsetStatement", "VennTextStatement", "VennTitleStatement"],
  // The values of the fields stay as written (see `keptTextSlots`), so no style
  // changes what formatting collapses there.
  Requirement: ["RequirementElementField", "RequirementValueField"],
}

/** Whether the node type is a statement that gives styles to CSS. */
function isStyleStatement(type: string): boolean {
  return type.endsWith("StyleStatement") || type.endsWith("ClassDefStatement")
}

describe("style statements", () => {
  const fieldsOf: ReadonlyMap<string, readonly string[]> = new Map(
    Object.entries(visitorKeys),
  )
  const types = [...fieldsOf.keys()].filter(isStyleStatement)

  it("finds the statements of the tree", () => {
    expect(types.length).toBeGreaterThan(20)
  })

  it("places each statement as reaching a text or not, in one place", () => {
    const places = [reachesText, drawnTheSame, rejectsTheWord, keepsEveryText]
    expect(
      types.filter(
        (type) => places.filter((place) => place.has(type)).length !== 1,
      ),
    ).toEqual([])
  })

  it("lists node types of the tree only", () => {
    const unknown = [
      ...reachesText,
      ...drawnTheSame,
      ...rejectsTheWord,
      ...keepsEveryText,
    ].filter((type) => !types.includes(type))
    expect(unknown).toEqual([])
  })

  it("places every collapsed text of the diagram types that have styles", () => {
    const collapsed = [
      ...new Set(
        [textSlots, endTextSlots, keptTextSlots, blankTextSlots].flatMap(
          (slots) => Object.keys(slots),
        ),
      ),
    ]
    const unplaced = Object.entries(textsOfStyledDiagrams).flatMap(
      ([prefix, drawn]) =>
        collapsed
          .filter((type) => type.startsWith(prefix) && !drawn.includes(type))
          .concat(drawn.filter((type) => !collapsed.includes(type))),
    )
    expect(unplaced).toEqual([])
  })
})

/**
 * Formats a text of a diagram.
 */
function format(text: string): Promise<string> {
  return prettier.format(text, { filepath: "diagram.mmd", plugins: [plugin] })
}

/**
 * A no-break space is no whitespace of CSS, so the escape `\77` ends before
 * it and writes `w`: the property is `w` and a no-break space before
 * `hite-space`, which is not `white-space`, and the runs of the label are
 * collapsed (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same).
 */
const escapesBeforeNoBreakSpace: readonly (readonly [
  string,
  string,
  string,
])[] = [
  [
    "a no-break space after the code of an escape in the property of a block classDef",
    'block-beta\nA["  left  right  "]\nclassDef k \\77\u00a0hite-space:pre\nclass A k\n',
    'block-beta\n  A[" left right "]\n  classDef k \\77\u00a0hite-space: pre\n  class A k\n',
  ],
]

describe("the spelling of a property with a no-break space", () => {
  it.each(escapesBeforeNoBreakSpace)("%s", async (_title, input, output) => {
    const formatted = await format(input)
    expect(formatted).toBe(output)
    expect(await format(formatted)).toBe(output)
  })
})

/**
 * The statements that read the name of a property of a style as JavaScript
 * trims a text, which takes a no-break space off as it takes a space: with one
 * between `white-space` and the colon, each reaches its text as the plain word
 * does. No fixture file holds the character literally.
 */
const noBreakSpaceBeforeColon: readonly (readonly [string, string, string])[] =
  [
    [
      "a no-break space before the colon of a block classDef",
      'block-beta\nA["  left  right  "]\nclassDef k white-space\u00a0:pre\nclass A k\n',
      'block-beta\n  A["  left  right  "]\n  classDef k white-space\u00a0: pre\n  class A k\n',
    ],
    [
      "a no-break space before the colon of a block style",
      'block-beta\nA["  left  right  "]\nstyle A white-space\u00a0:pre\n',
      'block-beta\n  A["  left  right  "]\n  style A white-space\u00a0: pre\n',
    ],
    [
      "a no-break space before the colon of an agentflow classDef",
      'agentflow-beta TB\nflow F["  left  right  "]\nA\nend\nclassDef k white-space\u00a0:pre\nclass F k\n',
      'agentflow-beta TB\n  flow F[" left  right "]\n    A\n  end\n  classDef k white-space\u00a0: pre\n  class F k\n',
    ],
    [
      "a no-break space before the colon of an agentflow style",
      'agentflow-beta TB\nflow F["  left  right  "]\nA\nend\nstyle F white-space\u00a0:pre\n',
      'agentflow-beta TB\n  flow F[" left  right "]\n    A\n  end\n  style F white-space\u00a0: pre\n',
    ],
    [
      "a no-break space before the colon of an ER classDef",
      "erDiagram\nA:::k {\n`my  type` name\n}\nclassDef k white-space\u00a0:pre\n",
      "erDiagram\n  A:::k {\n    `my  type` name\n  }\n  classDef k white-space\u00a0: pre\n",
    ],
    [
      "a no-break space before the colon of an ER style",
      "erDiagram\nA {\n`my  type` name\n}\nstyle A white-space\u00a0:pre\n",
      "erDiagram\n  A {\n    `my  type` name\n  }\n  style A white-space\u00a0: pre\n",
    ],
    [
      "a no-break space before the colon of a treemap classDef",
      'treemap\nclassDef styled white-space\u00a0:pre\n"S"\n    "x  y": 5:::styled\n',
      'treemap\n  classDef styled white-space\u00a0: pre\n  "S"\n    "x  y": 5:::styled\n',
    ],
  ]

describe("a no-break space between the name of a property and its colon", () => {
  it.each(noBreakSpaceBeforeColon)("%s", async (_title, input, output) => {
    const formatted = await format(input)
    expect(formatted).toBe(output)
    expect(await format(formatted)).toBe(output)
  })
})

/**
 * The `classDef` of a class that mermaid.js gives to the element of a text is a
 * rule of the style sheet, which CSS reads, and a no-break space is a character
 * of a name for CSS, so the word after one names no property there. A block
 * diagram and a treemap take the whitespace that JavaScript's `trim` takes off,
 * a no-break space too, from the ends of the text that holds the styles first:
 * each style of a block diagram stands alone, and a treemap holds them as one
 * text, so only its first and its last style lose it. An agentflow diagram takes
 * none off. The figure was drawn with and without the runs of the text in every
 * version that counts (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same). No fixture file holds the character literally.
 */
const noBreakSpaceBeforeWordInRule: readonly (readonly [
  string,
  string,
  string,
])[] = [
  [
    "a no-break space before the word in a block classDef of a class of mermaid.js",
    'block-beta\nA["  left  right  "]\nclassDef node \u00a0white-space:pre\n',
    'block-beta\n  A["  left  right  "]\n  classDef node white-space: pre\n',
  ],
  [
    "a no-break space before the word in the second style of a block classDef of a class of mermaid.js",
    'block-beta\nA["  left  right  "]\nclassDef node fill:red,\u00a0white-space:pre\n',
    'block-beta\n  A["  left  right  "]\n  classDef node fill: red, \u00a0white-space: pre\n',
  ],
  [
    "a no-break space before the word spelled with an escape in a block classDef of a class of mermaid.js",
    'block-beta\nA["  left  right  "]\nclassDef node \u00a0white\\-space:pre\n',
    'block-beta\n  A["  left  right  "]\n  classDef node white\\-space: pre\n',
  ],
  [
    "a no-break space before the word in an agentflow classDef of a class of mermaid.js",
    'agentflow-beta TB\nflow F["  left  right  "]\nA\nend\nclassDef cluster \u00a0white-space:pre\n',
    'agentflow-beta TB\n  flow F[" left right "]\n    A\n  end\n  classDef cluster \u00a0white-space: pre\n',
  ],
  [
    "a no-break space before the word in the second style of an agentflow classDef of a class of mermaid.js",
    'agentflow-beta TB\nflow F["  left  right  "]\nA\nend\nclassDef cluster fill:red,\u00a0white-space:pre\n',
    'agentflow-beta TB\n  flow F[" left right "]\n    A\n  end\n  classDef cluster fill: red, \u00a0white-space: pre\n',
  ],
  [
    "a no-break space before the word spelled with an escape in an agentflow classDef of a class of mermaid.js",
    'agentflow-beta TB\nflow F["  left  right  "]\nA\nend\nclassDef cluster \u00a0white\\-space:pre\n',
    'agentflow-beta TB\n  flow F[" left right "]\n    A\n  end\n  classDef cluster \u00a0white\\-space: pre\n',
  ],
  [
    "a no-break space before the word in a treemap classDef of a class of mermaid.js",
    'treemap\nclassDef treemapNode \u00a0white-space:pre\n"S  t"\n    "x  y": 5\n',
    'treemap\n  classDef treemapNode white-space: pre\n  "S t"\n    "x  y": 5\n',
  ],
  [
    "a no-break space before the word in the second style of a treemap classDef of a class of mermaid.js",
    'treemap\nclassDef treemapNode fill:red,\u00a0white-space:pre\n"S  t"\n    "x  y": 5\n',
    'treemap\n  classDef treemapNode fill: red, \u00a0white-space: pre\n  "S t"\n    "x y": 5\n',
  ],
  [
    "a no-break space before the word spelled with an escape in a treemap classDef of a class of mermaid.js",
    'treemap\nclassDef treemapNode \u00a0white\\-space:pre\n"S  t"\n    "x  y": 5\n',
    'treemap\n  classDef treemapNode white\\-space: pre\n  "S t"\n    "x  y": 5\n',
  ],
]

describe("a no-break space before the word in the rule of a classDef", () => {
  it.each(noBreakSpaceBeforeWordInRule)("%s", async (_title, input, output) => {
    const formatted = await format(input)
    expect(formatted).toBe(output)
    expect(await format(formatted)).toBe(output)
  })
})

/**
 * A style that leaves a comment open takes what follows it up to the end of its
 * statement and no further, and a line terminator ends the statement, whatever
 * its characters are: the property before the comment stays in the rule, the
 * one after it is in the comment, and the `class` statement on the next line is
 * read as written (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same). No fixture file holds a CR literally.
 */
const lineEndsAfterOpenComment: readonly (readonly [string, string, string])[] =
  [
    [
      "a block classDef that leaves a comment open before the property, on lines that end with CR LF",
      'block-beta\r\nA["  left  right  "]\r\nclassDef k fill:/*x,WHITE-SPACE:pre\r\nclass A k\r\n',
      'block-beta\n  A[" left right "]\n  classDef k fill: /*x,WHITE-SPACE:pre\n  class A k\n',
    ],
    [
      "a block classDef that leaves a comment open before the property, on lines that end with CR",
      'block-beta\rA["  left  right  "]\rclassDef k fill:/*x,WHITE-SPACE:pre\rclass A k\r',
      'block-beta\n  A[" left right "]\n  classDef k fill: /*x,WHITE-SPACE:pre\n  class A k\n',
    ],
    [
      "a block classDef that leaves a comment open after the property, on lines that end with CR LF",
      'block-beta\r\nA["  left  right  "]\r\nclassDef k WHITE-SPACE:pre,fill:/*x\r\nclass A k\r\n',
      'block-beta\n  A["  left  right  "]\n  classDef k WHITE-SPACE: pre, fill: /*x\n  class A k\n',
    ],
    [
      "a block classDef that leaves a comment open after the property, on lines that end with CR",
      'block-beta\rA["  left  right  "]\rclassDef k WHITE-SPACE:pre,fill:/*x\rclass A k\r',
      'block-beta\n  A["  left  right  "]\n  classDef k WHITE-SPACE: pre, fill: /*x\n  class A k\n',
    ],
  ]

describe("a style that leaves a comment open, on lines of other line endings", () => {
  it.each(lineEndsAfterOpenComment)("%s", async (_title, input, output) => {
    const formatted = await format(input)
    expect(formatted).toBe(output)
    expect(await format(formatted)).toBe(output)
  })
})
