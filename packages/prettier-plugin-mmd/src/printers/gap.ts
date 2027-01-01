import { holdsReadableClassText } from "./attribute-selectors.ts"
import type {
  AgentflowStatement,
  Node,
  Range,
  StateTransitionStatement,
  Token,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import type { Doc } from "prettier"
import { builders, utils } from "prettier/doc"
import { isLeftByMovedBlocks } from "./flowchart-kept-lines.ts"
import { isOneWord, keepsDirectiveGap } from "./flowchart-layout.ts"
import {
  findTextLineSemicolons,
  isBraceReadWithComment,
  lineStartOf,
  isDroppedSemicolon,
  isFirstOnItsLine,
  findPrintedStatementLineStart,
  spaceChangesIgnoredSemicolons,
  isInsideStyleRuleStretch,
  printsSeparatorGapAsSpaces,
  separatorBesideDirectivesDecides,
  followsWordReadWithLineBreaks,
  holdsNoStatement,
  keepsRuleStretchWhitespace,
  keepsStyleTerminator,
  printedIgnoredSemicolonsOf,
  findLineFeedAfterDirectionSemicolon,
  findValueLineEnd,
  findSeparatorBeforeLastComment,
} from "./kept-lines.ts"
import { tildeWordCanReachBlock } from "./er-kept-lines.ts"
import { findNameGaps, isAsWithoutAlias } from "./sequence-kept-lines.ts"
import { forEachNode, printAccessibilityLine } from "./accessibility-form.ts"
import {
  hasNoValue,
  isReadAsAccValueByOlderVersions,
  leavesOnlyWhitespace,
  readsAccValueBefore,
  readsBarePercentsAsAccValue,
  takesNoLaterAccValue,
} from "./acc-value-join.ts"
import {
  findHeadingNameStart,
  isUnreadBeforeComment,
  keepsNameTerminator,
  endsNameWithSpaceTakingKeyword,
  endsWithSpaceTakingKeyword,
  holdsErasedClick,
  needsSpaceAfterName,
} from "./agentflow-layout.ts"
import { appendItems, readOnce, readOnceEach } from "./collections.ts"
import { classContinuesOnNextLine } from "./requirement-layout.ts"
import { treeviewStatementRead } from "./treeview.ts"
import { isKeywordWord } from "./timeline-layout.ts"
import {
  childrenOf,
  collectValueNodes,
  toAsciiLowerCase,
  walk,
} from "./layout.ts"
import type { GapRule } from "./atoms.ts"
import type {
  Source,
  Trivia,
  TriviaComment,
  TriviaDirective,
} from "./source.ts"
import { findRespellings } from "./spelling.ts"
import { findReadData } from "./eventmodeling-layout.ts"
import { findSemicolonLines, lineEndOf } from "./kept-lines.ts"
import { trimBlanks } from "./padded-text.ts"
import { collapseRuns, isReachedByWhiteSpace } from "./text-runs.ts"
import {
  textReadBeforeLineRule,
  findCoveringRange,
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findCommentEndingAt,
  findDirectiveEndingAt,
  findDirectiveRangeStartingAt,
  findDirectiveRangesBetween,
  findHiddenFormEndingAt,
  findDirectiveStartingAt,
  findHiddenFormStartingAt,
  findFirstIndex,
  findStructuralTokenEndingBefore,
  findReadStart,
  findTextEndBefore,
  findTriviaAt,
  commentWithoutDirectives,
  isCommentLine,
  isDiagramKeywordEnd,
  isLineSeparator,
  isSeparatorGapCharacter,
  findTokenStartingAt,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  isClosedDirective,
  isInlineWhitespace,
  isSpaceOrTab,
  endBeforeTakenWhitespace,
  isWhitespace,
  previousRead,
  skipRemoved,
  standsAgainst,
  textRead,
  findStructuralToken,
  indexOutsideDirectives,
  skipBlanksAndDirectives,
} from "./source.ts"

const { trim } = builders
const { replaceEndOfLine } = utils

const wardleyNameTypes: ReadonlySet<Node["type"]> = new Set([
  "WardleyIdentifier",
])

/**
 * What a gap prints: comments, directives, and the tokens that the grammar
 * reads past. The tree lists comments, and directives as tokens, but places
 * them in no node (see `Trivia`). The other tokens are the `;` that the line
 * rule ignores (`ignoredSemicolons`): no node contains them. A caller can also
 * supply complete opaque AST nodes for retained source forms. All items are
 * printed as written, except a `;` that `findTextLineSemicolons` leaves out.
 * The whitespace around them is that of the ordinary rule of the gap, as if
 * they were not there, when each is a directive or a `;` that the line rule
 * ignores (see `printAbsentItems`), and otherwise the whitespace that the
 * source has on each side of each, with nothing where it has none
 * (docs/flowchart.md, Directives and Semicolons).
 */
export type GapItem = Trivia | Token | Node

/**
 * Items written next to each other on one line, printed as written: one
 * space where the source had whitespace or a `;` between them, none where
 * they touch.
 */
export interface ItemRun {
  /** The items that remain on the line, with the spaces between them. */
  readonly printedParts: readonly Part[]
  /** Source extent of the printed items, excluding exterior whitespace. */
  readonly range: readonly [number, number]
  readonly doc: Doc
  /**
   * `doc` as it is printed where a line break follows the run and the source
   * has the next thing on its line: without the whitespace that a last
   * directive, one that is not closed, takes after a word argument, which
   * would end the line there and which a second formatting leaves out
   * (docs/compatibility.md, A line that a directive that is not closed
   * joins).
   */
  readonly docBeforeLineBreak: Doc
  /**
   * `doc` with no space before a `;` that the line rule ignores: the `;` stands
   * against the item before it, as it stands against the text of a title or
   * accessibility line (see `printInlineGap`).
   */
  readonly docWithSemicolonsAgainstItems: Doc
  /** Whether the source had whitespace or a `;` before the first item. */
  readonly spaceBefore: boolean
  /**
   * The run as printed after a space that the printer adds before it: with
   * the spaces between its directives that such a run takes.
   */
  readonly standingApart: () => ItemRun
  /**
   * Whether the first printed item is a `;` that the line rule ignores (see
   * `printInlineGap`, which prints no space before it where the statement
   * before it owns the whitespace that stands there).
   */
  readonly startsWithIgnoredSemicolon: boolean
  /** Whether the source had whitespace or a `;` after the last item. */
  readonly spaceAfter: boolean
  /** Whether the source had whitespace between two of the printed items. */
  readonly spaceWithin: boolean
  /**
   * The offsets of the `;` that separate statements and that the run prints
   * as items, because an item follows them that they must not touch (see
   * `toRun`).
   */
  readonly separators: readonly number[]
  /**
   * The items, when each is a directive or a `;` that the line rule ignores,
   * which mermaid.js reads as not there; null when the run holds any other
   * item, such as a comment.
   */
  readonly absentItems: readonly AbsentItem[] | null
  /**
   * Whether the run prints only directives and `;` that the line rule ignores:
   * the `;` that separates statements and is dropped leaves no text of its
   * own, so it does not count here, where it makes `absentItems` null.
   */
  readonly printsOnlyAbsentItems: boolean
  /**
   * Whether the run ends with whitespace that must be kept: a comment that
   * ends with spaces or tabs, or a `tail`. `%% ` is a comment; `%%` is not.
   */
  readonly endsWithWhitespace: boolean
  /**
   * The whitespace that is printed after the last item although the item does
   * not hold it, or an empty string: after the `;` of an ABNF comment, the
   * spaces and tabs written after it, or one space where none was written
   * (`bareSemicolonTail`). `doc` ends with it, and a line printed as written
   * adds it to the text of the items (`printRunAsWritten`).
   */
  readonly tail: string
}

/**
 * `run` as it is printed where a line break follows it (see
 * `ItemRun.docBeforeLineBreak`).
 */
export function beforeLineBreak(run: ItemRun): ItemRun {
  return run.docBeforeLineBreak === run.doc
    ? run
    : {
        ...run,
        doc: run.docBeforeLineBreak,
        endsWithWhitespace: false,
        standingApart: () => beforeLineBreak(run.standingApart()),
      }
}

/** An item that mermaid.js reads as not there. */
export interface AbsentItem {
  readonly range: readonly [number, number]
  readonly doc: Doc
  /** Whether it is a `;`, which stands against what comes before it. */
  readonly isSemicolon: boolean
  /**
   * Whether it is a directive that no `}%%` closes: it ends with its text, so
   * whitespace written after it is read with it and is not the whitespace of
   * the gap.
   */
  readonly isUnclosed: boolean
}

/** A line of the source that holds only items, such as a comment line. */
export interface ItemLine {
  readonly run: ItemRun
  /** Whether an empty line comes before it in the source. */
  readonly blankBefore: boolean
  /**
   * Whether a line of only whitespace comes before it in the source, after
   * the line before it (see `BlockRules`).
   */
  readonly whitespaceLineBefore: boolean
  /**
   * Whether the line prints nothing but directives: a `;` that is dropped does
   * not count.
   */
  readonly directivesOnly: boolean
  /** The spaces and tabs before its first item, as written. */
  readonly indentation: string
  /**
   * Whether the line holds a `%%` comment that mermaid.js does not read as a
   * comment line: a line of only `%%`, or one that starts with `%%{` without
   * being a directive (see `isCommentLine`).
   */
  readonly bareMarker: boolean
  /**
   * For a line that holds a comment that starts with `%%{` without being a
   * directive, which is an item of its own: the number of its gaps that hold
   * whitespace, between its items up to the comment, the first gap being the
   * one after its first item. A text that mermaid.js reads has 0 or 1, since
   * it rejects the whitespace of more; null for any other line (see
   * `BlockRules.oneCharacterIndentation`).
   */
  readonly percentBraceGaps: number | null
  /**
   * Whether the line holds a comment with the mark `%` (see
   * `BlockRules.oneCharacterIndentation`).
   */
  readonly singlePercent: boolean
  /**
   * Whether the line becomes a comment line that mermaid.js removes once its
   * directives are removed: it holds comments that are comment lines (see
   * `isCommentLine`) and, besides them, only directives. Such a line leaves
   * the lines around it as they are.
   */
  readonly commentLinesOnly: boolean
  /**
   * Whether mermaid.js removes the printed line as a comment line: as
   * `commentLinesOnly`, also where the source has a `;` on the line that the
   * printer drops.
   */
  readonly printsCommentLine: boolean
  /**
   * Whether the first item of the line is a comment that mermaid.js reads as a
   * comment line (see `isCommentLine`), the one kind of line that it reads
   * after the whitespace of any indentation (see
   * `BlockRules.indentsOnlyCommentLines`).
   */
  readonly startsWithCommentLine: boolean
}

/**
 * What lies in the source between two printed things, such as two
 * statements: the items, where they stand, and where the source has empty
 * lines. Whitespace, line terminators, and the `;` that separate statements
 * are not printed.
 */
export interface Gap {
  /** Items on the line of the thing before the gap; null when there are none. */
  readonly trailing: ItemRun | null
  /** Items on lines of their own, in source order. */
  readonly lines: readonly ItemLine[]
  /** Items on the line of the thing after the gap; null when there are none. */
  readonly leading: ItemRun | null
  /** Whether `leading` prints nothing but directives (see `ItemLine.directivesOnly`). */
  readonly leadingDirectivesOnly: boolean
  /** Whether `leading` is printed as a comment line (see `ItemLine.printsCommentLine`). */
  readonly leadingPrintsCommentLine: boolean
  /** Whether the first item of `leading` is a comment line (see `ItemLine.startsWithCommentLine`). */
  readonly leadingStartsWithCommentLine: boolean
  /** The `percentBraceGaps` of the line of `leading`. */
  readonly leadingPercentBraceGaps: number | null
  /** The spaces and tabs before the first item of `leading`, as written. */
  readonly leadingIndentation: string
  /** Whether an empty line comes after the last line of `lines`, or, when there are none, anywhere in the gap. */
  readonly blankAfter: boolean
  /** Whether the gap breaks the line. */
  readonly breaksLine: boolean
  /** Whether the line before the gap ends with a comment. */
  readonly trailingEndsWithComment: boolean
  /**
   * Whether a line of only whitespace comes after the last line of `lines`,
   * or, when there are none, after the line before the gap (see
   * `BlockRules`).
   */
  readonly whitespaceLineAfter: boolean
  /**
   * Whether the line right after the line of the thing before the gap starts
   * with a `;` that separates statements and that the printer drops, whatever
   * else stands on it. The `;` is gone from the output then, while a block that
   * needs the line (`BlockRules.rejectsLineRightAfter`) prints it again.
   */
  readonly semicolonLineRightAfter: boolean
  /**
   * The same gap read with the directives that start the line right after the
   * line of the thing before it, up to a `;` that separates statements, as a
   * line of their own: a line of only `;` before that line does not count, and
   * an empty line before it leaves no such line. The items after the `;` stand
   * on the next line, which is the line of the thing after the gap where the
   * line right after is the last line of the gap, and a line of items of its
   * own otherwise. Null where the line does not start so. Where the line right
   * after is a line of items of its own, the gap is split only if all three
   * hold: the line leaves only whitespace once the directives are removed (it
   * holds only directives, with whitespace between them, a `;` that is dropped
   * counting as whitespace: `leavesWhitespaceOnly`); the directives before the
   * `;` touch each other; and something stands after the `;`. The directives
   * are then an empty line for mermaid.js, which accepts what follows. Where
   * the line right after is the last line of the gap and the directives before
   * the `;` have whitespace between them, the directives are a line of
   * whitespace for mermaid.js instead, which it accepts only after a line of
   * only a `;` or after whitespace that ends the statement: the gap keeps its
   * `semicolonLineRightAfter`. A block that needs the line right after a
   * statement to start at the first column prints this gap
   * (`BlockRules.rejectsLineRightAfter`).
   */
  readonly withDirectivesAsLine: Gap | null
  /**
   * In a gap within one line, the items before what follows the gap as a line
   * of their own, where they are directives and a `;` that the line rule
   * ignores; else null. The block printer prints it where directives stand
   * between two statements.
   */
  readonly leadingLine: ItemLine | null
}

/**
 * One item, or one `;` that separates statements, with what the source had
 * before it.
 */
interface Part {
  readonly item: GapItem
  readonly spaceBefore: boolean
  /** The first item after a break in the gap or at the start of the text. */
  readonly startsLine: boolean
  /** Whether the part is a `;` that separates statements (see `toRun`). */
  readonly separates: boolean
}

/** One line of the gap as scanned. */
interface ScannedLine {
  readonly parts: Part[]
  /**
   * Whether the line may count as an empty line: it holds nothing but
   * whitespace, and a line terminator ends it.
   */
  canBeEmpty: boolean
  /** Whether the source had whitespace after the last part. */
  spaceAfter: boolean
  /** The position in `parts` of the part after the last separating `;`. */
  afterLastSeparator: number
}

/**
 * Reads the source between `start` and `end`.
 *
 * The gap is split into lines at line terminators, and at a U+2028 or U+2029
 * that a comment follows. U+2028 and U+2029 are not line terminators: they
 * are whitespace, and the printer treats them so. But a comment may start
 * right after them (common.md, Comment lines), and a comment must start a
 * printed line, because a `%%` after other text on its line is not a
 * comment. The line breaks that the printer writes stand for either. A
 * diagram comment that a comment line cuts, with text after the comment line,
 * is one comment here (see `createSource`).
 *
 * A `;` that the line rule ignores is an item, printed as written unless
 * `findTextLineSemicolons` leaves it out. A `;` that separates statements is
 * dropped and counts as whitespace (docs/flowchart.md, Semicolons), unless
 * `keepsSeparators` is set, as on a line that is kept together, where it is
 * printed as written like an item.
 *
 * With `endsText`, the gap ends the text: what stands after the last line
 * terminator, when the text has none after it, is on the line of what comes
 * before the gap, as it is when a line terminator follows it.
 * With `keepsInlineDirectivesWithPrevious`, directives on an unbroken gap
 * remain with the preceding statement when the block splits its statements.
 * `dropsSeparatorsBeforeComments` lets a block drop separator semicolons before
 * real comments, while still keeping them before directives.
 *
 * Throws when the gap holds any other text than whitespace, line
 * terminators, comments, directives, `;` tokens, and supplied opaque nodes:
 * the tree places every other token in a node, so such text means that the
 * printer was given wrong bounds.
 */
export function readGap(
  source: Source,
  start: number,
  end: number,
  keepsSeparators: boolean,
  options: {
    readonly endsText?: boolean
    readonly keepsInlineDirectivesWithPrevious?: boolean
    readonly dropsSeparatorsBeforeComments?: boolean
    /**
     * Whether a block comment at the start of the line of what follows the gap
     * has a space after it (docs/eventmodeling.md, Comments). Set between two
     * statements: inside one, the layout of the statement decides.
     */
    readonly spacesLeadingComment?: boolean
    /** Disjoint source-ordered ranges supplied by the planned indentation. */
    readonly relocatedWhitespace?: readonly Range[]
    /** Disjoint source-ordered ranges replaced by the statement docs. */
    readonly omitted?: readonly Range[]
    /** Complete, disjoint opaque nodes sorted by source range start. */
    readonly opaqueNodes?: readonly Node[]
    /** The indentation of directive lines if a title word ends the printed line. */
    readonly indentationAfterTitle?: (
      trailing: ItemRun | null,
    ) => string | undefined
    /** A line feed that is read as a space of its line. */
    readonly joinedLineFeed?: number
  } = {},
): Gap {
  const {
    endsText = false,
    keepsInlineDirectivesWithPrevious = false,
    dropsSeparatorsBeforeComments = false,
    spacesLeadingComment = false,
  } = options
  const lines = scanLines(
    source,
    start,
    end,
    keepsSeparators,
    options.relocatedWhitespace ?? [],
    options.omitted ?? [],
    options.opaqueNodes ?? [],
    options.joinedLineFeed,
  )
  if (lines.length === 1) {
    return readSingleLine(
      source,
      lines[0],
      endsText,
      keepsInlineDirectivesWithPrevious,
      dropsSeparatorsBeforeComments,
      spacesLeadingComment,
    )
  }
  const [first, ...rest] = lines
  const last = rest.pop() as ScannedLine
  const lineRightAfter =
    lines.find((line, index) => index > 0 && !isLineOfOnlySeparators(line)) ??
    last
  const trailing = toRun(source, first.parts, first.spaceAfter, {
    keepsSeparatorsBeforeItems: true,
    dropsSeparatorsBeforeComments,
  })
  const ownLines: ItemLine[] = []
  let ownLineRightAfter: ItemLine | undefined,
    firstDirectiveLine: ItemLine | undefined
  let emptyLineSeen = false
  let whitespaceLineSeen = false
  // A removed comment line takes all preceding blank and directive lines
  // with it. Otherwise only the first line left after the title word matters
  // (common.md, Comment lines; docs/compatibility.md, A line of `%%` alone).
  let canFollowTitle = true

  /** Whether dropping the spaces and tabs would expose a line of title text. */
  function readsPercentAsTitle(line: ScannedLine): boolean {
    // The `;` of the line are not printed (`toRun`).
    const item = line.parts.find((part) => !part.separates)?.item
    if (
      !canFollowTitle ||
      item?.type !== "Comment" ||
      item.mark !== "%%" ||
      !endsWithSpaceOrTab(source.text.slice(...item.range)) ||
      !trimsToBarePercents(source, item, isSpaceOrTab)
    )
      return false
    const indentation = options.indentationAfterTitle?.(trailing)
    if (indentation === undefined) return false
    if (firstDirectiveLine === undefined) return !emptyLineSeen
    return (
      !firstDirectiveLine.blankBefore &&
      (indentation !== "" || firstDirectiveLine.run.spaceWithin)
    )
  }

  /** The items of a line after the first, including a final line without LF. */
  function readLine(line: ScannedLine): ItemRun | null {
    return toRun(source, line.parts, line.spaceAfter, {
      keepEndWhitespace: readsPercentAsTitle(line),
      standsApart: true,
    })
  }

  for (const line of rest) {
    const run = readLine(line)
    if (run === null) {
      if (line.canBeEmpty) emptyLineSeen = true
      if (line.canBeEmpty && line.spaceAfter) whitespaceLineSeen = true
      continue
    }
    const printed = toItemLine(
      source,
      line,
      run,
      emptyLineSeen,
      whitespaceLineSeen,
    )
    ownLines.push(printed)
    if (line === lineRightAfter) ownLineRightAfter = printed
    if (printed.commentLinesOnly) firstDirectiveLine = undefined
    else if (printed.directivesOnly) firstDirectiveLine ??= printed
    else canFollowTitle = false
    emptyLineSeen = false
    whitespaceLineSeen = false
  }
  const leading = readLine(
    spacesLeadingComment ? spacedAsLeadingComments(last) : last,
  )
  const gap: Gap = {
    trailing,
    lines: ownLines,
    leading,
    leadingDirectivesOnly: printsOnlyDirectives(last.parts),
    leadingIndentation: indentationBefore(source, last),
    leadingStartsWithCommentLine: startsWithCommentLine(source, last.parts),
    leadingPrintsCommentLine: printsAsCommentLine(source, last.parts, leading),
    leadingPercentBraceGaps: countGapsBeforePercentBrace(source, last.parts),
    blankAfter: emptyLineSeen,
    breaksLine: true,
    trailingEndsWithComment: first.parts.at(-1)?.item.type === "Comment",
    whitespaceLineAfter: whitespaceLineSeen,
    semicolonLineRightAfter: lines[1].parts[0]?.separates === true,
    withDirectivesAsLine: null,
    leadingLine: null,
  }
  if (lineRightAfter.canBeEmpty) return gap
  const afterDirectives = lineRightAfter.parts.findIndex(
    (part) => part.item.type !== "Directive",
  )
  if (afterDirectives <= 0 || !lineRightAfter.parts[afterDirectives].separates)
    return gap
  const directiveParts = lineRightAfter.parts.slice(0, afterDirectives)
  const directivesRun = toRun(source, directiveParts, false, {
    standsApart: true,
  })
  if (directivesRun === null) return gap
  const afterSemicolon = lineRightAfter.parts.slice(afterDirectives + 1)
  const directiveLine = toItemLine(
    source,
    { ...lineRightAfter, parts: directiveParts, spaceAfter: false },
    directivesRun,
    false,
    false,
  )
  if (lineRightAfter === last) {
    const leadingAfterSemicolon = toRun(
      source,
      afterSemicolon,
      last.spaceAfter,
      {
        standsApart: true,
      },
    )
    return {
      ...gap,
      withDirectivesAsLine: {
        ...gap,
        lines: [...ownLines, directiveLine],
        leading: leadingAfterSemicolon,
        leadingDirectivesOnly: printsOnlyDirectives(afterSemicolon),
        leadingIndentation: "",
        leadingStartsWithCommentLine: startsWithCommentLine(
          source,
          afterSemicolon,
        ),
        leadingPrintsCommentLine: printsAsCommentLine(
          source,
          afterSemicolon,
          leadingAfterSemicolon,
        ),
        leadingPercentBraceGaps: countGapsBeforePercentBrace(
          source,
          afterSemicolon,
        ),
        blankAfter: false,
        whitespaceLineAfter: false,
        semicolonLineRightAfter:
          directivesRun.spaceWithin && gap.semicolonLineRightAfter,
      },
    }
  }
  if (
    ownLineRightAfter === undefined ||
    !leavesWhitespaceOnly(ownLineRightAfter) ||
    directivesRun.spaceWithin
  )
    return gap
  const run = toRun(source, afterSemicolon, lineRightAfter.spaceAfter, {
    standsApart: true,
  })
  if (run === null) return gap
  return {
    ...gap,
    withDirectivesAsLine: {
      ...gap,
      lines: [
        directiveLine,
        toItemLine(
          source,
          { ...lineRightAfter, parts: afterSemicolon },
          run,
          false,
          false,
        ),
        ...ownLines.slice(1),
      ],
      semicolonLineRightAfter: false,
    },
  }
}

/**
 * Whether a line of items, as it would be printed on one line, is a line of
 * only whitespace once mermaid.js removes its directives: it holds only
 * directives, with whitespace between them. A `;` between two directives that
 * the printer drops counts as that whitespace, although mermaid.js reads the
 * `;` of the written line, which is not whitespace: the run of
 * `%%{init: {}}%%;%%{init: {}}%%` is `%%{init: {}}%% %%{init: {}}%%`, a line of
 * whitespace for mermaid.js, so the line right after a statement that needs
 * the first column is split at the `;` instead (`Gap.withDirectivesAsLine`).
 */
export function leavesWhitespaceOnly(line: {
  readonly directivesOnly: boolean
  readonly run: ItemRun | null
}): boolean {
  return line.directivesOnly && line.run?.spaceWithin === true
}

/**
 * Whether the line leaves nothing for the printer and is no empty line: it
 * holds `;` that separate statements and nothing else, or no item at all,
 * which a line of only whitespace after a U+2028 or U+2029 is.
 */
function isLineOfOnlySeparators(line: ScannedLine): boolean {
  return !line.canBeEmpty && line.parts.every((part) => part.separates)
}

/**
 * The run that `readGap` makes of the rest of the line that starts at
 * `offset`, which is what the block prints on the line of what ends at
 * `offset` (`Gap.trailing`), or undefined where anything but a gap stands in
 * the rest of the line, such as a statement. A layout that plans around the
 * printed run asks it here, so that which `;` stay, and where the run starts,
 * are decided once, by `toRun`.
 */
export function readRunOnItsLine(
  source: Source,
  offset: number,
  options: { readonly dropsSeparatorsBeforeComments?: boolean } = {},
): ItemRun | null | undefined {
  const end = findGapLineEnd(source, offset)
  return end === undefined
    ? undefined
    : readGap(source, offset, end, false, { ...options, endsText: true })
        .trailing
}

/**
 * The end of the gap from `offset` to the end of its line, with the line
 * terminator, or to `limit` where that comes first; undefined where other text
 * stands there.
 */
export function findGapLineEnd(
  source: Source,
  offset: number,
  limit: number = source.text.length,
): number | undefined {
  let end = offset
  while (end < limit) {
    const element = readGapElement(source, end)
    if (element.element.kind === "text") return undefined
    end = element.end
    if (element.element.kind === "lineTerminator") break
  }
  return end
}

/**
 * Whether the printer prints the `;` at `offset` in the gap from `start`, where
 * an item ends, on the line of that item, on a line that is split; `next` is
 * the first offset on the line where the printer starts a line. It reads what
 * `readPrintedRunAfter` reads, without the spacing, which asks for the kept
 * lines, so that the kept lines can ask while they are found.
 */
export function printsSeparator(
  source: Source,
  start: number,
  offset: number,
  next: number | undefined,
  dropsSeparatorsBeforeComments = false,
): boolean {
  const end = next ?? findGapLineEnd(source, start)
  if (end === undefined) return false
  const [line] = scanLines(source, start, end, false, [], [], [], undefined)
  // Before a line that starts, what follows the last `;` goes with it.
  const run =
    next === undefined
      ? line.parts
      : line.parts.slice(0, line.afterLastSeparator)
  const index = run.findIndex((part) => part.item.range[0] === offset)
  return (
    index >= 0 &&
    isPrintedPart(source, run, index, true, dropsSeparatorsBeforeComments)
  )
}

/**
 * Whether a run prints the part at `index`: each one but a `;` that separates
 * statements, which stays only in a run that keeps a `;` before items, where an
 * item follows it, and not only comments where the diagram drops a `;` before
 * them. In a graph, where only closed directives follow it, see
 * `keepsSeparatorBeforeDirectives`.
 */
function isPrintedPart(
  source: Source,
  parts: readonly Part[],
  index: number,
  keepsSeparatorsBeforeItems: boolean,
  dropsSeparatorsBeforeComments: boolean,
): boolean {
  const { item, separates } = parts[index]
  if (!separates) return true
  // mermaid.js reads the text without a `;` that the line rule ignores.
  if (!keepsSeparatorsBeforeItems || item.type === "IgnoredSemicolon")
    return false
  const following = parts
    .slice(index + 1)
    .filter(
      (part) =>
        !part.separates &&
        !(dropsSeparatorsBeforeComments && part.item.type === "Comment"),
    )
  if (following.length === 0) return false
  return (
    !following.every(
      (part) =>
        part.item.type === "Directive" && !isUnclosedDirective(part.item),
    ) || keepsSeparatorBeforeDirectives(source, item.range[0])
  )
}

/**
 * Whether the `;` at `offset` separates statements and is left out before the
 * closed directives that end its line, so that the line rule is read without it
 * (see `isPrintedPart`).
 */
export function isDroppedBeforeDirectives(
  source: Source,
  offset: number,
): boolean {
  const end = lineEndOf(source, offset)
  return (
    findTriviaBetween(source, offset + 1, end).some(
      ({ type }) => type === "Directive",
    ) &&
    holdsNoStatement(source, offset, end) &&
    !isInComment(source, offset) &&
    !keepsSeparatorBeforeDirectives(source, offset)
  )
}

/** Whether a comment holds the character at `offset`. */
function isInComment({ root }: Source, offset: number): boolean {
  const { comments } = root
  const after = findFirstIndex(comments, ({ range }) => range[0] > offset)
  return after > 0 && offset < comments[after - 1].range[1]
}

/**
 * Whether the `;` at `offset`, which only closed directives follow, stays. In a
 * graph it stays after a word that reads a line break, and where the statement
 * reads the whitespace before the directives (docs/flowchart.md, Semicolons).
 */
function keepsSeparatorBeforeDirectives(
  source: Source,
  offset: number,
): boolean {
  const { type } = source.root.body
  return (
    (type !== "FlowchartDiagram" && type !== "AgentflowDiagram") ||
    followsWordReadWithLineBreaks(source, offset) ||
    readsSpaceBeforeDirective(source, offset)
  )
}

/**
 * Whether the statement of a graph that the `;` at `offset` ends reads the
 * whitespace between it and a directive, so that the text without the `;` is
 * rejected or draws something else: a `class`, `click`, or `linkStyle`
 * statement, and the line of a `subgraph`, `flow`, or `connector` that ends
 * with a title in brackets or, of a subgraph, with a name of one word, and of a
 * `flow` or `connector` with a name of no text but whitespace and click ids
 * (docs/flowchart.md and docs/agentflow.md, Semicolons).
 */
function readsSpaceBeforeDirective(source: Source, offset: number): boolean {
  const statement = findStatementBefore(source.root.body, offset)

  /**
   * Whether mermaid.js reads only whitespace, `;`, and `closer` from `end` to
   * the `;`: a directive there is not read.
   */
  function endsAt(end: number, closer = ""): boolean {
    const between = [...textRead(source, end, offset)].filter(
      (character) => character !== ";" && !isWhitespace(character),
    )
    return end <= offset && between.join("") === closer
  }

  switch (statement?.type) {
    case "FlowchartClassStatement":
    case "FlowchartClickCallbackStatement":
    case "FlowchartClickUrlStatement":
    case "FlowchartLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement":
    case "AgentflowClassStatement":
    case "AgentflowClickCallbackStatement":
    case "AgentflowClickUrlStatement":
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement":
      return endsAt(statement.range[1])
    case "FlowchartSubgraphStatement": {
      const { name, title } = statement
      return title === null
        ? isOneWord(name) && endsAt(name.range[1])
        : endsAt(title.range[1], "]")
    }
    case "AgentflowFlowStatement":
    case "AgentflowConnectorStatement": {
      const { name, title } = statement
      if (title !== null) return endsAt(title.range[1], "]")
      // Whitespace is the text of a name that has no other.
      return (
        name !== null &&
        endsAt(name.range[1]) &&
        needsSpaceAfterName(source, statement)
      )
    }
    default:
      return false
  }
}

/**
 * For a line that holds a comment with the mark `%%` that starts with `%%{`,
 * which is no directive, since the directives are items of their own: the
 * number of its items, from the second to the comment, that have whitespace
 * before them (see `ItemLine.percentBraceGaps`). Null for any other line.
 */
function countGapsBeforePercentBrace(
  source: Source,
  parts: readonly Part[],
): number | null {
  const index = parts.findIndex(
    (part) =>
      part.item.type === "Comment" &&
      part.item.mark === "%%" &&
      textRead(source, ...part.item.range).startsWith("%%{"),
  )
  if (index === -1) return null
  return parts.slice(1, index + 1).filter((part) => part.spaceBefore).length
}

/**
 * Whether the printer leaves out the spaces and tabs after a `%%` with nothing
 * else, directives aside, which mermaid.js then does not remove: not where the
 * diagram type keeps them (`keepsEnd`).
 */
function isPrintedAsBarePercents(
  source: Source,
  comment: { readonly type: string; readonly range: Range },
  keepsEnd: boolean,
): boolean {
  return !keepsEnd && trimsToBarePercents(source, comment, isSpaceOrTab)
}

/**
 * Whether the gap from `start` to `end` is printed with a `%%` comment that
 * mermaid.js reads: one on a line of its own that is no comment line once
 * printed (`ItemLine.bareMarker`), or one after the thing before the gap that
 * is printed as `%%` alone.
 */
export function printsBarePercentsBetween(
  source: Source,
  start: number,
  end: number,
): boolean {
  const { trailing, lines } = readGap(source, start, end, false)
  return (
    lines.some((line) => line.bareMarker) ||
    (trailing !== null &&
      findTriviaBetween(source, ...trailing.range).some(
        (item) =>
          item.type === "Comment" &&
          isPrintedAsBarePercents(source, item, trailing.endsWithWhitespace),
      ))
  )
}

/**
 * Whether the printed comment is a comment line that mermaid.js removes (see
 * `isCommentLine`): not where the printer leaves out the whitespace after a
 * `%%` with nothing else, which makes it a line of `%%` alone. For the comment
 * that ends a printed run, `toRun` has decided that with the `;` it drops.
 */
function isPrintedAsCommentLine(
  source: Source,
  part: Part,
  run?: ItemRun,
): boolean {
  const { item } = part
  if (item.type !== "Comment") return false
  // When following a title through removed comment lines, use the actual
  // end of the printed run.
  if (run?.range[1] === item.range[1])
    return isPrintedCommentLineAtEnd(source, item, run.endsWithWhitespace)
  return (
    isCommentLine(source.text, source.root, item) &&
    (!trimsToBarePercents(source, item) ||
      keepsEndWhitespace(source, item, item.range[0], part.startsLine))
  )
}

/**
 * Whether a comment that ends its printed line is printed as a comment line
 * that mermaid.js removes. `endsWithWhitespace` says whether the spaces and
 * tabs at its end are printed. Only they can be left out, so that a no-break
 * space after the `%%` still makes a comment line.
 */
export function isPrintedCommentLineAtEnd(
  source: Source,
  comment: TriviaComment,
  endsWithWhitespace: boolean = keepsEndWhitespace(source, comment),
): boolean {
  return (
    isCommentLine(source.text, source.root, comment) &&
    !isPrintedAsBarePercents(source, comment, endsWithWhitespace)
  )
}

/** The line of the gap that holds the parts of `line`, printed as `run`. */
function toItemLine(
  source: Source,
  line: ScannedLine,
  run: ItemRun,
  blankBefore: boolean,
  whitespaceLineBefore: boolean,
): ItemLine {
  return {
    run,
    blankBefore,
    whitespaceLineBefore,
    directivesOnly: printsOnlyDirectives(line.parts),
    indentation: indentationBefore(source, line),
    bareMarker: line.parts.some(
      (part) =>
        part.item.type === "Comment" &&
        part.item.mark === "%%" &&
        !isPrintedAsCommentLine(source, part, run),
    ),
    percentBraceGaps: countGapsBeforePercentBrace(source, line.parts),
    singlePercent: line.parts.some(
      (part) => part.item.type === "Comment" && part.item.mark === "%",
    ),
    startsWithCommentLine: startsWithCommentLine(source, line.parts),
    commentLinesOnly: holdsCommentLinesOnly(source, line.parts, run),
    printsCommentLine: printsAsCommentLine(source, line.parts, run),
  }
}

/** Whether the printed `run` of `parts` is a comment line (see `ItemLine.printsCommentLine`). */
function printsAsCommentLine(
  source: Source,
  parts: readonly Part[],
  run: ItemRun | null,
): boolean {
  if (run === null) return false
  // mermaid.js removes the line from the comment to its end, also an ignored
  // `;` that stays after it.
  const first = parts.find(
    (part) => !part.separates && part.item.type !== "Directive",
  )
  return first !== undefined && isPrintedAsCommentLine(source, first, run)
}

/** Whether `parts` are comment lines and, besides them, only directives. */
function holdsCommentLinesOnly(
  source: Source,
  parts: readonly Part[],
  run: ItemRun,
): boolean {
  return (
    parts.some((part) => part.item.type === "Comment") &&
    parts.every(
      (part) =>
        part.item.type === "Directive" ||
        isPrintedAsCommentLine(source, part, run),
    )
  )
}

/** The spaces and tabs before the first item of a line, as written. */
function indentationBefore(source: Source, line: ScannedLine): string {
  if (line.parts.length === 0) return ""
  const first = line.parts[0].item.range[0]
  let start = first
  while (
    start > 0 &&
    (source.text[start - 1] === " " || source.text[start - 1] === "\t")
  ) {
    start--
  }
  return source.text.slice(start, first)
}

/**
 * A gap within one line, such as between two statements written on the same
 * line: the items after its last `;` stand with the thing after the gap, the
 * others with the thing before it.
 */
function readSingleLine(
  source: Source,
  line: ScannedLine,
  endsText: boolean,
  keepsInlineDirectivesWithPrevious: boolean,
  dropsSeparatorsBeforeComments: boolean,
  spacesLeadingComment: boolean,
): Gap {
  const lastDirective = keepsInlineDirectivesWithPrevious
    ? line.parts.findLastIndex((part) => part.item.type === "Directive") + 1
    : 0
  const split = endsText
    ? line.parts.length
    : Math.max(line.afterLastSeparator, lastDirective)
  const before = line.parts.slice(0, split)
  const after = line.parts.slice(split)
  const afterLine = { ...line, parts: after }
  const spaced = spacesLeadingComment
    ? spacedAsLeadingComments(afterLine)
    : afterLine
  const leading = toRun(source, spaced.parts, spaced.spaceAfter)
  return {
    trailing: toRun(source, before, after.length > 0 || line.spaceAfter, {
      keepsSeparatorsBeforeItems: true,
      dropsSeparatorsBeforeComments,
    }),
    lines: [],
    leading,
    leadingDirectivesOnly: false,
    leadingStartsWithCommentLine: false,
    leadingPrintsCommentLine: false,
    leadingPercentBraceGaps: null,
    leadingIndentation: "",
    blankAfter: false,
    breaksLine: false,
    trailingEndsWithComment: false,
    whitespaceLineAfter: false,
    semicolonLineRightAfter: false,
    withDirectivesAsLine: null,
    leadingLine:
      leading?.printsOnlyAbsentItems === true
        ? {
            ...toItemLine(
              source,
              { ...line, parts: after },
              // The line of its own puts a line start before the run.
              leading.standingApart(),
              false,
              false,
            ),
            indentation: "",
          }
        : null,
  }
}

/**
 * What starts at an offset between the things that the printers print:
 *
 * - `item`: a comment, a directive, a token that the grammar reads past, or
 *   a supplied opaque node (see `GapItem`).
 * - `separator`: a `;` that separates statements, other than one that
 *   starts where a comment ends. A comment ends before a `;` only where
 *   the line rule ignores it, and no characters of the comment follow it
 *   (ast.md, Comment), so that `;` is an item, printed as written unless
 *   `findTextLineSemicolons` leaves it out: with the
 *   whitespace after it, the `;` lies inside the comment, and a `;` that was
 *   dropped would make a second formatting differ from the first.
 * - `lineTerminator`: a line feed.
 * - `whitespace`: one whitespace character. `breaksLine` is set for a
 *   U+2028 or U+2029 that the comment line of a region that joins lines
 *   follows on its line (`Source.joiningRegions`): a printed comment must
 *   start a line, because a `%%` after other text on its line is not a
 *   comment. It is set too, where the diagram comments end at them
 *   (`Source.commentsEndAtLineSeparators`), for one that ends the comment before
 *   it: the text after it is a new line, and printed on the line of the comment
 *   it would be part of the comment.
 * - `text`: anything else, which belongs to a node.
 *
 * Every scan of the text between printed things reads it with this one
 * function, so that they agree on what is an item.
 */
export type GapElement =
  | { readonly kind: "item"; readonly item: GapItem }
  | { readonly kind: "separator"; readonly token: Token }
  | { readonly kind: "lineTerminator" }
  | { readonly kind: "whitespace"; readonly breaksLine: boolean }
  | { readonly kind: "text" }

/**
 * Reads the element that starts at `offset`, and where it ends. Opaque nodes
 * are complete, disjoint and source-ordered; their internal trivia belongs
 * to their retained source instead of becoming separate gap items.
 */
export function readGapElement(
  source: Source,
  offset: number,
  opaqueNodes: readonly Node[] = [],
): { readonly element: GapElement; readonly end: number } {
  const opaque =
    opaqueNodes[findFirstIndex(opaqueNodes, (node) => node.range[0] >= offset)]
  if (opaque?.range[0] === offset)
    return { element: { kind: "item", item: opaque }, end: opaque.range[1] }
  const trivia = findTriviaBetween(source, offset, offset + 1).at(0)
  if (trivia !== undefined) {
    return { element: { kind: "item", item: trivia }, end: trivia.range[1] }
  }
  const character = source.text[offset]
  if (character === "\n") {
    return { element: { kind: "lineTerminator" }, end: offset + 1 }
  }
  if (isWhitespace(character)) {
    const breaksLine =
      isLineSeparator(character) &&
      (isFollowedByJoiningRegion(source, offset + 1) ||
        startsLastCommentRegion(source, offset + 1) ||
        (source.commentsEndAtLineSeparators &&
          findCommentEndingAt(source, offset) !== undefined))
    return { element: { kind: "whitespace", breaksLine }, end: offset + 1 }
  }
  const token = findTokenStartingAt(source, offset)
  if (token?.value === ";") {
    // A `;` that moved blocks leave behind is dropped as an ignored one is,
    // also before a directive.
    return printedIgnoredSemicolonsOf(source).has(offset) ||
      isLeftByMovedBlocks(source, offset)
      ? {
          element: {
            kind: "item",
            item: source.ignoredSemicolons.has(offset)
              ? token
              : { ...token, type: "IgnoredSemicolon" },
          },
          end: token.range[1],
        }
      : { element: { kind: "separator", token }, end: token.range[1] }
  }
  return { element: { kind: "text" }, end: offset + 1 }
}

/**
 * Whether a `;` that separates statements follows a U+2028 or U+2029 that
 * lies before the gap, which the thing before the gap prints as written (the
 * text of a box, a title, or a subgraph name ends with it): only whitespace
 * and directives lie between them on the line. Such a `;` is kept, as an item.
 * mermaid.js removes a comment line that starts right after U+2028 or
 * U+2029, with the whitespace and line breaks before it, so without the `;`
 * between them the line break and a comment line that follows would be
 * removed and the next line would go on where the character stands: `box
 * red`, U+2028, `;`, and a line `%% c` end the text of the box at the `;`.
 * A U+2028 or U+2029 in the gap is printed as whitespace, and the `;` after
 * it is dropped with it.
 */
function isAfterKeptLineSeparator(
  source: Source,
  gapStart: number,
  offset: number,
): boolean {
  let position = offset
  while (position > 0) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined && isLineSeparator(source.text[position - 1])) {
      // Keep the written terminator of an open directive with its semicolon;
      // removing it would extend the directive into the following line.
      return true
    }
    const before = previousRead(source, position)
    if (before < 0) return false
    const character = source.text[before]
    if (isLineSeparator(character)) return before < gapStart
    if (character === "\n" || !isWhitespace(character)) return false
    position = before
  }
  return false
}

/**
 * Whether the `;` at `offset`, which separates statements and stands in the gap
 * that starts at `gapStart`, stays with what stands before it wherever it is in
 * the gap: after a U+2028 or U+2029 of the gap, where it ends a style, or where
 * the name before it needs it.
 */
function staysWithPrevious(
  source: Source,
  gapStart: number,
  offset: number,
): boolean {
  return (
    isAfterKeptLineSeparator(source, gapStart, offset) ||
    keepsStyleTerminator(source, offset) ||
    keepsNameTerminator(source, offset)
  )
}

/**
 * Whether the printer drops the `;` at `offset`, which separates statements,
 * before the comment that follows it on its line, in an agentflow diagram.
 */
export function isDroppedBeforeComment(
  source: Source,
  offset: number,
): boolean {
  if (source.text[offset] !== ";" || source.ignoredSemicolons.has(offset))
    return false
  let position = offset + 1
  while (
    isInlineWhitespace(source.text[position]) ||
    source.text[position] === ";"
  )
    position++
  if (
    findTriviaBetween(source, position, position + 1).at(0)?.type !== "Comment"
  )
    return false
  const gapStart =
    findStatementBefore(source.root.body, offset)?.range[1] ?? offset
  return (
    isUnreadBeforeComment(source, offset, false) &&
    !staysWithPrevious(source, gapStart, offset)
  )
}

/**
 * Splits the gap into lines, keeping the items of each line.
 */
function scanLines(
  source: Source,
  start: number,
  end: number,
  keepsSeparators: boolean,
  relocatedWhitespace: readonly Range[],
  omittedRanges: readonly Range[],
  opaqueNodes: readonly Node[],
  joinedLineFeed: number | undefined,
): ScannedLine[] {
  const lines: ScannedLine[] = [newLine()]
  let current = lines[0]
  let spacePending = false
  let offset = start

  /** Adds a part to the current line. */
  function addPart(item: GapItem, separates: boolean): void {
    current.parts.push({
      item,
      spaceBefore: spacePending,
      startsLine:
        current.parts.length === 0 && (start === 0 || lines.length > 1),
      separates,
    })
    current.canBeEmpty = false
    spacePending = false
  }

  /** Starts a new line. Only a line terminator can leave an empty line behind. */
  function breakLine(isLineTerminator: boolean): void {
    current.spaceAfter = spacePending
    if (!isLineTerminator) current.canBeEmpty = false
    current = newLine()
    lines.push(current)
    spacePending = false
  }

  while (offset < end) {
    const position = offset
    const omitted = findCoveringRange(omittedRanges, position)
    if (omitted !== undefined) {
      offset = Math.min(end, omitted[1])
      continue
    }
    const { element, end: elementEnd } = readGapElement(
      source,
      offset,
      opaqueNodes,
    )
    switch (element.kind) {
      case "item":
        if (
          !keepsSeparators &&
          isDroppedSemicolon(source, element.item.range[0])
        ) {
          addPart(element.item, true)
          current.afterLastSeparator = current.parts.length
        } else {
          addPart(element.item, false)
        }
        break
      case "separator": {
        const stays =
          !keepsSeparators && staysWithPrevious(source, start, offset)
        addPart(element.token, !(keepsSeparators || stays))
        // A `;` that stays after a U+2028 or U+2029 ends what stands with
        // the thing before the gap, as a `;` that is dropped does.
        if (!keepsSeparators) {
          current.afterLastSeparator = current.parts.length
        }
        break
      }
      case "lineTerminator":
        if (joinedLineFeed !== undefined && offset >= joinedLineFeed)
          spacePending = true
        else breakLine(true)
        break
      case "whitespace":
        if (element.breaksLine) breakLine(false)
        // A meaningful indentation run can have moved to the next row's
        // printed column. Keep trivia here without printing that run twice
        // (docs/treemap.md, Carried indentation and Comments).
        else if (findCoveringRange(relocatedWhitespace, position) === undefined)
          spacePending = true
        break
      default:
        // Text that belongs to a node.
        throw new Error(
          `prettier-plugin-mmd: unexpected text ${JSON.stringify(source.text.slice(offset, offset + 20))} at offset ${offset} between printed nodes`,
        )
    }
    offset = elementEnd
  }
  current.spaceAfter = spacePending
  return lines
}

/**
 * Whether the region of a comment line of a state diagram that joins no lines
 * starts at `offset`: mermaid.js reads the U+2028 or U+2029 before it as a
 * line end when it removes the region, so a directive of the region stands on a
 * line of its own. Where a line break of the region stands before its first
 * directive or comment, that line break ends the line, and the character gives
 * no break of its own (docs/state.md, Line separators).
 */
function startsLastCommentRegion(source: Source, offset: number): boolean {
  if (
    source.root.body.type !== "StateDiagram" ||
    !source.joiningRegions.some(
      (region) => region.start === offset && !region.hasTextAfter,
    )
  )
    return false
  let position = offset
  while (
    position < source.text.length &&
    source.text[position] !== "\n" &&
    isWhitespace(source.text[position])
  )
    position++
  return source.text[position] !== "\n"
}

/**
 * Whether the comment line of a region that joins lines starts at `offset`
 * after nothing but whitespace and directives on the same line.
 */
function isFollowedByJoiningRegion(source: Source, offset: number): boolean {
  const { text } = source
  let position = offset
  while (position < text.length) {
    const trivia = findTriviaBetween(source, position, position + 1).at(0)
    if (trivia?.type === "Comment") {
      return source.joiningRegions.some(
        (region) => region.comment.range[0] === trivia.range[0],
      )
    }
    if (trivia?.type === "Directive") {
      position = trivia.range[1]
      continue
    }
    const character = text[position]
    if (character === "\n" || !isWhitespace(character)) return false
    position++
  }
  return false
}

/**
 * Whether a line prints nothing but directives: a `;` that separates
 * statements is dropped, so it does not count (see `toRun`).
 */
function printsOnlyDirectives(parts: readonly Part[]): boolean {
  return (
    parts.some((part) => part.item.type === "Directive") &&
    parts.every((part) => part.separates || part.item.type === "Directive")
  )
}

/** Whether the first part is a comment that is a comment line. */
function startsWithCommentLine(
  source: Source,
  parts: readonly Part[],
): boolean {
  return parts.length > 0 && isPrintedAsCommentLine(source, parts[0])
}

/** Makes an empty scanned line. */
function newLine(): ScannedLine {
  return {
    parts: [],
    canBeEmpty: true,
    spaceAfter: false,
    afterLastSeparator: 0,
  }
}

/**
 * Whether a part is a directive or a `;` that the line rule ignores, which
 * mermaid.js reads as not there, and no `;` that separates statements.
 */
function isAbsentItem(part: Part): boolean {
  return (
    !part.separates &&
    (part.item.type === "Directive" || part.item.type === "IgnoredSemicolon")
  )
}

/**
 * Prints the parts of one line as written, collapsing whitespace, or returns
 * null when no item is printed.
 *
 * A `;` that separates statements is dropped and counts as whitespace
 * (docs/flowchart.md, Semicolons), except in a run that stands after a statement on its line
 * (`keepsSeparatorsBeforeItems`), where a `;` with an item after it is kept.
 * Without it, the whitespace before that item would be read with the
 * statement: `class A c; %%{init: {}}%%` is accepted, and
 * `class A c %%{init: {}}%%` is rejected.
 */
function toRun(
  source: Source,
  parts: readonly Part[],
  spaceAfter: boolean,
  options: {
    readonly keepsSeparatorsBeforeItems?: boolean
    readonly dropsSeparatorsBeforeComments?: boolean
    readonly keepEndWhitespace?: boolean
    /** Whether the run is printed after whitespace or starts its line. */
    readonly standsApart?: boolean
  } = {},
): ItemRun | null {
  const {
    keepsSeparatorsBeforeItems = false,
    dropsSeparatorsBeforeComments = false,
  } = options
  const doc: Doc[] = []
  const docWithSemicolonsAgainstItems: Doc[] = []
  const separators: number[] = []
  let spaceBefore = false
  let spaceWithin = false
  let spacePending = false
  let firstPrinted: Part | undefined, printed: Part | undefined
  const printedParts: Part[] = []
  // Whether the first of the directives that touch each other is printed
  // apart from what precedes it.
  let apart = options.standsApart === true
  for (const [index, part] of parts.entries()) {
    const space: boolean =
      spacePending ||
      part.spaceBefore ||
      isTouchingComment(source, part.item) ||
      isTouchingDirective(source, part.item, apart)
    // A `;` that is left out is no item of the line: what touches it stays
    // touching.
    if (findTextLineSemicolons(source).has(part.item.range[0])) {
      spacePending = space
      continue
    }
    if (startsDirectiveRun(source, part.item))
      apart = space || (printed === undefined && options.standsApart === true)
    if (
      !isPrintedPart(
        source,
        parts,
        index,
        keepsSeparatorsBeforeItems,
        dropsSeparatorsBeforeComments,
      )
    ) {
      // A dropped `;` that the line rule ignores is no whitespace: what touches
      // it, as a directive does, stays touching.
      if (part.item.type === "IgnoredSemicolon") spacePending = space
      else spacePending = true
      continue
    }
    if (printed === undefined) spaceBefore = space
    else if (space) {
      doc.push(" ")
      if (part.item.type !== "IgnoredSemicolon")
        docWithSemicolonsAgainstItems.push(" ")
      spaceWithin = true
    }
    if (part.separates) separators.push(part.item.range[0])
    firstPrinted ??= part
    doc.push(printItem(source, part.item))
    docWithSemicolonsAgainstItems.push(printItem(source, part.item))
    printed = part
    printedParts.push({ ...part, spaceBefore: space })
    spacePending = false
  }
  if (printed === undefined) return null
  const tail = bareSemicolonTail(source, printed.item)
  let docBeforeLineBreak: Doc = doc
  if (tail === "" && printed.item.type === "Directive") {
    const [start, end] = printed.item.range
    const written = endBeforeTakenWhitespace(source.root, printed.item.range)
    if (written < end)
      docBeforeLineBreak = [
        ...doc.slice(0, -1),
        replaceEndOfLine(source.text.slice(start, written)),
      ]
  }
  // Where nothing is printed before the item on its line, the `;` that are
  // dropped before it are no text that stands before it.
  const first = firstPrinted === printed ? parts[0] : printed
  const endsWithWhitespace =
    tail !== "" ||
    options.keepEndWhitespace === true ||
    keepsEndWhitespace(
      source,
      printed.item,
      first.item.range[0],
      first.startsLine,
    )
  if (tail !== "") {
    doc.push(tail)
    docWithSemicolonsAgainstItems.push(tail)
  } else if (printed.item.type === "Comment") {
    // A line break that keeps the written indentation of the next line removes
    // nothing by itself, so a comment removes its own end whitespace.
    const written = source.text.slice(
      printed.item.range[0],
      printed.item.range[1],
    )
    if (endsWithSpaceOrTab(written) && !endsWithWhitespace) {
      doc.push(trim)
      docWithSemicolonsAgainstItems.push(trim)
    }
  }
  return {
    standingApart: () => ({
      ...(toRun(source, parts, spaceAfter, {
        ...options,
        standsApart: true,
      }) as ItemRun),
      spaceBefore: true,
    }),
    printedParts,
    range: [(firstPrinted as Part).item.range[0], printed.item.range[1]],
    doc,
    docBeforeLineBreak,
    docWithSemicolonsAgainstItems,
    spaceBefore,
    startsWithIgnoredSemicolon:
      (firstPrinted as Part).item.type === "IgnoredSemicolon",
    spaceAfter: spaceAfter || spacePending,
    spaceWithin,
    separators,
    absentItems: parts.every(isAbsentItem)
      ? parts.map((part) => ({
          range: part.item.range,
          doc: printItem(source, part.item),
          isSemicolon: part.item.type === "IgnoredSemicolon",
          isUnclosed: isUnclosedDirective(part.item),
        }))
      : null,
    printsOnlyAbsentItems: printedParts.every(isAbsentItem),
    tail,
    endsWithWhitespace,
  }
}

/** The printed line that a directive ends, as a block printer knows it. */
export interface LineEndPlace {
  /** The statement of the line, where it holds one. */
  readonly statement: Node | undefined
  /** Whether the line opens a block. */
  readonly opensBlock: boolean
  /** Whether another statement stands before the statement on the line. */
  readonly followsStatement?: boolean
}

/**
 * Whether the directive at `offset` follows a `%%` with only whitespace, line
 * breaks, and directives between the `%%` and a U+2028, a U+2029, or the start
 * of the text that holds the `%%`. Such a directive stays touching
 * (docs/compatibility.md, Directives at the end of a line).
 */
export function followsLeadingPercents(
  source: Source,
  offset: number,
): boolean {
  // A `%%` that closes a directive is none of its own.
  if (
    source.text.slice(Math.max(offset - 2, 0), offset) !== "%%" ||
    findClosedDirectiveRangeEndingAt(source, offset) !== undefined
  )
    return false
  let position = offset - 2
  for (;;) {
    const directive = findClosedDirectiveRangeEndingAt(source, position)
    const before = source.text[position - 1]
    if (directive !== undefined) position = directive[0]
    else if (before === "\u2028" || before === "\u2029") return true
    else if (before !== undefined && isWhitespace(before)) position--
    else break
  }
  const text = findTextNodeAt(source, offset - 2)
  return text === undefined || position <= text.range[0]
}

/** The node without children that holds `offset`. */
function findTextNodeAt(source: Source, offset: number): Node | undefined {
  // Start from the statement at the offset, found by halving, not from the
  // first statement of the body. A line of a block that stands after its
  // statements is in none of them.
  const statement = findStatementBefore(source.root.body, offset + 1)
  if (statement === undefined || offset >= statement.range[1])
    return findLeafNodeAt(source.root.body, offset)
  return findLeafNodeAt(statement, offset) ?? statement
}

/** The node without children below `node` that holds `offset`. */
function findLeafNodeAt(node: Node, offset: number): Node | undefined {
  const child = childrenOf(node).find(
    (item) => item.range[0] <= offset && offset < item.range[1],
  )
  if (child === undefined) return undefined
  return findLeafNodeAt(child, offset) ?? child
}

/**
 * Whether one space stands before `item`, a directive that touches the text of
 * a description block which is printed with the `:`, in a diagram type that
 * prints one before it on such a line, so that a second format does not add it
 * (docs/compatibility.md, Directives at the end of a line). A directive that
 * touches a `;` stays touching it, unless `isLeftOut` says that the `;` is not
 * printed, so that the directive follows the text.
 */
export function takesSpaceAfterRewrittenText(
  source: Source,
  item: { readonly range: Range },
  isLeftOut: boolean,
): boolean {
  return (
    (isLeftOut || !source.ignoredSemicolons.has(item.range[0] - 1)) &&
    !followsLeadingPercents(source, item.range[0])
  )
}

/**
 * Whether one space stands before `item`, a directive or a hidden form which
 * touches what precedes it and ends a printed line (docs/compatibility.md,
 * Directives at the end of a line). A block printer gives the `place` of the
 * line; without it, the line is found in the source, and only directives and
 * hidden forms may follow the item there.
 */
export function takesSpaceAtLineEnd(
  source: Source,
  item: DirectiveItem | { readonly range: Range },
  place?: LineEndPlace,
): boolean {
  const [offset, end] = item.range
  const before = source.text[offset - 1]
  if (before === undefined || isWhitespace(before)) return false
  if (followsLeadingPercents(source, offset)) return false
  // A block printer asks only for the directives that end a printed line.
  // Without it, the line stays as the source has it, with what stands before the
  // item beside it. The directives before it are asked first: that holds for all
  // but the first of directives that touch each other, so that the rest of the
  // line is not read for each one.
  if (
    place === undefined &&
    (followsDirective(source, offset) ||
      !isFollowedByDirectivesOnly(source, end) ||
      staysAtSemicolon(source, offset))
  )
    return false
  return !staysTouching(source, item, place ?? findPlaceAt(source, offset))
}

/**
 * The offsets in `[start, end)` where one space is added between directives
 * that touch each other before a `:` of the statement, inside the name or the
 * value that is printed as written: mermaid.js drops the whitespace at its end
 * (docs/compatibility.md, Directives that touch each other).
 */
export function findDirectiveSpacesBeforeColon(
  source: Source,
  start: number,
  end: number,
): number[] {
  const offsets: number[] = []
  /** The directives of the run that is being read, but for its first. */
  let run: number[] = []
  const directives = findDirectiveRangesBetween(source, start, end)
  for (const [index, [, directiveEnd]] of directives.entries()) {
    const next = directives.at(index + 1)?.[0]
    if (
      next !== undefined &&
      skipBlanksForward(source, directiveEnd) === next
    ) {
      run.push(next)
      continue
    }
    // The name of a Gantt task ends before the last directive.
    const following = skipBlanksAndDirectives(source, directiveEnd)
    if (isColonAt(source, following)) {
      appendItems(
        offsets,
        run.filter((at) => takesSpaceBetweenDirectives(source, at)),
      )
    }
    run = []
  }
  return offsets
}

/**
 * Whether the `:` at `offset` is a punctuator of its own, not the start of a
 * text such as the string `":y"`.
 */
function isColonAt(source: Source, offset: number): boolean {
  const token = findStructuralToken(source, offset)
  return (
    token?.type === "Punctuator" &&
    token.range[0] === offset &&
    token.range[1] === offset + 1 &&
    source.text[offset] === ":"
  )
}

/** The offset after the spaces and tabs that start at `offset`. */
function skipBlanksForward(source: Source, offset: number): number {
  let position = offset
  while (isSpaceOrTab(source.text[position] ?? "")) position++
  return position
}

const runStartsBySource = new WeakMap<Source, Map<number, Range>>()

const spacedRunsBySource = new WeakMap<Source, Map<string, boolean>>()

/**
 * Whether one space is added before the closed directive at `offset`, which
 * touches another one: where the first directive of its run stands after
 * whitespace or starts its line (docs/compatibility.md, Directives that touch
 * each other). `apart` says that the printer puts whitespace or a line start
 * before the run where the source has none. A run is closed directives with
 * nothing but spaces, tabs, and a left-out colon between them.
 */
export function takesSpaceBetweenDirectives(
  source: Source,
  offset: number,
  apart = false,
): boolean {
  return (
    findClosedDirectiveRangeStartingAt(source, offset) !== undefined &&
    findPreviousTouchingDirective(source, offset) !== undefined &&
    isSpacedRun(source, offset, apart)
  )
}

/**
 * The closed directives of a gap that only whitespace parts: where the first of
 * them starts, and where the gap ends, up to which its line feeds are joined.
 */
interface JoinedRun {
  start: number
  readonly end: number
}

/**
 * Whether one space stands between the directives of the run that holds the one
 * at `offset`. With `apart`, the printed text puts whitespace before the run.
 * The run reads on over the line feeds before `joinedEnd`, which are joined.
 */
function isSpacedRun(
  source: Source,
  offset: number,
  apart: boolean,
  joinedEnd = 0,
): boolean {
  const first = findRunStart(source, offset)
  let runs = spacedRunsBySource.get(source)
  if (runs === undefined) spacedRunsBySource.set(source, (runs = new Map()))
  const key = `${first[0]} ${apart} ${joinedEnd}`
  let spaced = runs.get(key)
  if (spaced === undefined)
    runs.set(key, (spaced = spacesRunAt(source, first, apart, joinedEnd)))
  return spaced
}

/**
 * Whether one space is printed before the closed directive at `offset`, which a
 * gap prints after a closed one: between those of a run as the run takes it,
 * also where whitespace parts them, which the gap prints nothing for. With
 * `keepsWritten`, such whitespace is one space whatever the run takes. Where
 * the gap joins a line feed between two of its directives, `joined` gives the
 * run that they are on the printed line.
 */
function takesSpaceInRun(
  source: Source,
  offset: number,
  apart: boolean,
  keepsWritten: boolean,
  joined: JoinedRun | undefined,
): boolean {
  const previous = findPreviousDirectiveOfRun(source, offset)
  if (keepsWritten && previous !== undefined && previous[1] < offset)
    return true
  if (joined !== undefined)
    return isSpacedRun(source, joined.start, apart, joined.end)
  return previous !== undefined && isSpacedRun(source, offset, apart)
}

/** The first directive of the run that holds the closed one at `offset`. */
function findRunStart(source: Source, offset: number): Range {
  let starts = runStartsBySource.get(source)
  if (starts === undefined) runStartsBySource.set(source, (starts = new Map()))
  // Each directive of the run is passed once.
  const passed: number[] = []
  let directive: Range = [
    offset,
    findClosedDirectiveRangeStartingAt(source, offset)![1],
  ]
  let first = starts.get(offset)
  while (first === undefined) {
    passed.push(directive[0])
    const previous = findPreviousDirectiveOfRun(source, directive[0])
    if (previous === undefined) first = directive
    else {
      directive = previous
      first = starts.get(previous[0])
    }
  }
  for (const start of passed) starts.set(start, first)
  return first
}

/**
 * The closed directive before the one at `offset` in the same run: only spaces,
 * tabs, and a header colon that is left out stand between them.
 */
function findPreviousDirectiveOfRun(
  source: Source,
  offset: number,
): Range | undefined {
  let end = offset
  while (
    isSpaceOrTab(source.text[end - 1] ?? "") ||
    isLeftOutColon(source, end - 1)
  )
    end--
  return findClosedDirectiveRangeEndingAt(source, end)
}

/**
 * The closed directive that the one at `offset` touches in the output: it ends
 * at `offset`, or only a header colon that is left out stands between them.
 * Where whitespace stands before that colon, one space is printed already.
 */
function findPreviousTouchingDirective(
  source: Source,
  offset: number,
): Range | undefined {
  return findClosedDirectiveRangeEndingAt(
    source,
    isLeftOutColon(source, offset - 1) ? offset - 1 : offset,
  )
}

/** Whether a closed directive that is no hidden form starts at `offset`. */
function startsClosedDirective(source: Source, offset: number): boolean {
  return (
    findClosedDirectiveRangeStartingAt(source, offset) !== undefined &&
    findHiddenFormStartingAt(source, offset) === undefined
  )
}

/** Where what precedes the spaces, tabs, and directives before `offset` ends. */
function findWordEndBefore(source: Source, offset: number): number {
  let end = offset
  for (;;) {
    if (isSpaceOrTab(source.text[end - 1] ?? "")) end--
    else {
      const directive = findClosedDirectiveRangeEndingAt(source, end)
      if (directive === undefined) return end
      end = directive[0]
    }
  }
}

/**
 * The keyword that the directive at `offset` follows with only directives and
 * whitespace between them, or an empty string.
 */
function findKeywordBefore(source: Source, offset: number): string {
  const token = findTokenEndingBefore(source, offset)
  if (token?.type !== "Keyword") return ""
  let at = token.range[1]
  for (const item of findTriviaBetween(source, at, offset)) {
    if (
      item.type !== "Directive" ||
      source.text.slice(at, item.range[0]).trim() !== ""
    )
      return ""
    at = item.range[1]
  }
  return source.text.slice(at, offset).trim() === ""
    ? source.text.slice(...token.range)
    : ""
}

/**
 * `isSpacedRun` for the run whose first directive is `first`. A run that ends
 * its line takes the space where its first directive takes one before it, and a
 * run inside a line only where it stands apart from what precedes it, in the
 * source or, with `apart`, in the printed text.
 */
function spacesRunAt(
  source: Source,
  first: Range,
  apart: boolean,
  joinedEnd: number,
): boolean {
  const [offset, end] = first
  const { body } = source.root
  // mermaid.js ends a line at a U+2028 or a U+2029 too.
  const lineStart = Math.max(
    lineStartOf(source, offset),
    source.text.lastIndexOf("\u2028", offset) + 1,
    source.text.lastIndexOf("\u2029", offset) + 1,
  )
  let last = end
  for (;;) {
    let next = last
    while (
      isSpaceOrTab(source.text[next] ?? "") ||
      isLeftOutColon(source, next) ||
      (next < joinedEnd && isWhitespace(source.text.charAt(next)))
    )
      next++
    const directive = findClosedDirectiveRangeStartingAt(source, next)
    if (directive === undefined) break
    last = directive[1]
  }
  const preceding = findStatementBefore(body, offset)
  // The gap in a title or an accessibility line is part of its text. Directives
  // after a U+2028 or a U+2029 are printed on the line of the text, and on a
  // line of their own where a comment follows them.
  if (
    preceding !== undefined &&
    preceding.range[1] >
      (isFollowedByComment(source, last)
        ? lineStart
        : lineStartOf(source, offset)) &&
    !hasRemovedLineFeed(source, preceding.range[1], offset) &&
    // The accDescription of a C4 diagram is an accessibility line too.
    (isTextLine(preceding) || preceding.type === "C4AccDescriptionStatement")
  )
    return false
  if (followsLeadingPercents(source, offset)) return false
  const before = source.text.slice(lineStart, offset).trim()
  // In a Gantt chart, where no value takes the space, a space in the run would
  // be read with the whitespace or the line break before a `%%{` that follows
  // and starts no directive (docs/gantt.md, Comments).
  if (
    body.type === "GanttDiagram" &&
    findOpeningAfter(source, last) !== undefined &&
    (before === "" ||
      readsSpaceIntoNoValue(source, findPlaceAt(source, offset).statement))
  )
    return false
  // After a word that can start a title, a space between the directives is one
  // of two, which mermaid.js reads as a title. It draws a sequence diagram the
  // same.
  if (
    body.type !== "SequenceDiagram" &&
    endsWithTitleWord(source, findWordEndBefore(source, offset))
  )
    return false
  // In a treemap, mermaid.js rejects the space after a row, and in a treemap and
  // a treeView a space on a line of directives moves the indentation of the next
  // line. In a sankey diagram it rejects a line of whitespace only.
  if (
    body.type === "TreemapDiagram" ||
    (before === "" &&
      (body.type === "TreeviewDiagram" || body.type === "SankeyDiagram"))
  )
    return false
  // In a flowchart, mermaid.js rejects two spaces after `style`, `classDef`, or
  // `linkStyle`, and anywhere in a `class` statement, and draws another figure
  // with two after `subgraph`.
  const keyword = findKeywordBefore(source, offset)
  if (
    body.type === "FlowchartDiagram" &&
    (keyword === "style" ||
      keyword === "classDef" ||
      keyword === "linkStyle" ||
      keyword === "subgraph" ||
      (preceding?.type === "FlowchartClassStatement" &&
        offset < preceding.range[1]))
  )
    return false
  // A second space in the gap before a first style `fill` would be read before
  // the style.
  if (preceding?.type === "FlowchartLinkStyleStatement") {
    const style = preceding.styles[0]?.range[0]
    if (
      style !== undefined &&
      offset < style &&
      keepsDirectiveGap(source, preceding, style)
    )
      return false
  }
  if (body.type === "ClassDiagram") {
    // mermaid.js rejects two spaces after `note`, and a line of whitespace
    // after a bare `%%` (docs/compatibility.md, Directives that touch each
    // other).
    if (keyword === "note") return false
    const above = source.text.slice(0, lineStart).trimEnd()
    if (
      before === "" &&
      above.slice(above.lastIndexOf("\n") + 1).trim() === "%%"
    )
      return false
  }
  let semicolon = last
  while (isSpaceOrTab(source.text[semicolon])) semicolon++
  let after = semicolon
  while (source.text[after] === ";" || isSpaceOrTab(source.text[after])) after++
  // A `;` that the line rule ignores before more text on the line stays where it
  // is, and so does what stands before it.
  if (
    source.ignoredSemicolons.has(semicolon) &&
    !isFollowedByDirectivesOnly(source, after)
  )
    return false
  // Any other `;` is dropped or ends the printed line.
  const endsLine =
    source.text[semicolon] === ";" || isFollowedByDirectivesOnly(source, last)
  // Inside a `click` statement of a flowchart or of an agentflow diagram,
  // mermaid.js reads exactly one whitespace character between two units.
  if (
    !endsLine &&
    preceding !== undefined &&
    offset < preceding.range[1] &&
    preceding.type.includes("Click") &&
    (body.type === "FlowchartDiagram" || body.type === "AgentflowDiagram")
  )
    return false
  // A name or a value that one more space would change. A node of a tree holds
  // the ones below it, which `findPlaceAt` follows.
  const ended =
    before === "" ? undefined : findPlaceAt(source, offset).statement
  if (ended !== undefined && takesNoFurtherSpace(source, ended, offset))
    return false
  if (before === "") {
    // A line after an erased `click` stands at the first column, where a space
    // that the removed directives leave would be a line that mermaid.js
    // rejects (docs/agentflow.md, Click statements).
    if (
      preceding !== undefined &&
      preceding.type.startsWith("Agentflow") &&
      holdsErasedClick(preceding as AgentflowStatement)
    )
      return false
    // In a Venn diagram, a line of a text stays at the first column.
    return (
      endsLine ||
      offset !== lineStart ||
      findStatementBefore(body, after + 1)?.type !== "VennTextStatement"
    )
  }
  // A run that already stands apart from what precedes it takes the space; one
  // that touches it does where its first directive takes one before it.
  if (endsLine)
    return (
      apart ||
      isWhitespace(source.text[offset - 1]) ||
      !staysTouching(source, { range: first }, findPlaceAt(source, offset))
    )
  // Inside a line, the space is added only where the printed text has one
  // before the run.
  return (
    apart ||
    isWhitespace(source.text[offset - 1]) ||
    source.text[offset - 1] === ";"
  )
}

/**
 * Whether one more space before a directive on the line of the statement
 * changes what mermaid.js draws: after the name of a section or of a kanban
 * column, which is then drawn apart from the same name without it, after a
 * mindmap text without a shape, which a text that wraps draws, after a mindmap
 * class that the CSS of the diagram can read, after a value or a task name
 * whose end a declared `white-space` shows, after a timeline period
 * `section` or `title`, which is then read as that statement, and after the
 * state of a note before a `:` that one whitespace character stands before
 * (docs/compatibility.md, Directives that touch each other).
 */
function takesNoFurtherSpace(
  source: Source,
  statement: Node,
  offset: number,
): boolean {
  switch (statement.type) {
    case "GanttSectionStatement":
    case "JourneySectionStatement":
    case "TimelineSectionStatement":
      return true
    case "KanbanNode":
      return statement.shape === null && statement.data.length === 0
    case "MindmapNode":
      return statement.shape === null
    case "MindmapClassStatement":
      return holdsReadableClassText(source, statement)
    // The name ends at the colon: the data after it is read without the
    // whitespace at the ends of each part.
    case "GanttTaskStatement":
    case "JourneyTaskStatement": {
      const colon = findStructuralToken(source, statement.description.range[1])
      return (
        colon !== undefined &&
        offset < colon.range[0] &&
        isReachedByWhiteSpace(source, ...statement.description.range)
      )
    }
    case "GanttAxisFormatStatement":
      return isReachedByWhiteSpace(source, ...statement.value.range)
    // On a note on one line, the `:` after one whitespace character starts the
    // text, and after two it is the text.
    case "StateNoteStatement": {
      const colon = findStructuralToken(source, offset)
      return (
        colon !== undefined &&
        isColonAt(source, colon.range[0]) &&
        statement.state !== null &&
        textRead(source, statement.state.range[1], colon.range[0]).length === 1
      )
    }
    case "StateAliasDefinitionStatement":
      return (
        statement.secondDescription !== null &&
        isReachedByWhiteSpace(source, ...statement.secondDescription.range)
      )
    case "TimelinePeriodStatement":
      return ["section", "title"].includes(
        statement.period.value.trim().toLowerCase(),
      )
    default:
      return false
  }
}

/**
 * Whether a line feed in `[from, to)` is one that a comment removes: what
 * follows it is read on the same line, and stands on a line of its own.
 */
function hasRemovedLineFeed(source: Source, from: number, to: number): boolean {
  for (
    let feed = source.text.indexOf("\n", from);
    feed !== -1 && feed < to;
    feed = source.text.indexOf("\n", feed + 1)
  )
    if (source.removedLineFeeds.has(feed)) return true
  return false
}

/** The printed line that a directive at `offset` ends. */
function findPlaceAt(source: Source, offset: number): LineEndPlace {
  const { body } = source.root
  // A tree holds its nodes under one root.
  let statement: Node | undefined =
    "root" in body && body.root !== null && body.root.range[0] < offset
      ? body.root
      : findStatementBefore(body, offset)
  // A node of a tree holds its decorations and the nodes below it.
  for (let child = statement; child !== undefined;) {
    statement = child
    const held: readonly Node[] = [
      ...("decorations" in child ? (child.decorations as readonly Node[]) : []),
      ...("children" in child ? (child.children as readonly Node[]) : []),
    ]
    child = held.findLast((node) => node.range[0] < offset)
  }
  if (
    statement === undefined ||
    (statement.range[1] < offset &&
      source.text.slice(statement.range[1], offset).includes("\n"))
  ) {
    return { statement: undefined, opensBlock: false }
  }
  return {
    statement,
    opensBlock: !source.text.slice(statement.range[0], offset).includes("\n"),
    followsStatement: followsTextOnLine(source, statement.range[0]),
  }
}

/** Whether text stands before `offset` on its line. */
export function followsTextOnLine(source: Source, offset: number): boolean {
  return source.text.slice(lineStartOf(source, offset), offset).trim() !== ""
}

/**
 * Whether a directive after the header of the diagram stays touching it: a
 * version that counts rejects the space there (docs/compatibility.md,
 * Directives at the end of a line).
 */
function keepsHeaderTouching(source: Source, offset: number): boolean {
  const { body } = source.root
  switch (body.type) {
    // Also where only a row follows: in a treemap, the space would be a run
    // that indents it (docs/treemap.md, Carried indentation).
    case "RequirementDiagram":
    case "SankeyDiagram":
    case "TreemapDiagram":
    case "TreeviewDiagram":
      return true
    // Where another line follows.
    case "IshikawaDiagram":
    case "MindmapDiagram":
      return body.root !== null
    case "KanbanDiagram":
      return body.body.length > 0
    // A directive on the header line that a statement follows; a hidden form is
    // neither, and takes the space. The retained forms before the header word
    // and a line break in a directive end no header line.
    case "GitgraphDiagram": {
      const header = findStructuralToken(
        source,
        body.textBeforeHeader.at(-1)?.range[1] ?? body.range[0],
      )
      return (
        findHiddenFormStartingAt(source, offset) === undefined &&
        header !== undefined &&
        indexOutsideDirectives(source, "\n", header.range[1]) >= offset &&
        body.body.some((item) => item.type !== "GitgraphIgnoredText")
      )
    }
    default:
      return false
  }
}

/** A directive, or a hidden form that has the shape of one. */
type DirectiveItem = TriviaDirective | Node

/** Whether the item is a directive; a block printer gives only its range. */
function isDirectiveItem(
  item: DirectiveItem | { readonly range: Range },
): boolean {
  return !("type" in item) || item.type === "Directive"
}

/**
 * The diagram types where a `.`, a `+`, a `[`, or a `(` before a directive is a
 * mark that takes no whitespace on that side.
 */
const markBodies: ReadonlySet<string> = new Set([
  "ArchitectureDiagram",
  "CynefinDiagram",
  "EventmodelingDiagram",
  "InfoDiagram",
  "PacketDiagram",
  "PieDiagram",
  "RadarDiagram",
  "WardleyDiagram",
])

/**
 * Whether a directive or a hidden form stands before `offset`, with nothing but
 * `;`, spaces, tabs, and a left-out colon between them: directives that touch
 * each other, also across a `;`, count as one.
 */
function followsDirective(source: Source, offset: number): boolean {
  let previous = offset
  while (
    ";  \t".includes(source.text[previous - 1] ?? "\n") ||
    isLeftOutColon(source, previous - 1)
  )
    previous--
  return (
    findClosedDirectiveRangeEndingAt(source, previous) !== undefined ||
    findHiddenFormEndingAt(source, previous) !== undefined
  )
}

/**
 * Whether an item at `offset` touches a `;` that the line rule ignores, or one
 * that is no part of a statement, which it stays touching
 * (docs/compatibility.md, Lines that hold a `;`).
 */
function staysAtSemicolon(source: Source, offset: number): boolean {
  // Where the `;` is left out, the item follows the text before it.
  if (findTextLineSemicolons(source).has(offset - 1)) return false
  if (source.ignoredSemicolons.has(offset - 1)) return true
  if (source.text[offset - 1] !== ";") return false
  const statement = findStatementBefore(source.root.body, offset)
  return (
    statement === undefined ||
    statement.range[1] < offset ||
    statement.type.endsWith("EmptyStatement")
  )
}

/**
 * Whether a comment that opens with `%%{` follows `offset`, after whitespace,
 * directives, and the lines that are printed as comment lines that mermaid.js
 * removes: `spaced` where whitespace stands before it once they are removed,
 * `touching` where none does, and undefined where none follows.
 */
function findOpeningAfter(
  source: Source,
  offset: number,
): "spaced" | "touching" | undefined {
  let position = offset
  let spaced = false
  for (;;) {
    const from = position
    // `isWhitespace` takes the empty string past the end of the text too.
    while (
      position < source.text.length &&
      isWhitespace(source.text.charAt(position))
    )
      position++
    spaced ||= position > from
    if (isUnclosedOpening(source, position))
      return spaced ? "spaced" : "touching"
    const comment = findTriviaAt(source, position)
    const skipped =
      findDirectiveRangeStartingAt(source, position) ??
      (comment?.type === "Comment" && isPrintedCommentLineAtEnd(source, comment)
        ? comment.range
        : undefined)
    if (skipped === undefined) return undefined
    position = skipped[1]
  }
}

/**
 * Whether a Gantt chart reads whitespace after `statement`, or after the header
 * where there is none, into no value: after a keyword without a value, a
 * `click` statement, and a description block that keeps its braces.
 */
function readsSpaceIntoNoValue(
  source: Source,
  statement: Node | undefined,
): boolean {
  switch (statement?.type) {
    case undefined:
    case "GanttInclusiveEndDatesStatement":
    case "GanttWeekdayStatement":
    case "GanttWeekendStatement":
    case "GanttClickStatement":
      return true
    case "GanttAccDescrBlockStatement":
      return !printsDescriptionLine(source, statement)
    default:
      return false
  }
}

/**
 * The places where the item stays touching what precedes it on the printed line
 * that it ends, each an item of docs/compatibility.md, Directives at the end of
 * a line.
 */
function staysTouching(
  source: Source,
  item: DirectiveItem | { readonly range: Range },
  { statement, opensBlock, followsStatement }: LineEndPlace,
): boolean {
  const [offset, end] = item.range
  const { body } = source.root
  const before = source.text[offset - 1]
  // An empty `%%{}%%` in an architecture diagram, which 11.7.0 draws otherwise
  // with the space. The tree does not say that a hidden form is empty.
  if (
    body.type === "ArchitectureDiagram" &&
    source.text.slice(offset, end) === "%%{}%%"
  )
    return true
  // Where no value takes the space, mermaid.js reads it with the whitespace
  // before the `%%{` that follows and rejects that `%%{`, which starts no
  // directive (docs/gantt.md, Comments).
  if (
    body.type === "GanttDiagram" &&
    findDirectiveRangeStartingAt(source, offset) !== undefined &&
    findOpeningAfter(source, end) === "spaced" &&
    readsSpaceIntoNoValue(source, statement)
  )
    return true
  // The statement before the item in the source, also where the printed line
  // holds none.
  const preceding = findStatementBefore(body, offset)
  const wardleyName =
    body.type === "WardleyDiagram" && preceding !== undefined
      ? collectValueNodes(preceding, wardleyNameTypes).find(
          (node) => node.range[1] === offset,
        )
      : undefined
  // A Wardley name that is the word `title`: with the space, the word is the
  // keyword of a title line (diagrams/wardley.md, Keyword and name boundaries).
  if (wardleyName?.type === "WardleyIdentifier" && wardleyName.name === "title")
    return true
  // A directive after the value of a section of a pie chart that a statement
  // follows, where 10.9.8 rejects a space. It accepts one before a hidden form,
  // which takes the line break with it.
  if (
    isDirectiveItem(item) &&
    preceding?.type === "PieSectionStatement" &&
    body.type === "PieDiagram" &&
    body.body.some(
      (next) => next.range[0] > offset && next.type !== "PieIgnoredText",
    )
  )
    return true
  if (preceding !== undefined && isTextLine(preceding)) {
    // An accessibility line of an eventmodeling diagram, which reads the space.
    if (
      body.type === "EventmodelingDiagram" &&
      isEventModelAccessibilityLine(preceding)
    )
      return true
    // A hidden form in a title or an accessibility line of a pie chart, which
    // 10.9.8 reads as text.
    if (body.type === "PieDiagram" && !isDirectiveItem(item)) return true
  } else if (
    // The `{` of an eventmodeling data block that a frame reads, and after a
    // qualified name, the `+` of a packet, or an opening bracket, which take no
    // whitespace where they are marks. A Wardley name may end with a `(`, which
    // is no mark. In the other diagram types those end a text.
    (body.type === "EventmodelingDiagram" &&
      before === "{" &&
      preceding?.type === "EventmodelingDataEntityStatement" &&
      findReadData(body).has(preceding.range[0])) ||
    (markBodies.has(body.type) &&
      "[(.+".includes(before) &&
      wardleyName === undefined)
  )
    return true
  // The `{` that opens a description block: this rule leaves the gap after it
  // (docs/compatibility.md, Directives at the end of a line).
  if (opensDescriptionBlock(source, offset)) return true
  // After a word that can start a title, a space before the directive is one of
  // two, which mermaid.js reads as a title, where whitespace parts the
  // directives that follow. It draws a sequence diagram the same.
  if (
    body.type !== "SequenceDiagram" &&
    endsWithTitleWord(source, offset) &&
    partsDirectivesAfter(source, end)
  )
    return true
  if (statement === undefined) return keepsHeaderTouching(source, offset)
  if (statement.type.startsWith("Gitgraph")) return true
  switch (statement.type) {
    // The `]` of a title that no data block follows, a flow without a name, and
    // a flow whose name stands on the next line.
    case "AgentflowFlowStatement":
      return (
        opensBlock &&
        ((statement.title !== null && statement.data.length === 0) ||
          statement.name === null ||
          statement.name.range[0] > offset)
      )
    case "RequirementRequirementStatement":
    case "RequirementElementStatement":
      return opensBlock
    // A node text without a shape, which the space would be read into.
    case "KanbanNode":
      return statement.shape === null && statement.data.length === 0
    case "MindmapNode":
      return statement.shape === null
    // The text of a class runs to the end of the line, so the space would be
    // read into the class attribute (docs/compatibility.md, Class texts that
    // CSS can read).
    case "MindmapClassStatement":
      return holdsReadableClassText(source, statement)
    case "AgentflowClassStatement":
    case "AgentflowClickCallbackStatement":
    case "AgentflowClickUrlStatement":
    case "AgentflowConnectorStatement":
    case "ErClassDefStatement":
    case "ErStyleStatement":
    case "RequirementRiskField":
    case "RequirementVerifyMethodField":
    case "StateClickStatement":
    case "TreemapSection":
    case "TreemapLeaf":
    case "TreemapClassDefStatement":
      return true
    // The `}` of a description block that keeps its braces.
    case "QuadrantAccDescrBlockStatement":
    case "TreemapAccDescrBlockStatement":
    case "TreeviewAccDescrBlockStatement":
      return !printsDescriptionLine(source, statement)
    // After a name in quotes, a class, or an icon, a space is a run that
    // indents the next row (docs/treeview.md, Carried indentation). The space
    // after a bare name or a description is trimmed.
    case "TreeviewNode": {
      const last = [statement.name, ...statement.annotations].findLast(
        (part) => part.range[0] < offset,
      )
      return (
        last !== undefined &&
        last.type !== "TreeviewIdentifier" &&
        last.type !== "TreeviewDescriptionAnnotation"
      )
    }
    // An empty description block after the `{` of a requirement.
    case "RequirementIgnoredText":
      return before === "}"
    case "RailroadRule":
      return source.root.diagramType === "railroadAbnf" && before === ";"
    // A closing quote that stays.
    case "RequirementValueField":
    case "RequirementElementField":
    case "SankeyLinkStatement":
      return (
        before === '"' &&
        findRespellings(source).get(statement.value.range[0]) === undefined
      )
    // A directive that touches the `:` of an accessibility line stays touching
    // (docs/usecase.md, Accessibility lines). Another `:` ends a text.
    case "UsecaseAccTitleStatement":
    case "UsecaseAccDescrStatement":
      return (
        before === ":" &&
        (statement.value === null || statement.value.range[0] >= offset)
      )
    // With the space, an empty second description after the `:` draws an empty
    // paragraph. A second description is drawn with its ends where
    // `white-space` is declared.
    case "StateAliasDefinitionStatement":
      return (
        (before === ":" &&
          (statement.secondDescription === null ||
            statement.secondDescription.range[0] >= offset)) ||
        (statement.secondDescription !== null &&
          isReachedByWhiteSpace(source, ...statement.secondDescription.range))
      )
    case "FlowchartSubgraphStatement":
      // The id of a subgraph without a title and the `]` of a title take no
      // space. A name of several words is no id that another line can refer
      // to.
      return (
        opensBlock &&
        (statement.title !== null ||
          statement.name?.value.trim().includes(" ") !== true)
      )
    case "FlowchartClassStatement":
    case "FlowchartClickCallbackStatement":
    case "FlowchartClickUrlStatement":
    case "GanttSectionStatement":
    case "JourneySectionStatement":
    case "SequenceAutonumberStatement":
    case "TimelineSectionStatement":
      return true
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement":
    case "FlowchartLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement":
      return statement.interpolate !== null && statement.styles.length === 0
    case "GanttTodayMarkerStatement":
      return ["", "off"].includes(trimBlanks(statement.value.value))
    case "GanttDateFormatStatement":
    case "GanttTickIntervalStatement":
      return readsSpaceAfterSettingValue(statement)
    case "GanttIncludesStatement":
    case "GanttExcludesStatement":
      return statement.items.length === 0
    case "SequenceParticipantStatement":
      return statement.data !== null && statement.alias === null
    // With the space, a period of the word `section` or `title` is read as
    // the keyword: where its events follow on later lines, and where another
    // statement stands before it on the printed line.
    case "TimelinePeriodStatement":
      return (
        ["section", "title"].includes(statement.period.value.toLowerCase()) &&
        (statement.events.length > 0 || followsStatement === true)
      )
    case "TimelineEventStatement":
      return statement.events.every((event) => event.value.trim() === "")
    // A keyword with no text on its line, and a text whose end a declared
    // `white-space` shows.
    case "GanttTitleStatement":
    case "GanttAxisFormatStatement":
    case "JourneyTitleStatement":
    case "SequenceTitleStatement":
    case "TimelineTitleStatement":
    case "C4TitleStatement":
    case "C4AccDescriptionStatement":
    case "VennTitleStatement":
      return (
        statement.value.value.trim() === "" ||
        isReachedByWhiteSpace(source, ...statement.value.range)
      )
    default:
      return false
  }
}

/**
 * Whether a space after the value of a Gantt setting is read as part of it and
 * changes what is drawn, so that none is added or removed there.
 */
export function readsSpaceAfterSettingValue(statement: Node): boolean {
  if (statement.type === "GanttTickIntervalStatement") return true
  // `D ` is read as another format than `D`, which draws another axis.
  return (
    statement.type === "GanttDateFormatStatement" &&
    ["", "D"].includes(statement.value.value.trim())
  )
}

/**
 * Whether spaces or tabs part two of the directives from the one that ends at
 * `end` on.
 */
function partsDirectivesAfter(source: Source, end: number): boolean {
  let reached = end
  for (;;) {
    let next = reached
    while (isSpaceOrTab(source.text[next] ?? "")) next++
    const directive = findDirectiveRangeStartingAt(source, next)
    if (directive === undefined) return false
    if (next > reached) return true
    reached = directive[1]
  }
}

/** Whether the `{` right before `offset` opens a description block. */
function opensDescriptionBlock(source: Source, offset: number): boolean {
  const brace = findStructuralTokenEndingBefore(source, offset)
  if (brace?.type !== "Punctuator" || brace.range[1] !== offset) return false
  // Directives may stand between the keyword and the `{`, and a name may be the
  // word `accDescr`.
  const keyword = findStructuralTokenEndingBefore(source, brace.range[0])
  return (
    source.text[offset - 1] === "{" &&
    keyword?.type === "Keyword" &&
    keyword.value.toLowerCase() === "accdescr"
  )
}

/**
 * Whether the statement is a title or an accessibility line, whose text ends
 * with any character: a mark at its end is a part of the text. Both
 * `TitleStatement` and `AccTitleStatement` end in the first suffix, and a
 * description block is an `AccDescrBlockStatement`.
 */
function isTextLine(statement: Node): boolean {
  return (
    statement.type.endsWith("TitleStatement") ||
    statement.type.endsWith("AccDescrStatement")
  )
}

/**
 * Whether the printer leaves out the colon at `offset`, as that of a header
 * (docs/compatibility.md, The colon after a header). What stands beside it is
 * printed as beside a text that never had the colon.
 */
function isLeftOutColon(source: Source, offset: number): boolean {
  return (
    source.text[offset] === ":" &&
    findRespellings(source).get(offset)?.text === ""
  )
}

/**
 * Whether only directives and hidden forms, with whitespace between them,
 * follow `offset` on its line. The line also ends before a comment line that
 * goes to a line of its own.
 */
export function isFollowedByDirectivesOnly(
  source: Source,
  offset: number,
): boolean {
  const lineEnd =
    findSeparatorBeforeLastComment(source, offset) ?? lineEndOf(source, offset)
  let position = offset
  for (;;) {
    while (
      position < lineEnd &&
      (isWhitespace(source.text[position]) || isLeftOutColon(source, position))
    )
      position++
    if (position >= lineEnd) return true
    const range =
      findDirectiveRangeStartingAt(source, position) ??
      findHiddenFormStartingAt(source, position)?.range
    if (range === undefined) return isUnclosedOpening(source, position)
    position = range[1]
  }
}

/**
 * Whether a comment follows `offset` on its line, after whitespace, directives,
 * and hidden forms only.
 */
function isFollowedByComment(source: Source, offset: number): boolean {
  const lineEnd = lineEndOf(source, offset)
  let position = offset
  for (;;) {
    while (position < lineEnd && isWhitespace(source.text[position])) position++
    if (position >= lineEnd) return false
    const range =
      findDirectiveRangeStartingAt(source, position) ??
      findHiddenFormStartingAt(source, position)?.range
    if (range === undefined)
      return (
        findTriviaAt(source, position)?.type === "Comment" &&
        !source.text.startsWith("%%{", position)
      )
    position = range[1]
  }
}

/** Whether a hidden form follows `offset` on its line, after whitespace only. */
function isHiddenFormNext(source: Source, offset: number): boolean {
  let position = offset
  while (isSpaceOrTab(source.text[position] ?? "")) position++
  return findHiddenFormStartingAt(source, position) !== undefined
}

/**
 * Whether a hidden form follows `offset` on its line, after whitespace and
 * directives only.
 */
function isFollowedByHiddenForm(source: Source, offset: number): boolean {
  const lineEnd = lineEndOf(source, offset)
  let position = offset
  for (;;) {
    while (position < lineEnd && isWhitespace(source.text[position])) position++
    if (findHiddenFormStartingAt(source, position) !== undefined) return true
    const range = findDirectiveRangeStartingAt(source, position)
    if (range === undefined) return false
    position = range[1]
  }
}

/**
 * Whether a comment that opens like a directive, with `%%{`, starts at
 * `offset`. It runs to the end of the line, and the tree does not say how it
 * opens.
 */
function isUnclosedOpening(source: Source, offset: number): boolean {
  return (
    findTriviaAt(source, offset)?.type === "Comment" &&
    source.text.startsWith("%%{", offset)
  )
}

/**
 * Whether the item is a directive that takes a space before it at the end of a
 * line.
 */
function isTouchingDirective(
  source: Source,
  item: GapItem,
  apart: boolean,
): boolean {
  return (
    item.type === "Directive" &&
    "closed" in item &&
    (takesSpaceAtLineEnd(source, item) ||
      takesSpaceBetweenDirectives(source, item.range[0], apart))
  )
}

/** Whether the item is the first of its run of closed directives. */
function startsDirectiveRun(source: Source, item: GapItem): boolean {
  return (
    item.type === "Directive" &&
    findClosedDirectiveRangeStartingAt(source, item.range[0]) !== undefined &&
    findRunStart(source, item.range[0])[0] === item.range[0]
  )
}

/**
 * Whether a comment starts at `offset` that touches the text before it and is
 * printed with a space before it.
 */
export function isSeparatedComment(source: Source, offset: number): boolean {
  return findTriviaBetween(source, offset, offset + 1).some(
    (item) => item.range[0] === offset && isTouchingComment(source, item),
  )
}

/**
 * Whether the space beside a comment at `offset` stays as written: the line
 * rule of mermaid.js reads there, so that writing or dropping one can change
 * which `;` it ignores.
 */
export function keepsCommentSpacing(source: Source, offset: number): boolean {
  return isInsideStyleRuleStretch(source, offset, offset)
}

/**
 * Whether the item is a comment that touches what stands before it on its
 * line, in a diagram that prints a space there: a comment after something on
 * its line has one space before it (docs/printed-form.md, The whitespace
 * beside a mark). A gap that decides which `;` the line rule ignores stays as
 * written.
 */
function isTouchingComment(source: Source, item: GapItem): boolean {
  return (
    item.type === "Comment" &&
    !isFirstOnItsLine(source, item.range[0]) &&
    (!isWhitespace(source.text[item.range[0] - 1]) ||
      followsTreeDescriptionLine(source, item.range[0])) &&
    !belongsToDirective(source, item.range[0]) &&
    !followsKeptSpaceBeforeColon(source, item.range[0]) &&
    !keepsCommentSpacing(source, item.range[0]) &&
    !isOnALineReadToItsEnd(source, item.range[0]) &&
    !followsEventModelMark(source, item.range[0])
  )
}

/**
 * Whether the comment at `offset` touches a header colon that is left out, and
 * the whitespace between a directive and that colon stays, which then stands
 * before the comment (docs/radar.md, Header).
 */
function followsKeptSpaceBeforeColon(source: Source, offset: number): boolean {
  if (!isLeftOutColon(source, offset - 1)) return false
  let end = offset - 1
  while (end > 0 && isWhitespace(source.text[end - 1])) end--
  return end < offset - 1 && findDirectiveEndingAt(source, end) !== undefined
}

/**
 * Where the line of the comment at `offset` starts, where only directives, and the spaces and
 * tabs beside them, stand before it on its line and mermaid.js removes it as a
 * comment line once the spaces and tabs at its end are left out (see
 * `isCommentLine`).
 */
function startOfDirectiveCommentLine(
  source: Source,
  offset: number,
): number | undefined {
  const { comments } = source.root
  const comment =
    comments[findFirstIndex(comments, ({ range }) => range[0] >= offset)]
  let position = offset
  let holdsDirective = false
  for (;;) {
    while (isSpaceOrTab(source.text[position - 1])) position--
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined) break
    holdsDirective = true
    position = directive.range[0]
  }
  const before = source.text[position - 1]
  return holdsDirective &&
    comment?.range[0] === offset &&
    (position === 0 || before === "\n" || isLineSeparator(before)) &&
    isCommentLine(source.text, source.root, comment) &&
    !trimsToBarePercents(source, comment, isSpaceOrTab)
    ? position
    : undefined
}

/**
 * The parts of the whitespace from `start` to `end`, before a row of a treemap
 * or a tree view, that its indentation supplies: all but the lines of a comment
 * that follows only directives, which keep the space before the comment
 * (docs/treemap.md, Carried indentation).
 */
export function rangesAroundDirectiveCommentLines(
  source: Source,
  start: number,
  end: number,
): Range[] {
  const ranges: Range[] = []
  let from = start
  for (const item of findTriviaBetween(source, start, end)) {
    if (item.type !== "Comment") continue
    const lineStart = startOfDirectiveCommentLine(source, item.range[0])
    if (lineStart === undefined) continue
    if (from < lineStart) ranges.push([from, lineStart])
    from = item.range[1]
  }
  ranges.push([from, end])
  return ranges
}

/**
 * Whether a line starts between `end` and the comment at `offset`, or between
 * `end` and the directives that stand right before the comment. A line break in
 * a directive starts no such line.
 */
function startsALineWithDirectives(
  source: Source,
  end: number,
  offset: number,
): boolean {
  let position = offset
  while (position > end) {
    const character = source.text[position - 1]
    if (character === "\n" || isLineSeparator(character)) return true
    const directive = findDirectiveEndingAt(source, position)
    position = directive === undefined ? position - 1 : directive.range[0]
  }
  return false
}

/**
 * Whether the comment at `offset` follows a description block of a treemap or a
 * treeView that is printed as an `accDescr:` line. The whitespace between them
 * is carried to the next row as its indentation, and in the line it is part of
 * the value, so a space is printed for it (docs/treemap.md and
 * docs/treeview.md, Comments).
 */
function followsTreeDescriptionLine(source: Source, offset: number): boolean {
  const { body } = source.root
  if (body.type !== "TreemapDiagram" && body.type !== "TreeviewDiagram") {
    return false
  }
  const statement = findStatementBefore(body, offset)
  return statement !== undefined && printsDescriptionLine(source, statement)
}

/**
 * Whether the statement is a description block of a treemap or a treeView that
 * is printed as an `accDescr:` line (see `printAccessibilityLine`). A block
 * that keeps its braces is rejected with a space after the `}`.
 */
export function printsDescriptionLine(
  source: Source,
  statement: Node,
): boolean {
  if (!statement.type.endsWith("AccDescrBlockStatement")) return false
  const read =
    source.root.body.type === "TreeviewDiagram"
      ? treeviewStatementRead(source, statement)
      : { statement, omitted: undefined }
  return (
    read !== undefined &&
    printAccessibilityLine(source, read.statement, read.omitted) !== undefined
  )
}

/**
 * Whether the statement is an `accTitle:` or an `accDescr:` line of an
 * eventmodeling diagram. mermaid.js reads the whitespace at its end into the
 * accessibility text, so that nothing printed after the line stands apart from
 * it (docs/compatibility.md, Directives at the end of a line).
 */
function isEventModelAccessibilityLine(statement: Node): boolean {
  return (
    statement.type === "EventmodelingAccTitleStatement" ||
    statement.type === "EventmodelingAccDescrStatement"
  )
}

/**
 * Whether a version that counts reads a `%%` that touches the statement before
 * `offset` as a part of it, so that a space printed before the `%%` changes
 * what that version draws: a state without a description, a state named with
 * `as`, a transition that ends with `;`, or a `click` of a state diagram
 * (docs/state.md, Kept as written), the `{` of a body that starts a line there
 * (docs/state.md, Composite states), an `accTitle:` or an `accDescr:` line of a
 * gitGraph (docs/gitgraph.md, Comments), and a timeline header with a direction
 * (docs/timeline.md, Comments).
 */
function isOnALineReadToItsEnd(source: Source, offset: number): boolean {
  if (isBraceReadWithComment(source, previousRead(source, offset))) return true
  const { body } = source.root
  const statement = findStatementBefore(body, offset)
  // A treemap and a treeView are read by lines, and the versions that count
  // reject a space before a `%%` after the header or after a node.
  if (body.type === "TreemapDiagram" || body.type === "TreeviewDiagram") {
    // A line that starts after the statement is printed with no space in it,
    // and a U+0085 before the comment is kept as the title is written with it.
    if (source.text[offset - 1] === "\u0085") return true
    // Such a `%%` of a treemap follows no header and no node on its line.
    if (
      body.type === "TreemapDiagram" &&
      startOfDirectiveCommentLine(source, offset) !== undefined
    )
      return false
    return !(
      statement !== undefined &&
      !startsALineWithDirectives(
        source,
        // A title or an accessibility line can end before a U+2028 or U+2029
        // that its value holds (see `findValueLineEnd`).
        Math.min(
          textEndOf(source, statement),
          findValueLineEnd(source, statement.range[0]) ?? Infinity,
        ),
        offset,
      ) &&
      (statement.type.endsWith("TitleStatement") ||
        statement.type.endsWith("AccDescrStatement") ||
        printsDescriptionLine(source, statement))
    )
  }
  // A `%%{` right after a directive is rejected once a space stands there.
  if (body.type === "GanttDiagram" && source.text.startsWith("%%{", offset)) {
    return true
  }
  if (isHashThatFreesSemicolon(source, offset)) return true
  if (
    statement !== undefined &&
    isEventModelAccessibilityLine(statement) &&
    !startsALineWithDirectives(source, textEndOf(source, statement), offset)
  )
    return true
  if (followsSpaceTakingWord(source, offset)) return true
  if (body.type === "VennDiagram") {
    // Those versions read a text that is no statement, or a `;`, together
    // with the `%%`, and reject the line with a space there.
    return (
      statement?.type === "VennIgnoredText" ||
      (source.text[offset - 1] === ";" &&
        !isDroppedSemicolon(source, offset - 1))
    )
  }
  if (statement === undefined) {
    return followsTimelineDirection(source, offset)
  }
  // The `{` of an alias definition can stand on a later line than its id.
  const end =
    statement.type === "StateAliasDefinitionStatement" &&
    statement.body !== null
      ? statement.id?.range[1]
      : statement.range[1]
  if (end === undefined || skipRemoved(source, end) !== offset) return false
  return (
    // Those versions drop a unit of one character that stands right before a
    // `%%` in the label of a quadrant chart, the labels of an axis, and the
    // title of an XY chart (the known divergence comment-takes-character).
    ((statement.type === "QuadrantQuadrantStatement" ||
      statement.type === "QuadrantAxisStatement" ||
      statement.type === "XychartTitleStatement" ||
      ((statement.type === "XychartXAxisStatement" ||
        statement.type === "XychartYAxisStatement") &&
        statement.data === null)) &&
      endsWithOneCharacterUnit(source.text, offset)) ||
    // A space between the block of a quadrant chart and a comment is rejected
    // (the known divergence comment-takes-character).
    statement.type === "QuadrantAccDescrBlockStatement" ||
    // 10.9.8 and 11.7.0 reject a space after a line of one character that
    // mermaid.js does not read, as `)`.
    (statement.type === "SequenceIgnoredStatement" &&
      statement.range[1] - statement.range[0] === 1) ||
    // Those versions read a number of `autonumber`, and, before a `#`, the
    // title of a sequence diagram and a title or a section of a journey,
    // together with what follows.
    (statement.type === "SequenceAutonumberStatement" &&
      statement.start !== null) ||
    ((statement.type === "SequenceTitleStatement" ||
      statement.type === "JourneyTitleStatement" ||
      statement.type === "JourneySectionStatement") &&
      source.text[offset] === "#") ||
    // Those versions reject a state with `:::`.
    (statement.type === "StateDefinitionStatement" &&
      statement.reference.cssClass === null) ||
    statement.type === "StateAliasDefinitionStatement" ||
    (statement.type === "StateTransitionStatement" &&
      transitionReadsComment(source, statement)) ||
    statement.type === "StateClickStatement" ||
    statement.type === "GitgraphAccTitleStatement" ||
    statement.type === "GitgraphAccDescrStatement" ||
    // A title or an accessibility line without a text is printed with one space
    // between its keyword and a directive, so a comment that touches the
    // directive there touches no text.
    ((statement.type === "PieTitleStatement" ||
      statement.type === "PieAccTitleStatement" ||
      statement.type === "PieAccDescrStatement") &&
      ((statement.value !== null && statement.value.value.trim() !== "") ||
        findDirectiveEndingAt(source, offset) === undefined))
  )
}

/** Where the statement ends, without the whitespace at its end. */
function textEndOf(source: Source, statement: Node): number {
  let end = statement.range[1]
  while (end > 0 && isWhitespace(source.text[end - 1])) end--
  return end
}

/**
 * Whether those versions read the `%%` that touches the transition as a state:
 * after the `;` that ends it, and, in the braces of a composite state, after
 * the state on the right of its arrow (docs/state.md, Kept as written).
 */
function transitionReadsComment(
  source: Source,
  statement: StateTransitionStatement,
): boolean {
  if (source.text[statement.range[1] - 1] === ";") return true
  const { body } = source.root
  if (body.type !== "StateDiagram") return false
  const [start] = statement.range
  const isTopLevel =
    body.body[findFirstIndex(body.body, (item) => item.range[0] >= start)] ===
    statement
  return (
    !isTopLevel &&
    statement.to.cssClass === null &&
    statement.to.state.type !== "StateTerminal"
  )
}

/**
 * Whether a word that takes the whitespace after it stands before the comment
 * at `offset`, so that a space printed there would be read with the word: a
 * name of an agentflow diagram that ends with `end` or `global`, and the word
 * `title` of a venn diagram, which starts a title line once whitespace follows
 * it, and a period of a timeline that is the word `title` or `section` alone
 * (docs/agentflow.md, docs/venn.md, and docs/timeline.md, Comments).
 */
function followsSpaceTakingWord(source: Source, offset: number): boolean {
  switch (source.root.body.type) {
    case "AgentflowDiagram":
      return followsSpaceTakingName(source, offset)
    case "TimelineDiagram":
      return (
        statementTakingValueAt(source, offset)?.type ===
        "TimelinePeriodStatement"
      )
    case "VennDiagram":
      return followsKeywordWord(source, offset, ["title"])
    default:
      return false
  }
}

/**
 * Whether a unit that is one of `words`, in any case, stands before the comment
 * at `offset` with nothing but directives and `;` that the printer drops between
 * them. In a longer name, as `A-title`, the word is no unit of its own.
 */
function followsKeywordWord(
  source: Source,
  offset: number,
  words: readonly string[],
): boolean {
  let end = offset
  for (;;) {
    const directive = findDirectiveEndingAt(source, end)
    if (directive !== undefined) end = directive.range[0]
    else if (
      source.text[end - 1] === ";" &&
      isDroppedSemicolon(source, end - 1)
    )
      end--
    else break
  }
  const last = findTokenEndingBefore(source, end)
  return (
    last?.range[1] === end &&
    words.includes(toAsciiLowerCase(source.text.slice(...last.range)))
  )
}

/**
 * Whether a name of an agentflow diagram that ends with a keyword that takes
 * the whitespace after it stands before `offset`.
 */
function followsSpaceTakingName(source: Source, offset: number): boolean {
  let end = offset
  let directiveFollows = false
  for (;;) {
    const directive = findDirectiveEndingAt(source, end)
    if (directive !== undefined) {
      end = directive.range[0]
      directiveFollows = true
    } else if (
      end > 0 &&
      (" \t".includes(source.text[end - 1]) ||
        (source.text[end - 1] === ";" &&
          isUnreadBeforeComment(source, end - 1, directiveFollows)))
    ) {
      end--
    } else break
  }
  // `end` that closes a block and `global` that opens one are no names,
  // whatever else their source line holds before the printer splits it.
  const last = findTokenEndingBefore(source, end)
  if (last?.type === "Keyword" && last.range[1] === end) return false
  // A directive in the gap before the name can touch its first word. Its
  // closing percent signs belong to no id run of the name.
  const statement = findStatementBefore(source.root.body, end)
  if (
    (statement?.type === "AgentflowFlowStatement" ||
      statement?.type === "AgentflowConnectorStatement") &&
    statement.name !== null &&
    end <= statement.name.range[1]
  ) {
    const { name } = statement
    const start = findHeadingNameStart(source, name)
    return endsNameWithSpaceTakingKeyword(source, name, start, end)
  }
  const text = textRead(source, lineStartOf(source, offset), end).trimStart()
  return endsWithSpaceTakingKeyword(text)
}

/**
 * Whether the unit that ends at `offset`, as mermaid.js reads the texts of a
 * quadrant chart and an XY chart, has one character: not a run of ASCII
 * letters, of digits, or of other letters, not an arrow, and not the quote
 * that closes a string.
 */
function endsWithOneCharacterUnit(text: string, offset: number): boolean {
  const last = text[offset - 1]
  if (last === '"' || text.slice(offset - "-->".length, offset) === "-->") {
    return false
  }
  const kind = runKindOf(last)
  return kind === undefined || runKindOf(text[offset - 2]) !== kind
}

/** The kind of run of characters that a character can be a part of, if any. */
function runKindOf(character: string): "digit" | "ascii" | "other" | undefined {
  if (character >= "0" && character <= "9") return "digit"
  if (character > "\u007f") return isWhitespace(character) ? undefined : "other"
  return character.toLowerCase() === character.toUpperCase()
    ? undefined
    : "ascii"
}

/**
 * Whether the `#` at `offset`, right after a `:`, stays touching: a space there
 * would change which `;` the line rule of mermaid.js ignores in the printed line
 * (common.md, `style` and `classDef` lines; docs/sequence.md, Comments).
 */
function isHashThatFreesSemicolon(source: Source, offset: number): boolean {
  if (source.text[offset] !== "#" || source.text[offset - 1] !== ":") {
    return false
  }
  const start = findPrintedStatementLineStart(source, offset)
  return spaceChangesIgnoredSemicolons(source, start, offset)
}

/**
 * Whether mermaid.js reads the direction of a timeline header right before
 * `offset`: nothing stands between the two but directives, and the whitespace
 * that a directive that is not closed takes with it.
 */
function followsTimelineDirection(source: Source, offset: number): boolean {
  const { body } = source.root
  if (body.type !== "TimelineDiagram" || body.direction === null) return false
  const end = previousRead(source, offset) + 1
  return source.text.startsWith(body.direction, end - body.direction.length)
}

/**
 * Whether a comment at `offset` follows the dot of a qualified name or the
 * opening backtick of a type tag in an event model, which it touches
 * (docs/eventmodeling.md, Qualified names and Type tags).
 */
function followsEventModelMark(source: Source, offset: number): boolean {
  const statement = findStatementBefore(source.root.body, offset)
  if (statement === undefined) return false
  if (source.text[offset - 1] === "`") {
    const data = "data" in statement ? statement.data : statement
    return (
      data !== null &&
      "dataType" in data &&
      typeof data.dataType === "string" &&
      offset < data.range[0] + data.dataType.length + 2
    )
  }
  return (
    "entityIdentifier" in statement &&
    offset > statement.entityIdentifier.range[0] &&
    offset < statement.entityIdentifier.range[1] &&
    source.text[offset - 1] === "."
  )
}

/** The innermost statement that starts last before `offset`. */
export function findStatementBefore(
  parent: Node,
  offset: number,
): Node | undefined {
  if (!("body" in parent) || !Array.isArray(parent.body)) return undefined
  const statements = parent.body as readonly Node[]
  const statement =
    statements[
      findFirstIndex(statements, (item) => item.range[0] >= offset) - 1
    ]
  if (statement === undefined) return undefined
  return (
    findStatementBefore(statement, offset) ??
    findStatementHeldBefore(statement, offset) ??
    statement
  )
}

/**
 * The statement before `offset` among those that a treemap row holds: the ones
 * written before the row, whose range starts at the first of them.
 */
function findStatementHeldBefore(row: Node, offset: number): Node | undefined {
  if (row.type !== "TreemapSection" && row.type !== "TreemapLeaf") {
    return undefined
  }
  if (offset >= row.name.range[0]) return undefined
  const held = row.statementsBefore
  return held[findFirstIndex(held, (item) => item.range[0] >= offset) - 1]
}

/**
 * Whether the printer ends a line between a directive that is not closed, which
 * ends at `from`, and `to`: a statement or an item of a Cynefin domain begins
 * there, and the directive stays on the line before it, inside the unit before
 * it, or on the line of the header, whose `:` stands after it. Any other such
 * directive goes to the line of the unit (docs/radar.md, Comments). These
 * diagrams have a `:` after their header.
 */
function endsPrintedLineBetween(
  source: Source,
  from: number,
  to: number,
): boolean {
  const { body } = source.root
  if (
    body.type !== "CynefinDiagram" &&
    body.type !== "GitgraphDiagram" &&
    body.type !== "RadarDiagram"
  )
    return false
  const lines = body.body.flatMap((statement): readonly Range[] => {
    if (statement.type !== "CynefinDomainStatement") return [statement.range]
    const [start] = statement.range
    return [
      [start, start + statement.name.length],
      ...statement.items.map(({ range }) => range),
    ]
  })
  return lines.some(
    ([start], index) =>
      start >= from &&
      start < to &&
      (index === 0
        ? source.text.slice(from, start).includes(":")
        : lines[index - 1][1] > from),
  )
}

/**
 * Whether a comment that starts at `commentStart` belongs to a directive before
 * it: one that holds a U+2028 or a U+2029 and holds the comment or ends there,
 * or one that is not closed on the same printed line, with no closed directive
 * between the two. Such a comment stays as written, since it can be the closing
 * mark of the directive (`%%{init: {` U+2028 `}}%%`) or text of the shape that
 * the directive stands in. A colon that is left out before the comment does not
 * part the two in the printed text.
 */
function belongsToDirective(source: Source, commentStart: number): boolean {
  const offset = isLeftOutColon(source, commentStart - 1)
    ? commentStart - 1
    : commentStart
  const { directives } = source.root
  const next = findFirstIndex(directives, (item) => item.range[1] >= offset)
  const holder = directives[next]
  if (holder !== undefined && holder.range[0] < offset) {
    const text = source.text.slice(...holder.range)
    if (text.includes("\u2028") || text.includes("\u2029")) return true
    if (holder.closed) return false
  }
  const before = directives[next - 1]
  return (
    before !== undefined &&
    !before.closed &&
    !source.text.slice(before.range[1], offset).includes("\n") &&
    !endsPrintedLineBetween(source, before.range[1], offset)
  )
}

/**
 * The whitespace that stays after a `;` that is a comment of its own in a
 * railroad diagram, or an empty string. In ABNF a bare `;` is punctuation and
 * every version of mermaid.js that counts rejects it where a comment is meant:
 * a `;` is a comment only where a space or other text follows it on its line
 * (diagrams/railroad.md, Native comments). The printer starts the next line
 * where a U+2028 or U+2029 stood, so the whitespace written after the `;` stays
 * as written, and one space stands where only the character followed it
 * (docs/railroad.md, Comments).
 */
function bareSemicolonTail(source: Source, item: GapItem): string {
  if (
    source.root.body.type !== "RailroadDiagram" ||
    item.type !== "Comment" ||
    source.text.slice(item.range[0], item.range[1]) !== ";"
  )
    return ""
  let end = item.range[1]
  while (isSpaceOrTab(source.text[end])) end++
  return end > item.range[1] ? source.text.slice(item.range[1], end) : " "
}

/** A gap on one line, as printed and as read by the line rule. */
export interface InlineGap {
  readonly doc: Doc
  /** Whether ordinary spacing leaves any whitespace outside the directives. */
  readonly spaced?: boolean
}

/** Whether `item` is a directive that no `}%%` closes (`AbsentItem.isUnclosed`). */
export function isUnclosedDirective(item: GapItem): boolean {
  return item.type === "Directive" && "closed" in item && !item.closed
}

/**
 * Whether each U+2028 and U+2029 beside the `items` of a gap of a graph can be
 * printed as a space (see `printsSeparatorGapAsSpaces`).
 */
function readsGraphSeparatorsAsSpaces(
  source: Source,
  start: number,
  end: number,
  items: readonly Pick<AbsentItem, "range" | "isUnclosed">[],
): boolean {
  const { type } = source.root.body
  if (type !== "FlowchartDiagram" && type !== "AgentflowDiagram") return false
  let from = start
  for (const { range, isUnclosed } of [
    ...items,
    { range: [end, end] as const, isUnclosed: false },
  ]) {
    if (isUnclosed) return false
    if (
      [...source.text.slice(from, range[0])].some(isLineSeparator) &&
      !printsSeparatorGapAsSpaces(source, from, range[0])
    )
      return false
    from = range[1]
  }
  return true
}

/**
 * Whether a line separator stands in the gap from `start` to `end`, which holds
 * `items`, outside its closed directives, which mermaid.js removes before it
 * reads the text. Such a gap is not printed by the rule of the gap.
 */
export function holdsLineSeparatorBesideItems(
  source: Source,
  start: number,
  end: number,
  items: readonly Pick<AbsentItem, "range" | "isUnclosed">[],
): boolean {
  return (
    [...items, { range: [end, end] as const }].some((item, index) =>
      includesLineSeparator(
        source.text.slice(
          index === 0 ? start : items[index - 1].range[1],
          item.range[0],
        ),
      ),
    ) ||
    items.some(
      (item) =>
        item.isUnclosed &&
        includesLineSeparator(source.text.slice(...item.range)),
    )
  )
}

/**
 * The gap from `start` to `end` before a colon that is left out, with the
 * spaces that the next format prints beside its `items` once the colon is gone:
 * one space for each run of spaces and tabs. Where no comment follows, so that
 * the items end the line, one also stands before the first of directives that
 * touch each other, where `takesSpaceAtLineEnd` says so, and one stands between
 * those that `takesSpaceBetweenDirectives` says.
 */
function spaceWithoutColon(
  source: Source,
  start: number,
  end: number,
  items: readonly AbsentItem[],
  beforeComment: boolean,
): string {
  let position = start
  let spaced = ""
  for (const item of items) {
    const [offset, itemEnd] = item.range
    spaced += collapseRuns(source.text.slice(position, offset))
    // The items end the printed line, though a statement follows the colon.
    if (
      takesSpaceBetweenDirectives(source, offset) ||
      (!beforeComment &&
        !followsDirective(source, offset) &&
        takesSpaceAtLineEnd(
          source,
          { range: [offset, itemEnd] },
          findPlaceAt(source, offset),
        ))
    )
      spaced += " "
    spaced += source.text.slice(offset, itemEnd)
    position = itemEnd
  }
  return spaced + collapseRuns(source.text.slice(position, end))
}

/** Whether `offset` is at the colon before an event of a timeline. */
function isBeforeTimelineColon(source: Source, offset: number): boolean {
  return (
    source.root.body.type === "TimelineDiagram" && source.text[offset] === ":"
  )
}

/** The diagram types where every gap beside a directive is asked about. */
const asksEveryGap: ReadonlySet<string> = new Set([
  "SequenceDiagram",
  "BlockDiagram",
  "QuadrantDiagram",
  "XychartDiagram",
  "RequirementDiagram",
])

/** The gaps that `findGapsOfLines` found, once for a source. */
const gapsOfLinesBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * Whether `keepsSeparatorOfLine` is asked about the gap from `from` to `to`,
 * which otherwise keeps a U+2028 or U+2029 beside a directive: the gap holds
 * closed directives only, and stands in a diagram type of `asksEveryGap`, or
 * in or right after a line of `findGapsOfLines`.
 */
export function asksSeparatorOfGap(
  source: Source,
  from: number,
  to: number,
): boolean {
  if (!findTriviaBetween(source, from, to).every(isClosedDirective)) {
    return false
  }
  if (asksEveryGap.has(source.root.body.type)) return true
  let gaps = gapsOfLinesBySource.get(source)
  if (gaps === undefined) {
    gaps = findGapsOfLines(source)
    gapsOfLinesBySource.set(source, gaps)
  }
  return gaps.has(from)
}

/**
 * The starts of the gaps inside and right after the accessibility lines, and
 * the `direction` statements of a class, an ER, and a state diagram.
 */
function findGapsOfLines(source: Source): ReadonlySet<number> {
  const gaps = new Set<number>()
  forEachNode(source.root.body, (node) => {
    const { type } = node
    if (
      !type.endsWith("AccTitleStatement") &&
      !type.endsWith("AccDescrStatement") &&
      !type.endsWith("AccDescrBlockStatement") &&
      type !== "ClassDirectionStatement" &&
      type !== "ErDirectionStatement" &&
      type !== "StateDirectionStatement"
    )
      return
    gaps.add(node.range[1])
    for (const token of findTokensBetween(source, ...node.range))
      gaps.add(token.range[1])
  })
  return gaps
}

/**
 * Whether the gap from `offset` to `end`, which holds directives, stands at a
 * place of `statement` where a U+2028 or U+2029 stays also without them: after
 * the keyword of a sequence title, whose text holds it, in a stretch of a
 * message that is part of a name (see `findNameGaps`), and before a last word
 * `as` that gives no alias (see `isAsWithoutAlias`). mermaid.js removes the
 * directives before it reads the text (docs/sequence.md, Line separators).
 */
function keepsSeparatorOfStatement(
  source: Source,
  statement: ReturnType<typeof findStatementBefore>,
  offset: number,
  end: number,
): boolean {
  switch (statement?.type) {
    case "SequenceTitleStatement":
      return !source.text.slice(offset, end).includes("\n")
    case "SequenceMessageStatement":
      return findNameGaps(source, statement).some(
        (gap) => gap.start <= offset && end <= gap.end,
      )
    case "SequenceParticipantStatement":
      return isAsWithoutAlias(source, statement, end, statement.range[1])
    default:
      return false
  }
}

/**
 * Whether the U+2028 or U+2029 of the gap from `offset` to `end`, which holds
 * directives, stays. It stays where mermaid.js may read otherwise without it:
 * where a `~` word or a direction line reads it (see
 * `separatorBesideDirectivesDecides`), where the statement
 * holds what the line rule reads (see `holdsLineRuleText`) or, before the
 * character, a `%%}%%` (see `holdsPercentBrace`), or, where a line of the
 * statement is kept together for a `;` (see `findSemicolonLines`), where either
 * stands anywhere in the diagram, since what is printed on such a line depends
 * on other statements. A statement is read whole, also where the source writes it on
 * several lines, and one with a body up to the end of its header.
 * (docs/compatibility.md, Line breaks after a directive)
 */
export function keepsSeparatorOfLine(
  source: Source,
  offset: number,
  end: number,
): boolean {
  const { body } = source.root
  const statement = findStatementBefore(body, offset)
  const from = statement?.range[0] ?? lineStartOf(source, offset)
  let ownEnd = findOwnEnd(source, statement, body)
  // A flowchart prints the characters of the gaps that it does not ask about
  // here by the rules of a gap without directives (see `keepsSeparatorGap`).
  if (body.type !== "FlowchartDiagram") {
    if (
      keepsSeparatorOfStatement(source, statement, offset, end) ||
      separatorBesideDirectivesDecides(source, offset, end) ||
      tildeWordCanReachBlock(source, offset, end)
    ) {
      return true
    }
    // A gap between two statements is read with the one after it too.
    const next = findStatementBefore(body, end + 1)
    ownEnd = Math.max(ownEnd, findOwnEnd(source, next, body))
  }
  const read = readStatementText(source, from, ownEnd)
  if (read.holdsKeptLine) return diagramReadsBySegment(source)
  return holdsPercentBrace(source, from, offset) || read.holdsLineRuleText
}

/** What `keepsSeparatorOfLine` reads of the whole of a statement. */
interface StatementText {
  /** Whether a line of it is kept together for a `;`. */
  readonly holdsKeptLine: boolean
  /** Whether it holds what the line rule reads (see `holdsLineRuleText`). */
  readonly holdsLineRuleText: boolean
}

/** What `readStatementText` read, by the ends of each statement of a source. */
const statementTexts = new WeakMap<Source, Map<string, StatementText>>()

/**
 * Reads the statement from `from` to `to` once: it is asked for each gap of
 * the statement, and reading it for each takes time in the square of their
 * number.
 */
function readStatementText(
  source: Source,
  from: number,
  to: number,
): StatementText {
  let texts = statementTexts.get(source)
  if (texts === undefined) {
    texts = new Map()
    statementTexts.set(source, texts)
  }
  const key = `${from} ${to}`
  let read = texts.get(key)
  if (read === undefined) {
    const kept = findSemicolonLines(source)
    let holdsKeptLine = false
    for (
      let line = lineStartOf(source, from);
      line < to && !holdsKeptLine;
      line = lineEndOf(source, line) + 1
    ) {
      holdsKeptLine = kept.has(line)
    }
    read = {
      holdsKeptLine,
      holdsLineRuleText: holdsLineRuleText(source, from, to),
    }
    texts.set(key, read)
  }
  return read
}

/**
 * The end of the lines of `statement` itself, or of the header of the diagram
 * where there is none: its end, or, where it holds a body, the end of the last
 * character of its header.
 */
function findOwnEnd(
  source: Source,
  statement: ReturnType<typeof findStatementBefore>,
  diagram: Source["root"]["body"],
): number {
  const owner = statement ?? diagram
  if (!("body" in owner) || !Array.isArray(owner.body)) return owner.range[1]
  let position =
    owner.body.at(0)?.range[0] ??
    (statement === undefined
      ? source.text.length
      : statement.range[1] - "end".length)
  for (;;) {
    const trivia = findTriviaAt(source, position - 1)
    if (trivia !== undefined) position = trivia.range[0]
    else if (position > 0 && isWhitespace(source.text[position - 1])) position--
    else return position
  }
}

/** Whether the diagram of each source holds what is read by the segment. */
const readBySegment = new WeakMap<Source, boolean>()

/**
 * Whether the diagram holds a `%%}%%` or what the line rule reads, found once.
 */
function diagramReadsBySegment(source: Source): boolean {
  let holds = readBySegment.get(source)
  if (holds === undefined) {
    const [from] = source.root.body.range
    const to = source.text.length
    holds =
      holdsPercentBrace(source, from, to) || holdsLineRuleText(source, from, to)
    readBySegment.set(source, holds)
  }
  return holds
}

/** Where each `%%}%%` of a source starts, found once. */
const percentBraceStarts = new WeakMap<Source, readonly number[]>()

/**
 * Whether a `%%}%%` stands in `[from, to)`. mermaid.js removes its `%%` with
 * the rest of the line before it reads the directives, up to a U+2028 or
 * U+2029, and only where a line with text follows. That line is not asked for,
 * since formatting drops a line of `;`.
 */
function holdsPercentBrace(source: Source, from: number, to: number): boolean {
  let starts = percentBraceStarts.get(source)
  if (starts === undefined) {
    const found: number[] = []
    for (
      let at = source.text.indexOf("%%}%%");
      at !== -1;
      at = source.text.indexOf("%%}%%", at + 1)
    ) {
      found.push(at)
    }
    starts = found
    percentBraceStarts.set(source, starts)
  }
  const index = findFirstIndex(starts, (at) => at >= from)
  return index < starts.length && starts[index] + "%%}%%".length <= to
}

/**
 * Whether the text at `[from, to)`, read without the directives, holds `style`
 * or `classDef` and a `#`, which the line rule reads by the segment between
 * line separators. The `;` of the rule is no test, since formatting drops one
 * at the end of a line.
 */
function holdsLineRuleText(source: Source, from: number, to: number): boolean {
  const text = textReadBeforeLineRule(source, from, to)
  return (
    text.includes("#") && (text.includes("style") || text.includes("classDef"))
  )
}

/**
 * Where the `title`, `accTitle`, and `accDescr` statements of the diagram
 * start, the description blocks among them.
 */
const findTitleAndAccessibilityStarts = readOnce((diagram) => {
  const starts = new Set<number>()
  traverseNodes(diagram, {
    enterNode(node) {
      if (
        node.type.endsWith("TitleStatement") ||
        node.type.endsWith("AccDescrStatement") ||
        node.type.endsWith("AccDescrBlockStatement")
      )
        starts.add(node.range[0])
    },
    leaveNode() {
      // Only the way down is read.
    },
  })
  return starts
})

/**
 * Prints the items of a gap that lies within one line, when each is a
 * directive or a `;` that the line rule ignores, and null when the run holds
 * any other item or the gap is one of those that stay as written. mermaid.js
 * removes both from the text (common.md, A directive is a token boundary, and
 * Style and classDef lines), so the whitespace of the gap is that of its
 * ordinary rule as if they were absent: what the text without them reads must
 * be what the ordinary rule prints. `rule` is that rule: `space`, `none`,
 * `single`, `after`, or, where the gap has no rule, one space where the source has
 * whitespace in the gap and none where it has none. The items stay in the
 * order written: a `;` stands against what comes before it. Where the rule is
 * `space`, each directive has a space on each side, except after a directive
 * that no `}%%` closes. Where it is `after`, the first directive touches what
 * stands before the gap, and each directive has one space after it on the same
 * condition. Where it is `single` or has no rule and the gap has a
 * space, the space stands before the first directive, or follows the `;` where
 * there is no directive, and the directives touch each other and what follows
 * them: the unit after the gap reads exactly one whitespace character, so a
 * space after the directive would leave two (docs/flowchart.md, Directives).
 * Where it has no rule and a title or an accessibility statement follows on the
 * line, the space written after the directives stays too (docs/sequence.md,
 * Directives; docs/er.md, Accessibility statements).
 * Where the rule is `none`, the items touch what is on both sides.
 *
 * The gap from `start` to `end` stays as written where the line rule may read
 * its whitespace (see `keepsRuleStretchWhitespace`; null), and where it holds a
 * U+2028 or U+2029, which ends the segment that the line rule reads, so that
 * replacing it would change which `;` the rule ignores (the gap itself, if it
 * holds directives only, with the spaces of the text without the colon before a
 * colon that is left out; null, if it holds a `;`). A separator in the
 * indentation of a value that `findLineFeedAfterDirectionSemicolon` joins does
 * not count. A gap that holds a `;` right after the keyword of the diagram
 * stays as written too (null), since diagram detection reads the `;`
 * (docs/cynefin.md, Semicolons). `place` says that nothing is printed before or
 * after the gap on its line, where the gap prints no space after it and the
 * whitespace of the source there is not that of the gap; a run with a directive
 * there stays as written (null).
 */
export function printAbsentItems(
  source: Source,
  start: number,
  end: number,
  run: ItemRun,
  rule: GapRule | undefined,
  place: {
    readonly atLineStart: boolean
    readonly atLineEnd: boolean
    /** The first character printed after the gap, where it is not at `end`. */
    readonly textStart?: number
    /** Whether the U+2028 and U+2029 of the gap are left out. */
    readonly dropsSeparators?: boolean
    /** Whether the gap takes its space also in a stretch of the line rule. */
    readonly spacedInRuleStretch?: boolean
  } = {
    atLineStart: false,
    atLineEnd: false,
  },
): InlineGap | null {
  const { absentItems: items } = run
  if (items === null) return null
  const hasDirective = items.some((item) => !item.isSemicolon)
  if (hasDirective && (place.atLineStart || place.atLineEnd)) return null
  const spacedInStretch = place.spacedInRuleStretch === true
  if (keepsRuleStretchWhitespace(source, start, end, spacedInStretch))
    return null
  if (rule === "braced-directives" && !items.some((item) => item.isSemicolon))
    return {
      doc: printBracedDirectives(
        source,
        start,
        end,
        items,
        place.dropsSeparators === true,
      ),
    }
  const written = source.text.slice(start, end)
  // A separator in the indentation after a line feed that is joined goes with it.
  const separatorsEnd =
    findLineFeedAfterDirectionSemicolon(source, start, end) ?? end
  const holdsLineSeparator =
    holdsLineSeparatorBesideItems(source, start, separatorsEnd, items) &&
    !(
      items.some((item) => item.isSemicolon) &&
      readsGraphSeparatorsAsSpaces(source, start, separatorsEnd, items)
    )
  const beforeLeftOutColon = isLeftOutColon(source, end)
  const endsLineWithoutColon =
    beforeLeftOutColon && !isFollowedByComment(source, end + 1)
  if (items.some((item) => item.isSemicolon)) {
    if (holdsLineSeparator || isDiagramKeywordEnd(source, start)) return null
  } else if (
    holdsLineSeparator &&
    place.dropsSeparators !== true &&
    // A flowchart asks about every such gap. Another diagram type has most of
    // the characters that need not stay written as spaces before the text is
    // read (see `writeSeparatorsAsSpaces`); what is left in the gaps that it
    // asks about is read otherwise on the line as written only, not on the
    // lines that are printed.
    ((source.root.body.type !== "FlowchartDiagram" &&
      !asksSeparatorOfGap(source, start, end)) ||
      keepsSeparatorOfLine(source, start, end))
  ) {
    return {
      doc: replaceEndOfLine(
        beforeLeftOutColon
          ? spaceWithoutColon(source, start, end, items, !endsLineWithoutColon)
          : written,
      ),
    }
  }
  // Before a colon that is left out, each side of the items keeps its own
  // whitespace. Where no comment stays on the line, the items also end the
  // printed line, and take one space before them, except where none of them is
  // closed, and one before each closed directive that follows one that is not, as
  // the next format reads them without the colon.
  // After them they take none before a statement: one that a hidden form keeps
  // on the line touches them (see `flat-hidden-diagram.ts`), as the next format
  // prints it. Where the rule of the gap before that statement is `space`, the
  // caller gives it to this gap too, so that the directives are spaced as
  // without the colon.
  const apart = beforeLeftOutColon
    ? run.spaceBefore ||
      (endsLineWithoutColon &&
        (rule === "space" ||
          items.some((item) => !item.isSemicolon && item.isUnclosed !== true)))
    : rule === undefined
      ? (run.spaceBefore && !place.atLineStart) ||
        (run.spaceAfter && !place.atLineEnd) ||
        // Where whitespace stands before the gap, it is the one before the
        // first directive.
        (run.spaceWithin && !isWhitespace(source.text.charAt(start - 1)))
      : rule === "space" || rule === "single"
  // Whether the whitespace before the first directive is left out, so that it
  // touches what stands before it; the directives then touch each other too.
  // After a `;` it stands apart all the same (see `spacesRunAt`).
  const touchesBefore =
    rule === "none" &&
    !apart &&
    items[0].range[0] > start &&
    source.text[start - 1] !== ";"
  const doc: Doc[] = []
  const spacesEach = rule === "space"
  // Whether the gap holds one space as a whole, so that its directives touch
  // each other. Before the colon of a timeline, mermaid.js draws the period or
  // the event without the whitespace at its end.
  const holdsOneSpace = rule === "single" && !isBeforeTimelineColon(source, end)
  let spaced = false
  // A `;` that the line rule ignores stays, and so do the spaces written before
  // it (see `spacesRunAt`).
  const keepsWrittenSpaces = items.some(
    (item) => item.isSemicolon && source.ignoredSemicolons.has(item.range[0]),
  )
  /** Whether the directive printed last is closed. */
  let followsClosed = false
  /** Whether a space is printed before it that the source does not have. */
  let movedBefore = false
  let printedDirective = false
  // A directive that is not closed takes the whitespace after it, which is
  // printed with it, so that whitespace is what stands before the next one.
  let endsWithTaken = false
  let followsUnclosed = false
  const joined: JoinedRun | undefined = items.some(
    (item, index) =>
      index > 0 &&
      source.text
        .slice(items[index - 1].range[1], item.range[0])
        .includes("\n"),
  )
    ? { start, end }
    : undefined
  let previousEnd = start
  for (const item of items) {
    // A run starts here unless only whitespace parts it from a closed one.
    if (
      joined !== undefined &&
      (!followsClosed ||
        !isWhitespace(source.text.slice(previousEnd, item.range[0])))
    )
      joined.start = item.range[0]
    previousEnd = item.range[1]
    let moved = false
    if (
      !item.isSemicolon &&
      !endsWithTaken &&
      (rule === "after"
        ? printedDirective
        : (apart && (spacesEach || !spaced)) ||
          (endsLineWithoutColon && followsUnclosed && !item.isUnclosed))
    ) {
      doc.push(" ")
      spaced = true
      moved = !isWhitespace(source.text.charAt(item.range[0] - 1))
    }
    // The whitespace written between a closed directive and one that is not
    // closed is one space.
    else if (
      !holdsOneSpace &&
      item.isUnclosed &&
      followsClosed &&
      isWhitespace(source.text.charAt(item.range[0] - 1))
    )
      doc.push(" ")
    // Directives that no whitespace parts in the printed text. Where mermaid.js
    // reads exactly one whitespace character, they stay touching.
    else if (
      !touchesBefore &&
      !holdsOneSpace &&
      !item.isSemicolon &&
      !item.isUnclosed &&
      (followsClosed
        ? takesSpaceInRun(
            source,
            item.range[0],
            movedBefore,
            keepsWrittenSpaces,
            joined,
          )
        : takesSpaceBetweenDirectives(source, item.range[0]))
    ) {
      doc.push(" ")
      // The directives after it stand apart from what precedes the run too.
      moved = movedBefore
    }
    if (!item.isSemicolon) {
      printedDirective = true
      followsClosed = item.isUnclosed !== true
      movedBefore = moved
      followsUnclosed = item.isUnclosed === true
    }
    endsWithTaken =
      item.isUnclosed && isWhitespace(source.text.charAt(item.range[1] - 1))
    doc.push(item.doc)
  }
  // A text that starts with whitespace has its own after the directives: a
  // space or a tab becomes the one space, and any other character stays the
  // first character of the text. A `;` or a comment that starts it stands
  // against the directive, as it stands against the text (docs/compatibility.md,
  // Lines that hold a `;`).
  const textStart = place.textStart ?? end
  // Before a title or an accessibility statement that stays on the line of what
  // is before it, the whitespace after the directives is kept, as before any
  // other text of a line (docs/sequence.md, Directives; docs/er.md and
  // docs/requirement.md, Accessibility statements).
  const staysSpaced =
    rule === undefined &&
    run.spaceAfter &&
    hasDirective &&
    findTitleAndAccessibilityStarts(source.root).has(end)
  // A form that mermaid.js does not read as a directive, written apart from a
  // closed directive before it, stays apart (docs/compatibility.md, Directives
  // that touch each other). Such a form is a hidden form, or a `%%{` that no
  // directive of the tree starts, as in the text after a `direction`.
  const staysApartFromForm =
    followsClosed &&
    !touchesBefore &&
    !items[items.length - 1].isSemicolon &&
    isWhitespace(source.text.charAt(end - 1)) &&
    (findHiddenFormStartingAt(source, end) !== undefined ||
      (source.text.startsWith("%%{", end) &&
        findDirectiveStartingAt(source, end) === undefined))
  if (
    !place.atLineEnd &&
    (beforeLeftOutColon && isHiddenFormNext(source, end + 1)
      ? followsClosed &&
        (run.spaceAfter || isWhitespace(source.text.charAt(end + 1)))
      : beforeLeftOutColon
        ? run.spaceAfter &&
          !isWhitespace(source.text.charAt(end + 1)) &&
          // A directive after the colon stands apart from the one before it.
          (startsClosedDirective(source, end + 1) ||
            (!isFollowedByHiddenForm(source, end + 1) &&
              (isFollowedByDirectivesOnly(source, end + 1) ||
                isFollowedByComment(source, end + 1))))
        : spacesEach || rule === "after"
          ? !items[items.length - 1].isUnclosed &&
            !isWhitespace(source.text.charAt(textStart)) &&
            !standsAgainst(source, textStart)
          : staysSpaced || staysApartFromForm || (apart && !spaced))
  ) {
    doc.push(" ")
    spaced = true
  }
  return { doc, spaced }
}

/**
 * `line`, the items before a statement on its line, with a space after each
 * block comment in it that a directive or the statement follows (see
 * `BlockRules.spacesLeadingComment`).
 */
function spacedAsLeadingComments(line: ScannedLine): ScannedLine {
  return {
    ...line,
    parts: line.parts.map((part, index) =>
      part.item.type === "Directive" && isBlockComment(line.parts[index - 1])
        ? { ...part, spaceBefore: true }
        : part,
    ),
    spaceAfter: line.spaceAfter || isBlockComment(line.parts.at(-1)),
  }
}

/** Whether `part` is a block comment. */
function isBlockComment(part: Part | undefined): boolean {
  return part?.item.type === "Comment" && part.item.mark === "/*"
}

/** Where the first node of the diagram starts, or infinity without one. */
const findFirstNodeStart = readOnce((diagram) => {
  let start = Infinity
  traverseNodes(diagram, {
    enterNode(node) {
      if (node !== diagram) start = Math.min(start, node.range[0])
    },
    leaveNode() {
      // Only the way down is read.
    },
  })
  return start
})

/**
 * The braces of the diagram whose lines of `%%` alone are read: those of the
 * classes, namespaces, and accessibility descriptions that no other such braces
 * hold, in source order.
 */
const findReadingBraces = readOnce((diagram) => {
  const ranges: Range[] = []
  traverseNodes(diagram, {
    enterNode(node) {
      if (
        (node.type === "ClassDeclaration" && node.members !== null) ||
        node.type === "ClassNamespaceStatement" ||
        node.type.endsWith("AccDescrBlockStatement")
      ) {
        const last = ranges.at(-1)
        if (last === undefined || node.range[0] >= last[1])
          ranges.push(node.range)
      }
    },
    leaveNode() {
      // Only the way down is read.
    },
  })
  return ranges
})

/**
 * The class definitions in source order, including those in `statementsBefore`
 * of a section or leaf. A name or style can start on a later line, so a bare
 * `%%` there can take its place (diagrams/treemap.md, Class definitions).
 */
const findTreemapClassDefs = readOnce((diagram) => {
  const definitions: Range[] = []
  walk(diagram, (node) => {
    if (node.type === "TreemapClassDefStatement") definitions.push(node.range)
  })
  return definitions
})

/**
 * Whether the spaces and tabs at the end of an item stay at the end of its line.
 * The hardline that ends the line removes the whitespace after a comment
 * (docs/printed-form.md, rule 1). A `;` with nothing but whitespace after it
 * keeps it, since mermaid.js rejects a bare `;` in ABNF, and so does a `%%`
 * where it cannot stand alone (see `keepsWhitespaceAfterPercent`).
 */
export function keepsEndWhitespace(
  source: Source,
  item: { readonly type: string; readonly range: Range },
  runStart: number = item.range[0],
  startsLine = false,
): boolean {
  const written = source.text.slice(item.range[0], item.range[1])
  if (!endsWithSpaceOrTab(written)) return false
  return (
    item.type !== "Comment" ||
    written.trimEnd() === ";" ||
    (trimsToBarePercents(source, item) &&
      keepsWhitespaceAfterPercent(source, item.range[0], runStart, startsLine))
  )
}

/**
 * Whether the comment without the whitespace at its end is `%%` alone once
 * directives are removed, as mermaid.js removes them before it reads comment
 * lines (common.md, Comment lines): `%%%%{x}%%` is such a comment. With
 * `isTrimmed`, only the characters it accepts are left out at the end: a
 * no-break space that the printer keeps after the `%%` still makes a comment.
 */
function trimsToBarePercents(
  source: Source,
  comment: { readonly range: Range },
  isTrimmed: (character: string) => boolean = isWhitespace,
): boolean {
  const [start] = comment.range
  let end = comment.range[1]
  while (end > start && isTrimmed(source.text[end - 1])) end--
  return (
    commentWithoutDirectives(source.text, source.root, {
      range: [start, end],
    }) === "%%"
  )
}

/**
 * Whether the `%%` at the offset keeps the whitespace that ends its line.
 * The whitespace stays when other text precedes the `%%` on its printed
 * line. `runStart` is the start of the `%%`, or of the `;` dropped before it.
 * mermaid.js removes a comment line only where something follows the `%%`.
 * A bare `%%` can cause an error or become part of a statement
 * (docs/compatibility.md, A line of `%%` alone). Where only a statement can
 * make it read, one question is asked: does a statement before the line read
 * it, because it goes on past the line or takes a value from it? The block
 * decides separately whether the printed line before it ends in `title`.
 */
function keepsWhitespaceAfterPercent(
  source: Source,
  offset: number,
  runStart: number,
  startsLine: boolean,
): boolean {
  let before = runStart
  // Skip all indentation. Any line whitespace can indent a comment, including
  // U+2028 and U+2029 (common.md, Comment lines).
  while (isSeparatorGapCharacter(source.text[before - 1])) before--
  // Only the gap scan knows which U+2028 and U+2029 become breaks
  // (`startsLine`). In text kept as written, only a line feed starts a line.
  if (!startsLine && before > 0 && source.text[before - 1] !== "\n") return true
  const { body } = source.root
  if (isInReadingBraces(body, offset)) return true
  switch (body.type) {
    case "BlockDiagram":
    case "C4Diagram":
    case "ErDiagram":
    case "FlowchartDiagram":
    case "InfoDiagram":
    case "SankeyDiagram":
      return true
    case "IshikawaDiagram":
    case "KanbanDiagram":
    case "MindmapDiagram":
      // A blank line before the first node is not printed.
      return (
        offset > findFirstNodeStart(body) &&
        isFollowedByBlankLineAndText(source, offset)
      )
    default:
      if (offset < body.range[0]) {
        return (
          body.type === "GanttDiagram" ||
          body.type === "JourneyDiagram" ||
          body.type === "RequirementDiagram" ||
          body.type === "TimelineDiagram" ||
          body.type === "UsecaseDiagram"
        )
      }
      return (
        statementContinuesAcrossLine(source, offset) ||
        statementTakingValueAt(source, before) !== undefined
      )
  }
}

/**
 * Whether the printed statement ends with `title` or `title:` where the
 * lexer tries the title rule (diagrams/sequence.md and diagrams/requirement.md,
 * The statement context, and diagrams/venn.md, Units and contexts).
 */
export function endsWithTitleWord(
  source: Source,
  end: number,
  asWritten = false,
): boolean {
  const word = titleCandidateBefore(source, end, asWritten)
  return word !== undefined && toAsciiLowerCase(word) === "title"
}

/** The last word, if it stands where a title can start. */
function titleCandidateBefore(
  source: Source,
  printedEnd: number,
  asWritten: boolean,
): string | undefined {
  const { body } = source.root
  const last = findStructuralTokenEndingBefore(source, printedEnd)
  if (last === undefined || last.range[1] !== printedEnd) return undefined

  // A participant declaration reads its id in the id context. Only the
  // id before the colon of an empty text can end the line with `title:`.
  // A space that stays after the colon belongs to the printed statement
  // (docs/sequence.md, Colons).
  if (body.type === "SequenceDiagram") {
    if (last.type !== "Punctuator" || last.value !== ":") return undefined
    let idEnd = findReadEnd(source, last.range[0])
    // A `;` that the line rule ignores can stand between the id and the colon.
    while (printedIgnoredSemicolonsOf(source).has(idEnd - 1))
      idEnd = findReadEnd(source, idEnd - 1)
    const id = findTextNodeAt(source, idEnd - 1)
    return id?.type === "SequenceIdentifier" ? id.name : undefined
  }

  // Each identifier of a bare style value is a token of its own, even
  // after another atom as in `1title` (tokens/venn.md, Tokens).
  if (body.type === "VennDiagram")
    return last.type === "Identifier" ? last.value : undefined

  if (body.type !== "RequirementDiagram") return undefined
  const statement = findStatementBefore(body, printedEnd)
  const word = findTextNodeAt(source, last.range[0])
  if (
    statement?.type === "RequirementValueField" ||
    statement?.type === "RequirementElementField"
  )
    return word?.type === "RequirementLiteral" ? word.value : undefined
  if (word?.type !== "RequirementIdentifier") return undefined
  // A name joined to the line of `class` is read as a style word
  // (diagrams/requirement.md, The style context).
  if (
    statement?.type === "RequirementClassStatement" &&
    !classContinuesOnNextLine(source, statement, asWritten)
  )
    return undefined
  return word.name
}

/** Whether a statement that starts before the `%%` reads across its line. */
function statementContinuesAcrossLine(source: Source, offset: number): boolean {
  const { body } = source.root
  switch (body.type) {
    case "ClassDiagram":
    case "GanttDiagram":
    case "JourneyDiagram":
    case "QuadrantDiagram":
    case "RequirementDiagram":
    case "SequenceDiagram":
    case "StateDiagram":
    case "TimelineDiagram":
    case "UsecaseDiagram":
    case "XychartDiagram":
      return isInsideStatement(source, offset)
    case "TreemapDiagram":
      return findCoveringRange(findTreemapClassDefs(body), offset) !== undefined
    case "RailroadDiagram": {
      // In EBNF a bare `%%` between two `?` marks makes a special sequence.
      // Only a postfix can open it: the closing `?` of a special sequence is
      // part of its RawText (diagrams/railroad.md, EBNF units).
      const end = findReadEnd(source, offset)
      const before = findTokenStartingAt(source, end - 1)
      return (
        before?.type === "Punctuator" &&
        before.value === "?" &&
        source.text[findReadStart(source, offset + "%%".length)] === "?"
      )
    }
    default:
      return false
  }
}

/**
 * The lexers that read past the line break after an empty accessibility
 * value. For gitGraph and pie this is the lexer of 10.9.8. C4, ER and
 * flowchart keep the whitespace everywhere (see `keepsWhitespaceAfterPercent`).
 */
const bodiesReadingLaterAccValues: ReadonlySet<Node["type"]> = new Set([
  "ClassDiagram",
  "GanttDiagram",
  "GitgraphDiagram",
  "JourneyDiagram",
  "PieDiagram",
  "QuadrantDiagram",
  "RequirementDiagram",
  "SequenceDiagram",
  "StateDiagram",
  "TimelineDiagram",
  "XychartDiagram",
])

/**
 * Whether a statement can take a bare `%%` on a later line as its value
 * (docs/compatibility.md, A line of `%%` alone).
 */
function takesValueFromLaterLine(source: Source, node: Node): boolean {
  switch (node.type) {
    case "TimelinePeriodStatement":
      // A space after the word makes the next line the text of a title or
      // section (diagrams/timeline.md, The statement context).
      return isKeywordWord(node.period.value)
    case "TreemapClassDefStatement":
      // A terminating `;` extends the range beyond the name
      // (ast/treemap.md, TreemapClassDefStatement).
      return node.style === null && node.range[1] === node.name.range[1]
    case "StateClassDefStatement":
      return node.styles.length === 0
    case "StateStyleStatement":
      return node.styles.length === 1 && node.styles[0] === null
    case "StateAliasDefinitionStatement":
      // An alias can also have an empty id before a body or a second
      // description. Only a final `as` takes the line break with it
      // (diagrams/state.md, The state context).
      return (
        node.id === null &&
        findTokenEndingBefore(source, node.range[1])?.type === "Keyword"
      )
    case "StateFloatingNoteStatement":
      return node.id === null
    default:
      // An accessibility line that 10.9.8 takes as a value cannot start
      // another one (docs/pie.md, Accessibility lines).
      return (
        isAccessibilityStatement(node) &&
        bodiesReadingLaterAccValues.has(source.root.body.type) &&
        hasNoValue(node) &&
        !isReadAsAccValueByOlderVersions(source, node, {
          onlyReadLines: true,
        }) &&
        !takesNoLaterAccValue(source, node)
      )
  }
}

/**
 * Where the first text that mermaid.js reads after the statement starts. It is
 * asked from every line of `%%` after the statement, and reading up to each
 * line takes time in the square of their number, so it is found once.
 */
const findTextReadAfter = readOnceEach((source: Source, statement: Node) => {
  let start = skipRemoved(source, statement.range[1])
  while (start < source.text.length && isWhitespace(source.text[start]))
    start = skipRemoved(source, start + 1)
  return start
})

/** The statements of a diagram that take a value from a later line. */
interface StatementsTakingValues {
  /** By the end of their text. */
  readonly byReadEnd: ReadonlyMap<number, Node>
  /** In source order. */
  readonly inOrder: readonly Node[]
}

const statementsTakingValues = new WeakMap<Source, StatementsTakingValues>()

/**
 * The statement that would take the `%%` itself as a value. Look back with
 * `findReadEnd` from both offsets because a whitespace-only value can lie
 * inside the statement's range and a `;` that the line rule ignores just
 * outside it (docs/compatibility.md, A line of `%%` alone).
 */
function statementTakingValueAt(
  source: Source,
  offset: number,
): Node | undefined {
  const { body } = source.root
  let statements = statementsTakingValues.get(source)
  if (statements === undefined) {
    const byReadEnd = new Map<number, Node>()
    walk(body, (node) => {
      if (!takesValueFromLaterLine(source, node)) return
      // A timeline period takes its value after the word, before any events.
      const part = node.type === "TimelinePeriodStatement" ? node.period : node
      byReadEnd.set(findReadEnd(source, part.range[1]), node)
    })
    statements = { byReadEnd, inOrder: [...byReadEnd.values()] }
    statementsTakingValues.set(source, statements)
  }
  const statement =
    statements.byReadEnd.get(findReadEnd(source, offset)) ??
    findAccStatementBeforeSecondRemoval(source, statements.inOrder, offset)
  // A diagram comment, unlike a removed comment line, ends an alias id
  // even when the id is empty (diagrams/state.md, The alias id context).
  if (
    statement?.type === "StateAliasDefinitionStatement" &&
    findTextReadAfter(source, statement) < offset
  )
    return undefined
  // An earlier line with text is the value of an accessibility line. Where a
  // later line of `%%` alone is it, this `%%` gives the same without spaces.
  if (
    statement !== undefined &&
    isAccessibilityStatement(statement) &&
    (readsAccValueBefore(source, statement, offset) ||
      readsBarePercentsAsAccValue(source, statement))
  )
    return undefined
  return statement
}

/** Whether the node is an `accTitle:` or `accDescr:` line. */
function isAccessibilityStatement(node: Node): boolean {
  return (
    node.type.endsWith("AccTitleStatement") ||
    node.type.endsWith("AccDescrStatement")
  )
}

/**
 * The accessibility statement before `offset` that takes a value from there
 * once 10.9.8 has removed what one removal leaves (see
 * `leavesOnlyWhitespace`).
 */
function findAccStatementBeforeSecondRemoval(
  source: Source,
  statements: readonly Node[],
  offset: number,
): Node | undefined {
  // None of them holds another, so their ends are in order too.
  const next = findFirstIndex(
    statements,
    (statement) => statement.range[1] > offset,
  )
  const found = statements[next - 1] as Node | undefined
  return found !== undefined &&
    isAccessibilityStatement(found) &&
    leavesOnlyWhitespace(source, found.range[1], offset)
    ? found
    : undefined
}

/** The statement list of a diagram, block, or section, even when empty. */
function statementListOf(node: Node): readonly Node[] | null {
  if ("body" in node && Array.isArray(node.body)) return node.body
  if ("sections" in node) return node.sections
  return null
}

/**
 * The starts of statements and timeline events, the ranges of statements
 * that hold no statements or events, and the ends of blocks.
 */
const findStatementEdges = readOnce((diagram) => {
  const starts = new Set<number>()
  const simpleStatements: Range[] = []
  const blockEnds = new Set<number>()
  const eventStarts = new Set<number>()
  traverseNodes(diagram, {
    enterNode(node) {
      const statements = statementListOf(node)
      for (const statement of statements ?? []) {
        starts.add(statement.range[0])
        if (statementListOf(statement) === null && !("events" in statement))
          simpleStatements.push(statement.range)
      }
      // The diagram is no block that a `}` or an `end` closes.
      if (statements !== null && node !== diagram) blockEnds.add(node.range[1])
      if ("headers" in node) {
        for (const header of node.headers) starts.add(header.range[0])
      }
      if ("events" in node) {
        for (const event of node.events) eventStarts.add(event.range[0])
      }
    },
    leaveNode() {
      // Only the way down is read.
    },
  })
  // A list is visited before the lists of the blocks it holds.
  simpleStatements.sort((a, b) => a[0] - b[0])
  return { starts, simpleStatements, blockEnds, eventStarts }
})

const readEnds = new WeakMap<Source, Map<number, number>>()

/**
 * Skips whitespace, comments, directives and dropped `;` backward from `offset`.
 * A `;` that the line rule ignores is absent from the text mermaid.js reads
 * even when the printer keeps it (common.md, `style` and `classDef` lines).
 * The end before each `;` passed over is kept: it is asked from every line of
 * `%%` below them, and walking back over them from each takes time in the square
 * of their number.
 */
function findReadEnd(source: Source, offset: number): number {
  let ends = readEnds.get(source)
  if (ends === undefined) {
    ends = new Map()
    readEnds.set(source, ends)
  }
  const passed: number[] = []
  let end = findTextEndBefore(source, offset, () => false)
  while (end > 0) {
    const semicolon = end - 1
    const known = ends.get(semicolon)
    if (known !== undefined) {
      end = known
      break
    }
    if (
      !source.ignoredSemicolons.has(semicolon) &&
      !isDroppedSemicolon(source, semicolon)
    )
      break
    passed.push(semicolon)
    end = findTextEndBefore(source, semicolon, () => false)
  }
  for (const semicolon of passed) ends.set(semicolon, end)
  return end
}

/**
 * Whether mermaid.js reads the line of the `%%` at the offset as part of a
 * statement. Inside a statement that holds no statements or events, even
 * `end`, `}`, or `;` can be a value. Elsewhere, pass over each `;` that starts no
 * statement, and check whether what follows starts a statement or an event of
 * a timeline or closes a block (docs/compatibility.md, A line of `%%` alone).
 */
function isInsideStatement(source: Source, offset: number): boolean {
  const { text, root } = source
  const { starts, simpleStatements, blockEnds, eventStarts } =
    findStatementEdges(root.body)
  if (findCoveringRange(simpleStatements, offset) !== undefined) return true
  const next = findPastSemicolons(
    source,
    findReadStart(source, offset + "%%".length),
    starts,
  )
  if (next === text.length || starts.has(next)) return false
  if (text[next] === ":") {
    // An event starts with its `:`; its node starts with its text, which can
    // start with whitespace.
    const textStart = findReadStart(source, next + 1)
    for (let start = next + 1; start <= textStart; start++) {
      if (eventStarts.has(start)) return false
    }
  }
  return !["}", "end"].some(
    (closing) =>
      blockEnds.has(next + closing.length) &&
      text.slice(next, next + closing.length).toLowerCase() === closing,
  )
}

const pastSemicolons = new WeakMap<Source, Map<number, number>>()

/**
 * The first offset that mermaid.js reads from `first` on, passing over each `;`
 * that starts no statement. The answer of each `;` passed over is kept: it is
 * asked from every line of `%%` above them, and walking on over them from each
 * takes time in the square of their number.
 */
function findPastSemicolons(
  source: Source,
  first: number,
  starts: ReadonlySet<number>,
): number {
  let answers = pastSemicolons.get(source)
  if (answers === undefined) {
    answers = new Map()
    pastSemicolons.set(source, answers)
  }
  const passed: number[] = []
  let next = first
  while (source.text[next] === ";" && !starts.has(next)) {
    const known = answers.get(next)
    if (known !== undefined) {
      next = known
      break
    }
    passed.push(next)
    next = findReadStart(source, next + 1)
  }
  for (const semicolon of passed) answers.set(semicolon, next)
  return next
}

const blankLineAndTextAfter = new WeakMap<Source, Map<number, boolean>>()

/**
 * Whether an empty line follows the line of the `%%` at the offset, at once or
 * after more lines of `%%` alone, and a line with anything else follows later,
 * in the text that mermaid.js reads: it removes each directive, which leaves the
 * line break after it, and then each comment line with the empty lines before it
 * (docs/compatibility.md, A line of `%%` alone).
 */
function isFollowedByBlankLineAndText(source: Source, offset: number): boolean {
  let answers = blankLineAndTextAfter.get(source)
  if (answers === undefined) {
    answers = new Map()
    blankLineAndTextAfter.set(source, answers)
  }
  // The comment at the offset can hold directives after its `%%`.
  const first = findTriviaAt(source, offset)?.range[1] ?? offset + "%%".length
  return readsBlankLineAndText(source, first, answers)
}

/**
 * The answer of `isFollowedByBlankLineAndText` from the end of a comment on.
 * The end of each comment line passed over has the same answer, which
 * `answers` keeps: it is asked from every such line, and reading on from each
 * takes time in the square of their number.
 */
function readsBlankLineAndText(
  source: Source,
  first: number,
  answers: Map<number, boolean>,
): boolean {
  const known = answers.get(first)
  if (known !== undefined) return known
  const { text } = source
  const passed = [first]
  let answer = false
  let lineFeeds = 0
  for (let at = first; at < text.length; at++) {
    if (text[at] === "\n") {
      lineFeeds++
      continue
    }
    if (text[at].trim() === "") continue
    const trivia = findTriviaAt(source, at)
    if (trivia?.type === "Directive") {
      at = trivia.range[1] - 1
    } else if (
      trivia?.type === "Comment" &&
      trivia.range[0] === at &&
      (isCommentLine(text, source.root, trivia) ||
        (lineFeeds === 1 &&
          text[trivia.range[1]] === "\n" &&
          commentWithoutDirectives(text, source.root, trivia) === "%%"))
    ) {
      at = trivia.range[1]
      lineFeeds = 1
      // Only before a line feed is reading from here the same as reading on.
      if (text[at] !== "\n") continue
      const same = answers.get(at)
      if (same !== undefined) {
        answer = same
        break
      }
      passed.push(at)
    } else {
      answer = lineFeeds > 1
      break
    }
  }
  for (const end of passed) answers.set(end, answer)
  return answer
}

/**
 * Whether the offset is inside braces of the diagram whose lines of `%%` alone
 * are read.
 */
function isInReadingBraces(diagram: Node, offset: number): boolean {
  const ranges = findReadingBraces(diagram)
  const after = findFirstIndex(ranges, (range) => range[0] >= offset)
  return after > 0 && offset < ranges[after - 1][1]
}

/**
 * The directives of braces that hold nothing else: no space inside the braces
 * and one between two directives. Whitespace that holds a U+2028 or a U+2029
 * stays as written unless `dropsSeparators` is set, and so does the whitespace
 * that a directive that is not closed takes: a space after it would be taken
 * too.
 */
function printBracedDirectives(
  source: Source,
  start: number,
  end: number,
  items: readonly AbsentItem[],
  dropsSeparators: boolean,
): Doc {
  const doc: Doc[] = []
  let previousEnd = start
  for (const item of items) {
    const before = source.text.slice(previousEnd, item.range[0])
    if (!dropsSeparators && includesLineSeparator(before)) doc.push(before)
    else if (doc.length > 0 && !isWhitespace(source.text[previousEnd - 1]))
      doc.push(" ")
    doc.push(item.doc)
    previousEnd = item.range[1]
  }
  const after = source.text.slice(previousEnd, end)
  if (!dropsSeparators && includesLineSeparator(after)) doc.push(after)
  return doc
}

/** Whether a text holds a U+2028 or a U+2029. */
export function includesLineSeparator(text: string): boolean {
  return text.includes("\u2028") || text.includes("\u2029")
}

/**
 * Prints an item as written: its source text. A directive may span lines;
 * its inner lines keep their source columns. A comment of a sankey diagram
 * loses the whitespace characters at its end (docs/sankey.md, Whitespace
 * characters).
 */
function printItem(source: Source, item: GapItem): Doc {
  const [start] = item.range
  let end = item.range[1]
  if (
    item.type === "Comment" &&
    source.root.body.type === "SankeyDiagram" &&
    !trimsToBarePercents(source, item)
  )
    while (end > start && isWhitespace(source.text[end - 1])) end--
  // A comment that a `#` starts holds the `;` that is not printed at the end of
  // a title line, and a directive may follow it there (see
  // `findTextLineSemicolons`).
  const semicolons = findTextLineSemicolons(source)
  let text = ""
  let from = start
  for (let offset = start; offset < end; offset++) {
    if (!semicolons.has(offset)) continue
    text += source.text.slice(from, offset)
    from = offset + 1
  }
  return replaceEndOfLine(text + source.text.slice(from, end))
}

/**
 * Whether a text ends with a space or a tab, the characters that Prettier
 * removes from the end of a line.
 */
export function endsWithSpaceOrTab(text: string): boolean {
  return text.endsWith(" ") || text.endsWith("\t")
}

/**
 * The end of the whitespace that the text of the range from `offset` to
 * the separator holds (ast.md, Nodes): the offset after its last whitespace
 * character, or `offset` when it holds none.
 *
 * The text of a range leaves out the directives in it, so whitespace after
 * a directive counts: in `style A fill:red,%%{init: {}}%% ` the last style
 * is the space after the directive. The separator is a line terminator, a
 * `;` that separates statements, or the end of the text. A comment also
 * ends the scan: it may start after whitespace on the same line, such as a
 * U+2028 (common.md, Comment lines), and the whitespace before it counts.
 *
 * A `;` that the line rule ignores (`ignoredSemicolons`) is not the
 * separator: `style A fill:red,; ` is accepted, its last style being the
 * space after the `;`. The scan passes it, and what it passes is printed as
 * written. A `;` that the rule ignores only once its line is split (see
 * `printedIgnoredSemicolonsOf`) is the separator in the written text.
 *
 * The text is read as the gaps read it (`readGapElement`): the scan passes
 * whitespace and the items other than comments.
 */
export function findWrittenWhitespaceEnd(
  source: Source,
  offset: number,
): number {
  let position = offset
  let end = offset
  while (position < source.text.length) {
    const { element, end: elementEnd } = readGapElement(source, position)
    if (element.kind === "whitespace") {
      end = elementEnd
    } else if (
      element.kind !== "item" ||
      element.item.type === "Comment" ||
      (source.text[position] === ";" && !source.ignoredSemicolons.has(position))
    ) {
      break
    }
    position = elementEnd
  }
  return end
}
