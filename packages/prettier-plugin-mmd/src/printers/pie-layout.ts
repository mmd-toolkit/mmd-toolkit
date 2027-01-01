import type {
  Node,
  PieBodyItem,
  PieDiagram,
  PieIgnoredText,
  Token,
} from "@mmd-toolkit/ast"
import type { AtomLayout, GapRule } from "./atoms.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  keptAsWritten,
  protectSemicolonPrefixes,
} from "./layout.ts"
import {
  findPercentLineReadByOlderVersions,
  findSpacedValueComment,
  isKeptToItsEnd,
  isReadAsAccValueByOlderVersions,
  keepValueLine,
} from "./acc-value-join.ts"
import { layoutCommonLine, layoutCommonDescription } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import type { Source } from "./source.ts"
import { findStructuralToken, isWhitespace, isWordCharacter } from "./source.ts"
import { lineStartOf } from "./kept-lines.ts"

/** Authored leaves; common line edges alone are compacted (docs/pie.md). */
export const pieValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "StringLiteral",
  "NumericLiteral",
  "PieLiteral",
  "PieIgnoredText",
])

/** The actual header token follows any retained preheader forms. */
export function pieKeyword(source: Source, diagram: PieDiagram): Token {
  return expectToken(
    findStructuralToken(
      source,
      diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
    ),
    "the pie header",
  )
}

/**
 * Hidden forms keep their gap and consumed LF before a written flag, apart from
 * the line break after a directive that ends a line, which is joined as in
 * every statement (docs/compatibility.md, Line breaks after a directive).
 */
export function layoutPieHeader(
  source: Source,
  diagram: PieDiagram,
): AtomLayout {
  const keyword = pieKeyword(source, diagram)
  const beforeFlag =
    diagram.textBeforeShowData.at(-1)?.range[1] ?? keyword.range[1]
  const end = diagram.showData
    ? expectToken(findStructuralToken(source, beforeFlag), "showData").range[1]
    : keyword.range[1]
  const atoms = collectAtoms(
    source,
    keyword.range[0],
    end,
    diagram.textBeforeShowData,
    [],
  )
  const rules = new Map<number, GapRule>()
  if (diagram.showData) rules.set(atoms.at(-1)!.start, "space")
  const layout = protectHiddenGaps(
    source,
    {
      atoms,
      rules,
      outdented: new Set(),
      lineBreaks: "kept",
    },
    diagram.textBeforeShowData,
    true,
  )
  const form = diagram.textBeforeShowData.at(-1)
  if (!diagram.showData || form === undefined) return layout
  const flag = atoms.at(-1)!.start
  if (!endsLineAsDirective(source, form, flag)) return layout
  const writtenGapsBefore = new Set(layout.writtenGapsBefore)
  writtenGapsBefore.delete(flag)
  return { ...layout, writtenGapsBefore, joinedBefore: new Set([flag]) }
}

/**
 * Whether `form` is a directive that ends its line, without starting it, and
 * only spaces, tabs, and line breaks stand between it and `next`.
 */
function endsLineAsDirective(
  source: Source,
  form: PieIgnoredText,
  next: number,
): boolean {
  const [start, end] = form.range
  const gap = [...source.text.slice(end, next)]
  return (
    form.kind === "directive" &&
    source.text.slice(lineStartOf(source, start), start).trim() !== "" &&
    gap.includes("\n") &&
    gap.every((character) => " \t\r\n".includes(character))
  )
}

/**
 * Whether the statement written after `showData` stays on the line of the
 * header: a directive before `showData` on that line is one that mermaid.js
 * 10.9.8 reads as a comment, so that it draws no statement of that line
 * (docs/pie.md, Header). It reads a directive as one only where a word follows
 * the `%%{`.
 */
export function keepsPieHeaderLine(
  source: Source,
  diagram: PieDiagram,
): boolean {
  if (!diagram.showData) return false
  const { start } = layoutPieHeader(source, diagram).atoms.at(-1)!
  return diagram.textBeforeShowData.some((form) => {
    let offset = form.range[0] + "%%{".length
    while (isWhitespace(source.text[offset])) offset++
    return (
      source.text.startsWith("%%{", form.range[0]) &&
      !isWordCharacter(source.text[offset]) &&
      lineStartOf(source, form.range[1]) === lineStartOf(source, start)
    )
  })
}

/**
 * Pie line values never read the next physical line, unlike graph/C4 values
 * (diagrams/pie.md, Composite common forms; docs/pie.md, Accessibility lines).
 * Shared colon and description layouts still decide their exterior spacing.
 */
export function layoutPieStatement(
  source: Source,
  statement: PieBodyItem,
): AtomLayout {
  const [start, end] = statement.range
  const isValue = isReadAsAccValueByOlderVersions(source, statement)
  const values = collectValueNodes(statement, pieValueNodeTypes)
  if (isValue && isKeptToItsEnd(source, statement)) {
    return keptAsWritten(
      start,
      findSpacedValueComment(source, statement) ?? end,
    )
  }
  const commentEnd = findPercentLineReadByOlderVersions(source, statement)
  if (commentEnd !== undefined) return keptAsWritten(start, commentEnd)
  const rules = new Map<number, GapRule>()
  let layout: AtomLayout
  switch (statement.type) {
    case "PieIgnoredText":
      layout = {
        atoms: [{ start, end }],
        rules,
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    case "PieAccDescrBlockStatement":
      layout = layoutCommonDescription(source, statement, pieValueNodeTypes)
      break
    case "PieSectionStatement": {
      const colonStart =
        statement.textBeforeColon.at(-1)?.range[1] ?? statement.label.range[1]
      const colon = expectToken(
        findStructuralToken(source, colonStart),
        "the section colon",
      )
      expectValue(colon, ":")
      rules.set(colon.range[0], "none")
      rules.set(statement.value.range[0], "space")
      layout = {
        atoms: collectAtoms(source, start, end, values, []),
        rules,
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    }
    case "PieTitleStatement":
    case "PieAccTitleStatement":
    case "PieAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "PieTitleStatement",
      )
      break
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown pie item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const hidden =
    statement.type === "PieIgnoredText"
      ? []
      : values.filter(
          (value): value is PieIgnoredText => value.type === "PieIgnoredText",
        )
  const printed = protectHiddenGaps(
    source,
    {
      ...layout,
      atoms: protectSemicolonPrefixes(source, start, end, layout.atoms),
    },
    hidden,
    true,
  )
  return isValue ? keepValueLine(source, statement, printed) : printed
}
