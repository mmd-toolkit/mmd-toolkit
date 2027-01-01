import type {
  Node,
  Range,
  UsecaseActor,
  UsecaseClassDefStatement,
  UsecaseEntity,
  UsecaseMetadata,
  UsecaseLiteral,
  UsecaseStatement,
  UsecaseStyleStatement,
  UsecaseSystemBoundaryStatement,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, BlankLineLimit, GapRule } from "./atoms.ts"
import { gapEditsOnLine } from "./atoms.ts"
import { appendItems } from "./collections.ts"
import {
  holdsLineSeparatorBesideItems,
  includesLineSeparator,
  isUnclosedDirective,
} from "./gap.ts"
import {
  editsChangeSemicolons,
  isInsideStyleRuleStretch,
  findDroppedStyleSemicolonEdits,
  lineStartOf,
  semicolonSegmentEnd,
} from "./kept-lines.ts"
import {
  emptyBracesRule,
  collectAtoms,
  collectValueNodes,
  dropPaddings,
  expectToken,
  findLayoutEnd,
  walk,
  protectSemicolonPrefixes,
  printWithEdits,
  replaceInAtoms,
  editsBesides,
} from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import {
  layoutDescriptionBlockEndingInSemicolon,
  rangeBeforeCommentLine,
} from "./common-layout.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findDirectiveRangeEndingAt,
  findDirectiveRangeStartingAt,
  findDirectiveEndingAt,
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenEndingBefore,
  findTriviaAt,
  findTriviaBetween,
  findTokensBetween,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  lineTerminatorLengthAt,
  previousRead,
  skipBlanks,
  skipRemoved,
  textReadBeforeLineRule,
} from "./source.ts"
import {
  addClassListRules,
  addColonEdit,
  addNameListRules,
  addWordGapEdits,
  classStatementRules,
  collectLineEndEdits,
  readStyleList,
  trimmedTextEnd,
  styleUnitsCanCompact,
  leadingBlankEdits,
  accessibilityRules,
} from "./statement-rules.ts"
import { findTags, readAttributeQuotes } from "./tag-attributes.ts"
import {
  collapseRunEdits,
  findTextStart,
  isTextLine,
  semicolonEndedTextEdits,
} from "./text-runs.ts"

/** Value leaves; accessibility/stereotype padding has its own layout rules. */
export const usecaseValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "UsecaseIdentifier",
  "UsecaseLiteral",
  "UsecaseLabel",
  "UsecaseJsonDataBlock",
])

/** A declaration suffix's value and its normalized printed bounds. */
interface StereotypeLayout {
  readonly value: UsecaseLiteral
  readonly range: Range
  /** Where the `>>` starts. */
  readonly closer: number
  /** The gaps after the ignored `;` that the next parse leaves outside. */
  readonly semicolonGaps: readonly Range[]
  /**
   * Whether removing the padding puts the end of `range` against `>>`, or
   * against directives that then touch `>>`.
   */
  readonly touchesCloser: boolean
}

/** What `classifyUsecaseStatement` tells of a statement. */
type ClassifiedUsecaseStatement =
  | {
      readonly kind: "boundary"
      readonly statement: UsecaseSystemBoundaryStatement
    }
  | {
      readonly kind: "simple"
      readonly statement: Exclude<
        UsecaseStatement,
        UsecaseSystemBoundaryStatement
      >
    }

/**
 * Exhaustively separates the one body-bearing statement from ordinary lines.
 * A node that is no statement of a use case diagram has no kind.
 */
export function classifyUsecaseStatement(
  statement: UsecaseStatement,
): ClassifiedUsecaseStatement
export function classifyUsecaseStatement(
  statement: MermaidAst,
): ClassifiedUsecaseStatement | null
export function classifyUsecaseStatement(
  statement: MermaidAst,
): ClassifiedUsecaseStatement | null {
  switch (statement.type) {
    case "UsecaseSystemBoundaryStatement":
      return { kind: "boundary", statement }
    case "UsecaseActorStatement":
    case "UsecaseEntityStatement":
    case "UsecaseRelationshipStatement":
    case "UsecaseMetadataAssignmentStatement":
    case "UsecaseNoteStatement":
    case "UsecaseJsonStatement":
    case "UsecaseDirectionStatement":
    case "UsecaseClassDefStatement":
    case "UsecaseClassStatement":
    case "UsecaseStyleStatement":
    case "UsecaseAccTitleStatement":
    case "UsecaseAccDescrStatement":
    case "UsecaseAccDescrBlockStatement":
      return { kind: "simple", statement }
    default:
      statement satisfies Exclude<MermaidAst, UsecaseStatement>
      return null
  }
}

/** The last authored heading component, before the required physical newline. */
export function usecaseBoundaryHeaderEnd(
  source: Source,
  boundary: UsecaseSystemBoundaryStatement,
): number {
  const last =
    boundary.classes.at(-1) ??
    boundary.metadata ??
    boundary.title ??
    boundary.id
  if (last === null)
    throw new Error("prettier-plugin-mmd: a boundary without a name")
  if (last === boundary.title && boundary.id !== null) {
    return expectToken(
      findStructuralToken(source, last.range[1]),
      "the boundary title closer",
    ).range[1]
  }
  return last.range[1]
}

/**
 * Interior value text and full CSS declarations stay authored; accessibility
 * and stereotype padding use sibling rules (docs/usecase.md, Native metadata,
 * Classes and styles, Direction and accessibility, and Stereotypes).
 */
export function layoutUsecaseStatement(
  source: Source,
  statement: UsecaseStatement,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  if (
    statement.type === "UsecaseAccTitleStatement" ||
    statement.type === "UsecaseAccDescrStatement" ||
    statement.type === "UsecaseAccDescrBlockStatement"
  )
    return layoutUsecaseAccessibility(source, statement, end)
  const rules = new Map<number, GapRule>()
  const outdented = new Set<number>()
  const joinedBefore = new Set<number>()
  const keptBreaksBefore = new Set<number>()
  const blankLineLimits = new Map<number, BlankLineLimit>()
  const kept: Atom[] = []
  const stereotypes: StereotypeLayout[] = []
  const titlePads: Range[] = []
  const trailingCommas: TextEdit[] = []

  /** Adds one node's structural rules, excluding a boundary's body. */
  function visit(node: Node): void {
    if (node.range[1] > end) return
    switch (node.type) {
      case "UsecaseActor":
      case "UsecaseEntity":
        addElementRules(source, node, rules, stereotypes, joinedBefore)
        break
      case "UsecaseStyleDeclaration":
        kept.push({ start: node.range[0], end: node.range[1] })
        break
      case "UsecaseMetadata":
        addMetadataRules(
          source,
          node,
          rules,
          outdented,
          keptBreaksBefore,
          blankLineLimits,
          trailingCommas,
        )
        break
      default:
        break
    }
  }

  walk(statement, visit)
  switch (statement.type) {
    case "UsecaseSystemBoundaryStatement": {
      const name = statement.id ?? statement.title
      if (name !== null) rules.set(name.range[0], "space")
      if (statement.id !== null && statement.title !== null) {
        const opening = expectToken(
          findStructuralTokenEndingBefore(source, statement.title.range[0]),
          "the boundary title opener",
        )
        const closing = expectToken(
          findStructuralToken(source, statement.title.range[1]),
          "the boundary title closer",
        )
        // The title opener touches the id, as in a flowchart subgraph
        // (docs/usecase.md, System boundaries).
        rules.set(opening.range[0], "none")
        // Nothing stands inside the brackets or the parentheses: mermaid.js
        // trims the title (docs/usecase.md, System boundaries).
        rules.set(statement.title.range[0], "none")
        rules.set(closing.range[0], "none")
        kept.push({
          start: statement.title.range[0],
          end: statement.title.range[1],
        })
        titlePads.push(
          [opening.range[1], statement.title.range[0]],
          [statement.title.range[1], closing.range[0]],
        )
      }
      addClassListRules(source, statement.classes, statement.range[0], rules)
      break
    }
    case "UsecaseActorStatement":
      for (const actor of statement.actors) rules.set(actor.range[0], "space")
      for (const token of findTokensBetween(source, start, end)) {
        if (
          token.value === "," &&
          statement.actors.some((actor) => actor.range[1] <= token.range[0]) &&
          !statement.actors.some(
            (actor) =>
              actor.range[0] < token.range[0] &&
              token.range[0] < actor.range[1],
          )
        )
          rules.set(token.range[0], "none")
      }
      break
    case "UsecaseRelationshipStatement": {
      const first = statement.opening ?? statement.arrow
      rules.set(first.range[0], statement.id === null ? "space" : "none")
      rules.set(statement.target.range[0], "space")
      if (statement.source.type === "UsecaseActor")
        rules.set(statement.source.range[0], "space")
      if (statement.id !== null) {
        rules.set(statement.id.range[0], "space")
        const at = expectToken(
          findStructuralToken(source, statement.id.range[1]),
          "the edge id at sign",
        )
        rules.set(at.range[0], "none")
      }
      if (statement.label !== null) {
        rules.set(statement.label.range[0], "space")
        rules.set(statement.arrow.range[0], "space")
      }
      if (statement.kind === "include" || statement.kind === "extend") {
        for (const token of findTokensBetween(
          source,
          statement.arrow.range[1],
          statement.target.range[0],
        ))
          if (isStructural(source, token)) rules.set(token.range[0], "space")
      }
      break
    }
    case "UsecaseMetadataAssignmentStatement":
      break
    case "UsecaseEntityStatement":
      break
    case "UsecaseNoteStatement":
      rules.set(statement.target.range[0], "space")
      rules.set(statement.label.range[0], "space")
      for (const token of findTokensBetween(
        source,
        start,
        statement.target.range[0],
      ))
        if (token.value === "for") rules.set(token.range[0], "space")
      break
    case "UsecaseJsonStatement":
      rules.set(statement.id.range[0], "space")
      rules.set(statement.data.range[0], "space")
      addClassListRules(
        source,
        statement.classes,
        statement.data.range[1],
        rules,
      )
      break
    case "UsecaseDirectionStatement": {
      const last = expectToken(
        findTokenEndingBefore(source, end),
        "the direction value",
      )
      rules.set(last.range[0], "space")
      break
    }
    case "UsecaseClassStatement":
      for (const [offset, rule] of classStatementRules(
        source,
        statement.targets,
        statement.classes,
      ))
        rules.set(offset, rule)
      break
    case "UsecaseClassDefStatement":
    case "UsecaseStyleStatement": {
      addNameListRules(
        source,
        statement.type === "UsecaseClassDefStatement"
          ? statement.classes
          : [statement.target],
        rules,
      )
      for (const style of statement.styles) rules.set(style.range[0], "space")
      for (const token of findTokensBetween(
        source,
        statement.styles[0].range[1],
        end,
      ))
        if (
          token.value === "," &&
          !statement.styles.some(
            (style) =>
              style.range[0] <= token.range[0] &&
              token.range[0] < style.range[1],
          )
        )
          rules.set(token.range[0], "none")
      break
    }
    default:
      statement satisfies never
  }
  const values = collectValueNodes(statement, usecaseValueNodeTypes).filter(
    (value) => value.range[1] <= end,
  )
  // Protect the whole value before trimming it. A U+2028 or U+2029 after
  // an ignored `;` ends the segment that the line rule reads (common.md,
  // The `style` and `classDef` lines).
  const atoms = protectSemicolonPrefixes(
    source,
    start,
    end,
    collectAtoms(source, start, end, values, kept),
  )
  // The padding of a title that a protected `;` prefix holds is dropped there,
  // as a gap outside the prefix is by its rule (docs/usecase.md, System
  // boundaries).
  dropPaddings(source, atoms, titlePads)
  if (
    statement.type === "UsecaseClassDefStatement" ||
    statement.type === "UsecaseStyleStatement"
  )
    replaceInAtoms(source, atoms, styleColonEdits(source, statement, end))
  const omittedRanges = omitTrailingCommas(source, atoms, trailingCommas)
  const semicolonEdits = new Map<number, TextEdit>()
  // A stereotype that no `;` prefix holds is printed as its trimmed text.
  for (const { value, range, semicolonGaps, touchesCloser } of stereotypes) {
    let index = atoms.findIndex(
      (atom) =>
        !atom.protectedPrefix &&
        atom.start === value.range[0] &&
        atom.end === value.range[1],
    )
    if (index === -1) continue
    let [from] = range
    const to = range[1]
    atoms[index] = { start: from, end: to }
    for (const [semicolonEnd, textStart] of semicolonGaps) {
      atoms.splice(
        index,
        1,
        { start: from, end: semicolonEnd },
        { start: textStart, end: to },
      )
      from = textStart
      index++
    }
    // Trimming puts the final ignored `;` and adjoining closed directives
    // outside the value on the next parse. Print the gap before the whole
    // group as one space now (docs/usecase.md, Stereotypes).
    if (!touchesCloser) continue
    let first = to
    let holdsSemicolon = false
    for (;;) {
      if (first > from && source.ignoredSemicolons.has(first - 1)) {
        first--
        holdsSemicolon = true
        continue
      }
      const directive = findClosedDirectiveRangeEndingAt(source, first)
      if (directive === undefined || directive[0] < from) break
      first = directive[0]
    }
    if (!holdsSemicolon) continue
    let before = first
    while (before > from && isWhitespace(source.text[before - 1])) before--
    if (before < first)
      semicolonEdits.set(atoms[index + 1].start, {
        range: [before, first],
        replacement: " ",
      })
  }
  const layout: AtomLayout = {
    atoms,
    omittedRanges,
    rules,
    outdented,
    joinedBefore,
    keptBreaksBefore,
    blankLineLimits,
    lineBreaks: "kept",
    keepsJoinedLinesFlush: true,
  }
  if (stereotypes.length === 0) return layout
  const writtenGapsBefore = keptStereotypeGaps(source, layout, semicolonEdits)
  for (const { closer } of stereotypes)
    if (startsLineWithDirectives(source, closer)) writtenGapsBefore.add(closer)
  // A kept gap leaves the group inside the value. Its preceding whitespace
  // then stays too. Comment spacing is invisible to the line rule.
  const edits = stereotypeCommentGapEdits(source, statement)
  for (const [closer, edit] of semicolonEdits)
    if (!writtenGapsBefore.has(closer)) edits.push(edit)
  replaceInAtoms(source, atoms, edits)
  return { ...layout, writtenGapsBefore }
}

/**
 * Takes each trailing comma that is left out from the atoms, and returns the
 * ranges to leave out of the gaps, so that the gap from the value to the `}`
 * is read as if no comma were written. A comma that a `;` prefix holds is
 * removed inside the prefix.
 */
function omitTrailingCommas(
  source: Source,
  atoms: Atom[],
  commas: readonly TextEdit[],
): Range[] {
  const omitted: Range[] = []
  const inPrefixes: TextEdit[] = []
  for (const comma of commas) {
    const index = atoms.findIndex(
      (atom) =>
        !atom.protectedPrefix &&
        atom.start === comma.range[0] &&
        atom.end === comma.range[1],
    )
    if (index === -1) inPrefixes.push(comma)
    else {
      atoms.splice(index, 1)
      omitted.push(comma.range)
    }
  }
  replaceInAtoms(source, atoms, inPrefixes)
  return omitted
}

/**
 * Whether the `>>` at `closer` ends a line that, after a line feed that a
 * comment region removes, holds only whitespace and directives before it.
 * Without that whitespace the `>>` would start the line after the comment
 * line, which puts the comment outside the value, so the gap stays as written
 * (docs/usecase.md, Stereotypes).
 */
function startsLineWithDirectives(source: Source, closer: number): boolean {
  let position = closer
  for (;;) {
    let end = position
    while (isWhitespace(source.text[end - 1])) end--
    const directive = findDirectiveRangeEndingAt(source, end)
    // Only a directive that is not closed takes the whitespace after it.
    if (directive === undefined || skipRemoved(source, directive[0]) < position)
      break
    position = directive[0]
  }
  if (position === closer) return false
  while (isInlineWhitespace(source.text[position - 1])) position--
  return source.removedLineFeeds.has(position - 1)
}

/**
 * Compare the written line with all its proposed spacing at once. Removing
 * several separators can join segments, while a space added before an arrow
 * can prevent a match. Keep the gaps between atoms, never extending a value
 * over a separate `;` or directive (docs/usecase.md, Stereotypes).
 */
function keptStereotypeGaps(
  source: Source,
  layout: AtomLayout,
  semicolonEdits: ReadonlyMap<number, TextEdit>,
): Set<number> {
  const kept = new Set<number>()
  const separators = new Set<number>()
  const lines = new Set<number>()
  for (let index = 1; index < layout.atoms.length; index++) {
    const { start } = layout.atoms[index]
    if (!layout.joinedBefore?.has(start)) continue
    const from = layout.atoms[index - 1].end
    if (!includesLineSeparator(textReadBeforeLineRule(source, from, start)))
      continue
    separators.add(start)
    lines.add(lineStartOf(source, start))
  }
  for (const line of lines) {
    const edits = gapEditsOnLine(source, layout, line, separators)
    const padding = edits.filter((gap) => separators.has(gap.range[1]))
    if (padding.length === 0) continue
    for (const edit of semicolonEdits.values())
      if (lineStartOf(source, edit.range[0]) === line) edits.push(edit)
    // Usecase has no statement separators. A newly read `;` matters even
    // where the written value ends just before it (diagrams/usecase.md,
    // Whitespace, comments, and directives in every context).
    const changes = editsChangeSemicolons(
      source,
      line,
      edits,
      () => true,
      () => false,
    )
    if (changes) {
      for (const gap of padding) kept.add(gap.range[1])
    }
  }
  return kept
}

/**
 * The edits that print one space between a U+2028 or U+2029 inside a
 * stereotype of the statement and the comment line that starts after it,
 * whether whitespace or none stands there. mermaid.js removes that whitespace
 * with the comment line, so none and any whitespace draw the same figure. The
 * character and the whitespace before it stay as written, since the other forms
 * draw differently (docs/usecase.md, Stereotypes).
 */
function stereotypeCommentGapEdits(
  source: Source,
  statement: UsecaseStatement,
): TextEdit[] {
  const edits: TextEdit[] = []
  walk(statement, (node) => {
    if (node.type !== "UsecaseActor" && node.type !== "UsecaseEntity") return
    if (node.stereotype === null) return
    const [start, end] = node.stereotype.range
    for (const region of source.joiningRegions) {
      const comment = region.comment.range[0]
      if (comment < start || end <= comment) continue
      let gapStart = comment
      while (isInlineWhitespace(source.text[gapStart - 1])) gapStart--
      if (start < gapStart && isLineSeparator(source.text[gapStart - 1]))
        edits.push({ range: [gapStart, comment], replacement: " " })
    }
  })
  return edits
}

/**
 * The edits that print the styles of a `classDef` or a `style` in the form of
 * the other diagram types: no whitespace before the first `:` of a style and
 * one space after it, where the value is not empty. The Db keeps the
 * whitespace, so it changes, but mermaid.js draws the same figure: it trims
 * each style before it reads its name, and the whitespace around `:` is not
 * read in the CSS of the figure (docs/compatibility.md, Styles that are drawn
 * the same). A style can reach a link, as an explicit relationship id can be
 * the target of a `classDef` or a `style`, so a name that ends with `stroke`
 * keeps whether whitespace stands between it and the `:` (see
 * `addColonEdit`). A statement with a comment, a directive between a `,` and
 * its `:` with only spaces and tabs around it, a line break in a style outside
 * a directive, or on a line with a `;` of its own stays as written (see
 * `styleUnitsCanCompact`).
 */
function styleColonEdits(
  source: Source,
  statement: UsecaseClassDefStatement | UsecaseStyleStatement,
  end: number,
): TextEdit[] {
  const styles = statement.styles.filter((style) => style.range[1] <= end)
  const semicolons = findDroppedStyleSemicolonEdits(source, [
    statement.range[0],
    end,
  ])
  if (!styleUnitsCanCompact(source, statement.range[0], end, styles))
    return [
      ...semicolons,
      ...findColonEditsAfterKeptSemicolon(
        source,
        [statement.range[0], end],
        styles,
      ),
    ]
  const edits: TextEdit[] = []
  for (const style of styles) {
    addColonEdit(source, style.range, edits, { keepsGapAfterStroke: true })
    // A quoted comma can split the reading, but the declaration is one atom.
    const readings = readStyleList(source, statement.type, [style], true)
    addWordGapEdits(
      source,
      style.range,
      edits,
      readings.flatMap((read) => read.keptParentheses),
    )
  }
  return [
    ...semicolons,
    ...edits.filter((edit) =>
      semicolons.every(
        (other) =>
          edit.range[1] <= other.range[0] || other.range[1] <= edit.range[0],
      ),
    ),
  ].toSorted((left, right) => left.range[0] - right.range[0])
}

/**
 * The edits that space the colons after the last `;` of the statement that the
 * line rule ignores, where that `;` stays: the rule reads nothing after it
 * (docs/usecase.md, Semicolons at the end of a style statement). None where the
 * statement holds a comment or a directive, or no such `;`.
 */
function findColonEditsAfterKeptSemicolon(
  source: Source,
  [start, end]: Range,
  styles: readonly Node[],
): TextEdit[] {
  let last = end - 1
  while (last >= start && !source.ignoredSemicolons.has(last)) last--
  if (last < start || findTriviaBetween(source, start, end).length > 0)
    return []
  const edits: TextEdit[] = []
  for (const {
    range: [from, to],
  } of styles) {
    // The key of the style is read from after that `;`; a `:` before it is the
    // one of the style, so a later one is a character of its value.
    if (to > last && !source.text.slice(from, last).includes(":"))
      addColonEdit(source, [Math.max(from, last + 1), to], edits, {
        keepsGapAfterStroke: true,
      })
  }
  return edits
}

/**
 * Where a statement is printed to: its range, except for a one-line
 * accessibility statement, which leaves out the whitespace at the end of its
 * value. That whitespace is then the gap before a directive that follows the
 * statement on its line, which a gap rule prints as one space, as in the other
 * diagram types.
 */
export function findUsecasePrintedEnd(
  source: Source,
  statement: UsecaseStatement,
): number {
  const end = statement.range[1]
  if (
    statement.type !== "UsecaseAccTitleStatement" &&
    statement.type !== "UsecaseAccDescrStatement"
  )
    return end
  return Math.min(
    end,
    findLayoutEnd(layoutUsecaseStatement(source, statement, end)),
  )
}

/**
 * Class/C4's exterior text spacing and aligned description closer, adapted to
 * usecase's complete Literal ranges (ast/usecase.md, UsecaseLiteral;
 * docs/usecase.md, Direction and accessibility). Native next-line statements
 * remain separate, and semicolon prefixes still protect their written text.
 */
function layoutUsecaseAccessibility(
  source: Source,
  statement: Extract<
    UsecaseStatement,
    {
      type:
        | "UsecaseAccTitleStatement"
        | "UsecaseAccDescrStatement"
        | "UsecaseAccDescrBlockStatement"
    }
  >,
  end: number,
): AtomLayout {
  const start = statement.range[0]

  /** `atom` with the runs before the `;` that ends it printed as one space. */
  function collapseRunsBeforeSemicolon(atom: Atom): Atom {
    if (atom.end === atom.start || source.text[atom.end - 1] !== ";")
      return atom
    const edits = atom.edits ?? []
    if (atom.doc !== undefined && atom.edits === undefined) return atom
    const all = [
      ...edits,
      ...editsBesides(
        edits,
        collapseRunEdits(source, atom.start, atom.end - 1),
      ),
    ].sort((a, b) => a.range[0] - b.range[0])
    return {
      ...atom,
      doc: printWithEdits(source, [atom.start, atom.end], all),
      edits: all,
    }
  }

  if (statement.type === "UsecaseAccDescrBlockStatement") {
    const layout = layoutDescriptionBlockEndingInSemicolon(
      source,
      statement,
      end,
      usecaseValueNodeTypes,
      {
        trimValueEdges: true,
        keepsTrailingTrivia: true,
      },
    )
    const atoms = protectSemicolonPrefixes(source, start, end, layout.atoms)
    // The runs of a text of one line are printed as one space also where a
    // `;` that stays ends it, as the blocks of the other diagram types print
    // them (docs/compatibility.md, Runs of whitespace in a text that are drawn
    // the same).
    return statement.value === null ||
      source.text
        .slice(...statement.value.range)
        .trim()
        .includes("\n")
      ? { ...layout, atoms }
      : { ...layout, atoms: atoms.map(collapseRunsBeforeSemicolon) }
  }
  const keyword = expectToken(
    findStructuralToken(source, start),
    "the accessibility keyword",
  )
  const separator = expectToken(
    findStructuralToken(source, keyword.range[1]),
    "the accessibility colon",
  )
  const valueRange = textFromDirectiveAtColon(
    source,
    separator.range[1],
    rangeUpToIgnoredSemicolon(
      source,
      trimmedLiteralRange(
        source,
        statement.value === null
          ? null
          : {
              ...statement.value,
              range: rangeBeforeCommentLine(source, statement.value.range),
            },
      ),
    ),
  )
  const rules = accessibilityRules(source, {
    range: statement.range,
    value: null,
  })
  const joinedBefore = new Set<number>()
  const atoms: Atom[] = [
    { start: keyword.range[0], end: keyword.range[1] },
    { start: separator.range[0], end: separator.range[1] },
  ]
  if (valueRange !== null) {
    atoms.push({ start: valueRange[0], end: valueRange[1] })
    const textEnd = trimmedTextEnd(
      source,
      statement.value!.range[0],
      statement.value!.range[1],
      isWhitespace,
    )
    if (textEnd.trailingBlanks !== null) {
      atoms.push({ start: textEnd.end, end: textEnd.end + 1 })
      rules.set(textEnd.end, "none")
    }
    rules.set(valueRange[0], "space")
    joinedBefore.add(valueRange[0])
    // The directives that end the value are printed as those that end a title
    // (docs/compatibility.md, Texts after a keyword that are drawn the same).
    // The runs inside an `accTitle` stay. The value is trimmed of every
    // whitespace character (see `trimmedLiteralRange`), so any of them after
    // its last directive is a blank, as a space or a tab is.
    const lineEnd = collectLineEndEdits(source, valueRange, {
      isBlank: isWhitespace,
      runs:
        statement.type === "UsecaseAccDescrStatement"
          ? "collapsedWithoutLeadingDirectives"
          : "kept",
      gapBeforePlace: "oneSpace",
    })
    // The directives that start the value have one space on each side, as in
    // the other diagram types (docs/compatibility.md, A directive at the start
    // of one of the texts). The runs inside an `accTitle` stay; what stands
    // around a `;` that the line rule ignores and that ends it is printed as in
    // the other texts (docs/compatibility.md, Lines that hold a `;`). The edits
    // of the end of the line come first.
    const edits = [...(lineEnd ?? [])]
    // The directives are read from the start of the value: the gap before it is
    // printed by its rule, whatever whitespace it holds, so a line is spaced the
    // same as the line that the printer makes of it. A comment line can remove a
    // line break of that gap; the gap is then printed as written, and the
    // directives after it are not spaced. A line break inside a directive of the
    // gap is not removed.
    const textStart = findTextStart(source, valueRange, isSpaceOrTab)
    let offset = separator.range[1]
    while (offset < valueRange[0] && !source.removedLineFeeds.has(offset))
      offset++
    if (
      offset >= valueRange[0] &&
      textStart.skipsDirective &&
      textStart.start < valueRange[1]
    )
      appendItems(
        edits,
        editsBesides(edits, leadingBlankEdits(source, textStart, " ")),
      )
    if (statement.type === "UsecaseAccTitleStatement")
      appendItems(
        edits,
        editsBesides(
          edits,
          semicolonEndedTextEdits(source, valueRange[0], valueRange[1], false),
        ),
      )
    replaceInAtoms(source, atoms, edits)
  }
  return {
    atoms: protectSemicolonPrefixes(source, start, end, atoms),
    rules,
    outdented: new Set(),
    joinedBefore,
    lineBreaks: "kept",
    keepsJoinedLinesFlush: true,
  }
}

/**
 * `value`, the range of the text, or the range from the directive that touches
 * the `:`, which ends at `colonEnd`, where the gap before the text stays as
 * written for a line separator: the edits of the directives in that gap would
 * be lost, and the next format, which finds a space after the `:`, would make
 * them.
 */
function textFromDirectiveAtColon(
  source: Source,
  colonEnd: number,
  value: Range | null,
): Range | null {
  if (
    value === null ||
    findDirectiveRangeStartingAt(source, colonEnd) === undefined
  )
    return value
  const items = findTriviaBetween(source, colonEnd, value[0]).map((item) => ({
    range: item.range,
    isUnclosed: isUnclosedDirective(item),
  }))
  return holdsLineSeparatorBesideItems(source, colonEnd, value[0], items)
    ? [colonEnd, value[1]]
    : value
}

/**
 * The range of a text up to the `;` that the line rule ignores and that ends
 * it, where only whitespace, with a U+2028 or U+2029 among it, and directives
 * stand after that `;`; the range itself where no such `;` ends it. What stands
 * after the `;` is the gap after the text, which is printed as any gap after
 * the text of a line is. The tree holds the last directive in the value only
 * where whitespace follows it, so a line that ends with the `;` and a
 * directive would otherwise be printed in two forms, with and without that
 * whitespace (docs/compatibility.md, Lines that hold a `;`).
 */
function rangeUpToIgnoredSemicolon(
  source: Source,
  range: Range | null,
): Range | null {
  if (range === null) return null
  const [start, end] = range
  let position = end
  for (;;) {
    while (position > start && isWhitespace(source.text[position - 1]))
      position--
    if (position > start && source.ignoredSemicolons.has(position - 1))
      return [start, position]
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] < start) return range
    position = directive.range[0]
  }
}

/**
 * The offsets where the text of an `accTitle:` or `accDescr:` line of the
 * statements ends, which is where the printer ends the statement
 * (`findUsecasePrintedEnd`).
 */
export function findUsecaseTextEnds(
  source: Source,
  statements: readonly UsecaseStatement[],
): ReadonlySet<number> {
  return new Set(
    statements
      .filter(isTextLine)
      .map((statement) => findUsecasePrintedEnd(source, statement)),
  )
}

/**
 * Where the line of the diagram that holds `offset` ends (see
 * `BlockRules.diagramLineEnd`): where the line rule ends it
 * (`semicolonSegmentEnd`), and, at the end of the text of an accessibility line
 * (`textEnds`), before the whitespace that stands outside comments and
 * directives at its end. The printer leaves that whitespace out, though the
 * token of the text starts where the text ends and protects it for
 * `semicolonSegmentEnd`.
 */
export function findUsecaseLineEnd(
  source: Source,
  textEnds: ReadonlySet<number>,
  offset: number,
): number {
  let end = semicolonSegmentEnd(source, offset)
  if (textEnds.has(offset))
    while (
      end > offset &&
      isWhitespace(source.text[end - 1]) &&
      findTriviaAt(source, end - 1) === undefined
    )
      end--
  return end
}

/**
 * Trims exterior common whitespace while keeping complete embedded trivia. The
 * character U+2028 or U+2029 that a comment line of a value starts after stays
 * with the value, since the comment line is a comment only after it, and so
 * does the line feed that ends the comment line, since without it the text
 * after the comment line would be read as a part of the comment. The whitespace
 * after a comment line that no text follows belongs to the value too.
 */
function trimmedLiteralRange(
  source: Source,
  value: UsecaseLiteral | null,
): Range | null {
  if (value === null) return null
  let [start, end] = value.range
  while (
    start < end &&
    isWhitespace(source.text[start]) &&
    !startsCommentLine(source, start)
  )
    start++
  const textEnd = trimmedTextEnd(source, start, end, isWhitespace)
  end = textEnd.end
  while (end > start && isWhitespace(source.text[end - 1])) end--
  for (const trivia of findTriviaBetween(source, ...value.range)) {
    start = Math.min(start, trivia.range[0])
    end = Math.max(end, trivia.range[1])
  }
  for (const region of source.joiningRegions) {
    if (
      value.range[0] <= region.comment.range[0] &&
      region.end <= value.range[1]
    )
      end = Math.max(end, region.joinsText ? region.end : value.range[1])
  }
  return start === end ? null : [start, end]
}

/**
 * Whether the U+2028 or U+2029 at `offset` must stay with the value. A later
 * separator on the same line can start the comment region instead. But once
 * a directive is followed by a line break that the region removes, the region
 * must start before that line break (common.md, Comment lines). A line break
 * before the directive leaves the character in the gap, which keeps it.
 */
function startsCommentLine(source: Source, offset: number): boolean {
  if (!isLineSeparator(source.text[offset])) return false
  let at = offset + 1
  while (isInlineWhitespace(source.text[at])) at++
  for (;;) {
    const trivia = findTriviaAt(source, at)
    if (trivia?.type !== "Directive") break
    at = skipBlanks(
      source,
      trivia.range[1],
      source.text.length,
      isInlineWhitespace,
    )
    if (lineTerminatorLengthAt(source.text, at) > 0) {
      const lineBreak = at
      return source.joiningRegions.some(
        (region) =>
          region.start <= lineBreak && lineBreak < region.comment.range[0],
      )
    }
  }
  return source.joiningRegions.some((region) => region.comment.range[0] === at)
}

/**
 * Whether removing the padding after `<<` changes which quotes of the
 * stereotype mermaid.js reads as single quotes (common.md, HTML attribute
 * quotes; docs/usecase.md, Stereotypes). A tag can already be open at `<<`,
 * so include the text since the preceding `>`. The first `>` of the closer
 * can end the tag even where the value ends before the closer.
 */
function trimmingChangesStereotypeQuotes(
  source: Source,
  [start, closer]: Range,
  trimmedStart: number,
): boolean {
  if (start === trimmedStart) return false
  const from = Math.max(
    source.root.frontmatter?.range[1] ?? 0,
    source.text.lastIndexOf(">", start - 1) + 1,
  )
  const prefix = source.text.slice(from, start)

  /**
   * Find pairs before removing directives and comments, then keep only
   * the quotes that remain in the stereotype, at their written offsets.
   */
  function attributeQuotes(first: number): number[] {
    const text = prefix + source.text.slice(first, closer + 1)
    const quotes: number[] = []
    for (const tag of findTags(text, 0))
      readAttributeQuotes(text, tag, (opening, closing) => {
        for (const index of [opening, closing]) {
          const offset = first + index - prefix.length
          if (index >= prefix.length && skipRemoved(source, offset) === offset)
            quotes.push(offset)
        }
      })
    return quotes
  }

  const written = attributeQuotes(start)
  const compact = attributeQuotes(trimmedStart)
  return (
    written.length !== compact.length ||
    written.some((offset, index) => offset !== compact[index])
  )
}

/**
 * Whether an ignored `;`, or a line break that no directive holds, stands
 * between two offsets.
 */
function holdsSemicolonOrLineBreak(
  source: Source,
  from: number,
  to: number,
): boolean {
  let position = from
  while (position < to) {
    const directive = findDirectiveRangeStartingAt(source, position)
    if (directive !== undefined) {
      position = directive[1]
      continue
    }
    const character = source.text[position]
    if (
      source.ignoredSemicolons.has(position) ||
      character === "\n" ||
      character === "\r" ||
      isLineSeparator(character)
    )
      return true
    position++
  }
  return false
}

/**
 * The range of a stereotype text without the closed directives at its ends and
 * the whitespace beside them that is no line break.
 */
function withoutEdgeDirectives(source: Source, [start, end]: Range): Range {
  let from = start
  for (;;) {
    const directive = findClosedDirectiveRangeStartingAt(source, from)
    if (directive === undefined) break
    from = skipBlanks(source, directive[1], end, isInlineWhitespace)
  }
  let to = end
  for (;;) {
    const directive = findClosedDirectiveRangeEndingAt(source, to)
    if (directive === undefined || directive[0] < from) break
    to = directive[0]
    while (to > from && isInlineWhitespace(source.text[to - 1])) to--
  }
  return [from, to]
}

/** ER's compact shapes/suffixes and class's statement-annotation spacing. */
function addElementRules(
  source: Source,
  element: UsecaseActor | UsecaseEntity,
  rules: Map<number, GapRule>,
  stereotypes: StereotypeLayout[],
  joinedBefore: Set<number>,
): void {
  if (element.id !== null && element.label !== null) {
    const opening = expectToken(
      findStructuralToken(source, element.id.range[1]),
      "the element shape opener",
    )
    const closing = expectToken(
      findStructuralToken(source, element.label.range[1]),
      "the element shape closer",
    )
    rules.set(opening.range[0], "none")
    rules.set(element.label.range[0], "none")
    rules.set(closing.range[0], "none")
  }
  const { stereotype } = element
  if (stereotype !== null) {
    const trimmed = trimmedLiteralRange(source, stereotype)
    if (trimmed === null)
      throw new Error("prettier-plugin-mmd: an empty usecase stereotype")
    const closing = expectToken(
      findStructuralToken(source, stereotype.range[1]),
      "the stereotype closer",
    )
    const opening = expectToken(
      findStructuralTokenEndingBefore(source, stereotype.range[0]),
      "the stereotype opener",
    )
    // One space stands before the `<<` (docs/usecase.md, Stereotypes).
    rules.set(opening.range[0], "space")
    // A directive at an end of the text is not printed as part of it, so that
    // the gap rules make it touch both sides (docs/usecase.md, Stereotypes).
    // In a stereotype that has an ignored `;` or a line break outside its
    // directives it stays a part of the text, and the whitespace beside it
    // keeps its written side. A comment line follows the ordinary padding rule.
    const keepsSides = holdsSemicolonOrLineBreak(
      source,
      opening.range[1],
      closing.range[0],
    )
    const text = keepsSides ? trimmed : withoutEdgeDirectives(source, trimmed)
    const edgeDirective =
      keepsSides &&
      findTriviaBetween(source, ...trimmed).some(
        (item) =>
          item.type === "Directive" &&
          (item.range[0] === trimmed[0] || item.range[1] === trimmed[1]),
      )
    const interior: Range = [stereotype.range[0], closing.range[0]]
    if (trimmingChangesStereotypeQuotes(source, interior, trimmed[0]))
      rules.set(text[0], "space")
    else if (!edgeDirective) rules.set(text[0], "none")
    const semicolonGaps = gapsAfterLeadingSemicolons(
      source,
      stereotype.range[0],
      text,
      rules,
    )
    for (const [, start] of semicolonGaps) joinedBefore.add(start)
    // A text that ends in `>` keeps its whitespace before the closer: without
    // it the first `>>` would start at that `>`, since mermaid.js removes
    // directives and ignored semicolons first (diagrams/usecase.md, Stereotype
    // context). The gap's own layout keeps it, also beside one of those.
    const trimsEnd =
      !edgeDirective && source.text[previousRead(source, text[1])] !== ">"
    if (trimsEnd) rules.set(closing.range[0], "none")
    // Only inline whitespace disappears before a trailing directive
    // (printAbsentItems). Follow directives only if they will touch the text.
    let after = stereotype.range[1]
    if (
      after < closing.range[0] &&
      skipBlanks(source, text[1], after, isInlineWhitespace) === after
    ) {
      while (
        after < closing.range[0] &&
        findDirectiveRangeStartingAt(source, after) !== undefined
      )
        after = skipDirective(source, after)
    }
    stereotypes.push({
      value: stereotype,
      range: text,
      closer: closing.range[0],
      semicolonGaps,
      // A `;` already outside the value or a gap that the line rule keeps
      // still separates the trimmed text from the closer.
      touchesCloser:
        trimsEnd &&
        after === closing.range[0] &&
        !isInsideStyleRuleStretch(source, text[1], closing.range[0]),
    })
    joinedBefore.add(text[0])
    joinedBefore.add(closing.range[0])
  }
  addClassListRules(source, element.classes, element.range[0], rules)
}

/**
 * The whitespace after each ignored `;` that starts the stereotype text, where
 * the padding before the `;` is removed. The `;` then stands against what comes
 * before the value, which leaves it outside the value on the next parse, and so
 * do the `;` and the directives that touch it. The whitespace after them is
 * then padding (docs/usecase.md, Stereotypes). Sets the rule of each of these
 * gaps.
 */
function gapsAfterLeadingSemicolons(
  source: Source,
  valueStart: number,
  [start, end]: Range,
  rules: Map<number, GapRule>,
): Range[] {
  const gaps: Range[] = []
  // Padding that the line rule keeps leaves the `;` after it inside the value.
  if (isInsideStyleRuleStretch(source, valueStart, start)) return gaps
  let position = start
  while (
    rules.get(position) === "none" &&
    source.ignoredSemicolons.has(position)
  ) {
    let after = position
    let semicolonsEnd = position
    for (;;) {
      if (source.ignoredSemicolons.has(after)) semicolonsEnd = ++after
      else if (findDirectiveRangeStartingAt(source, after) !== undefined)
        after = skipDirective(source, after)
      else break
    }
    let next = after
    while (
      next < end &&
      isWhitespace(source.text[next]) &&
      !startsCommentLine(source, next)
    )
      next++
    if (next === after || next === end) break
    // The gap starts after the last of those `;`, as on the next parse, where
    // the directives after it are items of the gap.
    gaps.push([semicolonsEnd, next])
    // A directive here is the start of the text, whose side keeps its written
    // whitespace.
    if (findDirectiveRangeStartingAt(source, next) === undefined)
      rules.set(next, "none")
    position = next
  }
  return gaps
}

/**
 * Where the directive that starts at `offset` ends, after the whitespace that
 * one that is not closed takes. A `;` that follows is not passed.
 */
function skipDirective(source: Source, offset: number): number {
  const [, directiveEnd] = findDirectiveRangeStartingAt(source, offset)!
  const removedEnd = skipRemoved(source, offset)
  let end = directiveEnd
  while (end < removedEnd && isWhitespace(source.text[end])) end++
  return end
}

/**
 * Retains native property separators and every written LF; unlike opaque JSON,
 * key/colon/value gaps are structural (diagrams/usecase.md, Grammar;
 * docs/usecase.md, Native metadata).
 */
function addMetadataRules(
  source: Source,
  metadata: UsecaseMetadata,
  rules: Map<number, GapRule>,
  outdented: Set<number>,
  keptBreaksBefore: Set<number>,
  blankLineLimits: Map<number, BlankLineLimit>,
  trailingCommas: TextEdit[],
): void {
  rules.set(metadata.range[0], "none")
  const tokens = findTokensBetween(source, ...metadata.range).filter((token) =>
    isStructural(source, token),
  )
  const closing = expectToken(tokens.at(-1), "the native metadata closer")
  outdented.add(closing.range[0])
  const opening = expectToken(tokens[0], "the native metadata opener")
  const inside =
    metadata.properties.length === 0
      ? emptyBracesRule(source, opening, closing)
      : undefined
  rules.set(closing.range[0], inside ?? "space")
  for (const property of metadata.properties) {
    rules.set(property.key.range[0], "space")
    rules.set(property.value.range[0], "space")
    const colon = expectToken(
      findStructuralToken(source, property.key.range[1]),
      "the native property colon",
    )
    rules.set(colon.range[0], "none")
  }
  for (const [index, token] of tokens.entries()) {
    keptBreaksBefore.add(token.range[0])
    // As inside any block: a run of empty lines is one empty line, and none
    // stands after the `{` or before the `}`.
    blankLineLimits.set(token.range[0], {
      first: index === 1 ? 0 : 1,
      last: index === tokens.length - 1 ? 0 : 1,
    })
    if (token.value === ",") rules.set(token.range[0], "none")
  }
  // Metadata printed on one line ends without a comma, as Prettier prints an
  // object on one line (docs/usecase.md, Native metadata).
  const last = tokens.at(-2)
  if (
    last?.value === "," &&
    !source.text.slice(...metadata.range).includes("\n")
  )
    trailingCommas.push({ range: last.range, replacement: "" })
}
