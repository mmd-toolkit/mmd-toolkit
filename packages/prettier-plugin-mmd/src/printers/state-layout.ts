import type {
  Identifier,
  Node,
  Range,
  StateAliasDefinitionStatement,
  StateCompositeStatement,
  StateDiagram,
  StateDirectionStatement,
  StateLiteral,
  StateFloatingNoteStatement,
  StateClassDefStatement,
  StateNoteStatement,
  StateReference,
  StateStatement,
  StateStyleStatement,
  Token,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { Marked, type Token as MarkdownToken } from "marked"
import type { Doc } from "prettier"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { findWrittenWhitespaceEnd } from "./gap.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  isDroppedSemicolon,
  lineEndOf,
  lineStartOf,
  nodesAt,
  printedEndOf,
  linesHoldKeptSemicolon,
  spansKeptBreaks,
  isInsideStyleRuleStretch,
  keepsBreakBetweenBraces,
  joinsIntoUnreadDirectionLine,
  directionOnOneLine,
  directionValueGap,
  findDirectionValueEnd,
  splitsDirectionOnOneLine,
} from "./kept-lines.ts"
import {
  alignBlockOpeningLine,
  collectAtoms,
  collectValueNodes,
  descriptionBraceRules,
  emptyBracesRule,
  expectToken,
  expectValue,
  findAccDescrBlockClosing,
  findAccDescrBlockStretches,
  formatDescriptionBlock,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutCompactEmptyDescriptionBlockWithFallback,
  replaceInAtoms,
  toAsciiLowerCase,
  walk,
} from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  isLineSeparator,
  indexOutsideDirectives,
  isSpaceOrTab,
  isStructural,
  isWhitespace,
  textRead,
} from "./source.ts"
import {
  findStateKeptLines,
  findStateSemicolonLines,
  printsStyleCommas,
  standsBeforeStyleComma,
} from "./state-kept-lines.ts"
import {
  addCssClassRules,
  collectTextEndEdits,
  findStyleAtomEnd,
  normalizeStyleList,
  findStyleListRange,
  readStyleList,
  printsEveryColonSpaced,
  findEndOfStylesBefore,
  printStylesTail,
  trimmedTextDirectiveEdits,
  ignoredSemicolonDirectionRules,
  accessibilityRules,
} from "./statement-rules.ts"
import { settingsDeclareWhiteSpace } from "./settings.ts"
import {
  findCommentAfterAliasId,
  findCommentedRests,
  startsWithTouchingPercents,
} from "./state-older-readings.ts"
import { readsStyleAsDescription } from "./style-text.ts"
import { declaresWhiteSpaceInStateStyles } from "./styled-texts.ts"
import {
  collapseRunEdits,
  findRunsForm,
  findTextStart,
  isReachedByWhiteSpace,
} from "./text-runs.ts"

/**
 * The node types of a state diagram whose text is a value, printed as
 * written: the shared leaf nodes, the texts without quotes, the text that
 * mermaid.js does not read, and the statement of `""` alone that it does
 * not read either. They have no child fields; `tests/value-nodes.test.ts`
 * checks that every other such node type is left out on purpose.
 */
export const stateValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "StateLiteral",
  "StateIgnoredText",
  "StateIgnoredStatement",
])

/** A statement that may have a body of statements between `{` and `}`. */
export type StateBodyStatement =
  StateCompositeStatement | StateAliasDefinitionStatement

/** A statement that never has a body. */
export type StateSimpleStatement = Exclude<StateStatement, StateBodyStatement>

/** A statement, with the kind of statement it is. */
export type ClassifiedStateStatement =
  | { readonly kind: "body"; readonly statement: StateBodyStatement }
  | { readonly kind: "simple"; readonly statement: StateSimpleStatement }

/**
 * Which kind of statement a node is: a composite statement or an alias
 * definition, which may have a body of statements, or a statement that
 * never has one; null for a node that is no statement of a state diagram.
 * The kinds are decided here only. Every statement type is listed, the
 * node of each case is checked against the type of its kind, and the check
 * after the cases fails when a statement type of the tree is not listed.
 */
export function classifyStateStatement(
  node: StateStatement,
): ClassifiedStateStatement
export function classifyStateStatement(
  node: MermaidAst,
): ClassifiedStateStatement | null
export function classifyStateStatement(
  node: MermaidAst,
): ClassifiedStateStatement | null {
  switch (node.type) {
    case "StateCompositeStatement":
    case "StateAliasDefinitionStatement":
      return { kind: "body", statement: node }
    case "StateDefinitionStatement":
    case "StateTransitionStatement":
    case "StatePseudostateDefinitionStatement":
    case "StateDividerStatement":
    case "StateNoteStatement":
    case "StateFloatingNoteStatement":
    case "StateIgnoredStatement":
    case "StateClickStatement":
    case "StateClassDefStatement":
    case "StateClassStatement":
    case "StateStyleStatement":
    case "StateDirectionStatement":
    case "StateAccTitleStatement":
    case "StateAccDescrStatement":
    case "StateAccDescrBlockStatement":
    case "StateScaleStatement":
    case "StateHideEmptyDescriptionStatement":
      return { kind: "simple", statement: node }
    default:
      node satisfies Exclude<MermaidAst, StateStatement>
      return null
  }
}

/** The `{` and the `}` of the body of a statement. */
export function findBodyBraces(
  source: Source,
  statement: StateBodyStatement,
): { readonly opening: Token; readonly closing: Token } {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `}` of a body",
  )
  expectValue(closing, "}")
  const before = statement.body?.at(0)?.range[0] ?? closing.range[0]
  const opening = expectToken(
    findTokensBetween(source, statement.range[0], before)
      .filter((token) => isStructural(source, token) && token.value === "{")
      .at(-1),
    "the `{` of a body",
  )
  return { opening, closing }
}

/**
 * Whether a statement is printed with its body as a block: the body holds a
 * statement, or a comment or a directive between braces on different
 * lines. An empty body, with nothing but whitespace between its braces, is
 * printed as `{}` on the line of the statement (see `isEmptyBody`), and a
 * body without statements on one line keeps its comments and directives on
 * that line (docs/state.md, Composite states).
 */
export function hasBodyBlock(
  source: Source,
  statement: StateBodyStatement,
): boolean {
  if (statement.body === null) return false
  if (statement.body.length > 0) return true
  if (isEmptyBody(source, statement)) return false
  const { opening, closing } = findBodyBraces(source, statement)
  return keepsBreakBetweenBraces(source, opening, closing)
}

/**
 * Whether a statement has an empty body: nothing but whitespace and line
 * breaks between its braces. Every empty body is printed as `{}`
 * (docs/state.md, Composite states).
 */
export function isEmptyBody(
  source: Source,
  statement: StateBodyStatement,
): boolean {
  if (statement.body === null || statement.body.length > 0) return false
  const { opening, closing } = findBodyBraces(source, statement)
  return (
    findTriviaBetween(source, opening.range[1], closing.range[0]).length === 0
  )
}

/** The layout of the header line: the keyword `stateDiagram`. */
export function layoutStateHeader(source: Source, keyword: Token): AtomLayout {
  return {
    atoms: collectAtoms(source, keyword.range[0], keyword.range[1], [], []),
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * The layout of the line that opens a body, from the start of a statement
 * to the end of its `{`. The `{` stands on the line of the name, after one
 * space; a `{` written on the next line is moved there (docs/state.md,
 * Composite states). Comments and directives keep line breaks while structural
 * continuations align. Such a line is kept as written when joining regions or
 * semicolons protect it, when text that
 * mermaid.js does not read stands before its `{` and is read by its place
 * (see `hasReadOtherwiseTextBeforeBody`), or when it follows a state name
 * (see `isStateNameStatement`). On a line that is printed as written, a gap
 * that holds U+2028 or U+2029 keeps it (docs/state.md, Line separators).
 */
export function layoutBodyOpening(
  source: Source,
  statement: StateBodyStatement,
  opening: Token,
  followsStateName: boolean,
  inBody: boolean,
): AtomLayout {
  const start = statement.range[0]
  const end = opening.range[1]
  if (keepsBodyOpening(source, statement, opening, followsStateName)) {
    return keptAsWritten(start, end)
  }
  const rules = new Map<number, GapRule>([[opening.range[0], "space"]])
  if (statement.type === "StateAliasDefinitionStatement") {
    addAliasHeaderRules(source, statement, rules)
  }
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, stateValueNodeTypes).filter(
      (value) => value.range[1] <= opening.range[0],
    ),
    findAliasCommentGapStretches(source, statement),
  )
  const { verbatim } = findStateKeptLines(source)
  const statementEndingGapsBefore = findOpeningGaps(source, statement)
  // Joining the lines up to the `{` can expose the direction rule, as in a
  // statement without a body (see `layoutStateStatement`).
  const keepsDirectionValue = exposesDirectionLine(
    source,
    statement,
    end,
    findKeptBreaks(source, start, end, false, statementEndingGapsBefore),
    inBody,
  )
  return alignBlockOpeningLine(
    source,
    {
      atoms,
      rules,
      outdented: new Set([opening.range[0]]),
      lineBreaks: keepsDirectionValue ? "kept" : "joined",
      statementEndingGapsBefore,
      keptSeparatorGaps: new Set(
        atoms
          .filter((atom) => verbatim.has(lineStartOf(source, atom.start)))
          .map((atom) => atom.start),
      ),
    },
    opening.range[0],
  )
}

/**
 * The starts of the `{` before which no empty line is printed: mermaid.js reads
 * an empty line between the name and the `{` of a body as the end of the
 * statement, and rejects the `{`, also where the body is empty.
 */
function findOpeningGaps(
  source: Source,
  statement: StateSimpleStatement | StateBodyStatement,
): ReadonlySet<number> {
  const classified = classifyStateStatement(statement)
  if (classified.kind !== "body" || classified.statement.body === null) {
    return new Set()
  }
  return new Set([
    findBodyBraces(source, classified.statement).opening.range[0],
  ])
}

/**
 * Whether the line that opens a body stays as written (see
 * `layoutBodyOpening`).
 */
function keepsBodyOpening(
  source: Source,
  statement: StateBodyStatement,
  opening: Token,
  followsStateName: boolean,
): boolean {
  return (
    followsStateName ||
    holdsJoiningRegion(source, statement.range[0], opening.range[1]) ||
    hasReadOtherwiseTextBeforeBody(statement)
  )
}

/**
 * The starts of the `{` whose opening line the printer writes anew, including
 * nested and empty bodies (docs/state.md, Line separators).
 */
export function findRewrittenBodyOpenings(
  source: Source,
  statements: readonly StateStatement[],
): ReadonlySet<number> {
  const openings = new Set<number>()
  for (const [index, statement] of statements.entries()) {
    const classified = classifyStateStatement(statement)
    if (classified?.kind !== "body" || classified.statement.body === null) {
      continue
    }
    const { opening } = findBodyBraces(source, classified.statement)
    const previous = index > 0 ? statements[index - 1] : null
    if (
      !keepsBodyOpening(
        source,
        classified.statement,
        opening,
        isStateNameStatement(previous),
      )
    ) {
      openings.add(opening.range[0])
    }
    for (const offset of findRewrittenBodyOpenings(
      source,
      classified.statement.body,
    )) {
      openings.add(offset)
    }
  }
  return openings
}

/** The gap before a comment after the id of an alias definition, as written. */
function findAliasCommentGapStretches(
  source: Source,
  statement: StateStatement,
): { start: number; end: number }[] {
  if (
    statement.type !== "StateAliasDefinitionStatement" ||
    statement.id === null
  )
    return []
  const start = statement.id.range[1]
  const end = findCommentAfterAliasId(source, statement)
  return end === null || end === start ? [] : [{ start, end }]
}

const wordsBeforeDirectionRule = ["classdef", "class", "style", "state"]

/**
 * Whether the composite body context reads a statement of a body before it
 * tries the direction line: it starts with `classDef`, `class`, `style`, or
 * `state`, and no text that the lexer reads stands before it on its printed
 * line, which only a kept line leaves there. The `{` of its body does not
 * count where a `state` that stands in a body starts that line: the composite
 * body context then reads the line up to the `{` with no direction line
 * (diagrams/state.md, The composite body context). A `state` outside every
 * body is read after the direction line is tried.
 */
function startsBeforeDirectionRule(
  source: Source,
  statement: StateSimpleStatement | StateBodyStatement,
): boolean {
  const [start, end] = statement.range
  if (!startsWithWord(textRead(source, start, end), wordsBeforeDirectionRule))
    return false
  const line = lineStartOf(source, start)
  const before = textRead(source, line, start).trim()
  const first = findStructuralToken(source, line)
  return (
    before === "" ||
    (before.endsWith("{") &&
      startsWithWord(before, ["state"]) &&
      first !== undefined &&
      standsInBody(source, first.range[0])) ||
    !findStateKeptLines(source).joined.has(line)
  )
}

/**
 * Whether the text at `offset` stands in the body of a state: from the first
 * statement of one on, so not in its header, which can go over lines.
 */
function standsInBody(source: Source, offset: number): boolean {
  return nodesAt(source, offset).some((node) => {
    if (
      node.type !== "StateCompositeStatement" &&
      node.type !== "StateAliasDefinitionStatement"
    )
      return false
    const first = node.body?.[0]
    return first !== undefined && first.range[0] <= offset
  })
}

/**
 * Whether `text`, the text of a statement or its start, starts with one of the
 * `words`, in any case, and whitespace or its end.
 */
function startsWithWord(text: string, words: readonly string[]): boolean {
  const read = toAsciiLowerCase(text)
  return words.some(
    (word) =>
      read.startsWith(word) &&
      (read.length === word.length || isWhitespace(read[word.length])),
  )
}

/**
 * Whether joining the lines of a statement, up to `end`, exposes state's
 * case-insensitive direction rule, so that its continuation layout is kept
 * (diagrams/state.md, The composite body context and The direction line;
 * docs/state.md, Multi-line statements).
 */
function exposesDirectionLine(
  source: Source,
  statement: StateSimpleStatement | StateBodyStatement,
  end: number,
  keptBreaks: ReadonlySet<number>,
  inBody: boolean,
): boolean {
  const start = statement.range[0]
  return (
    !(inBody && startsBeforeDirectionRule(source, statement)) &&
    joinsIntoUnreadDirectionLine(
      source,
      [start, end],
      [],
      keptBreaks,
      lineEndOf(source, start),
    )
  )
}

/**
 * Whether a direction statement whose value stands on a later line keeps that
 * line break: on one line, mermaid.js would take the next line as text of the
 * statement, or would give the diagram, the composite state, or the region
 * another direction (docs/state.md, Multi-line statements).
 */
function keepsDirectionStatementBreak(
  source: Source,
  statement: StateDirectionStatement,
): boolean {
  // Another value of the line that the lexer tries before the written one.
  const other = directionOnOneLine(source, statement)
  return (
    readsIntoNextLine(source, statement, other ?? statement.direction) ||
    splitsDirectionOnOneLine(source, statement) ||
    (other !== undefined && findDirectionSetters(source).has(statement))
  )
}

/**
 * Whether the line of the value of a direction statement ends with `direction`
 * and the next text starts with `value`, so that the direction line of one
 * line reads on to it (diagrams/state.md, The direction line). The run before
 * that `direction` holds no U+2028 or U+2029.
 */
function readsIntoNextLine(
  source: Source,
  statement: StateDirectionStatement,
  value: string,
): boolean {
  const [, from] = directionValueGap(source, statement)
  const end = statement.range[1]
  const line = textRead(source, from, end).trimEnd()
  return (
    toAsciiLowerCase(line).endsWith("direction") &&
    ![...line].some(isLineSeparator) &&
    findDirectionValueEnd(source, end, {
      values: [value],
      ignoresCase: true,
    }) !== undefined
  )
}

/** The direction statements that give a direction, found once for a source. */
const directionSettersBySource = new WeakMap<Source, ReadonlySet<Node>>()

/**
 * The direction statements whose value mermaid.js takes: the last one of the
 * diagram, of each region of a divided body, and of an undivided body where it
 * is the first body of its composite state. A body is divided where a divider
 * stands in it and a statement follows the last one
 * (docs/db-from-tree/state.md of the tests package).
 */
function findDirectionSetters(source: Source): ReadonlySet<Node> {
  const cached = directionSettersBySource.get(source)
  if (cached !== undefined) return cached
  const found = new Set<Node>()
  // The ids whose first body is read; an empty id names no state.
  const ids = new Set<string>([""])
  // mermaid.js names the region before a divider by the number of the divider
  // in the text.
  const regionIds = new Map<Node, string>()
  walk(source.root.body, (node) => {
    if (node.type === "StateDividerStatement")
      regionIds.set(node, `divider-id-${regionIds.size + 1}`)
  })

  /** Adds the last direction statement of `statements`. */
  function addLast(statements: readonly StateStatement[]): void {
    const last = statements.findLast(
      (statement) => statement.type === "StateDirectionStatement",
    )
    if (last !== undefined) found.add(last)
  }

  /** Reads an undivided body, or a region, of the id `id`. */
  function readBody(id: string, body: readonly StateStatement[]): void {
    if (!ids.has(id)) addLast(body)
    ids.add(id)
    readBodiesIn(body, id)
  }

  /** Reads the bodies in `statements`, which stand in the state `parent`. */
  function readBodiesIn(
    statements: readonly StateStatement[],
    parent: string,
  ): void {
    for (const statement of statements) {
      if (
        statement.type !== "StateCompositeStatement" &&
        statement.type !== "StateAliasDefinitionStatement"
      )
        continue
      const { id: written, body } = statement
      if (body === null) continue
      const name = written === null ? "" : textRead(source, ...written.range)
      // `[*]` names one state for each parent.
      const id = name === "[*]" ? `${parent}_start` : name
      const last = body.findLast(
        (item) => item.type === "StateDividerStatement",
      )
      if (last === undefined || last === body.at(-1)) {
        readBody(id, body)
        continue
      }
      ids.add(id)
      let start = 0
      for (const [index, item] of body.entries()) {
        const regionId = regionIds.get(item)
        if (regionId === undefined) continue
        readBody(regionId, body.slice(start, index))
        start = index + 1
      }
      // mermaid.js generates the id of the last region, so it equals none in
      // the text: no id holds a line break.
      readBody(`\n${regionIds.get(last)!}`, body.slice(start))
    }
  }

  const { body } = source.root.body as StateDiagram
  addLast(body)
  readBodiesIn(body, "root")
  directionSettersBySource.set(source, found)
  return found
}

/**
 * Whether a `{` stands in the text between `start` and `end`, outside its
 * directives and comments: the `{` that mermaid.js reads as the body of the
 * statement before it, after a `state` that it reads no token for. It may be
 * the `{` of an empty description block, which the tree has no token for.
 */
function holdsBrace(source: Source, start: number, end: number): boolean {
  const trivia = findTriviaBetween(source, start, end)
  for (let offset = start; offset < end; offset++) {
    if (source.text[offset] !== "{") continue
    if (!trivia.some(({ range }) => range[0] <= offset && offset < range[1])) {
      return true
    }
  }
  return false
}

/**
 * The layout of a statement that is printed on one line, from its start to
 * `end` (see `findStatePrintedEnd`): a statement that never has a body, and
 * a composite statement or alias definition without a body block (see
 * `hasBodyBlock`).
 *
 * - A statement written over several lines stands on one line. A line
 *   break inside a statement is whitespace to the lexer after `state`,
 *   `as`, the position of a note, `classDef` and `style` and their names,
 *   `scale`, `direction`, and the `:` of `accTitle` and `accDescr`
 *   (diagrams/state.md, Lexical structure); one with a comment or a
 *   directive keeps its line breaks and aligns structural continuations. The
 *   lines of an `accDescr { ... }` block and of a note remain separate;
 *   ordinary note paragraph margins follow their own layout (docs/state.md,
 *   Multi-line values and Notes).
 * - A transition has one space on each side of its arrow (docs/state.md,
 *   Arrow spacing).
 * - The `:` of a description or a label has one space after it, except before
 *   a `%%` that touches it outside a body, and that of a label has one before it
 *   (docs/state.md, Descriptions and labels).
 * - What follows the id of a note, and the second description of an alias
 *   definition, are kept as written (docs/state.md, Notes and Aliases).
 */
export function layoutStateStatement(
  source: Source,
  statement: StateSimpleStatement | StateBodyStatement,
  end: number,
  followsStateName: boolean,
  noteIndentation: string,
  inBody: boolean,
): AtomLayout {
  const start = statement.range[0]
  if (followsStateName && holdsBrace(source, start, end)) {
    return keptAsWritten(start, end)
  }
  if (statement.type === "StateAccDescrBlockStatement") {
    const block = statement

    /** Builds the existing value, trivia and closing-brace layout. */
    function originalLayout(): AtomLayout {
      const closing = findAccDescrBlockClosing(source, block)
      return formatDescriptionBlock(source, block, {
        atoms: collectAtoms(
          source,
          start,
          end,
          collectValueNodes(block, stateValueNodeTypes),
          findAccDescrBlockStretches(source, block),
        ),
        rules: descriptionBraceRules(source, start),
        outdented: closing === null ? new Set() : new Set([closing]),
        lineBreaks: "kept",
      })
    }

    return statement.value === null && statement.closed
      ? layoutCompactEmptyDescriptionBlockWithFallback(
          source,
          start,
          end,
          originalLayout,
        )
      : originalLayout()
  }
  if (
    statement.type === "StateNoteStatement" &&
    isNoteOverLines(source, statement)
  ) {
    return layoutNoteOverLines(source, statement, end, noteIndentation)
  }
  // A statement whose last style ends with a `;` that the printer drops is
  // read as the line without that `;`, which ends before the whitespace and the
  // directives that stand before it (`withoutDroppedSemicolon`); they are
  // printed by a stretch of their own.
  const styled =
    statement.type === "StateClassDefStatement" ||
    statement.type === "StateStyleStatement"
      ? statement
      : undefined
  const dropped =
    styled === undefined ? undefined : findDroppedSemicolon(source, styled)
  const printedStyled =
    styled === undefined || dropped === undefined
      ? styled
      : withoutDroppedSemicolon(styled, dropped)
  const printed = printedStyled ?? statement
  const readEnd = dropped?.stylesEnd ?? end
  const printsColonsSpaced =
    printedStyled !== undefined &&
    printsEveryColonSpaced(source, start, readEnd, printedStyled.styles)
  const statementEndingGapsBefore = findOpeningGaps(source, statement)
  const keptBreaks = findKeptBreaks(
    source,
    start,
    readEnd,
    printsColonsSpaced,
    statementEndingGapsBefore,
  )
  if (
    holdsJoiningRegion(source, start, readEnd) ||
    ((statement.type === "StateCompositeStatement" ||
      statement.type === "StateAliasDefinitionStatement") &&
      hasReadOtherwiseTextBeforeBody(statement))
  ) {
    return keptAsWritten(start, end)
  }
  const kept = [
    ...findAliasCommentGapStretches(source, statement),
    ...findNoteStretches(source, statement, end),
    ...findFloatingNoteStretches(source, statement),
    ...findSecondDescriptionStretches(source, statement, end),
    ...findBlankDescriptionStretches(source, statement, end),
    ...(dropped === undefined
      ? []
      : [printDroppedSemicolonTail(source, dropped)]),
  ]
  const keepsDirectionValue =
    statement.type === "StateDirectionStatement"
      ? keepsDirectionStatementBreak(source, statement)
      : exposesDirectionLine(source, statement, readEnd, keptBreaks, inBody)
  const directiveValues = findDirectiveValueStretches(source, printedStyled)
  const directiveValueStarts = new Set(
    directiveValues.map((stretch) => stretch.start),
  )
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(printed, stateValueNodeTypes).filter(
      (value) =>
        !directiveValueStarts.has(value.range[0]) &&
        !kept.some(
          (stretch) =>
            stretch.start <= value.range[0] && value.range[1] <= stretch.end,
        ),
    ),
    [...kept, ...directiveValues],
  )
  replaceInAtoms(source, atoms, secondDescriptionEdits(source, statement, end))
  if (
    printedStyled !== undefined &&
    !(
      spansKeptBreaks(source, keptBreaks, start, readEnd) &&
      linesHoldKeptSemicolon(source, start, readEnd)
    )
  ) {
    // mermaid.js draws the same figure whatever the whitespace around the `:`
    // of the styles (docs/state.md, Whitespace between tokens), except in the
    // selector of a rule of a `classDef` (see `StyleListUse.readsRules`). A
    // statement with a kept line break on lines that hold a `;` that stays
    // keeps its styles as written: printing them changes whether joining its
    // lines is safe, so a second pass would join them.
    normalizeStyleList(source, atoms, printedStyled, {
      // A comment or a directive before the styles leaves them to be printed.
      formatsBesideDirectiveOrSemicolon: spansKeptBreaks(
        source,
        keptBreaks,
        start,
        readEnd,
      ),
      collapsesWordGaps: true,
      joinsFormFeeds: printedStyled.type === "StateClassDefStatement",
      readsRules: printedStyled.type === "StateClassDefStatement",
      readsSeparators: printedStyled.type === "StateStyleStatement",
      trimsSeparators: printedStyled.type === "StateClassDefStatement",
      keepsParenthesisPadding:
        printedStyled.type === "StateStyleStatement" &&
        readsStyleAsDescription(source, printedStyled.styles),
    })
  }
  return {
    atoms: keepFirstGapLineTails(source, atoms, (from, to) =>
      gapKeepsLineBreak(
        source,
        keptBreaks,
        from,
        to,
        statementEndingGapsBefore,
      ),
    ),
    rules: statementRules(source, printed, inBody),
    writtenGapsBefore: new Set(
      findCommasInKeptRegions(source, printed).flatMap(
        ({ comma, styleStart }) => [comma.range[0], styleStart],
      ),
    ),
    outdented: new Set(),
    spacedSeparatorGaps: findSpacedStyleCommas(source, printed),
    statementEndingGapsBefore,
    lineBreaks: keepsDirectionValue ? "kept" : "joined",
    printsColonsSpaced,
  }
}

/**
 * Whether text that mermaid.js does not read stands before the `{` of a body
 * and is read by its place: a `%%`, or an empty description block, in the
 * text before the body (ast/state.md, StateCompositeStatement and
 * StateAliasDefinitionStatement), or `%%` as the name of a composite state,
 * which `%%` is only right before a `{`. A space after a `%%` makes `%% {` a
 * comment, and `%%{` on the line of a name, as in `state X %%{}`, is the
 * composite state `%%`, while after a line break, as in `state X` followed by
 * a line `%%{}`, it is text that opens a body of X. A line break before an
 * empty description block ends the name: `state "d" as A` followed by a line
 * `accDescr {} {` has the id `A`, while on one line the id is `A accDescr {}`
 * (diagrams/state.md, The statement context and The state context), and a
 * `state` keyword before the `{`, which the grammar ignores, starts a line of
 * its own after `state "d" as A`: the line break ends the alias, and on the
 * line of the alias the keyword would be part of it. So the
 * statement is kept as written up to its `{` (docs/state.md, Composite
 * states).
 */
function hasReadOtherwiseTextBeforeBody(
  statement: StateBodyStatement,
): boolean {
  const text = statement.textBeforeBody?.value ?? ""
  if (text.includes("%%") || text.includes("accDescr")) return true
  if (toAsciiLowerCase(text).includes("state")) return true
  return (
    statement.type === "StateCompositeStatement" &&
    (statement.id?.name.startsWith("%%") ?? false)
  )
}

/**
 * Whether a statement is a state name that the state context reads a `{`
 * after, on the lines that follow it: `state foo` without a body. The state
 * context reads a word, whitespace with line feeds, another word, and the
 * characters up to a `{` on that line as two names before a `{`, and rejects
 * them (diagrams/state.md, The state context). So after `state foo`, a line
 * that holds a `{` after a word is rejected, which `state B` followed by a
 * line `{` is not: a statement that follows a state name is kept as written
 * where it holds a `{`, and the `{` is not moved to the line of its name
 * (docs/state.md, Composite states).
 */
export function isStateNameStatement(node: MermaidAst | null): boolean {
  return (
    node?.type === "StateCompositeStatement" &&
    node.id !== null &&
    node.body === null
  )
}

/**
 * Where the printed text of a statement ends: at its last token, except
 * where the whitespace after it is part of a value (see
 * `findTrailingValueStart`): where the second description of an alias
 * definition ends, and, for a description or a label of
 * only whitespace, one that ends with `:`, and a note, the end of the
 * whitespace written after it, which the scan reads: it passes whitespace,
 * directives, and the `;` that the line rule ignores, and stops at any
 * other `;`, which is a state of its own in a state diagram.
 */
export function findStatePrintedEnd(
  source: Source,
  statement: StateStatement,
): number {
  if (statement.type === "StateAliasDefinitionStatement") {
    const text = statement.secondDescription
    return text === null
      ? statement.body === null
        ? (findCommentAfterAliasId(source, statement) ?? statement.range[1])
        : statement.range[1]
      : printedEndOf(source, statement.range[1], text.range[0], text.range[1])
  }
  if (findTrailingValueStart(source, statement) === null) {
    return statement.range[1]
  }
  return findWrittenWhitespaceEnd(source, statement.range[1])
}

/**
 * Where the stretch starts whose trailing whitespace is part of what
 * mermaid.js reads, or null when the whitespace at the end of the statement
 * is not:
 *
 * - a description or a label of only whitespace: `A : ` gives no
 *   description, while `A :` is rejected, since a description needs a
 *   character after its `:` (diagrams/state.md, The statement context);
 *   the tree has the `:` token and no text; the stretch starts at the `:`;
 * - a description or a label that ends with `:`: `A : x: ` is accepted,
 *   while `A : x:` is rejected, since a description cannot end with `:`; the
 *   whitespace is no part of the description, which is trimmed (the tree
 *   has the text up to the `:`); the stretch starts at the text, which a
 *   directive may cut, so that no stretch cuts it;
 * - the second description of an alias definition without a body, which
 *   is the text after its `:` up to the second `:` or the end of the line,
 *   whitespace included: `state "d" as A : ` gives A the second
 *   description of a space (diagrams/state.md, Building the summary); the
 *   stretch starts at the first `:`;
 * - a note on one line without text, whose `:` needs a character after it;
 *   the stretch starts at the `:`.
 */
function findTrailingValueStart(
  source: Source,
  statement: StateStatement,
): number | null {
  switch (statement.type) {
    case "StateDefinitionStatement":
      return findValueEnd(source, statement, statement.description)
    case "StateTransitionStatement":
      return findValueEnd(source, statement, statement.label)
    case "StateAliasDefinitionStatement":
      return findSecondDescriptionColon(source, statement)?.range[0] ?? null
    case "StateNoteStatement":
      return findNoteTrailingValueStart(source, statement)
    default:
      return null
  }
}

/**
 * Where the stretch of a note on one line starts whose trailing whitespace
 * is part of what mermaid.js reads, or null: a note whose text is empty
 * or only the `:` that stands in it, since the text needs a character after
 * the `:`: `note left of A : ` and `note left of A  : ` are accepted, while
 * the same without the whitespace is rejected. With two whitespace characters
 * before the `:`, the tree has the `:` as the text, and the whitespace after
 * it is no part of the text, which is trimmed.
 */
function findNoteTrailingValueStart(
  source: Source,
  statement: StateNoteStatement,
): number | null {
  if (isNoteOverLines(source, statement)) return null
  const { text } = statement
  if (text === null) {
    return findColonBefore(source, statement)?.range[0] ?? null
  }
  return source.text.slice(text.range[0], text.range[1]) === ":" &&
    text.range[1] === statement.range[1]
    ? text.range[0]
    : null
}

/**
 * Where the stretch of a statement with a description or a label starts: at
 * the `:` when the text is absent, so that the `:` is the last token, and at
 * the text when it ends the statement and ends with `:`; otherwise null.
 */
function findValueEnd(
  source: Source,
  statement: Node,
  value: StateLiteral | null,
): number | null {
  if (value === null)
    return findColonBefore(source, statement)?.range[0] ?? null
  const endsWithColon = source.text
    .slice(value.range[0], value.range[1])
    .endsWith(":")
  return endsWithColon && value.range[1] === statement.range[1]
    ? value.range[0]
    : null
}

/** The `:` that is the last token of a statement, or null. */
function findColonBefore(source: Source, statement: Node): Token | null {
  const last = findTokenEndingBefore(source, statement.range[1])
  return last?.value === ":" && last.range[1] === statement.range[1]
    ? last
    : null
}

/** The first structural `:` token of a statement, or null. */
function findFirstColon(source: Source, statement: Node): Token | null {
  return (
    findTokensBetween(source, statement.range[0], statement.range[1]).find(
      (token) => isStructural(source, token) && token.value === ":",
    ) ?? null
  )
}

/**
 * The stretch whose trailing whitespace is part of what mermaid.js reads:
 * from where it starts to the end of the written whitespace (see
 * `findTrailingValueStart`), as written. The second description of an
 * alias definition and what follows the id of a note are kept as written
 * in any case (see `findSecondDescriptionStretches` and
 * `findNoteStretches`).
 */
function findBlankDescriptionStretches(
  source: Source,
  statement: StateStatement,
  end: number,
): Atom[] {
  if (
    statement.type === "StateAliasDefinitionStatement" ||
    statement.type === "StateNoteStatement"
  ) {
    return []
  }
  const start = findTrailingValueStart(source, statement)
  if (start === null) return []
  return [{ start, end }]
}

/**
 * The styles of a `style` or `classDef` statement whose value directives start,
 * with those directives (see `findStyleAtomEnd`).
 */
function findDirectiveValueStretches(
  source: Source,
  statement: { readonly styles: readonly (Node | null)[] } | undefined,
): Atom[] {
  const stretches: Atom[] = []
  for (const style of statement?.styles ?? []) {
    if (style === null) continue
    const end = findStyleAtomEnd(source, style)
    if (end !== style.range[1]) stretches.push({ start: style.range[0], end })
  }
  return stretches
}

/**
 * The stretch of the second description of an alias definition without a
 * body: from its `:` to the end of the statement, as written, apart from the
 * end of the text (see `secondDescriptionEndEdits`). mermaid.js reads the text
 * between the first `:` and the second `:` or the end, whitespace included:
 * `state "d" as A :x` and `state "d" as A : x` give A different second
 * descriptions (docs/state.md, Aliases).
 */
function findSecondDescriptionStretches(
  source: Source,
  statement: StateStatement,
  end: number,
): Atom[] {
  if (
    statement.type !== "StateAliasDefinitionStatement" ||
    statement.body !== null
  ) {
    return []
  }
  const colon = findSecondDescriptionColon(source, statement)
  return colon === null ? [] : [{ start: colon.range[0], end }]
}

/**
 * The edits that print the second description of an alias definition without a
 * body one space after its `:` and without the whitespace at the end of its
 * line, around the directives at both places too: that whitespace is part of
 * what mermaid.js reads and draws the same without it (docs/compatibility.md,
 * Texts after a keyword that are drawn the same). Nothing changes in a text of
 * whitespace only, in one that holds a `;` outside its directives, which the
 * line rule reads and the end of the line decides, or where a declared
 * `white-space` draws the blanks.
 */
function secondDescriptionEdits(
  source: Source,
  statement: StateStatement,
  end: number,
): TextEdit[] {
  if (
    statement.type !== "StateAliasDefinitionStatement" ||
    statement.body !== null
  ) {
    return []
  }
  const colon = findSecondDescriptionColon(source, statement)
  if (colon === null) return []
  let contentEnd = end
  while (
    contentEnd > colon.range[1] &&
    isSpaceOrTab(source.text[contentEnd - 1])
  ) {
    contentEnd--
  }
  if (
    contentEnd === colon.range[1] ||
    indexOutsideDirectives(source, ";", colon.range[0]) < contentEnd ||
    isReachedByWhiteSpace(source, colon.range[1], end) ||
    declaresWhiteSpaceInStateStyles(source)
  ) {
    return []
  }
  return [
    ...secondDescriptionStartEdits(source, [colon.range[1], end]),
    ...collectTextEndEdits(source, colon.range[1], end, "kept"),
    ...secondDescriptionRunEdits(source, statement),
  ]
}

/**
 * The edits that print as one space each run inside the second description,
 * where the runs of the descriptions of the state are drawn as one space (see
 * `collectStateDescriptions`).
 */
function secondDescriptionRunEdits(
  source: Source,
  statement: StateAliasDefinitionStatement,
): TextEdit[] {
  const range = statement.secondDescription?.range
  if (range === undefined || findRunsForm(source, ...range) !== "collapsed")
    return []
  let [start, end] = range
  // The edits of the start and of the end of the text print the whitespace
  // there.
  while (start < end && isSpaceOrTab(source.text[start])) start++
  while (end > start && isSpaceOrTab(source.text[end - 1])) end--
  return collapseRunEdits(source, start, end)
}

/**
 * The edits that print one space between the `:` and the second description at
 * `range`, and around the directives that start it. A text of directives only,
 * one that starts with another whitespace character, one that starts with a
 * `:`, and one that touches the `:` where a space would change what the line
 * rule of mermaid.js reads (see `isInsideStyleRuleStretch`) keep what is written
 * after the `:`.
 */
function secondDescriptionStartEdits(source: Source, range: Range): TextEdit[] {
  const textStart = findTextStart(source, range, isSpaceOrTab)
  const first = source.text.charAt(textStart.start)
  if (
    textStart.start >= range[1] ||
    first === ":" ||
    isWhitespace(first) ||
    (textRead(source, range[0], textStart.start) === "" &&
      isInsideStyleRuleStretch(source, range[0], textStart.start))
  ) {
    return []
  }
  return textStart.skipsDirective
    ? trimmedTextDirectiveEdits(source, range)
    : [{ range: [range[0], textStart.start], replacement: " " }]
}

/**
 * The replacements of `secondDescriptionEdits` for a line that is printed as
 * written because it holds U+2028 or U+2029 (docs/state.md, Line separators).
 */
export function findStateLineReplacements(
  source: Source,
  statement: StateStatement,
): { range: Range; text: string }[] {
  if (statement.type !== "StateAliasDefinitionStatement") return []
  const [start, end] = statement.range
  const line = source.text.slice(start, lineEndOf(source, start))
  if (!line.includes("\u2028") && !line.includes("\u2029")) return []
  return secondDescriptionEdits(source, statement, end)
    .map(({ range, replacement }) => ({ range, text: replacement }))
    .sort((a, b) => a.range[0] - b.range[0])
}

/**
 * Where the text before a style's final semicolon ends, without the whitespace
 * that the Db trims there. The printer uses this end when it drops that
 * semicolon (docs/state.md, Whitespace between tokens; Semicolons at the end
 * of a style statement).
 */
export function findStateStyleEnd(source: Source, style: StateLiteral): number {
  let end = style.range[1] - 1
  while (end > style.range[0] && isWhitespace(source.text[end - 1])) end--
  return end
}

/** The `;` that ends the last style of a statement and that the printer drops. */
interface DroppedSemicolon {
  readonly style: StateLiteral
  /**
   * Where the styles end as the printer reads them: before the whitespace and
   * the directives that stand before the `;`.
   */
  readonly stylesEnd: number
  /**
   * Where the text that the printer keeps ends: before the `;` and the
   * whitespace before it.
   */
  readonly printedEnd: number
}

/**
 * The `;` that ends the last style of a `classDef` or a `style` statement and
 * that the printer drops (see `isDroppedSemicolon`), or undefined. For the
 * parser the `;` is a character of that style, and so are the whitespace and
 * the directives before it.
 */
function findDroppedSemicolon(
  source: Source,
  statement: StateClassDefStatement | StateStyleStatement,
): DroppedSemicolon | undefined {
  const style = statement.styles.findLast((item) => item !== null)
  if (style === undefined || style === null) return undefined
  const semicolon = style.range[1] - 1
  if (!isDroppedSemicolon(source, semicolon)) return undefined
  return {
    style,
    stylesEnd: findEndOfStylesBefore(source, style.range[0], semicolon),
    printedEnd: findStateStyleEnd(source, style),
  }
}

/**
 * The statement as the printer reads it where it drops the `;` that ends it:
 * ending before the whitespace and the directives that precede that `;`, as
 * the line without the `;` ends. Its styles are then collected, judged, and
 * normalized as those of that line are, so that the two lines are printed the
 * same and a second formatting changes nothing (docs/state.md, Semicolons at
 * the end of a style statement).
 */
function withoutDroppedSemicolon(
  statement: StateClassDefStatement | StateStyleStatement,
  { style, stylesEnd }: DroppedSemicolon,
): StateClassDefStatement | StateStyleStatement {
  return {
    ...statement,
    range: [statement.range[0], stylesEnd],
    styles: statement.styles.map((item) =>
      item === style ? { ...item, range: [item.range[0], stylesEnd] } : item,
    ),
  }
}

/**
 * The stretch from the end of the styles to the end of the statement, where
 * the `;` stands: the whitespace and the directives before the `;` are printed
 * as they are where the `;` is not there (`printStylesTail`), and the `;` is
 * left out.
 */
function printDroppedSemicolonTail(
  source: Source,
  { style, stylesEnd, printedEnd }: DroppedSemicolon,
): Atom {
  return {
    start: stylesEnd,
    end: style.range[1],
    doc: printStylesTail(source, stylesEnd, printedEnd),
  }
}

/**
 * The `:` that starts the second description of an alias definition
 * without a body, or null: the last token of the structure before the
 * description, which starts after the directives that follow the `:`.
 */
function findSecondDescriptionColon(
  source: Source,
  statement: StateAliasDefinitionStatement,
): Token | null {
  const text = statement.secondDescription
  if (text === null) return null
  const colon = findStructuralTokenEndingBefore(source, text.range[0])
  return colon?.value === ":" ? colon : null
}

/**
 * Whether a note is written over lines: its text stands on the lines after
 * it, up to `end note`.
 */
function isNoteOverLines(
  source: Source,
  statement: StateNoteStatement,
): boolean {
  const last = findTokenEndingBefore(source, statement.range[1])
  return last?.type === "Keyword" && last.range[1] === statement.range[1]
}

/**
 * The stretch of a note on one line after its id: its `:` and its text, as
 * written, from right after the id. mermaid.js reads the text of the note
 * from there, without its first two characters: `note left of A:hi` has the
 * text `i`, and `note left of A  : hi` the text `: hi` (docs/state.md,
 * Notes). A text that mermaid.js does not read right after the position,
 * `note left of%%x A`, touches the position, as written, and stands before
 * the id, one space before it.
 */
function findNoteStretches(
  source: Source,
  statement: StateStatement,
  end: number,
): Atom[] {
  if (statement.type !== "StateNoteStatement" || statement.state === null) {
    return []
  }
  const start = statement.state.range[1]
  return [{ start, end, doc: printNoteColonAndText(source, start, end) }]
}

/**
 * The stretch of a floating note from its opening quote to its closing quote,
 * as written. The text between the quotes is no value of its own in the tree,
 * so the gaps around it would be printed as one space, though the whitespace in
 * quotes is text: flowchart keeps the inside of a quoted label as written, and
 * so does a floating note (docs/state.md, Notes). A statement without both
 * quotes has no such stretch.
 */
function findFloatingNoteStretches(
  source: Source,
  statement: StateStatement,
): Atom[] {
  if (statement.type !== "StateFloatingNoteStatement") return []
  const keyword = findStructuralToken(source, statement.range[0])
  const asKeyword = findTokenEndingBefore(
    source,
    statement.id?.range[0] ?? statement.range[1],
  )
  if (keyword === undefined || asKeyword === undefined) return []
  const opening = findStructuralToken(source, keyword.range[1])
  const closing = findStructuralTokenEndingBefore(source, asKeyword.range[0])
  if (
    opening === undefined ||
    closing === undefined ||
    opening.value !== '"' ||
    closing.value !== '"' ||
    opening.range[0] >= closing.range[0]
  ) {
    return []
  }
  return [{ start: opening.range[0], end: closing.range[1] }]
}

/**
 * A note on one line whose first two characters after the id are a `:` and a
 * space or a tab, in either order, is printed with the `:` after one space and
 * the text after one space: ` : text`. mermaid.js drops those two characters,
 * trims the rest, and draws the same note whatever the whitespace around the
 * `:` and the text (docs/state.md, Notes). Any other start, an empty text, a
 * comment or a directive, or a character other than an ASCII one in the text
 * stays as written. The whitespace after the text is dropped, as at the end of
 * any statement.
 */
function printNoteColonAndText(
  source: Source,
  start: number,
  end: number,
): Doc | undefined {
  const text = source.text.slice(start, end)
  const colonFirst = text.startsWith(":") && isSpaceOrTab(text[1] ?? "")
  const spaceFirst = isSpaceOrTab(text[0] ?? "") && text[1] === ":"
  if (
    (!colonFirst && !spaceFirst) ||
    // mermaid.js trims the text of every whitespace character, and rule 1
    // covers only spaces and tabs, so a text with another one, or with a
    // control character, stays as written.
    [...text].some(
      (character) =>
        character !== " " &&
        character !== "\t" &&
        (character.trim() === "" ||
          character < " " ||
          (character >= "\u007F" && character <= "\u009F")),
    )
  )
    return undefined
  // Without text the space after the `:` stays: mermaid.js rejects the line
  // without it.
  return ` : ${text.slice(2).trim()}`
}

/**
 * A multiline note keeps its lines and aligns eligible paragraph margins one
 * level inside its header. Protected text retains its complete written span;
 * `end note` aligns with the header (docs/state.md, Notes). A note whose
 * `end note` does not start its line, or whose text starts on the line of
 * the id, is printed from its id by the gap rules, with line breaks kept.
 */
function layoutNoteOverLines(
  source: Source,
  statement: StateNoteStatement,
  end: number,
  indentation: string,
): AtomLayout {
  const note = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `note` of an `end note`",
  )
  // `end` and `note` are two tokens: the line that closes the note starts
  // with the `end`.
  const endKeyword = expectToken(
    findStructuralTokenEndingBefore(source, note.range[0]),
    "the `end` of an `end note`",
  )
  const text = findNoteTextStretch(source, statement, endKeyword)
  const lines =
    text === null ? null : noteTextLines(source, statement, text, indentation)
  const atoms = collectAtoms(
    source,
    statement.range[0],
    end,
    collectValueNodes(statement, stateValueNodeTypes),
    text === null ? [] : [text],
  )
  return {
    atoms: atoms.flatMap((atom) =>
      lines !== null && atom.start === text?.start && atom.end === text.end
        ? lines
        : [atom],
    ),
    // Whitespace before a directive between the id and the text stays.
    rules:
      text === null ||
      findTriviaBetween(
        source,
        statement.state?.range[1] ?? statement.range[0],
        text.start,
      ).length > 0
        ? new Map()
        : new Map([[text.start, "none"]]),
    outdented: new Set([endKeyword.range[0]]),
    lineBreaks: "kept",
  }
}

/**
 * Align eligible paragraph bodies, or only the first physical body line whose
 * ASCII margin Mermaid trims. Embedded forms keep their full source. Explicit
 * ASCII columns avoid introducing Markdown-significant tabs with useTabs
 * (docs/state.md, Notes).
 */
function noteTextLines(
  source: Source,
  statement: StateNoteStatement,
  text: Atom,
  indentation: string,
): Atom[] | null {
  if (
    source.text[text.start] !== "\n" ||
    source.text.slice(statement.range[0], text.start).includes("\n") ||
    // mermaid.js removes a directive on the header line, so the body is read
    // as without it.
    findTriviaBetween(source, text.start, statement.range[1]).length > 0 ||
    holdsJoiningRegion(source, ...statement.range)
  )
    return null
  // A `white-space` of the settings can keep the margins of the later lines in
  // the drawing, so only the first line is aligned there.
  const paragraph =
    settingsDeclareWhiteSpace(source) === "everywhere"
      ? null
      : paragraphNoteTextLines(source, text, indentation)
  const lines = withoutOuterNoteSpaces(
    source,
    text,
    paragraph ?? firstNoteTextLine(source, text, indentation) ?? [text],
  )
  // An empty atom at the line break after the header bounds the gap after the
  // id there, so that a `;` that the line rule ignores in that gap is printed
  // against the id, as before a kept body.
  return lines[0]?.start === text.start
    ? lines
    : [{ start: text.start, end: text.start }, ...lines]
}

/**
 * mermaid.js trims the note text, so the blank rows around the body print as
 * empty lines and the last row with text ends at its last character (rule 1;
 * docs/state.md, Notes).
 */
function withoutOuterNoteSpaces(
  source: Source,
  text: Atom,
  atoms: readonly Atom[],
): Atom[] {
  let contentStart = text.start
  while (contentStart < text.end && " \t\n".includes(source.text[contentStart]))
    contentStart++
  let contentEnd = text.end
  while (
    contentEnd > contentStart &&
    " \t\n".includes(source.text[contentEnd - 1])
  )
    contentEnd--
  const before: Atom[] = []
  const after: Atom[] = []
  // The rows with text: from the first of them to the last character.
  let firstRow = contentEnd
  for (let offset = text.start + 1; offset <= text.end;) {
    const nextBreak = source.text.indexOf("\n", offset)
    const end = nextBreak < 0 ? text.end : Math.min(nextBreak, text.end)
    const blankRow = { start: offset, end: offset, writtenIndentation: "" }
    if (end <= contentStart) before.push(blankRow)
    else if (offset >= contentEnd) after.push(blankRow)
    else firstRow = Math.min(firstRow, offset)
    offset = end + 1
  }
  const content = atoms.flatMap((atom) => {
    const start =
      before.length > 0 ? Math.max(atom.start, firstRow) : atom.start
    const end = Math.min(atom.end, contentEnd)
    if (start >= end) return []
    if (start === atom.start) return [{ ...atom, end }]
    return [{ ...atom, start, end, writtenIndentation: "" }]
  })
  return [...before, ...content, ...after]
}

/**
 * A single paragraph aligns its content rows, including inline emphasis,
 * same-line code and inline `<br/>`. Outer blank rows retain their exact text;
 * block syntax and markup that can own later margins remain protected.
 */
function paragraphNoteTextLines(
  source: Source,
  text: Atom,
  indentation: string,
): Atom[] | null {
  const lines: Atom[] = []
  const contentRows: string[] = []
  let sawContent = false
  let endedParagraph = false
  let contentEnd = text.end
  while (
    contentEnd > text.start + 1 &&
    " \t\n".includes(source.text[contentEnd - 1])
  )
    contentEnd--
  for (let offset = text.start + 1; offset <= text.end;) {
    const nextBreak = source.text.indexOf("\n", offset)
    const end = nextBreak < 0 ? text.end : Math.min(nextBreak, text.end)
    let start = offset
    while (source.text[start] === " " || source.text[start] === "\t") start++
    if (start >= end) {
      lines.push({ start: offset, end, writtenIndentation: "" })
      endedParagraph ||= sawContent
      offset = end + 1
      continue
    }
    const margin = source.text.slice(offset, start)
    const content = source.text.slice(start, end)
    if (
      endedParagraph ||
      (sawContent && margin.includes("\t")) ||
      content.startsWith("<br/>") ||
      [...content.split("<br/>").join("")].some(
        (character) =>
          "~[]<>\\".includes(character) ||
          (character !== " " && isWhitespace(character)),
      ) ||
      (end < contentEnd && source.text.slice(end - 2, end) === "  ")
    )
      return null
    sawContent = true
    contentRows.push(content)
    lines.push({ start, end, writtenIndentation: indentation })
    offset = end + 1
  }
  if (!sawContent) return null
  // Below four columns, removing a margin can expose a list, heading or other
  // block. Classify the marginless input before choosing the paragraph layout;
  // at four columns or more, paragraph continuations remain literal text
  // (docs/state.md, Notes).
  const markdown =
    indentation.length < 4
      ? contentRows.join("\n")
      : source.text.slice(text.start + 1, text.end)
  return isParagraphNoteText(markdown) ? lines : null
}

/**
 * Use Mermaid's Markdown lexer in an isolated instance. Other consumers of
 * Marked cannot change these defaults through marked.use (docs/state.md, Notes).
 */
const noteMarkdown = new Marked({ gfm: true, breaks: false, pedantic: false })

/** Only supported paragraph tokens permit changing physical line margins. */
function isParagraphNoteText(text: string): boolean {
  const tokens = noteMarkdown.lexer(text.trim())
  const paragraph = tokens[0]
  return (
    tokens.length === 1 &&
    paragraph.type === "paragraph" &&
    paragraph.tokens !== undefined &&
    paragraph.tokens.every(isMarginIndependentNoteToken)
  )
}

/** Token forms that permit changing surrounding paragraph line margins. */
function isMarginIndependentNoteToken(token: MarkdownToken): boolean {
  switch (token.type) {
    case "text":
      return !token.raw.includes("`")
    case "em":
    case "strong":
      return (
        token.tokens !== undefined &&
        token.tokens.every(isMarginIndependentNoteToken)
      )
    case "codespan":
    case "link":
      return !token.raw.includes("\n")
    case "html":
      return token.raw === "<br/>" && token.block === false
    default:
      return false
  }
}

/** A nonblank first physical row loses its leading space/tab padding in the Db. */
function firstNoteTextLine(
  source: Source,
  text: Atom,
  indentation: string,
): Atom[] | null {
  let start = text.start + 1
  while (source.text[start] === " " || source.text[start] === "\t") start++
  const lineEnd = lineEndOf(source, text.start + 1)
  if (start >= text.end || start >= lineEnd || isWhitespace(source.text[start]))
    return null
  const end = Math.min(lineEnd, text.end)
  return [
    { start, end, writtenIndentation: indentation },
    ...(end < text.end ? [{ start: end, end: text.end }] : []),
  ]
}

/**
 * The body stretch initially collected as one atom: from the line break after
 * its id to the line break before the line of `end note`,
 * or null where text other than comments and directives follows the id on
 * its line or `end note` does not start its line.
 */
function findNoteTextStretch(
  source: Source,
  statement: StateNoteStatement,
  endKeyword: Token,
): Atom | null {
  if (statement.state === null) return null
  const headerEnd = lineEndOf(source, statement.state.range[1])
  // The spaces and tabs after a directive that ends the line are dropped
  // (rule 1; docs/state.md, Notes).
  const last = findTriviaBetween(
    source,
    statement.state.range[1],
    headerEnd,
  ).at(-1)
  const start =
    last === undefined ||
    [...source.text.slice(last.range[1], headerEnd)].every(isSpaceOrTab)
      ? headerEnd
      : last.range[1]
  const endLine = lineStartOf(source, endKeyword.range[0])
  if (
    !isOnlyTriviaOrWhitespace(source, statement.state.range[1], headerEnd) ||
    source.text.slice(endLine, endKeyword.range[0]).trim() !== "" ||
    endLine - 1 <= start
  ) {
    return null
  }
  return { start, end: endLine - 1 }
}

/** Whether the text from `start` to `end` is whitespace, comments, and directives. */
function isOnlyTriviaOrWhitespace(
  source: Source,
  start: number,
  end: number,
): boolean {
  return [...textRead(source, start, end)].every(isWhitespace)
}

/**
 * The gap rules of a statement; `inBody` says whether it stands in the body of
 * a composite state or of an alias definition.
 */
function statementRules(
  source: Source,
  statement: StateSimpleStatement | StateBodyStatement,
  inBody: boolean,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  walk(statement, (node) => {
    if (node.type === "StateReference" && node.cssClass !== null) {
      addCssClassRules(source, node.cssClass, rules)
    }
  })
  switch (statement.type) {
    case "StateDirectionStatement":
      return ignoredSemicolonDirectionRules(source, statement)
    case "StateTransitionStatement": {
      const arrow = expectToken(
        findStructuralToken(source, statement.from.range[1]),
        "the arrow of a transition",
      )
      expectValue(arrow, "-->")
      // After an id that a space would make a keyword, the arrow touches
      // both states, as after a number in a sequence diagram
      // (docs/state.md, Arrow spacing).
      const arrowRule = isReadOtherwiseBeforeWhitespace(statement.from)
        ? "none"
        : "space"
      rules.set(arrow.range[0], arrowRule)
      rules.set(statement.to.range[0], arrowRule)
      addDescriptionRules(
        source,
        statement.to,
        statement.label,
        "space",
        inBody,
        rules,
      )
      break
    }
    case "StateDefinitionStatement":
      addDescriptionRules(
        source,
        statement.reference,
        statement.description,
        "none",
        inBody,
        rules,
      )
      break
    case "StateAliasDefinitionStatement": {
      addAliasHeaderRules(source, statement, rules)
      const colon = findFirstColon(source, statement)
      if (statement.body === null && colon !== null) {
        rules.set(colon.range[0], "space")
      }
      if (statement.body !== null) {
        const { opening, closing } = findBodyBraces(source, statement)
        rules.set(opening.range[0], "space")
        const inside =
          statement.body.length === 0
            ? emptyBracesRule(source, opening, closing)
            : undefined
        if (inside !== undefined) rules.set(closing.range[0], inside)
      }
      break
    }
    case "StateCompositeStatement":
      if (statement.body !== null) {
        const { opening, closing } = findBodyBraces(source, statement)
        rules.set(opening.range[0], "space")
        const inside =
          statement.body.length === 0
            ? emptyBracesRule(source, opening, closing)
            : undefined
        if (inside !== undefined) rules.set(closing.range[0], inside)
      }
      break
    case "StatePseudostateDefinitionStatement": {
      // The name before the mark is read without the whitespace at its
      // end, so one space stands before the mark (docs/state.md,
      // Pseudostates).
      const mark = expectToken(
        findTokenEndingBefore(source, statement.range[1]),
        "the mark of a pseudostate",
      )
      rules.set(mark.range[0], "space")
      break
    }
    case "StateAccTitleStatement":
    case "StateAccDescrStatement":
      accessibilityRules(source, statement, rules)
      break
    case "StateClassStatement":
      addClassIdListRules(source, statement.states, rules)
      break
    case "StateFloatingNoteStatement":
      addFloatingNoteRules(source, statement, rules)
      break
    case "StateClassDefStatement":
    case "StateStyleStatement": {
      // One space on each side of a directive before the first style
      // (docs/state.md, Whitespace between tokens).
      const first = statement.styles[0]
      if (first !== null && first !== undefined) {
        rules.set(first.range[0], "space")
      }
      addStyleCommaRules(source, statement, rules)
      break
    }
    default:
      break
  }
  return rules
}

/**
 * Adds the rules of the `,` between the styles of a `classDef` or a `style`
 * statement: none before it and one space after it, as in ER and requirement,
 * except around the commas that `findCommasInKeptRegions` finds.
 * mermaid.js ignores the whitespace around any other `,` in a state diagram,
 * so the Db is the same (docs/state.md, Whitespace between tokens).
 * A statement that `printsStyleCommas` refuses stays as written, as in ER.
 */
function addStyleCommaRules(
  source: Source,
  statement: StateClassDefStatement | StateStyleStatement,
  rules: Map<number, GapRule>,
): void {
  const styles = statement.styles.filter((style) => style !== null)
  if (
    styles.length === 0 ||
    !printsStyleCommas(source, statement, styles) ||
    // `findCommasInKeptRegions` reads no list with an empty style.
    (styles.length !== statement.styles.length &&
      readStyleList(source, statement.type, styles).some(
        (read) => read.startsInKeptRegion,
      ))
  ) {
    return
  }
  const kept = new Set(
    findCommasInKeptRegions(source, statement).map(
      ({ comma }) => comma.range[0],
    ),
  )
  const [from, to] = findStyleListRange(source, statement, styles)
  let previousCommaEnd: number | undefined
  for (const token of findTokensBetween(source, from, to)) {
    if (
      token.value !== "," ||
      !isStructural(source, token) ||
      styles.some(
        ({ range }) => range[0] <= token.range[0] && token.range[1] <= range[1],
      )
    )
      continue
    const [start, end] = token.range
    const followsComma =
      previousCommaEnd !== undefined &&
      findStructuralToken(source, previousCommaEnd)?.range[0] === start
    previousCommaEnd = end
    if (kept.has(start)) continue
    // A `,` touches the style before it, and stands after one space where the
    // style before it is empty; what follows a `,` stands after one space.
    if (start > from) rules.set(start, followsComma ? "space" : "none")
    const next = findStructuralToken(source, end)
    if (next !== undefined && next.range[0] < to)
      rules.set(next.range[0], "space")
  }
}

/**
 * The commas of a `classDef` or `style` statement inside a comment, a `url(`,
 * or parentheses kept for an attribute, each with the offset where the
 * next style starts. The whitespace on both sides stays as written (docs/state.md,
 * Whitespace between tokens). A gap that holds a line break is no gap of the
 * line, and stays with the rules of the statement.
 */
function findCommasInKeptRegions(
  source: Source,
  statement: StateStatement,
): readonly { readonly comma: Token; readonly styleStart: number }[] {
  if (
    statement.type !== "StateClassDefStatement" &&
    statement.type !== "StateStyleStatement"
  ) {
    return []
  }
  const styles = statement.styles.filter((style) => style !== null)
  if (styles.length !== statement.styles.length || styles.length < 2) return []
  const readings = readStyleList(source, statement.type, styles)
  if (readings.length !== styles.length) return []
  const found: { comma: Token; styleStart: number }[] = []
  for (let index = 1; index < styles.length; index++) {
    if (!readings[index].startsInKeptRegion) continue
    const comma = expectToken(
      findStructuralToken(source, styles[index - 1].range[1]),
      "the comma between styles",
    )
    expectValue(comma, ",")
    const gaps = [
      source.text.slice(styles[index - 1].range[1], comma.range[0]),
      source.text.slice(comma.range[1], styles[index].range[0]),
    ]
    if (
      gaps.every(
        (gap) =>
          ![...gap].some((character) => "\n\r\u2028\u2029".includes(character)),
      )
    )
      found.push({ comma, styleStart: styles[index].range[0] })
  }
  return found
}

/**
 * The `,` of a `classDef` or `style` statement before which a U+2028 or U+2029
 * goes away with the spaces there (see `standsBeforeStyleComma`).
 */
function findSpacedStyleCommas(
  source: Source,
  statement: StateStatement,
): ReadonlySet<number> {
  if (
    statement.type !== "StateClassDefStatement" &&
    statement.type !== "StateStyleStatement"
  ) {
    return new Set()
  }
  const commas = statement.styles
    .slice(0, -1)
    .flatMap((style) => (style === null ? [] : [style.range[1]]))
    .map((end) => findStructuralToken(source, end)?.range[0])
    .filter((comma) => comma !== undefined)
  return new Set(
    commas.filter((comma) => standsBeforeStyleComma(source, statement, comma)),
  )
}

/**
 * Adds the rules of the parts of a floating note after its closing quotes:
 * one space before the `as` and before the id, as in an alias definition
 * (docs/state.md, Notes). mermaid.js reads `note "t"as N` as it reads
 * `note "t" as N`, and `as` needs whitespace after it already, so the spaces
 * change nothing it reads. The quotes are kept as written.
 */
function addFloatingNoteRules(
  source: Source,
  statement: StateFloatingNoteStatement,
  rules: Map<number, GapRule>,
): void {
  const asKeyword = expectToken(
    findTokenEndingBefore(source, statement.id?.range[0] ?? statement.range[1]),
    "the `as` of a floating note",
  )
  rules.set(asKeyword.range[0], "space")
  if (statement.id !== null) rules.set(statement.id.range[0], "space")
}

/**
 * Adds the rules of the `,` between the ids of a `class` statement: an id
 * after a `,` stands after one space. The ids end at whitespace before a `,`,
 * and mermaid.js reads the rest as the name of the class, so `class A ,B c` has
 * the one id `A` and stays as written (docs/state.md, Whitespace between
 * tokens).
 */
function addClassIdListRules(
  source: Source,
  states: readonly Identifier[],
  rules: Map<number, GapRule>,
): void {
  for (let index = 1; index < states.length; index++) {
    expectValue(
      expectToken(
        findStructuralToken(source, states[index - 1].range[1]),
        "the `,` between the ids of a `class` statement",
      ),
      ",",
    )
    rules.set(states[index].range[0], "space")
  }
}

/**
 * Adds the rules of the `:` of a description or a label after a state
 * reference: one space after it, except before a `%%` that touches it, which
 * stays touching it outside a body (`inBody`), and also in one where the
 * diagram has a body that some of the versions that count do not open; and
 * before it the space of `colonRule`, none for the description of a state and
 * one for the label of a transition (docs/state.md, Descriptions and labels),
 * except before the `:` after a reference that a space would make a keyword
 * (see `isReadOtherwiseBeforeWhitespace`). A description of only whitespace is
 * a kept stretch (see `findBlankDescriptionStretches`).
 *
 * On a line that holds a `;`, whether whitespace follows the `:` is kept as
 * written. The line rule (common.md, `style` and `classDef` lines) ignores
 * the last `;` of a line where a `:` is followed by text without whitespace
 * up to a `#`, after the text `style`: in `styleA :#f00;`, the `;` is
 * ignored, and a space after the `:` would make it an id.
 */
function addDescriptionRules(
  source: Source,
  reference: StateReference,
  text: Node | null,
  colonRule: GapRule,
  inBody: boolean,
  rules: Map<number, GapRule>,
): void {
  if (text === null) return
  const colon = findStructuralToken(source, reference.range[1])
  if (colon?.value !== ":" || colon.range[0] >= text.range[0]) return
  if (!isReadOtherwiseBeforeWhitespace(reference)) {
    rules.set(colon.range[0], colonRule)
  }
  if (
    findStateSemicolonLines(source).has(lineStartOf(source, colon.range[0]))
  ) {
    return
  }
  // Outside the body of a composite state or of an alias definition,
  // mermaid.js 10.9.8 and 11.7.0 read a `%%` that touches the `:` as the start
  // of a comment, so no space is added between them there, nor anywhere in a
  // diagram with a body that they do not open (docs/state.md, Descriptions and
  // labels).
  const touchesPercents =
    (!inBody || findCommentedRests(source).leavesBodyUnopened) &&
    startsWithTouchingPercents(source, text.range)
  rules.set(text.range[0], touchesPercents ? "none" : "space")
}

/**
 * Adds the rules of the parts of an alias definition before its body or its
 * second description: one space before the string, the `""` after it, `as`,
 * and the id (docs/state.md, Aliases). mermaid.js reads `"d"as A` as it
 * reads `"d" as A`, and `as` needs whitespace after it already, so the
 * spaces change nothing it reads; `asA` is no `as` and is rejected.
 */
function addAliasHeaderRules(
  source: Source,
  statement: StateAliasDefinitionStatement,
  rules: Map<number, GapRule>,
): void {
  const { description, textAfterDescription } = statement
  rules.set(description.range[0], "space")
  if (textAfterDescription !== null) {
    rules.set(textAfterDescription.range[0], "space")
  }
  const asKeyword = expectToken(
    findStructuralToken(source, (textAfterDescription ?? description).range[1]),
    "the `as` of an alias definition",
  )
  rules.set(asKeyword.range[0], "space")
  if (statement.id !== null) rules.set(statement.id.range[0], "space")
}

/**
 * The words that the lexer reads as keywords only when whitespace follows
 * them, as ids otherwise: rules 10, 14 to 17, 19, and 20 of the statement
 * context, of which a composite body tries 14 to 17 and 19 too
 * (diagrams/state.md, The statement context and The composite body
 * context). In a composite body, `scale` and `stateDiagram` are ids also
 * before whitespace, and keeping them touching what follows there changes
 * nothing. In lower case, since the lexer compares them case-insensitively.
 */
const keywordsBeforeWhitespace: ReadonlySet<string> = new Set([
  "scale",
  "classdef",
  "class",
  "style",
  "state",
  "note",
  "statediagram",
])

/**
 * Whether a state reference ends with an id that whitespace after it would
 * make a keyword: `style:#x` is the state `style` with the description
 * `#x`, and in `style :#x` the lexer reads the keyword `style` and a style
 * statement. No space is put after such an id where none is written
 * (docs/state.md, Arrow spacing and Descriptions and labels). The id that
 * ends a reference is its class after `:::` when it has one, which the
 * lexer reads as an id in the same way: `A:::state-->B`.
 */
export function isReadOtherwiseBeforeWhitespace(
  reference: StateReference,
): boolean {
  const last = reference.cssClass ?? reference.state
  return (
    last.type === "Identifier" &&
    keywordsBeforeWhitespace.has(toAsciiLowerCase(last.name))
  )
}
