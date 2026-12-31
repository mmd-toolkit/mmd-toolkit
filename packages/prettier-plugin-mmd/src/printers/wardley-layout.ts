import type {
  ArchitectureBodyItem,
  GitgraphBodyItem,
  Node,
  Token,
  WardleyBodyItem,
  WardleyPipelineBodyItem,
  WardleyDiagram,
  WardleyIgnoredText,
  WardleyPipelineStatement,
} from "@mmd-toolkit/ast"
import type { AtomLayout, GapRule } from "./atoms.ts"
import type { HiddenBlockLayout } from "./flat-hidden-diagram.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import { grammaticalSemicolonsOf } from "./kept-lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  keptAsWritten,
  layoutKeywordHeader,
  protectSemicolonPrefixes,
} from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findStructuralToken,
  findTokenStartingAt,
  findTokensBetween,
  findClosedDirectiveRangeEndingAt,
  isSpaceOrTab,
  isStructural,
  skipRemoved,
} from "./source.ts"

/** Authored names, numbers, strings and hidden forms keep their source spans. */
export const wardleyValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "StringLiteral",
  "NumericLiteral",
  "WardleyIdentifier",
  "WardleyLiteral",
  "WardleyIgnoredText",
])

type WardleyStatement = WardleyBodyItem | WardleyPipelineBodyItem

/** A statement of one of the diagrams whose hidden forms are collected alike. */
export type FlatHiddenStatement =
  WardleyStatement | GitgraphBodyItem | ArchitectureBodyItem

/** The shared header contract starts at the authored keyword after any prefix. */
export function layoutWardleyHeader(
  source: Source,
  diagram: WardleyDiagram,
): AtomLayout {
  return layoutKeywordHeader(
    source,
    expectToken(
      findStructuralToken(
        source,
        diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
      ),
      "the wardley header",
    ),
  )
}

/**
 * AST components decide ordinary spacing; hidden forms and textual semicolons
 * use the shared boundaries (diagrams/wardley.md, Grammar and Keyword and name
 * boundaries; docs/wardley.md, Component spacing, Name boundaries and Semicolons).
 */
export function layoutWardleyStatement(
  source: Source,
  statement: WardleyStatement,
): AtomLayout | HiddenBlockLayout<WardleyStatement> {
  const [start, end] = statement.range
  if (statement.type === "WardleyPipelineStatement")
    return layoutPipeline(source, statement)
  let layout: AtomLayout
  switch (statement.type) {
    case "WardleyIgnoredText":
      return keptAsWritten(start, end)
    case "WardleyTitleStatement":
    case "WardleyAccTitleStatement":
    case "WardleyAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "WardleyTitleStatement",
      )
      break
    case "WardleyAccDescrBlockStatement":
      layout = layoutCommonDescription(source, statement, wardleyValueNodeTypes)
      break
    case "WardleyAnchorStatement":
    case "WardleyComponentStatement":
    case "WardleyPipelineComponent":
    case "WardleyLinkStatement":
    case "WardleyEvolveStatement":
    case "WardleyNoteStatement":
    case "WardleyAnnotationsStatement":
    case "WardleyAnnotationStatement":
    case "WardleyAcceleratorStatement":
    case "WardleyDeacceleratorStatement":
    case "WardleyEvolutionStatement":
    case "WardleySizeStatement":
      layout = layoutComponents(source, statement, start, end)
      break
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown wardley item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const hidden = collectValueNodes(statement, wardleyValueNodeTypes).filter(
    (node): node is WardleyIgnoredText => node.type === "WardleyIgnoredText",
  )
  // The title and the accessibility lines are printed as in the other diagram
  // types (docs/compatibility.md, Lines that hold a `;`).
  const atoms =
    statement.type === "WardleyTitleStatement" ||
    statement.type === "WardleyAccTitleStatement" ||
    statement.type === "WardleyAccDescrStatement"
      ? layout.atoms
      : protectSemicolonPrefixes(
          source,
          start,
          end,
          layout.atoms,
          grammaticalSemicolonsOf(source),
        )
  return protectHiddenGaps(
    source,
    spaceLinkLabel(source, statement, { ...layout, atoms }),
    hidden,
  )
}

/**
 * A link label stands one space after its `;` and loses the spaces and tabs at
 * its ends, as a text after a `:` does. Directives that end it stand after it
 * as after any other line. One whose value, which is without the
 * directives, is spaces and tabs alone stays as written, since a bare `;` is
 * rejected (docs/wardley.md, Semicolon labels).
 */
function spaceLinkLabel(
  source: Source,
  statement: WardleyStatement,
  layout: AtomLayout,
): AtomLayout {
  if (
    statement.type !== "WardleyLinkStatement" ||
    statement.label === null ||
    [...statement.label.value].every(isSpaceOrTab)
  )
    return layout
  const [from, to] = statement.label.range
  let start = from
  while (isSpaceOrTab(source.text[start])) start++
  let end = to
  for (;;) {
    while (isSpaceOrTab(source.text[end - 1])) end--
    const directive = findClosedDirectiveRangeEndingAt(source, end)
    if (directive === undefined) break
    end = directive[0]
  }
  return {
    ...layout,
    rules: new Map(layout.rules).set(start, "space"),
    atoms: layout.atoms.map((atom) => ({
      ...atom,
      start: atom.start === from ? start : atom.start,
      end: atom.end === to ? end : atom.end,
    })),
  }
}

/**
 * Delimiters touch their interiors, comma/slash/arrow components separate,
 * and offset signs attach to magnitudes. Flow internals remain authored
 * atoms (docs/wardley.md, Coordinates, Decorations, Label offsets and Flows).
 */
function layoutComponents(
  source: Source,
  statement: WardleyStatement,
  start: number,
  end: number,
): AtomLayout {
  const values = collectValueNodes(statement, wardleyValueNodeTypes).filter(
    (node) => start <= node.range[0] && node.range[1] <= end,
  )
  const atoms = collectAtoms(
    source,
    start,
    end,
    values,
    [...grammaticalSemicolonsOf(source)]
      .filter((offset) => start <= offset && offset < end)
      .map((offset) => ({ start: offset, end: offset + 1 })),
  )
  const rules = new Map<number, GapRule>()
  // Reuse authored title ends instead of searching all values at each edge.
  const titleEnds = new Set(
    values
      .filter(
        (node) => node.type === "WardleyIdentifier" && node.name === "title",
      )
      .map((node) => node.range[1]),
  )
  for (const [index, atom] of atoms.entries()) {
    const previous = atoms[index - 1]
    if (previous === undefined) continue
    const token = findTokenStartingAt(source, atom.start)
    const before = findTokenStartingAt(source, previous.start)
    const touches =
      token?.value === "," ||
      token?.value === "]" ||
      token?.value === ")" ||
      token?.value === "@" ||
      token?.value === ";" ||
      before?.value === "[" ||
      before?.value === "(" ||
      before?.value === "@" ||
      before?.value === "-" ||
      before?.value === ";"
    rules.set(atom.start, touches ? "none" : "space")
    // The name `A-` and the arrow `->` of `A-->B` touch as written: a version
    // that counts reads `-->` there, and rejects a name with a `-`
    // (docs/wardley.md, Links). mermaid.js takes a directive between them away
    // first, so a directive there does not part them.
    if (
      statement.type === "WardleyLinkStatement" &&
      statement.arrow?.range[0] === atom.start &&
      skipRemoved(source, previous.end) === atom.start &&
      source.text[previous.end - 1] === "-"
    )
      rules.set(atom.start, "none")
    // A bare title followed by whitespace starts metadata instead of a name.
    // Preserve its authored boundary, including before ports, @ and slash
    // (diagrams/wardley.md, Keyword and name boundaries; Name boundaries).
    if (titleEnds.has(previous.end)) rules.delete(atom.start)
    if (
      statement.type === "WardleyLinkStatement" &&
      statement.arrow !== null &&
      statement.arrow.range[0] < atom.start &&
      atom.end <= statement.arrow.range[1]
    )
      rules.delete(atom.start)
  }
  return { atoms, rules, outdented: new Set(), lineBreaks: "kept" }
}

/** The `{` of a pipeline: the first after the name of its parent. */
export function findPipelineOpening(
  source: Source,
  statement: WardleyPipelineStatement,
): Token {
  return expectToken(
    findTokensBetween(
      source,
      statement.parent.range[1],
      statement.range[1],
    ).find((token) => isStructural(source, token) && token.value === "{"),
    "the pipeline opener",
  )
}

/** The items between the braces of a pipeline, as its body is printed. */
export function wardleyPipelineBody(
  statement: WardleyPipelineStatement,
): WardleyPipelineStatement["body"][number][] {
  return [...statement.textAfterOpen, ...statement.body]
}

/**
 * The hidden forms after a statement that keep their lines: its `textAfter`,
 * which an evolution has on its last stage. The statements of a gitGraph and
 * of an architecture diagram have theirs in `textAfter` too.
 */
export function wardleySuffixes(
  statement: FlatHiddenStatement,
): readonly Node[] {
  if (statement.type === "WardleyEvolutionStatement")
    return statement.stages.at(-1)!.textAfter
  return "textAfter" in statement ? statement.textAfter : []
}

/**
 * Pipeline edge layouts use the same body printer as the diagram. Forms after
 * { enter that body's opening edge so consumed LF still needs a visible LF
 * (diagrams/wardley.md, Native padding, hidden forms and EOL; Pipeline).
 */
function layoutPipeline(
  source: Source,
  statement: WardleyPipelineStatement,
): HiddenBlockLayout<WardleyStatement> {
  const after = statement.textAfter.at(0)?.range[0] ?? statement.range[1]
  const tokens = findTokensBetween(
    source,
    statement.parent.range[1],
    after,
  ).filter((token) => isStructural(source, token))
  const open = findPipelineOpening(source, statement)
  const close = expectToken(
    tokens.findLast((token) => token.value === "}"),
    "the pipeline closer",
  )
  const header = layoutComponents(
    source,
    statement,
    statement.range[0],
    open.range[1],
  )
  const hidden = [...statement.textBeforeParent, ...statement.textBeforeBody]
  return {
    header: protectHiddenGaps(
      source,
      {
        ...header,
        atoms: protectSemicolonPrefixes(
          source,
          statement.range[0],
          open.range[1],
          header.atoms,
          grammaticalSemicolonsOf(source),
        ),
      },
      hidden,
    ),
    body: wardleyPipelineBody(statement),
    closing: protectHiddenGaps(
      source,
      {
        ...keptAsWritten(close.range[0], close.range[1]),
        atoms: [
          { start: close.range[0], end: close.range[1] },
          ...statement.textAfter.map((item) => ({
            start: item.range[0],
            end: item.range[1],
          })),
        ],
      },
      statement.textAfter,
    ),
  }
}
