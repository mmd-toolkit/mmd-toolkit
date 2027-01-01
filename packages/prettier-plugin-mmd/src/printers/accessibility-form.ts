import type { Node, Range, Token } from "@mmd-toolkit/ast"
import { visitorKeys } from "@mmd-toolkit/parser"
import {
  movesFromRightAfterHeader,
  type KeptLines,
  editsChangeSemicolons,
  findSemicolonLines,
  holdsBoxTextAfterBlock,
  writtenReadingOf,
  findEditsOfSplitBefore,
  findLinesWithOwnSemicolons,
  findSemicolonsToLeaveOutOnSplit,
  findLinesEndedBySemicolon,
  holdsOwnSemicolonIn,
  isIgnoredByLineRule,
  findIgnoredByLineRule,
  isLeftOutSemicolon,
  canIgnoreSemicolonBefore,
  isNextToSemicolon,
  nodesAt,
  holdsJoiningRegion,
  lineEndOf,
  lineStartOf,
  printedLineOf,
  findLineFeedAfterDirective,
  printsSeparatorGapAsSpaces,
  joinsTextWithDirectionValue,
  printsBlockAtFirstColumn,
  holdsLineTerminator,
  editsChangeIgnoredSemicolons,
  compareEdits,
  joiningChangesIgnoredSemicolon,
  startsAsComment,
  type PercentDirectionStatement,
  directionValueGap,
  isDirectionPrintedOverLines,
  findKeptSemicolonsReadAfterEdits,
  findBlockClosingEnd,
  findBreaksAroundEmptyBlocks,
  spansLines,
} from "./kept-lines.ts"
import {
  findErPercentDirectionLines,
  gapEndsTildeWord,
} from "./er-kept-lines.ts"
import { findRequirementPercentDirectionLines } from "./requirement-kept-lines.ts"
import type { Positioned } from "./blocks.ts"
import { findStatePercentDirectionLines } from "./state-kept-lines.ts"
import { findFlowchartPercentDirectionLines } from "./flowchart-kept-lines.ts"
import { appendItems, findNodes, readOnce } from "./collections.ts"
import {
  type GraphLayouts,
  type GraphStatement,
  isStyleStatement,
  decideByMembers,
  findMemberEffect,
  readsAsEmptyStatement,
} from "./graph-kept-lines.ts"
import {
  changesMemberLists,
  drawsSemicolonMembers,
} from "./flowchart-clusters.ts"
import { addsCynefinSpaceBefore } from "./cynefin-layout.ts"
import type { Source } from "./source.ts"
import {
  diagramBodiesWithSeparatingSemicolons,
  findDirectiveRangesBetween,
  findFirstIndex,
  findTokenStartingAt,
  findTokensBetween,
  isHeldByComment,
  findTriviaBetween,
  isInlineWhitespace,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  textRead,
} from "./source.ts"
import {
  findStatementAfter,
  holdsStatementAfter,
} from "./accessibility-lines.ts"
import {
  diagramTypesWithJisonAccessibilityLines,
  findKeptTailStart,
  isReadAsAccValueByOlderVersions,
} from "./acc-value-join.ts"
import {
  type TextEdit,
  descriptionBraceRules,
  expectToken,
  findDescriptionOpening,
  layoutCompactEmptyDescriptionBlock,
  spansLinesThatCannotJoin,
} from "./layout.ts"
import { layoutGraphEmptyDescriptionBlock } from "./graph-layout.ts"
import { printedToken } from "./spelling.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { treeviewBoxCharacters } from "./treeview-characters.ts"
import {
  isDroppedBeforeDirectives,
  takesSpaceAfterRewrittenText,
} from "./gap.ts"
import { leadingBlankEdits } from "./statement-rules.ts"
import { blockSemicolonEndedTextEdits, findTextStart } from "./text-runs.ts"

/**
 * The diagram types whose form with the `:` ends the text before a `%%` and
 * reads the rest of the line as a comment, since their grammars are built on
 * the terminal `ACC_DESCR` of the common grammar of mermaid.js. A block reads
 * the `%%` as part of the text, so in these types the two forms differ where
 * the text holds a `%%`, and where a comment follows the block on its line.
 * The other types read the `%%` as part of the text in both forms, and reject
 * a comment after the `}` of a block or take it into the text of the form with
 * the `:`. So do these types for a comment of their own kind that does not
 * start with a `%%` (the four railroad types; see `commentsAfterAllowed`).
 */
const diagramTypesEndingTextAtPercent: ReadonlySet<string> = new Set([
  "architecture",
  "cynefin",
  "gitGraph",
  "info",
  "packet",
  "pie",
  "radar",
  "railroad",
  "railroadAbnf",
  "railroadEbnf",
  "railroadPeg",
  "treeView",
  "treemap",
  "wardley",
])

/**
 * The diagram types whose description is not the text of the block: mermaid.js
 * stores the token as it is written, with the keyword and the braces, so the
 * form with the `:` has another value (docs/compatibility.md, A description
 * block on one line).
 */
const diagramTypesStoringTheToken: ReadonlySet<string> = new Set([
  "eventmodeling",
])

/**
 * The bodies of the diagram types whose lexers read a line with `direction` as
 * the direction of the diagram (`.*direction\s+RL[^\n]*`).
 */
const bodiesReadingDirectionLines: ReadonlySet<string> = new Set([
  "FlowchartDiagram",
  "AgentflowDiagram",
  "ClassDiagram",
  "StateDiagram",
  "ErDiagram",
  "RequirementDiagram",
  "C4Diagram",
  "UsecaseDiagram",
])

/**
 * The characters that end a line in a text that the form with the `:` reads
 * to its end. U+2028 and U+2029 are no such characters: they are characters of
 * the text in both forms.
 */
const lineBreakCharacters = "\n\r"

/**
 * A description block of a diagram type, as far as the conversion reads it:
 * its range, its text, and, in the diagram types whose tree records it,
 * whether it is closed.
 */
interface DescriptionBlock {
  readonly type: string
  readonly range: readonly [number, number]
  readonly closed?: boolean
  readonly value: { readonly range: readonly [number, number] } | null
}

/** Whether a node of the tree is a description block (`accDescr { ... }`). */
function isDescriptionBlock(
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
): statement is DescriptionBlock {
  return (
    statement?.type?.endsWith("AccDescrBlockStatement") === true &&
    "value" in statement &&
    (statement.value === null ||
      (typeof statement.value === "object" && "range" in statement.value)) &&
    (!("closed" in statement) || typeof statement.closed === "boolean")
  )
}

/**
 * The parts of a description block that the conversion to the form with the
 * `:` reads: the tokens, the directives beside the braces, and the text.
 */
interface DescriptionBlockParts {
  readonly keyword: Token
  readonly open: Token
  readonly close: Token
  /** The directives between the keyword and the `{`. */
  readonly beforeBrace: readonly Token[]
  /** The directives between the `{` and the text. */
  readonly beforeText: readonly Token[]
  /** The directives between the text and the `}`. */
  readonly afterText: readonly Token[]
  /** The range of the text, without the whitespace around it. */
  readonly value: Range
}

/**
 * Reads a description block that the form with the `:` can hold, or returns
 * undefined where the statement stays as written (docs/compatibility.md, A
 * description block on one line): the block has a text of one line, with
 * whitespace around it, also a line break (the form with the `:` has the text
 * on the line of the keyword); directives may stand inside the text and beside
 * the braces, and nothing else may. It stays as written where the text has a
 * line break; where it holds a `%%` or a line separator in a diagram type of
 * `diagramTypesEndingTextAtPercent`; where a treeView text holds a character of
 * the drawing of a box; where a line terminator separates the text from the
 * keyword or from the `}` and a diagram type of `bodiesReadingDirectionLines`
 * holds `direction` in it (also split by a directive); and where the block is
 * not closed or has no text, and where the oldest version that counts reads
 * the block as the value of the empty `accTitle:` or `accDescr:` before it
 * (docs/compatibility.md, Accessibility lines that the oldest version reads to
 * the end), and where what follows the block starts with a U+2028 or a U+2029
 * that a comment line follows (see `precedesSeparatorOfCommentLine`). The
 * characters in the `omitted` ranges are not printed (the drawing of a box in a
 * treeView), and count as whitespace.
 *
 * In an ER diagram it also stays where a `~` word would run on over what the
 * form with the `:` takes away (docs/er.md, Multi-line statements and Line
 * separators).
 */
export function readDescriptionBlock(
  source: Source,
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
  omitted: readonly Range[],
): DescriptionBlockParts | undefined {
  if (
    !isDescriptionBlock(statement) ||
    // A rewrite before layout would change what the kept text holds.
    statement.range[0] >= (findKeptTailStart(source) ?? Infinity) ||
    source.verbatimDescriptionLines?.has(
      lineStartOf(source, statement.range[0]),
    ) ||
    isReadAsAccValueByOlderVersions(source, statement) ||
    precedesSeparatorOfCommentLine(source, statement.range[1])
  ) {
    return undefined
  }
  const block = readBlockText(source, statement, omitted)
  // The form with the `:` takes away all that stands between the keyword and
  // the text in one piece, so a `~` word ends there or nowhere, also where each
  // of the two gaps beside the `{` alone holds what ends it. After the text it
  // takes no line break away: what follows the block goes to a line of its own.
  return block !== undefined &&
    (gapEndsTildeWord(source, block.keyword.range[1], block.value[0]) ||
      gapEndsTildeWord(source, block.value[1], block.close.range[0]))
    ? undefined
    : block
}

/**
 * Whether what mermaid.js reads after a block that ends at `end` starts with a
 * U+2028 or a U+2029, as a name of an ER diagram can, and a comment line cuts
 * in right after that character, with nothing but whitespace and directives
 * between: on a line of its own, without the block before it, the character
 * would be removed with the comment line.
 */
function precedesSeparatorOfCommentLine(source: Source, end: number): boolean {
  const next = findTokensBetween(source, end, lineEndOf(source, end)).find(
    (token) => token.type !== "Directive",
  )
  return (
    next !== undefined &&
    isLineSeparator(source.text[next.range[0]]) &&
    holdsJoiningRegion(
      source,
      next.range[0],
      lineEndOf(source, end),
      (region) => region.start <= next.range[0] + 1,
    )
  )
}

/** The description blocks of a diagram, in source order. */
const findDescriptionBlocks = readOnce((diagram) =>
  findNodes(diagram, isDescriptionBlock),
)

/** The ignored `;` immediately after the block, past any directives. */
function ignoredAfterBlock(source: Source, end: number): number | undefined {
  if (source.ignoredSemicolons.size === 0) return undefined
  const next = findTokensBetween(source, end, lineEndOf(source, end)).find(
    (token) => token.type !== "Directive",
  )
  return next?.type === "IgnoredSemicolon" ? next.range[0] : undefined
}

/**
 * Reads the parts of a description block whose text the form with the `:` can
 * hold, as `readDescriptionBlock` states, from its range and its text.
 */
function readBlockText(
  source: Source,
  statement: Omit<DescriptionBlock, "type">,
  omitted: readonly Range[],
): DescriptionBlockParts | undefined {
  if (
    statement.value === null ||
    statement.closed === false ||
    diagramTypesStoringTheToken.has(source.root.diagramType)
  ) {
    return undefined
  }
  const { value } = statement
  const tokens = source.root.tokens.filter(
    (token) =>
      !omitted.some(
        (range) => range[0] <= token.range[0] && token.range[1] <= range[1],
      ),
  )
  // The keyword is the first token of the statement, but for the prefix of a
  // branch in the box of a treeView, which the printer draws again.
  const index = tokens.findIndex(
    (token) => token.range[0] >= statement.range[0] && token.type === "Keyword",
  )
  const end = tokens.findIndex((token) => token.range[1] === statement.range[1])
  const parts = index === -1 || end === -1 ? [] : tokens.slice(index, end + 1)
  const open = parts.findIndex(
    (token, at) => at > 0 && token.type === "Punctuator",
  )
  const close = parts.at(-1)
  const inner = parts.slice(open + 1, -1)

  // Where a `;` separates statements, the form with the `:` drops one that ends
  // it, and a line that the dropped `;` keeps as one is split at a second
  // formatting. So a block that stays after a statement on its line keeps its
  // braces there. One that goes below the header of its line, or to a line of
  // its own, does not.
  const startsItsLine =
    !diagramBodiesWithSeparatingSemicolons.has(source.root.body.type) ||
    movesFromRightAfterHeader(source, statement.range[0]) ||
    findTokensBetween(
      source,
      lineStartOf(source, statement.range[0]),
      statement.range[0],
    ).every((token) => token.type === "Directive") ||
    findEditsOfSplitBefore(source, statement.range[0]) !== undefined

  /**
   * Whether a token is a `;` that the line rule ignores in the block read
   * alone. One that ends the text is one that the form with the `:` holds as a
   * line does; one that the rule ignores for what stands before the block is
   * read on a line of its own.
   */
  function isIgnoredInBlock(token: Token): boolean {
    return (
      startsItsLine &&
      token.type === "IgnoredSemicolon" &&
      isIgnoredByLineRule(source, token.range[0], ...statement.range)
    )
  }

  // A diagram type may put the whitespace around the text, and the line breaks
  // there, into the first and the last token of the text; a token of
  // whitespace only is no text.
  const first = inner.findIndex(
    (token) => token.type === "RawText" && !isBlank(token),
  )
  const last = inner.findLastIndex(
    (token) =>
      (token.type === "RawText" && !isBlank(token)) || isIgnoredInBlock(token),
  )
  const firstToken = inner.findIndex((token) => token.type === "RawText")
  const lastToken = inner.findLastIndex((token) => token.type === "RawText")
  if (
    open < 1 ||
    close === undefined ||
    textOf(source, parts[open]) !== "{" ||
    textOf(source, close) !== "}" ||
    first === -1 ||
    inner.some(
      (token, at) =>
        token.type !== "RawText" &&
        token.type !== "Directive" &&
        !(at === last && isIgnoredInBlock(token)),
    ) ||
    parts.slice(1, open).some((token) => token.type !== "Directive") ||
    inner[firstToken].range[0] !== value.range[0] ||
    inner[lastToken].range[1] !== value.range[1]
  ) {
    return undefined
  }
  const beforeBrace = parts.slice(1, open)
  const beforeText = inner.slice(0, first).filter((token) => !isBlank(token))
  const afterText = inner.slice(last + 1).filter((token) => !isBlank(token))
  if (
    ![
      [parts[0], ...beforeBrace, parts[open], ...beforeText, inner[first]],
      [inner[last], ...afterText, close],
    ].every((run) =>
      run.every(
        (token, at) =>
          at === 0 ||
          isWhitespaceBetween(
            source,
            run[at - 1].range[1],
            token.range[0],
            omitted,
          ),
      ),
    ) ||
    findTriviaBetween(source, statement.range[0], statement.range[1]).some(
      (item) => item.type !== "Directive",
    )
  ) {
    return undefined
  }
  const textRange: Range = [
    inner[first].range[0] +
      textOf(source, inner[first]).length -
      textOf(source, inner[first]).trimStart().length,
    inner[last].range[1] -
      (textOf(source, inner[last]).length -
        textOf(source, inner[last]).trimEnd().length),
  ]
  const spelled = textRead(source, ...textRange)
  // A lexer that reads a whole line starting at its beginning reads a line
  // with `direction` as the direction of the diagram, before or after the rule
  // of `accDescr`, so the form with the `:` reads the description as a
  // direction where the text of the block stood out of the reach of that rule:
  // after a line terminator that is no part of a line (LF, CR, U+2028, U+2029),
  // or with a directive inside the word, which mermaid.js takes away first.
  const gaps = [
    [parts[0].range[1], parts[open].range[0]],
    [parts[open].range[1], textRange[0]],
    [textRange[1], close.range[0]],
  ] as const
  const apart = gaps.some(([from, to]) => keepsLineTerminator(source, from, to))
  const endsAtPercent = diagramTypesEndingTextAtPercent.has(
    source.root.diagramType,
  )
  // A directive that is not closed takes the whitespace after it, line breaks
  // included, so in the form with the `:`, which ends at the line, what follows
  // would go on the line of the text.
  const holdsUnclosedDirective = source.root.directives.some(
    (directive) =>
      !directive.closed &&
      statement.range[0] <= directive.range[0] &&
      directive.range[0] < statement.range[1],
  )
  if (
    holdsLineBreak(spelled) ||
    holdsUnclosedDirective ||
    (apart &&
      bodiesReadingDirectionLines.has(source.root.body.type) &&
      spelled.toLowerCase().includes("direction")) ||
    (joinsTextWithDirectionValue(
      source,
      spelled,
      statement.range[1],
      (offset) => isEmptyStatementInBlock(source, [offset, offset + 1]),
    ) &&
      !printsBlockAtFirstColumn(
        source,
        statement.range[0],
        beforeBrace.length > 0 || beforeText.length > 0,
      )) ||
    (source.root.diagramType === "treeView" &&
      [...spelled].some((character) =>
        treeviewBoxCharacters.includes(character),
      )) ||
    (endsAtPercent &&
      (spelled.includes("\u2028") ||
        spelled.includes("\u2029") ||
        spelled.includes("%%")))
  ) {
    return undefined
  }
  return {
    keyword: parts[0],
    open: parts[open],
    close,
    beforeBrace,
    beforeText,
    afterText,
    value: textRange,
  }
}

/**
 * Whether the form with the `:` can hold a description block, so that without
 * the directives beside its braces it is written on the line of its keyword.
 */
export function isHeldByColonForm(
  source: Source,
  statement: Omit<DescriptionBlock, "type">,
): boolean {
  return readBlockText(source, statement, []) !== undefined
}

/**
 * Whether ending the line at `end` makes the line rule ignore a `;` before the
 * block that ends a statement without styles, as after `B["style:#x"]` or
 * `click A "/u" "style:#x"`, and that it does not ignore on the whole line.
 * The line rule ignores `;` from the end of a run, so one of a run stays read
 * unless it ignores the first. A `;` that directly follows a `style` statement is
 * not decided here (common.md, Style and classDef lines, and docs/flowchart.md,
 * Statements one per line).
 */
function losesSeparatorBefore(
  source: Source,
  [start, limit]: Range,
  [from, end]: Range,
): boolean {
  const tokens = findTokensBetween(source, start, from)
  return tokens.some(
    (token, index) =>
      token.type === "Punctuator" &&
      token.value === ";" &&
      index > 0 &&
      !isNextToSemicolon(source, token.range[0]) &&
      !nodesAt(source, tokens[index - 1].range[0]).some(isStyleStatement) &&
      isIgnoredByLineRule(source, token.range[0], start, end) &&
      !isIgnoredByLineRule(source, token.range[0], start, limit),
  )
}

/**
 * Where to break the line after a block rewritten before layout, "trivia"
 * if nothing else is read on the line, or undefined to leave it for layout.
 * Where the closing `end` moves, the ignored `;` stays with the description
 * (docs/flowchart.md, Statements one per line, and docs/agentflow.md,
 * Kept lines). `findBreakAfterStatement` asks it too, also for an ER attribute
 * block, whether text that starts with `%%` leaves the line.
 */
export function followingOf(
  source: Source,
  statement: Node,
  kept: KeptLines | undefined,
  semicolon: number | undefined,
  percentLines: ReadonlySet<number> | undefined,
  leavesSemicolonsOut = false,
): number | "trivia" | undefined {
  const end = statement.range[1]
  const line = lineStartOf(source, end - 1)
  if (!holdsStatementAfter(source, end)) {
    return commentsAfterAllowed(source, end) ? "trivia" : undefined
  }
  // A C4 diagram keeps its block here, but for a split that leaves a `;` out.
  if (source.root.diagramType === "c4" && !leavesSemicolonsOut) return undefined
  if (holdsBoxTextAfterBlock(source, line)) return undefined
  if (isFollowedByBoundPercentText(source, end)) return undefined
  const { first: start, end: limit } = printedLineOf(source, end - 1, { kept })
  const closingMoves = limit < lineEndOf(source, end)
  if (kept?.joined.has(line) && semicolon !== undefined) {
    return closingMoves &&
      textRead(source, end, limit).trim() === "" &&
      commentsAfterAllowed(source, end)
      ? limit
      : undefined
  }
  if (
    kept?.joined.has(line) &&
    losesSeparatorBefore(source, [start, limit], statement.range)
  )
    return undefined
  // A direction statement that stays on its line would be a comment on the
  // next one (docs/er.md, docs/requirement.md, and docs/state.md, Statements
  // one per line).
  if ((percentLines ?? percentLinesOf(source)).has(line)) return undefined
  if (
    (leavesSemicolonsOut || !findLinesWithOwnSemicolons(source).has(line)) &&
    !findLinesEndedBySemicolon(source).has(line)
  )
    return end
  // Propose a break if the part before the closing can split on its own.
  // rewriteDescriptionBlocks checks the line rule on the resulting lines.
  return closingMoves && !holdsOwnSemicolonIn(source, start, limit)
    ? end
    : undefined
}

/**
 * One space in place of the whitespace that holds a line break, from `from` to
 * `to`, where nothing but whitespace and directives stands: the directives, and
 * the line breaks inside them, stay as written.
 */
function lineBreakSpaceEdits(source: Source, [from, to]: Range): TextEdit[] {
  const edits: TextEdit[] = []
  let start = from
  for (const [end, next] of [
    ...findDirectiveRangesBetween(source, from, to),
    [to, to],
  ]) {
    if (holdsLineBreak(source.text.slice(start, end)))
      edits.push({ range: [start, end], replacement: " " })
    start = next
  }
  return edits
}

/**
 * The text that follows `offset` on its line and starts with `%%`: the
 * direction statement that it is, `null` where it is none, such as a node
 * `%%a`, or `undefined` where no such text follows.
 */
function percentFollowerOf(
  source: Source,
  offset: number,
): Node | null | undefined {
  const next = findTokensBetween(
    source,
    offset,
    lineEndOf(source, offset),
  ).find((token) => token.type !== "Directive")
  const follower = textRead(source, offset, lineEndOf(source, offset)).trim()
  if (next === undefined || !startsAsComment(follower)) return undefined
  return (
    nodesAt(source, next.range[0]).find((node) =>
      node.type.endsWith("DirectionStatement"),
    ) ?? null
  )
}

/**
 * `statement` where it is a direction statement of an ER, a requirement, or a
 * state diagram whose lines the printer joins.
 */
function joinedDirection(
  source: Source,
  statement: Node,
): PercentDirectionStatement | undefined {
  if (
    statement.type !== "ErDirectionStatement" &&
    statement.type !== "RequirementDirectionStatement" &&
    statement.type !== "StateDirectionStatement"
  )
    return undefined
  return isDirectionPrintedOverLines(source, statement) ? undefined : statement
}

/**
 * Whether the text that follows `offset` on its line starts with `%%` and no
 * line of its own can take it: it is no direction statement, such as a node
 * `%%a`, which would be a comment there, or it is one whose lines are not
 * joined, of which only the first would be the comment.
 */
function isFollowedByBoundPercentText(source: Source, offset: number): boolean {
  const follower = percentFollowerOf(source, offset)
  if (follower === undefined) return false
  return (
    follower === null ||
    (holdsLineBreak(textRead(source, ...follower.range)) &&
      joinedDirection(source, follower) === undefined)
  )
}

/** The `%%` lines of each diagram that stay as written, found once. */
const percentLinesBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The lines of the direction statements of the diagram that stay as written.
 * Finding them asks questions that depend on them, such as whether an empty ER
 * attribute block stays over several lines, also through the line rules that
 * every diagram type shares. So an ER, a requirement, and a state diagram find
 * them on a copy of the source, where no line is held yet
 * (`Source.holdsNoPercentLines`): what is cached for the source itself reads
 * only the lines that are found. A flowchart finds its own without asking for
 * them.
 */
function percentLinesOf(source: Source): ReadonlySet<number> {
  if (source.holdsNoPercentLines === true) return new Set()
  let lines = percentLinesBySource.get(source)
  if (lines === undefined) {
    lines = findPercentLines(
      source.root.body.type === "FlowchartDiagram"
        ? source
        : { ...source, holdsNoPercentLines: true },
    )
    percentLinesBySource.set(source, lines)
  }
  return lines
}

/** `percentLinesOf`, read off the diagram. */
function findPercentLines(source: Source): ReadonlySet<number> {
  switch (source.root.body.type) {
    case "FlowchartDiagram":
      return findFlowchartPercentDirectionLines(source)
    case "ErDiagram":
      return findErPercentDirectionLines(
        source,
        findLinesSplitAfterBlocks(source),
      )
    case "RequirementDiagram":
      return findRequirementPercentDirectionLines(
        source,
        findLinesSplitAfterBlocks(source),
      )
    case "StateDiagram":
      return findStatePercentDirectionLines(
        source,
        findLinesSplitAfterBlocks(source),
      )
    default:
      return new Set()
  }
}

/**
 * The accessibility description `accDescr: text` that stands for a statement
 * `accDescr { text }`, or undefined where the statement stays as written
 * (docs/compatibility.md, A description block on one line). mermaid.js reads
 * the two forms the same, and the examples in its documentation use the form
 * with the `:` for a text of one line and never the block on one line. The
 * block is read by `readDescriptionBlock`. A directive before the `{` or
 * between the `{` and the text needs the colon before layout, so that the
 * rules of the diagram type print the whitespace next to the directive
 * (see `prepareDescriptionBlocksAndCynefinLines`).
 *
 * A stretch can keep a following statement on the same line, or join a
 * multiline block to earlier statements. Neither affects the choice of
 * braces for an ignored `;` on a single line. The block and the gap after
 * it both read that choice from the source.
 */
export function printAccessibilityLine(
  source: Source,
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
  omitted: readonly Range[] = [],
  stretch?: { readonly start: number; readonly keepsFollowing: boolean },
): string | undefined {
  const block = readDescriptionBlock(source, statement, omitted)
  if (
    block === undefined ||
    statement === undefined ||
    block.beforeBrace.length > 0 ||
    block.beforeText.length > 0 ||
    (stretch?.keepsFollowing &&
      holdsStatementAfter(source, statement.range[1])) ||
    holdsKeptSemicolonAfter(source, statement.range[1]) ||
    !commentsAfterAllowed(source, statement.range[1])
  ) {
    return undefined
  }
  // Keep the block where joining its lines changes the ignored `;` or the
  // end of its last line. Include only preceding statements that stay on its
  // printed line, since the line rule reads them too (docs/compatibility.md,
  // A description block on one line).
  if (
    spansLinesThatCannotJoin(
      source,
      stretch?.start ?? statement.range[0],
      statement.range[1],
      {
        ignoresTrivia: true,
      },
    )
  ) {
    return undefined
  }
  if (
    dropsSeparatorThatTheLineRuleReads(
      source,
      statement.range,
      stretch?.start ?? statement.range[0],
      printedColonEdits(source, block),
    )
  ) {
    return undefined
  }
  return printColonForm(source, block)
}

/** The printed colon form of a block, without what follows its `}`. */
function printColonForm(source: Source, block: DescriptionBlockParts): string {
  let text = printedToken(source, block.keyword)
  let from = block.keyword.range[1]
  for (const { range, replacement } of printedColonEdits(source, block)) {
    text += source.text.slice(from, range[0]) + replacement
    from = range[1]
  }
  return text
}

/**
 * Whether the line rule, reading `range` without what follows it, ignores a
 * `;` there that it reads as written: the one before an ignored `;` that ends
 * the text of a block, once that `;` is dropped (docs/flowchart.md,
 * Semicolons).
 */
function ignoresReadSemicolonWithout(source: Source, range: Range): boolean {
  return findIgnoredByLineRule(source, range).some(
    (semicolon) => !source.ignoredSemicolons.has(semicolon),
  )
}

/**
 * The printed colon form, as edits of the gaps so that the line rule still
 * sees each directive and semicolon at its source offset. A treemap can keep
 * its body as written, so its rewritten blocks need this spacing even when
 * there is no later layout (docs/treemap.md, Semicolons).
 */
function printedColonEdits(
  source: Source,
  block: DescriptionBlockParts,
): TextEdit[] {
  const edits: TextEdit[] = []
  let from = block.keyword.range[1]
  // The directives before the colon take one space before the first of them
  // and touch the colon.
  for (const [index, directive] of block.beforeBrace.entries()) {
    const replacement = index === 0 ? " " : ""
    edits.push({ range: [from, directive.range[0]], replacement })
    from = directive.range[1]
  }
  const start = block.beforeText[0]?.range[0] ?? block.value[0]
  edits.push({ range: [from, start], replacement: ": " })
  if (block.beforeText.length > 0) {
    const textStart = findTextStart(
      source,
      [start, block.value[1]],
      isSpaceOrTab,
    )
    appendItems(edits, leadingBlankEdits(source, textStart, " "))
  }
  // A text that a `;` that the line rule ignores ends is printed as that of a
  // line is (see `blockSemicolonEndedTextEdits`), and the `;` is left out where
  // a line leaves it out: where a `;` separates statements, a line drops the
  // one that ends it (docs/flowchart.md, Semicolons), and every diagram type
  // drops the one that `isLeftOutSemicolon` names.
  const ending = blockSemicolonEndedTextEdits(
    source,
    block.value[0],
    block.value[0],
    block.value[1],
  )
  const last = block.value[1] - 1
  const lineStart = block.keyword.range[0]
  // As on a line, a `;` that a comment follows stays.
  const end = block.close.range[1]
  const isCommented = findTriviaBetween(
    source,
    end,
    findStatementAfter(source, end) ?? lineEndOf(source, end),
  ).some((item) => item.type !== "Directive")
  const leavesOutSemicolon =
    !isCommented &&
    source.ignoredSemicolons.has(last) &&
    ((diagramBodiesWithSeparatingSemicolons.has(source.root.body.type) &&
      block.afterText.length === 0 &&
      !isNextToSemicolon(source, last) &&
      !ignoresReadSemicolonWithout(source, [lineStart, last]) &&
      !canIgnoreSemicolonBefore(source, lineStart, last)) ||
      isLeftOutSemicolon(source, lineStart, last, lineStart))
  if (leavesOutSemicolon)
    ending.push({ range: [last, last + 1], replacement: "" })
  appendItems(
    edits,
    ending.toSorted((first, second) => first.range[0] - second.range[0]),
  )
  // A trailing directive keeps one space where there was whitespace. The
  // first takes one also where it touches the text in a diagram type that
  // spaces it at the end of a line.
  from = block.value[1]
  for (const [index, token] of block.afterText.entries()) {
    const space =
      isWhitespace(source.text[token.range[0] - 1]) ||
      (index === 0 &&
        takesSpaceAfterRewrittenText(source, token, leavesOutSemicolon))
    edits.push({ range: [from, token.range[0]], replacement: space ? " " : "" })
    from = token.range[1]
  }
  edits.push({ range: [from, block.close.range[1]], replacement: "" })
  return edits
}

/**
 * Whether a `;` that stays on the line follows the block that ends at `end`,
 * with only a comment or a directive after it on the line: the `;` is no `;` that
 * the line rule of mermaid.js ignores, the printer prints it with what follows,
 * and the form with the `:` would read it as a character of the text, which
 * changes the description (docs/compatibility.md, A description block on one
 * line). A `;` that a statement after the block holds is not on the line of the
 * block: that statement is printed on a line of its own, with its `;`.
 */
function holdsKeptSemicolonAfter(source: Source, end: number): boolean {
  const lineEnd = lineEndOf(source, end)
  const following = source.root.tokens.find(
    (token) =>
      end <= token.range[0] &&
      token.range[0] < lineEnd &&
      token.value !== ";" &&
      token.type !== "Directive",
  )
  const limit = following?.range[0] ?? lineEnd
  return source.root.tokens.some(
    (token) =>
      token.value === ";" &&
      end <= token.range[0] &&
      token.range[1] <= limit &&
      !source.ignoredSemicolons.has(token.range[0]) &&
      !isDroppedBeforeDirectives(source, token.range[0]) &&
      findTriviaBetween(source, token.range[1], lineEnd).length > 0 &&
      findStatementAfter(source, token.range[1]) === undefined &&
      !isEmptyStatementInBlock(source, token.range),
  )
}

/**
 * The ranges of the empty statements that stand deeper than the body of the
 * diagram, found once for a diagram, as a run of `;` asks for each of them.
 */
const findEmptyStatementsInBlocks = readOnce((diagram) => {
  const ranges = new Set<string>()

  /** Looks for the empty statements below `node`, whose depth is `depth`. */
  function visit(node: Node, depth: number): void {
    if (depth > 1 && node.type.endsWith("EmptyStatement"))
      ranges.add(String(node.range))
    for (const key of visitorKeys[node.type]) {
      const value = (node as unknown as Record<string, unknown>)[key]
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child !== null && child !== undefined)
          visit(child as Node, depth + 1)
      }
    }
  }

  visit(diagram, 0)
  return ranges
})

/**
 * Whether the `;` at `range` is an empty statement of a block that the printer
 * prints as a statement on a line of its own, where a `;` member draws, so that
 * it stays no `;` on the line of the description block. Elsewhere, as in the
 * body of the diagram, the empty statement is dropped, and the `;` stays with
 * the line.
 */
export function isEmptyStatementInBlock(source: Source, range: Range): boolean {
  return (
    findEmptyStatementsInBlocks(source.root.body).has(String(range)) &&
    drawsSemicolonMembers(source)
  )
}

/**
 * Whether the comments that follow a block on its line leave the form with the
 * `:` the same: there are none, or the diagram type ends the text of the form
 * with the `:` before a `%%` and they start with a `%%`. A comment of another
 * kind in such a diagram type (the `; c` of an ABNF diagram, the `# c` of a
 * PEG diagram, the `(* c *)` of an EBNF diagram, and the comment that opens
 * with a slash and an asterisk in a railroad and an EBNF diagram) is part of
 * the text of the form with the `:`.
 */
function commentsAfterAllowed(source: Source, end: number): boolean {
  const endsTextAtPercent =
    diagramTypesEndingTextAtPercent.has(source.root.diagramType) &&
    !diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)
  // The comments after a statement that follows the block on its line stay
  // with that statement, which goes to a line of its own.
  return findTriviaBetween(
    source,
    end,
    findStatementAfter(source, end) ?? lineEndOf(source, end),
  ).every(
    (item) =>
      item.type === "Directive" ||
      textRead(source, ...item.range) === "" ||
      (endsTextAtPercent && source.text.startsWith("%%", item.range[0])),
  )
}

/**
 * A U+2028 or U+2029 ends a part of the line for the line rule, and one that
 * the form with the `:` drops, as between the `{` and the text, would let the
 * rule read the text with what stands before it. Whether the `edits` of the
 * block at `range`, on the printed line from `start`, do that.
 */
function dropsSeparatorThatTheLineRuleReads(
  source: Source,
  range: readonly [number, number],
  start: number,
  edits: readonly TextEdit[],
): boolean {
  const written = source.text.slice(...range)
  return (
    (written.includes("\u2028") || written.includes("\u2029")) &&
    editsChangeIgnoredSemicolons(source, start, edits)
  )
}

/**
 * The diagram types with a block printed in the `:` form whose grammar reads
 * only spaces and tabs between the keyword of a description and its `:`. The
 * others with such a block read a line break there.
 */
const bodyTypesEndingKeywordLineAtColon: ReadonlySet<string> = new Set([
  "ArchitectureDiagram",
  "CynefinDiagram",
  "GitgraphDiagram",
  "InfoDiagram",
  "PacketDiagram",
  "PieDiagram",
  "RadarDiagram",
  "RailroadDiagram",
  "TreemapDiagram",
  "TreeviewDiagram",
  "UsecaseDiagram",
  "WardleyDiagram",
])

/** The colon spelling on a joined line or in the text read before layout. */
interface DescriptionForm {
  readonly edits: TextEdit[]
  readonly print: "rewrite" | "joined" | "defer"
  readonly split?: number
  /** Whether the split is one that may leave a `;` of the line out. */
  readonly leavesSemicolonsOut?: boolean
  readonly semicolon?: number
}

/**
 * Whether the line rule ignores, on the printed line `[from, to)`, the `;` of
 * an empty statement `last` that ends it after the description block
 * `statement`: spacing an earlier statement, or moving the closing off the
 * line, can make it do so. `undefined` where it does not. Use the gaps left by
 * the layout and print the colon directly, as `colonForm`, where the block has
 * one. A comment after the `;` would enter the text (docs/flowchart.md,
 * Statements one per line, and docs/agentflow.md, Kept lines).
 */
export function printDescriptionBeforeSemicolon(
  source: Source,
  statement: Positioned | undefined,
  last: Positioned | undefined,
  editsBefore: GraphLayouts<GraphStatement>["editsBefore"],
  [from, to]: Range,
): { readonly colonForm: string | undefined } | undefined {
  if (
    (last?.type !== "FlowchartEmptyStatement" &&
      last?.type !== "AgentflowEmptyStatement") ||
    !isDescriptionBlock(statement)
  )
    return undefined
  const start = statement.range[0]
  if (last.range[0] >= to || textRead(source, last.range[1], to).trim() !== "")
    return undefined
  const read = readDescriptionBlock(source, statement, [])
  const block =
    read?.beforeBrace.length === 0 && read.beforeText.length === 0
      ? read
      : undefined
  if (
    !isIgnoredByLineRule(source, last.range[0], from, to, [
      ...editsBefore(source, start),
      ...(block === undefined ? [] : colonEdits(source, block)),
    ])
  )
    return undefined
  return {
    colonForm: block === undefined ? undefined : printColonForm(source, block),
  }
}

/**
 * The `;` that the line rule ignores after the description block `statement`,
 * which keeps its braces over several lines, where only spaces and tabs follow
 * it up to `end`, the closing of the enclosing block, which moves off the line.
 * It then ends the printed line and is dropped, as where the closing is written
 * on a later line. It stays where its line holds another `;`: after `style:#`,
 * the line rule would ignore that one instead (docs/compatibility.md, A
 * description block on one line).
 */
export function findSemicolonBeforeMovedClosing(
  source: Source,
  statement: Positioned,
  end: number,
): Range | undefined {
  if (
    !isDescriptionBlock(statement) ||
    !holdsLineBreak(textRead(source, statement.range[0], statement.range[1]))
  )
    return undefined
  const semicolon = ignoredAfterBlock(source, statement.range[1])
  if (
    semicolon === undefined ||
    source.text.slice(semicolon + 1, end).trim() !== "" ||
    textRead(source, lineStartOf(source, semicolon), semicolon).includes(";")
  )
    return undefined
  return [semicolon, semicolon + 1]
}

/**
 * Choose the colon form together with the line break it entails. A directive
 * before the text or a closing that moves needs the colon before layout. An
 * ordinary block takes the colon in layout, only at the end of its stretch
 * (docs/compatibility.md, A description block on one line). A block over
 * several lines whose text is on one line needs it too where the line rule
 * ignores the `;` after it and no directive or comment follows that `;`: the
 * line of its `}` decides.
 */
export function descriptionFormOf(
  source: Source,
  statement: Node,
  start: number,
  kept: KeptLines | undefined,
  percentLines?: ReadonlySet<number>,
): DescriptionForm | undefined {
  const block = readDescriptionBlock(source, statement, [])
  if (block === undefined) return undefined
  const directive = block.beforeBrace.length > 0 || block.beforeText.length > 0
  const semicolon = ignoredAfterBlock(source, statement.range[1])
  const overLines = holdsLineBreak(
    readOnOneLine(source, block, statement.range, percentLines),
  )
  const endsBare =
    semicolon !== undefined &&
    findTriviaBetween(source, semicolon, lineEndOf(source, semicolon))
      .length === 0
  // The rewrite joins the lines of the block. Where the statements before it on
  // the line would then change which `;` the line rule ignores, as after one
  // that holds `style:#`, the line is broken before the block.
  const [from, end] = statement.range
  const joiningChanges =
    directive &&
    joiningChangesIgnoredSemicolon(source, lineStartOf(source, from), end)
  // A line that is kept for a `;` before the block keeps a line break before a
  // directive, so nothing joins the statements before the block and no break is
  // added. Where the `:` cannot follow that break, the block stays as written.
  const keepsBreak =
    joiningChanges &&
    block.beforeBrace.some((node, index) =>
      source.text
        .slice(
          (block.beforeBrace[index - 1] ?? block.keyword).range[1],
          node.range[0],
        )
        .includes("\n"),
    ) &&
    joiningChangesIgnoredSemicolon(source, from, end)
  const staysKept =
    keepsBreak && bodyTypesEndingKeywordLineAtColon.has(source.root.body.type)
  // A line that the line rule reads is split after a block too, where the
  // `;` that it then reads can be left out (docs/compatibility.md, Lines that
  // hold a `;`). A graph decides this with its members.
  const leavesSemicolonsOut =
    kept === undefined &&
    findLinesWithOwnSemicolons(source).has(lineStartOf(source, from)) &&
    holdsStatementAfter(source, end)
  if (
    (directive || semicolon !== undefined || leavesSemicolonsOut) &&
    (!overLines || (!directive && endsBare)) &&
    !staysOnTimelineHeaderLine(source, statement) &&
    !staysKept
  ) {
    // Layout handles a block on its own line. Still check the separator
    // on the preceding line, and record a verbatim line even for the part
    // before a graph header (for example, a style ending in a no-break space).
    if (
      semicolon !== undefined &&
      (kept?.verbatim.has(start) ||
        (!directive &&
          !(kept?.joined ?? findSemicolonLines(source)).has(
            overLines ? lineStartOf(source, statement.range[1] - 1) : start,
          ) &&
          !keepsSemicolonAfterBreak(source, kept, start, semicolon)))
    )
      return { edits: [], print: "defer", semicolon }
    const following = followingOf(
      source,
      statement,
      kept,
      semicolon,
      percentLines,
      leavesSemicolonsOut,
    )
    if (following === undefined) return undefined
    let edits = colonEdits(source, block)
    if (joiningChanges && !keepsBreak) {
      // The added line break takes the place of the blanks before the block.
      let gapStart = from
      while (isSpaceOrTab(source.text[gapStart - 1])) gapStart--
      edits.unshift({ range: [gapStart, from], replacement: "\n" })
    }
    if (
      dropsSeparatorThatTheLineRuleReads(source, statement.range, start, edits)
    ) {
      // On a line that is split, the rewrite, which is read again, takes the
      // line break that parts the block from what precedes it.
      const splitEdits = findEditsOfSplitBefore(source, from)
      if (
        !splitEdits ||
        dropsSeparatorThatTheLineRuleReads(source, statement.range, from, edits)
      )
        return undefined
      edits = [
        ...splitEdits,
        { range: [from, from], replacement: "\n" },
        ...edits,
      ]
    }
    if (following === "trivia")
      return { edits, print: directive ? "rewrite" : "joined", semicolon }
    edits.push({ range: [following, following], replacement: "\n" })
    // A `%% direction` line over several lines is joined here: read again from
    // a line of its own, only its first line would be the comment.
    const follower = percentFollowerOf(source, following)
    const direction = follower && joinedDirection(source, follower)
    if (direction)
      appendItems(
        edits,
        lineBreakSpaceEdits(source, directionValueGap(source, direction)),
      )
    return {
      edits,
      print: "rewrite",
      split: following,
      leavesSemicolonsOut,
      semicolon,
    }
  }
  if (
    !kept?.joined.has(start) ||
    printAccessibilityLine(source, statement, [], {
      start,
      keepsFollowing: true,
    }) === undefined
  )
    return undefined
  return { edits: colonEdits(source, block), print: "joined" }
}

/**
 * Whether the colon of `block`, left to the layouts, would have the line rule
 * read the `;` after an earlier block of the line, which the layout of that
 * block takes for ignored: the block is then written with the colon before
 * layout (docs/flowchart.md, Statements one per line). `spacing` holds what the
 * layouts change before the block, and `colon` what the colon changes. Where
 * the spacing changes what the rule reads, both are left to the layouts, which
 * judge them together.
 */
function readsSemicolonAfterEarlierBlock(
  source: Source,
  block: Node,
  spacing: readonly TextEdit[],
  colon: readonly TextEdit[],
): boolean {
  const [start] = block.range
  const line = lineStartOf(source, start)
  const read = findKeptSemicolonsReadAfterEdits(source, line, colon)
  if (read.length === 0) return false
  const spacedRead = findKeptSemicolonsReadAfterEdits(source, line, [
    ...spacing,
    ...colon,
  ])
  if (spacedRead.join() !== read.join()) return false
  const blocks = findDescriptionBlocks(source.root)
  return blocks
    .slice(
      findFirstIndex(blocks, ({ range }) => range[1] > line),
      findFirstIndex(blocks, ({ range }) => range[1] > start),
    )
    .some((earlier) => {
      const semicolon = ignoredAfterBlock(source, earlier.range[1])
      return semicolon !== undefined && read.includes(semicolon)
    })
}

const splitAfterBlocksBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The lines of an ER or a requirement diagram that `rewriteDescriptionBlocks`
 * would break after a description block, were no line held for its `direction`.
 * A `%% direction` statement on such a line does not stay on it, so it does not
 * count among those that keep the direction when the rewriting decides which
 * line to hold (see `findPercentDirectionLines`).
 */
function findLinesSplitAfterBlocks(source: Source): ReadonlySet<number> {
  let lines = splitAfterBlocksBySource.get(source)
  if (lines !== undefined) return lines
  const split = new Set<number>()
  forEachNode(source.root.body, (node) => {
    if (!isDescriptionBlock(node)) return
    const line = lineStartOf(source, node.range[0])
    const form = descriptionFormOf(source, node, line, undefined, new Set())
    if (form?.split !== undefined) split.add(line)
  })
  lines = split
  splitAfterBlocksBySource.set(source, lines)
  return lines
}

/**
 * Whether `start`, where an earlier block ends the line early, is inside a kept
 * line of a graph and the line rule still ignores `semicolon` on the part from
 * there, so that the block is rewritten as on a kept line of its own.
 */
function keepsSemicolonAfterBreak(
  source: Source,
  kept: KeptLines | undefined,
  start: number,
  semicolon: number,
): boolean {
  const line = lineStartOf(source, start)
  return (
    start !== line &&
    kept?.joined.has(line) === true &&
    isIgnoredByLineRule(source, semicolon, start)
  )
}

/**
 * The edits of the colon spelling, leaving directives in their written
 * order. The line rule reads through them (common.md, Directives).
 */
function colonEdits(source: Source, block: DescriptionBlockParts): TextEdit[] {
  if (source.root.body.type === "TreemapDiagram")
    return printedColonEdits(source, block)
  let gapStart = block.open.range[0]
  while (isWhitespace(source.text[gapStart - 1])) gapStart--
  let textStart = block.open.range[1]
  while (isWhitespace(source.text[textStart])) textStart++
  let textEnd = block.close.range[0]
  while (isWhitespace(source.text[textEnd - 1])) textEnd--
  // A Langium grammar reads only spaces and tabs between the keyword and the
  // `:`, so the line feed that is joined after a directive there, and other
  // whitespace on the line before a directive, are written as a space. A line
  // feed that the other grammars read there stays for the layout to decide.
  const endsAtColon = bodyTypesEndingKeywordLineAtColon.has(
    source.root.body.type,
  )
  const edits: TextEdit[] = []
  let from = block.keyword.range[1]
  for (const directive of block.beforeBrace) {
    const gap = [...source.text.slice(from, directive.range[0])]
    if (
      gap.every(isWhitespace) &&
      ((endsAtColon && gap.includes("\n")) ||
        (gap.every(isInlineWhitespace) &&
          !gap.every((character) => isSpaceOrTab(character))))
    )
      edits.push({ range: [from, directive.range[0]], replacement: " " })
    from = directive.range[1]
  }
  return [
    ...edits,
    { range: [gapStart, textStart], replacement: ": " },
    { range: [textEnd, block.close.range[1]], replacement: "" },
  ]
}

/** Spacing to compare for a line and the part to write before layout. */
export interface DescriptionLine {
  readonly spacing: TextEdit[]
  readonly rewrites: TextEdit[]
  /** Start of the current printed line, advanced at each planned break. */
  start: number
  /** Up to where the `;` of the printed lines are decided in `rewrites`. */
  decided: number
  /** The ignored `;` after a block and whether it must stay ignored. */
  semicolon?: { offset: number; mustStayIgnored: boolean }
}

/**
 * Adds to the rewrites of a line what else changes up to `to` on the printed
 * line that ends at `lineEnd`, where the source line has been split before it.
 * Each `;` is decided once, on the printed line that it stands on, so the
 * rewrites of a line stay in source order.
 */
export function decideSemicolons(
  source: Source,
  changes: DescriptionLine,
  to: number,
  lineEnd: number,
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): void {
  const { start, decided } = changes
  appendItems(
    changes.rewrites,
    editsOnSplitLine?.(source, start, decided, to, lineEnd) ?? [],
  )
}

/**
 * Records what a block of the line from `line` does before layout: the ignored
 * `;` after it and, where it takes its `:` then, its edits, with the `;` of the
 * printed line that it ends.
 */
export function addBlockRewrite(
  source: Source,
  line: number,
  changes: DescriptionLine,
  block: Node,
  form: DescriptionForm,
  editsOnSplitLine: GraphLayouts<GraphStatement>["editsOnSplitLine"],
): void {
  if (form.semicolon !== undefined) {
    // A block printed alone normally leaves its separator to layout. When
    // splitting a line kept by a `;`, check that the line rule still ignores
    // it after the split: it could become a member of the enclosing block.
    changes.semicolon = {
      offset: form.semicolon,
      mustStayIgnored:
        form.print !== "defer" ||
        (changes.start !== line &&
          findSemicolonLines(source, writtenReadingOf(source)).has(line)),
    }
  }
  if (form.print !== "rewrite") return
  // The `;` before the block stand on the printed line that ends where the
  // block splits it, or with the source line.
  decideSemicolons(
    source,
    changes,
    block.range[0],
    form.split ?? lineEndOf(source, line),
    editsOnSplitLine,
  )
  appendItems(changes.rewrites, form.edits)
  changes.decided = form.split ?? block.range[1]
  if (form.split !== undefined) changes.start = form.split
}

/**
 * Only the body of a hidden form can take a `;` without changing its extent.
 * Read through common removals, which can split the marks themselves. A YAML
 * opener ends with a line break and its closer starts a line
 * (diagrams/cynefin.md, Native hidden forms and EOL, and docs/cynefin.md,
 * Semicolons).
 */
function inCynefinHiddenBody(source: Source, offset: number): boolean {
  const [node] = nodesAt(source, offset)
  if (node?.type !== "CynefinIgnoredText") return false
  const before = textRead(source, node.range[0], offset)
  const after = textRead(source, offset + 1, node.range[1])
  return node.kind === "directive"
    ? before.startsWith("%%{") && after.endsWith("}%%")
    : holdsLineBreak(before) && holdsLineBreak(after)
}

/**
 * Decide which description blocks to rewrite and which lines to keep as
 * written, including cynefin lines without a block. The forms are decided
 * before rewriting any blocks, and the line rule is checked on each
 * resulting line. A break can both expose a trailing `;` to the description
 * and hide the separator of a preceding style (docs/flowchart.md, Statements
 * one per line).
 *
 * `graph` gives the kept lines of a graph and the spacing of its layouts,
 * which the caller takes from the printer of the diagram type.
 *
 * Return the starts of the verbatim lines in both texts: a rewrite earlier
 * in the diagram moves them, and the parser can decline the rewritten text.
 *
 * The members are judged on `source` as it is, so the parser calls this again
 * on the rewritten text while a line stays unsplit for them.
 */
export function prepareDescriptionBlocksAndCynefinLines(
  source: Source,
  graph:
    | Pick<
        GraphLayouts<GraphStatement>,
        | "keptLines"
        | "editsBefore"
        | "editsOnSplitLine"
        | "blockKeptLines"
        | "addedMembers"
        | "addedBreaks"
        | "changesSemicolons"
        | "bracedLines"
      >
    | undefined,
): {
  text: string | undefined
  verbatim: ReadonlyMap<number, number>
  /** Whether the members keep a line from being split. */
  keptByMembers: boolean
  /** Whether a part of a line is left to be judged on a line of its own. */
  deferred: boolean
} {
  const { body } = source.root
  const checkCynefinGaps =
    body.type === "CynefinDiagram" && source.ignoredSemicolons.size > 0
  const lines = new Map<number, DescriptionLine>()
  let kept: KeptLines | undefined

  /**
   * By the last line of a graph's block written over lines that is split after
   * it: where the part that moves to a line of its own starts. The kept lines,
   * the members, and the braces of that part are judged when the rewritten
   * text is read again, since they depend on what shares its line.
   */
  const movedParts = new Map<number, number>()
  let deferred = false
  // Where the lines are broken whose `;` may have to be left out.
  const splitsToRead: number[] = []
  // By line: the empty blocks that start on it, which take no `:`.
  const emptyBlocks = new Map<number, Node[]>()

  /** Whether `offset` is in such a part, which is then left as it is. */
  function isDeferred(offset: number): boolean {
    const from = movedParts.get(lineStartOf(source, offset))
    if (from === undefined || offset < from) return false
    deferred = true
    return true
  }

  /** Several blocks can share a line. Keep or rewrite them together. */
  function changesOn(line: number): DescriptionLine {
    let changes = lines.get(line)
    if (changes === undefined) {
      changes = { spacing: [], rewrites: [], start: line, decided: line }
      lines.set(line, changes)
    }
    return changes
  }

  forEachNode(body, (node) => {
    // Cynefin also inserts spaces between touching items, outside the
    // individual statement layouts. A directive or an ignored `;` in the
    // gap preserves its spacing inside a match (see `printAbsentItems`).
    const start = node.range[0]
    if (checkCynefinGaps && addsCynefinSpaceBefore(source, node)) {
      const line = lineStartOf(source, start)
      changesOn(line).spacing.push({ range: [start, start], replacement: " " })
    }
    if (isEmptyBlock(source, node) && !isDeferred(start)) {
      const line = lineStartOf(source, start)
      // Here, so that the entries stay in the order of the lines.
      changesOn(line)
      addToLine(emptyBlocks, line, node)
    }
    if (!isDescriptionBlock(node)) return
    if (isDeferred(start)) return
    const line = lineStartOf(source, node.range[0])
    // The plan reads the closings that the layouts move, not every one that
    // could move.
    kept ??= graph && {
      ...graph.keptLines(source),
      splitClosings: graph.blockKeptLines(source).splitClosings,
    }
    const changes = changesOn(line)
    const form = descriptionFormOf(source, node, changes.start, kept)
    if (form === undefined) return
    const { semicolon } = form
    const print =
      form.print === "joined" &&
      graph !== undefined &&
      readsSemicolonAfterEarlierBlock(
        source,
        node,
        graph.editsBefore(source, node.range[0]),
        form.edits,
      )
        ? "rewrite"
        : form.print
    if (
      print === "rewrite" ||
      (semicolon !== undefined &&
        print !== "defer" &&
        !kept?.verbatim.has(line))
    ) {
      // After a break, the earlier spacing belongs to another line.
      if (semicolon !== undefined && changes.start === line && graph)
        appendItems(changes.spacing, graph.editsBefore(source, node.range[0]))
      appendItems(changes.spacing, form.edits)
    }
    addBlockRewrite(
      source,
      line,
      changes,
      node,
      { ...form, print },
      graph?.editsOnSplitLine,
    )
    if (form.leavesSemicolonsOut === true && form.split !== undefined)
      splitsToRead.push(form.split)
    const splitLine = lineStartOf(source, changes.start)
    if (graph !== undefined && splitLine !== line)
      movedParts.set(splitLine, changes.start)
  })
  // An empty block leaves a line that keeps its statements together.
  if (emptyBlocks.size > 0) {
    const joined = kept?.joined ?? findLinesWithOwnSemicolons(source)
    const ended = findLinesEndedBySemicolon(source)
    for (const [line, blocks] of emptyBlocks) {
      if (!joined.has(line) && !ended.has(line)) continue
      // One written over lines here stays so (see
      // `breakAroundEmptyBlocksOverLines`).
      if (blocks.some((block) => isWrittenOverLines(source, block))) continue
      const { rewrites } = changesOn(line)
      for (const at of findBreaksAroundEmptyBlocks(source, line, blocks))
        rewrites.push({ range: [at, at], replacement: "\n" })
      rewrites.sort(compareEdits)
    }
  }
  for (const [line, changes] of lines) {
    const splitLine = lineStartOf(source, changes.start)
    if (movedParts.get(splitLine) !== changes.start) {
      const end = lineEndOf(source, line)
      decideSemicolons(source, changes, end, end, graph?.editsOnSplitLine)
    } else if (!decideMovedSemicolons(changes, lineEndOf(source, splitLine))) {
      lines.delete(line)
    }
  }

  /**
   * Leaves out of each line of `splitsToRead` the `;` that the line rule then
   * reads, once for all its breaks and the `:` of its blocks, and returns the
   * entries of the lines whose blocks stay as they are instead
   * (docs/compatibility.md, Lines that hold a `;`).
   */
  function leaveOutSemicolons(): ReadonlySet<number> {
    const held = new Set<number>()
    const splitsByLine = new Map<number, number[]>()
    for (const at of splitsToRead) {
      const line = lineStartOf(source, at)
      const splits = splitsByLine.get(line)
      if (splits === undefined) splitsByLine.set(line, [at])
      else splits.push(at)
    }
    // Grouped once, so that the work is proportional to the length of a line.
    const rewritesByLine = new Map<number, TextEdit[]>()
    for (const { rewrites } of lines.values())
      for (const edit of rewrites) {
        const line = lineStartOf(source, edit.range[0])
        const found = rewritesByLine.get(line)
        if (found === undefined) rewritesByLine.set(line, [edit])
        else found.push(edit)
      }
    const entries = [...lines].sort(([a], [b]) => a - b)
    const changed = new Set<DescriptionLine>()
    for (const [line, splits] of splitsByLine) {
      const end = lineEndOf(source, line)
      const breaks = new Set(splits)
      const edits = (rewritesByLine.get(line) ?? []).filter(
        ({ range: [from, to] }) =>
          to <= end && (from !== to || !breaks.has(from)),
      )
      const leftOut = findSemicolonsToLeaveOutOnSplit(
        source,
        line,
        edits,
        splits,
        [],
      )
      for (const offset of leftOut ?? splits) {
        // The last entry that starts by `offset` keeps the edits in order.
        const [key, changes] =
          entries[findFirstIndex(entries, ([at]) => at > offset) - 1]
        if (leftOut === undefined) {
          held.add(key)
          continue
        }
        const edit: TextEdit = {
          range: [offset, offset + 1],
          replacement: "",
        }
        changes.spacing.push(edit)
        changes.rewrites.push(edit)
        changed.add(changes)
      }
    }
    for (const { spacing, rewrites } of changed) {
      spacing.sort(compareEdits)
      rewrites.sort(compareEdits)
    }
    return held
  }

  /**
   * Decides the `;` of the part from `changes.start` to `end`, which a block
   * written over lines moves to a line of its own, that the line rule ignores
   * as written and would read on that line. One that reads the same there
   * stays. One that would end an entity, be text of a title or a value, or be a
   * member is left out; where a word that reads the line break holds that line
   * together, the block stays as written instead, so this returns `false`
   * (docs/flowchart.md, Statements one per line).
   */
  function decideMovedSemicolons(
    changes: DescriptionLine,
    end: number,
  ): boolean {
    const from = changes.start
    const { afterWords } = graph!.keptLines(source)
    // Read with the blocks above, one of which split this line.
    const splitClosings = kept!.splitClosings ?? []

    /**
     * Whether the printed line of `offset`, which a closing that moves to a
     * line of its own starts anew, keeps its statements together.
     */
    function isHeld(offset: number): boolean {
      let start = from
      for (const at of splitClosings) if (at > start && at < offset) start = at
      return [...afterWords].some((word) => start <= word && word <= offset)
    }

    // What the layouts leave out on a line split after any block: a `;` that
    // would end an entity, or that a name ending in a click would read.
    const leftOut =
      graph!.editsOnSplitLine?.(source, from, changes.decided, end, end) ?? []
    // A held line keeps its spaces, so a `;` after them ends no entity on it.
    const apart = new Set(
      leftOut
        .map(({ range }) => range[0])
        .filter(
          (offset) => isHeld(offset) && isSpaceOrTab(source.text[offset - 1]),
        ),
    )
    appendItems(
      changes.rewrites,
      leftOut.filter(({ range }) => !apart.has(range[0])),
    )
    const read = [...source.ignoredSemicolons].filter(
      (offset) =>
        from <= offset &&
        offset < end &&
        !apart.has(offset) &&
        !isIgnoredByLineRule(source, offset, from, end) &&
        !isHeldByComment(source, offset) &&
        !changes.rewrites.some(
          ({ range }) => range[0] <= offset && offset < range[1],
        ),
    )
    // A `;` of this part is decided here, so it is not checked to stay ignored.
    if (changes.semicolon !== undefined && changes.semicolon.offset >= from)
      delete changes.semicolon
    // The `;` stays on the split line, so no break takes its place.
    const members = read.filter((offset) =>
      readsAsEmptyStatement(source, offset, []),
    )
    const readsAsBefore =
      read.length === 0 ||
      (!graph!.changesSemicolons(source, lineStartOf(source, from), [
        // The printed side is the part alone; what the line rule ignored is
        // read from the written line.
        { range: [lineStartOf(source, from), from], replacement: "" },
        { range: [from, from], replacement: "\n" },
        ...changes.rewrites.filter(({ range }) => range[0] > from),
      ]) &&
        !changesMemberLists(source, [{ lost: [], gained: members }]))
    if (readsAsBefore) return true
    if (read.some(isHeld)) return false
    for (const offset of read)
      changes.rewrites.push({ range: [offset, offset + 1], replacement: "" })
    changes.rewrites.sort(compareEdits)
    return true
  }

  /**
   * Whether the line is printed as written since its rewrites would change how
   * its `;` are read.
   */
  function changesSemicolonReading(line: number): boolean {
    const { spacing, rewrites, semicolon } = lines.get(line)!

    /**
     * Cynefin has no statement separators. Even where no block takes a
     * colon, a space can expose a `;` in a value or after a closing brace
     * (common.md, `style` and `classDef` lines, and docs/cynefin.md, Semicolons).
     */
    function changesReading(edits: readonly TextEdit[]): boolean {
      return editsChangeSemicolons(
        source,
        line,
        edits,
        (offset) =>
          (checkCynefinGaps && !inCynefinHiddenBody(source, offset)) ||
          (semicolon?.mustStayIgnored === true && offset === semicolon.offset),
        () => false,
      )
    }

    if (rewritesChangeSemicolons(line)) return true

    // A graph reads an early rewrite before its layouts close any gaps.
    // A match that depends on closing one cannot protect the `;` yet.
    return (
      (checkCynefinGaps || semicolon !== undefined) &&
      (kept?.verbatim.has(line) === true ||
        changesReading(spacing) ||
        (graph !== undefined &&
          rewrites.length > 0 &&
          changesReading(rewrites)))
    )
  }

  // A line of its own for an `end` also ends the line for the line rule. Only
  // the closings that the layouts move do so.
  const closings = kept?.splitClosings?.some((start) =>
    lines.has(lineStartOf(source, start)),
  )
    ? graph?.blockKeptLines(source)
    : undefined

  // A break after a block can also leave an empty statement to the line rule,
  // or let it read one, where mermaid.js would then list other members. Such a
  // line stays as written.
  const members =
    graph === undefined
      ? undefined
      : decideByMembers([...lines.keys()], (line, others) => {
          const none = { lost: [], gained: [] }
          const { spacing, rewrites, semicolon } = lines.get(line)!
          // A line that no block splits is left to the layouts, which judge its
          // closings together with its spacing, save a colon form before an
          // ignored `;`, which they cannot take back.
          const edits =
            rewrites.length > 0
              ? rewrites
              : semicolon === undefined
                ? []
                : spacing
          if (
            edits.length === 0 ||
            leavesBlocks(line) ||
            changesSemicolonReading(line)
          )
            return { effect: none, blocked: false }
          const effect = findMemberEffect(source, line, edits, closings)
          const blocked = changesMemberLists(
            source,
            [...others, effect],
            graph.addedMembers(source),
          )
          return { effect: blocked ? none : effect, blocked }
        })

  /**
   * Whether the rewrites of a line change how its `;` are read. A rewritten
   * text that has a new break is read anew, so it must keep the reading of the
   * `;` of a graph, also of a statement before the block. The printed line has
   * the spacing and, of a split line, the `;` that the rewrites replace.
   */
  function rewritesChangeSemicolons(line: number): boolean {
    const { spacing, rewrites, semicolon } = lines.get(line)!
    return (
      (semicolon !== undefined ||
        rewrites.some(({ replacement }) => replacement === "\n")) &&
      graph?.changesSemicolons(source, line, [
        ...new Set([...spacing, ...rewrites]),
      ]) === true
    )
  }

  /**
   * Whether the blocks of a line that the layouts keep joined stay as written.
   * The layouts space the line.
   */
  function leavesBlocks(line: number): boolean {
    return graph?.bracedLines(source).has(line) === true
  }

  /** Whether the line is printed as written. */
  function isVerbatim(line: number): boolean {
    return members?.get(line)!.blocked === true || changesSemicolonReading(line)
  }

  // What a line was decided beside must be in the rewritten text: read again,
  // its `;` would else be taken for one that is no member, and a block that
  // the decision moved could stay (docs/agentflow.md, Kept lines).
  const breaks = [...lines].some(
    ([line, { rewrites }]) =>
      rewrites.length > 0 && !leavesBlocks(line) && !isVerbatim(line),
  )
    ? (graph?.addedBreaks(source) ?? [])
    : []
  for (const at of breaks) {
    if (isDeferred(at)) continue
    const changes = changesOn(lineStartOf(source, at))
    if (changes.rewrites.some(({ range }) => range[0] <= at && at <= range[1]))
      continue
    changes.rewrites.push({ range: [at, at], replacement: "\n" })
    changes.rewrites.sort(compareEdits)
  }

  const verbatim = new Map<number, number>()
  let text = ""
  let from = 0
  const heldForSemicolons = leaveOutSemicolons()
  for (const [line, changes] of lines) {
    if (leavesBlocks(line) || heldForSemicolons.has(line)) continue
    if (isVerbatim(line)) {
      verbatim.set(line, text.length + (line - from))
      continue
    }
    for (const { range, replacement } of changes.rewrites) {
      text += source.text.slice(from, range[0]) + replacement
      from = range[1]
    }
  }
  return {
    text: from === 0 ? undefined : text + source.text.slice(from),
    verbatim,
    keptByMembers: [...(members?.values() ?? [])].some(
      ({ blocked }) => blocked,
    ),
    deferred,
  }
}

/** Whether `node` is a closed description block without a text. */
function isEmptyBlock(source: Source, node: Node): boolean {
  // A block diagram has no `value`: its blocks are all empty.
  return (
    node.type.endsWith("AccDescrBlockStatement") &&
    (!("value" in node) || node.value === null) &&
    !("closed" in node && node.closed === false) &&
    !staysOnTimelineHeaderLine(source, node)
  )
}

/** Whether the `{` and the `}` of `block` stand on different lines. */
function isWrittenOverLines(source: Source, block: Node): boolean {
  return spansLines(source, block.range[0], findBlockClosingEnd(source, block))
}

/** Adds `node` to the nodes of `line`. */
function addToLine(
  byLine: Map<number, Node[]>,
  line: number,
  node: Node,
): void {
  const nodes = byLine.get(line)
  if (nodes === undefined) byLine.set(line, [node])
  else nodes.push(node)
}

/**
 * The edits that write `block`, an empty description block that is written over
 * lines, on one line as the printer prints it, or undefined where it prints it
 * over lines. Without a comment or a directive it is printed as `{}`. Else the
 * printer joins a line break after a directive before the `{` (see
 * `findJoinedLineFeed`) and inside braces that hold directives alone (see
 * `descriptionBraceRules`).
 */
function findOneLineEdits(
  source: Source,
  block: Node,
  kept: KeptLines | undefined,
): readonly TextEdit[] | undefined {
  const [start] = block.range
  const end = findBlockClosingEnd(source, block)
  const compact =
    kept === undefined
      ? layoutCompactEmptyDescriptionBlock(source, start, end)
      : layoutGraphEmptyDescriptionBlock(source, start, end, kept)
  if (compact !== null) {
    const [opening, closing] = compact.atoms.slice(-2)
    return [{ range: [opening.end, closing.start], replacement: "" }]
  }
  const trivia = findTriviaBetween(source, start, end)
  if (
    trivia.length === 0 ||
    trivia.some(({ type }) => type !== "Directive") ||
    spansLinesThatCannotJoin(source, start, end, { ignoresTrivia: true }) ||
    // A line of a graph that is printed as written keeps its line breaks.
    kept?.verbatim.has(lineStartOf(source, start)) === true ||
    kept?.verbatim.has(lineStartOf(source, end - 1)) === true
  )
    return undefined
  const keyword = expectToken(
    findTokenStartingAt(source, start),
    "the description keyword",
  )
  const open = expectToken(
    findDescriptionOpening(source, keyword),
    "the description opener",
  )
  if (
    (spansLines(source, start, open.range[0]) &&
      findJoinedLineFeed(source, { keyword, open }) === undefined) ||
    (spansLines(source, open.range[1], end) &&
      descriptionBraceRules(source, start).get(end - 1) !== "braced-directives")
  )
    return undefined
  // Some trees hold the whitespace between the braces as a text.
  const tokens = findTokensBetween(source, start, end).filter(
    ({ value }) => value.trim() !== "",
  )
  return tokens.slice(1).flatMap((after, index) => {
    const before = tokens[index]
    const range: Range = [before.range[1], after.range[0]]
    if (!source.text.slice(...range).includes("\n")) return []
    const touches = before.value === "{" || after.value === "}"
    return [{ range, replacement: touches ? "" : " " }]
  })
}

/**
 * The text with each empty block that is written over lines and printed on one
 * line written so, and its line broken beside it, where the line keeps its
 * statements together; undefined where no line has one. Such a block is judged
 * as one written on one line before anything else reads the line
 * (docs/compatibility.md, Lines that hold a `;`).
 */
export function breakAroundEmptyBlocksOverLines(
  source: Source,
  graph: Pick<GraphLayouts<GraphStatement>, "keptLines"> | undefined,
): string | undefined {
  const blocksByLine = new Map<number, Node[]>()
  forEachNode(source.root.body, (node) => {
    if (isEmptyBlock(source, node))
      addToLine(blocksByLine, lineStartOf(source, node.range[0]), node)
  })
  const edits: TextEdit[] = []
  // Two blocks can ask for the break between them.
  const broken = new Set<number>()
  for (const [line, blocks] of blocksByLine) {
    const overLines = blocks.filter((block) =>
      isWrittenOverLines(source, block),
    )
    if (overLines.length === 0) continue
    const kept = graph?.keptLines(source)
    const joins = overLines.map((block) =>
      findOneLineEdits(source, block, kept),
    )
    if (!joins.every((join) => join !== undefined)) continue
    const joined = kept?.joined ?? findLinesWithOwnSemicolons(source)
    const ended = findLinesEndedBySemicolon(source)
    const closing = findBlockClosingEnd(source, overLines.at(-1)!)
    const last = lineStartOf(source, closing - 1)
    if (![line, last].some((at) => joined.has(at) || ended.has(at))) continue
    const breaks = findBreaksAroundEmptyBlocks(source, line, blocks)
    if (breaks.length === 0) continue
    for (const at of breaks)
      if (!broken.has(at)) {
        broken.add(at)
        edits.push({ range: [at, at], replacement: "\n" })
      }
    for (const join of joins) appendItems(edits, join)
  }
  if (edits.length === 0) return undefined
  return writeEdits(source, edits.toSorted(compareEdits))
}

/** The text with `edits`, which are in the order of the text, written. */
function writeEdits(source: Source, edits: readonly TextEdit[]): string {
  let text = ""
  let from = 0
  for (const { range, replacement } of edits) {
    text += source.text.slice(from, range[0]) + replacement
    from = range[1]
  }
  return text + source.text.slice(from)
}

/**
 * The text with what the layouts write on the joined lines whose spacing
 * changes the members, or `undefined` where they write nothing there. A line
 * that the members keep from being split can be split once this is read
 * (docs/flowchart.md, Statements one per line).
 */
export function writeMemberSpacing(
  source: Source,
  graph: Pick<GraphLayouts<GraphStatement>, "memberSpacing">,
): string | undefined {
  const edits = [...graph.memberSpacing(source).values()]
    .flatMap((spacing) => spacing.edits)
    .toSorted(compareEdits)
  if (edits.length === 0) return undefined
  return writeEdits(source, edits)
}

/**
 * The line feed after directives at the end of the keyword's line of a
 * description block, which the printer joins (see `findLineFeedAfterDirective`).
 */
function findJoinedLineFeed(
  source: Source,
  block: Pick<DescriptionBlockParts, "keyword" | "open">,
  percentLines?: ReadonlySet<number>,
): number | undefined {
  return findLineFeedAfterDirective(
    source,
    block.keyword.range[1],
    block.open.range[0],
    undefined,
    undefined,
    percentLines,
  )
}

/**
 * The text of a description block at `range` as mermaid.js reads it, without
 * the line feed that the printer joins (see `findJoinedLineFeed`).
 */
function readOnOneLine(
  source: Source,
  block: DescriptionBlockParts,
  [start, end]: Range,
  percentLines: ReadonlySet<number> | undefined,
): string {
  const lineFeed = findJoinedLineFeed(source, block, percentLines)
  return lineFeed === undefined
    ? textRead(source, start, end)
    : textRead(source, start, lineFeed) + textRead(source, lineFeed + 1, end)
}

/** Calls `visit` for every node below `node`, in order. */
export function forEachNode(node: Node, visit: (node: Node) => void): void {
  visit(node)
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child !== null && child !== undefined)
        forEachNode(child as Node, visit)
    }
  }
}

/** The text of a token. */
function textOf(source: Source, token: Token): string {
  return source.text.slice(...token.range)
}

/**
 * Whether only whitespace lies between two offsets, not counting the
 * characters in the `omitted` ranges.
 */
function isWhitespaceBetween(
  source: Source,
  start: number,
  end: number,
  omitted: readonly Range[] = [],
): boolean {
  for (let offset = start; offset < end; offset++) {
    if (
      !isWhitespace(source.text[offset]) &&
      !omitted.some((range) => range[0] <= offset && offset < range[1])
    ) {
      return false
    }
  }
  return true
}

/** Whether a token is a text of whitespace only. */
function isBlank(token: Token): boolean {
  return token.type === "RawText" && token.value.trim() === ""
}

/**
 * Whether the block printed from the source holds a line terminator in the gap
 * from `from` to `to`: a U+2028 or U+2029 that is printed as spaces
 * (`printsSeparatorGapAsSpaces`) is none, as the next formatting reads the
 * printed block.
 */
export function keepsLineTerminator(
  source: Source,
  from: number,
  to: number,
): boolean {
  const text = textRead(source, from, to)
  return (
    holdsLineTerminator(text) &&
    (holdsLineBreak(text) ||
      findTriviaBetween(source, from, to).length > 0 ||
      !printsSeparatorGapAsSpaces(source, from, to))
  )
}

/**
 * Whether a text holds a line break (LF or CR) that the form with the `:`
 * would end its text at.
 */
function holdsLineBreak(text: string): boolean {
  return [...text].some((character) => lineBreakCharacters.includes(character))
}
