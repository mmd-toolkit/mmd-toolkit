import type {
  AgentflowName,
  ClassDiagram,
  ClassName,
  ClassNamespaceStatement,
  FlowchartSubgraphStatement,
  Node,
  Range,
  Root,
  Token,
  KanbanShape,
} from "@mmd-toolkit/ast"
import { parse, visitorKeys } from "@mmd-toolkit/parser"
import { addsC4Comma, findC4Adjacency } from "./c4-commas.ts"
import type { C4Call } from "./c4-commas.ts"
import { findNodes } from "./collections.ts"
import { findAgentflowKeptLines } from "./agentflow-kept-lines.ts"
import { c4BoundaryBraces, movesC4BoundaryBrace } from "./c4-layout.ts"
import {
  findMemberBraces,
  findNamespaceOpening,
  keepsDirectionValue,
} from "./class-layout.ts"
import { findNameEndAtLineEnd, isReadOnSplitLine } from "./agentflow-layout.ts"
import { findClassKeptLines } from "./class-kept-lines.ts"
import { findErKeptLines, followsSplitKeyword } from "./er-kept-lines.ts"
import {
  findFlowchartKeptLines,
  movesHeaderBlocks,
} from "./flowchart-kept-lines.ts"
import { followsLeadingPercents, isSeparatedComment } from "./gap.ts"
import { findHiddenKeptLines } from "./hidden-forms.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  isAfterUnclosedDirective,
  findCommentAfter,
  holdsJoiningRegion,
  keepsOwnSemicolonIn,
  isFollowedByComment,
  printsSeparatorGapAsSpaces,
  gapKeepsLineBreak,
  joinsNextLine,
  keepsDirectionBreaks,
  lineEndOf,
  lineStartOf,
  findKeptBreaks,
  isInsideStyleRuleStretch,
  splitBreaksOf,
  staysOnOneLine,
  followsStructureOnItsLine,
  takesDirectivesOnOwnLine,
} from "./kept-lines.ts"
import { shortestNumber } from "./number-form.ts"
import {
  findPipelineOpening,
  wardleyPipelineBody,
  wardleySuffixes,
} from "./wardley-layout.ts"
import type { FlatHiddenStatement } from "./wardley-layout.ts"
import {
  findQuadrantKeptLines,
  findQuadrantWordEnd,
  isBlankAtWordEnd,
  isTextBeforeLoneArrow,
} from "./quadrant-kept-lines.ts"
import { findKanbanKeptLines } from "./kanban-kept-lines.ts"
import { keepsLineBreak } from "./link-label-form.ts"
import { findMindmapKeptLines } from "./mindmap-kept-lines.ts"
import {
  findRequirementKeptLines,
  findRequirementPercentDirectionLines,
} from "./requirement-kept-lines.ts"
import {
  classContinuesOnNextLine,
  findBlockBraces,
  findLineFeedGaps,
  findStatementKeptBreaks,
  keepsEveryRequirementBreak,
} from "./requirement-layout.ts"
import { findSankeyKeptLines } from "./sankey-kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findDirectiveRunStart,
  findFirstIndex,
  findTokenStartingAt,
  findTokensBetween,
  findTriviaAt,
  findTriviaBetween,
  isBracketPadding,
  isInlineWhitespace,
  isLineSeparator,
  isStructural,
  isSpaceOrTab,
  findStructuralTokenEndingBefore,
  isWordCharacter,
  isWhitespace,
  previousRead,
  skipBlanksAndRemoved,
  skipRemoved,
  textRead,
  withoutClosedDirectives,
  closedDirectivesBetween,
} from "./source.ts"
import type { Respelling } from "./spelling.ts"
import { c4ArgumentFields, c4NameFields } from "./text-slots.ts"
import { collapseLabelRuns, collapseRuns, findRunsForm } from "./text-runs.ts"
import { trimBlanks } from "./padded-text.ts"
import { findUsecaseKeptLines } from "./usecase-kept-lines.ts"
import { findVennQuoteKeptLines } from "./venn-kept-lines.ts"
import { findXychartKeptLines } from "./xychart-kept-lines.ts"

/** The statements of a requirement diagram whose names the style lexer reads. */
const styleStatementTypes: ReadonlySet<string> = new Set([
  "RequirementClassDefStatement",
  "RequirementClassStatement",
  "RequirementStyleStatement",
])

/**
 * The text from `from` to `to`, which follows the string of an agentflow name,
 * without what is no part of the printed name: the closed directives, and the
 * `;` that the printed line reads, which the printer drops (see
 * `isReadOnSplitLine`).
 */
function withoutDroppedTail(source: Source, from: number, to: number): string {
  let text = ""
  let position = from

  /** Appends the source up to `end`, without its dropped `;`. */
  function append(end: number): void {
    for (; position < end; position++) {
      if (!isReadOnSplitLine(source, position)) text += source.text[position]
    }
  }

  for (const [start, end] of closedDirectivesBetween(source, from, to)) {
    append(start)
    position = end
  }
  append(to)
  return text
}

/**
 * The string at `start`, whose text lies between `from` and `to` and holds
 * closed directives, as it is written without its quotes: a directive at an end
 * of the text is then one that stands between two units, so it has a space
 * where the gap beside the string has one, which is before it after other text
 * on the printed line, except after `:::`, and after it where more than a `,`,
 * a `:::`, or the `:` of a point of a quadrant chart follows the string on that
 * line. Directives that touch one another at an end with a space also have one
 * between them (docs/requirement.md, Directives; docs/quadrant.md, Quotes).
 * Those that end the printed line have one space before them
 * (docs/compatibility.md, Directives at the end of a line).
 * `node` is the statement that holds the string, and `after` the offset where
 * the string ends.
 * Undefined in a `style`, `classDef`, or `class` statement with a directive
 * inside a name, which the specification rejects without the quotes
 * (directive-as-token-boundary).
 */
function directiveTextWithoutQuotes(
  source: Source,
  node: Node,
  start: number,
  from: number,
  to: number,
  after: number,
): string | undefined {
  const ranges = closedDirectivesBetween(source, from, to)
  let leadingEnd = from
  for (const range of ranges) {
    if (range[0] === leadingEnd) leadingEnd = range[1]
  }
  let trailingStart = to
  for (let index = ranges.length - 1; index >= 0; index--) {
    if (ranges[index][1] === trailingStart) trailingStart = ranges[index][0]
  }
  if (
    styleStatementTypes.has(node.type) &&
    ranges.some(([at, end]) => at >= leadingEnd && end <= trailingStart)
  )
    return undefined
  const [lineFrom, lineTo] = findPrintedLine(source, node, start, after)
  const before = textRead(source, lineFrom, start).trimEnd()
  const spaceBefore = before !== "" && !before.endsWith(":::")
  const rest = textRead(source, after, lineTo).trimStart()
  const followed = rest !== "" && !rest.startsWith(",") && !rest.startsWith(":")

  /**
   * The directives of the end from `first` to `last`, which touch one another,
   * as the gap that they stand in without the quotes prints them.
   */
  function atEnd(first: number, last: number, spaced: boolean): string {
    return ranges
      .filter((range) => range[0] >= first && range[1] <= last)
      .map((range) => source.text.slice(...range))
      .join(spaced ? " " : "")
  }

  // Directives that touch each other take one space where they start the line,
  // end it, or stand apart from what precedes them.
  const spacedLeading = !before.endsWith(":::")
  const spacedTrailing =
    followed ||
    (rest === "" && !followsLeadingPercents(source, trailingStart)) ||
    isSpaceOrTab(source.text[trailingStart - 1])

  // Where the directives end the printed line without the quotes.
  const comment = findCommentAfter(source, after)
  const endsLine =
    rest === "" &&
    leadingEnd < trailingStart &&
    trailingStart < to &&
    !isSpaceOrTab(source.text[trailingStart - 1]) &&
    !followsLeadingPercents(source, trailingStart) &&
    (comment === undefined || comment.crossesLineBreak)

  return [
    atEnd(from, leadingEnd, spacedLeading),
    spaceBefore && leadingEnd > from ? " " : "",
    source.text.slice(leadingEnd, trailingStart),
    (followed && trailingStart < to) || endsLine ? " " : "",
    atEnd(trailingStart, to, spacedTrailing),
  ].join("")
}

/**
 * The range of the printed line that holds the text from `start` to `end` of
 * the statement `node` of a requirement or quadrant diagram: the statement
 * joins its lines, but for the line breaks that it keeps (see
 * `findKeptBreaks`), or all of them where it keeps every one (see
 * `keepsEveryRequirementBreak`).
 */
function findPrintedLine(
  source: Source,
  node: Node,
  start: number,
  end: number,
): Range {
  let from = lineStartOf(source, node.range[0])
  let to = lineEndOf(source, node.range[1] - 1)
  const breaks = keepsEveryRequirementBreak(source, node)
    ? findLineFeedGaps(source, node)
    : [...findStatementKeptBreaks(source, node)].map((lineFeed): Range => [
        lineFeed,
        lineFeed + 1,
      ])
  for (const [breakStart, breakEnd] of breaks) {
    if (breakEnd <= start) from = Math.max(from, breakEnd)
    else if (breakStart >= end) to = Math.min(to, breakStart)
  }
  return [from, to]
}

/**
 * Whether a name or a class without quotes would run on over what follows it.
 *
 * In the statement context an unquoted name takes the class that stands after
 * it on its line, so the last name of a `class` statement there keeps its
 * quotes.
 *
 * So does a text that only whitespace that mermaid.js reads separates from a
 * line break that its statement keeps: spaces that follow a string
 * and the line breaks after them are skipped together by the lexer of a
 * requirement diagram, but a name or a class without quotes takes the spaces,
 * and the line break that follows is rejected (docs/requirement.md, Names). A
 * `class` statement is read in the style context up to its first line feed
 * between two units, where a word takes no space. A statement that a comment
 * region cuts is printed as written, a block up to its `{`, and so keeps every
 * line feed there (docs/requirement.md, Line separators), as does a `class`
 * statement that cannot be joined and a statement that a string after a style
 * starts and whose line breaks stay (docs/requirement.md, Statements one per
 * line). A line feed of a region that joins lines is not one that mermaid.js
 * reads.
 */
function runsOnUnquoted(
  _before: string,
  _after: string,
  source: Source,
  start: number,
  stringEnd: number,
  node: Node,
): boolean {
  const [from, to] = node.range
  const writtenEnd =
    node.type === "RequirementRequirementStatement" ||
    node.type === "RequirementElementStatement"
      ? findBlockBraces(source, node).opening.range[1]
      : to
  const keepsEveryBreak =
    holdsJoiningRegion(source, from, writtenEnd) ||
    keepsEveryRequirementBreak(source, node)
  if (node.type === "RequirementClassStatement") {
    if (!classContinuesOnNextLine(source, node, keepsEveryBreak, start))
      return false
    if (node.names.at(-1)!.range[0] === start) return true
  }
  const lineFeeds = keepsEveryBreak
    ? [lineEndOf(source, stringEnd)]
    : [...findStatementKeptBreaks(source, node)]
  return lineFeeds.some(
    (lineFeed) =>
      lineFeed >= stringEnd &&
      lineFeed < to &&
      !source.removedLineFeeds.has(lineFeed) &&
      [...textRead(source, stringEnd, lineFeed)].every(isWhitespace),
  )
}

/** A name of a requirement or an element. */
const requirementNameRule = bare(requirementName, { joins: runsOnUnquoted })

/**
 * The text that a printer writes for a text in the form of the examples, or
 * undefined where the text must stay in the form that it is written in.
 */
type Bare = (text: string, source: Source) => string | undefined

/**
 * The form of the examples of a field: without quotes, or in quotes. `text` is
 * given the text of a field in the other form.
 */
interface QuoteRule {
  readonly form: "bare" | "quoted"
  readonly text: Bare
  /**
   * The values of the field that have the form, when it is not every value of
   * every node of the type: `item` is a value of the field of `node`, and
   * `index` its place among the values of a field that holds several.
   */
  readonly when?: (node: Node, item: Node, index: number) => boolean
  /**
   * Whether the text before and after the field on its line, which the printer
   * does not separate from it, would join a text without quotes into a longer
   * name, or make the field another unit in the form that it would be given.
   * `end` is where the field ends, and `found` holds the respellings of the
   * fields before it. `"as-written"` where they would join only
   * in text that is printed as written, so that the form is given only where
   * the text is formatted.
   */
  readonly joins?: (
    before: string,
    after: string,
    source: Source,
    start: number,
    end: number,
    node: Node,
    found: ReadonlyMap<number, Respelling>,
  ) => boolean | "as-written"
  /**
   * The characters that stand at the two ends of the range of the field and
   * are no part of its text, such as the brackets of a label. The quotes go
   * inside them, and the text must be the whole of what they hold.
   */
  readonly wrapped?: readonly [string, string]
  /**
   * Whether a text in quotes joins none of the units that touch it, since they
   * are delimiters or the printer sets a space between them and the text: such
   * a field is put in quotes also where it touches a unit in the source
   * (`A--b-->C`, `icon:1`).
   */
  readonly standsAlone?: boolean
  /**
   * Whether the field has text before it on its line: a string that starts its
   * line, after a comment line or a line break, is a unit that mermaid.js
   * rejects there, where the text without quotes is read.
   */
  readonly afterTextOnItsLine?: boolean
  /**
   * Whether a tab that the printer keeps in the text keeps the quotes: no pair
   * of marks stands round the text, so without them the tab looks like a gap
   * between two words, and the quotes show where the text starts and ends
   * (docs/printed-form.md, 3. A spelling). A field between brackets has no
   * such option.
   */
  readonly keepsQuotesForTab?: boolean
  /**
   * Whether a text of which only the first words are in quotes (`"A" B`,
   * `"C" %% note`) loses those quotes: the rest of the text stands as written.
   */
  readonly partlyQuoted?: boolean
  /**
   * The text without quotes keeps the runs of spaces that the quoted text
   * holds, so a run does not keep the quotes where the printer writes the text
   * with its runs.
   */
  readonly keepsRunsUnquoted?: boolean
  /**
   * The text loses its quotes also on a line that holds a `%%`: mermaid.js
   * reads the comment or the directive there the same beside the text without
   * quotes. A diagram type without a function in `keptLinesOf` otherwise keeps
   * the quotes there (`isKept`).
   */
  readonly unquotedBesidePercents?: boolean
  /**
   * Whether a text without quotes can stand before a comment that a space or a
   * tab comes before, as written or as printed (see `isSeparatedComment`).
   */
  readonly beforeSpacedComment?: boolean
  /**
   * Whether the text is only drawn, without the spaces and tabs at its ends and
   * with each run of them as one space: the form is decided for that text, which
   * the second formatting reads (docs/wardley.md, Names and quotes).
   */
  readonly drawnWithoutRuns?: boolean
  /**
   * Whether a text that holds a comment or a directive keeps its form: they are
   * no part of the text, and quotes round them would make them part of it.
   */
  readonly keepsTextWithTrivia?: boolean
}

/** The options of a rule, besides its form and its text. */
type QuoteOptions = Pick<
  QuoteRule,
  | "when"
  | "joins"
  | "wrapped"
  | "standsAlone"
  | "afterTextOnItsLine"
  | "keepsQuotesForTab"
  | "partlyQuoted"
  | "keepsRunsUnquoted"
  | "unquotedBesidePercents"
  | "beforeSpacedComment"
  | "drawnWithoutRuns"
  | "keepsTextWithTrivia"
>

/** A field that the examples write without quotes. */
function bare(text: Bare, options: QuoteOptions = {}): QuoteRule {
  return { form: "bare", text, ...options }
}

/** A field that the examples write in quotes. */
function quoted(text: Bare, options: QuoteOptions = {}): QuoteRule {
  return { form: "quoted", text, ...options }
}

/**
 * Whether the name follows `end` or `subgraph` so that a version that counts
 * reads both as one name, so the name without quotes would join the keyword
 * (docs/er.md, Statements one per line).
 */
function followsKeywordAsOneName(
  _before: string,
  _after: string,
  source: Source,
  start: number,
): boolean {
  return followsSplitKeyword(source, start)
}

/**
 * Whether the `---` of a hidden YAML block touches a name: a name without
 * quotes would take the dashes into the name.
 */
function touchesDashes(before: string, after: string): boolean {
  return before.endsWith("---") || after.startsWith("---")
}

/**
 * A field of a sankey diagram without the spaces at its ends, which
 * mermaid.js drops from a field with or without quotes, when its text is made
 * of ASCII letters, digits, `_`, and the `characters`, which include the space
 * (docs/sankey.md, Quotes). No other character is certain to be read the same
 * without quotes: a stage that reads the text of a diagram before its lexer
 * gives `%%`, `#`, and `;` a meaning, and the lexer a `,` and a `"`.
 */
function sankeyText(text: string, characters: string): string | undefined {
  const field = text.trim()
  return field !== "" &&
    [...field].every(
      (character) =>
        isWordCharacter(character) || characters.includes(character),
    )
    ? field
    : undefined
}

/**
 * The source or the target of a link of a sankey diagram. Its text may hold
 * `-`, `.`, `&`, `<`, `>`, `'`, `/`, and `\`, which were compared with and
 * without quotes in the two fields.
 */
function sankeyName(text: string): string | undefined {
  return sankeyText(text, " -.&<>'/\\")
}

/**
 * The value of a link of a sankey diagram. It may hold the characters of a name
 * and `+`, which `parseFloat` reads in front of a number.
 */
function sankeyValueField(text: string): string | undefined {
  return sankeyText(text, " -.&<>'/\\+")
}

/**
 * The names of the directions that the lexers of a class, an ER, and a
 * requirement diagram read after `direction`.
 */
const directionNames: readonly string[] = ["TB", "BT", "RL", "LR"]

/**
 * Whether a name without quotes would join the line before or the line after
 * it. The lexers of a class, a flowchart, an agentflow, an ER, and a
 * requirement diagram try the rule `.*direction\s+TB[^\n]*` (and the same for
 * `BT`, `RL`, `LR`, and, in a flowchart and an agentflow diagram, `TD`) before
 * their other rules, and `\s+` reads a line break too. A quote inside the line
 * does not matter, but a name that ends with `direction` is followed by the
 * line after it, and a name that starts with the name of a direction follows
 * the line before it, once its quotes are dropped. The name alone decides it,
 * since the lines that touch a name change when the lines are printed.
 */
function joinsDirectionLine(
  text: string,
  { starts = directionNames, ignoreCase = false } = {},
): boolean {
  const compared = ignoreCase ? text.toLowerCase() : text
  return (
    compared.endsWith("direction") ||
    starts.some((direction) =>
      compared.startsWith(ignoreCase ? direction.toLowerCase() : direction),
    )
  )
}

/**
 * A word of ASCII letters, digits, and `_`, or, where `spaces` is true, words
 * with spaces between them, that starts with a letter or `_` (or, where
 * `digits` is true, with any of these characters) and whose first word is none
 * of the `reserved` words, which are compared in lower case: the lexer of a
 * diagram type reads a reserved word as a unit of its own, and a text of other
 * characters has a meaning in the stages before the lexer. Where `hyphens` is
 * true, the parts of a word may be joined by a single `-`, and the part before
 * the first `-` is the one compared with the reserved words, since a `-` ends a
 * keyword (`end-x` is `end` and `-x`). The text joins no line of a direction
 * either (`joinsDirectionLine`, in any case, since the lexers of an ER and a
 * requirement diagram read in any case).
 */
function wordWithout(
  reserved: ReadonlySet<string>,
  { spaces = false, digits = false, hyphens = false } = {},
): Bare {
  return (text) => {
    const first = text[0]
    const parts = hyphens ? text.split("-") : [text]
    return first !== undefined &&
      (digits || !(first >= "0" && first <= "9")) &&
      first !== " " &&
      !text.endsWith(" ") &&
      parts.every(
        (part) =>
          part !== "" &&
          [...part].every(
            (character) =>
              isWordCharacter(character) || (spaces && character === " "),
          ),
      ) &&
      !reserved.has(parts[0].split(" ")[0].toLowerCase()) &&
      !joinsDirectionLine(text, { ignoreCase: true })
      ? text
      : undefined
  }
}

/**
 * The words of an ER diagram that its lexer reads as a unit of its own:
 * keywords, the words of the cardinalities and of the relationship lines, the
 * names of the directions and of the keys of an attribute, and the letters
 * `u` and `o`, which begin the symbols `u.`, `u-`, `u|`, `o|` and `o{`.
 */
const erReserved: ReadonlySet<string> = new Set([
  "erdiagram",
  "style",
  "classdef",
  "class",
  "subgraph",
  "end",
  "one",
  "many",
  "only",
  "zero",
  "optionally",
  "or",
  "to",
  "acctitle",
  "accdescr",
  "direction",
  "tb",
  "bt",
  "rl",
  "lr",
  "pk",
  "fk",
  "uk",
  "u",
  "o",
])

/**
 * A name or a role of an ER diagram that every version that counts and reads
 * it in quotes reads the same without them: a word of `wordWithout` that may
 * have a single `-` between its parts (docs/compatibility.md, The quotes of a
 * text).
 */
const erName: Bare = wordWithout(erReserved, { hyphens: true })

/**
 * The words of a requirement diagram that its lexer reads as a unit of its own:
 * keywords, the names of the directions, the kinds of a requirement and of a
 * relationship, and the words of the risk and of the verification method.
 */
const requirementReserved: ReadonlySet<string> = new Set([
  "title",
  "acctitle",
  "accdescr",
  "direction",
  "tb",
  "bt",
  "rl",
  "lr",
  "requirementdiagram",
  "id",
  "text",
  "risk",
  "verifymethod",
  "requirement",
  "functionalrequirement",
  "interfacerequirement",
  "performancerequirement",
  "physicalrequirement",
  "designconstraint",
  "low",
  "medium",
  "high",
  "analysis",
  "demonstration",
  "inspection",
  "test",
  "element",
  "contains",
  "copies",
  "derives",
  "satisfies",
  "verifies",
  "refines",
  "traces",
  "type",
  "docref",
  "style",
  "classdef",
  "class",
])

/**
 * A name or a class of a list: the classes after `:::`, and the names and the
 * classes of a `class` statement.
 */
const requirementListRule = bare(
  wordWithout(requirementReserved, { digits: true }),
  { joins: runsOnUnquoted },
)

/**
 * A name of a requirement or an element that a requirement diagram reads the
 * same without quotes, where it stands in the statement context: its lexer
 * reads an unquoted name there from an ASCII word character up to `:`, `,`,
 * `{`, `<`, `>`, `-`, `=`, or the end of the line, without the whitespace at
 * its end. A name whose first word is a keyword is read as that keyword. A
 * tab or another whitespace character than the space would look like a gap or
 * a line break without the quotes, and a `%%` like the start of a comment
 * (docs/requirement.md, Names).
 */
function requirementName(text: string): string | undefined {
  let firstWord = ""
  for (const character of text) {
    if (!isWordCharacter(character)) break
    firstWord += character
  }
  return firstWord !== "" &&
    !text.endsWith(" ") &&
    !text.includes("%%") &&
    [...text].every(
      (character) =>
        character === " " ||
        (character.trim() !== "" && !`:,{<>-="`.includes(character)),
    ) &&
    !requirementReserved.has(firstWord.toLowerCase()) &&
    !joinsDirectionLine(text, { ignoreCase: true })
    ? text
    : undefined
}

/**
 * The words of a Wardley map that its lexer reads as a unit of its own, in
 * lower case and without a boundary after them: a name that starts with one of
 * them is read as the unit and the rest of the name.
 */
const wardleyPrefixes: readonly string[] = [
  "build",
  "buy",
  "outsource",
  "market",
  "wardley-beta",
  "size",
  "evolution",
  "anchor",
  "component",
  "label",
  "inertia",
  "evolve",
  "pipeline",
  "note",
  "annotation",
  "accelerator",
  "deaccelerator",
  "title",
  "accTitle",
  "accDescr",
]

/**
 * A name of a Wardley map that the lexer reads whole without quotes: words of
 * ASCII letters, digits, and `_` that start with a letter, with a space between
 * them, and none of the words that it reads as a unit of its own at the start.
 */
function wardleyName(text: string): string | undefined {
  return text
    .split(" ")
    .every(
      (word) =>
        word !== "" &&
        ((word[0] >= "a" && word[0] <= "z") ||
          (word[0] >= "A" && word[0] <= "Z")) &&
        [...word].every(
          (character) =>
            (character >= "a" && character <= "z") ||
            (character >= "A" && character <= "Z") ||
            (character >= "0" && character <= "9") ||
            character === "_",
        ),
    ) && !wardleyPrefixes.some((prefix) => text.startsWith(prefix))
    ? text
    : undefined
}

/**
 * The words of a gitGraph that the lexer of a version that counts reads as a
 * unit of its own before a character that is no part of a word (`lr-x` is `lr`
 * and `-x`), in lower case, since one of those versions compares them in any
 * case (docs/compatibility.md, The quotes of a text).
 */
const gitgraphWordsBeforeNonWord: readonly string[] = [
  "gitgraph",
  "highlight",
  "reverse",
  "normal",
  "lr",
  "tb",
]

/**
 * The words of a gitGraph that are a unit of their own only as the whole name
 * (`commit-x` is a name, `commit` is not), in lower case, since one of the
 * versions that count compares them in any case.
 */
const gitgraphWholeWords: readonly string[] = [
  "cherry-pick",
  "checkout",
  "commit",
  "branch",
  "merge",
  "options",
]

/**
 * A branch of a gitGraph that the lexer reads whole without quotes: ASCII
 * letters, digits, `_`, and `-`, `.`, `/` between them, starting with a letter
 * or `_` (a digit can start a number), ending with a letter, a digit, or `_`,
 * and none of the names that a version that counts reads as something else:
 * the words of `gitgraphWordsBeforeNonWord` and `gitgraphWholeWords` in any
 * case, `switch` and `BT` as written, and a name that starts with `title`,
 * which the line of a title takes (docs/gitgraph.md, References).
 */
function gitgraphReference(text: string): string | undefined {
  const lower = text.toLowerCase()
  const isUnitOfItsOwn =
    text.startsWith("title") ||
    text === "switch" ||
    text === "BT" ||
    gitgraphWholeWords.includes(lower) ||
    gitgraphWordsBeforeNonWord.some(
      (word) => lower.startsWith(word) && !isWordCharacter(lower[word.length]),
    )
  return (isLetter(text[0]) || text.startsWith("_")) &&
    !isUnitOfItsOwn &&
    isWordCharacter(text.at(-1)) &&
    [...text].every(
      (character) => isWordCharacter(character) || "-./".includes(character),
    )
    ? text
    : undefined
}

/**
 * A text of a quadrant chart that the lexer reads whole without quotes: words
 * of ASCII letters, digits, `_`, and `-`, with one space between them, that do
 * not start with a `-`, and in which no run of letters starts a unit of its own
 * (docs/compatibility.md, The quotes of a text). The words, digits, and `_`
 * that the lexer reads one by one are joined into the text again.
 */
function quadrantLabel(text: string): string | undefined {
  // Lowercased once, so that the check of every run of letters stays linear.
  const lower = text.toLowerCase()
  return !text.startsWith("-") &&
    text
      .split(" ")
      .every(
        (word) =>
          word !== "" &&
          [...word].every(
            (character) => isWordCharacter(character) || character === "-",
          ),
      ) &&
    ![...text].some(
      (character, index) =>
        isLetter(character) &&
        !isLetter(text[index - 1]) &&
        startsQuadrantUnit(lower, index),
    )
    ? text
    : undefined
}

/**
 * Whether the lexer of a quadrant chart reads the start of a run of letters, at
 * `index` of the lowercased text, as a unit of its own: `title` and `classdef`
 * where no letter, digit, or `_` follows them, and `quadrantchart`,
 * `quadrant-1` to `quadrant-4`, `x-axis`, and `y-axis`.
 */
function startsQuadrantUnit(lower: string, index: number): boolean {
  return (
    ["title", "classdef"].some(
      (word) =>
        lower.startsWith(word, index) &&
        !isWordCharacter(lower[index + word.length]),
    ) ||
    [
      "quadrantchart",
      "x-axis",
      "y-axis",
      "quadrant-1",
      "quadrant-2",
      "quadrant-3",
      "quadrant-4",
    ].some((word) => lower.startsWith(word, index))
  )
}

/**
 * The name of a point of a quadrant chart: a text that also does not end with
 * `accTitle` or `accDescr`, which the lexer reads as the keyword with the `:`
 * of the point.
 */
function quadrantName(text: string): string | undefined {
  const lower = text.toLowerCase()
  return ["acctitle", "accdescr"].some(
    (word) => lower.endsWith(word) && !isLetter(lower.at(-word.length - 1)),
  )
    ? undefined
    : quadrantLabel(text)
}

/**
 * The words of an XY chart that its lexer reads as a unit of its own where a
 * run of letters starts, in lower case. They are read only where no letter,
 * digit, or `_` follows them.
 */
const xychartKeywords: readonly string[] = [
  "title",
  "xychart-beta",
  "xychart",
  "x-axis",
  "y-axis",
  "line",
  "bar",
]

/** The words of an XY chart that its lexer reads wherever they start. */
const xychartOrientations: readonly string[] = ["vertical", "horizontal"]

/** Whether a character is an ASCII letter. */
function isLetter(character: string | undefined): boolean {
  return (
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z"))
  )
}

/**
 * A text of an XY chart of ASCII letters, digits, `_`, and `-` with no space:
 * mermaid.js drops the spaces of a text without quotes, so a text with spaces
 * is not the same in quotes.
 */
function xychartText(text: string): string | undefined {
  return text !== "" &&
    [...text].every(
      (character) => isWordCharacter(character) || character === "-",
    )
    ? text
    : undefined
}

/**
 * A text of an XY chart (see `xychartText`) that the lexer reads whole without
 * quotes: none of the words that it reads as a unit of its own starts where a
 * run of letters starts (at the start of the text, and after a digit, `_`, or
 * `-`), in any case.
 */
function xychartCategory(text: string): string | undefined {
  const lower = text.toLowerCase()
  return xychartText(text) !== undefined &&
    [...lower].every(
      (_character, index) =>
        isLetter(lower[index - 1]) ||
        !(
          xychartOrientations.some((word) => lower.startsWith(word, index)) ||
          xychartKeywords.some(
            (word) =>
              lower.startsWith(word, index) &&
              !isWordCharacter(lower[index + word.length]),
          )
        ),
    )
    ? text
    : undefined
}

/**
 * The words of a venn diagram that its lexer reads as a unit of its own at the
 * start of a name, in lower case. They are read in any case wherever no
 * letter, digit, or `_` follows them, and `-` is such a boundary: `set-a` starts
 * with `set`.
 */
const vennKeywords: readonly string[] = [
  "venn-beta",
  "set",
  "union",
  "text",
  "style",
]

/**
 * A name of a venn diagram that the lexer reads whole without quotes: an ASCII
 * letter or `_`, then letters, digits, `_`, and `-`, that does not start with
 * one of the words that it reads as a unit of its own. `title` is no name
 * either: a `title` that text follows on its line starts a title.
 */
function vennName(text: string): string | undefined {
  const lower = text.toLowerCase()
  return (isLetter(text[0]) || text.startsWith("_")) &&
    [...text].every(
      (character) => isWordCharacter(character) || character === "-",
    ) &&
    lower !== "title" &&
    !vennKeywords.some(
      (word) => lower.startsWith(word) && !isWordCharacter(lower[word.length]),
    )
    ? text
    : undefined
}

/** A number of a venn diagram, which the lexer reads whole without quotes. */
function vennNumber(text: string): string | undefined {
  return isVennNumber(text) ? text : undefined
}

/** Whether a text is digits only, or empty. */
function isDigits(text: string): boolean {
  return [...text].every((character) => character >= "0" && character <= "9")
}

/** Whether a text is an unsigned or signed decimal number of digits. */
function isVennNumber(text: string): boolean {
  const unsigned =
    text.startsWith("+") || text.startsWith("-") ? text.slice(1) : text
  const [whole, fraction, ...more] = unsigned.split(".")
  return (
    more.length === 0 &&
    (whole !== "" || fraction !== undefined) &&
    isDigits(whole) &&
    (fraction === undefined || (fraction !== "" && isDigits(fraction)))
  )
}

/** Whether a text is a color of `#` and three to eight hexadecimal digits. */
function isVennHexColor(text: string): boolean {
  return (
    text.startsWith("#") &&
    text.length >= 4 &&
    text.length <= 9 &&
    [...text.slice(1)].every(
      (character) =>
        (character >= "0" && character <= "9") ||
        (character >= "a" && character <= "f") ||
        (character >= "A" && character <= "F"),
    )
  )
}

/**
 * A value of a style of a venn diagram that the lexer reads whole without
 * quotes: names, numbers, and colors of `#` and hexadecimal digits, with one
 * space between them. mermaid.js joins the words of such a value with one
 * space, and reads two units that touch (`1a`) as one text.
 */
function vennStyleValue(text: string): string | undefined {
  return text
    .split(" ")
    .every(
      (atom) =>
        vennName(atom) !== undefined ||
        isVennNumber(atom) ||
        isVennHexColor(atom),
    )
    ? text
    : undefined
}

/**
 * The text of a bracket label of a venn diagram that the lexer reads whole in
 * quotes, without the spaces, tabs, and no-break spaces next to the brackets,
 * which mermaid.js trims (a text of whitespace only is a label of another
 * kind: its Db has none, and a quoted one has an empty label).
 */
function vennLabel(written: string): string | undefined {
  let from = 0
  let to = written.length
  while (from < to && isBracketPadding(written[from])) from++
  while (to > from && isBracketPadding(written[to - 1])) to--
  const text = written.slice(from, to)
  return text.trim() !== "" && !text.includes('"') ? text : undefined
}

/**
 * The words of a use case diagram that its lexer reads as a unit of its own,
 * written in these cases: a name of the same letters is read as the unit.
 */
const usecaseKeywords: ReadonlySet<string> = new Set([
  "actor",
  "systemBoundary",
  "end",
  "direction",
  "TD",
  "TB",
  "BT",
  "LR",
  "RL",
  "note",
  "for",
  "json",
  "classDef",
  "class",
  "style",
  "true",
  "false",
  // At the start of a statement, a `:` after them makes a line of an
  // accessibility title or description.
  "accTitle",
  "accDescr",
])

/**
 * The words of a use case diagram that its lexer reads as a unit of its own in
 * any case: a word of the same letters is read as the unit.
 */
const usecaseKeywordsInAnyCase: ReadonlySet<string> = new Set([
  "include",
  "extend",
])

/**
 * The words that a name cannot be at the start of a statement, in any case:
 * the grammar refuses them as the name that starts a statement.
 */
const usecaseWordsAtStatementStart: ReadonlySet<string> = new Set([
  "allowmixing",
  "newpage",
  "package",
  "rectangle",
  "skinparam",
])

/**
 * A word of a use case diagram that the lexer reads whole without quotes:
 * ASCII letters, digits, and `_`, none of the words that it reads as a unit of
 * its own.
 */
function usecaseWord(text: string): string | undefined {
  return text !== "" &&
    [...text].every(isWordCharacter) &&
    !usecaseKeywords.has(text) &&
    !usecaseKeywordsInAnyCase.has(text.toLowerCase())
    ? text
    : undefined
}

/** A name of a use case diagram: a word that is none of the words that start a statement. */
function usecaseName(text: string): string | undefined {
  return usecaseWord(text) !== undefined &&
    !usecaseWordsAtStatementStart.has(text.toLowerCase())
    ? text
    : undefined
}

/**
 * The text of a label of a use case diagram that the lexer reads whole in
 * quotes: any text but one that starts with a backquote, which a quote and a
 * backquote start a markdown string with.
 */
function usecaseLabel(text: string): string | undefined {
  return text !== "" && !text.startsWith("`") ? text : undefined
}

/**
 * The text of a label in square brackets that the lexer reads whole without
 * quotes: words of ASCII letters, digits, and `_`, with one space between
 * them. Any other character may be one that the lexer reads as an operator, a
 * delimiter, or a number.
 */
function usecaseBracketLabel(text: string): string | undefined {
  return text !== "" &&
    text
      .split(" ")
      .every((word) => word !== "" && [...word].every(isWordCharacter))
    ? text
    : undefined
}

/** Whether a node has no label. */
function hasNoLabel(node: Node): boolean {
  return (node as Node & { label?: unknown }).label === null
}

/** Whether a node of a use case diagram has no id: its name is quoted. */
function hasNoId(node: Node): boolean {
  return (node as Node & { id?: unknown }).id === null
}

/** Whether a node of a use case diagram has an id: its label is a display text. */
function hasId(node: Node): boolean {
  return !hasNoId(node)
}

/** Whether a use case, or its label, is drawn as an ellipse (between parentheses). */
function isInParentheses(node: Node): boolean {
  return (
    hasId(node) && (node as Node & { shape?: unknown }).shape !== "rectangle"
  )
}

/** Whether a use case has a label between square brackets. */
function isInSquareBrackets(node: Node): boolean {
  return (
    hasId(node) && (node as Node & { shape?: unknown }).shape === "rectangle"
  )
}

/** The text of the key of a property of the native metadata of a use case. */
function metadataKeyOf(node: Node): string | undefined {
  const { key } = node as Node & {
    key?: Node & { name?: string; value?: string }
  }
  return key?.type === "Identifier" ? key.name : key?.value
}

/** Whether a property of the native metadata is the icon of an actor. */
function isIcon(node: Node): boolean {
  return metadataKeyOf(node) === "icon"
}

/** Whether a property of the native metadata is no icon. */
function isNoIcon(node: Node): boolean {
  return !isIcon(node)
}

/**
 * Whether a line terminator (LF, CR, U+2028, or U+2029) ends a text, with
 * nothing but whitespace after it: where a comment follows, it starts after
 * that character.
 */
function endsWithLineTerminator(text: string): boolean {
  for (
    let index = text.length - 1;
    index >= 0 && isWhitespace(text[index]);
    index--
  ) {
    if ("\n\r\u2028\u2029".includes(text[index])) return true
  }
  return false
}

/** Whether a text holds a line terminator (LF, CR, U+2028, or U+2029). */
function holdsLineTerminator(text: string): boolean {
  return [...text].some((character) => "\n\r\u2028\u2029".includes(character))
}

/**
 * The text of a label in square brackets of an architecture diagram that every
 * version of mermaid.js that counts reads without quotes as it reads it in
 * quotes. A label without quotes runs to the next `]` and holds no `[`, `]`, or
 * line break; one that starts and ends with the same quote is read as a label
 * in quotes, whose backslash escapes of the quote are taken away. So a text
 * with a bracket, a quote, a backslash, or a line terminator stays in quotes,
 * and so does one with whitespace at its ends, which the label without quotes
 * would lose (docs/architecture.md, Quotes).
 */
function architectureLabel(text: string): string | undefined {
  return text !== "" &&
    text.trim() === text &&
    ![...text].some((character) => "[]\"'\\".includes(character)) &&
    !holdsLineTerminator(text)
    ? text
    : undefined
}

/**
 * The text of the label of a shape of a mindmap or a kanban board that the
 * lexer reads whole without quotes: none of `)`, `]`, `(`, and `}`, which end
 * the text or are read as a closer, no line break, no whitespace at its ends,
 * and not a `-` at its start, which `(` makes the opener `(-` and a `)` after
 * it makes the closer `-)`.
 */
function shapeText(text: string): string | undefined {
  return text !== "" &&
    text.trim() === text &&
    !text.startsWith("-") &&
    // Without the quotes, a markdown string is read as a plain text.
    !(text.startsWith("`") && text.endsWith("`")) &&
    ![...text].some((character) => ")](}".includes(character)) &&
    !holdsLineTerminator(text)
    ? text
    : undefined
}

/**
 * Whether a dash stands right after a text in a shape of a mindmap or a kanban
 * board: the closer `-)` follows only a string, so a text without quotes would
 * not close the shape. A dash before the text, as in `(-"x")`, changes nothing:
 * the text is read the same with and without quotes.
 */
function dashFollows(_before: string, after: string): boolean {
  return after.startsWith("-")
}

/**
 * `dashFollows` for a shape of a kanban board, whose closer `-)` that does not
 * match its opener is printed as the matching one, which starts with no dash
 * (`findCloserRespellings`).
 */
function kanbanDashFollows(
  before: string,
  after: string,
  source: Source,
  _start: number,
  _end: number,
  node: Node,
): boolean {
  const { opener, range } = node as KanbanShape
  return (
    dashFollows(before, after) &&
    (opener === "(-" || source.text.slice(range[1] - 2, range[1]) !== "-)")
  )
}

/** Whether a link of a Wardley map has an arrow between its names. */
function hasArrow(node: Node): boolean {
  return (node as Node & { arrow?: unknown }).arrow !== null
}

/**
 * Where mermaid.js reads the name of a class or of a namespace: the context of
 * its lexer (diagrams/class.md, Units and contexts).
 */
type ClassNameContext = "statement" | "class" | "namespace" | "namespace-body"

/** A word that is a keyword only in some contexts. */
interface ClassContextKeyword {
  readonly contexts: readonly ClassNameContext[]
  /**
   * Whether what follows the name makes the word the keyword, where only some
   * text does: `after` is the rest of the line after the name.
   */
  readonly isReadBefore?: (after: string, node: ClassName) => boolean
}

/** A keyword that only the statement context reads, whatever follows. */
const statementKeyword: ClassContextKeyword = { contexts: ["statement"] }

/**
 * The keywords of a class diagram that only some contexts read, each with the
 * rules of the lexer that read it (diagrams/class.md, The statement context
 * and The namespace body context).
 */
const classContextKeywords: ReadonlyMap<string, ClassContextKeyword> = new Map<
  string,
  ClassContextKeyword
>([
  // The statement context, rule 3: before a `:`.
  [
    "accTitle",
    {
      contexts: ["statement"],
      isReadBefore: (after) => after.trimStart().startsWith(":"),
    },
  ],
  // The statement context, rule 4: before a `:`. Rule 5 reads it before a `{`,
  // which no accepted input has after a name that this context reads.
  [
    "accDescr",
    {
      contexts: ["statement"],
      isReadBefore: (after) => after.trimStart().startsWith(":"),
    },
  ],
  // The statement context, rule 10: before whitespace. The word is taken for
  // the keyword wherever no `~` touches the printed name: the printer puts no
  // space before the `~` of a generic type, and keeps what is written before
  // two `~` with nothing between them (docs/class.md, Generic types).
  [
    "call",
    {
      contexts: ["statement"],
      isReadBefore: (after, node) =>
        node.generic === null && !after.startsWith("~"),
    },
  ],
  // The statement context, rule 8.
  ["classDiagram", statementKeyword],
  // The statement context, rule 12.
  ["classDef", statementKeyword],
  ["style", statementKeyword],
  // The statement context, rule 13; the namespace context, rule 2; the
  // namespace body context, rule 2.
  ["namespace", { contexts: ["statement", "namespace", "namespace-body"] }],
  // The statement context, rule 14; the namespace body context, rule 7.
  ["class", { contexts: ["statement", "namespace-body"] }],
])

/**
 * The words that the lexer of a class diagram reads as a unit of its own where
 * they stand as a name, which a name between backquotes is not: those of
 * `classContextKeywords`, the other keywords, the targets of a link, and `o` of
 * the aggregation. A name of one of them is rejected, or is read as another
 * statement, without the backquotes.
 */
const classNameReserved: ReadonlySet<string> = new Set([
  ...classContextKeywords.keys(),
  "_blank",
  "_parent",
  "_self",
  "_top",
  "callback",
  "click",
  "cssClass",
  "href",
  "link",
  "note",
  "o",
])

/**
 * The name of a class or of a namespace that every version of mermaid.js that
 * reads a name between backquotes reads the same without them: a word of ASCII
 * letters, digits, and `_` that is none of `classNameReserved` and joins no
 * line of a direction (`joinsDirectionLine`). Spaces and other characters are
 * not read the same: a name of two words is the two words joined without the
 * space.
 */
function className(text: string): string | undefined {
  return text !== "" &&
    [...text].every(isWordCharacter) &&
    !classNameReserved.has(text) &&
    !joinsDirectionLine(text)
    ? text
    : undefined
}

/**
 * The words that the printer keeps against a name where they touch it as
 * written: the keyword of an empty description block, and the `href` of a click
 * statement. Every other word that can follow a name gets a space before it.
 */
const wordsKeptAfterName: readonly string[] = ["accDescr", "href"]

/**
 * Whether a name between backquotes would make, without them, a word with the
 * letters, digits, or `_` that touch it: one of `wordsKeptAfterName` after it,
 * or those of the name before it, where mermaid.js does not read the whole as a
 * name where it stands, between the texts that the printer keeps before and
 * after it (docs/class.md, Quotes).
 */
function joinsClassWord(
  _before: string,
  after: string,
  source: Source,
  start: number,
  end: number,
  node: Node,
  found: ReadonlyMap<number, Respelling>,
): boolean {
  const written = node as ClassName | ClassNamespaceStatement
  const { prefix, name } = written
  if (name.type !== "StringLiteral") return false
  // Without its backquotes a name that touches an unclosed directive would be
  // part of the argument of that directive (`%%{init: dark`A``).
  if (
    !isWhitespace(source.text[start - 1] ?? "") &&
    isAfterUnclosedDirective(source, start)
  )
    return true
  if (wordsKeptAfterName.some((word) => after.startsWith(word))) return true
  if (prefix === null) return false
  const head = textRead(source, prefix.range[0], start)
  let from = head.length
  while (isWordCharacter(head[from - 1])) from--
  if (from === head.length) return false
  const word = head.slice(from) + name.value
  const keyword = classContextKeywords.get(word)
  const isKeyword =
    keyword === undefined
      ? classNameReserved.has(word)
      : keyword.contexts.includes(classNameContext(source, written)) &&
        (keyword.isReadBefore?.(after, node as ClassName) ?? true)
  // The lexer tries the direction line in the statement context only, which no
  // line of the body of a namespace starts in (diagrams/class.md, The direction
  // line).
  return (
    isKeyword ||
    (!isInNamespaceBody(source, written) &&
      joinsDirectionAround(source, word, start, end, found))
  )
}

/**
 * The context in which mermaid.js reads the name of `node` (diagrams/class.md,
 * The class context, The namespace context, and The namespace body context).
 */
function classNameContext(
  source: Source,
  node: ClassName | ClassNamespaceStatement,
): ClassNameContext {
  if (node.type === "ClassNamespaceStatement") return "namespace"
  const keyword = findStructuralTokenEndingBefore(source, node.range[0])
  if (keyword?.type === "Keyword" && keyword.value === "class") return "class"
  return isInNamespaceBody(source, node) ? "namespace-body" : "statement"
}

/** Whether `node` lies in the body of a namespace. */
function isInNamespaceBody(
  source: Source,
  node: ClassName | ClassNamespaceStatement,
): boolean {
  // The statements of a diagram do not overlap, so the first one that ends at
  // or after the node holds it.
  const { body } = source.root.body as ClassDiagram
  const statement =
    body[findFirstIndex(body, (item) => item.range[1] >= node.range[1])]
  return statement !== node && statement.type === "ClassNamespaceStatement"
}

/**
 * Whether a word of which only a part is between backquotes, from `start` to
 * `end`, is read without them as part of a direction line: it ends with
 * `direction` and the name of a direction starts the next text, or it starts
 * with the name of a direction and `direction` ends the text before it
 * (diagrams/class.md, The direction line). The printer keeps the order of the
 * texts. The next text is judged as written: where it is a name that would
 * make the direction line by losing its backquotes, that name keeps them,
 * since it sees what is printed before it (`found`).
 */
function joinsDirectionAround(
  source: Source,
  word: string,
  start: number,
  end: number,
  found: ReadonlyMap<number, Respelling>,
): boolean {
  if (word.endsWith("direction")) {
    const next = textAfterWhitespace(source, end)
    if (directionNames.some((direction) => next.startsWith(direction)))
      return true
  }
  return (
    directionNames.some((direction) => word.startsWith(direction)) &&
    followsDirectionKeyword(source, start, found)
  )
}

/**
 * The rest of the line of the first text at or after `offset` that is not
 * whitespace, as the lexer reads it.
 */
function textAfterWhitespace(source: Source, offset: number): string {
  let position = offset
  for (;;) {
    const read = skipRemoved(source, position)
    if (read !== position) position = read
    else if (
      position < source.text.length &&
      isWhitespace(source.text[position])
    )
      position++
    else break
  }
  return textRead(source, position, lineEndOf(source, position))
}

/**
 * Whether the text that is printed before the word that the text at `offset`
 * continues ends with a `direction` that can start a direction line, with
 * whitespace between. A name there that loses its backquotes (`found`) ends
 * with its own characters.
 */
function followsDirectionKeyword(
  source: Source,
  offset: number,
  found: ReadonlyMap<number, Respelling>,
): boolean {
  let position = previousRead(source, offset)
  while (isWordCharacter(source.text[position]))
    position = previousRead(source, position)
  const wordStart = position + 1
  while (position >= 0 && isWhitespace(source.text[position]))
    position = previousRead(source, position)
  const end = position + 1
  let opening: number | null = null
  if (source.text[position] === "`") {
    opening = source.text.lastIndexOf("`", position - 1)
    if (!found.has(opening)) return false
    position = previousRead(source, position)
  }
  for (const character of [..."direction"].toReversed()) {
    if (position === opening) position = previousRead(source, position)
    if (source.text[position] !== character) return false
    position = previousRead(source, position)
  }
  return !isCutOffFromDirectionLine(source, end, wordStart)
}

/**
 * Whether the printed text holds a U+2028, a U+2029, or a line break between
 * the last place before the `direction` that ends at `end` where mermaid.js
 * tries the direction line and that `direction`, so that no direction line is
 * read there (diagrams/class.md, The direction line). It tries it where it
 * starts to read a unit in the statement context: at the keyword of a title, a
 * description, or a class statement, whose rest it reads in other contexts, at
 * the start of a direction line, at the `%%` of a comment, at the `:` of a label
 * or a member, and at the last `:` before `direction` in a style. A `direction`
 * elsewhere, such as a name in a relation, starts a unit of its own. `before`
 * is where the word after it starts.
 */
function isCutOffFromDirectionLine(
  source: Source,
  end: number,
  before: number,
): boolean {
  // A comment is printed as written, but for the whitespace at its end.
  const comment = findTriviaAt(source, end - 1)
  if (comment !== undefined)
    return [...textRead(source, comment.range[0], end)].some(isLineSeparator)
  const { body } = source.root.body as ClassDiagram
  const statement = body[
    findFirstIndex(body, (item) => item.range[1] >= end)
  ] as ClassDiagram["body"][number] | undefined
  if (statement === undefined) return false
  const [start, statementEnd] = statement.range
  const isTitle =
    statement.type === "ClassAccTitleStatement" ||
    statement.type === "ClassAccDescrStatement"
  const isReadFromStart =
    isTitle ||
    statement.type === "ClassDirectionStatement" ||
    statement.type === "ClassDeclaration"
  const isStyle =
    statement.type === "ClassStyleStatement" ||
    statement.type === "ClassClassDefStatement"
  const keptBreaks = findKeptBreaks(source, start, statementEnd)
  const keepsEveryBreak =
    (isTitle && keepsDirectionValue(source, statement)) ||
    keepsDirectionBreaks(source, statement)

  /** Whether the printer keeps a line terminator of a gap between tokens. */
  function keepsTerminator(from: number, to: number): boolean {
    const gap = textRead(source, from, to)
    const hasSeparator = [...gap].some(isLineSeparator)
    // A member line is kept as written.
    if (
      statement?.type === "ClassMemberStatement" &&
      statement.member !== null &&
      from >= statement.member.range[0]
    )
      return hasSeparator
    // A line break that is joined takes the whole gap with it.
    if (gap.includes("\n"))
      return keepsEveryBreak || gapKeepsLineBreak(source, keptBreaks, from, to)
    // Beside a comment or a directive, the whitespace stays as written, as
    // the whole of a line that is printed as written does.
    return (
      hasSeparator &&
      (findTriviaBetween(source, from, to).length > 0 ||
        findClassKeptLines(source).verbatim.has(lineStartOf(source, from)) ||
        !printsSeparatorGapAsSpaces(source, from, to))
    )
  }

  let isCut = false
  let from = end
  for (
    let token = findStructuralTokenEndingBefore(source, before);
    token !== undefined && token.range[0] >= start;
    token = findStructuralTokenEndingBefore(source, token.range[0])
  ) {
    isCut ||= keepsTerminator(token.range[1], from)
    from = token.range[0]
    // The printer keeps the U+2028 and U+2029 inside a token.
    const text = textRead(source, from, Math.min(token.range[1], end))
    let colon = -1
    if (isStyle) colon = text.lastIndexOf(":")
    else if (!isReadFromStart && token.value === ":") colon = 0
    isCut ||= [...text.slice(Math.max(colon, 0))].some(isLineSeparator)
    if (colon !== -1) return isCut
  }
  return isReadFromStart && isCut
}

/**
 * The name of a subgraph, a flow, or a connector without quotes, where every
 * version of mermaid.js reads it the same as in quotes: ASCII letters, digits,
 * `_`, `-`, spaces, and characters outside ASCII that are no whitespace, which
 * the parser reads as that name where it stands alone after its keyword
 * (`readsAsName`). Names with other characters, such as `&`, `~`, and `*`, are
 * not read the same by every version. A name that starts with `-` looks like a
 * link, the name `direction` like the direction of the subgraph, and the spaces
 * at an end of a name would not show, so those keep their quotes
 * (docs/printed-form.md, rule 3). Whether a name would join a
 * line of a direction is judged with what follows it (`joinsHeadingName`).
 */
function headingName(text: string, source: Source): string | undefined {
  return !text.startsWith("-") &&
    !text.startsWith(" ") &&
    !text.endsWith(" ") &&
    text !== "direction" &&
    [...text].every(isHeadingNameCharacter) &&
    readsAsName(text, source)
    ? text
    : undefined
}

/** Whether a character can stand in a name without quotes. */
function isHeadingNameCharacter(character: string): boolean {
  return (
    isWordCharacter(character) ||
    character === "-" ||
    character === " " ||
    (character.codePointAt(0)! >= 0x80 && !isWhitespace(character))
  )
}

/** The names that `readsAsName` has read, by source. */
const headingNamesBySource = new WeakMap<Source, Map<string, boolean>>()

/**
 * Whether the parser reads `name` without quotes as the name of a subgraph, or,
 * in an agentflow diagram, of a flow and of a connector, where nothing else
 * stands in a diagram. Each name of a source is read once.
 */
function readsAsName(name: string, source: Source): boolean {
  let names = headingNamesBySource.get(source)
  if (names === undefined) headingNamesBySource.set(source, (names = new Map()))
  let reads = names.get(name)
  if (reads === undefined) {
    const texts =
      source.root.body.type === "AgentflowDiagram"
        ? [
            `agentflow-beta TB\nflow ${name}\nend\n`,
            `agentflow-beta TB\nconnector ${name}\n`,
          ]
        : [`flowchart LR\nsubgraph ${name}\nend\n`]
    names.set(
      name,
      (reads = texts.every((text) => parsedHeadingName(text) === name)),
    )
  }
  return reads
}

/**
 * The name that the parser reads in a diagram of one subgraph, flow, or
 * connector, or undefined where it reads anything else.
 */
function parsedHeadingName(text: string): string | undefined {
  let body: Root["body"]
  try {
    body = parse(text).body
  } catch (error) {
    if (error instanceof Error && error.name === "ParseError") return undefined
    throw error
  }
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return undefined
  const [statement, ...others] = body.body
  if (others.length > 0) return undefined
  if (statement?.type === "FlowchartSubgraphStatement")
    return statement.name?.kind === "text" ? statement.name.value : undefined
  if (
    statement?.type !== "AgentflowFlowStatement" &&
    statement?.type !== "AgentflowConnectorStatement"
  )
    return undefined
  const [part, ...rest] = statement.name?.parts ?? []
  return rest.length === 0 && part?.kind === "text" ? part.value : undefined
}

/**
 * Whether a name of a subgraph, a flow, or a connector without quotes would
 * take in what follows it: a word that touches it, or, where it ends with
 * `direction`, the name of a direction after it, which the lexer reads with it
 * as one line across whitespace and line breaks (see `joinsDirectionLine`). The
 * `;` between them does not count, since the printer may put the statements on
 * lines of their own.
 */
function joinsHeadingName(
  before: string,
  after: string,
  source: Source,
  start: number,
  end: number,
): boolean {
  if (wordFollows(before, after)) return true
  if (!source.text.slice(start, end - 1).endsWith("direction")) return false
  let position = skipRemoved(source, end)
  while (
    position < source.text.length &&
    (isWhitespace(source.text[position]) || source.text[position] === ";")
  )
    position = skipRemoved(source, position + 1)
  const next = textRead(source, position, lineEndOf(source, position))
  return [...directionNames, "TD"].some((name) => next.startsWith(name))
}

/**
 * `joinsHeadingName` for the name of a subgraph: the description blocks that
 * move to lines of their own join nothing. Lines printed as written move none.
 */
function joinsSubgraphName(
  before: string,
  after: string,
  source: Source,
  start: number,
  end: number,
  node: Node,
): boolean | "as-written" {
  if (!joinsHeadingName(before, after, source, start, end)) return false
  return movesHeaderBlocks(source, node as FlowchartSubgraphStatement)
    ? "as-written"
    : true
}

/**
 * The text of a label, or the title of a connector, that mermaid.js reads the
 * same in quotes and without them in every position where it stands, in every
 * version that reads it: it starts with a letter, a digit, or `_`, so that the
 * padding inside its brackets is dropped and no `/`, `\`, or `-` opens another
 * shape, ends with no space, and holds ASCII letters, digits, spaces, and `_`,
 * `-`, `.`, `,`, `:`, `!`, and `?`. A text with another character, such as a
 * backquote that would start a markdown string, stays as written.
 */
function labelText(text: string): string | undefined {
  const first = text[0]
  return first !== undefined &&
    isWordCharacter(first) &&
    !text.endsWith(" ") &&
    [...text].every(
      (character) =>
        isWordCharacter(character) || " -.,:!?".includes(character),
    )
    ? text
    : undefined
}

/**
 * The title or the label of an agentflow diagram, which the examples write in
 * quotes: any text that a string holds with the same reading, so one that is
 * not only whitespace, with no space, tab, or line terminator at its ends,
 * without a `"`, and not starting with a backquote, which would start a
 * markdown string.
 */
function agentflowText(text: string): string | undefined {
  return text.trim() !== "" &&
    !isSpaceTabOrLineTerminator(text[0]) &&
    !isSpaceTabOrLineTerminator(text[text.length - 1]) &&
    !text.includes('"') &&
    !text.startsWith("`")
    ? text
    : undefined
}

/** Whether a character is a space, a tab, or one that ends a line. */
function isSpaceTabOrLineTerminator(character: string): boolean {
  return (
    isSpaceOrTab(character) ||
    isLineSeparator(character) ||
    character === "\n" ||
    character === "\r"
  )
}

/**
 * The label of a link: a text of `labelText` in which `%%` counts as nothing,
 * since it starts no comment there.
 */
function linkLabelText(text: string): string | undefined {
  return labelText(text.replaceAll("%%", "")) === undefined ? undefined : text
}

/**
 * The label of a link of an agentflow diagram between `|`: a text of
 * `linkLabelText`, or one that also holds a `/` after its start. A label with
 * `%%` keeps its quotes there (`findLinkLabelRespellings`).
 */
function pipedAgentflowLabelText(text: string): string | undefined {
  return linkLabelText(text.replaceAll("/", ".")) === undefined
    ? undefined
    : text
}

/**
 * The title of a subgraph between brackets: a text of `labelText` in which a
 * tab counts as a space. The brackets show where the title starts and where it
 * ends, so a tab between its words needs no quotes, and the versions that count
 * draw the title the same with them and without them (docs/flowchart.md,
 * Quotes). The name of a subgraph has no brackets round it, and keeps its
 * quotes for a tab (`keepsQuotesForTab`).
 */
function bracketedTitleText(text: string): string | undefined {
  return labelText(text.replaceAll("\t", " ")) === undefined ? undefined : text
}

/**
 * The text of a label between the arrows of a solid link (`-- text -->`), which
 * a `--` in the text ends, or reads as an arrow with the letters around it
 * (`go--on` has the arrow `--o`): a text of `labelText` without a `--`.
 */
function solidLinkLabelText(text: string): string | undefined {
  return text.includes("--") ? undefined : linkLabelText(text)
}

/** The text of a label of a flowchart between the arrows of a dotted link. */
function dottedLinkLabelText(text: string): string | undefined {
  return text.includes(".") ? undefined : linkLabelText(text)
}

/** The line of the opening arrow of a link, or undefined for a label between `|`. */
function openingLineOf(node: Node): string | undefined {
  return (node as Node & { opening?: { line?: string } | null }).opening?.line
}

/** Whether a link of a flowchart has its label between two dotted arrows. */
function isDottedArrowLabel(node: Node): boolean {
  return openingLineOf(node) === "dotted"
}

/** Whether a link has its label between two solid arrows. */
function isSolidArrowLabel(node: Node): boolean {
  return openingLineOf(node) === "solid"
}

/**
 * Whether a link has its label between `|`, or between two thick arrows: the
 * labels between dotted and solid arrows end at a `.` and a `--`.
 */
function isPipedOrThickLabel(node: Node): boolean {
  const line = openingLineOf(node)
  return line === undefined || line === "thick"
}

/** Whether a link of an agentflow diagram has its label between `|`. */
function isPipedLabel(node: Node): boolean {
  return openingLineOf(node) === undefined
}

/**
 * Whether a word follows a name at once, with no space between them (an empty
 * description block, `accDescr {}`, that the line holds after it): a name
 * without quotes would take the word into itself.
 */
function wordFollows(_before: string, after: string): boolean {
  return isWordCharacter(after[0])
}

/** Whether the name of a flow or a connector is one label. */
function hasOnePart(node: Node): boolean {
  return (node as AgentflowName).parts.length === 1
}

/**
 * What a value of the arguments of a C4 statement is, from its keyword and its
 * place (`c4ArgumentFields`): the field there, `""` after the listed ones,
 * where the sprite, the tags, and the link stand, and undefined for a value
 * that is no string or text without quotes, as a named attribute is none.
 */
function c4ArgumentOf(
  node: Node,
  item: Node,
  index: number,
): string | undefined {
  return item.type === "C4Literal" || item.type === "StringLiteral"
    ? (c4ArgumentFields[(node as C4Call).keyword][index] ?? "")
    : undefined
}

/**
 * Whether a value of the arguments of a C4 statement is a name. The ends of a
 * `RelIndex` stay as written: the examples write none.
 */
function isC4Name(node: Node, item: Node, index: number): boolean {
  return (
    (node as C4Call).keyword !== "RelIndex" &&
    c4NameFields.has(c4ArgumentOf(node, item, index) ?? "")
  )
}

/**
 * Whether a value of the arguments of a C4 statement is a text: any value of an
 * element, a boundary, or a relationship but a name and the index of a
 * `RelIndex` (docs/printed-form.md, Forms decided under rule 4). The values of
 * an update statement set a style.
 */
function isC4Text(node: Node, item: Node, index: number): boolean {
  const role = c4ArgumentOf(node, item, index)
  return (
    node.type !== "C4UpdateStatement" &&
    role !== undefined &&
    role !== "index" &&
    !c4NameFields.has(role)
  )
}

/**
 * A name of a C4 diagram that every version of mermaid.js reads the same
 * without quotes. The lexer takes any character but a `,` into an argument
 * without quotes, but a `$` at its start begins a key, and `%%{` begins a
 * directive. A name with a `)` keeps its quotes, since the call would look
 * closed after it, and so does one with whitespace at an end, which the quotes
 * show to be part of it (docs/c4.md, Quotes).
 */
function c4Name(text: string): string | undefined {
  return text !== "" &&
    text.trim() === text &&
    !text.startsWith("$") &&
    !text.includes(",") &&
    !text.includes(")") &&
    !text.includes("%%{") &&
    !holdsLineTerminator(text)
    ? text
    : undefined
}

/**
 * A text of a C4 diagram that can be put in quotes: one without a `"`, which
 * would end the string, and without a line break, which the printer keeps
 * where it is written.
 */
function c4Text(text: string): string | undefined {
  return text !== "" && !text.includes('"') && !holdsLineTerminator(text)
    ? text
    : undefined
}

/**
 * Whether a name in quotes of a C4 call is not followed by a `,` right away,
 * in the text as written or as the printer adds one (`findC4Adjacency`): a
 * text without quotes would take a space after it into its value.
 */
function c4NameIsNotBeforeComma(
  _before: string,
  after: string,
  source: Source,
  _start: number,
  stringEnd: number,
  node: Node,
): boolean {
  return (
    !after.startsWith(",") &&
    !findC4Adjacency(source, node as C4Call).ends.has(stringEnd)
  )
}

/**
 * Whether a text without quotes of a C4 call does not stand right after a `,`
 * or a `(` and right before a `,` on its line, once the whitespace that the
 * printer replaces is taken away. mermaid.js reads a string only after ASCII
 * spaces, so a tab, a line break, or any other space before it makes the quotes
 * part of the text, and a string followed by anything but a `,` is followed by
 * a unit of its own. The printer sets one space after a `,`, none after a `(`,
 * and none before a `,` that follows a text without quotes, and writes any
 * other gap as it is (docs/c4.md, Argument spacing).
 */
function c4TextIsNotBetweenCommas(
  before: string,
  after: string,
  source: Source,
  start: number,
  _stringEnd: number,
  node: Node,
): boolean {
  let gap = before.length
  while (gap > 0 && isInlineWhitespace(before[gap - 1])) gap--
  const previous = before[gap - 1]
  let next = 0
  while (next < after.length && isInlineWhitespace(after[next])) next++
  // Where the printer adds the comma before the text, it writes one space
  // after it, in place of what stands there.
  if (findC4Adjacency(source, node as C4Call).starts.has(start))
    return after[next] !== ","
  return (
    after[next] !== "," ||
    previous === undefined ||
    "\r\u2028\u2029".includes(previous) ||
    (previous !== "," &&
      previous !== "(" &&
      [...before.slice(gap)].some((character) => character !== " "))
  )
}

/**
 * The rules of the arguments of the calls of a C4 diagram: a name without
 * quotes, which the examples write so, and a text in quotes. The settings of an
 * update and a named attribute stay as written.
 */
const c4Arguments: readonly QuoteRule[] = [
  bare(c4Name, { when: isC4Name, joins: c4NameIsNotBeforeComma }),
  quoted(c4Text, {
    when: isC4Text,
    joins: c4TextIsNotBetweenCommas,
    standsAlone: true,
  }),
]

/**
 * The fields that are written with or without quotes, by the type of the node
 * and the field, in the form that the examples in the documentation of the
 * pinned mermaid.js use at least twice as often as the other
 * (docs/compatibility.md, Spellings that are drawn the same): the three fields
 * of a link of a sankey diagram, the names and the roles of an ER diagram, the
 * names, the values, and the classes of a requirement diagram, the names of a
 * Wardley map, the branches of a gitGraph, the texts of a quadrant chart, the
 * titles and the categories of an XY chart, the names, the labels, and the
 * values of a venn diagram, the names, the labels, and the metadata of a use
 * case diagram, the names and the texts of the calls of a C4 diagram, and the
 * names of the subgraphs, flows, and connectors of a flowchart and an
 * agentflow. A field may have several rules, which tell the roles of
 * the field apart by the node (the name of an actor without an id, the label of
 * an actor with one).
 */
const quoteRules: Readonly<
  Record<string, Readonly<Record<string, QuoteRule | readonly QuoteRule[]>>>
> = {
  ArchitectureGroupStatement: {
    title: bare(architectureLabel, { wrapped: ["[", "]"] }),
  },
  ArchitectureServiceStatement: {
    title: bare(architectureLabel, { wrapped: ["[", "]"] }),
  },
  AgentflowConnectorStatement: {
    title: quoted(agentflowText, {
      standsAlone: true,
      afterTextOnItsLine: true,
    }),
  },
  AgentflowFlowStatement: {
    title: quoted(agentflowText, {
      standsAlone: true,
      afterTextOnItsLine: true,
    }),
  },
  AgentflowLink: {
    label: [
      bare(pipedAgentflowLabelText, { when: isPipedLabel }),
      bare(solidLinkLabelText, { when: isSolidArrowLabel }),
    ],
  },
  AgentflowName: {
    parts: bare(headingName, {
      when: hasOnePart,
      joins: joinsHeadingName,
      keepsQuotesForTab: true,
      keepsRunsUnquoted: true,
      beforeSpacedComment: true,
    }),
  },
  AgentflowShape: {
    label: quoted(agentflowText, {
      standsAlone: true,
      afterTextOnItsLine: true,
    }),
  },
  C4BoundaryStatement: { arguments: c4Arguments },
  ClassName: {
    name: bare(className, {
      joins: joinsClassWord,
      unquotedBesidePercents: true,
      beforeSpacedComment: true,
    }),
  },
  ClassNamespaceStatement: {
    name: bare(className, {
      joins: joinsClassWord,
      unquotedBesidePercents: true,
      beforeSpacedComment: true,
    }),
  },
  C4ElementStatement: { arguments: c4Arguments },
  C4RelationshipStatement: { arguments: c4Arguments },
  C4UpdateStatement: { arguments: c4Arguments },
  FlowchartLink: {
    label: [
      bare(linkLabelText, { when: isPipedOrThickLabel }),
      bare(dottedLinkLabelText, { when: isDottedArrowLabel }),
      bare(solidLinkLabelText, { when: isSolidArrowLabel }),
    ],
  },
  FlowchartShape: { label: bare(labelText) },
  FlowchartSubgraphStatement: {
    name: bare(headingName, {
      joins: joinsSubgraphName,
      keepsQuotesForTab: true,
      keepsRunsUnquoted: true,
      partlyQuoted: true,
    }),
    title: bare(bracketedTitleText),
  },
  KanbanShape: { label: bare(shapeText, { joins: kanbanDashFollows }) },
  MindmapShape: { label: bare(shapeText, { joins: dashFollows }) },
  ErEntityReference: { name: bare(erName) },
  ErEntityStatement: {
    name: bare(erName, { joins: followsKeywordAsOneName }),
  },
  ErRelationshipStatement: { role: bare(erName) },
  ErSubgraphStatement: {
    id: bare(erName, { joins: followsKeywordAsOneName }),
  },
  QuadrantAxisStatement: {
    end: bare(quadrantLabel),
    start: bare(quadrantLabel),
  },
  QuadrantPointStatement: { name: bare(quadrantName) },
  QuadrantQuadrantStatement: { text: bare(quadrantLabel) },
  UsecaseActor: {
    label: [
      bare(usecaseName, { when: hasNoId }),
      quoted(usecaseLabel, { when: hasId, standsAlone: true }),
    ],
  },
  UsecaseEntity: {
    label: [
      bare(usecaseName, { when: hasNoId }),
      quoted(usecaseLabel, { when: isInParentheses, standsAlone: true }),
      bare(usecaseBracketLabel, { when: isInSquareBrackets }),
    ],
  },
  UsecaseMetadataAssignmentStatement: { target: bare(usecaseName) },
  UsecaseMetadataProperty: {
    key: bare(usecaseWord),
    value: [
      quoted(usecaseWord, { when: isIcon, standsAlone: true }),
      bare(usecaseWord, { when: isNoIcon }),
    ],
  },
  UsecaseNoteStatement: { label: quoted(usecaseLabel, { standsAlone: true }) },
  UsecaseRelationshipStatement: {
    label: quoted(usecaseLabel, { standsAlone: true }),
  },
  UsecaseSystemBoundaryStatement: {
    title: [
      bare(usecaseName, { when: hasNoId }),
      quoted(usecaseLabel, { when: hasId, standsAlone: true }),
    ],
  },
  VennStyleProperty: {
    value: bare(vennStyleValue),
  },
  VennStyleStatement: { targets: bare(vennName) },
  VennSubsetStatement: {
    label: quoted(vennLabel, {
      wrapped: ["[", "]"],
      standsAlone: true,
      keepsTextWithTrivia: true,
    }),
    sets: bare(vennName),
  },
  VennTextStatement: {
    targets: bare(vennName),
    // A number is read as the id without quotes too, but a label cannot follow
    // it (docs/venn.md, Quotes).
    id: [bare(vennName), bare(vennNumber, { when: hasNoLabel })],
    label: quoted(vennLabel, {
      wrapped: ["[", "]"],
      standsAlone: true,
      keepsTextWithTrivia: true,
    }),
  },
  XychartBand: { categories: bare(xychartCategory) },
  XychartPlotStatement: { title: quoted(xychartText) },
  XychartTitleStatement: { value: quoted(xychartText) },
  XychartXAxisStatement: { title: quoted(xychartText) },
  XychartYAxisStatement: { title: quoted(xychartText) },
  RequirementClassDefStatement: {
    cssClasses: bare(wordWithout(requirementReserved, { digits: true })),
  },
  RequirementClassStatement: {
    cssClasses: requirementListRule,
    names: requirementListRule,
  },
  RequirementElementField: {
    value: bare(
      wordWithout(requirementReserved, { spaces: true, digits: true }),
      { keepsQuotesForTab: true },
    ),
  },
  RequirementClassShorthandStatement: {
    cssClasses: requirementListRule,
    name: requirementNameRule,
  },
  RequirementElementStatement: {
    cssClasses: requirementListRule,
    name: requirementNameRule,
  },
  RequirementRelationshipStatement: {
    left: requirementNameRule,
    right: requirementNameRule,
  },
  RequirementRequirementStatement: {
    cssClasses: requirementListRule,
    name: requirementNameRule,
  },
  RequirementStyleStatement: {
    names: bare(wordWithout(requirementReserved, { digits: true })),
  },
  RequirementValueField: {
    value: bare(
      wordWithout(requirementReserved, { spaces: true, digits: true }),
      { keepsQuotesForTab: true },
    ),
  },
  GitgraphBranchStatement: {
    name: bare(gitgraphReference, { joins: touchesDashes }),
  },
  GitgraphCheckoutStatement: {
    branch: bare(gitgraphReference, { joins: touchesDashes }),
  },
  GitgraphMergeStatement: {
    branch: bare(gitgraphReference, { joins: touchesDashes }),
  },
  SankeyLinkStatement: {
    source: bare(sankeyName),
    target: bare(sankeyName),
    value: bare((text) => {
      const field = sankeyValueField(text)
      return field === undefined ? undefined : (shortestNumber(field) ?? field)
    }),
  },
  WardleyAcceleratorStatement: {
    name: quoted(wardleyName, { drawnWithoutRuns: true }),
  },
  WardleyAnchorStatement: {
    name: bare(wardleyName, { joins: touchesDashes }),
  },
  WardleyComponentStatement: {
    name: bare(wardleyName, { joins: touchesDashes }),
  },
  WardleyDeacceleratorStatement: {
    name: quoted(wardleyName, { drawnWithoutRuns: true }),
  },
  WardleyEvolutionStage: {
    name: bare(wardleyName, {
      joins: touchesDashes,
      drawnWithoutRuns: true,
    }),
    secondName: bare(wardleyName, {
      joins: touchesDashes,
      drawnWithoutRuns: true,
    }),
  },
  WardleyEvolveStatement: {
    component: bare(wardleyName, { joins: touchesDashes }),
  },
  // Two names without an arrow between them, `A B`, read as one name.
  WardleyLinkStatement: {
    from: bare(wardleyName, { when: hasArrow, joins: touchesDashes }),
    to: bare(wardleyName, { when: hasArrow, joins: touchesDashes }),
  },
  WardleyPipelineComponent: { name: quoted(wardleyName) },
  WardleyPipelineStatement: {
    parent: bare(wardleyName, { joins: touchesDashes }),
  },
}

/** The kept lines of the diagram types that have fields in `bareFields`. */
const keptLinesOf: Readonly<Record<string, (source: Source) => KeptLines>> = {
  agentflow: findAgentflowKeptLines,
  er: findErKeptLines,
  "flowchart-elk": findFlowchartKeptLines,
  "flowchart-v2": findFlowchartKeptLines,
  kanban: findKanbanKeptLines,
  mindmap: findMindmapKeptLines,
  quadrantChart: findQuadrantKeptLines,
  requirement: findRequirementKeptLines,
  sankey: findSankeyKeptLines,
  swimlane: findFlowchartKeptLines,
  usecase: findUsecaseKeptLines,
  venn: findVennQuoteKeptLines,
  xychart: findXychartKeptLines,
}

const keptLinesOfSources = new WeakMap<Source, KeptLines | null>()

/**
 * The lines of a source that the printer writes as they are, from the function
 * of its diagram type in `keptLinesOf`, or null where the type has none. The
 * lines are found once for a source, since a field asks for them.
 */
function keptLinesOfSource(source: Source): KeptLines | null {
  let kept = keptLinesOfSources.get(source)
  if (kept === undefined) {
    kept = keptLinesOf[source.root.diagramType]?.(source) ?? null
    keptLinesOfSources.set(source, kept)
  }
  return kept
}

/** The text written at `start` without the `;` that the line rule ignores. */
function withoutIgnoredSemicolons(
  source: Source,
  start: number,
  written: string,
): string {
  let result = ""
  for (let index = 0; index < written.length; index++) {
    if (!source.ignoredSemicolons.has(start + index)) result += written[index]
  }
  return result
}

/**
 * Whether the line of an offset is one that the printer writes as it is, or
 * keeps whole, because of a `;` or a number that the lexer reads with what
 * follows: the characters that touch a text stay there, and a text without
 * quotes could join them into one name. A diagram type without a function of
 * its own is told by a `;` on the printed line (see `findUnkeptPrintedLine`),
 * and also by a `%%` there unless `unquotedBesidePercents`.
 * A line that mermaid.js reads together with the next one, because a comment
 * region or a directive that is not closed removes a line feed of it, is one
 * too: it is printed as written, and a quote that comes between a U+2028 and a
 * comment would make the comment text.
 */
function isKept(
  source: Source,
  offset: number,
  unquotedBesidePercents: boolean,
): boolean {
  const kept = keptLinesOfSource(source)
  if (kept?.releases?.(offset) === true) return false
  const line = lineStartOf(source, offset)
  return (
    (kept === null
      ? holdsSemicolonOrPercents(
          source,
          findUnkeptPrintedLine(source, offset),
          unquotedBesidePercents,
        )
      : (source.root.diagramType !== "usecase" &&
          kept.joined.has(line) &&
          !(
            kept.ownIndentation?.has(line) !== true &&
            keptForDirectiveSemicolons(source, line, offset)
          )) ||
        kept.verbatim.has(line) ||
        holdsSemicolonAfterSplit(source, line, offset)) ||
    joinsNextLine(source, offset)
  )
}

/**
 * Whether the line that starts at `line` is split or loses the run of `;` that
 * ends it (see `splitBreaksOf`), and the printed line that holds `offset` keeps
 * a `;` of its own, so that its texts are printed as on that line written by
 * itself.
 */
function holdsSemicolonAfterSplit(
  source: Source,
  line: number,
  offset: number,
): boolean {
  const breaks = splitBreaksOf(source, line)
  if (breaks === undefined) return false
  const next = findFirstIndex(breaks, (at) => at > offset)
  return keepsOwnSemicolonIn(
    source,
    next === 0 ? line : breaks[next - 1],
    breaks[next] ?? lineEndOf(source, line),
  )
}

/**
 * Whether the quotes of a label that holds closed directives stay for what its
 * line holds beside the label: a `;` or a `%%` outside it, or a `;` or a `%%`
 * that the label holds outside its directives (docs/architecture.md, Quotes).
 */
function isKeptBesideLabel(
  source: Source,
  start: number,
  length: number,
): boolean {
  const [from, to] = findUnkeptPrintedLine(source, start)
  const around =
    source.text.slice(from, start) + source.text.slice(start + length, to)
  const label = withoutClosedDirectives(source, start, start + length)
  return (
    around.includes(";") ||
    around.includes("%%") ||
    label.includes(";") ||
    label.includes("%%") ||
    joinsNextLine(source, start)
  )
}

const lineStartsOfSources = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets where the printer starts a line inside a line of the source that
 * it splits: after the `{` that opens a body, after the `}` that closes it, and
 * after a C4 description block with a text. A `{` or a `}` of a text is neither.
 * The offsets are found once for a source, since a field asks for them.
 */
function findLineStarts(source: Source): ReadonlySet<number> {
  const found = lineStartsOfSources.get(source)
  if (found !== undefined) return found
  const starts = new Set<number>()
  for (const node of findNodes(source.root.body, () => true)) {
    let opening: Token | undefined
    if (node.type === "C4BoundaryStatement")
      opening = c4BoundaryBraces(source, node).opening
    else if (node.type === "ClassNamespaceStatement")
      opening = findNamespaceOpening(source, node)
    else if (node.type === "ClassDeclaration" && node.members !== null)
      opening = findMemberBraces(source, node).opening
    else if (node.type === "WardleyPipelineStatement")
      opening = findPipelineOpening(source, node)
    if (opening !== undefined) starts.add(opening.range[1])
    // What follows an empty description block stays on its line.
    if (
      (opening !== undefined ||
        (node.type === "C4AccDescrBlockStatement" && node.value !== null)) &&
      source.text[node.range[1] - 1] === "}"
    )
      starts.add(node.range[1])
  }
  lineStartsOfSources.set(source, starts)
  return starts
}

/**
 * The range of the printed line that holds the text at `offset`, in a diagram
 * type without a function in `keptLinesOf`. It is the line of the source, cut
 * where the printer starts or ends another line: at a first statement that
 * follows the header, which goes on a line after the header and the directives
 * between them unless its own text or a hidden form (see `keptByHiddenForm`)
 * keeps it there; where a line starts before the text (see `findLineStarts`);
 * before a `{` that follows it; and, in a class diagram, before the directives
 * between the text and the `}` of its body. A line that the printer keeps
 * together (see `staysOnOneLine`) is cut only at a `{` that is moved up to its
 * call (see `movesC4BoundaryBrace`).
 */
function findUnkeptPrintedLine(source: Source, offset: number): Range {
  let start = lineStartOf(source, offset)
  let end = lineEndOf(source, offset)
  const stays = staysOnOneLine(source, start)
  const diagram = source.root.body
  const first = "body" in diagram ? diagram.body[0] : undefined
  if (
    !stays &&
    first !== undefined &&
    first.range[0] > start &&
    first.range[0] <= offset &&
    !startsItsLine(source, first.range[0]) &&
    !keptByHiddenForm(source, start)
  )
    start = first.range[0]
  if (!stays && !keptByHiddenForm(source, lineStartOf(source, offset)))
    [start, end] = cutAtDirectivesBetween(source, [start, end], offset)
  for (const token of findTokensBetween(source, start, end)) {
    if (!isStructural(source, token)) continue
    const { value, range } = token
    if (value !== "{" && value !== "}") continue
    if (stays && !(value === "{" && movesC4BoundaryBrace(source, range[0])))
      continue
    if (range[0] <= offset) {
      if (findLineStarts(source).has(range[1])) start = range[1]
    } else if (value === "{") return [start, range[0]]
    // A `}` of a type argument or of a member text closes no body.
    else if (
      diagram.type === "ClassDiagram" &&
      findLineStarts(source).has(range[1])
    )
      return [start, findDirectiveRunStart(source, range[0])]
  }
  return [start, end]
}

/**
 * The part of the line `[start, end]` that holds `offset`, cut where the
 * printer puts directives between two statements on a line of their own (see
 * `takesDirectivesOnOwnLine`).
 */
function cutAtDirectivesBetween(
  source: Source,
  [start, end]: Range,
  offset: number,
): Range {
  let from = start
  for (const directive of source.root.directives) {
    const [directiveStart] = directive.range
    if (directiveStart <= from || directiveStart >= end) continue
    const next = findTokensBetween(source, directiveStart, end).find(
      (token) => token.type !== "Directive",
    )
    if (
      next === undefined ||
      !findStatementStarts(source).has(next.range[0]) ||
      !followsStructureOnItsLine(source, directiveStart) ||
      !takesDirectivesOnOwnLine(source, directiveStart)
    )
      continue
    if (next.range[0] <= offset) from = next.range[0]
    else if (directiveStart > offset) return [from, directiveStart]
  }
  return [from, end]
}

const statementStartsOfSources = new WeakMap<Source, ReadonlySet<number>>()

/** Where the statements of each body start, found once for a source. */
function findStatementStarts(source: Source): ReadonlySet<number> {
  let starts = statementStartsOfSources.get(source)
  if (starts === undefined) {
    starts = new Set(
      findNodes(source.root.body, () => true).flatMap((node) =>
        "body" in node && Array.isArray(node.body)
          ? node.body.map((statement: Node) => statement.range[0])
          : [],
      ),
    )
    statementStartsOfSources.set(source, starts)
  }
  return starts
}

/**
 * Whether a hidden form keeps the line that starts at `line` in a gitGraph, an
 * architecture diagram, or a Wardley map, so that the printer leaves a first
 * statement on the line of the header. The forms of the top level are those
 * that `createFlatHiddenDiagramPrinter` gives `findHiddenKeptLines`.
 */
function keptByHiddenForm(source: Source, line: number): boolean {
  const { body } = source.root
  if (
    body.type !== "GitgraphDiagram" &&
    body.type !== "ArchitectureDiagram" &&
    body.type !== "WardleyDiagram"
  )
    return false

  /** The forms that the printer of these diagrams collects from `items`. */
  function formsOf(items: readonly FlatHiddenStatement[]): Node[] {
    return items.flatMap((item) => [
      ...(item.type.endsWith("IgnoredText") ? [item] : []),
      ...wardleySuffixes(item),
      ...(item.type === "WardleyPipelineStatement"
        ? formsOf(wardleyPipelineBody(item))
        : []),
    ])
  }

  return findHiddenKeptLines(source, formsOf(body.body)).joined.has(line)
}

/**
 * Whether every `;` of a line of a requirement diagram lies in a closed
 * directive. mermaid.js removes the directive before it reads the line, so
 * such a `;` keeps no text in its quotes (docs/requirement.md, Directives). A
 * line that is kept for a `%% direction` keeps them: a statement stands after
 * the name on that line, and a name without quotes would take it in.
 */
function keptForDirectiveSemicolons(
  source: Source,
  line: number,
  offset: number,
): boolean {
  if (
    source.root.diagramType !== "requirement" ||
    findRequirementPercentDirectionLines(source).has(line)
  )
    return false
  const text = withoutClosedDirectives(source, line, lineEndOf(source, offset))
  return !text.includes(";")
}

/**
 * Whether the printed line in `range` holds a `;`, or a `%%` of a comment or a
 * directive that does not start the line. One also starts a line after a U+2028
 * or U+2029, with only whitespace and directives between: it stands apart from
 * the text before the character, and the printer puts it on a line of its own.
 */
function holdsSemicolonOrPercents(
  source: Source,
  [start, end]: Range,
  semicolonsOnly: boolean,
): boolean {
  const text = source.text.slice(start, end)
  if (text.includes(";")) return true
  if (semicolonsOnly) return false
  for (let at = text.indexOf("%%"); at >= 0;) {
    // A directive is read whole: the `%%` that closes it is not a comment.
    const trivia = findTriviaAt(source, start + at)
    const directive = trivia?.type === "Directive" ? trivia : undefined
    const mark = directive?.range[0] ?? start + at
    if (
      !startsItsLine(source, mark) &&
      textRead(source, start, mark).trim() !== ""
    )
      return true
    at = text.indexOf("%%", directive ? directive.range[1] - start : at + 2)
  }
  return false
}

/**
 * Whether the character at a side of a text without quotes touches another
 * unit, so that a space would come between them once the text is in quotes
 * (the `a` and the `-1` of `a-1`). A keyword is no such unit: the printer
 * writes a space after it in any case.
 */
function touchesToken(
  source: Source,
  offset: number,
  before: boolean,
): boolean {
  const read = before
    ? previousRead(source, offset)
    : skipRemoved(source, offset)
  const character = source.text[read]
  return (
    character !== undefined &&
    !isWhitespace(character) &&
    !";[".includes(character) &&
    (before || !isSeparatedComment(source, read)) &&
    source.root.tokens.find((token) =>
      before ? token.range[1] === read + 1 : token.range[0] === read,
    )?.type !== "Keyword"
  )
}

/**
 * Whether a text ends with `style` or `classDef` in any case: followed by a
 * `:` and a `#`, and by a `;` on the line, it would start the line rule that
 * ignores the `;` (docs/compatibility.md, Lines that hold a `;`).
 */
function endsLikeStyleKeyword(text: string): boolean {
  const lower = text.toLowerCase()
  return lower.endsWith("style") || lower.endsWith("classdef")
}

/**
 * Whether the text from `start` to `end`, inside brackets, has whitespace
 * beside one of them that the line rule may read (see
 * `isInsideStyleRuleStretch`).
 */
function holdsPaddingTheLineRuleReads(
  source: Source,
  start: number,
  end: number,
): boolean {
  let from = start
  let to = end
  while (from < to && isBracketPadding(source.text[from])) from++
  while (to > from && isBracketPadding(source.text[to - 1])) to--
  return (
    (start < from && isInsideStyleRuleStretch(source, start, from)) ||
    (to < end && isInsideStyleRuleStretch(source, to, end))
  )
}

/**
 * Records, for each field of `quoteRules` that is written in the other form
 * and holds a text that is read the same in the form of the examples, the
 * field in that form. A field that a `#`, a `%`, or a `;` follows on its line
 * keeps its form: a text without quotes can run to the end of the line and take
 * the character, and the text after it, into the field. So does a text that a
 * `:` follows and that ends like a `style` keyword, and a field on a kept line.
 */
export function findQuoteFormRespellings(
  source: Source,
  found: Map<number, Respelling>,
  node: Node = source.root,
): void {
  const fields = quoteRules[node.type]
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    const children: readonly unknown[] = Array.isArray(value) ? value : [value]
    children.forEach((child, index) => {
      // A written empty entry (`null`) holds a place, but no text.
      if (child === null || child === undefined) return
      const item = child as Node
      const rules = fields?.[key]
      if (rules === undefined) {
        findQuoteFormRespellings(source, found, item)
        return
      }
      for (const rule of Array.isArray(rules) ? rules : [rules]) {
        respell(source, found, node, item, index, rule)
      }
    })
  }
}

/**
 * Whether the text at `offset` follows a token of its line and a gap of U+2028
 * or U+2029 that the printer prints as the gap of spaces is
 * (`printsSeparatorGapAsSpaces`): the printed text has no line start there, so
 * the text is no first unit of a line, which the second formatting reads.
 */
function followsPrintedSeparatorGap(source: Source, offset: number): boolean {
  let gap = offset
  while (
    gap > 0 &&
    (isInlineWhitespace(source.text[gap - 1]) ||
      isLineSeparator(source.text[gap - 1]))
  )
    gap--
  return (
    gap < offset &&
    source.text.slice(lineStartOf(source, gap), gap).trim() !== "" &&
    printsSeparatorGapAsSpaces(source, gap, offset, '"')
  )
}

/**
 * Whether only spaces, tabs, and directives lie between the start of the line
 * and `offset`: the first unit of its line, which is the place where mermaid.js
 * rejects a string in an agentflow diagram. It removes the directives before it
 * reads the text, and ends a line at a U+2028 or a U+2029 as well as at a line
 * feed, so a label after a directive on a line of its own, or after a line
 * separator, is the first unit.
 */
function startsItsLine(source: Source, offset: number): boolean {
  let position = offset
  while (position > 0) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) {
      position = directive.range[0]
      continue
    }
    const character = source.text[position - 1]
    if (
      (character === "\n" && !source.removedLineFeeds.has(position - 1)) ||
      character === "\r" ||
      character === "\u2028" ||
      character === "\u2029"
    )
      return true
    if (!isSpaceOrTab(character)) return false
    position--
  }
  return true
}

/**
 * Whether the text at `offset`, inside a statement of a flowchart or an
 * agentflow diagram, starts its printed line: it starts its line in the source,
 * and that line is not joined to the text before it.
 */
function startsPrintedStatementLine(source: Source, offset: number): boolean {
  if (!startsItsLine(source, offset)) return false
  let index = findFirstIndex(
    source.root.tokens,
    (token) => token.range[1] > offset,
  )
  while (index > 0 && !isStructural(source, source.root.tokens[index - 1]))
    index--
  return (
    index === 0 ||
    keepsLineBreak(source, source.root.tokens[index - 1].range[1], offset)
  )
}

/**
 * The text of the line from `line` to `start` as the printer prints what stands
 * before the text: a gap of U+2028 or U+2029 that it prints as spaces
 * (`printsSeparatorGapAsSpaces`) is one space, since the rule that decides
 * whether the text is put in quotes reads the text that the second
 * formatting reads. `printedFirst` is the first character that the text is
 * printed with.
 */
function textBeforeAsPrinted(
  source: Source,
  line: number,
  start: number,
  printedFirst: string,
): string {
  let from = start
  while (
    from > line &&
    (isInlineWhitespace(source.text[from - 1]) ||
      isLineSeparator(source.text[from - 1]))
  )
    from--
  return printsSeparatorGapAsSpaces(source, from, start, printedFirst)
    ? `${textRead(source, line, from)} `
    : textRead(source, line, start)
}

/**
 * Records the respelling of one field of a node, when its rule applies to the
 * node and the field is written in the other form (see
 * `findQuoteFormRespellings`).
 */
function respell(
  source: Source,
  found: Map<number, Respelling>,
  node: Node,
  item: Node,
  index: number,
  rule: QuoteRule,
): void {
  const { kind } = item as Node & { kind?: string }
  if (kind === "markdown") return
  if (rule.when?.(node, item, index) === false) return
  // The characters around the text, such as the brackets of a label, stay.
  const [open, close] = rule.wrapped ?? ["", ""]
  const start = item.range[0] + open.length
  const end = item.range[1] - close.length
  if (
    source.text.slice(item.range[0], start) !== open ||
    source.text.slice(end, item.range[1]) !== close
  )
    return
  if (
    rule.keepsTextWithTrivia === true &&
    findTriviaBetween(source, start, end).length > 0
  )
    return
  const line = lineStartOf(source, start)
  const content = (item as Node & { value?: unknown }).value
  // The spaces, tabs, and no-break spaces next to the brackets are left out of
  // the text of a label that is printed without quotes, which mermaid.js trims.
  let written = source.text.slice(start, end)
  let writtenStart = start
  if (rule.wrapped !== undefined && rule.form === "bare") {
    const isPadding =
      item.type === "ArchitectureLabel" ? isInlineWhitespace : isBracketPadding
    let from = 0
    let to = written.length
    while (from < to && isPadding(written[from])) from++
    while (to > from && isPadding(written[to - 1])) to--
    written = written.slice(from, to)
    writtenStart += from
  }
  // A string is a StringLiteral, or a node of the kind `string`. A label with
  // padding before a quote is a text that holds the quotes, but the printer
  // drops the padding, and then the label is a string. Mermaid.js reads `'`
  // round a label of an architecture diagram as it reads `"`.
  const isString =
    item.type === "StringLiteral" ||
    kind === "string" ||
    (rule.wrapped !== undefined &&
      rule.form === "bare" &&
      kind === "text" &&
      written.length >= 2 &&
      (written.startsWith('"') ||
        (item.type === "ArchitectureLabel" && written.startsWith("'"))) &&
      written.endsWith(written.charAt(0)) &&
      // The quotes inside a directive of an architecture label are none of
      // the label, since mermaid.js removes the directive first.
      !(
        item.type === "ArchitectureLabel"
          ? withoutClosedDirectives(
              source,
              writtenStart + 1,
              writtenStart + written.length - 1,
            )
          : written.slice(1, -1)
      ).includes(written.charAt(0)))
  if (isString !== (rule.form === "bare")) return
  let text = written
  // Where the string ends: the label of a name that a space and a bracket
  // follow holds that space, which the printer drops (the tail of the string).
  let stringEnd = item.range[1]
  // Where the text ends for what decides the string.
  let readEnd = end
  // Whether the string holds directives that the text read leaves out; the
  // text is then printed as written (docs/requirement.md, Directives).
  let holdsDirective = false
  // The text of an architecture label without the closed directives that it
  // holds, which mermaid.js removes before it reads the quotes. The
  // directives stay where they stand (docs/architecture.md, Quotes).
  let withoutDirectives: string | undefined,
    // The part of a partly quoted text that decides whether it loses its quotes.
    partly: string | undefined
  if (isString) {
    // A directive or a comment region inside the string, or a text that
    // follows it, is no part of the content. A string between `'` is the
    // same string, which the printer writes between `"` (Strings between
    // `"`).
    const unhidden =
      item.type === "ArchitectureLabel"
        ? withoutClosedDirectives(
            source,
            writtenStart,
            writtenStart + written.length,
          )
        : written
    // Only quotes that stand at both ends of the written label are quotes of
    // the label itself.
    const isQuoted =
      (written.startsWith('"') || written.startsWith("'")) &&
      written.endsWith(written.charAt(0))
    if (unhidden !== written && isQuoted) {
      withoutDirectives = unhidden.slice(1, -1)
      text = written.slice(1, -1)
    }
    if (kind === "text") {
      text = written.slice(1, -1)
    } else if (rule.wrapped !== undefined) {
      if (unhidden !== `"${content}"` && unhidden !== `'${content}'`) return
      text = unhidden === written ? (content as string) : written.slice(1, -1)
    } else {
      // A name of one string may hold the spaces and tabs after the string,
      // but its value omits the directives among them, whatever follows the
      // name. Read that tail the same way, leaving the string itself as
      // written so that only its quotes can go (docs/agentflow.md, Names and
      // headings).
      if (node.type === "AgentflowName") {
        const token = findTokenStartingAt(source, start)
        if (token?.type === "String")
          written =
            token.value + withoutDroppedTail(source, token.range[1], end)
      }
      // What a quadrant chart leaves out at the end of a text is no part of
      // the string (docs/quadrant.md, Line separators).
      if (
        node.type.startsWith("Quadrant") &&
        !isTextBeforeLoneArrow(node, start)
      )
        readEnd = findQuadrantWordEnd(source, start, end)
      const closing = written.slice(0, readEnd - start).lastIndexOf(written[0])
      const tail =
        written.slice(closing + 1, readEnd - start) +
        withoutClosedDirectives(source, readEnd, end)
      const inner = written.slice(1, closing)
      const read =
        (node.type.startsWith("Requirement") ||
          node.type.startsWith("Quadrant") ||
          node.type === "KanbanShape" ||
          node.type === "MindmapShape") &&
        closing >= 1
          ? withoutClosedDirectives(source, start + 1, start + closing)
          : inner
      holdsDirective = read !== inner
      const rest = tail.trimStart()
      const isPartly =
        rule.partlyQuoted === true &&
        written.startsWith('"') &&
        !inner.includes('"') &&
        isSpaceOrTab(tail[0] ?? "") &&
        rest !== ""
      if (
        !(
          written.startsWith('"') ||
          written.startsWith("'") ||
          written.startsWith("`")
        ) ||
        closing < 1 ||
        !(
          isPartly ||
          [...tail].every(isSpaceOrTab) ||
          // Whitespace that ends the line of a name is left out of it
          // (docs/agentflow.md, Names and headings).
          (node.type === "AgentflowName" &&
            findTriviaBetween(source, start, end).length === 0 &&
            findNameEndAtLineEnd(source, start, end) < end &&
            tail.trim() === "") ||
          // The characters that the printer leaves out at the end of a text
          // (docs/quadrant.md, Line separators).
          (node.type.startsWith("Quadrant") &&
            [...tail].every(isBlankAtWordEnd)) ||
          printsSeparatorGapAsSpaces(source, start + closing + 1, end)
        ) ||
        content !== read + tail
      )
        return
      if (isPartly) {
        text = inner + tail
        // The words after a `%%` are part of the name, but of no other kind.
        partly = rest.startsWith("%%") ? inner : text
      } else {
        text = inner
        stringEnd = start + closing + 1
      }
    }
  } else if (typeof content === "string" && written !== content) {
    // A directive or a comment region inside the text is no part of its
    // value. A `;` that the line rule ignores is none either, and stays
    // ignored between quotes, so the text takes them, unless only whitespace
    // is left of it between brackets, which is a label in quotes only.
    if (
      withoutIgnoredSemicolons(source, writtenStart, written) !== content ||
      (rule.wrapped !== undefined && rule.text(content, source) === undefined)
    )
      return
  }
  // Quotes leave out the whitespace beside the brackets. Where the line rule
  // may read it, it stays, and so does the form of the text.
  if (
    rule.form === "quoted" &&
    rule.wrapped !== undefined &&
    holdsPaddingTheLineRuleReads(source, start, end)
  )
    return
  // The printer writes the runs of spaces and tabs of some texts as one space,
  // and the second formatting reads the text that the first one wrote.
  const runs = findRunsForm(source, item.range[0], readEnd)
  // A tab that the printer keeps is judged as written, so that it keeps the
  // quotes where no marks stand round the text.
  const drawn = rule.drawnWithoutRuns === true
  if (drawn) {
    text = trimBlanks(collapseRuns(text))
  }
  const keepsRuns =
    runs === "kept" || (runs === "written" && rule.keepsRunsUnquoted === true)
  const readsAsWritten =
    (!drawn && runs === "written" && !keepsRuns) ||
    (keepsRuns && rule.keepsQuotesForTab === true && text.includes("\t"))
  const judged = holdsDirective
    ? withoutClosedDirectives(source, start + 1, stringEnd - 1)
    : (withoutDirectives ?? partly ?? text)
  const read = rule.text(
    readsAsWritten
      ? judged
      : item.type === "ArchitectureLabel"
        ? collapseLabelRuns(judged, false)
        : collapseRuns(judged),
    source,
  )
  let printed =
    (keepsRuns ||
      holdsDirective ||
      withoutDirectives !== undefined ||
      partly !== undefined) &&
    read !== undefined
      ? text
      : read
  // What follows is the first character after blanks and removed text,
  // including the terminal whitespace taken by an unclosed directive.
  const textEnd = rule.wrapped === undefined ? stringEnd : end
  const lineEnd = lineEndOf(source, textEnd)
  const next = skipBlanksAndRemoved(source, textEnd, lineEnd)
  // A comma that is added after a C4 argument is what stands next, in place of
  // the character written there.
  const nextCharacter = next < lineEnd ? source.text[next] : undefined
  const after = addsC4Comma(source, node, stringEnd) ? "," : nextCharacter
  // The brackets of a shape of a board or of a mind map bound its text, so no
  // gap of the line stands at its ends, and the directives stay as written.
  if (
    holdsDirective &&
    printed !== undefined &&
    node.type !== "KanbanShape" &&
    node.type !== "MindmapShape"
  ) {
    printed = directiveTextWithoutQuotes(
      source,
      node,
      start,
      start + 1,
      stringEnd - 1,
      stringEnd,
    )
  }
  if (
    rule.afterTextOnItsLine === true &&
    startsPrintedStatementLine(source, start) &&
    !followsPrintedSeparatorGap(source, start)
  )
    return
  // A `%%` that a U+2028, a U+2029, or a line feed comes before starts a
  // comment of its own, so it touches no text before the character.
  const startsCommentAfterLineBreak =
    after === "%" &&
    findCommentAfter(source, textEnd)?.crossesLineBreak === true
  // A U+2028 or U+2029 at the end of a text without quotes starts a comment
  // where whitespace, line breaks, and directives and then a `%%` follow it
  // (common.md, Comment lines). The closing quote would stand between them, and
  // the `%%` would be text.
  if (
    !isString &&
    endsWithLineTerminator(written) &&
    isFollowedByComment(source, textEnd)
  )
    return
  // Whether the text in its other form would join what stands round it.
  const joins =
    printed !== undefined &&
    (rule.joins?.(
      textBeforeAsPrinted(
        source,
        line,
        start,
        isString ? printed.charAt(0) : '"',
      ),
      textRead(source, textEnd, lineEndOf(source, textEnd)),
      source,
      start,
      stringEnd,
      node,
      found,
    ) ??
      false)
  if (
    printed !== undefined &&
    (rule.form === "quoted"
      ? rule.standsAlone === true ||
        (!touchesToken(source, start, true) &&
          !touchesToken(source, end, false))
      : (!"#%".includes(after ?? "\n") ||
          startsCommentAfterLineBreak ||
          (rule.beforeSpacedComment === true &&
            after === "%" &&
            (isSpaceOrTab(source.text[next - 1]) ||
              isSeparatedComment(source, next)) &&
            findTriviaAt(source, next)?.type === "Comment")) &&
        !(after === ":" && endsLikeStyleKeyword(printed))) &&
    joins !== true &&
    !(withoutDirectives === undefined
      ? isKept(source, start, rule.unquotedBesidePercents === true)
      : isKeptBesideLabel(source, writtenStart, written.length))
  ) {
    found.set(item.range[0], {
      end: stringEnd,
      text: `${open}${isString ? printed : `"${printed}"`}${close}`,
      // A statement printed as written puts no space between a label and
      // an arrow that touches it. Without the quotes, `box-->` is `bo` and
      // `x-->` in a flowchart (docs/flowchart.md, Quotes). Nor does it move
      // the blocks after a name.
      formattedOnly:
        joins === "as-written" ||
        ((node.type === "FlowchartLink" || node.type === "AgentflowLink") &&
          node.opening !== null &&
          (skipRemoved(source, node.opening.range[1]) === start ||
            skipRemoved(source, stringEnd) === node.arrow.range[0])),
    })
  }
}
