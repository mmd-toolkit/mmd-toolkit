import type {
  Node,
  RadarBodyItem,
  RadarDiagram,
  RadarIgnoredText,
} from "@mmd-toolkit/ast"
import type { AtomLayout, GapRule } from "./atoms.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  findSemicolonLines,
  lineStartOf,
  findLineFeedAfterDirective,
} from "./kept-lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  headerColonRules,
  keptAsWritten,
  protectSemicolonPrefixes,
  spansLinesThatCannotJoin,
} from "./layout.ts"
import type { Source } from "./source.ts"
import { findRespellings } from "./spelling.ts"
import {
  indexOutsideDirectives,
  findStructuralToken,
  findTokenStartingAt,
  findTriviaBetween,
} from "./source.ts"

/** Authored leaves retain labels, number spellings and hidden source. */
export const radarValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "RadarLiteral",
  "RadarIgnoredText",
])

/** Ordinary colon gaps compact as in gitgraph (docs/radar.md, Header). */
export function layoutRadarHeader(
  source: Source,
  diagram: RadarDiagram,
): AtomLayout {
  const keyword = expectToken(
    findStructuralToken(
      source,
      diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
    ),
    "the radar header",
  )
  const colon = findStructuralToken(
    source,
    diagram.textBeforeColon.at(-1)?.range[1] ?? keyword.range[1],
  )
  const end = colon?.value === ":" ? colon.range[1] : keyword.range[1]
  const atoms = collectAtoms(
    source,
    keyword.range[0],
    end,
    diagram.textBeforeColon,
    [],
  )
  const layout = protectHiddenGaps(
    source,
    {
      atoms,
      rules: headerColonRules(colon),
      outdented: new Set(),
      lineBreaks: "kept",
    },
    diagram.textBeforeColon,
  )
  return colon?.value === ":" &&
    findRespellings(source).get(colon.range[0])?.text === ""
    ? joinLeftOutColon(layout, colon.range[0])
    : layout
}

/**
 * A colon that is left out can stand on a later line than the header, after a
 * hidden form. The line break before it goes with it, since its line would
 * otherwise stay as an empty one.
 */
function joinLeftOutColon(layout: AtomLayout, colon: number): AtomLayout {
  const writtenGapsBefore = new Set(layout.writtenGapsBefore)
  const textGapsBefore = new Set(layout.textGapsBefore)
  writtenGapsBefore.delete(colon)
  textGapsBefore.delete(colon)
  return {
    ...layout,
    writtenGapsBefore,
    textGapsBefore,
    joinedBefore: new Set([colon]),
  }
}

/**
 * Written groups remain statements; entries are internal values, not body
 * items (diagrams/radar.md, Grammar; docs/radar.md, Groups and commas,
 * Labels, Curve braces, Named entries and Multi-line statements).
 */
export function layoutRadarStatement(
  source: Source,
  statement: RadarBodyItem,
): AtomLayout {
  const [start, end] = statement.range
  const values = collectValueNodes(statement, radarValueNodeTypes)
  const hidden = values.filter(
    (value): value is RadarIgnoredText => value.type === "RadarIgnoredText",
  )
  let layout: AtomLayout
  switch (statement.type) {
    case "RadarIgnoredText":
      layout = {
        atoms: [{ start, end }],
        rules: new Map(),
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    case "RadarAccDescrBlockStatement":
      layout = layoutCommonDescription(source, statement, radarValueNodeTypes)
      break
    case "RadarTitleStatement":
    case "RadarAccTitleStatement":
    case "RadarAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "RadarTitleStatement",
      )
      break
    case "RadarAxisStatement":
    case "RadarCurveStatement":
    case "RadarOptionsStatement": {
      // A `;` inside a directive is removed with it before mermaid.js reads
      // the lines, so it counts for nothing here.
      const holdsSemicolon = indexOutsideDirectives(source, ";", start) < end
      // A semicolon in another statement on the final line protects that
      // line too. Keep the whole multiline statement so its value cannot
      // introduce a style trigger there (docs/radar.md, Multi-line statements).
      if (
        !holdsSemicolon &&
        findSemicolonLines(source).has(lineStartOf(source, end - 1)) &&
        spansLinesThatCannotJoin(source, start, end)
      ) {
        layout = keptAsWritten(start, end)
        break
      }
      const atoms = collectAtoms(source, start, end, values, [])
      // The braces of the curves with named entries hold one space inside; the
      // braces of the curves with values only are tight (docs/radar.md, Curve
      // braces).
      const namedCurves =
        statement.type === "RadarCurveStatement"
          ? statement.curves.filter(
              (curve) => curve.entries[0]?.type === "RadarNamedEntry",
            )
          : []
      const rules = new Map<number, GapRule>()
      const outdented = new Set<number>()
      const joinedBefore = new Set<number>()
      for (const [index, atom] of atoms.entries()) {
        const previous = atoms[index - 1]
        if (previous === undefined) continue
        const token = findTokenStartingAt(source, atom.start)
        const before = findTokenStartingAt(source, previous.start)
        const holdsNamedEntries =
          (before?.value === "{" || token?.value === "}") &&
          namedCurves.some(
            (curve) =>
              curve.range[0] <= atom.start && atom.start < curve.range[1],
          )
        // The `{` that opens the values of a curve takes one space before it
        // (docs/radar.md, Curve braces).
        const touches =
          (token?.type === "Punctuator" ||
            before?.value === "[" ||
            before?.value === "{") &&
          // A curve named as the header stays against its brace: the name and
          // a space are read as the header.
          (token?.value !== "{" || before?.value === "radar-beta") &&
          !holdsNamedEntries
        rules.set(atom.start, touches ? "none" : "space")
        if (token?.value === "}") outdented.add(atom.start)
        // An entry newline joins, except in a gap with a comment or a
        // directive, whose line breaks stay; the line feed after directives at
        // the end of a line joins also there. Hidden boundaries and textual
        // semicolon segments keep their reading (diagrams/radar.md, Hidden
        // forms and comments; docs/radar.md, Multi-line statements and
        // Semicolons).
        if (
          (findTriviaBetween(source, previous.end, atom.start).length === 0 ||
            findLineFeedAfterDirective(source, previous.end, atom.start) !==
              undefined) &&
          !hidden.some(
            (item) =>
              item.range[0] === atom.start || item.range[1] === previous.end,
          ) &&
          !holdsSemicolon
        ) {
          joinedBefore.add(atom.start)
        }
      }
      layout = {
        atoms,
        rules,
        outdented,
        joinedBefore,
        lineBreaks: "kept",
      }
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown radar item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  return protectHiddenGaps(
    source,
    {
      ...layout,
      atoms: protectSemicolonPrefixes(source, start, end, layout.atoms),
    },
    hidden,
  )
}
