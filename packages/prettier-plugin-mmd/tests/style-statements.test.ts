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
 * formatting collapses: the `classDef` of a block diagram reaches the label of
 * a shape that has its class (`findStyledLabels` in `text-runs.ts`).
 */
const reachesText = new Set(["BlockClassDefStatement"])

/**
 * The statements of the tree that give styles to CSS and reach no text that
 * formatting collapses, and why. Each was drawn with `white\-space` and with
 * `white#45;space` in its styles, wherever mermaid.js accepts them, and with
 * each text of its diagram type that is drawn and that formatting collapses
 * (`textsOfStyledDiagrams`) written with a run of spaces and with one space, in
 * every version of the diagram type that counts (10.9.8, 11.7.0, 11.17.2,
 * 12.0.0, and 12.3.0, with dagre and with ELK for 12.x, and with the ELK
 * renderer for a flowchart of 10.9.8; a treemap and an ER diagram only in the
 * versions that read them): the drawing is the same. With the word written
 * plainly, each also changed the drawing of the runs between the words of a
 * text of the same kind and never those at an end of a title or a name, so that
 * the statement was live. The accessibility texts are not among them: the
 * browser computes the accessible description from them whatever style or
 * setting the diagram has.
 */
const drawnTheSame = new Set([
  "FlowchartClassDefStatement",
  "FlowchartDefaultLinkStyleStatement",
  "FlowchartLinkStyleStatement",
  "FlowchartStyleStatement",
  "AgentflowClassDefStatement",
  "AgentflowStyleStatement",
  "AgentflowLinkStyleStatement",
  "AgentflowDefaultLinkStyleStatement",
  "ClassClassDefStatement",
  "ClassStyleStatement",
  "BlockStyleStatement",
  "StateClassDefStatement",
  "StateStyleStatement",
  // An ER diagram and a requirement diagram reject a `\` in their styles, and
  // an entity in them is drawn the same.
  "ErStyleStatement",
  "ErClassDefStatement",
  "RequirementClassDefStatement",
  "RequirementStyleStatement",
  // A treemap accepts a `\` and an entity, and draws both the same.
  "TreemapClassDefStatement",
])

/**
 * The statements whose styles cannot hold the word: mermaid.js rejects the
 * word spelled with a `\` or with an entity in their styles, so that no
 * spelling stands there (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
const cannotHoldSpelling = new Set([
  "QuadrantClassDefStatement",
  "UsecaseClassDefStatement",
  "UsecaseStyleStatement",
  "VennStyleStatement",
])

/**
 * The node types of the texts that formatting collapses (`textSlots`,
 * `endTextSlots`, `keptTextSlots`, and `blankTextSlots`) in the diagram types
 * of `drawnTheSame`, by the prefix of the node types of the diagram type, and
 * how the styles were checked against each. The titles of the subgraphs of a
 * flowchart and of the flows of an agentflow diagram, which
 * `collectSubgraphTexts` takes from the tree, are drawn texts too.
 */
const textsOfStyledDiagrams: Readonly<Record<string, readonly string[]>> = {
  Flowchart: [],
  Agentflow: [],
  Class: ["ClassAttribute", "ClassMethod"],
  State: [],
  Er: ["ErAttribute"],
  Treemap: ["TreemapLeaf", "TreemapSection"],
  // The class lists are the value of a `class` attribute, whose whitespace the
  // drawing ignores, and the values of the fields stay as written (see
  // `keptTextSlots`), so no style changes what formatting collapses there.
  Requirement: [
    "RequirementClassShorthandStatement",
    "RequirementElementField",
    "RequirementRequirementStatement",
    "RequirementValueField",
  ],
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
    const places = [reachesText, drawnTheSame, cannotHoldSpelling]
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
      ...cannotHoldSpelling,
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
