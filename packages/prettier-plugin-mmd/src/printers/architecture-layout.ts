import type {
  Node,
  ArchitectureBodyItem,
  ArchitectureDiagram,
  ArchitectureIgnoredText,
  Range,
} from "@mmd-toolkit/ast"
import type { AtomLayout, GapRule } from "./atoms.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  protectSemicolonPrefixes,
  trimBracketedText,
} from "./layout.ts"
import type { Source } from "./source.ts"
import { findRespellings } from "./spelling.ts"
import {
  findDirectiveRangeStartingAt,
  findStructuralToken,
  findTokenStartingAt,
  findTokensBetween,
  indexOutsideDirectives,
  isInlineWhitespace,
  isStructural,
  textRead,
} from "./source.ts"
import { findQuotesReadAsSingle } from "./tag-attributes.ts"

/**
 * Whether the label in the brackets of `range` starts, after its padding, with
 * a quote that mermaid.js finds no partner of inside the brackets. Without the
 * padding it would open a label in quotes, which can run on to a later `"]` or
 * `']`, also on another line (docs/architecture.md, Label content).
 */
function opensQuoteThatStaysOpen(source: Source, range: Range): boolean {
  const single = findQuotesReadAsSingle(source)

  /** The character that mermaid.js reads at the offset. */
  function read(offset: number): string {
    return single.has(offset) ? "'" : source.text[offset]
  }

  let offset = range[0] + 1
  for (;;) {
    const directive = findDirectiveRangeStartingAt(source, offset)
    if (directive !== undefined) offset = directive[1]
    else if (isInlineWhitespace(source.text[offset])) offset++
    else break
  }
  const quote = read(offset)
  if (quote !== '"' && quote !== "'") return false

  /**
   * The offset past the directives that start at `from`: a quote in a directive
   * is no partner, as mermaid.js removes the directive before it looks for the
   * label.
   */
  function skipDirectives(from: number): number {
    let at = from
    for (;;) {
      const directive = findDirectiveRangeStartingAt(source, at)
      if (directive === undefined) return at
      at = directive[1]
    }
  }

  for (
    offset = skipDirectives(offset + 1);
    offset < range[1] - 1;
    offset = skipDirectives(offset + 1)
  ) {
    // A backslash escapes the character that follows it once the directives
    // between them are removed.
    if (source.text[offset] === "\\") offset = skipDirectives(offset + 1)
    else if (read(offset) === quote) return false
  }
  return true
}

/** Written leaves retain quotes, digits and hidden source (docs/architecture.md). */
export const architectureValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "StringLiteral",
  "Identifier",
  "ArchitectureLabel",
  "ArchitectureLiteral",
  "ArchitectureIgnoredText",
])

/**
 * The hidden `%%{ }%%` forms beside a port colon touch one another and what
 * stands before them, as nothing stands on either side of that colon. The gap
 * after the last form stays, since mermaid.js rejects a form that touches the
 * unit after it (docs/architecture.md, Port colons).
 */
function closeGapsBeforeHiddenFormsAtPortColons(
  source: Source,
  layout: AtomLayout,
  hidden: readonly ArchitectureIgnoredText[],
): AtomLayout {
  const forms = new Set(
    hidden
      .map((item) => item.range[0])
      .filter((start) => source.text.startsWith("%%{", start)),
  )
  const atColon = new Set<number>()
  // From each colon, the forms that stand beside it on one side.
  for (const [index, atom] of layout.atoms.entries()) {
    if (findTokenStartingAt(source, atom.start)?.value !== ":") continue
    for (const step of [-1, 1]) {
      let at = index + step
      for (; forms.has(layout.atoms[at]?.start); at += step)
        atColon.add(layout.atoms[at].start)
    }
  }
  const rules = new Map(layout.rules)
  const writtenGapsBefore = new Set(layout.writtenGapsBefore)
  const textGapsBefore = new Set(layout.textGapsBefore)
  for (const [index, atom] of layout.atoms.entries()) {
    if (index === 0 || !atColon.has(atom.start)) continue
    // A line break between two of them stays, with what stands beside it.
    const gapStart = layout.atoms[index - 1].end
    if (indexOutsideDirectives(source, "\n", gapStart) < atom.start) continue
    rules.set(atom.start, "none")
    writtenGapsBefore.delete(atom.start)
    textGapsBefore.delete(atom.start)
  }
  return { ...layout, rules, writtenGapsBefore, textGapsBefore }
}

/** The first atom is the authored header keyword, after any retained prefix. */
export function layoutArchitectureHeader(
  source: Source,
  diagram: ArchitectureDiagram,
): AtomLayout {
  const keyword = expectToken(
    findStructuralToken(
      source,
      diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
    ),
    "the architecture header",
  )
  return {
    atoms: [{ start: keyword.range[0], end: keyword.range[1] }],
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * Declarations, ports and arrows use their written components. Hidden/global
 * trivia keep their boundaries; common forms use shared layouts
 * (diagrams/architecture.md, Grammar; docs/architecture.md, Declaration spacing
 * and Arrow lines).
 */
export function layoutArchitectureStatement(
  source: Source,
  statement: ArchitectureBodyItem,
): AtomLayout {
  const [start, end] = statement.range
  const values = collectValueNodes(statement, architectureValueNodeTypes)
  const hidden = values.filter(
    (value): value is ArchitectureIgnoredText =>
      value.type === "ArchitectureIgnoredText",
  )
  let layout: AtomLayout
  let titleRange: Range | null = null
  switch (statement.type) {
    case "ArchitectureIgnoredText":
      layout = {
        atoms: [{ start, end }],
        rules: new Map(),
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    case "ArchitectureAccDescrBlockStatement":
      layout = layoutCommonDescription(
        source,
        statement,
        architectureValueNodeTypes,
      )
      break
    case "ArchitectureTitleStatement":
    case "ArchitectureAccTitleStatement":
    case "ArchitectureAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "ArchitectureTitleStatement",
      )
      break
    case "ArchitectureGroupStatement":
    case "ArchitectureServiceStatement":
    case "ArchitectureJunctionStatement":
    case "ArchitectureAlignmentStatement":
    case "ArchitectureEdgeStatement": {
      const atoms = collectAtoms(source, start, end, values, [])
      const rules = new Map<number, GapRule>(
        atoms
          .slice(1)
          .map((atom) => [
            atom.start,
            statement.type === "ArchitectureEdgeStatement" ? "none" : "space",
          ]),
      )
      if (statement.type === "ArchitectureEdgeStatement") {
        // The two Keyword tokens inside the arrow are its port directions.
        // Marker glyphs remain tokens, including reversed >--< spellings
        // (diagrams/architecture.md, Names, keyword boundaries and directions).
        const directions = findTokensBetween(
          source,
          ...statement.arrow.range,
        ).filter(
          (token) => isStructural(source, token) && token.type === "Keyword",
        )
        const first = expectToken(directions[0], "the start port direction")
        const last = expectToken(directions[1], "the end port direction")
        const bundle = atoms.find(
          (atom) =>
            first.range[1] <= atom.start &&
            atom.end <= last.range[0] &&
            !hidden.some((item) => item.range[0] === atom.start),
        )
        if (bundle === undefined)
          throw new Error("prettier-plugin-mmd: no architecture line")
        rules.set(bundle.start, "space")
        rules.set(last.range[0], "space")
        titleRange = statement.arrow.title?.range ?? null
      } else if (
        statement.type === "ArchitectureGroupStatement" ||
        statement.type === "ArchitectureServiceStatement"
      ) {
        for (const atom of atoms) {
          const token = findTokenStartingAt(source, atom.start)
          if (token?.value === "(" || token?.value === ")")
            rules.set(atom.start, "none")
        }
        if (statement.icon?.type === "Identifier")
          rules.set(statement.icon.range[0], "none")
        if (statement.title !== null) {
          rules.set(
            statement.title.range[0],
            statement.icon?.type === "StringLiteral" ? "space" : "none",
          )
          titleRange = statement.title.range
        }
      }
      layout = { atoms, rules, outdented: new Set(), lineBreaks: "kept" }
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown architecture item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const atoms = protectSemicolonPrefixes(source, start, end, layout.atoms)
  // mermaid.js trims the title of a group or a service and the label of an
  // edge, also in the prefix of a line with a `;`, which the protected atom
  // holds (docs/architecture.md, Label content).
  // A title that is printed without its quotes is respelled whole, without
  // the padding.
  if (
    titleRange !== null &&
    findRespellings(source).get(titleRange[0]) === undefined
  )
    trimBracketedText(source, atoms, titleRange, {
      keepsLeading: opensQuoteThatStaysOpen(source, titleRange),
      isPadding: isInlineWhitespace,
      // mermaid.js rejects brackets that hold nothing but a directive once the
      // padding is gone, so those stay.
      trimsBesideDirectives:
        textRead(source, titleRange[0] + 1, titleRange[1] - 1).trim() !== "",
    })
  const protectedLayout = protectHiddenGaps(
    source,
    { ...layout, atoms },
    hidden,
  )
  return statement.type === "ArchitectureEdgeStatement"
    ? closeGapsBeforeHiddenFormsAtPortColons(source, protectedLayout, hidden)
    : protectedLayout
}
