import type {
  Comment,
  Directive,
  Node,
  Range,
  Root,
  Token,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import type { QuoteMarks } from "./tag-attributes.ts"
import { isBoxLine } from "./treeview-characters.ts"

/**
 * A comment as the printers read it: its kind, its range, and its mark. A
 * comment that a comment line cuts is one comment here, over the range of all
 * its parts (see `joinCommentFragments`).
 */
export interface TriviaComment {
  readonly type: "Comment"
  readonly range: Range
  readonly mark: Comment["mark"]
}

/**
 * A directive as the printers read it: its kind and its range, which takes
 * the whitespace after a directive that is not closed, as the scan of
 * mermaid.js does (see `extendDirective`).
 */
export interface TriviaDirective {
  readonly type: "Directive"
  readonly range: Range
  /** Whether the directive ends with `}%%`. */
  readonly closed: boolean
}

/**
 * A comment or a directive: text that belongs to no node, which the printers
 * print as written between the things they print (ast.md, Tokens, and
 * Comments, directives, and frontmatter). They are the printers' own records,
 * not the tokens and comments of the parser: the range of a directive or of a
 * joined comment is not the range of the parser's token or comment, so a
 * parser's token with another range would give a `value` and a `loc` that no
 * longer fit.
 */
export type Trivia = TriviaComment | TriviaDirective

/**
 * What a diagram printer reads besides the tree: the source text, the root
 * with its lists, and the comments and directives merged in source order.
 */
export interface Source {
  readonly text: string
  readonly root: Root
  /** Print the diagram without moving or removing its written double quotes. */
  readonly keepsWrittenQuotes: boolean
  /** Keep the text from a hidden yaml block that leaves something open. */
  readonly keepsOpenYaml: boolean
  /** The marks of the printed quotes, where mermaid.js can pair them in a tag. */
  readonly quoteMarks?: QuoteMarks
  /**
   * `Root.comments` and the `Directive` tokens of `Root.tokens`, merged in
   * source order. The directives are taken from the tokens, not from
   * `Root.directives`: the tokens hold exactly the directives that lie
   * outside the tokens and comments, with the same ranges, so every scan of
   * the text reads one list of what it covers.
   */
  readonly trivia: readonly Trivia[]
  /**
   * The stretches of whitespace, comments, and directives, each as long as can
   * be, in source order. A skip passes over one at once: it is asked from every
   * line of a long stretch, and walking the stretch from each line takes time
   * in the square of its length.
   */
  readonly blankStretches: readonly Range[]
  /**
   * The offsets of the `;` that the line rule ignores (common.md, The
   * `style` and `classDef` lines): the `IgnoredSemicolon` tokens of the
   * tree. A `;` that lies in a comment is no token, and is read with the
   * comment.
   */
  readonly ignoredSemicolons: ReadonlySet<number>
  /**
   * The indentation that the text is printed with, which decides whether the
   * lines of a data block move (see `formatDataBlocks`).
   */
  readonly blockIndentation?: {
    readonly tabWidth: number
    readonly useTabs: boolean | undefined
  }
  /** Whether the header colon stays, as the printed line decides. */
  readonly keepsHeaderColon?: boolean
  /**
   * Whether a `;` on the line of the header leaves the first statement there,
   * since a line break would leave the header word joined to what follows.
   */
  readonly keepsHeaderLineWhole?: boolean
  /**
   * Where the printed text breaks a line that holds a `;`, in the order of the
   * text: what the line rule reads of the printed text ends there.
   */
  readonly printedBreaks?: readonly number[]
  /**
   * Whether the text before its lines were split has a `;` member (see
   * `changesMemberLists`).
   */
  readonly writesSemicolonMember?: boolean
  /** Lines whose description would change if the line were formatted. */
  readonly verbatimDescriptionLines?: ReadonlySet<number>
  /**
   * On a copy of the source, on which the lines of the `%%` direction
   * statements are being found: no line is held for one (see
   * `percentLinesOf`). A copy of such a copy is one too, so that this question
   * and the one of `readsNoTildeWords` come to an end where each asks the
   * other. What the printer caches for a copy is not what it prints, which is
   * cached for the source.
   */
  readonly holdsNoPercentLines?: boolean
  /**
   * On a copy of an ER diagram, for what is asked before its `~` words are
   * found: no word keeps anything (see `withoutTildeWords`).
   */
  readonly readsNoTildeWords?: boolean
  /**
   * The ranges that mermaid.js removes before the lexer of the diagram reads
   * the text, in source order and disjoint: the directives, with the
   * whitespace that a directive that is not closed takes, the comment
   * regions, and the `;` that the line rule ignores. What is left is the
   * diagram text (common.md, Reading a source). A decision about how
   * mermaid.js reads a place reads the characters through `skipRemoved`,
   * `previousRead`, and `textRead`, not from `text`.
   */
  readonly removed: readonly Range[]
  /**
   * The ranges that are removed before the line rule is applied: `removed`
   * without the `;`. Diagram detection reads the text at this stage, so the
   * header of the diagram is decided on it (docs/cynefin.md, Semicolons); see
   * `skipRemovedBeforeLineRule` and `textReadBeforeLineRule`.
   */
  readonly removedBeforeLineRule: readonly Range[]
  /**
   * The comment regions that join lines (see `JoiningRegion`), in source
   * order.
   */
  readonly joiningRegions: readonly JoiningRegion[]
  /** All removed comment regions, including their preceding whitespace (common.md, Comment lines). */
  readonly commentRegions: readonly Range[]
  /**
   * The offsets of the line feeds that mermaid.js does not read as line
   * ends, so that the lines they end go on: the line feeds that the joining
   * regions remove, and the ones in the whitespace after a directive that is
   * not closed. Whitespace at the end of the text, with nothing after it to
   * join, removes none.
   */
  readonly removedLineFeeds: ReadonlySet<number>
  /**
   * Whether the gap reader takes a U+2028 or a U+2029 that ends a diagram
   * comment as the break of a line (see `readGapElement`): the lexers of
   * mindmap and ishikawa end the comment at the end of its line segment, and
   * the text after it is a new line (diagrams/mindmap.md and
   * diagrams/ishikawa.md, Comments). A kanban board ends its comments there
   * too, but its printer keeps the separator as written in the gaps it keeps
   * (`BlockRules.keptGapEnd`), so the flag is false. In the other diagram
   * types the comment runs to the line feed, and a U+2028 or U+2029 after it is
   * whitespace to be printed as such.
   */
  readonly commentsEndAtLineSeparators: boolean
}

/**
 * A comment region that joins lines. mermaid.js removes every comment region
 * from the text before it reads it: a comment line `%%` with the
 * whitespace-only lines and directives before it, and the line terminator
 * that ends it (common.md, Comment). When the region starts right after a
 * U+2028 or U+2029, or right where a region that joins ends, the text before
 * it and the text after it become one line. Only a comment with the mark `%%`
 * makes a region: a `#` comment is read by the lexer of its diagram.
 */
export interface JoiningRegion {
  /** The comment line of the region. */
  readonly comment: Comment
  /** Where the region starts: after the earliest comment start before the comment. */
  readonly start: number
  /** Where the region ends: after the line terminator of the comment, if there is one. */
  readonly end: number
  /**
   * Whether the lexer reads anything after the region, wherever it stands, to be
   * joined to what comes before (see `findReadEnd`). False also where an empty
   * line follows the region in a diagram type that gives the comment line a line
   * of its own there (see `diagramBodiesWithOwnCommentLines`), and where what
   * follows can stand apart from a `#` comment of a state diagram (see
   * `splitAfterHashComments`).
   * `findCommentRegions` decides it next to `joinsText`, which looks only at
   * the line right after the region.
   */
  readonly hasTextAfter: boolean
  /**
   * Whether the line right after the region holds text, which is no whitespace
   * and no directive, so that the text before the region is read as one line
   * with it. False for a line that holds nothing else, or for no line at all.
   * The whitespace of such a line still belongs to what comes before the region
   * where the statement before it takes it into its value (see
   * `findAccessibilityLinesBeforeEmptyRegion`).
   */
  readonly joinsText: boolean
  /**
   * Set where the region starts on a title or an accessibility line that no
   * text follows, so that it joins nothing (see
   * `diagramBodiesWithEndedValueLines`): the line ends before it, also where it
   * holds a `;`.
   */
  readonly endsValueLine?: true
  /**
   * Set where the region stands right before or after an arrow of a flowchart
   * statement, where the statement may go on over lines: it joins nothing, and
   * the statement is laid out with its comment line.
   */
  readonly continuesStatement?: true
  /**
   * The name or the value that the region stands inside and that goes on over
   * it: it is printed as written, with the character before the region, and the
   * statement around it is laid out as any other.
   */
  readonly insideText?: Range
}

/**
 * Whether a character is whitespace as common.md defines it (Notation):
 * U+0009 to U+000D, U+0020, U+00A0, U+1680, U+2000 to U+200A, U+2028,
 * U+2029, U+202F, U+205F, U+3000, and U+FEFF. `String.prototype.trim`
 * removes exactly this set: the characters of the Unicode category Zs, the
 * other ECMAScript whitespace, and the line terminators. If a later Unicode
 * version adds a character to Zs, the two sets differ.
 */
export function isWhitespace(character: string): boolean {
  return character.trim() === ""
}

/** A space, a tab, or a no-break space: what mermaid.js trims from a label. */
export function isBracketPadding(character: string): boolean {
  return character === " " || character === "\t" || character === "\u00a0"
}

/** Whether a character is a space or a tab. */
export function isSpaceOrTab(character: string): boolean {
  return character === " " || character === "\t"
}

/**
 * Whether a character is whitespace that does not end its line: `isWhitespace`
 * without LF, CR, U+2028, and U+2029. A gap that holds one of those is written
 * as it is where this decides whether a gap is replaced (docs/c4.md, Argument
 * spacing), a title of a diagram type that draws the whitespace at the end of a
 * text the same takes it for the blanks before its last directive (see
 * `collectTextEndEdits`), and it is the padding that goes from the ends of a
 * label in square brackets of an architecture diagram (docs/architecture.md,
 * Label content).
 */
export function isInlineWhitespace(character: string | undefined): boolean {
  return (
    character !== undefined &&
    isWhitespace(character) &&
    character !== "\n" &&
    character !== "\r" &&
    !isLineSeparator(character)
  )
}

/** Whether a character is whitespace in CSS, other than a line break: a space, a tab, or a form feed. */
export function isCssWhitespace(character: string): boolean {
  return isSpaceOrTab(character) || character === "\u000c"
}

/**
 * The diagram types whose Db holds no whitespace at the end of a line of a
 * description block, of any kind, and whose figure is the same in every version
 * that counts without it (docs/compatibility.md, Whitespace at the end of a
 * line of a description block).
 */
const bodiesWithoutLineEndWhitespace: ReadonlySet<string> = new Set([
  "ArchitectureDiagram",
  "CynefinDiagram",
  "InfoDiagram",
  "PacketDiagram",
  "RadarDiagram",
  "RailroadDiagram",
  "TreemapDiagram",
  "TreeviewDiagram",
  "WardleyDiagram",
])

/**
 * Whether `character` is left out at the end of a line of a description block:
 * a space, a tab, or a form feed, and in the types above every whitespace
 * character but those that end a line.
 */
export function isLineEndBlank(source: Source, character: string): boolean {
  return (
    isCssWhitespace(character) ||
    (bodiesWithoutLineEndWhitespace.has(source.root.body.type) &&
      isInlineWhitespace(character))
  )
}

/** Whether a character is U+2028 or U+2029. */
export function isLineSeparator(character: string | undefined): boolean {
  return character === "\u2028" || character === "\u2029"
}

/**
 * Whether a character can stand in a gap that holds a U+2028 or a U+2029: the
 * two characters themselves, and spaces, tabs, and other whitespace that ends
 * no line.
 */
export function isSeparatorGapCharacter(
  character: string | undefined,
): boolean {
  return isLineSeparator(character) || isInlineWhitespace(character)
}

/**
 * The extent of the gap that stands around `from` and `to`: the offset where
 * the characters of a gap (`isSeparatorGapCharacter`) that end at `from` start,
 * not before `lowerBound`, and the offset where those that start at `to` end.
 */
export function findSeparatorGapAround(
  source: Source,
  from: number,
  to: number,
  lowerBound: number,
): { readonly start: number; readonly end: number } {
  let start = from
  while (start > lowerBound && isSeparatorGapCharacter(source.text[start - 1]))
    start--
  let end = to
  while (end < source.text.length && isSeparatorGapCharacter(source.text[end]))
    end++
  return { start, end }
}

/**
 * The marks after which mermaid.js reads a U+2028 or U+2029 as it reads spaces
 * (docs/sequence.md, Line separators): a bracket, a parenthesis, a bar, a
 * quote, and a colon.
 */
const marksAfterSeparators = '[]()|":'

/** Whether a character is one of `marksAfterSeparators`. */
export function startsMark(character: string): boolean {
  return character !== "" && marksAfterSeparators.includes(character)
}

/**
 * Whether a character starts a mark of `marksAfterSeparators` or a word: an
 * ASCII letter, an ASCII digit, `_`, or a character of another script that is
 * no whitespace.
 */
function startsMarkOrWord(character: string): boolean {
  return (
    character !== "" &&
    (startsMark(character) ||
      isWordCharacter(character) ||
      (character.charCodeAt(0) > 127 && !isWhitespace(character)))
  )
}

/**
 * Whether the text from `from` to `to` is a gap that holds a U+2028 or a U+2029
 * with spaces, tabs, and other whitespace that does not end a line, before a
 * mark or a word. mermaid.js reads such a gap as it reads spaces, so it is
 * printed as the gap of spaces is (docs/sequence.md, Line separators). The
 * character after the gap is the first that the text is printed with, which is
 * not the written one where the text is respelled. A caller keeps the gaps of a
 * line whose U+2028 and U+2029 decide the line rule (see
 * `separatorsDecideLineRule`), and the gaps in a stretch of that rule.
 */
export function isSeparatorGapReadAsSpaces(
  source: Source,
  from: number,
  to: number,
  printedFirst: string = source.text.charAt(to),
): boolean {
  if (!startsMarkOrWord(printedFirst)) return false
  const gap = [...source.text.slice(from, to)]
  return gap.some(isLineSeparator) && gap.every(isSeparatorGapCharacter)
}

/**
 * Whether the gap from `from` to `to` is one that `isSeparatorGapReadAsSpaces`
 * accepts, and the text after it starts with a mark and not with a word: for a
 * line that a printer keeps as written except before a mark (a state line, the
 * strings of an agentflow click statement).
 */
export function isSeparatorGapBeforeMark(
  source: Source,
  from: number,
  to: number,
): boolean {
  const first = source.text.charAt(to)
  return (
    startsMark(first) && isSeparatorGapReadAsSpaces(source, from, to, first)
  )
}

/**
 * Whether a character is an ASCII letter, an ASCII digit, or `_`: the
 * characters that the lexers read as a word (common.md, Notation).
 */
export function isWordCharacter(character: string | undefined): boolean {
  return (
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      (character >= "0" && character <= "9") ||
      character === "_")
  )
}

/** Whether a character is one of the ASCII digits; false past the end. */
export function isDigit(character: string | undefined): boolean {
  return character !== undefined && character >= "0" && character <= "9"
}

/**
 * Whether a `;` or a comment stands at `offset`, as one that follows the
 * directives of a text start and stands against them: no space is put between
 * them.
 */
export function standsAgainst(source: Source, offset: number): boolean {
  return (
    source.text.charAt(offset) === ";" ||
    (source.text.startsWith("%%", offset) &&
      !source.text.startsWith("%%{", offset))
  )
}

/** Whether the text ends at `offset` or a line terminator stands there. */
export function isAtLineEnd(source: Source, offset: number): boolean {
  return (
    offset >= source.text.length ||
    source.text[offset] === "\n" ||
    source.text[offset] === "\r"
  )
}

/**
 * The offset of the first character from `start` on that the lexer of the
 * diagram reads and that is no space and no tab, or `end` where the range
 * holds nothing else: the spaces and tabs, and what mermaid.js removes (see
 * `Source.removed`), are passed. `isBlank` tells which characters are blanks
 * where they are not the spaces and tabs.
 */
export function skipBlanksAndRemoved(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): number {
  let offset = start
  while (offset < end) {
    const read = skipRemoved(source, offset)
    if (read !== offset) offset = read
    else if (isBlank(source.text[offset])) offset++
    else break
  }
  return Math.min(offset, end)
}

/**
 * The offset of the first character from `start` on that is no blank, or `end`
 * where the range holds nothing else. `isBlank` tells which characters are
 * blanks: spaces and tabs by default.
 */
export function skipBlanks(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): number {
  let offset = start
  while (offset < end && isBlank(source.text[offset])) offset++
  return offset
}

/**
 * The offset of the first character from `offset` on that the lexer of the
 * diagram reads: `offset` itself where its character is read, and the end of
 * the removed range that covers it otherwise (see `Source.removed`), which is
 * the length of the text where nothing is left. A decision about the character
 * that follows a place asks for it here: mermaid.js removes the directives, the
 * comment regions, and the `;` that the line rule ignores before it reads the
 * text, so the character that follows a place is the one that follows the
 * removed ones.
 */
export function skipRemoved(source: Source, offset: number): number {
  return findCoveringRange(source.removed, offset)?.[1] ?? offset
}

/**
 * Whether the text from `from` to `to` holds a character that mermaid.js
 * removes before the lexer reads it (see `Source.removed`).
 */
export function holdsRemoved(
  source: Source,
  from: number,
  to: number,
): boolean {
  const range = source.removed[
    findFirstIndex(source.removed, (candidate) => candidate[1] > from)
  ] as Range | undefined
  return range !== undefined && range[0] < to
}

/**
 * The offset of the last character before `offset` that the lexer of the
 * diagram reads, or -1 where there is none (see `skipRemoved`).
 */
export function previousRead(source: Source, offset: number): number {
  let position = offset - 1
  for (;;) {
    const range = findCoveringRange(source.removed, position)
    if (range === undefined) return position
    position = range[0] - 1
  }
}

/**
 * `skipRemoved` for the text as it is before the line rule is applied: the `;`
 * that the rule ignores are still in it. Diagram detection reads the text so
 * (docs/cynefin.md, Semicolons).
 */
export function skipRemovedBeforeLineRule(
  source: Source,
  offset: number,
): number {
  return findCoveringRange(source.removedBeforeLineRule, offset)?.[1] ?? offset
}

/**
 * The text from `from` to `to` as the lexer of the diagram reads it: without
 * the removed ranges that lie in it (see `Source.removed`). A range that starts
 * before `from` and ends inside is left out from `from` on.
 */
export function textRead(source: Source, from: number, to: number): string {
  return textWithout(source, source.removed, from, to)
}

/** `textRead` for the text as it is before the line rule is applied. */
export function textReadBeforeLineRule(
  source: Source,
  from: number,
  to: number,
): string {
  return textWithout(source, source.removedBeforeLineRule, from, to)
}

const removedLengths = new WeakMap<Source, readonly number[]>()

/**
 * The length of `textReadBeforeLineRule(source, 0, offset)`: where `offset`
 * lies in the text that one removal leaves. The lengths of the removed ranges
 * are added up once for a source: it is asked for every statement that can be a
 * value, and reading up to each of them takes time in the square of their
 * number.
 */
export function readOffsetBeforeLineRule(
  source: Source,
  offset: number,
): number {
  const removed = source.removedBeforeLineRule
  let lengths = removedLengths.get(source)
  if (lengths === undefined) {
    const sums = [0]
    for (const [start, end] of removed) sums.push(sums.at(-1)! + end - start)
    lengths = sums
    removedLengths.set(source, lengths)
  }
  const index = findFirstIndex(removed, (range) => range[1] > offset)
  const range = removed[index] as Range | undefined
  const inside = range === undefined ? 0 : Math.max(0, offset - range[0])
  return Math.min(offset, source.text.length) - lengths[index] - inside
}

/** The text from `from` to `to` without the ranges `removed` that lie in it. */
function textWithout(
  source: Source,
  removed: readonly Range[],
  from: number,
  to: number,
): string {
  let text = ""
  let position = from
  let index = findFirstIndex(removed, (range) => range[1] > position)
  while (position < to) {
    const range = removed[index]
    if (range === undefined || range[0] >= to) {
      text += source.text.slice(position, to)
      break
    }
    if (range[0] > position) text += source.text.slice(position, range[0])
    position = Math.max(position, range[1])
    index++
  }
  return text
}

/**
 * The diagram text of a source (common.md, Reading a source): the characters
 * that the lexer of the diagram reads, and a way back to the source.
 */
export interface DiagramText {
  readonly text: string
  /** The offset in the source of the character at `index` of `text`. */
  readonly offsetOf: (index: number) => number
}

const diagramTexts = new WeakMap<Source, DiagramText>()

/**
 * The diagram text of the source, found once: a decision that reads across
 * the places where characters are removed, such as a word that a directive
 * or a `;` that the line rule ignores cuts, reads it, and goes back to the
 * source through `offsetOf`.
 */
export function readDiagramText(source: Source): DiagramText {
  let diagramText = diagramTexts.get(source)
  if (diagramText === undefined) {
    // The stretches of the source that stay, with where each starts in the
    // text and in the source.
    const stretches: { readonly visible: number; readonly source: number }[] =
      []
    let visible = 0
    let position = 0
    for (const [start, end] of [
      ...source.removed,
      [source.text.length, source.text.length],
    ]) {
      if (start > position) {
        stretches.push({ visible, source: position })
        visible += start - position
      }
      position = Math.max(position, end)
    }
    diagramText = {
      text: textRead(source, 0, source.text.length),
      offsetOf(index) {
        const stretch =
          stretches[
            findFirstIndex(
              stretches,
              (candidate) => candidate.visible > index,
            ) - 1
          ]
        return stretch.source + index - stretch.visible
      },
    }
    diagramTexts.set(source, diagramText)
  }
  return diagramText
}

/**
 * The length of the line terminator that starts at `offset`: 2 for `\r\n`, 1
 * for a lone `\r` or `\n`, and 0 where none starts.
 */
export function lineTerminatorLengthAt(text: string, offset: number): number {
  if (text.startsWith("\r\n", offset)) return 2
  return text[offset] === "\r" || text[offset] === "\n" ? 1 : 0
}

/** The comment as the printers read it. */
function toTriviaComment(comment: Comment): TriviaComment {
  return { type: "Comment", mark: comment.mark, range: comment.range }
}

/**
 * Joins the comments of a diagram comment that a comment line cuts: a
 * diagram comment goes on past a comment line that follows U+2028 or
 * U+2029 on its line, and the tree lists the comment, the comment line, and
 * the text after it, a comment with no mark, as comments (ast.md, Comment).
 * Their text and what lies between them is one text for a printer: a
 * U+2028 or U+2029, or a line break, in another place would end the diagram
 * comment, and the text after the comment line would be read as part of the
 * diagram. The comments from the first one before a U+2028 or U+2029 up to
 * a comment with no mark become one comment, which is printed as written.
 */
function joinCommentFragments(
  text: string,
  root: Root,
  directiveRanges: readonly Range[],
  apart: ReadonlySet<Comment>,
): TriviaComment[] {
  const { comments } = root

  /** The text between the comment before `index` and the comment at `index`. */
  function gapBefore(index: number): readonly [number, number] {
    return [comments[index - 1].range[1], comments[index].range[0]]
  }

  /**
   * Whether a U+2028 or U+2029 that mermaid.js reads lies in the gap before the
   * comment at `index`: one inside a directive is removed with it.
   */
  function hasSeparatorBefore(index: number): boolean {
    const [from, to] = gapBefore(index)
    for (let offset = from; offset < to; offset++) {
      if (
        (text[offset] === "\u2028" || text[offset] === "\u2029") &&
        findCoveringRange(directiveRanges, offset) === undefined
      )
        return true
    }
    return false
  }

  const joined: TriviaComment[] = []
  for (const [index, comment] of comments.entries()) {
    // What stands after comment lines that join nothing is not joined either.
    if (comment.mark !== null || apart.has(comments[index - 1])) {
      joined.push(toTriviaComment(comment))
      continue
    }
    // Back from the text after the comment line, over the comment lines and
    // what lies between them, to the diagram comment that was cut: the
    // comment before the first U+2028 or U+2029 that no comment line
    // follows after another one.
    let first = Math.max(index - 1, 0)
    while (
      first > 0 &&
      holdsOnlyWhitespaceAndDirectives(
        text,
        directiveRanges,
        ...gapBefore(first),
      )
    ) {
      const separated = hasSeparatorBefore(first)
      first--
      if (separated && !(first > 0 && hasSeparatorBefore(first))) break
    }
    let start = toTriviaComment(comments[first])
    while (
      joined.length > 0 &&
      joined[joined.length - 1].range[1] > start.range[0]
    ) {
      const overlapped = joined.pop() as TriviaComment
      if (overlapped.range[0] < start.range[0]) start = overlapped
    }
    joined.push({
      type: "Comment",
      mark: start.mark,
      range: [start.range[0], comment.range[1]],
    })
  }
  return joined
}

/**
 * Whether the text from `start` to `end` holds nothing but whitespace and
 * directives, which are `directiveRanges`.
 */
function holdsOnlyWhitespaceAndDirectives(
  text: string,
  directiveRanges: readonly Range[],
  start: number,
  end: number,
): boolean {
  for (let offset = start; offset < end; offset++) {
    if (
      findCoveringRange(directiveRanges, offset) === undefined &&
      !isWhitespace(text[offset])
    ) {
      return false
    }
  }
  return true
}

/**
 * The whitespace that a directive that is not closed takes after its
 * argument, or `undefined` for a directive that is closed: the scan of such
 * a directive takes all the whitespace that follows, line breaks included
 * (common.md, Where a directive is). The whitespace is no part of the range
 * of the directive. `runsToEnd` says that it runs to the end of the text, and
 * joins nothing.
 */
function findTakenWhitespace(
  text: string,
  directive: Directive,
): { start: number; end: number; runsToEnd: boolean } | undefined {
  if (directive.closed) return undefined
  const start = directive.range[1]
  let end = start
  while (end < text.length && isWhitespace(text[end])) end++
  return { start, end, runsToEnd: end === text.length }
}

/**
 * The argument of a directive, without the whitespace around it: what follows
 * its name and the `:` after it.
 */
export function readArgument(directive: Directive): string {
  const afterName = directive.value.trimStart().slice(directive.name.length)
  const argument = afterName.trimStart()
  return (argument.startsWith(":") ? argument.slice(1) : argument).trim()
}

/**
 * Whether the whitespace after a directive that is not closed, U+2028 and
 * U+2029 included, is no part of an argument: the argument is a word, which
 * starts with a word character, or no argument follows the name, with or
 * without its `:` (common.md, Where a directive is).
 */
function takesAllWhitespace(directive: Directive): boolean {
  const argument = readArgument(directive)
  if (directive.name !== "" && argument === "") return true
  return isWordCharacter(argument[0])
}

/**
 * Where the directive whose printed range is `range` ends without the
 * whitespace that it takes after a word argument (see `takesAllWhitespace`),
 * or the end of `range` where it holds none.
 */
export function endBeforeTakenWhitespace(
  root: Root,
  range: readonly [number, number],
): number {
  const record =
    root.directives[
      findFirstIndex(
        root.directives,
        (directive) => directive.range[0] >= range[0],
      )
    ]
  return record?.range[0] === range[0] &&
    !record.closed &&
    takesAllWhitespace(record)
    ? record.range[1]
    : range[1]
}

/**
 * The text without the whitespace before a line break, and at the end of the
 * text, that a directive that is not closed takes after an argument that is a
 * word, or after its name where it has none, or undefined where there is
 * none. mermaid.js removes all the
 * whitespace after the argument with the directive, so both texts are read the
 * same. After free text a U+2028 or U+2029 ends the argument, so nothing is
 * left out there (docs/compatibility.md, A line that a directive that is not
 * closed joins).
 */
export function trimLineEndsAfterWordArguments(
  text: string,
  directives: readonly Directive[],
): string | undefined {
  let result = ""
  let copied = 0
  for (const directive of directives) {
    const taken = findTakenWhitespace(text, directive)
    if (taken === undefined || !takesAllWhitespace(directive)) continue
    let lineStart = taken.start
    for (let at = taken.start; at <= taken.end; at++) {
      if (at < text.length && text[at] !== "\n") continue
      if (at > lineStart) {
        result += text.slice(copied, lineStart)
        copied = at
        // At the end of the text, a line break stands for the whitespace, so
        // that the output still ends with one.
        if (at === text.length && !result.endsWith("\n")) result += "\n"
      }
      lineStart = at + 1
    }
  }
  return copied === 0 ? undefined : result + text.slice(copied)
}

/**
 * The types of the title and accessibility lines of the diagram types that the
 * Langium grammar reads.
 */
const langiumLineTypes: ReadonlySet<string> = new Set([
  // The accessibility lines of an event modeling diagram stay as written
  // (docs/eventmodeling.md, Accessibility lines).
  "EventmodelingTitleStatement",
  ...[
    "Architecture",
    "Cynefin",
    "Gitgraph",
    "Info",
    "Packet",
    "Pie",
    "Radar",
    "Railroad",
    "Treemap",
    "Treeview",
    "Wardley",
  ].flatMap((diagram) =>
    ["Title", "AccTitle", "AccDescr"].map(
      (line) => `${diagram}${line}Statement`,
    ),
  ),
])

/**
 * The text without the spaces and tabs at the end of each title or
 * accessibility line that holds a directive, in the diagram types of the
 * Langium grammar (of an event modeling diagram, a title line only), or
 * undefined where there is none. No drawing shows them. The line is read
 * without them before it is printed, so that it is printed the same with and
 * without them: the tree keeps a directive that ends such a line inside the
 * statement only where something follows it (docs/compatibility.md, Texts after
 * a keyword that are drawn the same).
 */
export function trimLineEndsAfterDirectives(
  text: string,
  root: Root,
): string | undefined {
  const directiveEnds = new Map(
    root.directives.map(({ range }) => [range[0], range[1]]),
  )
  const removed: Range[] = []
  traverseNodes(root, {
    enterNode(node) {
      if (!langiumLineTypes.has(node.type)) return
      let end = node.range[0]
      let holdsDirective = false
      while (end < text.length && text[end] !== "\n" && text[end] !== "\r") {
        const directiveEnd = directiveEnds.get(end)
        holdsDirective ||= directiveEnd !== undefined
        end = directiveEnd ?? end + 1
      }
      let start = end
      while (text[start - 1] === " " || text[start - 1] === "\t") start--
      if (holdsDirective && start < end) removed.push([start, end])
    },
    leaveNode() {
      // Nothing to do on the way up.
    },
  })
  if (removed.length === 0) return undefined
  let result = ""
  let copied = 0
  for (const [start, end] of removed) {
    result += text.slice(copied, start)
    copied = end
  }
  return result + text.slice(copied)
}

/**
 * Makes the directive as the printers read it. The whitespace that a directive
 * that is not closed takes, line breaks included, is part of it: mermaid.js
 * removes it with the directive (common.md, Where a directive is), so what
 * follows goes on the line of the directive, and the whitespace is printed as
 * written, except at the ends of lines after a word argument, where
 * `trimLineEndsAfterWordArguments` has left it out before the text is read. The
 * free text of an argument stops before a U+2028 or U+2029, which is no
 * whitespace to it: with the character printed as a space, the argument would
 * reach past it, and take the statements that follow, up to the next `}%%` or
 * the end of the text. Whitespace that runs to the end of the text joins
 * nothing, so there only what reaches its last U+2028 or U+2029 is part of the
 * directive.
 */
function extendDirective(
  text: string,
  directive: Token,
  directives: readonly Directive[],
): TriviaDirective {
  // The records are in source order, as the tokens are.
  const record =
    directives[
      findFirstIndex(
        directives,
        (candidate) => candidate.range[0] >= directive.range[0],
      )
    ]
  const isRecorded = record?.range[0] === directive.range[0]
  const closed = !isRecorded || record.closed
  const taken = isRecorded ? findTakenWhitespace(text, record) : undefined
  if (taken === undefined) {
    return { type: "Directive", range: directive.range, closed }
  }
  // Only the whitespace that the directive takes is searched: a search of the
  // whole text would read it once for each directive.
  const whitespace = text.slice(taken.start, taken.end)
  const stop = Math.max(
    whitespace.lastIndexOf("\u2028"),
    whitespace.lastIndexOf("\u2029"),
  )
  if (taken.runsToEnd && stop < 0) {
    return { type: "Directive", range: directive.range, closed }
  }
  const lastStop = taken.start + stop
  return {
    type: "Directive",
    range: [
      directive.range[0],
      taken.runsToEnd && stop >= 0 ? lastStop + 1 : taken.end,
    ],
    closed,
  }
}

/**
 * Whether a comment with the mark `%%` is a comment line in the sense of
 * mermaid.js (common.md, Comment lines): the first character after the `%%`
 * that is not part of a directive exists, is not `{`, and is not part of a
 * line terminator. A line with only `%%`, and one that starts with `%%{`
 * without being a directive, are comments of the tree (common.md, Comment
 * lines, and diagrams/class.md) that mermaid.js does not remove with the
 * comment lines.
 */
export function isCommentLine(
  text: string,
  root: Root,
  comment: Pick<Comment, "mark" | "range">,
): boolean {
  if (comment.mark !== "%%") return false
  const next = commentWithoutDirectives(text, root, comment)[2]
  return next !== undefined && next !== "{" && next !== "\r" && next !== "\n"
}

/** The comment, including its mark, after directive removal (common.md, Comment lines). */
export function commentWithoutDirectives(
  text: string,
  root: Root,
  comment: Pick<Comment, "range">,
): string {
  const [start, end] = comment.range
  let withoutDirectives = ""
  let position = start
  // The directives are in source order, so those inside the comment are found
  // from the first one that starts in it, not by reading the whole list.
  const { directives } = root
  for (
    let index = findFirstIndex(
      directives,
      (directive) => directive.range[0] >= start,
    );
    index < directives.length && directives[index].range[0] < end;
    index++
  ) {
    const directive = directives[index]
    if (end < directive.range[1]) continue
    withoutDirectives += text.slice(position, directive.range[0])
    position = Math.min(
      end,
      findTakenWhitespace(text, directive)?.end ?? directive.range[1],
    )
  }
  return withoutDirectives + text.slice(position, end)
}

/** The comment regions of a text: all of them, and those that join lines. */
interface CommentRegions {
  readonly all: readonly Range[]
  readonly joining: readonly JoiningRegion[]
  /**
   * The comment lines after a `#` comment that join nothing, since what follows
   * them can stand apart from that comment (see `splitAfterHashComments`).
   */
  readonly apart: ReadonlySet<Comment>
}

/**
 * The diagram types in which a `;` separates statements: a `;` that ends the
 * text stands for no statement there, and the printer drops it unless it is
 * kept for another reason (docs/flowchart.md, Semicolons). In every other type
 * a `;` is text or a statement of its own.
 */
export const diagramBodiesWithSeparatingSemicolons: ReadonlySet<string> =
  new Set([
    "FlowchartDiagram",
    "AgentflowDiagram",
    "SequenceDiagram",
    "QuadrantDiagram",
    "XychartDiagram",
  ])

/**
 * Whether the physical line that starts at `offset` holds a `;` outside the
 * directives. mermaid.js removes a directive before it reads the text, so a `;`
 * in one is no `;` of the line.
 */
function holdsSemicolonOnLine(
  text: string,
  offset: number,
  directiveRanges: readonly Range[],
): boolean {
  const lineFeed = text.indexOf("\n", offset)
  const lineEnd = lineFeed === -1 ? text.length : lineFeed
  for (
    let at = text.indexOf(";", offset);
    at !== -1 && at < lineEnd;
    at = text.indexOf(";", at + 1)
  ) {
    if (findCoveringRange(directiveRanges, at) === undefined) return true
  }
  return false
}

/**
 * Where the text that the lexer reads ends: after the last character that is no
 * whitespace and lies in none of the `regions` that are not read, and, with
 * `skipsSemicolons`, no `;`.
 */
function findReadEnd(
  text: string,
  regions: readonly Range[],
  skipsSemicolons: boolean,
): number {
  let offset = text.length
  while (offset > 0) {
    if (
      isWhitespace(text[offset - 1]) ||
      (skipsSemicolons && text[offset - 1] === ";")
    ) {
      offset--
      continue
    }
    const region = findCoveringRange(regions, offset - 1)
    if (region === undefined) break
    offset = region[0]
  }
  return offset
}

/**
 * Where the names and the values of a tree stand, in source order: the ranges
 * of the nodes that hold no other node, the diagram itself not counted.
 */
export function findTextRanges(root: Root): readonly Range[] {
  const found: Range[] = []
  let entered: Node | undefined
  traverseNodes(root, {
    enterNode(node) {
      entered = node
    },
    leaveNode(node) {
      if (node === entered && node !== root.body) found.push(node.range)
    },
  })
  return found.sort((a, b) => a[0] - b[0] || a[1] - b[1])
}

/**
 * The range among `ranges` that holds the whole of `region` and something on
 * both sides of it.
 */
function findRangeHolding(
  ranges: readonly Range[],
  region: JoiningRegion,
): Range | undefined {
  const range = findRangeAround(ranges, region.start - 1)
  return range !== undefined && region.end < range[1] ? range : undefined
}

/**
 * The range that holds `offset` among `ranges`, which do not overlap and stand
 * in the order of their starts.
 */
export function findRangeAround(
  ranges: readonly Range[],
  offset: number,
): Range | undefined {
  const range = ranges[findFirstIndex(ranges, ([from]) => from > offset) - 1]
  return range !== undefined && offset < range[1] ? range : undefined
}

/**
 * The ranges of the nodes of the tree that `isListed` picks, in the order of
 * their starts.
 */
function findNodeRanges(
  root: Root,
  isListed: (type: string) => boolean,
): readonly Range[] {
  const found: Range[] = []
  traverseNodes(root, {
    enterNode(node) {
      if (isListed(node.type)) found.push(node.range)
    },
    leaveNode() {
      // Nothing to do on the way up.
    },
  })
  return found.sort((a, b) => a[0] - b[0])
}

/**
 * Whether the line that ends before `regionStart` stays as written together with
 * the directive lines that follow its comment line (see `findCommentRegions`).
 * A comment line goes to a line of its own past such lines only in a block
 * diagram, and in a flowchart or a class diagram after a line that ends with no
 * literal, and never after a line that holds a `;` (docs/block.md, Line
 * separators). In a state diagram the directive lines are never text
 * (docs/state.md, Line separators). Elsewhere the line and what follows it stay
 * as written.
 */
function keepsDirectiveLines(
  text: string,
  root: Root,
  literalRanges: readonly Range[],
  regionStart: number,
): boolean {
  if (root.body.type === "StateDiagram") return false
  let index = findFirstIndex(
    root.tokens,
    (candidate) => candidate.range[0] >= regionStart,
  )
  do index--
  while (root.tokens[index]?.type === "Directive")
  const token = root.tokens[index]
  if (token === undefined) return true
  const lineStart = text.lastIndexOf("\n", token.range[0]) + 1
  if (text.slice(lineStart, regionStart).includes(";")) return true
  switch (root.body.type) {
    case "BlockDiagram":
      return false
    case "ClassDiagram":
    case "FlowchartDiagram":
      return findCoveringRange(literalRanges, token.range[0]) !== undefined
    default:
      return true
  }
}

/**
 * The diagram types that put a comment line after U+2028 or U+2029 on a line of
 * its own where an empty line follows it (docs/compatibility.md, A comment line
 * after U+2028 or U+2029).
 */
const diagramBodiesWithOwnCommentLines = new Set<Root["body"]["type"]>([
  "BlockDiagram",
  "ClassDiagram",
  "FlowchartDiagram",
])

/**
 * The diagram types whose title and accessibility lines end at a line break, so
 * that a comment line after U+2028 or U+2029 on one of them joins nothing where
 * the line after it holds no text (docs/compatibility.md, A comment line after
 * U+2028 or U+2029).
 */
const diagramBodiesWithEndedValueLines = new Set<Root["body"]["type"]>([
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

/**
 * Finds the comment regions (see `JoiningRegion`), and those that join lines.
 *
 * The region of a comment starts at the earliest comment start from which
 * only whitespace and directives lead to the `%%` (common.md, Comment): a
 * comment start is the start of the text, or the position right after a line
 * terminator, U+2028, or U+2029 that is not part of a directive. Whitespace is
 * no node of the tree, so it is read from the text here, and only here.
 */
function findCommentRegions(
  text: string,
  root: Root,
  directiveRanges: readonly Range[],
): CommentRegions {
  const directiveStartByEnd = new Map(
    directiveRanges.map((range) => [range[1], range[0]]),
  )
  const directiveEndByStart = new Map(
    directiveRanges.map((range) => [range[0], range[1]]),
  )

  /** Whether the character at `offset` lies in a directive. */
  function isInDirective(offset: number): boolean {
    return findCoveringRange(directiveRanges, offset) !== undefined
  }

  /** Whether a comment may start at `offset`. */
  function isCommentStart(offset: number): boolean {
    if (offset === 0) return true
    const before = text[offset - 1]
    const endsLine =
      before === "\n" ||
      (before === "\r" && text[offset] !== "\n") ||
      before === "\u2028" ||
      before === "\u2029"
    return endsLine && !isInDirective(offset - 1)
  }

  /** The earliest comment start from which only whitespace and directives lead to `offset`. */
  function findRegionStart(offset: number): number | undefined {
    let limit = offset
    for (;;) {
      const directiveStart = directiveStartByEnd.get(limit)
      if (directiveStart !== undefined) {
        limit = directiveStart
      } else if (limit > 0 && isWhitespace(text[limit - 1])) {
        limit--
      } else {
        break
      }
    }
    let position = limit
    while (position <= offset) {
      if (isCommentStart(position)) return position
      position = directiveEndByStart.get(position) ?? position + 1
    }
    return undefined
  }

  /** Whether text, which is no whitespace or directive, starts the line at `offset`. */
  function holdsTextOnLine(offset: number): boolean {
    let position = offset
    while (position < text.length) {
      const directiveEnd = directiveEndByStart.get(position)
      if (directiveEnd !== undefined) {
        position = directiveEnd
        continue
      }
      const character = text[position]
      if (character === "\n" || character === "\r") return false
      if (!isWhitespace(character)) return true
      position++
    }
    return false
  }

  const all: Range[] = []
  const regions: Pick<JoiningRegion, "comment" | "start" | "end">[] = []
  let previousEnd = -1
  for (const comment of root.comments) {
    if (!isCommentLine(text, root, comment)) continue
    const start = findRegionStart(comment.range[0])
    if (start === undefined) continue
    const end =
      comment.range[1] + lineTerminatorLengthAt(text, comment.range[1])
    all.push([start, end])
    const joins =
      text[start - 1] === "\u2028" ||
      text[start - 1] === "\u2029" ||
      start === previousEnd
    if (!joins) continue
    previousEnd = end
    regions.push({ comment, start, end })
  }
  // What follows a region is decided here, for both questions that
  // `JoiningRegion` asks: whether the lexer reads anything after it
  // (`hasTextAfter`, from where the text read ends) and whether the line right
  // after it holds text (`joinsText`). The `;` that end the text stand for no
  // statement in a diagram where a `;` separates statements, and the printer
  // drops them, except one on the line that follows the region, which stays
  // with the line that the region joins
  // (docs/flowchart.md, Semicolons).

  /** Whether text follows a region where the lexer reads without `removed`. */
  function followsText(removed: readonly Range[]) {
    const readEnd = findReadEnd(text, removed, false)
    const statementEnd = diagramBodiesWithSeparatingSemicolons.has(
      root.body.type,
    )
      ? findReadEnd(text, removed, true)
      : readEnd
    return (region: { readonly end: number }) =>
      region.end < statementEnd ||
      (region.end < readEnd &&
        holdsSemicolonOnLine(text, region.end, directiveRanges))
  }

  // mermaid.js removes the directives too, so directive lines are no text. They
  // count where the line before the region stays as written with them (see
  // `keepsDirectiveLines`).
  const followsTextOrDirective = followsText(all)
  const followsReadText = followsText(
    [...all, ...directiveRanges].sort((a, b) => a[0] - b[0]),
  )
  // Both lists are collected once for all regions. The literal nodes are the
  // values that the tree holds as written text, such as the value of a style or
  // the text of a title; names are not among them.
  const literalRanges =
    regions.length === 0
      ? []
      : findNodeRanges(root, (type) => type.endsWith("Literal"))
  const nodeRanges =
    regions.length === 0 ? [] : findNodeRanges(root, () => true)
  const valueLineRanges =
    regions.length === 0 ||
    !diagramBodiesWithEndedValueLines.has(root.body.type)
      ? []
      : findNodeRanges(
          root,
          (type) =>
            type.endsWith("TitleStatement") ||
            type.endsWith("AccDescrStatement"),
        )

  /**
   * Whether the region starts on the line of a title or an accessibility line:
   * in the statement, or after it, past the comments of the line.
   */
  function startsOnValueLine(start: number): boolean {
    return valueLineRanges.some(
      ([from, to]) =>
        from < start && (start <= to || !text.slice(to, start).includes("\n")),
    )
  }

  /**
   * Whether an empty line follows the region, past the directive lines where
   * they are no text, on a line that no `;` keeps: the comment line then goes
   * to a line of its own (docs/compatibility.md, A comment line after U+2028 or
   * U+2029). Where the line before the region ends with a literal, which is
   * where directive lines are text, a line of spaces or tabs is no empty line.
   */
  function precedesEmptyLine(
    region: { readonly start: number; readonly end: number },
    directivesAreText: boolean,
  ): boolean {
    const lineStart = text.lastIndexOf("\n", region.start - 1) + 1
    if (text.slice(lineStart, region.start).includes(";")) return false
    // A header and a statement that goes on past the comment line stay as
    // written (docs/flowchart.md, Multi-line statements).
    if (opensAcross(lineStart, region)) return false
    let from = region.end
    for (;;) {
      const lineEnd = text.indexOf("\n", from)
      if (lineEnd < 0) return false
      let offset = from
      let directives = 0
      while (offset < lineEnd) {
        const directiveEnd = directiveEndByStart.get(offset)
        if (directiveEnd !== undefined) {
          offset = directiveEnd
          directives++
          continue
        }
        // mermaid.js reads any other character, such as U+00A0, as part of
        // the value that the line before the region ends with, and it reads
        // spaces and tabs as part of a literal.
        const character = text[offset]
        const isBlank =
          character === "\r" ||
          (!directivesAreText && (character === " " || character === "\t"))
        if (!isBlank) return false
        offset++
      }
      if (directives === 0) return true
      if (directivesAreText) return false
      from = offset + 1
    }
  }

  /** Whether a node that starts on the line of the region goes on past it. */
  function opensAcross(
    lineStart: number,
    region: { readonly start: number; readonly end: number },
  ): boolean {
    let index = findFirstIndex(nodeRanges, (range) => range[0] >= lineStart)
    for (; nodeRanges[index]?.[0] < region.start; index++)
      if (nodeRanges[index][1] > region.end) return true
    return false
  }

  const joining: JoiningRegion[] = regions.map((region) => {
    const directivesAreText = keepsDirectiveLines(
      text,
      root,
      literalRanges,
      region.start,
    )
    const follows = directivesAreText ? followsTextOrDirective : followsReadText
    const joinsText = holdsTextOnLine(region.end)
    return {
      ...region,
      hasTextAfter:
        follows(region) &&
        !(
          diagramBodiesWithOwnCommentLines.has(root.body.type) &&
          precedesEmptyLine(region, directivesAreText)
        ),
      joinsText,
    }
  })
  // Regions that touch are removed together: text follows all of them, and the
  // last one decides, not the next comment line, which is removed too.
  for (let index = joining.length - 2; index >= 0; index--) {
    const [region, next] = [joining[index], joining[index + 1]]
    if (next.start === region.end)
      joining[index] = {
        ...region,
        hasTextAfter: next.hasTextAfter,
        joinsText: next.joinsText,
      }
  }

  /**
   * Whether the lines right after `offset` that hold no statement hold two
   * directives with whitespace between them on a line, in a diagram that
   * rejects such a line of its own, where that whitespace is the indentation of
   * a node that is not there: a treemap and a treeView where no statement
   * follows, and a treeView of box lines wherever it stands.
   */
  function leavesRejectedDirectiveLine(offset: number): boolean {
    if (
      root.body.type !== "TreemapDiagram" &&
      root.body.type !== "TreeviewDiagram"
    )
      return false
    const comments = new Map(root.comments.map(({ range }) => range))
    let directiveEnd: number | undefined
    let spaced = false
    let rejected = false
    let position = offset
    while (position < text.length) {
      const next = directiveEndByStart.get(position) ?? comments.get(position)
      if (next !== undefined) {
        if (directiveEndByStart.has(position)) {
          rejected ||= spaced && directiveEnd !== undefined
          directiveEnd = next
          spaced = false
        }
        position = next
        continue
      }
      const character = text[position]
      if (character === "\n" || character === "\r") directiveEnd = undefined
      // A treeView reads the whole text as box lines where one of them holds a
      // box character (diagrams/treeview.md, Box mode).
      else if (!isWhitespace(character)) return rejected && isBoxMode()
      else spaced = true
      position++
    }
    return rejected
  }

  let boxMode: boolean | undefined

  /**
   * Whether a treeView is read as box lines: a line after the header is one,
   * once the comments and directives are removed (diagrams/treeview.md, Scope
   * and mode). `treeviewBoxMode` reads the same from the regions made here.
   */
  function isBoxMode(): boolean {
    boxMode ??= root.body.type === "TreeviewDiagram" && holdsBoxLine()
    return boxMode
  }

  /** Whether a line after the one that the diagram starts on is a box line. */
  function holdsBoxLine(): boolean {
    const removed = [
      ...directiveRanges,
      ...regions.map(({ start, end }): Range => [start, end]),
    ].sort((a, b) => a[0] - b[0])
    let read = ""
    let position = root.body.range[0]
    for (const [from, to] of removed) {
      if (from > position) read += text.slice(position, from)
      position = Math.max(position, to)
    }
    read += text.slice(position)
    return read.split("\n").slice(1).some(isBoxLine)
  }

  /** Marks the regions where a flowchart statement goes on over lines. */
  function markContinuedStatements(found: JoiningRegion[]): void {
    const statements = findNodeRanges(
      root,
      (type) => type === "FlowchartVertexStatement",
    )
    const arrows = findNodeRanges(
      root,
      (type) => type === "FlowchartArrow" || type === "FlowchartOpeningArrow",
    )
    // A statement can go on right before an arrow and right after one. Before
    // the id of a link and after the label after an arrow it cannot.
    const starts = new Set(arrows.map(([start]) => start))
    const ends = new Set(arrows.map(([, end]) => end))
    // The comments and directives beside a region are no part of its place.
    const read = root.tokens.filter(
      (token) => token.type !== "Directive" && token.value.trim() !== "",
    )
    for (const [index, region] of found.entries()) {
      const next =
        read[findFirstIndex(read, (token) => token.range[0] >= region.end)]
      const previous =
        read[findFirstIndex(read, (token) => token.range[1] > region.start) - 1]
      if (
        (starts.has(next?.range[0] ?? -1) ||
          ends.has(previous?.range[1] ?? -1)) &&
        findCoveringRange(statements, region.start, region.end) !== undefined
      )
        found[index] = {
          ...region,
          hasTextAfter: false,
          continuesStatement: true,
        }
    }
  }

  // A title or an accessibility line ends at a line break, so the regions that
  // start on one join nothing where no text follows them (see
  // `diagramBodiesWithEndedValueLines`).
  for (let first = 0; first < joining.length;) {
    let last = first
    while (joining[last + 1]?.start === joining[last].end) last++
    if (
      !joining[last].joinsText &&
      startsOnValueLine(joining[first].start) &&
      !leavesRejectedDirectiveLine(joining[last].end)
    )
      for (let index = first; index <= last; index++)
        joining[index] = {
          ...joining[index],
          hasTextAfter: false,
          endsValueLine: true,
        }
    first = last + 1
  }
  if (regions.length > 0 && root.body.type === "FlowchartDiagram")
    markContinuedStatements(joining)
  const texts = joining.length > 0 ? findTextRanges(root) : []
  // The interior of a description block has a layout of its own, which keeps
  // what the region joins.
  const descriptionBlocks =
    joining.length > 0
      ? findNodeRanges(root, (type) => type.endsWith("AccDescrBlockStatement"))
      : []
  for (const [index, region] of joining.entries()) {
    if (!region.hasTextAfter) continue
    if (findRangeHolding(descriptionBlocks, region) !== undefined) continue
    const insideText = findRangeHolding(texts, region)
    if (insideText !== undefined) joining[index] = { ...region, insideText }
  }
  const apart = new Set<Comment>()
  if (root.body.type === "StateDiagram") splitAfterHashComments(joining)
  return { all, joining, apart }

  /**
   * A `#` comment is read to the next line feed, so the regions that touch
   * after one join the next line to it. Where the lines can stand apart, the
   * comment lines join nothing (docs/state.md, Line separators).
   */
  function splitAfterHashComments(found: JoiningRegion[]) {
    // Where only closed directives and whitespace follow to the end of the text.
    const readEnd = findReadEnd(
      text,
      root.directives
        .filter((directive) => directive.closed)
        .map((directive) => directive.range),
      false,
    )
    for (let first = 0; first < found.length;) {
      let last = first
      while (found[last + 1]?.start === found[last].end) last++
      const { comment, start } = found[first]
      const before =
        root.comments[
          findFirstIndex(
            root.comments,
            (other) => other.range[0] >= comment.range[0],
          ) - 1
        ]
      if (
        before?.mark === "#" &&
        startsReadLine(before.range[0]) &&
        // Nothing but whitespace and directives stands between it and the
        // comment lines.
        holdsOnlyWhitespaceAndDirectives(
          text,
          directiveRanges,
          before.range[1],
          start,
        ) &&
        canStandApart(found[last].end, readEnd)
      ) {
        for (let index = first; index <= last; index++) {
          found[index] = { ...found[index], hasTextAfter: false }
          apart.add(found[index].comment)
        }
      }
      first = last + 1
    }
  }

  /**
   * Whether only whitespace and directives stand before `offset` on the line
   * that mermaid.js reads: a U+2028 or U+2029 does not end that line, and a line
   * break inside a directive is removed with it.
   */
  function startsReadLine(offset: number): boolean {
    let position = offset
    while (position > 0) {
      const directive = findCoveringRange(directiveRanges, position - 1)
      if (directive !== undefined) {
        position = directive[0]
        continue
      }
      const character = text[position - 1]
      if (character === "\n" || character === "\r") return true
      if (!isWhitespace(character)) return false
      position--
    }
    return true
  }

  /**
   * Whether what starts at `offset`, the start of a line, can stand apart from
   * a `#` comment: a `#` comment with no `direction`, `;`, `%%`, U+2028, or
   * U+2029, or nothing but closed directives and whitespace up to the end of
   * the text. A line that holds one of them could be read as a direction line or
   * another statement once it is apart.
   */
  function canStandApart(offset: number, readEnd: number): boolean {
    const lineFeed = text.indexOf("\n", offset)
    const line = text
      .slice(offset, lineFeed < 0 ? text.length : lineFeed)
      .trimStart()
      .toLowerCase()
    if (
      line.startsWith("#") &&
      ["direction", ";", "%%", "\u2028", "\u2029"].every(
        (word) => !line.includes(word),
      )
    )
      return true
    return readEnd <= offset
  }
}

/**
 * The ranges that mermaid.js removes before the lexer reads the text (see
 * `Source.removed`), merged into ranges in source order that do not touch.
 * The whitespace that a directive that is not closed takes is removed with
 * it, although the tree leaves it outside the directive (ast.md, Directive).
 */
function findRemovedRanges(
  text: string,
  root: Root,
  commentRegions: readonly Range[],
  ignoredSemicolons: ReadonlySet<number>,
): {
  readonly all: readonly Range[]
  readonly beforeLineRule: readonly Range[]
} {
  const found: Range[] = [...commentRegions]
  // The frontmatter is not part of the text that the lexer reads (common.md,
  // Reading a source), and a directive is found everywhere after it, also in a
  // comment that the lexer of the diagram reads itself.
  if (root.frontmatter !== null) found.push(root.frontmatter.range)
  for (const directive of root.directives) {
    found.push([
      directive.range[0],
      findTakenWhitespace(text, directive)?.end ?? directive.range[1],
    ])
  }
  const beforeLineRule = mergeRanges(found)
  for (const offset of ignoredSemicolons) found.push([offset, offset + 1])
  return { all: mergeRanges(found), beforeLineRule }
}

/** The ranges in source order, with the ranges that overlap or touch merged. */
export function mergeRanges(ranges: readonly Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const merged: Range[] = []
  for (const range of sorted) {
    const last = merged[merged.length - 1]
    if (last !== undefined && range[0] <= last[1]) {
      merged[merged.length - 1] = [last[0], Math.max(last[1], range[1])]
    } else {
      merged.push(range)
    }
  }
  return merged
}

/**
 * The offsets of the line feeds that mermaid.js does not read as line ends:
 * the ones that a joining region removes, and the ones in the whitespace that
 * a directive that is not closed takes (see `findTakenWhitespace`), so that
 * the next line goes on the line of the directive. Whitespace that runs to
 * the end of the text joins nothing.
 */
function findRemovedLineFeeds(
  text: string,
  root: Root,
  regions: readonly JoiningRegion[],
): ReadonlySet<number> {
  const removed = new Set<number>()
  for (const region of regions) {
    if (!region.hasTextAfter) continue
    for (let offset = region.start; offset < region.end; offset++) {
      if (text[offset] === "\n") removed.add(offset)
    }
  }
  for (const directive of root.directives) {
    const taken = findTakenWhitespace(text, directive)
    if (taken === undefined || taken.runsToEnd) continue
    for (let offset = taken.start; offset < taken.end; offset++) {
      if (text[offset] === "\n") removed.add(offset)
    }
  }
  return removed
}

/**
 * Makes the printing context of a parsed document.
 * `keepsCommentLines` disables the regions made by common comment removal;
 * the selected diagram's text rules decide whether that removal applies.
 */
export function createSource(
  text: string,
  root: Root,
  keepsCommentLines = false,
  keepsWrittenQuotes = false,
  quoteMarks?: QuoteMarks,
  keepsOpenYaml = false,
): Source {
  const directiveTokens = root.tokens.filter(
    (token) => token.type === "Directive",
  )
  // The tokens, the comments, and the records of the directives are in source
  // order and do not overlap, so they are searched with `findFirstIndex` and
  // `findCoveringRange`, not scanned for each directive and comment.
  // A directive takes the whitespace after it when it is not closed, so a
  // U+2028 or U+2029 in that whitespace is no comment start (common.md,
  // Comment lines).
  const extendedDirectives = directiveTokens.map((token) =>
    extendDirective(text, token, root.directives),
  )
  const directiveRanges = extendedDirectives.map((directive) => directive.range)
  const commentRegions: CommentRegions = keepsCommentLines
    ? { all: [], joining: [], apart: new Set() }
    : findCommentRegions(text, root, directiveRanges)
  const comments = joinCommentFragments(
    text,
    root,
    directiveRanges,
    commentRegions.apart,
  )
  const commentRanges = comments.map((comment) => comment.range)
  const joiningRegions = commentRegions.joining
  const ignoredSemicolons = new Set(
    root.tokens
      .filter((token) => token.type === "IgnoredSemicolon")
      .map((token) => token.range[0]),
  )
  const directives = extendedDirectives.filter(
    (directive) =>
      findCoveringRange(
        commentRanges,
        directive.range[0],
        directive.range[1],
      ) === undefined,
  )
  const trivia = [...comments, ...directives].sort(
    (a, b) => a.range[0] - b.range[0],
  )
  const removed = findRemovedRanges(
    text,
    root,
    commentRegions.all,
    ignoredSemicolons,
  )
  return {
    text,
    root,
    keepsWrittenQuotes,
    keepsOpenYaml,
    quoteMarks,
    trivia,
    blankStretches: findBlankStretches(text, trivia),
    ignoredSemicolons,
    removed: removed.all,
    removedBeforeLineRule: removed.beforeLineRule,
    joiningRegions,
    commentRegions: commentRegions.all,
    removedLineFeeds: findRemovedLineFeeds(text, root, joiningRegions),
    commentsEndAtLineSeparators:
      root.body.type === "MindmapDiagram" ||
      root.body.type === "IshikawaDiagram",
  }
}

/** The stretches of whitespace and `trivia` (see `Source.blankStretches`). */
function findBlankStretches(
  text: string,
  trivia: readonly Trivia[],
): readonly Range[] {
  const stretches: [number, number][] = []
  let next = 0
  let position = 0
  while (position < text.length) {
    const item = trivia[next]
    let end: number
    if (item !== undefined && item.range[0] <= position) {
      next++
      end = Math.max(position, item.range[1])
    } else if (isWhitespace(text[position])) {
      end = position + 1
    } else {
      position++
      continue
    }
    const last = stretches.at(-1)
    if (last?.[1] === position) last[1] = end
    else stretches.push([position, end])
    position = end
  }
  return stretches
}

/**
 * Returns the token that starts at `offset`, or `undefined`.
 */
export function findTokenStartingAt(
  source: Source,
  offset: number,
): Token | undefined {
  const index = findFirstIndex(
    source.root.tokens,
    (token) => token.range[0] >= offset,
  )
  const token = source.root.tokens[index]
  return token?.range[0] === offset ? token : undefined
}

/**
 * Returns the last token that ends at or before `offset`, or `undefined`.
 */
export function findTokenEndingBefore(
  source: Source,
  offset: number,
): Token | undefined {
  const index = findFirstIndex(
    source.root.tokens,
    (token) => token.range[1] > offset,
  )
  return source.root.tokens[index - 1]
}

/**
 * Returns the first token that starts at or after `offset` and may belong to
 * the structure of a node, or `undefined`.
 *
 * The printers look for the tokens that the structure of a node implies,
 * such as the bracket that closes a shape (see `isStructural`).
 */
export function findStructuralToken(
  source: Source,
  offset: number,
): Token | undefined {
  const { tokens } = source.root
  let index = findFirstIndex(tokens, (token) => token.range[0] >= offset)
  while (index < tokens.length && !isStructural(source, tokens[index])) {
    index++
  }
  return tokens[index]
}

/**
 * Returns the last token that ends at or before `offset` and may belong to
 * the structure of a node, or `undefined` (see `findStructuralToken`).
 */
export function findStructuralTokenEndingBefore(
  source: Source,
  offset: number,
): Token | undefined {
  const { tokens } = source.root
  let index = findFirstIndex(tokens, (token) => token.range[1] > offset) - 1
  while (index >= 0 && !isStructural(source, tokens[index])) index--
  return tokens[index]
}

/**
 * Whether a token may belong to the structure of a node: a token of the
 * diagram text that is not a `Directive` token, which may lie between any
 * two tokens, as in `A%%{init: {}}%%-->B`, and not a `;`, which separates
 * statements or is ignored within one, and may also lie between any two
 * tokens, as in `A[style:#x] e;@-->B` (ast.md, Tokens). An `Identifier`
 * token of the text `;` is neither: in a block diagram a `;` is a character
 * of an id, and `;` alone is an id. The tokens of the frontmatter are not of
 * the diagram text: its delimiters are `---` punctuators, as an arrow of a
 * flowchart link may be, so they are told apart by the range of the
 * frontmatter, not by their kind or value.
 */
export function isStructural(source: Source, token: Token): boolean {
  const { frontmatter } = source.root
  const inFrontmatter =
    frontmatter !== null &&
    frontmatter.range[0] <= token.range[0] &&
    token.range[1] <= frontmatter.range[1]
  return (
    !inFrontmatter &&
    token.type !== "Directive" &&
    (token.value !== ";" || token.type === "Identifier")
  )
}

/**
 * Returns the tokens that start in `[start, end)`.
 */
export function findTokensBetween(
  source: Source,
  start: number,
  end: number,
): readonly Token[] {
  const first = findFirstIndex(
    source.root.tokens,
    (token) => token.range[0] >= start,
  )
  const afterLast = findFirstIndex(
    source.root.tokens,
    (token) => token.range[0] >= end,
  )
  return source.root.tokens.slice(first, afterLast)
}

/**
 * Returns the comments and directives that start in `[start, end)`.
 */
export function findTriviaBetween(
  source: Source,
  start: number,
  end: number,
): readonly Trivia[] {
  const first = findFirstIndex(source.trivia, (item) => item.range[0] >= start)
  const afterLast = findFirstIndex(
    source.trivia,
    (item) => item.range[0] >= end,
  )
  return source.trivia.slice(first, afterLast)
}

/**
 * The ranges of the directives that start in `[start, end)`, also those that a
 * comment or a token holds, which `findTriviaBetween` leaves out (see
 * `findClosedDirectiveRangeStartingAt`).
 */
export function findDirectiveRangesBetween(
  source: Source,
  start: number,
  end: number,
): Range[] {
  const { directives } = source.root
  const ranges: Range[] = []
  for (
    let index = findFirstIndex(
      directives,
      (directive) => directive.range[0] >= start,
    );
    index < directives.length && directives[index].range[0] < end;
    index++
  ) {
    ranges.push(directives[index].range)
  }
  return ranges
}

/**
 * The range of the directive that the character at `offset` lies in, also of one
 * that a comment or a token holds (see `findDirectiveRangesBetween`).
 */
export function findDirectiveRangeAt(
  source: Source,
  offset: number,
): Range | undefined {
  const { directives } = source.root
  const directive =
    directives[
      findFirstIndex(directives, (candidate) => candidate.range[1] > offset)
    ]
  return directive !== undefined && directive.range[0] <= offset
    ? directive.range
    : undefined
}

/**
 * The first offset from `from` on where `character` stands outside every
 * directive, or the length of the text. mermaid.js removes a directive before
 * it reads the text, so a line break in one ends no line, and the line rule
 * reads no `;` in one (common.md, Where a directive is).
 */
export function indexOutsideDirectives(
  source: Source,
  character: "\n" | ";",
  from: number,
): number {
  let index = source.text.indexOf(character, from)
  while (index !== -1) {
    const directive = findDirectiveRangeAt(source, index)
    if (directive === undefined) return index
    index = source.text.indexOf(character, directive[1])
  }
  return source.text.length
}

/**
 * The range of the directive that ends at `offset`, also one that a comment or
 * a token holds, which `findDirectiveEndingAt` leaves out (see
 * `findDirectiveRangesBetween`), and one that is not closed, which
 * `findClosedDirectiveRangeEndingAt` leaves out. A directive that is not closed
 * ends before a U+2028 or U+2029 that it takes as whitespace, so a `;` can
 * follow it, and it is removed before the line rule reads the text like a
 * closed one: in `title a   b style:#x ; %%{x A`, U+2028, and `;` the two `;`
 * are next to each other for the rule (see `isNextToSemicolon` and
 * docs/compatibility.md, A line that a `;` ends).
 */
export function findDirectiveRangeEndingAt(
  source: Source,
  offset: number,
): Range | undefined {
  const { directives } = source.root
  const directive =
    directives[
      findFirstIndex(directives, (candidate) => candidate.range[1] >= offset)
    ]
  return directive !== undefined && directive.range[1] === offset
    ? directive.range
    : undefined
}

/**
 * Whether `[start, end)` holds a comment, or a directive that is not part of
 * the directives at its end: directives that follow each other with spaces and
 * tabs only between them, the last of them followed by spaces and tabs only up
 * to `end`. That is the end of a title read to the end of its line, whose last
 * things are directives. `isBlank` says which characters are the blanks.
 */
export function hasTriviaBesidesTrailingDirectives(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): boolean {
  let position = end
  const trivia = findTriviaBetween(source, start, end)
  for (let index = trivia.length - 1; index >= 0; index--) {
    const item = trivia[index]
    if (
      item.type !== "Directive" ||
      ![...source.text.slice(item.range[1], position)].every(isBlank)
    )
      return true
    position = item.range[0]
  }
  return false
}

/**
 * Whether the keyword of the diagram ends at `offset`. Diagram detection reads
 * the text before the `;` that the line rule ignores is removed, so such a `;`
 * against the keyword is no whitespace after it (docs/cynefin.md,
 * Semicolons).
 */
export function isDiagramKeywordEnd(source: Source, offset: number): boolean {
  return (
    source.root.tokens.find((token) => token.type === "Keyword")?.range[1] ===
    offset
  )
}

/**
 * The offset after the run of `;` that the line rule ignores and that begins at
 * `offset`: `offset` itself where none does. Such a `;` is a token of its own,
 * so it does not hide the line separator that follows a comment
 * (docs/mindmap.md and docs/ishikawa.md, Line separators); this is the one
 * place that skips it.
 */
export function skipIgnoredSemicolons(source: Source, offset: number): number {
  let end = offset
  while (source.ignoredSemicolons.has(end)) end++
  return end
}

/** A diagram comment, and the offset where its line ends. */
interface CommentLineEnd {
  readonly offset: number
  readonly comment: TriviaComment
}

const commentLineEndsBySource = new WeakMap<Source, readonly CommentLineEnd[]>()

/**
 * Where the line of each comment ends, in source order: after its text and the
 * `;` that the line rule ignores right after it (see `skipIgnoredSemicolons`).
 * Found once per source, since the printers ask for it at every statement.
 */
export function findCommentLineEnds(source: Source): readonly CommentLineEnd[] {
  const cached = commentLineEndsBySource.get(source)
  if (cached !== undefined) return cached
  const ends: CommentLineEnd[] = []
  for (const item of source.trivia) {
    if (item.type === "Comment") {
      ends.push({
        offset: skipIgnoredSemicolons(source, item.range[1]),
        comment: item,
      })
    }
  }
  commentLineEndsBySource.set(source, ends)
  return ends
}

/**
 * The comment whose line ends at `offset` (see `findCommentLineEnds`), if
 * there is one.
 */
export function findCommentEndingAt(
  source: Source,
  offset: number,
): TriviaComment | undefined {
  const ends = findCommentLineEnds(source)
  const found = ends[findFirstIndex(ends, (end) => end.offset >= offset)]
  return found?.offset === offset ? found.comment : undefined
}

/**
 * The directive of the tree that starts at `offset`, if there is one. The
 * directives stand in source order, so a lookup costs no walk over them.
 */
export function findDirectiveStartingAt(
  source: Source,
  offset: number,
): Directive | undefined {
  const { directives } = source.root
  const index = findFirstIndex(directives, ({ range }) => range[0] >= offset)
  const directive = directives.at(index)
  return directive?.range[0] === offset ? directive : undefined
}

/**
 * The range of the closed directive that starts at `offset`, if there is one,
 * also one that a comment of the diagram holds (`title a style:#x;%%{y}%%` in a
 * user journey), which the trivia leave out.
 */
export function findClosedDirectiveRangeStartingAt(
  source: Source,
  offset: number,
): Range | undefined {
  const directive = findDirectiveStartingAt(source, offset)
  return directive?.closed ? directive.range : undefined
}

/**
 * The offset after the spaces, tabs, and closed directives that start at
 * `offset`.
 */
export function skipBlanksAndDirectives(
  source: Source,
  offset: number,
): number {
  let end = offset
  for (;;) {
    while (isSpaceOrTab(source.text[end])) end++
    const directive = findClosedDirectiveRangeStartingAt(source, end)
    if (directive === undefined) return end
    end = directive[1]
  }
}

/**
 * The range of the directive that starts at `offset`, closed or not, if there
 * is one, also one that a comment of the diagram holds (see
 * `findClosedDirectiveRangeStartingAt`).
 */
export function findDirectiveRangeStartingAt(
  source: Source,
  offset: number,
): Range | undefined {
  return findDirectiveStartingAt(source, offset)?.range
}

/**
 * The range of the closed directive that ends at `offset`, if there is one,
 * also one that a comment of the diagram holds (see
 * `findClosedDirectiveRangeStartingAt`).
 */
export function findClosedDirectiveRangeEndingAt(
  source: Source,
  offset: number,
): Range | undefined {
  const { directives } = source.root
  const index = findFirstIndex(directives, ({ range }) => range[1] >= offset)
  const directive = directives.at(index)
  return directive?.closed && directive.range[1] === offset
    ? directive.range
    : undefined
}

/** Whether `item` is a directive that ends with `}%%`. */
export function isClosedDirective(item: Trivia | undefined): boolean {
  return item?.type === "Directive" && item.closed
}

const hiddenFormsBySource = new WeakMap<Source, readonly Node[]>()

/**
 * The hidden forms that have the shape of a directive (`%%{!x}%%`,
 * `%%{}%%`), which are always closed: nodes of the tree, not directives.
 */
function findHiddenForms(source: Source): readonly Node[] {
  const found = hiddenFormsBySource.get(source)
  if (found !== undefined) return found
  const forms: Node[] = []
  traverseNodes(source.root.body, {
    enterNode: (node) => {
      if (isHiddenForm(node)) forms.push(node)
    },
    leaveNode: () => {
      // A form has no child, so nothing is read on the way back.
    },
  })
  hiddenFormsBySource.set(source, forms)
  return forms
}

/** Whether the node is a hidden form that has the shape of a directive. */
export function isHiddenForm(node: Node): boolean {
  return "kind" in node && node.kind === "directive"
}

/** The hidden form of a directive's shape that starts at `offset`, if any. */
export function findHiddenFormStartingAt(
  source: Source,
  offset: number,
): Node | undefined {
  const forms = findHiddenForms(source)
  const form = forms[findFirstIndex(forms, ({ range }) => range[0] >= offset)]
  return form?.range[0] === offset ? form : undefined
}

/** The hidden form of a directive's shape that ends at `offset`, if any. */
export function findHiddenFormEndingAt(
  source: Source,
  offset: number,
): Node | undefined {
  const forms = findHiddenForms(source)
  const form = forms[findFirstIndex(forms, ({ range }) => range[1] >= offset)]
  return form?.range[1] === offset ? form : undefined
}

/**
 * The closed directives that lie between `from` and `to`, which mermaid.js
 * removes before it reads the text.
 */
export function closedDirectivesBetween(
  source: Source,
  from: number,
  to: number,
): readonly Range[] {
  const { directives } = source.root
  const ranges: Range[] = []
  for (
    let index = findFirstIndex(directives, (item) => item.range[0] >= from);
    index < directives.length && directives[index].range[1] <= to;
    index++
  ) {
    if (directives[index].closed) ranges.push(directives[index].range)
  }
  return ranges
}

/** The text from `from` to `to` without the closed directives in it. */
export function withoutClosedDirectives(
  source: Source,
  from: number,
  to: number,
): string {
  let text = ""
  let position = from
  for (const [start, end] of closedDirectivesBetween(source, from, to)) {
    text += source.text.slice(position, start)
    position = end
  }
  return text + source.text.slice(position, to)
}

/** The directive that ends at `offset`, if there is one. */
export function findDirectiveEndingAt(
  source: Source,
  offset: number,
): Trivia | undefined {
  return findTriviaEndingAt(source, offset, "Directive")
}

/**
 * Where the directives that end at `end`, with the whitespace around them,
 * start.
 */
export function findDirectiveRunStart(source: Source, end: number): number {
  let start = end
  for (;;) {
    const directive = findDirectiveEndingAt(source, start)
    if (directive !== undefined) start = directive.range[0]
    else if (isWhitespace(source.text[start - 1] ?? "")) start--
    else return start
  }
}

/**
 * Whether the `;` at `offset` is in a comment or right after one, which holds
 * it: it then contributes nothing to the diagram (ast.md, Comment).
 */
export function isHeldByComment(source: Source, offset: number): boolean {
  return (
    findTriviaAt(source, offset)?.type === "Comment" ||
    findCommentEndingAt(source, offset + 1) !== undefined
  )
}

/** The trivia item containing `offset`, including its start but not its end. */
export function findTriviaAt(
  source: Source,
  offset: number,
): Trivia | undefined {
  const index = findFirstIndex(source.trivia, (item) => item.range[1] > offset)
  const item = source.trivia[index]
  return item !== undefined && item.range[0] <= offset ? item : undefined
}

/** The token containing `offset`, including its start but not its end. */
export function findTokenAt(source: Source, offset: number): Token | undefined {
  const { tokens } = source.root
  const index = findFirstIndex(tokens, (token) => token.range[1] > offset)
  const token = tokens[index]
  return token !== undefined && token.range[0] <= offset ? token : undefined
}

/** Skips whitespace, comments and directives forward from `offset`. */
export function findReadStart(source: Source, offset: number): number {
  return findCoveringRange(source.blankStretches, offset)?.[1] ?? offset
}

/**
 * Where the text before `offset` ends: skips whitespace, comments, directives,
 * and the characters that `isSkipped` tells backward from `offset`.
 */
export function findTextEndBefore(
  source: Source,
  offset: number,
  isSkipped: (offset: number) => boolean,
): number {
  let end = offset
  while (end > 0) {
    const stretch = findCoveringRange(source.blankStretches, end - 1)
    if (stretch !== undefined) end = stretch[0]
    else if (isSkipped(end - 1)) end--
    else break
  }
  return end
}

/** The first item of the requested kind ending at `offset`. */
function findTriviaEndingAt(
  source: Source,
  offset: number,
  type: Trivia["type"],
): Trivia | undefined {
  const first = findFirstIndex(source.trivia, (item) => item.range[1] >= offset)
  for (let index = first; index < source.trivia.length; index++) {
    const item = source.trivia[index]
    if (item.range[1] !== offset) break
    if (item.type === type) return item
  }
  return undefined
}

/** A range containing `[start, end)`, from disjoint ranges in source order. */
export function findCoveringRange(
  ranges: readonly Range[],
  start: number,
  end: number = start + 1,
): Range | undefined {
  const first = findFirstIndex(ranges, (range) => range[1] >= end)
  const range = ranges[first]
  return range !== undefined && range[0] <= start ? range : undefined
}

/**
 * Binary search over a list sorted so that `isAtOrAfter` is false for a
 * prefix and true for the rest: returns the index of the first element for
 * which it is true, or the length of the list. Range lookups recur for each
 * printed item; searching their ordered boundaries avoids whole-list scans.
 */
export function findFirstIndex<T>(
  list: readonly T[],
  isAtOrAfter: (element: T) => boolean,
): number {
  let low = 0
  let high = list.length
  while (low < high) {
    const middle = (low + high) >>> 1
    if (isAtOrAfter(list[middle])) high = middle
    else low = middle + 1
  }
  return low
}
