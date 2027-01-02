import type { Doc, ParserOptions } from "prettier"
import { findTouchingCommentSpaces } from "./kept-comment-space.ts"
import { builders, utils } from "prettier/doc"
import type { Node, Range } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { Gap, ItemLine, ItemRun } from "./gap.ts"
import {
  printAccessibilityLine,
  findSemicolonBeforeMovedClosing,
  printDescriptionBeforeSemicolon,
} from "./accessibility-form.ts"
import { findStatementAfter } from "./accessibility-lines.ts"
import type { GapRule } from "./atoms.ts"
import {
  endsWithSpaceOrTab,
  endsWithTitleWord,
  includesLineSeparator,
  followsTextOnLine,
  takesSpaceAtLineEnd,
  isUnclosedDirective,
  type LineEndPlace,
  keepsEndWhitespace,
  leavesWhitespaceOnly,
  printAbsentItems,
  readGap,
  readGapElement,
  beforeLineBreak,
  keepsSpaceAfterSemicolons,
} from "./gap.ts"
import { separatorEndsTildeWord } from "./er-kept-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  holdsJoiningRegion,
  joinsStatement,
  findCommentBeforeStatement,
  findJoiningRegionEndInLine,
  findValueLineEnd,
  isPlainPartOfLine,
  keepsLineSemicolons,
  holdsOwnSemicolonIn,
  keepsTrailingLineSeparators,
  lineEndOf,
  lineStartOf,
  takesDirectivesOnOwnLine,
  splitsClosing,
  printedIgnoredSemicolonsOf,
  completeKeptLines,
  isDroppedBeforeSeparator,
  isDroppedSemicolon,
  findLinesWithEndDecidedBySemicolon,
  spacesCanChangeLineRule,
  directionStretchesOf,
  isIgnoredAfterPrintedText,
  isIgnoredOnPrintedLineEndingAt,
} from "./kept-lines.ts"
import {
  type DescriptionBlockStatement,
  findAccDescrBlockClosing,
  isLineBreak,
  printWithEdits,
  type TextEdit,
  toAsciiLowerCase,
} from "./layout.ts"
import type { Line } from "./lines.ts"
import {
  breakAfter,
  findOpenString,
  indentationOf,
  joinLines,
  lineBreakBetween,
  printAsWritten,
  printWrittenLines,
  printRunAsWritten,
  printTextGap,
  withLineStart,
  withTrailing,
} from "./lines.ts"
import type { JoiningRegion, Source } from "./source.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findDirectiveRangeStartingAt,
  findCoveringRange,
  findDirectiveEndingAt,
  findFirstIndex,
  findTokenEndingBefore,
  findTokenStartingAt,
  findTriviaBetween,
  findTriviaAt,
  isInlineWhitespace,
  isSpaceOrTab,
  skipBlanks,
  isLineSeparator,
  isWhitespace,
} from "./source.ts"
import { trimBlanksEnd } from "./padded-text.ts"
import { writtenWithRespellings } from "./spelling.ts"
import { findTimelineHeaderLineStatements } from "./timeline-header-line.ts"
import { isTextLine } from "./text-runs.ts"

const { hardline, indent, join } = builders

/**
 * What the printing of a block needs of a statement: where it lies in the
 * source. A statement of the tree has it, and so has a unit that a diagram
 * printer makes of several statements that stay on one line.
 */
export interface Positioned {
  readonly range: Range
  /** The type of a node of the tree; a unit that a printer makes has none. */
  readonly type?: string
}

/** The only statement of a unit, with what the printer puts before it. */
export interface OnlyStatement {
  readonly statement: Positioned
  readonly head: Doc
  /** The ranges of the source that the printer does not print. */
  readonly omitted?: readonly Range[]
}

/**
 * What a diagram printer tells the printing of its blocks about its
 * statements. Everything else about a block is the same for every diagram
 * type: each statement on a line of its own, the comments and directives
 * between them, the `;` that separate them, and the empty lines. `Statement`
 * is the statement type of the diagram type.
 */
export interface BlockRules<Statement extends Positioned> {
  /**
   * The statement that the printed line of a unit ends with. With it, the
   * directives at the end of a line stand one space after what precedes them
   * where `takesSpaceAtLineEnd` says so; without it, they stay as the source
   * has them.
   */
  readonly lineEndStatementOf?: (statement: Statement) => Node
  /** The protected spacing of a joined graph line, for a final `accDescr {d};`. */
  readonly editsBefore?: (source: Source, offset: number) => readonly TextEdit[]
  /** The statement whose line opens the block, where it is one. */
  readonly openingStatement?: Node
  /**
   * Disjoint source-ordered structure ranges replaced by the docs, excluding
   * trivia.
   */
  readonly omittedRanges?: readonly Range[]
  /** Attach a unit with its complete source gap instead of choosing a new line. */
  readonly writtenGapBefore?: (statement: Statement) => boolean
  /**
   * Attach a unit to the previous line with the gap that joined statements
   * have, instead of choosing a new line.
   */
  readonly joinsPreviousLine?: (statement: Statement) => boolean
  /**
   * The unit stays on the line of the previous one in a kept line, and its gap
   * is the whitespace of a text that a version of mermaid.js draws as it is:
   * `printTextGap` prints it. The whitespace before a comment that ends the
   * line is printed so too.
   */
  readonly textGapBefore?: (statement: Statement) => boolean
  /**
   * Whether the text from `from`, the start of a stretch, to `to`, where the
   * statement that opens the block of the stretch starts, is printed as
   * written while the block is printed as any other: the statements that stand
   * before that statement on a kept line (docs/state.md, Line separators).
   */
  readonly writtenBeforeBlock?: (from: number, to: number) => boolean
  /**
   * Where the statement, the last of a line printed as written, needs the
   * whitespace after the last `;` of the line up to, or undefined where it
   * needs none (see `trimAfterSemicolon`).
   */
  readonly neededEndAfterSemicolon?: (
    statement: Statement,
  ) => number | undefined
  /**
   * A statement that follows a stretch printed as written on its line and
   * that is printed on its own, as the block that it holds: the stretch ends
   * before it, and `writtenGapBefore` attaches it to the line with the gap
   * before it as written (an entity of an ER diagram whose attribute block
   * lies outside the line that a joining region joins; docs/er.md,
   * Multi-line statements). Where the last line of the statement is kept, the
   * stretch goes on over it, as it does over a statement that holds statements
   * and starts it.
   */
  readonly endsStretchBefore?: (statement: Statement) => boolean
  /**
   * Where the printed statement starts, when that is before its range: a
   * leading owned form that the layout prints separately before the first atom
   * of a unit (the hidden forms), or the directives that start the line of a
   * node, which stay with it and whose gaps count as its indentation (a
   * mindmap; docs/mindmap.md, Directives).
   */
  readonly printedStart?: (statement: Statement) => number
  /**
   * Where the statements of a unit that stands for several start, as the units
   * of a C4 diagram do; without it, a unit is one statement.
   */
  readonly statementStartsOf?: (statement: Statement) => readonly number[]
  /** Ordinary gaps between joined statements, after protected/trivia gaps. */
  readonly inlineGapBefore?: (statement: Statement) => GapRule | undefined
  /**
   * Disjoint source-ordered whitespace ranges supplied by planned
   * indentation.
   */
  readonly relocatedWhitespace?: readonly Range[]
  /**
   * The text that stands in place of a range of a statement where a stretch
   * is printed as written, for the part of a statement that is not read as it
   * stands on a line that stays as written: the whitespace before the `}` of an
   * empty ER attribute block, which is the indentation of the entity
   * (docs/er.md, Attribute blocks). The ranges of the statements of the stretch
   * are asked in order, and a statement's own stand in source order without
   * overlap. The text between them stays as written, with the spellings that
   * are printed in one form. `stretchStart` is where the printed stretch
   * starts.
   */
  readonly writtenReplacements?: (
    statement: Statement,
    stretchStart: number,
  ) => readonly {
    readonly range: Range
    readonly text: string
  }[]
  /**
   * Joining regions are already printed as written by this layout, inside a
   * complete value atom, or in a gap that `keptGapEnd` keeps: skip whole-line
   * joining and verbatim fallback for those regions, so the gaps and the
   * indentation outside them can still format. Kept-line rules otherwise
   * apply. A gap that holds a joining region and is not kept by one of those is
   * kept as written by `printBlock` itself (`findJoiningRegionEndInLine`), so a
   * layout needs no hook of its own for it.
   */
  readonly joiningRegionsPrintedAsWritten?: boolean
  /**
   * With `joiningRegionsPrintedAsWritten`, whether the layout prints a region
   * as written. The lines and the stretches that hold a region for which it is
   * false are kept as written, as when the diagram does not print its regions
   * as written. Without it, the layout prints every region.
   */
  readonly joiningRegionPrintedByLayout?: (region: JoiningRegion) => boolean
  /** The lines whose statements stay together (see `KeptLines`). */
  readonly kept: KeptLines
  /**
   * Whether the printed text of a statement ends in a space where the written
   * one ends in other whitespace, so that the space is kept.
   */
  readonly endsWithPrintedSpace?: (statement: Statement) => boolean
  /**
   * Whether the printed text of a statement ends in the space that would stand
   * before a comment or a directive after it, so that no other is added.
   */
  readonly endsWithSpaceBeforeItems?: (statement: Statement) => boolean
  /**
   * Whether mermaid.js needs the space between a statement and a `;` that the
   * line rule ignores at the end of its line.
   */
  readonly needsSpaceBeforeSemicolon?: (statement: Statement) => boolean
  /** Overrides ordinary blank placement before a statement, when supplied. */
  readonly blankBeforeStatement?: (statement: Statement, gap: Gap) => boolean
  /**
   * The statement of the tree that a unit holds, for a diagram type whose
   * printer makes units: the one statement of a unit that holds nothing else
   * on its line, and what the printer puts before it on its line (the
   * directives before it). A unit of several statements has none. A statement
   * of the tree is its own, with nothing before it.
   */
  readonly onlyStatementOf?: (unit: Statement) => OnlyStatement | undefined
  /** A moved owned blank joins the next gap's ordinary blank-line placement. */
  readonly blankAfterStatement?: (statement: Statement) => boolean
  /**
   * A retained break after trivia or the preceding printed boundary,
   * excluding the next line's indentation.
   * Ishikawa preserves diagram-comment Unicode boundaries and terminal gaps
   * while still aligning the comments themselves (docs/ishikawa.md, Comments).
   */
  readonly triviaLineBreak?: (
    start: number,
    end: number,
    terminal: boolean,
  ) => Doc | undefined
  /**
   * Whether a comment that touches the last statement of a kept stretch gets
   * a space also where the rest of the line stays as written for a U+2028 or a
   * U+2029 (docs/kanban.md, Comments).
   */
  readonly spacesCommentsBeforeSeparators?: boolean
  /** The edits of a gap that `keptGapEnd` keeps, in order; none if absent. */
  readonly keptGapEdits?: (range: Range) => readonly TextEdit[]
  /**
   * Where the source text of a gap that is kept stops, or undefined for a gap
   * that is formatted as usual (docs/kanban.md, Blank lines; docs/c4.md,
   * Blank lines and Comments). The gap runs from `start` to `end`. The hook
   * is called before a statement, before the closing brace of a nested body,
   * and at the end of the diagram. `beforeStatement` is true in the first
   * two cases and false at the end of the diagram. A kept gap is printed as
   * written, its line breaks and empty lines included, up to the returned
   * offset. When `beforeStatement` is true, what follows, up to the statement
   * or closing brace, is indentation that the printer decides. Absent for
   * diagrams whose gaps use the ordinary comment and blank-line rules.
   */
  readonly keptGapEnd?: (
    start: number,
    end: number,
    beforeStatement: boolean,
  ) => number | undefined
  /**
   * The end of text kept as written within a joined line, with a U+2028 or
   * U+2029 in it. Unlike `keptGapEnd`, this keeps the spacing of a gap within a
   * line, and no line break. The gap runs from `start` to `end`, and is kept
   * where the returned offset is after `start` and not before `end`. Where it
   * keeps nothing, `printBlock` keeps the gap that holds a joining region of a
   * layout that sets `joiningRegionsPrintedAsWritten`.
   */
  readonly keptInlineGapEnd?: (start: number, end: number) => number
  /**
   * What precedes a closing delimiter on a joined line even without a
   * following statement. Empty description blocks can require attachment;
   * the ordinary rule only joins a closer when another statement follows it.
   */
  readonly keptClosingJoin?: string
  /**
   * Whether the closing delimiter starts a line of its own after the gap from
   * `start` to it at `end`, also where its line is kept.
   */
  readonly splitsClosingAfter?: (start: number, end: number) => boolean
  /**
   * Whether a kept first body line continues the opening line. False when
   * the layout moves an opening delimiter onto its call's line and the
   * grammar then requires a newline before the first child, when nothing but
   * whitespace is left on the opening line to keep, and when the root of a
   * mindmap stands on it, which is printed on a line of its own. With
   * `"verbatim"`, only the continuation is kept as written, so a block
   * that ends on the same line can still be formatted.
   */
  readonly keepsOpeningLine?: boolean | "verbatim"
  /**
   * Whether a kept line whose last statement is `last` ends at a `;` that the
   * line rule ignores, without the whitespace after it, as after an agentflow
   * heading (docs/agentflow.md, Names and headings). `opensBlock` says that
   * the line is the one that opens the block.
   */
  readonly trimsAfterSemicolon?: (
    last: Statement | undefined,
    opensBlock: boolean,
  ) => boolean
  /**
   * Whether no direction line keeps a U+2028 or U+2029 between the statements,
   * as between the attributes of an ER entity: mermaid.js reads none inside
   * the block, and `keepsOpeningLine` takes the attributes off the line of the
   * `{` where printing them on it would make one.
   */
  readonly keepsNoSeparatorForDirection?: boolean
  /**
   * Whether a space between the statements `before`, which start their printed
   * line, and `statement` changes nothing that is read, although `statement` is
   * or holds a direction line: no direction line can take the last of them, or
   * it takes nothing that counts.
   */
  readonly spacesBeforeDirectionLine?: (
    before: readonly Statement[],
    statement: Statement,
  ) => boolean
  /**
   * For a diagram with statements that keep their own line and not the lines
   * around it, such as a subgraph whose empty description blocks stay on the
   * line of its header. In a stretch that holds one, the lines of the bodies
   * of the blocks do not make the stretch printed as written, since each block
   * prints its own body (docs/flowchart.md, Subgraph header).
   */
  readonly keptHeaders?: {
    readonly keepsOnlyItsLine: (statement: Statement) => boolean
    /**
     * An offset on the last line of the header of a statement that holds
     * statements. The lines of its body that are set apart here start on the
     * next line.
     */
    readonly headerEndOf: (statement: Statement) => number
  }
  /**
   * Whether trailing spaces inside trivia at the end of a kept stretch are
   * value text. The default keeps the existing line-ending policy; Venn's
   * diagram comments retain their complete text through LF, including after
   * Unicode separators (docs/venn.md, Comments and Line terminators).
   */
  readonly keepsTrailingWhitespaceInKeptTrivia?: boolean
  /**
   * Where the line of the diagram that holds `offset` ends. The statements of
   * a kept line stay together only up to this offset, and a statement after
   * it starts a line of its own. Where the hook is absent, or returns
   * undefined, the line of the diagram ends at the line feed of the source.
   * What each printer returns:
   *
   * - kanban and mindmap: the first U+2028 or U+2029 that ends a diagram
   *   comment, from `offset` to the line feed, and otherwise undefined
   *   (`findCommentEndInLine`; docs/kanban.md, Whitespace characters;
   *   docs/mindmap.md, Line separators). A mindmap also returns `offset`
   *   itself at the end of its header keyword where the root follows a
   *   directive on that line (docs/mindmap.md, Directives).
   * - Ishikawa: that separator, and otherwise the line feed, never undefined
   *   (`findNodeLineEnd`; docs/ishikawa.md, Line separators).
   * - C4 and use case: the first U+2028 or U+2029 outside comments and
   *   directives, or the line feed, less the whitespace before it, back to the
   *   end of the last token, comment, or directive that starts between
   *   `offset` and it, never undefined (`semicolonSegmentEnd`; docs/c4.md,
   *   Line terminators).
   * - Venn: the first U+2028 or U+2029 outside comments and directives, or the
   *   line feed, less the spaces and tabs before it, back to the end of the
   *   last token, comment, or directive that starts between `offset` and it,
   *   never undefined (`vennDiagramLineEnd`; docs/venn.md, Line rule and kept
   *   lines).
   * - the hidden forms: `offset` itself when it is the end of a hidden form and
   *   only whitespace follows on its line, and otherwise undefined
   *   (docs/pie.md, Comments).
   */
  readonly diagramLineEnd?: (offset: number) => number | undefined
  /**
   * Indentation of an ordinary statement line that the printer decides apart
   * from the other lines, when its inline directives make the whitespace
   * around them part of its indentation, or when the statement is printed as
   * written with the indentation of its line (a statement with a block of
   * several lines under `useTabs`; docs/flowchart.md, Data blocks). Gap items
   * still use `extraIndentationOf` (docs/kanban.md, Directives).
   */
  readonly writtenIndentationOf?: (statement: Statement) => string | undefined
  /**
   * Where the printed text of a statement ends: at its last token, or after
   * the whitespace after it that belongs to it.
   */
  readonly printedEnd: (statement: Statement) => number
  /**
   * Whether a statement holds statements of its own, such as a subgraph.
   * On a kept line, such a statement is printed as written with the line,
   * and a kept line inside it starts no stretch of the block around it.
   */
  readonly holdsStatements: (statement: Statement) => boolean
  /**
   * Whether the blocks of a stretch are printed as blocks wherever
   * `holdsOnlyFirstAndBodyVerbatimLines` holds. Otherwise the stretch is also
   * printed as written where its last statement holds no statements, where a
   * body holds a verbatim line, or where the closing follows content on its
   * line (see `holdsOnlyEdgeVerbatimLines`).
   */
  readonly printsBlocksAroundVerbatimLines?: boolean
  /**
   * With `printsBlocksAroundVerbatimLines`, the verbatim lines on which a block
   * closes that are printed as any line there: they stay as written only for
   * statements that stay together on them.
   */
  readonly printedClosingLines?: ReadonlySet<number>
  /**
   * Whether a statement that stands on a line of its own is dropped at the
   * top level, such as a `;` of its own in flowchart.
   */
  readonly isDroppedAtTopLevel: (statement: Statement) => boolean
  /**
   * Whether `isDroppedAtTopLevel` holds in blocks too, as for a `;` of its own
   * in a flowchart or an agentflow whose figure shows no `;` member.
   */
  readonly dropsInBlocks?: boolean
  /**
   * Whether U+2028 and U+2029 at the end of a kept stretch are whitespace, as
   * after the `end` of a subgraph, and are dropped with the whitespace at the
   * end of a line. Otherwise a stretch whose last whitespace holds one keeps
   * it as written (see `keepsTrailingLineSeparators`).
   */
  readonly dropsTrailingLineSeparators?: boolean
  /**
   * Whether a line of only whitespace after a line that ends with a comment
   * is kept, as a line of one space where it stands among the comment lines
   * and directive lines after that line, also at the start of a block.
   * mermaid.js reads the line breaks after a comment that
   * follows a unit of a class diagram as part of the comment, over empty
   * lines and comment lines, up to a line of only whitespace (known
   * divergence `comment-takes-line-break`), so without such a line it would
   * read the next line as part of the statement, and formatting would
   * change what it draws (docs/class.md, Comments).
   */
  readonly keepsWhitespaceLineAfterComment: boolean
  /**
   * Whether a line of only directives keeps the indentation it was written
   * with, in the two places where the indentation of the block would change
   * what mermaid.js reads. Right after a line of only `%%`, or after more such
   * lines and comment lines, it has none: in a class diagram, a line of only
   * whitespace after such a `%%` line is a `newline` unit of its own, and the
   * line of a directive, with the indentation before it, is one
   * (diagrams/class.md, The statement context), so with indentation the text
   * would be rejected. After
   * a comment that takes the line breaks after it (see
   * `keepsWhitespaceLineAfterComment`), a line written without indentation
   * keeps none: the whitespace that a removed directive leaves is a line of
   * only whitespace, which ends what the comment takes, so the line may not
   * gain or lose it.
   */
  readonly keepsDirectiveLinesUnindented: boolean
  /**
   * Whether directives between same-line statements remain with the previous
   * statement when they split into separate lines (docs/venn.md, Directives).
   * A directive touching the following statement instead requires that line
   * to be joined by the diagram's kept-line rules.
   */
  readonly keepsInlineDirectivesWithPrevious?: boolean
  /** Whether separator semicolons before real comments can be dropped. */
  readonly dropsSeparatorsBeforeComments?: boolean
  /**
   * Whether a block comment before a statement on its line has a space after it,
   * also where a directive follows the comment (docs/eventmodeling.md,
   * Comments).
   */
  readonly spacesLeadingComment?: boolean
  /**
   * The indentation that a statement stands deeper than the block, for a
   * diagram type whose tree keeps statements of different levels in one flat
   * list, as the tasks after a `section` in a Gantt chart and a user journey.
   * The lines of the comments and directives before a statement, and a line
   * of the statement, start with it; the comments and directives at the end
   * of the block start with that of its last statement. Without it, every
   * statement stands at the level of the block.
   */
  readonly extraIndentationOf?: (statement: Statement) => string
  /**
   * The block indentation in diagrams where a line ending in `title` or
   * `title:` can take the next line as title text. With any extra indentation
   * of the unit, it decides what a line of directives leaves behind
   * (docs/compatibility.md, A line of `%%` alone).
   */
  readonly indentationAfterTitle?: string
  /**
   * The indentation of a line of only a comment that starts with `%%{`
   * without being a directive, and of a line of a comment with the mark `%`
   * that such a line follows, in a Gantt chart: one whitespace character,
   * after the line break, whatever the level of the block. mermaid.js reads a
   * `%%{` only when its whitespace is one character, or one character after
   * the line feeds, and rejects the text otherwise; and a `%` comment that it
   * reaches directly, which it does when the whitespace before it is of
   * another kind, takes the line feeds after it, so that the `%%{` after it
   * is reached directly too (diagrams/gantt.md, Comments; known divergences
   * `percent-brace-after-unit` and `comment-takes-line-break`). A deeper
   * indentation, or none after a blank line, would change what it reads.
   */
  readonly oneCharacterIndentation?: string
  /**
   * The indentation that a kept line starts with, where it has an indentation
   * of its own (see `KeptLines.ownIndentation`), when that is not the
   * whitespace written before the line. In a mindmap the whitespace that
   * counts as the indentation of a node is all the whitespace before its
   * text, the whitespace after a directive on its line included, and the
   * lines' levels come from how many characters it holds (diagrams/mindmap.md,
   * Indentation and parents), so the printer decides the whitespace before the
   * directive. A kanban board, an Ishikawa diagram, a treemap, a tree view,
   * and a Venn diagram decide it from the role of the node in the same way
   * (docs/kanban.md, Indentation). It gives nothing where the whitespace
   * written before the stretch is the indentation, also where the stretch
   * starts at a directive that stands before the statement on its line.
   */
  readonly keptIndentationOf?: (statement: Statement) => string | undefined
  /**
   * Whether the whitespace before a directive on a line of its own, in the
   * gap after the statement, may be read as text of the statement: the line
   * right after the statement, or after comment lines only, is empty once
   * mermaid.js removes the directive and the comment lines before it, and the
   * whitespace that the printer would put before the directive would be a
   * character that the lexer takes for the statement. After an empty line
   * the whitespace is not read.
   * In a timeline, a period that is the word `title` or `section` alone is a
   * period because the line after it is empty; with whitespace before the
   * directive, the word is a title or a section of that whitespace
   * (diagrams/timeline.md, Trivia between units). Every line of only
   * directives before the first empty line of the gap stands at the first
   * column.
   */
  readonly readsDirectiveLineWhitespaceAfter?: (statement: Statement) => boolean
  /**
   * Whether mermaid.js rejects the line right after the statement where that
   * line holds a statement, the closing of a block, or whitespace only, unless
   * whitespace or a `;` after the statement ends it on its line. In an
   * agentflow, a click statement that holds an erased `click` is such a
   * statement (docs/agentflow.md, Click statements). Four things follow where
   * the statement ends its line, with nothing after it but directives that
   * touch it and each other (a `;` that is dropped and whitespace at the end of
   * the line do not count):
   *
   * - A line of only directives that touch each other, which is the line right
   *   after it, stands at the first column: mermaid.js removes the directives
   *   and rejects the whitespace of the indentation that is left. A line of
   *   directives with whitespace between them stands at the indentation of the
   *   gap, as that whitespace is left whatever the indentation is, and the
   *   whitespace that ends the statement stays before it (see
   *   `holdsTouchingDirectivesOnly` and `leavesWhitespaceOnly`). The
   *   whitespace is read after an empty line, a comment line, or a line of
   *   directives, and after a comment or a directive after a space or a tab on
   *   the line of the statement, so those lines keep the indentation of the
   *   gap.
   * - A line that mermaid.js reads as an empty line or as starting with a `;`
   *   once it removes the directives and the empty description blocks stands
   *   at the first column where it is the line right after it, for the same
   *   reason (see `startsAtFirstColumnRightAfter`): a statement that
   *   `removedBeforeLines` names, and a kept line that starts, after
   *   directives that touch each other, with a `;` that stays on it. The
   *   statement needs no whitespace after it, as it needs none before a line
   *   of directives, and a line of only a `;` or whitespace between the two
   *   lines is not printed.
   * - A line that starts with directives and then a `;` that separates
   *   statements is two lines where it is the line right after it: the
   *   directives at the first column, and what follows the `;` on the next line
   *   (`Gap.withDirectivesAsLine`). The line of the directives is empty for
   *   mermaid.js, which reads a statement after an empty line, so the `;` is
   *   not needed. Where what follows the `;` is a statement or the closing of
   *   the block, this holds for the directives that touch each other, which the
   *   condition names. Directives with whitespace between them, as in
   *   `D D;B`, are not written right after the statement, since mermaid.js
   *   rejects them there, and where whitespace or a line of only a `;` comes
   *   first they stand at the indentation of the gap (see above). Where it is
   *   directives only, it holds if the line that results from dropping the `;`
   *   would hold directives with whitespace between them, which mermaid.js
   *   reads as a line of whitespace (`leavesWhitespaceOnly`), and the
   *   directives before the `;` touch each other: whitespace between them
   *   leaves the line as one line, which needs the whitespace that ends the
   *   statement. A line of directives that starts with the `;` has no
   *   directives to put on a line of its own: where dropping the `;` would
   *   leave only whitespace, a line of only a `;` stays at the first column in
   *   its place, and directives that touch each other stand at the first column
   *   without it.
   * - Where the line right after it would hold another statement or the
   *   closing of the block, the whitespace that the source has after the
   *   statement stays as written, in place of a line of only a `;` or an empty
   *   line before the closing of the block, which the source may have there
   *   instead: the printer drops the `;` that separates statements, and the
   *   empty lines at the end of a block, and puts the next statement on a line
   *   of its own. Where the source has no whitespace there, a line of only a
   *   `;` stays at the first column, and so does an empty line before the
   *   closing of the block.
   */
  readonly rejectsLineRightAfter?: (statement: Statement) => boolean
  /**
   * Whether mermaid.js removes the statement before it reads the lines, as it
   * removes a directive, so that the line that holds it is empty when the
   * statement stands at the first column, and a line of whitespace otherwise.
   * In an agentflow, a closed empty description block is such a statement
   * (docs/agentflow.md, Click statements). See
   * `BlockRules.rejectsLineRightAfter`.
   */
  readonly removedBeforeLines?: (statement: Statement) => boolean
  /**
   * Whether only a line that starts with a comment line stands at the
   * indentation of the gap (`extraIndentationOf` of the statement after it),
   * and every other line of the gap stands at the first column: mermaid.js
   * rejects an indented line of a directive, of a `%%` alone, and of a `%%{`
   * that is no directive, in a treemap and in a tree view, where it reads the
   * indentation of a row (docs/treemap.md and docs/treeview.md, Comments).
   */
  readonly indentsOnlyCommentLines?: boolean
  /**
   * With `indentsOnlyCommentLines`, whether a line of directives stands at the
   * indentation of the gap too where a comment stands on it or a comment line
   * comes after it: mermaid.js reads the next node there as beside the node
   * before it, indented or not (docs/treeview.md, Comments).
   */
  readonly indentsDirectiveLinesBeforeComments?: boolean
}

/** Where a block of statements lies in the source, and which block it is. */
export interface BlockBounds<Statement extends Positioned> {
  readonly statements: readonly Statement[]
  /** The end of the line that opens the block. */
  readonly start: number
  /** The start of what closes the block: `end`, or the end of the text. */
  readonly end: number
  readonly isTopLevel: boolean
}

/** The lines of a block, and what stands on the lines that open and close it. */
export interface PrintedBlock {
  /** Items on the line that opens the block. */
  readonly headerTrailing: ItemRun | null
  /** An exact terminal gap, including its final newline, when protected. */
  readonly writtenEnd?: Doc
  /**
   * Whether the first line continues the line that opens the block (see
   * `KeptLines`).
   */
  readonly continuesOpeningLine: boolean
  /**
   * Where the stretch that continues the opening line ends, when it was printed
   * as written.
   */
  readonly openingStretchAsWrittenEnd: number | undefined
  readonly lines: readonly Line[]
  /** Items on the line that closes the block, before what closes it. */
  readonly endLeading: ItemRun | null
  /**
   * Whether `endLeading` holds directives and nothing else and moves to a line
   * of its own, off the line of what closes the block.
   */
  readonly movesEndLeading: boolean
  /**
   * The indentation that `endLeading`, a line of only directives, keeps (see
   * `BlockRules.keepsDirectiveLinesUnindented`), or undefined.
   */
  readonly endLeadingIndentation: string | undefined
  /** Whether the source has an empty line before `endLeading`. */
  readonly endBlank: boolean
  /**
   * Whether an empty line stays before what closes the block, where the block
   * drops one (see `printClosedBlock`): the statement before it needs the line
   * right after it not to be the closing (see
   * `BlockRules.rejectsLineRightAfter`), which an empty line gives, and the
   * source has nothing there but empty lines and lines of only a `;`.
   */
  readonly keepsBlankBeforeClosing: boolean
  /**
   * What stands between the last line of the block and what closes it, when
   * the closing `}` or `end` stays on that line: a line of the block that is
   * kept together with a statement after the block, or printed as written
   * (see `KeptLines`), cannot be broken before the closing, or the line would
   * not be the line that the source has, and formatting again would move the
   * statement that follows. Null when the closing stands on a line of its own.
   */
  readonly closingJoin: string | null
  /**
   * The indentation beyond the block's of its last statement (see
   * `BlockRules.extraIndentationOf`), for `endLeading`, which stands on the
   * line after it; empty without one.
   */
  readonly endExtraIndentation: string
  /**
   * The position in `lines` of the first line that follows a description
   * block that no `}` closes: such a block runs to the end of the text, so
   * those lines, and `endLeading`, are lines of it (docs/compatibility.md, A
   * line that a directive that is not closed joins). Absent without one.
   */
  readonly openBlockFrom?: number
}

/** Statements that stay on one line, with what lies between them. */
interface Stretch {
  /** Where the stretch starts in the source. */
  readonly start: number
  /** Where it ends: the end of its last line, or of its last statement. */
  readonly end: number
  /** The position of its first statement in the block. */
  readonly first: number
  /** The position after its last statement in the block. */
  readonly after: number
  /**
   * The position after the statements that follow a block of the stretch whose
   * closing goes to a line of its own, on its line, which the stretch leaves
   * out (see `followsSplitClosing`); undefined where it leaves none out.
   */
  readonly leftOutEnd?: number
}

/**
 * The indentation of a line with a comment that starts with `%%{`, which has
 * `gaps` gaps of whitespace before the comment after its first item (see
 * `ItemLine.percentBraceGaps`): the whitespace before the comment is one
 * character in all, the one of a gap or the indentation.
 */
function percentBraceIndentation(gaps: number, one: string): string {
  return gaps === 0 ? one : ""
}

/**
 * The kept lines of a block as `printBlock` takes them: the lines of the rules
 * of the diagram type, completed (see `completeKeptLines`), where a comment
 * region joins lines unless the diagram prints such lines as written
 * (`BlockRules.joiningRegionsPrintedAsWritten`). A printer that asks which
 * lines a block prints as written asks here, so that the answer is the one of
 * the block.
 */
export function keptLinesOfBlock(
  source: Source,
  rules: Pick<
    BlockRules<Positioned>,
    "kept" | "joiningRegionsPrintedAsWritten" | "joiningRegionPrintedByLayout"
  >,
): KeptLines {
  return completeKeptLines(
    source,
    rules.kept,
    rules.joiningRegionsPrintedAsWritten !== true,
    rules.joiningRegionPrintedByLayout,
  )
}

/**
 * Prints the statements of a block, whose printed forms are `docs`, with
 * the comments and directives between them.
 *
 * The statements of a kept line (see `KeptLines`) stay together on it, from
 * its first statement to its end, with the `;` between them; a statement
 * that ends on such a line starts it. When the line that opens the block is
 * one, the rest of it stays on that line. A verbatim line is printed as
 * written; on a joined line, the statements are formatted and the `;` and
 * the directives between them keep the whitespace written beside them. A
 * statement that holds statements is part of such a stretch only when its last
 * line is kept, and its other lines are its own. A stretch that is printed as
 * written holds it as a whole, apart from the bodies beside a statement that
 * keeps only its line (see `BlockRules.keptHeaders`).
 */
export function printBlock<Statement extends Positioned>(
  docs: readonly Doc[],
  source: Source,
  bounds: BlockBounds<Statement>,
  rules: BlockRules<Statement>,
): PrintedBlock {
  const { statements } = bounds
  const kept = keptLinesOfBlock(source, rules)
  const breaksAfterTitle =
    source.root.body.type === "SequenceDiagram" ||
    source.root.body.type === "RequirementDiagram" ||
    source.root.body.type === "VennDiagram"

  /**
   * The end of the gap that is kept as written from `start` within a line: the
   * layout's own (`BlockRules.keptInlineGapEnd`) where it keeps one, and for a
   * layout that prints its joining regions as written, the end of the joining
   * region that starts in the gap, so that the gap that holds the U+2028 or
   * U+2029 before a comment line stays as written (docs/compatibility.md, A
   * comment line after U+2028 or U+2029).
   */
  function keptInlineGapEnd(start: number, end: number): number {
    const own = rules.keptInlineGapEnd?.(start, end)
    if (own !== undefined && own > start) return own
    return rules.joiningRegionsPrintedAsWritten === true
      ? findJoiningRegionEndInLine(source, start, end)
      : (own ?? start)
  }

  const lines: Line[] = []
  let headerTrailing: ItemRun | null = null
  let offset = bounds.start
  let next = 0
  let continuesOpeningLine = false
  let openingStretchAsWrittenEnd: number | undefined,
    // Where the last stretch printed as written with whitespace at its end
    // ends.
    spacedWrittenEnd: number | undefined
  let spaceLinePending = false
  let blankLinePending = false
  let keepsBlankBeforeClosing = false
  let stretchEndsWithComment = false
  let endsAfterBareMarker = false
  let endsAfterTakingComment = false
  /**
   * The indentation beyond the block's for the lines being added (see
   * `BlockRules.extraIndentationOf`).
   */
  let extra = ""

  /** The source boundary after any separately printed owned prefix forms. */
  function printedStartOf(statement: Statement): number {
    return rules.printedStart?.(statement) ?? statement.range[0]
  }

  /**
   * The indentation that a line of only directives keeps instead of the one
   * of the block, or undefined (see `BlockRules.keepsDirectiveLinesUnindented`):
   * none after a line of only `%%`, and none after a comment that takes the
   * line breaks after it where the line has none.
   */
  function keptIndentation(
    afterMarker: boolean,
    afterTakingComment: boolean,
    written: string,
  ): string | undefined {
    if (afterMarker) return ""
    return rules.keepsDirectiveLinesUnindented &&
      afterTakingComment &&
      written === ""
      ? written
      : undefined
  }

  const unreadSemicolons = findUnreadSemicolons()

  /** Whether the `;` of its own of this block are dropped at all. */
  function dropsSemicolons(): boolean {
    return bounds.isTopLevel || rules.dropsInBlocks === true
  }

  /**
   * Whether a statement of a `;` of its own is dropped: where the block drops
   * such statements, and where it does not start a stretch or the printed text
   * reads no statement of it (see `BlockRules.isDroppedAtTopLevel`).
   */
  function isDropped(statement: Statement): boolean {
    return (
      dropsSemicolons() &&
      rules.isDroppedAtTopLevel(statement) &&
      (!startsStretchAt(statement) || unreadSemicolons.has(statement))
    )
  }

  /**
   * The `;` of which the printed text reads no statement: each would start the
   * line right after a statement that rejects what follows it, at the first
   * column, so the whitespace at the end of that statement's line goes, and
   * without it mermaid.js reads nothing of a `;` there. A `;` comes to that line
   * where only line breaks, whitespace, and other `;`, which are dropped too,
   * stand between the two, with no empty line (docs/agentflow.md, Click
   * statements).
   */
  function findUnreadSemicolons(): Set<Statement> {
    const unread = new Set<Statement>()
    if (!dropsSemicolons()) return unread
    for (const [index, statement] of statements.entries()) {
      if (!rejectsLineRightAfter(statement)) continue
      // Directives that touch the statement stay on its line.
      let position = skipTouchingDirectives(source, rules.printedEnd(statement))
      let lineBreaks = 0
      let lineIsEmpty = false
      let lineEnd = 0
      for (
        let later = index + 1;
        later < statements.length &&
        rules.isDroppedAtTopLevel(statements[later]);
        later++
      ) {
        const start = statements[later].range[0]
        // One after another on its line stays with it.
        if (start < lineEnd) continue
        lineEnd = lineEndOf(source, start)
        const line = findContentStart(source, start)
        for (; position < line; position++) {
          const character = source.text[position]
          if (character === "\n") {
            if (lineIsEmpty) break
            lineIsEmpty = true
            lineBreaks++
          } else if (character === ";") lineIsEmpty = false
          else if (!isWhitespace(character)) break
        }
        if (position < line) break
        // Only a `;` that would stand at the first column takes the whitespace
        // with it (see `startsAtFirstColumnRightAfter`), after directives that
        // touch it or none.
        if (
          lineBreaks > 0 &&
          skipTouchingDirectives(source, line) === start &&
          startsWithKeptSemicolon(start)
        )
          unread.add(statements[later])
      }
    }
    return unread
  }

  /**
   * The statement before the one at `index` that the block prints. A statement
   * that is dropped leaves no text of its own, so the gap after the statement
   * before it runs on to the next one that is printed.
   */
  function printedBefore(index: number): Statement | undefined {
    let before = index - 1
    while (before >= 0 && isDropped(statements[before])) before--
    return statements[before]
  }

  /**
   * Whether the whitespace before a directive on a line of the gap after the
   * statement is read as its text (see
   * `BlockRules.readsDirectiveLineWhitespaceAfter`).
   */
  function readsWhitespaceAfter(statement: Statement | undefined): boolean {
    return (
      statement !== undefined &&
      rules.readsDirectiveLineWhitespaceAfter?.(statement) === true
    )
  }

  /**
   * Whether mermaid.js rejects the line right after the statement where it
   * holds a statement, the closing of a block, or whitespace only (see
   * `BlockRules.rejectsLineRightAfter`).
   */
  function rejectsLineRightAfter(statement: Statement | undefined): boolean {
    return (
      statement !== undefined &&
      rules.rejectsLineRightAfter?.(statement) === true
    )
  }

  /**
   * Whether the statement before the gap before the statement `nextIndex` (or
   * before the closing of the block, when `nextIndex` is the number of
   * statements) is one that `BlockRules.rejectsLineRightAfter` names, and ends
   * its line (see `endsLineWithStatement`).
   */
  function endsRejectingStatement(gap: Gap, nextIndex: number): boolean {
    return (
      rejectsLineRightAfter(printedBefore(nextIndex)) &&
      endsLineWithStatement(gap.trailing)
    )
  }

  /**
   * Whether what follows the gap stands on the line right after such a
   * statement (see `endsRejectingStatement`): no line of items and no empty
   * line stands between the two lines.
   */
  function startsLineRightAfterRejecting(gap: Gap, nextIndex: number): boolean {
    return (
      endsRejectingStatement(gap, nextIndex) &&
      gap.lines.length === 0 &&
      !gap.blankAfter
    )
  }

  /**
   * The gap before the statement `nextIndex`, or before the closing of the
   * block when `nextIndex` is the number of statements, with the line right
   * after a statement that `BlockRules.rejectsLineRightAfter` names split at
   * its first `;` that is dropped (`Gap.withDirectivesAsLine`): the directives
   * before the `;` on a line of their own, and what follows it on the next
   * line. mermaid.js removes the directives and reads the line as starting with
   * the `;`, which it accepts. A line of directives that touch each other, at
   * the first column, leaves an empty line for it, after which it accepts what
   * follows, where the printed line without the `;` would start with
   * whitespace, or hold only whitespace between directives.
   */
  function directivesAsLineAfterRejecting(gap: Gap, nextIndex: number): Gap {
    return gap.withDirectivesAsLine !== null &&
      endsRejectingStatement(gap, nextIndex)
      ? gap.withDirectivesAsLine
      : gap
  }

  /**
   * Whether the line that starts with the statement `nextIndex`, at `start`,
   * stands at the first column. mermaid.js removes the directives and the
   * empty description blocks before it reads the lines, and accepts a line
   * right after a statement that `BlockRules.rejectsLineRightAfter` names at
   * the first column, where what is left of it is an empty line or starts with
   * a `;`, and rejects it after the indentation of the statements. The line
   * is right after such a statement as the printer prints it (see
   * `startsLineRightAfterRejecting`): no empty line, comment line, or line of
   * directives stands between the two, and a line of only a `;` or whitespace
   * in the source may, which `addItemLines` does not print before a line at the
   * first column. It is one of these:
   *
   * - A statement that `BlockRules.removedBeforeLines` names, with nothing but
   *   directives that touch it and each other before it on its line: what is
   *   left of the line once the block is removed is empty, or starts with what
   *   follows the block, as `accDescr {};;%% c;` does.
   * - A kept line (`startsStretch`) that starts with directives that touch
   *   each other, or with none, and then a `;` that stays on it, as `;;%% c;`
   *   and `%%{init: {}}%%;;%% c;` do: the line starts with that `;` once the
   *   directives are removed. Whitespace between a directive and the `;`
   *   would be left in front of it. A `;` that only whitespace and a comment
   *   follow does not count, as in `;%% c`: where the line is not kept, the
   *   printer drops that `;`, so a second formatting of the line printed
   *   without the whitespace after the statement would read another line.
   */
  function startsAtFirstColumnRightAfter(
    gap: Gap,
    nextIndex: number,
    start: number,
    startsStretch: boolean,
  ): boolean {
    const statement = statements[nextIndex]
    if (
      statement === undefined ||
      !startsLineRightAfterRejecting(gap, nextIndex)
    )
      return false
    if (
      rules.removedBeforeLines?.(statement) === true &&
      (gap.leading === null ||
        (gap.leadingDirectivesOnly &&
          !gap.leading.spaceAfter &&
          !gap.leading.spaceWithin))
    )
      return true
    if (!startsStretch || !startsWithKeptSemicolon(start)) return false
    // A `;` statement of a container is an element of it where whitespace ends
    // the line of the statement before it. That whitespace goes at the first
    // column, and the element with it.
    let before = lineStartOf(source, start) - 1
    while (isLineBreak(source.text[before])) before--
    return (
      dropsSemicolons() ||
      !rules.isDroppedAtTopLevel(statement) ||
      !isWhitespace(source.text[before])
    )
  }

  /**
   * Whether the line right after the statement before the gap is a line of
   * something other than a statement or the closing of the block that follows
   * the gap: an empty line before a statement, a comment line, a line of
   * directives, a line that stands at the first column (`atFirstColumn`, see
   * `startsAtFirstColumnRightAfter`), or the end of the text, which mermaid.js
   * reads after a statement that it reads to the end of its line (see
   * `BlockRules.rejectsLineRightAfter`). An
   * empty line before the closing of the block is no such line: the printer
   * drops it, and the one that stays is what
   * `PrintedBlock.keepsBlankBeforeClosing` keeps for the statement. A line of
   * only directives with whitespace between them is no such line either: it is
   * a line of whitespace once mermaid.js removes them, as the line of a
   * statement is. Closed directives that move off the closing, and so leave an
   * empty line (`movesClosedDirectivesOff`, see `printClosedBlock`), stand on a
   * line of their own here already, which is at the first column where they
   * touch each other,
   * so the line right after the statement is as `addItemLines` would find it
   * when the printed text is formatted again.
   */
  function hasLineOfItsOwn(
    gap: Gap,
    nextIndex: number,
    atFirstColumn: boolean,
    movesClosedDirectivesOff: boolean,
  ): boolean {
    const [first] = gap.lines
    if (first !== undefined)
      return first.blankBefore || !leavesWhitespaceOnly(first)
    if (
      movesClosedDirectivesOff &&
      (gap.blankAfter ||
        (leavesDirectivesAsLine(gap) && gap.leading?.spaceWithin !== true))
    )
      return true
    return (
      (nextIndex < statements.length
        ? gap.blankAfter
        : bounds.isTopLevel &&
          (gap.blankAfter ||
            !leavesWhitespaceOnly({
              directivesOnly: gap.leadingDirectivesOnly,
              run: gap.leading,
            }))) || atFirstColumn
    )
  }

  /**
   * Whether `gap.leading` is nothing but directives as a line of its own: a
   * line of the source that holds nothing else, or the run on the line of the
   * statement before the gap, after a `;` that is dropped, once it moves off
   * the closing.
   */
  function leavesDirectivesAsLine(gap: Gap): boolean {
    return (
      gap.leadingDirectivesOnly ||
      (!gap.breaksLine && gap.leading?.printsOnlyAbsentItems === true)
    )
  }

  /**
   * The whitespace character that the source has after the printed end of the
   * statement before a gap, and after the directives that touch it, when it is
   * no line terminator: the one that ends the statement for mermaid.js, which
   * rejects the text where two whitespace characters follow it (see
   * `BlockRules.rejectsLineRightAfter`), or an empty string.
   */
  function writtenWhitespaceAfter(trailing: ItemRun | null): string {
    const from = trailing?.range[1] ?? offset
    const character = source.text[from]
    return character !== undefined &&
      isWhitespace(character) &&
      character !== "\n" &&
      character !== "\r"
      ? character
      : ""
  }

  /**
   * Whether a line of the body has been added: the part of the opening line
   * that is kept as written is a line of the block, but a blank line after
   * it is a blank line after the opening line, which is dropped.
   */
  function hasBodyLines(): boolean {
    return lines.length > (continuesOpeningLine ? 1 : 0)
  }

  /**
   * Adds a line, after a line of one space when the gap before it asks for
   * one (see `BlockRules.keepsWhitespaceLineAfterComment`).
   */
  function pushLine(line: Line): void {
    const separated =
      blankLinePending && hasBodyLines() ? { ...line, blankBefore: true } : line
    const placed =
      extra === "" || separated.writtenIndentation !== undefined
        ? separated
        : { ...separated, extraIndentation: extra }
    lines.push(spaceLinePending ? { ...placed, spaceLineBefore: true } : placed)
    spaceLinePending = false
    blankLinePending = false
  }

  /**
   * The indentation of the line `index` of a gap that a diagram whose comments
   * are read by the whitespace before them decides (see
   * `BlockRules.oneCharacterIndentation`), or undefined for any other line:
   *
   * - A line with a comment that starts with `%%{` stands after one character
   *   in all, the spaces between its items counted.
   * - A line of only directives before such a line stands at the first
   *   column: mermaid.js removes the directives before it reads the text, so
   *   the whitespace of the line counts as whitespace before the comment.
   * - A line with a comment with the mark `%` before such a line stands after
   *   one character.
   */
  function percentCommentIndentation(
    gap: Gap,
    index: number,
  ): string | undefined {
    const one = rules.oneCharacterIndentation
    if (one === undefined) return undefined
    const line = gap.lines[index]
    if (line.percentBraceGaps !== null) {
      return percentBraceIndentation(line.percentBraceGaps, one)
    }
    const nextSpaces =
      index + 1 < gap.lines.length
        ? gap.lines[index + 1].percentBraceGaps
        : gap.leadingPercentBraceGaps
    if (line.singlePercent && nextSpaces !== null) return one
    if (line.directivesOnly && isFollowedByPercentBrace(gap, index)) return ""
    return undefined
  }

  /**
   * Whether only lines of directives lie between the line `index` of a gap
   * and a line with a `%%` that is no comment to mermaid.js.
   */
  function isFollowedByBareMarker(gap: Gap, index: number): boolean {
    const following = gap.lines
      .slice(index + 1)
      .find((line) => !line.directivesOnly)
    return following?.bareMarker === true
  }

  /**
   * Whether only lines of directives lie between the line `index` of a gap
   * and a line with a comment that starts with `%%{`.
   */
  function isFollowedByPercentBrace(gap: Gap, index: number): boolean {
    for (const following of gap.lines.slice(index + 1)) {
      if (following.percentBraceGaps !== null) return true
      if (!following.directivesOnly) return false
    }
    return gap.leadingPercentBraceGaps !== null
  }

  /**
   * A break after the last trivia item in this gap, if the diagram retains it.
   * Directives on the line of what follows them are read through, so that it
   * is the break before their line.
   */
  function triviaBreakBefore(end: number, terminal = false): Doc | undefined {
    if (rules.triviaLineBreak === undefined) return undefined
    let stop = end
    let after = findFirstIndex(source.trivia, (item) => item.range[1] > end)
    for (;;) {
      const item = source.trivia[after - 1]
      if (
        item?.type !== "Directive" ||
        item.range[0] < offset ||
        source.text.slice(item.range[1], stop).includes("\n")
      )
        break
      stop = item.range[0]
      after--
    }
    const item = source.trivia[after - 1]
    const previous =
      item !== undefined && offset <= item.range[1] ? item : undefined
    return rules.triviaLineBreak(previous?.range[1] ?? offset, stop, terminal)
  }

  /**
   * The items at the end of the line that `end` stands on, with one space
   * before them where they are directives that `takesSpaceAtLineEnd` sets
   * apart from the statement, or from the line that opens the block.
   */
  function spaced(
    run: ItemRun | null,
    end: number,
    after: LineEndPlace,
  ): ItemRun | null {
    if (
      rules.lineEndStatementOf === undefined ||
      run === null ||
      !run.printsOnlyAbsentItems ||
      run.startsWithIgnoredSemicolon ||
      (isKept(end - 1) &&
        !isPlainPartOfLine(source, end - 1, kept.splitClosings)) ||
      includesLineSeparator(source.text.slice(end, run.range[0]))
    )
      return run
    const directive = findDirectiveRangeStartingAt(source, run.range[0])
    if (
      directive === undefined ||
      !takesSpaceAtLineEnd(source, { range: directive }, after)
    )
      return run
    return run.standingApart()
  }

  /** The items printed after a statement, including any space before them. */
  function spacedAfterStatement(
    run: ItemRun | null,
    statement: Statement,
  ): ItemRun | null {
    if (rules.endsWithSpaceBeforeItems?.(statement) === true)
      return run === null ? null : { ...run, spaceBefore: false }
    return spaced(run, rules.printedEnd(statement), lineEndedAfter(statement))
  }

  /** The printed line that a directive after `statement` ends. */
  function lineEndedAfter(statement: Statement): LineEndPlace {
    const start = printedStartOf(statement)
    return {
      statement: rules.lineEndStatementOf?.(statement),
      opensBlock: false,
      followsStatement: isKept(start) && followsTextOnLine(source, start),
    }
  }

  /**
   * The indentation of a directive line if the preceding statement ends in
   * a title word. A space or a `;` left after it prevents the line break
   * from becoming the separator of a title.
   */
  function indentationAfterTitle(trailing: ItemRun | null): string | undefined {
    const previous = statements[next - 1]
    if (
      rules.indentationAfterTitle === undefined ||
      previous === undefined ||
      !endsWithTitleWord(source, offset) ||
      !endsLineWithStatement(spacedAfterStatement(trailing, previous))
    )
      return undefined
    return rules.indentationAfterTitle + extra
  }

  /** Whether the printed text that ends at `end` ends with a word that starts a title. */
  function endsAtTitleWordAt(end: number, asWritten = false): boolean {
    return breaksAfterTitle && endsWithTitleWord(source, end, asWritten)
  }

  /**
   * The text of `printed`, which stands for the source from `from` to `to`,
   * without the directives there.
   */
  function textWithoutDirectives(
    printed: Doc,
    from: number,
    to: number,
  ): string {
    let text = ""
    utils.traverseDoc(printed, (part) => {
      if (typeof part === "string") text += part
      else if (!Array.isArray(part) && part.type === "line") text += "\n"
    })
    for (const item of findTriviaBetween(source, from, to)) {
      if (item.type === "Directive")
        text = text.replace(source.text.slice(...item.range), "")
    }
    return text
  }

  /**
   * Whether mermaid.js reads nothing of `printed`, which ends a line and stands
   * for the source from `from` to `to`: it holds nothing but directives and the
   * `;` that the line rule ignores there.
   */
  function printsNothingRead(printed: Doc, from: number, to: number): boolean {
    const text = textWithoutDirectives(printed, from, to)
    let ignored = ""
    for (let at = from; at < to; at++) {
      if (
        source.text[at] === ";" &&
        isIgnoredOnPrintedLineEndingAt(source, at, to)
      )
        ignored += ";"
    }
    return ignored.startsWith(text)
  }

  /**
   * Whether a kept line that starts at `start` starts with a `;` that stays on
   * it, after directives that touch each other or none. A `;` that only
   * whitespace and a comment follow does not count, as in `;%% c`: where the
   * line is not kept, the printer drops it.
   */
  function startsWithKeptSemicolon(start: number): boolean {
    const semicolon = skipTouchingDirectives(source, start)
    return (
      source.text[semicolon] === ";" &&
      findTriviaAt(source, skipSpacesAndTabs(source, semicolon + 1))?.type !==
        "Comment"
    )
  }

  /**
   * What `findBreaksAfterTitle` asks of a line of items, printed as `run`
   * (see `Line.itemLine` and `Line.stopsTitle`).
   */
  function itemLineFacts(
    run: ItemRun,
    printsCommentLine: boolean,
    directivesOnly: boolean,
  ): Pick<Line, "itemLine" | "stopsTitle"> {
    const first = source.text[run.range[0]]
    return {
      ...(printsCommentLine
        ? { itemLine: "comment" }
        : directivesOnly
          ? { itemLine: "directives" }
          : {}),
      stopsTitle:
        (directivesOnly && !run.spaceWithin) || first === "#" || first === ";",
    }
  }

  /**
   * mermaid.js reads one whitespace character, a line feed included, and the
   * characters after it as the title that a word `title` or `title:` starts.
   * So an empty line follows a printed line that ends with such a word
   * (docs/sequence.md and docs/requirement.md, An empty line after `title`).
   * mermaid.js removes a comment line with the empty lines and the lines of
   * directives before it, so the empty line stands after the last comment line
   * that follows. A line that mermaid.js does not read as a title at the first
   * column needs none there. `following` are the lines of the block and the
   * items before what closes it. `breaks` holds the position of each line that
   * takes an empty line before it, and `following.length` for one before the
   * closing; `atFirstColumn` holds the directive lines right after such a word
   * that stand at the first column instead (see
   * `Line.firstColumnAfterTitle`).
   */
  function findBreaksAfterTitle(following: readonly Line[]): {
    breaks: Set<number>
    atFirstColumn: Set<number>
  } {
    const breaks = new Set<number>()
    const atFirstColumn = new Set<number>()
    for (const [index, line] of following.entries()) {
      if (line.endsAtTitleWord !== true) continue
      let at = index + 1
      for (let item = at; following[item]?.itemLine !== undefined; item++) {
        if (following[item].itemLine === "comment") at = item + 1
      }
      const target = following[at]
      // Where no empty line stands before the directive lines, mermaid.js reads
      // them as the line after the word, also after the comment lines that it
      // removes.
      const movesToFirstColumn =
        target?.firstColumnAfterTitle === true && !target.blankBefore
      const startsAtFirstColumn =
        movesToFirstColumn ||
        (target?.writtenIndentation ?? rules.indentationAfterTitle) === ""
      if (!(target?.stopsTitle === true && startsAtFirstColumn)) breaks.add(at)
      else if (movesToFirstColumn) {
        for (
          let item = at;
          following[item]?.firstColumnAfterTitle === true;
          item++
        )
          atFirstColumn.add(item)
      }
    }
    return { breaks, atFirstColumn }
  }

  /**
   * Adds the items of a gap: those on the line before it to that line, and
   * those on lines of their own as lines. `nextIndex` is the index of the
   * statement after the gap, or the number of statements for the last gap, and
   * `atFirstColumn` says whether the line that it starts stands at the first
   * column (see `startsAtFirstColumnRightAfter`). Returns whether the
   * whitespace before a directive on the line after these is read (see
   * `readsWhitespaceAfter`).
   */
  function addItemLines(
    gap: Gap,
    nextIndex: number,
    atFirstColumn: boolean,
    movesClosedDirectivesOff = false,
  ): boolean {
    const previous = statements[nextIndex - 1]
    blankLinePending =
      previous !== undefined && rules.blankAfterStatement?.(previous) === true
    const printedPrevious = printedBefore(nextIndex)
    let readsWhitespace = readsWhitespaceAfter(printedPrevious)
    const rejectsLineRightAfterIt = endsRejectingStatement(gap, nextIndex)
    // The line ends after what stands after the header or a statement on its
    // line, and after each line of only items.
    const gapTrailing =
      gap.trailing === null ? null : beforeLineBreak(gap.trailing)
    if (lines.length === 0)
      headerTrailing = spaced(gapTrailing, bounds.start, {
        statement: rules.openingStatement,
        opensBlock: true,
      })
    else {
      const trailing =
        previous === undefined
          ? gapTrailing
          : spacedAfterStatement(gapTrailing, previous)
      appendTrailing(lines, trailing)
      // A trailing that mermaid.js reads nothing of leaves the line ending with
      // the word.
      const last = lines.at(-1)
      if (trailing !== null && last?.endsAtTitleWord === true)
        lines[lines.length - 1] = {
          ...last,
          endsAtTitleWord: printsNothingRead(
            withTrailing("", trailing),
            ...trailing.range,
          ),
        }
    }
    if (
      rejectsLineRightAfterIt &&
      lines.length > 0 &&
      !hasLineOfItsOwn(gap, nextIndex, atFirstColumn, movesClosedDirectivesOff)
    ) {
      const whitespace = writtenWhitespaceAfter(gap.trailing)
      if (whitespace !== "") appendWhitespace(lines, whitespace)
      else if (gap.blankAfter && gap.lines.length === 0)
        keepsBlankBeforeClosing = true
      else if (gap.semicolonLineRightAfter) {
        pushLine({
          doc: ";",
          blankBefore: false,
          endsWithWhitespace: false,
          writtenIndentation: "",
        })
      }
    }
    const keepsWhitespaceLines =
      rules.keepsWhitespaceLineAfterComment &&
      (gap.trailingEndsWithComment || stretchEndsWithComment)
    stretchEndsWithComment = false
    let afterBareMarker = false
    const readsFromTheStart = readsWhitespace
    const lastCommentLine =
      gap.leading !== null &&
      (gap.leadingStartsWithCommentLine || gap.leadingPrintsCommentLine)
        ? gap.lines.length
        : gap.lines.findLastIndex(
            (line) => line.startsWithCommentLine || line.commentLinesOnly,
          )
    for (const [index, line] of gap.lines.entries()) {
      const run = beforeLineBreak(line.run)
      const blankBefore = hasBodyLines() && line.blankBefore
      // After a printed empty line, nothing before a directive is read.
      // mermaid.js removes a line that is printed as a comment line, with the
      // empty lines before it.
      if (line.printsCommentLine) readsWhitespace = readsFromTheStart
      else if (blankBefore) readsWhitespace = false
      const unindented: boolean =
        rules.keepsDirectiveLinesUnindented &&
        afterBareMarker &&
        line.directivesOnly
      // Right after a statement that rejects what follows it, a line of
      // touching directives, and a line kept as written that starts with a `;`
      // once they are removed, stand at the first column.
      const indentation =
        percentCommentIndentation(gap, index) ??
        (rules.indentsOnlyCommentLines === true &&
        !line.startsWithCommentLine &&
        !(
          rules.indentsDirectiveLinesBeforeComments === true &&
          (line.commentLinesOnly ||
            (line.directivesOnly &&
              index < lastCommentLine &&
              !isFollowedByBareMarker(gap, index)))
        )
          ? ""
          : undefined) ??
        keptIndentation(
          unindented ||
            (!breaksAfterTitle && readsWhitespace && line.directivesOnly) ||
            (rejectsLineRightAfterIt &&
              index === 0 &&
              !line.blankBefore &&
              (holdsTouchingDirectivesOnly(line) ||
                (kept.verbatim.has(lineStartOf(source, line.run.range[0])) &&
                  startsWithKeptSemicolon(line.run.range[0])))),
          keepsWhitespaceLines && line.directivesOnly,
          line.indentation,
        )
      afterBareMarker =
        line.bareMarker ||
        unindented ||
        (afterBareMarker && line.commentLinesOnly)
      pushLine({
        // A verbatim trivia line keeps spacing between its comments and
        // directives too; the block still supplies its ordinary indentation.
        // Text after a U+2028 or U+2029 of the line is a line of its own, not
        // part of the verbatim line (docs/requirement.md, Line separators).
        doc:
          kept.verbatim.has(lineStartOf(source, line.run.range[0])) &&
          findContentStart(source, line.run.range[0]) === line.run.range[0]
            ? printRunAsWritten(source, line.run)
            : run.doc,
        ...(triviaBreakBefore(line.run.range[0]) === undefined
          ? {}
          : { writtenBreakBefore: triviaBreakBefore(line.run.range[0]) }),
        blankBefore,
        endsWithWhitespace: run.endsWithWhitespace,
        ...itemLineFacts(line.run, line.printsCommentLine, line.directivesOnly),
        ...(breaksAfterTitle && readsWhitespace && line.directivesOnly
          ? { firstColumnAfterTitle: true }
          : {}),
        spaceLineBefore: keepsWhitespaceLines && line.whitespaceLineBefore,
        ...(indentation === undefined
          ? {}
          : { writtenIndentation: indentation }),
      })
    }
    endsAfterBareMarker = afterBareMarker
    endsAfterTakingComment = keepsWhitespaceLines
    spaceLinePending = keepsWhitespaceLines && gap.whitespaceLineAfter
    return readsWhitespace && !(gap.blankAfter && hasBodyLines())
  }

  /**
   * The gap before a statement, with the directives between it and the header
   * or a statement on one line on a line of their own (docs/compatibility.md,
   * Directives between two statements).
   */
  function withDirectivesBetweenStatementsAsLine(gap: Gap): Gap {
    const { leading, leadingLine } = gap
    if (
      leading === null ||
      leadingLine === null ||
      leading.startsWithIgnoredSemicolon ||
      // Directives that take a line break are printed with what they take,
      // which a line of their own leaves out.
      endsTakingLineBreak(leading) ||
      !takesDirectivesOnOwnLine(source, leading.range[0])
    )
      return gap
    return {
      ...gap,
      lines: [leadingLine],
      leading: null,
      leadingLine: null,
      leadingDirectivesOnly: false,
      breaksLine: true,
    }
  }

  /**
   * Whether the run ends with a directive that is not closed and takes a line
   * break.
   */
  function endsTakingLineBreak({ printedParts }: ItemRun): boolean {
    const last = printedParts.at(-1)!.item
    return (
      isUnclosedDirective(last) &&
      source.text.slice(...last.range).includes("\n")
    )
  }

  /** Whether a comment ends the text of a stretch that ends at `end`. */
  function endsWithComment(end: number): boolean {
    let trimmed = end
    while (trimmed > 0 && isWhitespace(source.text[trimmed - 1])) trimmed--
    const index = findFirstIndex(
      source.root.comments,
      (comment) => comment.range[1] >= trimmed,
    )
    return source.root.comments[index]?.range[1] === trimmed
  }

  /**
   * The line `accDescr: text` that stands for a unit that is a description
   * block on one line (see `printAccessibilityLine`), with what the printer
   * puts before the statement, or undefined. A stretch starts no earlier
   * than the source line of the block (docs/compatibility.md, A description
   * block on one line).
   */
  function accessibilityLineOf(
    unit: Statement,
    stretch?: { readonly start: number; readonly keepsFollowing: boolean },
  ): Doc | undefined {
    const only: OnlyStatement | undefined =
      rules.onlyStatementOf === undefined
        ? { statement: unit, head: "" }
        : rules.onlyStatementOf(unit)
    if (only === undefined) return undefined
    const line = printAccessibilityLine(
      source,
      only.statement,
      only.omitted,
      stretch,
    )
    if (line === undefined) return undefined
    return only.head === "" ? line : [only.head, line]
  }

  /** `isOnKeptLine` of the source of this block. */
  function isKept(position: number): boolean {
    return isOnKeptLine(source, kept, position)
  }

  /** `startsKeptStretch` of a statement of this block. */
  function startsStretchAt(statement: Statement): boolean {
    return startsKeptStretch(source, kept, rules, statement)
  }

  /** `extendStretch` of this block, which ends before a split closing. */
  function findStretch(
    start: number,
    first: number,
    statementsAfter: number,
    end: number,
  ): Stretch {
    return extendStretch(
      source,
      kept,
      rules,
      bounds,
      { start, first, after: statementsAfter, end },
      cutAtSplitClosing,
    )
  }

  /**
   * The stretch that ends before the statement at `after`, which follows a
   * closing that goes to a line of its own, unless the stretch is printed as
   * written (see `followsSplitClosing`), or undefined.
   */
  function cutAtSplitClosing(
    { start, end, first, after }: Stretch,
    lineEnd: number,
  ): Stretch | undefined {
    if (!followsSplitClosing(after)) return undefined
    let uncutAfter = after
    while (
      statements[uncutAfter] !== undefined &&
      printedStartOf(statements[uncutAfter]) < lineEnd
    )
      uncutAfter++
    const uncut = {
      start,
      end: Math.max(end, lineEnd),
      first,
      after: uncutAfter,
    }
    // Only standalone semicolons can be left out. A statement after them, as
    // in `end;subgraph S`, stays in the stretch with them.
    return statements
      .slice(after, uncutAfter)
      .every(rules.isDroppedAtTopLevel) &&
      !printsAsWritten(
        source,
        kept,
        rules,
        bounds.start,
        uncut,
        statements.slice(first, uncutAfter),
      )
      ? { start, end, first, after, leftOutEnd: uncutAfter }
      : undefined
  }

  /**
   * Whether the statement at `index`, a `;` of its own (see
   * `BlockRules.isDroppedAtTopLevel`), stands after a block on the line of its
   * closing, and the closing goes to a line of its own (see
   * `startOfSplitClosing`) that holds no `;` of its own. The line that the
   * source has does not stay together then: the statement is on the line of the
   * closing, where it is printed as it is on any line of its own: dropped where
   * the block drops such statements (see `dropsSemicolons`), and on a line of
   * its own where it does not, so a second formatting changes nothing.
   */
  function followsSplitClosing(index: number): boolean {
    if (!rules.isDroppedAtTopLevel(statements[index])) return false
    let blockIndex = index - 1
    while (blockIndex >= 0 && rules.isDroppedAtTopLevel(statements[blockIndex]))
      blockIndex--
    const block = statements[blockIndex]
    if (block === undefined) return false
    const closing = startOfSplitClosing(rules.printedEnd(block), block)
    if (closing === undefined) return false
    const lineEnd = lineEndOf(source, closing)
    return (
      printedStartOf(statements[index]) < lineEnd &&
      !holdsOwnSemicolonIn(source, closing, lineEnd)
    )
  }

  /**
   * The position of the statement that the block prints after a stretch: the
   * statements that follow a split closing on its line, `;` of their own, are
   * dropped where the block drops such statements, as they are on any line of
   * their own; elsewhere they are statements like the others, printed on lines
   * of their own.
   */
  function nextAfter(stretch: Stretch): number {
    return dropsSemicolons() && stretch.leftOutEnd !== undefined
      ? stretch.leftOutEnd
      : stretch.after
  }

  /**
   * Whether what the source holds after the last statement of a stretch stays
   * on its printed line, so a following statement cannot go to a line of its
   * own: what the stretch keeps after it (a `;` that the line rule does not
   * remove), or a statement that the gap before it attaches to the
   * line (`BlockRules.writtenGapBefore`). A statement that the stretch does not
   * cover goes to a line of its own, so the last statement is printed alone on
   * its line, as one that starts a line is (docs/compatibility.md, A
   * description block on one line; see `accessibilityLineOf`). The closing of
   * the block, which the stretch ends before, stays on the line only where it
   * joins it (see `findClosingJoin`).
   */
  function staysAfterStretch(stretch: Stretch, last: Statement): boolean {
    const after = findStatementAfter(source, rules.printedEnd(last))
    if (after !== undefined) {
      // A `;` that the printed lines ignore and a directive after the statement
      // do not part it from the closing, which may then go to a line of its
      // own.
      let content = after
      for (;;) {
        const directive = findClosedDirectiveRangeStartingAt(source, content)
        if (directive !== undefined) content = directive[1]
        else if (
          isWhitespace(source.text[content]) ||
          printedIgnoredSemicolonsOf(source).has(content)
        )
          content++
        else break
      }
      if (content === bounds.end && !bounds.isTopLevel) {
        return findClosingJoin(stretch.end, true) !== null
      }
      if (after < stretch.end) return true
    }
    const following = statements[stretch.after]
    return (
      following !== undefined && rules.writtenGapBefore?.(following) === true
    )
  }

  /**
   * Where the closing of the block that `last` is stands, which ends at
   * `position`, where the printer puts it on a line of its own (see
   * `splitsClosing`), or undefined. What follows the closing on its line
   * goes to that line, and the `;` that the line rule ignores there is dropped
   * as it is on a line of its own, whatever the lines before it hold.
   */
  function startOfSplitClosing(
    position: number,
    last: Statement | undefined,
  ): number | undefined {
    if (last === undefined || !rules.holdsStatements(last)) return undefined
    const closing = findTokenEndingBefore(source, position)
    if (closing === undefined || closing.range[1] !== position) return undefined
    return splitsClosing(source, kept, closing.range[0], rules.keptClosingJoin)
      ? closing.range[0]
      : undefined
  }

  /**
   * The part of the printed line of `stretch`, whose last statement is `last`,
   * that the line rule is read on. The line ends with the stretch where the
   * closing of the block moves off it. It is read from its start, also on the
   * opening line of a container: the spacing of a statement before the header
   * on that line can make the line rule ignore the `;`.
   */
  function lineRuleRangeOf(stretch: Stretch, last: Statement): Range {
    return [
      lineStartOf(source, last.range[0]),
      movesClosingOff(stretch) ? stretch.end : lineEndOf(source, last.range[0]),
    ]
  }

  /** Whether the closing of the block, where the stretch ends, leaves its line. */
  function movesClosingOff(stretch: Stretch): boolean {
    return (
      !bounds.isTopLevel &&
      stretch.end === bounds.end &&
      splitsClosing(
        source,
        kept,
        bounds.end,
        rules.keptClosingJoin,
        stretch.end,
      )
    )
  }

  /** A gap that `keptGapEnd` keeps: as written, but for `keptGapEdits`. */
  function printKeptGap(start: number, end: number): Doc {
    return printWithEdits(
      source,
      [start, end],
      rules.keptGapEdits?.([start, end]) ?? [],
    )
  }

  /** Whether a statement is a `style`, `classDef`, or `linkStyle` statement. */
  function isStyleOrClassDef(statement: Statement): boolean {
    const { type = "" } =
      rules.onlyStatementOf?.(statement)?.statement ?? statement
    return type.endsWith("StyleStatement") || type.endsWith("ClassDefStatement")
  }

  /**
   * `written` without the spaces, tabs, and form feeds after its last `;`,
   * where the line rule of mermaid.js ignores that `;`, unless the `;` at
   * that place decides where the line that ends at `end` ends, as after a
   * directive that is not closed (docs/compatibility.md, Whitespace at the
   * end of a style). The first `neededLength` characters stay: a name keeps
   * the whitespace after the `;` that it needs (docs/agentflow.md, Names and
   * headings).
   */
  function trimAfterSemicolon(
    written: string,
    end: number,
    neededLength: number,
  ): string {
    let length = written.length
    while (length > 0 && " \t\f".includes(written[length - 1])) length--
    let sourceEnd = end
    while (" \t\f".includes(source.text[sourceEnd - 1])) sourceEnd--
    return written[length - 1] !== ";" ||
      !source.ignoredSemicolons.has(sourceEnd - 1) ||
      findLinesWithEndDecidedBySemicolon(source).has(lineStartOf(source, end))
      ? written
      : written.slice(0, Math.max(length, neededLength))
  }

  /**
   * Where the gap `[from, to)` after the last statement of a printed line ends
   * without the `;` that end a plain part of a written line (see
   * `isPlainPartOfLine`): nothing follows them, so a second formatting would
   * drop them, also where a directive before them keeps the other `;` of the
   * gap. A `;` that the line rule ignores is not one of them.
   */
  function findTailEnd(from: number, to: number): number {
    let end = to
    for (let at = to; at > from; at--) {
      if (isWhitespaceWithinLine(source.text[at - 1])) continue
      if (
        findTokenStartingAt(source, at - 1)?.value !== ";" ||
        source.ignoredSemicolons.has(at - 1) ||
        !isPlainPartOfLine(source, at - 1, kept.splitClosings)
      )
        break
      end = at - 1
    }
    return end
  }

  /**
   * The start of the first directive in `[from, to)` that takes a space before
   * it at the end of a line split after `last`: only `;`, spaces, and tabs
   * stand before it in the range, and only directives follow it, with any
   * whitespace of the line, which the printed line drops at its end.
   */
  function findSplitLineEndDirective(
    from: number,
    to: number,
    last: Statement,
  ): number | undefined {
    let position = skipSpacesAndTabs(source, from)
    while (position < to && source.text[position] === ";")
      position = skipSpacesAndTabs(source, position + 1)
    const directive = findClosedDirectiveRangeStartingAt(source, position)
    let rest = directive?.[1] ?? position
    // With no `;` before or after the directives, they are items at the end of
    // the line, which print the space themselves.
    let besideSemicolon = source.text[position - 1] === ";"
    for (;;) {
      rest = skipBlanks(
        source,
        rest,
        source.text.length,
        isWhitespaceWithinLine,
      )
      // A `;` that the line does not keep, or that the line rule ignores after the
      // directives, is dropped, and ends nothing.
      if (
        source.text[rest] === ";" &&
        (source.ignoredSemicolons.has(rest) ||
          !keepsLineSemicolons(source, rest, kept.splitClosings))
      ) {
        rest++
        besideSemicolon = true
        continue
      }
      const following = findClosedDirectiveRangeStartingAt(source, rest)
      if (rest >= to || following === undefined) break
      rest = following[1]
    }
    if (
      rules.lineEndStatementOf === undefined ||
      directive === undefined ||
      rest < to ||
      !(besideSemicolon || source.text[rest] === ";") ||
      source.ignoredSemicolons.has(position - 1) ||
      !takesSpaceAtLineEnd(source, { range: directive }, lineEndedAfter(last))
    )
      return undefined
    return position
  }

  /**
   * The statements of a stretch before which the whitespace with a U+2028 or
   * U+2029 stays as written, since a space there would change the reading:
   * those that a `direction` follows with no other separator between, which a
   * direction line would read from the statement before; those where a `~` word
   * of an ER diagram would run on; and those on a line where a space can change
   * which `;` the line rule ignores.
   * Nothing is printed at the start of a line, so no separator stays there.
   * The other gaps are printed as any gap is (`printInlineGap`).
   */
  function findSeparatedStatements(
    stretch: Stretch,
    covered: readonly Statement[],
    followsOpening: boolean,
  ): ReadonlySet<Statement> {
    const separated = new Set<Statement>()
    for (const [index, statement] of covered.entries()) {
      if (index === 0 && !followsOpening) continue
      const from =
        index === 0 ? stretch.start : rules.printedEnd(covered[index - 1])
      const to = printedStartOf(statement)
      if (!keepsTrailingLineSeparators(source, from, to)) continue
      if (
        separatorEndsTildeWord(source, from, to) ||
        (rules.keepsNoSeparatorForDirection !== true &&
          directionStretchesOf(source, to).some(
            ([start, end]) => start <= to && to <= end,
          ) &&
          !(
            !followsOpening &&
            rules.spacesBeforeDirectionLine?.(
              covered.slice(0, index),
              statement,
            )
          )) ||
        spacesCanChangeLineRule(source, to)
      )
        separated.add(statement)
    }
    return separated
  }

  /**
   * The gaps of a kept line from `from` to `to` that are the indentation of a
   * statement: from the end of a comment to the statement that starts the line
   * after it (see `findCommentBeforeStatement`), where the line of the comment
   * starts in the kept line. `extraIndentation` is what the statement takes
   * beyond the indentation of the block (`BlockRules.extraIndentationOf`).
   */
  function findIndentationsAfterComments(
    covered: readonly Statement[],
    from: number,
    to: number,
  ): { readonly gap: Range; readonly extraIndentation: string }[] {
    const found: { readonly gap: Range; readonly extraIndentation: string }[] =
      []
    for (const statement of covered) {
      const extraIndentation = rules.extraIndentationOf?.(statement) ?? ""
      for (const start of rules.statementStartsOf?.(statement) ?? [
        printedStartOf(statement),
      ]) {
        const comment = findCommentBeforeStatement(source, start)
        if (comment !== undefined && from <= comment.range[0] && start <= to)
          found.push({ gap: [comment.range[1], start], extraIndentation })
      }
    }
    return found
  }

  /**
   * Prints a stretch: as written, with the spellings that are printed in one
   * form (see `writtenWithRespellings`), when one of its lines is verbatim or
   * it holds a statement that holds statements, and otherwise its statements
   * as formatted, with what lies between them (see `printInlineGap`). After
   * its last statement, the whitespace that the planned indentation of the
   * next statement supplies (`relocatedWhitespace`) is not printed in either
   * case. `followsOpening` says that the stretch is printed after the opening
   * of the block, on its line.
   */
  function printStretch(stretch: Stretch, followsOpening = false): Line {
    const covered = statements.slice(stretch.first, stretch.after)
    if (printsAsWritten(source, kept, rules, bounds.start, stretch, covered)) {
      if (stretch.start === bounds.start)
        openingStretchAsWrittenEnd = stretch.end
      // What stands after the last statement is a gap: the whitespace that
      // the planned indentation of the next statement supplies is not printed.
      const last = covered.at(-1)
      const tailStart =
        last === undefined ? stretch.end : rules.printedEnd(last)
      let written = ""
      let position = stretch.start
      const indentations = findIndentationsAfterComments(
        covered,
        stretch.start,
        tailStart,
      )
      // The gaps that are printed as the block's indentation, and where each is
      // printed in `written`.
      const indented: { readonly at: number; readonly gap: Range }[] = []

      /** Adds the text up to `to`, without the indentations on the way. */
      function writeUpTo(to: number): void {
        while (indentations.length > 0 && indentations[0].gap[1] <= to) {
          const { gap, extraIndentation } = indentations.shift()!
          written += writtenWithRespellings(source, position, gap[0])
          indented.push({ at: written.length, gap })
          written += extraIndentation
          position = gap[1]
        }
        written += writtenWithRespellings(source, position, to)
        position = to
      }

      for (const statement of covered) {
        for (const replacement of [
          ...(rules.writtenReplacements?.(statement, stretch.start) ?? []),
          ...findDroppedDescriptionLineEnd(source, statement),
        ]) {
          const [start, end] = replacement.range
          if (
            start < printedStartOf(statement) ||
            end > statement.range[1] ||
            start > end ||
            start < stretch.start ||
            end > tailStart
          ) {
            throw new Error(
              "prettier-plugin-mmd: a replacement in a kept stretch lies outside its statement",
            )
          }
          if (start < position) {
            throw new Error(
              "prettier-plugin-mmd: replacements in a kept stretch overlap or are out of order",
            )
          }
          writeUpTo(start)
          written += replacement.text
          position = end
        }
      }
      let tail = ""
      let from = tailStart
      // Where a comment line continues the statement, its line ends as any
      // line does: the `;` that the printer drops at the end of a line go.
      // Otherwise only a `;` right before a U+2028 or U+2029 is left out.
      const continued = holdsJoiningRegion(source, stretch.start, tailStart)
      const dropped = continued
        ? findDroppedInTail(source, tailStart, stretch.end)
        : findDroppedBeforeSeparator(source, tailStart, stretch.end)
      for (const semicolon of dropped) {
        tail += withoutRelocatedWhitespace(
          source,
          from,
          semicolon,
          rules.relocatedWhitespace ?? [],
        )
        from = semicolon + 1
        // The `;` takes the blanks before it where others follow it.
        if (continued && isSpaceOrTab(source.text[from]))
          tail = trimBlanksEnd(tail)
      }
      tail += withoutRelocatedWhitespace(
        source,
        from,
        stretch.end,
        rules.relocatedWhitespace ?? [],
      )
      writeUpTo(tailStart)
      written += tail
      // A dropped `;` at the end of the line leaves no blanks before it.
      if (continued && dropped.length > 0) written = trimBlanksEnd(written)
      // A class diagram keeps the whitespace in the value of its style.
      if (
        !source.root.diagramType.startsWith("class") &&
        (covered.some(isStyleOrClassDef) ||
          rules.trimsAfterSemicolon?.(last, stretch.start === bounds.start) ===
            true)
      ) {
        const neededEnd =
          last === undefined ? undefined : rules.neededEndAfterSemicolon?.(last)
        written = trimAfterSemicolon(
          written,
          stretch.end,
          neededEnd === undefined
            ? 0
            : written.length - tail.length - (tailStart - neededEnd),
        )
      }
      if (written.trimEnd() !== written) spacedWrittenEnd = stretch.end
      return {
        // What the block indents is printed apart, each piece as its source is.
        doc: join(
          hardline,
          [{ at: 0, gap: [stretch.start, stretch.start] }, ...indented].map(
            ({ at, gap: [, start] }, index) => {
              const following = indented.at(index)
              return printWrittenLines(
                source,
                start,
                following?.gap[0] ?? stretch.end,
                written.slice(at, following?.at),
                index === 0 && followsOpening,
              )
            },
          ),
        ),
        blankBefore: false,
        endsWithWhitespace: endsWithSpaceOrTab(written),
        endsAtTitleWord:
          endsAtTitleWordAt(tailStart, true) &&
          printsNothingRead(tail, tailStart, stretch.end),
      }
    }
    const parts: Doc[] = []
    const separated = findSeparatedStatements(stretch, covered, followsOpening)
    let position = stretch.start
    // The block prints its own opening line. A description can also need
    // the statements and gaps before the opening to stay as written
    // (docs/compatibility.md, A description block on one line).
    const last = covered.at(-1)
    const isWrittenBeforeBlock =
      covered.length > 1 &&
      last !== undefined &&
      rules.holdsStatements(last) &&
      (source.verbatimDescriptionLines?.has(lineStartOf(source, position)) ||
        rules.writtenBeforeBlock?.(position, printedStartOf(last)) === true)
    if (isWrittenBeforeBlock) {
      parts.push(
        printAsWritten(source, position, printedStartOf(last)),
        docs[stretch.after - 1],
      )
      position = rules.printedEnd(last)
    }
    const descriptionLine =
      last === undefined || isWrittenBeforeBlock
        ? undefined
        : accessibilityLineOf(last, {
            start: Math.max(stretch.start, lineStartOf(source, last.range[0])),
            keepsFollowing: staysAfterStretch(stretch, last),
          })
    // An ignored final `;` stands against the text or its last directive.
    const beforeSemicolon =
      rules.editsBefore === undefined || last === undefined
        ? undefined
        : printDescriptionBeforeSemicolon(
            source,
            covered.at(-2),
            last,
            rules.editsBefore,
            lineRuleRangeOf(stretch, last),
          )
    const leftSemicolon =
      rules.editsBefore !== undefined &&
      last !== undefined &&
      movesClosingOff(stretch)
        ? findSemicolonBeforeMovedClosing(source, last, stretch.end)
        : undefined
    for (const [index, statement] of isWrittenBeforeBlock
      ? []
      : covered.entries()) {
      const textGap =
        rules.textGapBefore?.(statement) === true
          ? printTextGap(source, position, printedStartOf(statement))
          : null
      parts.push(
        rules.writtenGapBefore?.(statement) === true
          ? printAsWritten(source, position, printedStartOf(statement))
          : (textGap ??
              (separated.has(statement)
                ? printAsWritten(source, position, printedStartOf(statement))
                : printInlineGap(
                    source,
                    position,
                    printedStartOf(statement),
                    {
                      atLineStart:
                        position === stretch.start && !followsOpening,
                      atLineEnd:
                        beforeSemicolon !== undefined && statement === last,
                      splitClosings: kept.splitClosings,
                    },
                    keptInlineGapEnd,
                    rules.inlineGapBefore?.(statement),
                    rules.omittedRanges,
                  ))),
        (index === covered.length - 1
          ? descriptionLine
          : index === covered.length - 2
            ? beforeSemicolon?.colonForm
            : undefined) ?? docs[stretch.first + index],
      )
      position = rules.printedEnd(statement)
    }
    // A line separator is no whitespace to every rule of mermaid.js: the
    // whitespace after the last statement stays as written where it holds
    // one (docs/state.md, Line separators).
    const written = source.text.slice(position, stretch.end)
    // The whitespace before a comment at the end of a line of text that a
    // version of mermaid.js draws as it is, as in the line of a header, is
    // part of that text (`printTextGap`).
    const textTrailing =
      last !== undefined &&
      rules.textGapBefore?.(last) === true &&
      written.trim() !== ""
        ? printTextGap(source, position, stretch.end)
        : null
    // Where the closing of the block is split off the line, or the stretch holds
    // only the `;` that was split off with it, the printed line is no kept line:
    // a directive that ends it stands one space after what precedes it, as
    // after a gap (`spaced`), so that a second format does not add the space.
    const splitStart = startOfSplitClosing(position, last)
    const spacedDirective =
      last === undefined ||
      (splitStart === undefined &&
        !covered.every((item) => item.type === "FlowchartEmptyStatement"))
        ? undefined
        : findSplitLineEndDirective(position, stretch.end, last)
    // A directive after the stretch is among the items that follow on the
    // line, which print the space.
    const spacesTrailing =
      spacedDirective !== undefined && spacedDirective >= stretch.end

    const tailEnd = findTailEnd(position, stretch.end)

    /** The gap after the closing, from `from` to `to` on a printed line. */
    function printTail(from: number, to: number, atLineEnd: boolean): Doc {
      return printInlineGap(
        source,
        from,
        to,
        {
          atLineStart: false,
          atLineEnd,
          splitClosings: kept.splitClosings,
          // A block printed as `accDescr: text` already ends in a text line
          // for its ignored `;` (docs/compatibility.md, Lines that hold a
          // `;`).
          followsTextLine:
            descriptionLine !== undefined ||
            (last !== undefined &&
              isTextLine(rules.onlyStatementOf?.(last)?.statement ?? last)),
        },
        keptInlineGapEnd,
        undefined,
        leftSemicolon === undefined
          ? rules.omittedRanges
          : [...(rules.omittedRanges ?? []), leftSemicolon],
        rules.relocatedWhitespace,
      )
    }

    // A `;` that only the closing of the block follows ends its printed line
    // where the closing is split off.
    const semicolon = skipInlineWhitespace(source, position)
    const endsSplitLine =
      // Only the kept lines of a flowchart or an agentflow diagram.
      kept.splitClosings !== undefined &&
      !bounds.isTopLevel &&
      stretch.end === bounds.end &&
      source.text[semicolon] === ";" &&
      skipInlineWhitespace(source, semicolon + 1) === stretch.end &&
      splitsClosing(
        source,
        kept,
        bounds.end,
        rules.keptClosingJoin,
        stretch.end,
      )
    // It stands with no space before it, as at the end of a written line, where
    // the line rule ignores it after the printed text and mermaid.js needs no
    // space before it.
    const isUnspaced =
      endsSplitLine &&
      last !== undefined &&
      rules.needsSpaceBeforeSemicolon?.(last) !== true &&
      isIgnoredAfterPrintedText(
        // The opening of the block is on the line that the rule reads, and it
        // reads that line without its directives.
        (followsOpening
          ? textWithoutDirectives(
              source.text.slice(
                lineStartOf(source, stretch.start),
                stretch.start,
              ),
              lineStartOf(source, stretch.start),
              stretch.start,
            )
          : "") + textWithoutDirectives(parts, stretch.start, position),
      )
    if (isUnspaced) position = semicolon
    const trailing =
      textTrailing ??
      (keepsWrittenTail(position, stretch.end)
        ? printAsWritten(source, position, stretch.end)
        : spacedDirective === undefined || spacesTrailing
          ? printTail(position, tailEnd, true)
          : [
              printTail(position, spacedDirective, false),
              " ",
              printTail(spacedDirective, tailEnd, true),
            ])
    // A comment that stays as written with the rest of the line still has one
    // space before it.
    const commentSpace =
      rules.spacesCommentsBeforeSeparators === true &&
      keptInlineGapEnd(position, stretch.end) > position &&
      findTouchingCommentSpaces(source, position).length > 0
        ? " "
        : ""
    // The spaces and tabs after the printed end of the last statement are not
    // printed, so the statement ends the line, with the whitespace that it
    // takes (the one after the `:` of a task, say).
    const endsTheLine =
      position === stretch.end || [...written].every(isSpaceOrTab)
    return {
      doc: [...parts, commentSpace, trailing],
      spacesTrailing,
      blankBefore: false,
      endsAtTitleWord:
        endsAtTitleWordAt(position) &&
        printsNothingRead([commentSpace, trailing], position, stretch.end),
      endsWithWhitespace:
        (endsTheLine &&
          last !== undefined &&
          (rules.endsWithPrintedSpace?.(last) === true ||
            endsWithSpaceOrTab(source.text.slice(last.range[0], position)))) ||
        endsAfterSemicolonSpace(stretch.end) ||
        (rules.keepsTrailingWhitespaceInKeptTrivia === true &&
          source.trivia.some(
            (item) =>
              item.range[1] === stretch.end && keepsEndWhitespace(source, item),
          )),
    }
  }

  /**
   * Whether the text up to `end` ends with a comment whose whitespace stays
   * (`keepsSpaceAfterSemicolons`).
   */
  function endsAfterSemicolonSpace(end: number): boolean {
    const { comments } = source.root
    const comment =
      comments[findFirstIndex(comments, ({ range }) => range[1] >= end)]
    return (
      comment?.range[1] === end && keepsSpaceAfterSemicolons(source, comment)
    )
  }

  /**
   * Whether the whitespace after the last statement of a kept line stays as
   * written for the U+2028 or U+2029 that it holds.
   */
  function keepsWrittenTail(from: number, to: number): boolean {
    return (
      rules.dropsTrailingLineSeparators !== true &&
      keepsTrailingLineSeparators(source, from, to)
    )
  }

  /**
   * What stands before the closing of the block on its line, or null (see
   * `PrintedBlock.closingJoin`): the closing stays on the line of the last
   * line of the block when that line is kept, as written, or together with a
   * statement that follows the closing on it.
   */
  function findClosingJoin(
    printedEnd: number,
    hasLines: boolean,
  ): string | null {
    const last = statements.at(-1)
    const gapStart = last === undefined ? bounds.start : rules.printedEnd(last)
    if (
      bounds.isTopLevel ||
      !hasLines ||
      splitsClosing(
        source,
        kept,
        bounds.end,
        rules.keptClosingJoin,
        printedEnd,
      ) ||
      rules.splitsClosingAfter?.(gapStart, bounds.end) === true
    )
      return null
    // The gap before the closing, where it is printed as written, holds the
    // whitespace that stands there, as the last line does where it ends with a
    // U+2028 or U+2029 as written.
    const keepsGap =
      printedEnd >= bounds.end &&
      gapStart < bounds.end &&
      (keptInlineGapEnd(gapStart, bounds.end) >= bounds.end ||
        keepsWrittenTail(gapStart, bounds.end))
    // A directive that is not closed holds the whitespace that it takes.
    const directive = findDirectiveEndingAt(source, bounds.end)
    const directiveHoldsSpace =
      directive !== undefined &&
      isWhitespace(source.text.charAt(bounds.end - 1))
    return keepsGap ||
      spacedWrittenEnd === bounds.end ||
      directiveHoldsSpace ||
      kept.protectedGaps?.has(bounds.end) === true ||
      kept.verbatim.has(lineStartOf(source, bounds.end))
      ? ""
      : (rules.keptClosingJoin ?? " ")
  }

  if (
    rules.keepsOpeningLine !== false &&
    isKept(bounds.start - 1) &&
    !isPlainPartOfLine(source, bounds.start - 1, kept.splitClosings)
  ) {
    const stretch = findStretch(bounds.start, 0, 0, bounds.start)
    if (stretch.end > bounds.start) {
      pushLine(printStretch(stretch, true))
      stretchEndsWithComment = endsWithComment(stretch.end)
      continuesOpeningLine = true
      next = nextAfter(stretch)
      offset = stretch.end
    }
  }
  while (next < statements.length) {
    const index = next
    const statement = statements[index]
    const end = rules.printedEnd(statement)
    const startsStretch = startsStretchAt(statement)
    const keepsGap = rules.writtenGapBefore?.(statement) === true
    if (keepsGap || rules.joinsPreviousLine?.(statement) === true) {
      // The gap is part of the unit's lexical boundary, including whitespace
      // across removed trivia. Preserve it before ordinary line selection
      // (docs/eventmodeling.md, Common boundaries).
      const previous = lines.pop()
      // A statement that starts a stretch where it stands on its own is part
      // of the stretch of its line also after a gap: the stretch is printed
      // after the gap, so that the rest of the line stays on the line.
      const stretch = startsStretch
        ? findStretch(printedStartOf(statement), index, index + 1, end)
        : undefined
      const printed =
        stretch === undefined
          ? undefined
          : printStretch(
              stretch,
              stretch.start === bounds.start &&
                rules.keepsOpeningLine !== false,
            )
      pushLine({
        ...(previous ?? { blankBefore: false }),
        doc: [
          previous?.doc ?? "",
          keepsGap
            ? printAsWritten(source, offset, printedStartOf(statement))
            : printInlineGap(
                source,
                offset,
                printedStartOf(statement),
                { atLineStart: false, atLineEnd: false },
                keptInlineGapEnd,
                rules.inlineGapBefore?.(statement),
                rules.omittedRanges,
              ),
          printed?.doc ?? docs[index],
        ],
        endsWithWhitespace:
          printed?.endsWithWhitespace ??
          endsWithSpaceOrTab(source.text.slice(printedStartOf(statement), end)),
      })
      if (previous === undefined) continuesOpeningLine = true
      if (stretch === undefined) {
        next++
        offset = end
      } else {
        stretchEndsWithComment = endsWithComment(stretch.end)
        next = nextAfter(stretch)
        offset = stretch.end
      }
      continue
    }
    if (isDropped(statement)) {
      next++
      continue
    }
    extra = rules.extraIndentationOf?.(statement) ?? ""
    // A kept line starts where its content starts, so that a `;` or a
    // directive before its first statement stays on it, unless the line of
    // the diagram starts later on the line of the source, or nothing keeps
    // what stands there (`KeptLines.releases`).
    const contentStart = findContentStart(source, printedStartOf(statement))
    const contentEnd = rules.diagramLineEnd?.(contentStart)
    const contentFrom = Math.max(offset, contentStart)
    const start =
      (contentEnd === undefined || printedStartOf(statement) <= contentEnd) &&
      startsStretch &&
      isKept(printedStartOf(statement)) &&
      kept.releases?.(contentFrom) !== true &&
      (rules.diagramLineEnd === undefined || contentStart >= offset)
        ? // Where the first statement leaves the line of the header, the
          // whitespace after the header, a U+2028 and a no-break space too, is
          // no part of its line.
          lines.length === 0 && rules.keepsOpeningLine === false
          ? skipBlanks(
              source,
              contentFrom,
              printedStartOf(statement),
              isWhitespace,
            )
          : contentFrom
        : printedStartOf(statement)
    const keptEnd = rules.keptGapEnd?.(offset, start, true)
    const triviaBreak = triviaBreakBefore(start)
    const writtenBreak =
      keptEnd === undefined
        ? triviaBreak === undefined
          ? {}
          : { writtenBreakBefore: triviaBreak }
        : { writtenBreakBefore: printKeptGap(offset, keptEnd) }
    const readBefore = directivesAsLineAfterRejecting(
      readGap(source, keptEnd === undefined ? offset : start, start, false, {
        indentationAfterTitle,
        keepsInlineDirectivesWithPrevious:
          rules.keepsInlineDirectivesWithPrevious,
        dropsSeparatorsBeforeComments: rules.dropsSeparatorsBeforeComments,
        spacesLeadingComment: rules.spacesLeadingComment,
        relocatedWhitespace: rules.relocatedWhitespace,
        omitted: rules.omittedRanges,
      }),
      index,
    )
    // The directives stay with a stretch that keeps its line, but not where the
    // stretch leaves the line of the header.
    const leavesHeaderLine =
      lines.length === 0 && rules.keepsOpeningLine === false
    const gap =
      startsStretch && !leavesHeaderLine
        ? readBefore
        : withDirectivesBetweenStatementsAsLine(readBefore)
    const atFirstColumn = startsAtFirstColumnRightAfter(
      gap,
      index,
      start,
      startsStretch,
    )
    addItemLines(gap, index, atFirstColumn)
    if (!startsStretch) {
      const writtenIndentation = atFirstColumn
        ? ""
        : rules.writtenIndentationOf?.(statement)
      const blankBefore =
        rules.blankBeforeStatement?.(statement, gap) ??
        (hasBodyLines() && gap.blankAfter)
      pushLine({
        doc: withLineStart(
          gap.leading,
          accessibilityLineOf(statement) ?? docs[index],
        ),
        ...writtenBreak,
        ...(writtenIndentation === undefined ? {} : { writtenIndentation }),
        statement,
        endsAtTitleWord: endsAtTitleWordAt(end),
        blankBefore,
        endsWithWhitespace:
          rules.endsWithPrintedSpace?.(statement) === true ||
          endsWithSpaceOrTab(source.text.slice(printedStartOf(statement), end)),
      })
      next++
      offset = end
      continue
    }
    const stretch = findStretch(start, index, index + 1, end)
    const line = printStretch(stretch)
    const lineStart = lineStartOf(source, start)
    // A kept line takes its indentation when it starts the stretch, including
    // a new diagram line after a comment-ending separator on the same LF line
    // (docs/kanban.md, Indentation; docs/mindmap.md and docs/ishikawa.md, Line
    // separators). The stretch before it ends at that separator, or before it
    // where nothing keeps the part of the line that it is on.
    const keepsIndentation =
      kept.ownIndentation.has(lineStart) &&
      (offset <= lineStart ||
        rules.diagramLineEnd?.(offset) === offset ||
        kept.releases?.(offset) === true) &&
      gap.leading === null
    pushLine({
      ...line,
      ...writtenBreak,
      statement,
      stopsTitle: startsWithKeptSemicolon(start),
      doc: withLineStart(gap.leading, line.doc),
      blankBefore:
        rules.blankBeforeStatement?.(statement, gap) ??
        (hasBodyLines() && gap.blankAfter),
      ...(atFirstColumn
        ? { writtenIndentation: "" }
        : keepsIndentation
          ? {
              writtenIndentation:
                rules.keptIndentationOf?.(statement) ??
                source.text.slice(lineStart, start),
            }
          : {}),
    })
    stretchEndsWithComment = endsWithComment(stretch.end)
    next = nextAfter(stretch)
    offset = stretch.end
  }
  // The top-level block is the body of the diagram, which ends at the end of
  // the text.
  const lastStatement = statements.at(-1)
  extra =
    lastStatement === undefined
      ? ""
      : (rules.extraIndentationOf?.(lastStatement) ?? "")
  const keptEnd = rules.keptGapEnd?.(offset, bounds.end, !bounds.isTopLevel)
  const keepsEnd = keptEnd !== undefined
  const gap = directivesAsLineAfterRejecting(
    readGap(source, keepsEnd ? bounds.end : offset, bounds.end, false, {
      endsText: bounds.isTopLevel,
      indentationAfterTitle,
      dropsSeparatorsBeforeComments: rules.dropsSeparatorsBeforeComments,
      relocatedWhitespace: rules.relocatedWhitespace,
      omitted: rules.omittedRanges,
    }),
    statements.length,
  )
  const openBlockFrom =
    lastStatement !== undefined && isOpenDescriptionBlock(lastStatement)
      ? lines.length
      : undefined
  const triviaEnd = triviaBreakBefore(bounds.end, bounds.isTopLevel)
  const endDirectives =
    gap.leading !== null && gap.leading.printsOnlyAbsentItems
      ? findTriviaBetween(source, ...gap.leading.range).filter(
          (item) => item.type === "Directive",
        )
      : []
  const endLeadingDirectivesOnly = endDirectives.length > 0

  /**
   * Whether directives before the closing move from its line to one of their
   * own (see `printClosedBlock`). A closing that stays on the last line, or
   * that follows a text kept as written, keeps the items before it, and the
   * top-level block has no closing.
   */
  function movesEndLeading(closingJoin: string | null): boolean {
    return (
      endLeadingDirectivesOnly &&
      !bounds.isTopLevel &&
      !keepsEnd &&
      triviaEnd === undefined &&
      closingJoin === null
    )
  }

  // Where the last directive is not closed, it takes the line feed after it, so
  // the line leaves no empty line behind.
  const readsWhitespaceAtEnd = addItemLines(
    gap,
    statements.length,
    false,
    movesEndLeading(findClosingJoin(offset, lines.length > 0)) &&
      endDirectives.at(-1)?.closed !== false,
  )
  const closingJoin = findClosingJoin(offset, lines.length > 0)
  const endLeadingIndentation =
    rules.oneCharacterIndentation !== undefined &&
    gap.leadingPercentBraceGaps !== null
      ? percentBraceIndentation(
          gap.leadingPercentBraceGaps,
          rules.oneCharacterIndentation,
        )
      : rules.indentsOnlyCommentLines === true &&
          gap.leading !== null &&
          !gap.leadingStartsWithCommentLine &&
          !(
            rules.indentsDirectiveLinesBeforeComments === true &&
            gap.leadingPrintsCommentLine
          )
        ? ""
        : keptIndentation(
            (gap.leadingDirectivesOnly &&
              ((rules.keepsDirectiveLinesUnindented && endsAfterBareMarker) ||
                (!breaksAfterTitle && readsWhitespaceAtEnd))) ||
              (startsLineRightAfterRejecting(gap, statements.length) &&
                gap.leading?.spaceWithin !== true &&
                (gap.leadingDirectivesOnly ||
                  (movesEndLeading(closingJoin) &&
                    leavesDirectivesAsLine(gap)))),
            endsAfterTakingComment && gap.leadingDirectivesOnly,
            gap.leadingIndentation,
          )

  // No empty line stands right after what continues the opening line.
  let endBlank = gap.blankAfter && (!continuesOpeningLine || hasBodyLines())
  const endLine: Line | null =
    gap.leading === null
      ? null
      : {
          doc: gap.leading.standingApart().doc,
          // Directives that move to a line of their own keep the empty line
          // before them (see `linesWithEndLeading`).
          blankBefore: endLeadingDirectivesOnly && lines.length > 0 && endBlank,
          endsWithWhitespace: gap.leading.endsWithWhitespace,
          writtenIndentation: endLeadingIndentation,
          ...itemLineFacts(
            gap.leading,
            gap.leadingPrintsCommentLine,
            endLeadingDirectivesOnly,
          ),
          ...(breaksAfterTitle &&
          gap.leadingDirectivesOnly &&
          readsWhitespaceAtEnd
            ? { firstColumnAfterTitle: true }
            : {}),
        }
  const following = endLine === null ? lines : [...lines, endLine]
  const { breaks, atFirstColumn: movedToFirstColumn } =
    findBreaksAfterTitle(following)
  for (const index of movedToFirstColumn) {
    if (index < lines.length)
      lines[index] = { ...lines[index], writtenIndentation: "" }
  }
  for (const index of breaks) {
    if (index < lines.length) {
      lines[index] = { ...lines[index], blankBefore: true }
      // A closing that stays on the last line has no line break before it.
    } else if (closingJoin === null) {
      // Directives before the closing move to a line of their own, as they do
      // at the end of the diagram (see `printClosedBlock`).
      if (
        index < following.length &&
        (bounds.isTopLevel || endLeadingDirectivesOnly)
      )
        endBlank = true
      else if (!bounds.isTopLevel) keepsBlankBeforeClosing = true
    }
  }
  return {
    headerTrailing,
    ...(keepsEnd
      ? {
          writtenEnd: [
            printKeptGap(offset, keptEnd),
            !bounds.isTopLevel ||
            (keptEnd === bounds.end && source.text.endsWith("\n")) ||
            findOpenString(source) !== null
              ? ""
              : builders.literalline,
          ],
        }
      : triviaEnd === undefined
        ? {}
        : {
            writtenEnd: [
              triviaEnd,
              !bounds.isTopLevel ||
              source.text.endsWith("\n") ||
              findOpenString(source) !== null
                ? ""
                : builders.literalline,
            ],
          }),
    continuesOpeningLine,
    openingStretchAsWrittenEnd,
    lines,
    endLeading: gap.leading,
    movesEndLeading: movesEndLeading(closingJoin),
    endLeadingIndentation: movedToFirstColumn.has(lines.length)
      ? ""
      : endLeadingIndentation,
    endBlank,
    keepsBlankBeforeClosing,
    closingJoin,
    endExtraIndentation: extra,
    ...(openBlockFrom === undefined ? {} : { openBlockFrom }),
  }
}

/**
 * The whitespace at the end of the last line of text of a description block
 * that a comment line joins lines of, where only whitespace follows up to a `}`
 * on a line of its own. Such a block is printed as written, and this is left
 * out as at the end of the last line of every other block, apart from the
 * U+2028 and U+2029 in it (docs/compatibility.md, Whitespace at the end of a
 * line of a description block). A flowchart keeps the whole block, and so does
 * a timeline with a direction for a block that starts on the header line or on
 * the line where such a block ends.
 */
export function findDroppedDescriptionLineEnd(
  source: Source,
  statement: Positioned,
): readonly { readonly range: Range; readonly text: string }[] {
  if (
    !("type" in statement) ||
    typeof statement.type !== "string" ||
    !statement.type.endsWith("AccDescrBlockStatement") ||
    source.root.body.type === "FlowchartDiagram" ||
    !holdsJoiningRegion(source, ...statement.range) ||
    findTimelineHeaderLineStatements(source).some(
      ({ range }) => range[0] === statement.range[0],
    )
  )
    return []
  const block = statement as DescriptionBlockStatement
  const closing = findAccDescrBlockClosing(source, {
    range: block.range,
    value: block.value,
    closed: block.closed ?? true,
  })
  if (closing === null) return []
  let textEnd = closing
  while (textEnd > block.range[0] && isWhitespace(source.text[textEnd - 1]))
    textEnd--
  let lineEnd = textEnd
  while (lineEnd < closing && source.text[lineEnd] !== "\n") lineEnd++
  if (lineEnd === closing) return []
  let start = lineEnd
  while (start > textEnd && isWhitespace(source.text[start - 1])) start--
  const written = source.text.slice(start, lineEnd)
  const separators = [...written].filter(isLineSeparator).join("")
  return written === separators
    ? []
    : [{ range: [start, lineEnd], text: separators }]
}

/** Whether a statement is a description block that no `}` closes. */
function isOpenDescriptionBlock(statement: Positioned): boolean {
  return (
    "type" in statement &&
    typeof statement.type === "string" &&
    statement.type.endsWith("AccDescrBlockStatement") &&
    "closed" in statement &&
    statement.closed === false
  )
}

/**
 * The line that opens a block: what is printed for it, with the items
 * after it on its line. `endsWithWhitespace` says whether the printed text
 * ends with whitespace to keep when no item follows it.
 */
export function openingLine(
  doc: Doc,
  block: PrintedBlock,
  endsWithWhitespace: boolean,
): Line {
  return {
    doc: withTrailing(doc, block.headerTrailing),
    blankBefore: false,
    endsWithWhitespace:
      block.headerTrailing?.endsWithWhitespace ?? endsWithWhitespace,
  }
}

/**
 * Prints a diagram from its header line: its statements one level deeper,
 * or at the level of the header with `bodyDepth` 0 (eventmodeling and sankey).
 * The statements run to the end of the text, so comments and directives after
 * the last one stand at its level, and what stands on the last line is a line
 * of its own.
 */
export function printDiagramBlock(
  source: Source,
  header: Line,
  block: PrintedBlock,
  options: ParserOptions<MermaidAst>,
  bodyDepth: 0 | 1 = 1,
): Doc {
  const indentation = indentationOf(options, bodyDepth)
  const lines = linesWithEndLeading(block)
  const { openBlockFrom } = block
  const placed =
    openBlockFrom === undefined
      ? lines
      : lines.map((line, index) =>
          index < openBlockFrom || line.writtenIndentation !== undefined
            ? line
            : { ...line, extraIndentation: indentationOf(options, 1) },
        )
  const last = placed.at(-1) ?? header
  const endOfText =
    block.writtenEnd ??
    (findOpenString(source) !== null ? "" : breakAfter(last, ""))
  if (placed.length === 0) return [header.doc, endOfText]
  const headerBreak = block.continuesOpeningLine
    ? ""
    : lineBreakBetween(header, placed[0], indentation)
  const body = [headerBreak, joinLines(placed, indentation)]
  return [header.doc, bodyDepth === 0 ? body : indent(body), endOfText]
}

/** The lines of a block, with the items before what closes it as a line. */
function linesWithEndLeading(block: PrintedBlock): readonly Line[] {
  if (block.endLeading === null) return block.lines
  const run = beforeLineBreak(block.endLeading.standingApart())
  return [
    ...block.lines,
    {
      doc: run.doc,
      blankBefore: block.lines.length > 0 && block.endBlank,
      endsWithWhitespace: run.endsWithWhitespace,
      ...(block.endLeadingIndentation === undefined
        ? block.endExtraIndentation === ""
          ? {}
          : { extraIndentation: block.endExtraIndentation }
        : { writtenIndentation: block.endLeadingIndentation }),
    },
  ]
}

/**
 * Prints a block that something closes, such as `end`: its opening line,
 * its statements one level deeper than the line, and `closing` on a line of
 * its own at the level of the opening line. Directives that stand before
 * `closing` on its line are a line of the block; other items there stay
 * before it. Empty lines before `closing` are dropped, except the
 * one that `PrintedBlock.keepsBlankBeforeClosing` keeps.
 */
export function printClosedBlock(
  header: Line,
  block: PrintedBlock,
  closing: Doc,
  depth: number,
  options: ParserOptions<MermaidAst>,
): Doc {
  const bodyIndentation = indentationOf(options, depth + 1)
  const { movesEndLeading } = block
  const lines = movesEndLeading ? linesWithEndLeading(block) : block.lines
  const last = lines.at(-1) ?? header
  const [first] = lines
  // An empty line before a line of directives that moves off the closing is
  // the line of its own that the last statement needs, so none is kept before
  // the closing as well.
  const keepsBlank =
    block.keepsBlankBeforeClosing &&
    !(movesEndLeading && block.endLeading !== null && block.endBlank)
  const body =
    first === undefined
      ? ""
      : indent([
          block.continuesOpeningLine
            ? ""
            : lineBreakBetween(header, first, bodyIndentation),
          joinLines(lines, bodyIndentation),
        ])
  return [
    header.doc,
    body,
    block.writtenEnd === undefined
      ? (block.closingJoin ??
        (keepsBlank
          ? lineBreakBetween(
              last,
              { blankBefore: true },
              indentationOf(options, depth),
            )
          : breakAfter(last, indentationOf(options, depth))))
      : [block.writtenEnd, indentationOf(options, depth)],
    movesEndLeading ? closing : withLineStart(block.endLeading, closing),
  ]
}

/** A range-ended child body has no closing line or final line break of its own. */
export function printOpenBlock(
  header: Line,
  block: PrintedBlock,
  depth: number,
  options: ParserOptions<MermaidAst>,
): Doc {
  const first = block.lines.at(0)
  return [
    header.doc,
    first === undefined
      ? ""
      : indent([
          block.continuesOpeningLine
            ? ""
            : lineBreakBetween(
                header,
                first,
                indentationOf(options, depth + 1),
              ),
          joinLines(block.lines, indentationOf(options, depth + 1)),
        ]),
    block.writtenEnd ?? "",
  ]
}

/** Where a gap within a kept line lies on the line. */
interface InlinePlace {
  /** Whether nothing is printed before the gap on its line. */
  readonly atLineStart: boolean
  /** Whether nothing is printed after the gap on its line. */
  readonly atLineEnd: boolean
  /** The `KeptLines.splitClosings` of the lines that are printed. */
  readonly splitClosings?: readonly number[]
  /**
   * Whether the statement before the gap is a `title`, `accTitle:`, or
   * `accDescr:` line, which ends with a text (see `isTextLine`): the gap holds
   * what stands after that text.
   */
  readonly followsTextLine?: boolean
}

/**
 * Prints a gap within a kept line: its `;` and directives. A directive and a
 * `;` that the line rule ignores follow the ordinary rule of the gap (see
 * `printAbsentItems`); the other items have one space on each side where the
 * source has whitespace, and nothing where it has none, but no space at the
 * start or the end of the line. Whitespace in `relocatedWhitespace` is not
 * printed: the planned indentation of the next statement supplies it.
 */
export function printInlineGap(
  source: Source,
  start: number,
  end: number,
  place: InlinePlace,
  keptEnd?: (start: number, end: number) => number,
  ordinaryRule?: GapRule,
  omittedRanges: readonly Range[] = [],
  relocatedWhitespace: readonly Range[] = [],
): Doc {
  const keptTo = keptEnd?.(start, end)
  if (keptTo !== undefined && keptTo > start && end <= keptTo)
    return printAsWritten(source, start, end)
  if (start >= end)
    return (ordinaryRule === "space" || ordinaryRule === "single") &&
      !place.atLineStart &&
      !place.atLineEnd
      ? " "
      : ""
  const run = readInlineRun(
    source,
    start,
    end,
    place,
    ordinaryRule,
    omittedRanges,
    relocatedWhitespace,
  )
  if (run === undefined) return printAsWritten(source, start, end)
  if (run === null) {
    if (ordinaryRule !== undefined && !place.atLineStart && !place.atLineEnd)
      return ordinaryRule === "space" || ordinaryRule === "single" ? " " : ""
    const spaced =
      !place.atLineStart &&
      !place.atLineEnd &&
      [...source.text.slice(start, end)].some(isWhitespace)
    return spaced ? " " : ""
  }
  return [run.spaceBefore ? " " : "", run.doc, run.spaceAfter ? " " : ""]
}

/**
 * The items of a kept gap and the spaces printed outside them. A layout
 * that needs the space before a `;` asks here too (docs/agentflow.md, Names
 * and headings). Null for no items, undefined for a gap kept as written.
 */
export function readInlineRun(
  source: Source,
  start: number,
  end: number,
  place: InlinePlace,
  ordinaryRule?: GapRule,
  omittedRanges: readonly Range[] = [],
  relocatedWhitespace: readonly Range[] = [],
):
  | Pick<ItemRun, "printedParts" | "spaceBefore" | "doc" | "spaceAfter">
  | null
  | undefined {
  const keepsSeparators = keepsLineSemicolons(
    source,
    start,
    place.splitClosings,
  )
  const gap = readGap(source, start, end, keepsSeparators, {
    omitted: omittedRanges,
    relocatedWhitespace,
  })
  // The comment line of a region that joins lines cannot go to a line of its
  // own on a kept line, whose statements stay on it: the gap stays as written
  // (docs/compatibility.md, A comment line after U+2028 or U+2029). `printBlock`
  // keeps the other gaps of a region as written before it gets here (see
  // `findJoiningRegionEndInLine`, which says why the two are not one decision).
  if (gap.breaksLine) return undefined
  const found = gap.leading ?? gap.trailing
  if (found === null) return null
  const run = place.atLineStart ? found.standingApart() : found
  // A directive and a `;` that the line rule ignores are removed from the
  // text: the gap follows its ordinary rule as if they were absent (see
  // `printAbsentItems`).
  const absent = printAbsentItems(source, start, end, run, ordinaryRule, place)
  if (absent !== null)
    return {
      printedParts: run.printedParts,
      spaceBefore: false,
      doc: absent.doc,
      spaceAfter: false,
    }
  // The spaces and tabs between the text of a title or accessibility line and
  // a `;` that the line rule ignores are not printed: the `;` stands against
  // the text, as it does where nothing follows it (docs/compatibility.md,
  // Lines that hold a `;`).
  // The same holds for a `;` that follows a directive that follows the text.
  const standsAgainstText =
    place.followsTextLine === true && run.startsWithIgnoredSemicolon
  return {
    printedParts: run.printedParts,
    spaceBefore: run.spaceBefore && !place.atLineStart && !standsAgainstText,
    doc:
      place.followsTextLine === true
        ? run.docWithSemicolonsAgainstItems
        : run.doc,
    spaceAfter: run.spaceAfter && !place.atLineEnd,
  }
}

/**
 * The `;` between two offsets, after the last statement of a stretch that is
 * printed as written, that the printer drops there too (see
 * `isDroppedSemicolon`).
 */
function findDroppedInTail(
  source: Source,
  start: number,
  end: number,
): number[] {
  const dropped: number[] = []
  for (
    let offset = source.text.indexOf(";", start);
    offset !== -1 && offset < end;
    offset = source.text.indexOf(";", offset + 1)
  ) {
    if (
      !keepsLineSemicolons(source, offset) &&
      isDroppedSemicolon(source, offset)
    )
      dropped.push(offset)
  }
  return dropped
}

/**
 * The text between two offsets as written, without the whitespace in
 * `relocatedWhitespace`: a run that the planned indentation of the next
 * statement supplies, which must not be printed a second time.
 */
function withoutRelocatedWhitespace(
  source: Source,
  start: number,
  end: number,
  relocatedWhitespace: readonly Range[],
): string {
  let text = ""
  for (let offset = start; offset < end;) {
    const { element, end: next } = readGapElement(source, offset)
    if (
      element.kind !== "whitespace" ||
      findCoveringRange(relocatedWhitespace, offset) === undefined
    )
      text += source.text.slice(offset, next)
    offset = next
  }
  return text
}

/**
 * Whether a verbatim line lies in the range. With `exceptClosers`, a line of
 * nothing but a `}` or an `end` does not count: it closes a block of the
 * range, which prints its own closing line as written.
 */
export function holdsVerbatimLine(
  source: Source,
  kept: KeptLines,
  start: number,
  end: number,
  exceptClosers = false,
): boolean {
  let line = lineStartOf(source, start)
  while (line < end) {
    if (
      kept.verbatim.has(line) &&
      kept.releases?.(Math.max(start, line)) !== true &&
      !(exceptClosers && isCloserLine(source, line))
    ) {
      return true
    }
    line = lineEndOf(source, line) + 1
  }
  return false
}

/**
 * Whether the line holds only directives that touch each other: mermaid.js
 * removes them and reads an empty line.
 */
function holdsTouchingDirectivesOnly(line: ItemLine): boolean {
  return line.directivesOnly && !line.run.spaceWithin
}

/**
 * The offset of the first character from `offset` on that is no whitespace that
 * ends no line (see `isInlineWhitespace`).
 */
function skipInlineWhitespace(source: Source, offset: number): number {
  let position = offset
  while (isInlineWhitespace(source.text[position])) position++
  return position
}

/** The offset of the first character from `offset` on that is no space or tab. */
function skipSpacesAndTabs(source: Source, offset: number): number {
  let position = offset
  while (isSpaceOrTab(source.text[position])) position++
  return position
}

/** Whether a character is whitespace other than LF and CR, also U+2028 and U+2029. */
function isWhitespaceWithinLine(character: string): boolean {
  return isInlineWhitespace(character) || isLineSeparator(character)
}

/**
 * The offset of the first character from `offset` on that is no part of the
 * directives that start at `offset` and touch each other, which mermaid.js
 * removes before it reads the lines; `offset` itself where none starts there.
 */
function skipTouchingDirectives(source: Source, offset: number): number {
  let position = offset
  for (
    let directive = findClosedDirectiveRangeStartingAt(source, position);
    directive !== undefined;
    directive = findClosedDirectiveRangeStartingAt(source, position)
  )
    position = directive[1]
  return position
}

/**
 * Whether the only verbatim lines of a stretch that starts at `start` and ends
 * with `block` are the line that opens the block and the line that closes it,
 * with the body on the lines between: the opening line is printed as written by
 * the layout of the block, the text after the closing `}` as written (see
 * `printStretch`), and the body as the body of any block, which is not as
 * written (docs/state.md, Line separators). A block whose body starts on the
 * opening line, because a directive that is not closed joins the lines, is
 * printed as written.
 */
function holdsOnlyEdgeVerbatimLines(
  source: Source,
  kept: KeptLines,
  start: number,
  block: Positioned,
): boolean {
  const closer = findTokenEndingBefore(source, block.range[1])
  if (
    closer === undefined ||
    (closer.value !== "}" && toAsciiLowerCase(closer.value) !== "end") ||
    findContentStart(source, closer.range[0]) !== closer.range[0]
  ) {
    return false
  }
  const openingEnd = lineEndOf(source, start)
  const closingStart = lineStartOf(source, closer.range[0])
  return (
    closingStart > openingEnd &&
    !holdsVerbatimLine(source, kept, openingEnd + 1, closingStart, true)
  )
}

/**
 * Whether the only verbatim lines of `stretch` are its first line, the lines
 * on which the blocks of `covered` that close on a later line open, and lines
 * in their bodies, with at least one such block: the layout prints the first
 * line and each opening line with its statements, and each block prints its own
 * body. A line on which such a block closes is not one of them, also where the
 * next one opens on it, so a closing line that stays as written keeps the
 * stretch, unless it is one of `printedClosingLines`.
 */
function holdsOnlyFirstAndBodyVerbatimLines<Statement extends Positioned>(
  source: Source,
  kept: KeptLines,
  rules: WrittenStretchRules<Statement>,
  stretch: Stretch,
  covered: readonly Statement[],
): boolean {
  const openingEnd = lineEndOf(source, stretch.start)
  let closesBlockLater = false
  let outsideBodies = openingEnd + 1
  for (const statement of covered) {
    if (!rules.holdsStatements(statement)) continue
    const closer = findTokenEndingBefore(source, statement.range[1])
    if (closer === undefined) continue
    const closingStart = lineStartOf(source, closer.range[0])
    if (closingStart <= openingEnd) continue
    const bodyStart = lineEndOf(source, statement.range[0]) + 1
    const openingStart = lineStartOf(source, statement.range[0])
    const followsClosingOnItsLine =
      closesBlockLater && openingStart === outsideBodies
    const checkedEnd = followsClosingOnItsLine ? bodyStart : openingStart
    if (holdsVerbatimLine(source, kept, outsideBodies, checkedEnd)) return false
    closesBlockLater = true
    outsideBodies = rules.printedClosingLines?.has(closingStart)
      ? lineEndOf(source, closingStart) + 1
      : closingStart
  }
  return (
    closesBlockLater &&
    !holdsVerbatimLine(source, kept, outsideBodies, stretch.end)
  )
}

/** Whether the line that starts at `line` holds nothing but a `}` or an `end`. */
function isCloserLine(source: Source, line: number): boolean {
  const text = source.text.slice(line, lineEndOf(source, line)).trim()
  return text === "}" || toAsciiLowerCase(text) === "end"
}

/** The rules that decide which statements of a block a stretch holds. */
type StretchRules<Statement extends Positioned> = Pick<
  BlockRules<Statement>,
  | "printedEnd"
  | "printedStart"
  | "holdsStatements"
  | "endsStretchBefore"
  | "diagramLineEnd"
>

/** The rules that decide which stretches of a block are printed as written. */
export type WrittenStretchRules<Statement extends Positioned> =
  StretchRules<Statement> &
    Pick<
      BlockRules<Statement>,
      | "keptHeaders"
      | "keepsOpeningLine"
      | "printsBlocksAroundVerbatimLines"
      | "printedClosingLines"
      | "joiningRegionsPrintedAsWritten"
      | "joiningRegionPrintedByLayout"
    >

/**
 * `opening` extended: while the line it ends on is kept, the stretch takes the
 * rest of that line and every statement that starts on it. `cutBefore` gives
 * the stretch where it ends before the next statement.
 */
function extendStretch<Statement extends Positioned>(
  source: Source,
  kept: KeptLines,
  rules: StretchRules<Statement>,
  bounds: Pick<BlockBounds<Statement>, "statements" | "end">,
  opening: Stretch,
  cutBefore?: (stretch: Stretch, lineEnd: number) => Stretch | undefined,
): Stretch {
  const { start, first } = opening
  let { after, end: stretchEnd } = opening
  while (isOnKeptLine(source, kept, stretchEnd - 1)) {
    const lineEnd = Math.min(
      lineEndOf(source, stretchEnd),
      bounds.end,
      rules.diagramLineEnd?.(stretchEnd) ?? Infinity,
      findValueLineEnd(source, stretchEnd) ?? Infinity,
    )
    const following = bounds.statements[after]
    if (
      following === undefined ||
      (rules.printedStart?.(following) ?? following.range[0]) >= lineEnd
    ) {
      // A closing that moves with the closing before it starts its line, so the
      // stretch ends with its last statement, and what follows it goes to lines
      // of their own as before any such closing.
      const endsBeforeClosing =
        lineEnd === bounds.end && kept.closingsAfterMoved?.has(bounds.end)
      return {
        start,
        end: endsBeforeClosing ? stretchEnd : Math.max(stretchEnd, lineEnd),
        first,
        after,
      }
    }
    if (
      rules.endsStretchBefore?.(following) === true &&
      !startsKeptStretch(source, kept, rules, following)
    ) {
      return { start, end: stretchEnd, first, after }
    }
    const cut = cutBefore?.({ start, end: stretchEnd, first, after }, lineEnd)
    if (cut !== undefined) return cut
    stretchEnd = Math.max(stretchEnd, rules.printedEnd(following))
    after++
  }
  return { start, end: stretchEnd, first, after }
}

/**
 * Whether a stretch, which holds the statements `covered`, is printed as
 * written, with the spellings that are printed in one form (see
 * `printStretch`): one of its lines is verbatim, or it holds a joining region.
 */
function printsAsWritten<Statement extends Positioned>(
  source: Source,
  kept: KeptLines,
  rules: WrittenStretchRules<Statement>,
  blockStart: number,
  stretch: Stretch,
  covered: readonly Statement[],
): boolean {
  const ranges = rangesOutsideBodies(source, rules, stretch, covered)
  const closing = findClosingLineBlock(source, rules, covered)
  // A block that is all of its stretch but for what follows its closing on the
  // line of the closing, as the `;` of `end;` or `};`: the comment lines that
  // join lines before that line are printed by the layouts of the block and of
  // its body, as where nothing follows the closing (docs/compatibility.md, A
  // comment line after U+2028 or U+2029).
  const printsRegionsByLayout =
    closing !== undefined &&
    closing.block === covered[0] &&
    closing.block.range[1] < stretch.end &&
    holdsRegionsOnlyBefore(source, stretch, closing.closingStart)
  return (
    (stretch.start === blockStart && rules.keepsOpeningLine === "verbatim") ||
    (ranges.some(([start, end]) =>
      holdsVerbatimLine(source, kept, start, end),
    ) &&
      !(rules.printsBlocksAroundVerbatimLines === true
        ? holdsOnlyFirstAndBodyVerbatimLines(
            source,
            kept,
            rules,
            stretch,
            covered,
          )
        : closing !== undefined &&
          (closing.block === covered.at(-1) || printsRegionsByLayout) &&
          holdsOnlyEdgeVerbatimLines(
            source,
            // The lines that the comment lines of the body keep are the
            // business of the body there.
            printsRegionsByLayout
              ? releaseLinesJoinedByRegions(source, kept)
              : kept,
            stretch.start,
            closing.block,
          ))) ||
    (!printsRegionsByLayout &&
      ranges.some(([start, end]) =>
        holdsJoiningRegion(
          source,
          start,
          end,
          (region) =>
            joinsStatement(region) &&
            (rules.joiningRegionsPrintedAsWritten !== true ||
              rules.joiningRegionPrintedByLayout?.(region) === false),
        ),
      ))
  )
}

/**
 * `kept`, with the lines that comment lines join released
 * (`KeptLines.releases`).
 */
function releaseLinesJoinedByRegions(
  source: Source,
  kept: KeptLines,
): KeptLines {
  return {
    ...kept,
    releases(position) {
      if (kept.releases?.(position) === true) return true
      // A line that such a line joins to others ends where the last of them
      // does (`lineEndOf`), so the comment line stands inside it.
      const lineEnd = lineEndOf(source, position)
      return source.joiningRegions.some(
        ({ start, end }) => start < lineEnd && position < end,
      )
    },
  }
}

/**
 * The last statement of a stretch that holds statements, and where the line of
 * its closing starts, where every statement after it starts on that line; or
 * undefined.
 */
function findClosingLineBlock<Statement extends Positioned>(
  source: Source,
  rules: WrittenStretchRules<Statement>,
  covered: readonly Statement[],
): { readonly block: Statement; readonly closingStart: number } | undefined {
  let index = covered.length - 1
  while (index >= 0 && !rules.holdsStatements(covered[index])) index--
  if (index < 0) return undefined
  const block = covered[index]
  const closer = findTokenEndingBefore(source, block.range[1])
  if (closer === undefined) return undefined
  const closingStart = lineStartOf(source, closer.range[0])
  return covered
    .slice(index + 1)
    .every(({ range }) => lineStartOf(source, range[0]) === closingStart)
    ? { block, closingStart }
    : undefined
}

/**
 * Whether the stretch holds comment lines that join lines, and none of them
 * joins a line to the line that starts at `line`, or that line or a later one
 * to another.
 */
function holdsRegionsOnlyBefore(
  source: Source,
  { start, end }: Stretch,
  line: number,
): boolean {
  const regions = source.joiningRegions.filter(
    ({ comment }) => start <= comment.range[0] && comment.range[0] < end,
  )
  return regions.length > 0 && regions.every((region) => region.end < line)
}

/**
 * The ranges of a stretch whose lines decide whether it is printed as written:
 * all of it, or, where it holds a statement that keeps its own line alone
 * (`BlockRules.keptHeaders`), what lies outside the bodies of its blocks.
 */
function rangesOutsideBodies<Statement extends Positioned>(
  source: Source,
  rules: WrittenStretchRules<Statement>,
  stretch: Stretch,
  covered: readonly Statement[],
): Range[] {
  const ranges: Range[] = []
  let from = stretch.start
  const { keptHeaders } = rules
  if (
    keptHeaders !== undefined &&
    covered.some((statement) => keptHeaders.keepsOnlyItsLine(statement))
  ) {
    for (const statement of covered) {
      if (!rules.holdsStatements(statement)) continue
      const closer = findTokenEndingBefore(source, statement.range[1])
      if (closer === undefined) continue
      const headerEnd = keptHeaders.headerEndOf(statement)
      const bodyStart = lineEndOf(source, headerEnd) + 1
      const bodyEnd = lineStartOf(source, closer.range[0])
      if (bodyStart >= bodyEnd) continue
      ranges.push([from, bodyStart])
      from = bodyEnd
    }
  }
  ranges.push([from, stretch.end])
  return ranges
}

/**
 * The stretches of a block that the printer prints as written, with all that
 * they hold, the bodies of their blocks included.
 */
export function findWrittenStretches<Statement extends Positioned>(
  source: Source,
  kept: KeptLines,
  rules: WrittenStretchRules<Statement>,
  bounds: Pick<BlockBounds<Statement>, "statements" | "start" | "end">,
): Range[] {
  const { statements } = bounds
  const written: Range[] = []

  /** Records the stretch where it is written, and gives what follows it. */
  function take(stretch: Stretch): number {
    const covered = statements.slice(stretch.first, stretch.after)
    if (printsAsWritten(source, kept, rules, bounds.start, stretch, covered))
      written.push([stretch.start, stretch.end])
    return stretch.after
  }

  let next = 0
  if (
    rules.keepsOpeningLine !== false &&
    isOnKeptLine(source, kept, bounds.start - 1)
  ) {
    const opening = extendStretch(source, kept, rules, bounds, {
      start: bounds.start,
      first: 0,
      after: 0,
      end: bounds.start,
    })
    if (opening.end > bounds.start) next = take(opening)
  }
  while (next < statements.length) {
    const statement = statements[next]
    next = startsKeptStretch(source, kept, rules, statement)
      ? take(
          extendStretch(source, kept, rules, bounds, {
            start: rules.printedStart?.(statement) ?? statement.range[0],
            first: next,
            after: next + 1,
            end: rules.printedEnd(statement),
          }),
        )
      : next + 1
  }
  return written
}

/** Whether the line that holds `position` keeps its statements together. */
function isOnKeptLine(
  source: Source,
  kept: KeptLines,
  position: number,
): boolean {
  const line = lineStartOf(source, position)
  return (
    (kept.joined.has(line) || kept.verbatim.has(line)) &&
    kept.releases?.(position) !== true
  )
}

/**
 * Whether a statement starts a stretch where it stands on its own: it ends
 * on a kept line, or it holds no statements and starts on one. A statement
 * that holds statements and starts on a kept line without ending on one
 * prints that line as the opening line of its block. This is the one
 * decision of which statements a kept line holds together: the stretch of a
 * statement that is attached to the line before it by its gap, the stretch
 * of one that starts a line, and where a stretch ends before a statement
 * (`endsStretchBefore`) all ask it.
 */
export function startsKeptStretch<Statement extends Positioned>(
  source: Source,
  kept: KeptLines,
  rules: Pick<
    BlockRules<Statement>,
    "printedEnd" | "printedStart" | "holdsStatements"
  >,
  statement: Statement,
): boolean {
  return (
    isOnKeptLine(source, kept, rules.printedEnd(statement) - 1) ||
    (!rules.holdsStatements(statement) &&
      isOnKeptLine(
        source,
        kept,
        rules.printedStart?.(statement) ?? statement.range[0],
      ))
  )
}

/** The offset of the first character that is not whitespace on the line of `offset`. */
export function findContentStart(source: Source, offset: number): number {
  let start = lineStartOf(source, offset)
  while (start < offset && isWhitespace(source.text[start])) start++
  return start
}

/**
 * Whether the line of the statement before a gap ends with the statement
 * once mermaid.js removes the directives: nothing stands after it on its
 * line but directives that touch it and each other, and a `;` that is
 * dropped and whitespace at the end of the line do not count (see
 * `BlockRules.rejectsLineRightAfter`).
 */
function endsLineWithStatement(trailing: ItemRun | null): boolean {
  return (
    trailing === null ||
    (trailing.printsOnlyAbsentItems &&
      !trailing.spaceBefore &&
      !trailing.spaceWithin)
  )
}

/** Adds whitespace that stays as written to the end of the last line. */
function appendWhitespace(lines: Line[], whitespace: string): void {
  const last = lines.pop() as Line
  lines.push({
    ...last,
    doc: [last.doc, whitespace],
    endsWithWhitespace: true,
  })
}

/** Adds items to the end of the last line. */
function appendTrailing(lines: Line[], run: ItemRun | null): void {
  if (run === null) return
  const last = lines.pop() as Line
  lines.push({
    ...last,
    doc: withTrailing(
      last.doc,
      last.spacesTrailing === true ? run.standingApart() : run,
    ),
    endsWithWhitespace: run.endsWithWhitespace,
  })
}

/**
 * The offsets, within `[start, end)`, of the `;` that a line printed as written
 * leaves out (see `isDroppedBeforeSeparator`).
 */
function findDroppedBeforeSeparator(
  source: Source,
  start: number,
  end: number,
): number[] {
  return [...source.ignoredSemicolons]
    .filter(
      (offset) =>
        offset >= start &&
        offset < end &&
        isDroppedBeforeSeparator(source, offset),
    )
    .sort((a, b) => a - b)
}
