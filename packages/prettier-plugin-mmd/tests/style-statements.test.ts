/**
 * Ties the statements whose styles can make mermaid.js draw a text with its
 * runs (`styleValueSlots`) to the parser's node types, so that a `style`,
 * `classDef`, or `linkStyle` statement added to the tree of a diagram type is
 * placed on purpose (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same).
 */
import { visitorKeys } from "@mmd-toolkit/parser"
import { describe, expect, it } from "vitest"
import {
  entityStyleTypes,
  styleValueSlots,
} from "../src/printers/text-slots.ts"

/**
 * The statements of the tree that give styles to CSS and do not count, and
 * why. Each was drawn with `white\-space` and with `white#45;space` in its
 * styles, wherever mermaid.js accepts them, and with the text that it styles
 * written with a run of spaces and with one space, in every version of its
 * diagram type that counts (10.9.8, 11.7.0, 11.17.2, 12.0.0, and 12.3.0, with
 * dagre and with ELK for 12.x, and with the ELK renderer for a flowchart of
 * 10.9.8; a treemap, a requirement diagram, and the other types only in the
 * versions that read them): the drawing is the same. A `linkStyle` of a
 * flowchart is not here: 11.7.0 draws it differently.
 */
const drawnTheSame = new Set([
  "FlowchartStyleStatement",
  "AgentflowStyleStatement",
  "AgentflowLinkStyleStatement",
  "AgentflowDefaultLinkStyleStatement",
  "BlockStyleStatement",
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

  it("places each statement as counted or not counted, in one place", () => {
    const places = [
      new Set(Object.keys(styleValueSlots)),
      drawnTheSame,
      cannotHoldSpelling,
    ]
    expect(
      types.filter(
        (type) => places.filter((place) => place.has(type)).length !== 1,
      ),
    ).toEqual([])
  })

  it("lists node types of the tree only", () => {
    const unknown = [
      ...Object.keys(styleValueSlots),
      ...drawnTheSame,
      ...cannotHoldSpelling,
    ].filter((type) => !types.includes(type))
    expect(unknown).toEqual([])
  })

  it("reads the entities of counted statements only", () => {
    expect(
      [...entityStyleTypes].filter((type) => !(type in styleValueSlots)),
    ).toEqual([])
  })

  it("reads fields that the statements have", () => {
    const missing = Object.entries(styleValueSlots).flatMap(([type, fields]) =>
      fields
        .filter((field) => !fieldsOf.get(type)?.includes(field))
        .map((field) => `${type}.${field}`),
    )
    expect(missing).toEqual([])
  })
})
