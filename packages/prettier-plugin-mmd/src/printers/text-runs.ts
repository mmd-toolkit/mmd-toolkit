import type {
  AgentflowFlowStatement,
  C4BoundaryStatement,
  C4ElementStatement,
  C4RelationshipStatement,
  FlowchartSubgraphStatement,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { traverseNodes, visitorKeys } from "@mmd-toolkit/parser"
import type { Atom, GapRule } from "./atoms.ts"
import {
  canReadClassAttribute,
  findAttributeColor,
} from "./attribute-selectors.ts"
import { findTextLineSemicolons } from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import {
  editsBesides,
  isLineBreak,
  printWithEdits,
  replaceInAtoms,
} from "./layout.ts"
import { printAsWritten } from "./lines.ts"
import { holdsKeptMemberText } from "./member-descriptions.ts"
import { findJsonStrings, findLinkParts } from "./sequence-read-text.ts"
import { canWrapText } from "./sequence-wrap.ts"
import {
  agentflowDrawsSwimlanes,
  settingsDeclareWhiteSpace,
  settingsDisableHtmlLabels,
} from "./settings.ts"
import type { Source, Trivia } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findClosedDirectiveRangeStartingAt,
  findCoveringRange,
  findDirectiveEndingAt,
  findDirectiveRangeStartingAt,
  findDirectiveRangesBetween,
  findFirstIndex,
  findTriviaAt,
  findTriviaBetween,
  isInlineWhitespace,
  holdsRemoved,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  skipBlanks,
} from "./source.ts"
import { writtenWithRespellings } from "./spelling.ts"
import type { Respelling } from "./spelling.ts"
import {
  findCommentAfterAliasId,
  findCommentedRests,
  startsWithTouchingPercents,
} from "./state-older-readings.ts"
import {
  declaresWhiteSpaceInStateStyles,
  findStyledTexts,
  subgraphId,
} from "./styled-texts.ts"
import {
  accessibilityTextSlots,
  cutDirectiveTextSlots,
  singleTabTextSlots,
  spaceSplitTextSlots,
  blankTextSlots,
  c4ArgumentFields,
  c4NameFields,
  c4TextFields,
  c4UnreachedTextFields,
  classAttributeSlots,
  elementIdTextSlots,
  endTextSlots,
  formulaTextSlots,
  preformattedTags,
  inheritingDiagrams,
  inheritingTextSlots,
  jsonTextSlots,
  keptTextSlots,
  linkTextSlots,
  subgraphTitleTags,
  tagTextSlots,
  type KeepingTags,
  textSlots,
  unreachedTextSlots,
} from "./text-slots.ts"

/**
 * Whether a run of spaces and tabs that stands between two words of a label
 * that mermaid.js splits at single spaces is drawn as one space: it holds a
 * space and no tab stands between two of its spaces. A run of tabs alone is
 * part of a word, and a tab between two spaces is a word of its own
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function isDrawnAsOneSpace(run: string): boolean {
  const parts = run.split(" ")
  return parts.length > 1 && parts.slice(1, -1).every((part) => part === "")
}

/**
 * Where the words of a label of an architecture diagram are in its characters,
 * as `[from, to)`: the part that mermaid.js draws, which it reads as
 * `ARCH_TITLE` is converted (`valueConverter.ts`): it takes the brackets off,
 * trims, takes one pair of outer quotes off where the text starts and ends with
 * the same quote, and trims again. A quote inside the text is a character of a
 * word, whatever stands beside it. `bracketed` tells that the characters hold
 * the brackets of the label (`[A B]`, `["A B"]`); otherwise they are the text
 * between them, which the string of a label in quotes holds.
 */
function findWords(
  characters: readonly string[],
  bracketed: boolean,
): readonly [number, number] {
  const opening = bracketed && characters[0] === "[" ? 1 : 0
  const closing =
    bracketed && characters[characters.length - 1] === "]"
      ? characters.length - 1
      : characters.length
  const [from, to] = trimmed(characters, opening, Math.max(opening, closing))
  if (
    from < to &&
    (characters[from] === '"' || characters[from] === "'") &&
    characters[to - 1] === characters[from]
  ) {
    return trimmed(characters, from + 1, Math.max(from + 1, to - 1))
  }
  return [from, to]
}

/**
 * The range `[from, to)` of the characters without the characters at its ends
 * that `String#trim` takes off.
 */
function trimmed(
  characters: readonly string[],
  from: number,
  to: number,
): readonly [number, number] {
  let start = from
  let end = to
  while (start < end && characters[start].trim() === "") start++
  while (end > start && characters[end - 1].trim() === "") end--
  return [start, end]
}

/**
 * Where a text that mermaid.js draws as HTML can hold an attribute value of a
 * tag, as a range of the indices of its characters in a list of at most one:
 * from after the first quote that follows a `=` after a `<` and a letter, to
 * the last quote of the text, or to its end where no quote follows the first.
 * A `;` before the letter or before the first quote is passed over, since the
 * line rule of mermaid.js can remove it. mermaid.js rewrites `="…"` in a tag to
 * `='…'` before HTML reads it, which decides what quote closes each value, so
 * the values are not told apart (docs/compatibility.md, Runs of whitespace in a
 * text that are drawn the same).
 */
function findValueRanges(characters: readonly string[]): readonly Range[] {
  let followsTagStart = false
  for (let index = 0; index < characters.length; index++) {
    if (characters[index] === "<") {
      let name = index + 1
      while (characters[name] === ";") name++
      const letter = characters[name] ?? ""
      followsTagStart ||=
        isAsciiLetter(letter) || (letter >= "A" && letter <= "Z")
    }
    if (!followsTagStart || characters[index] !== "=") continue
    let quote = index + 1
    while ([" ", "\t", "\n", "\r", "\f", ";"].includes(characters[quote])) {
      quote++
    }
    if (!isQuote(characters[quote])) continue
    const last = characters.findLastIndex(isQuote)
    return [[quote + 1, last > quote ? last : characters.length]]
  }
  return []
}

/**
 * `findValueRanges` for the characters that follow `opening`. Where that is the
 * quote of a string, a further `"` closes the string, and a directive in it can
 * hold one. mermaid.js draws neither, so no `"` is the quote of a value there.
 */
function findValueRangesAfter(
  opening: string | undefined,
  characters: readonly string[],
): readonly Range[] {
  return findValueRanges(
    opening === '"'
      ? characters.map((character) => (character === '"' ? "" : character))
      : characters,
  )
}

/** Whether `character` is a quote that can delimit an attribute value. */
function isQuote(character: string | undefined): boolean {
  return character === '"' || character === "'"
}

/**
 * The characters with each run of spaces and tabs replaced by one space, except
 * the runs that `keeps` tells to leave as written, given the start and the end
 * of the run.
 */
function replaceRuns(
  characters: readonly string[],
  keeps: (start: number, end: number) => boolean,
): string {
  let replaced = ""
  let index = 0
  while (index < characters.length) {
    if (!isSpaceOrTab(characters[index])) {
      replaced += characters[index]
      index++
      continue
    }
    let end = index
    while (end < characters.length && isSpaceOrTab(characters[end])) end++
    replaced += keeps(index, end) ? characters.slice(index, end).join("") : " "
    index = end
  }
  return replaced
}

/**
 * Where mermaid.js draws a printed text as HTML: how many characters at its
 * start and at its end are none of that text, such as the quotes of a string.
 */
type HtmlMargins = readonly [start: number, end: number]

/**
 * `findValueRanges` for the characters of a printed text: none where `html` is
 * absent, so that mermaid.js does not draw the text as HTML.
 */
function findValueRangesWithin(
  characters: readonly string[],
  html: HtmlMargins | undefined,
): readonly Range[] {
  if (html === undefined) return []
  const [head, tail] = html
  return findValueRangesAfter(
    characters[head - 1],
    characters.slice(head, characters.length - tail),
  ).map(([from, to]): Range => [from + head, to + head])
}

/**
 * The text with each run of spaces and tabs replaced by one space. mermaid.js
 * keeps the runs of a text in the Db and draws the text without them
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function collapseRuns(text: string, html?: HtmlMargins): string {
  const characters = [...text]
  const values = findValueRangesWithin(characters, html)
  return replaceRuns(
    characters,
    (start) => findCoveringRange(values, start) !== undefined,
  )
}

/**
 * The edits that print each run of spaces and tabs from `start` to `end` as one
 * space, as `collapseRuns` does for a text.
 */
export function spaceRunEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const edits: TextEdit[] = []
  for (let position = start; position < end;) {
    let next = position
    while (isSpaceOrTab(source.text[next])) next++
    if (next > position && source.text.slice(position, next) !== " ")
      edits.push({ range: [position, next], replacement: " " })
    position = Math.max(next, position + 1)
  }
  return edits
}

/**
 * The text with each run of spaces and tabs replaced by one space, except the
 * runs of tabs alone between two characters of the text. mermaid.js breaks a
 * text that wraps at its spaces and reads a run of tabs alone as part of a
 * word, so that the tabs decide where a long word is cut, while it reads a run
 * that holds a space as one space and drops the whitespace at the ends of the
 * text (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function collapseRunsKeepingTabs(text: string, html?: HtmlMargins): string {
  const characters = [...text]
  const values = findValueRangesWithin(characters, html)
  return replaceRuns(
    characters,
    (start, end) =>
      findCoveringRange(values, start) !== undefined ||
      (start > 0 &&
        end < characters.length &&
        characters.slice(start, end).every((character) => character === "\t")),
  )
}

/** The text with each run of spaces and tabs but a single tab as one space. */
function collapseRunsKeepingSingleTabs(text: string): string {
  const characters = [...text]
  return replaceRuns(
    characters,
    (start, end) => end === start + 1 && characters[start] === "\t",
  )
}

/**
 * The text with each run of spaces and tabs replaced by one space, except a run
 * that starts or ends with a tab. mermaid.js separates the words of such a text
 * at spaces alone, so that this tab is a character of the word that it touches.
 */
function collapseRunsKeepingTabsAtWords(text: string): string {
  const characters = [...text]
  return replaceRuns(
    characters,
    (start, end) => characters[start] === "\t" || characters[end - 1] === "\t",
  )
}

/**
 * The text with each run of spaces and tabs replaced by one space, except the
 * runs inside the parts that `findParts` finds in it. mermaid.js reads the text
 * of a `link`, `links`, or `properties` statement instead of drawing it, and a
 * part of it, the name or the URL of a link or a string of the JSON, is a value
 * that it keeps with its whitespace (docs/compatibility.md, Runs of whitespace
 * in a text that are drawn the same). `findParts` gives the parts as ranges of
 * UTF-16 code units, which is where mermaid.js cuts the text, so the text is
 * split into code units here.
 */
function collapseRunsOutsideParts(
  text: string,
  findParts: (text: string) => readonly Range[],
): string {
  const parts = findParts(text)
  return replaceRuns(text.split(""), (start, end) =>
    parts.some(([from, to]) => from <= start && end <= to),
  )
}

/**
 * The label of a group, a service, or an edge of an architecture diagram with
 * each run of spaces and tabs replaced by one space, except a run between two
 * words that is not drawn as one space. mermaid.js draws a label word by word,
 * split at single spaces (see `isDrawnAsOneSpace`), and the words are what
 * stands between the brackets and the outer quotes (see `findWords`):
 * `bracketed` tells that the label is given with them.
 */
export function collapseLabelRuns(label: string, bracketed: boolean): string {
  const characters = [...label]
  const [from, to] = findWords(characters, bracketed)
  return replaceRuns(
    characters,
    (start, end) =>
      start > from &&
      end < to &&
      !isDrawnAsOneSpace(characters.slice(start, end).join("")),
  )
}

/**
 * The text with each run of spaces and tabs at its ends, inside its outer
 * quotes if it has them, replaced by one space. The runs between its words stay:
 * mermaid.js draws them, at least when the text wraps, but not the ones at the
 * ends of these texts (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same). `markdown` tells that the text is a markdown string,
 * whose ends are those of the text between its backquotes: a run between the
 * quote and a backquote is no run of the text, and a text of backquotes and
 * whitespace only stays as written.
 */
function collapseEndRuns(text: string, markdown: boolean): string {
  const characters = [...text]
  let [from, to] = findWords(characters, false)
  if (markdown && characters[from] === "`" && characters[to - 1] === "`") {
    const [markdownFrom, markdownTo] = trimmed(characters, from + 1, to - 1)
    if (markdownFrom < markdownTo) {
      from = markdownFrom
      to = markdownTo
    }
  }
  return replaceRuns(characters, (start, end) => start > from && end < to)
}

/** What `collapsedRunsAtom` is told about the text of an atom. */
interface CollapseOptions {
  readonly printsBlankAsOne?: boolean
  readonly label?: boolean
  readonly ends?: boolean
  readonly markdown?: boolean
  readonly endsDrawnTheSame?: boolean
  readonly tabs?: boolean
  readonly singleTabs?: boolean
  readonly tabsAtWords?: boolean
  readonly inParts?: ReadParts
  readonly keptHead?: number
}

/**
 * The function that prints the runs of a text as `collapsedRunsAtom` is told
 * to: the options pick one of the ways to leave runs as written, and none picks
 * the collapse of every run. `html` is given where mermaid.js draws the text as
 * HTML (see `KeepingTags.html`), so that the runs in the attribute values of its
 * tags stay.
 */
function findCollapse(
  options: CollapseOptions,
  html: HtmlMargins | undefined,
): (text: string) => string {
  const { keptHead, ...rest } = options
  if (keptHead !== undefined) {
    const collapse = findCollapse(rest, html)
    return (text) => {
      const head = text.slice(0, keptHead)
      return head + collapse(text).slice(collapse(head).length)
    }
  }
  if (options.label === true) return (text) => collapseLabelRuns(text, true)
  if (options.ends === true)
    return (text) => collapseEndRuns(text, options.markdown === true)
  if (options.tabs === true)
    return (text) => collapseRunsKeepingTabs(text, html)
  if (options.singleTabs === true) return collapseRunsKeepingSingleTabs
  if (options.tabsAtWords === true) return collapseRunsKeepingTabsAtWords
  if (options.inParts === "link parts")
    return (text) => collapseRunsOutsideParts(text, findLinkParts)
  if (options.inParts === "JSON strings")
    return (text) => collapseRunsOutsideParts(text, findJsonStrings)
  return (text) => collapseRuns(text, html)
}

/**
 * The atom of a text with its runs of spaces and tabs printed as one space,
 * or the atom itself where it has none, or where the text is nothing but
 * spaces and tabs, or where the text stays as written (see
 * `staysAsWritten`), which a style that keeps the runs of a label can need
 * for a text that `white-space` can reach. An atom that has a
 * planned layout keeps it, with the runs of its text printed as one space.
 * What stands after the end of the text (see `findTextEnd`) stays as written:
 * the runs of the text are printed as one space by edits, so that the layout of
 * an atom that has edits (see `replaceInAtoms`) keeps them, and an atom that
 * has another layout, or is the label of an architecture diagram, stays as it
 * is.
 * `label` tells that the atom is the label of a group, a service, or an edge of
 * an architecture diagram, with its brackets, whose words are drawn one by one
 * (see `collapseLabelRuns`). `ends` tells that only the runs at the ends of the
 * text are printed as one space (see `collapseEndRuns`), and `markdown` that the
 * text is a markdown string. `endsDrawnTheSame` tells that a declared
 * `white-space` does not keep the text as written: it keeps the runs between the
 * words, which `ends` is then set for, and the runs at the ends are drawn as one
 * space with it too (see `FoundText.endsDrawnTheSame`). `tabs` tells that the
 * runs of tabs alone stay (see `collapseRunsKeepingTabs`). `inParts` tells that
 * the text is one that mermaid.js reads, and that the runs inside the name and
 * the URL of a link, or inside the strings of JSON, stay (see
 * `collapseRunsOutsideParts`). `keptHead` is the length of the start of the
 * text that stays as written.
 */
export function collapsedRunsAtom(
  source: Source,
  atom: Atom,
  options: CollapseOptions = {},
): Atom {
  const textEnd = findTextEnd(source, atom.start, atom.end)
  if (textEnd.end < atom.end)
    return collapsedTextOfAtom(source, atom, textEnd, options)
  const text = writtenWithRespellings(source, atom.start, atom.end)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? { ...atom, doc: " " }
      : atom
  }
  if (
    options.endsDrawnTheSame === true
      ? staysAsWrittenApartFromWhiteSpace(source, atom.start, atom.end)
      : staysAsWritten(source, atom.start, atom.end)
  ) {
    return findStartAfterDirectives(source, atom.start, atom.end) > atom.start
      ? collapsedTextOfAtom(source, atom, textEnd, options)
      : atom
  }
  // A directive inside a keyword text is printed as written, so the runs outside
  // the directives are printed by edits. The edits print a U+2028 or a U+2029
  // before a directive as a space, which this change of the runs leaves alone.
  if (
    readRunsOfText(source, atom.start, atom.end).cut.length > 0 ||
    (findKeywordTextStart(source, atom.start, atom.end) !== undefined &&
      findDirectiveRangesBetween(source, atom.start, atom.end).length > 0 &&
      !text.includes("\u2028") &&
      !text.includes("\u2029"))
  )
    return collapsedTextOfAtom(source, atom, textEnd, options)
  const drawn = findHtmlTexts(source, atom.start, atom.end)
  const html: HtmlMargins | undefined =
    drawn.length === 0
      ? undefined
      : [
          Math.max(0, drawn[0][0] - atom.start),
          Math.max(0, atom.end - drawn[drawn.length - 1][1]),
        ]
  const doc = collapseDoc(atom.doc ?? text, findCollapse(options, html))
  return doc === (atom.doc ?? text) ? atom : { ...atom, doc }
}

/**
 * `collapsedRunsAtom` for an atom with something after the end of its text at
 * `textEnd`: the edits of the runs inside the text are added to the edits that
 * the atom has, except those that reach a run that an edit of the atom
 * prints already. A text that keeps the runs between its words (`ends`) has
 * only the runs at its end printed, and one that a declared `white-space`
 * reaches keeps those too, since the drawing shows them.
 */
function collapsedTextOfAtom(
  source: Source,
  atom: Atom,
  { end: textEnd }: ReturnType<typeof findTextEnd>,
  options: {
    readonly printsBlankAsOne?: boolean
    readonly label?: boolean
    readonly ends?: boolean
    readonly endsDrawnTheSame?: boolean
    readonly keptHead?: number
  },
): Atom {
  const text = source.text.slice(atom.start, textEnd)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? {
          ...atom,
          doc: [" ", printAsWritten(source, textEnd, atom.end)],
        }
      : atom
  }
  if (
    options.label === true ||
    (atom.doc !== undefined && atom.edits === undefined) ||
    (options.endsDrawnTheSame !== true &&
      isReachedByWhiteSpace(source, atom.start, textEnd))
  )
    return atom
  const edits = atom.edits ?? []
  const collapses = editsBesides(
    edits,
    semicolonEndedTextEdits(
      source,
      atom.start,
      atom.end,
      options.ends !== true,
    ),
  ).filter(({ range }) => range[0] >= atom.start + (options.keptHead ?? 0))
  if (collapses.length === 0) return atom
  const all = [...edits, ...collapses].sort((a, b) => a.range[0] - b.range[0])
  return {
    ...atom,
    doc: printWithEdits(source, [atom.start, atom.end], all),
    edits: all,
  }
}

/**
 * Where the text at `[start, end)` ends, and what stands between its end and
 * the `;` that the line rule ignores and that ends it. The `;` ends the text
 * where only spaces, tabs, and directives stand after it: mermaid.js reads the
 * text without it, and no run of the text reaches it (docs/compatibility.md,
 * Runs of whitespace in a text that are drawn the same). The text then ends at
 * its last character that is no space or tab, and the spaces and tabs between
 * that character and the `;` are left out, whatever stands after the `;`, as
 * they are where nothing does (docs/compatibility.md, Lines that hold a `;`).
 * This is the one place that decides it for the texts that are passed to it.
 * The title of a Gantt chart and of a timeline that a declared `white-space`
 * reaches is not passed: its caller (`layoutGanttStatement`,
 * `layoutTimelineStatement`) leaves the blanks around the `;` as written, since
 * the drawing shows them.
 *
 * `semicolon` is the offset of that `;` and `blanks` the spaces and tabs before
 * it that are left out, none where the `;` touches the text or where nothing
 * but spaces and tabs stands before it. Where no such `;` ends the text, the
 * text ends at `end`, and `semicolon` and `blanks` are null. `isBlank` says
 * which characters stand as blanks after the `;`: spaces and tabs, and the
 * whitespace of a line that the diagram type leaves out at the end of a text
 * (a no-break space) where its printer does.
 */
export function findTextEnd(
  source: Source,
  start: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): {
  readonly end: number
  readonly semicolon: number | null
  readonly blanks: Range | null
} {
  let position = end
  for (;;) {
    while (position > start && isBlank(source.text[position - 1])) position--
    if (position > start && source.ignoredSemicolons.has(position - 1)) {
      const semicolon = position - 1
      let textEnd = semicolon
      while (textEnd > start && isSpaceOrTab(source.text[textEnd - 1]))
        textEnd--
      return textEnd === start || textEnd === semicolon
        ? { end: semicolon, semicolon, blanks: null }
        : { end: textEnd, semicolon, blanks: [textEnd, semicolon] }
    }
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] < start)
      return { end, semicolon: null, blanks: null }
    position = directive.range[0]
  }
}

/**
 * Where the text of a line starts in `[from, to)`: after the whitespace and the
 * directives that precede it, which mermaid.js removes before it reads the
 * line. `start` is `to` where only whitespace and directives stand there.
 * `blanks` are the runs of whitespace before the text, among the directives
 * too, and `skipsDirective` tells that a directive stands among them.
 * `isBlank` tells which characters are whitespace to the line.
 */
export function findTextStart(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean,
): TextStart {
  const blanks: Range[] = []
  const directiveEnds: number[] = []
  let beforeBlanks = from
  while (isSpaceOrTab(source.text.charAt(beforeBlanks - 1))) beforeBlanks--
  const followsDirective =
    findDirectiveEndingAt(source, beforeBlanks) !== undefined
  let skipsDirective = false
  let offset = from
  for (;;) {
    const position = skipBlanks(source, offset, to, isBlank)
    if (position > offset) blanks.push([offset, position])
    if (position >= to)
      return {
        start: to,
        blanks,
        directiveEnds,
        followsDirective,
        skipsDirective,
        end: to,
      }
    const start = position
    const directive = findTriviaBetween(source, start, start + 1).find(
      (item) => item.type === "Directive" && item.range[0] === start,
    )
    if (directive === undefined)
      return {
        start,
        blanks,
        directiveEnds,
        followsDirective,
        skipsDirective,
        end: to,
      }
    skipsDirective = true
    // A directive that is not closed takes the whitespace after its argument,
    // line breaks included, so nothing after it is a gap of its own and no
    // space is put there (docs/compatibility.md, A line that a directive that
    // is not closed joins).
    if ("closed" in directive && !directive.closed)
      return {
        start: directive.range[1],
        blanks,
        directiveEnds,
        followsDirective,
        skipsDirective,
        end: directive.range[1],
      }
    directiveEnds.push(directive.range[1])
    offset = directive.range[1]
  }
}

/**
 * What `findTextStart` finds: see there. `directiveEnds` are the ends of the
 * directives that precede the text inside its range, and `followsDirective`
 * tells that a directive ends where the range starts.
 */
export interface TextStart {
  readonly start: number
  readonly blanks: readonly Range[]
  readonly directiveEnds: readonly number[]
  readonly followsDirective: boolean
  readonly skipsDirective: boolean
  readonly end: number
}

/**
 * The `;` that the line rule ignores and that ends the text of a value at
 * `range`, and where the value ends, which is where what follows the `;` ends:
 * blanks and directives (see `findTextEnd`). The tree holds that tail in the
 * value where whitespace follows the last directive, and leaves it out where
 * nothing does, so a layout that decides how the text is printed on the text
 * alone, `[range[0], semicolon)`, prints the line the same with and without
 * the whitespace at its end (docs/compatibility.md, Lines that hold a `;`).
 * Null where no such `;` ends the text, or where it is not printed (see
 * `findTextLineSemicolons`).
 */
export function findSemicolonTail(
  source: Source,
  [from, to]: Range,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): { readonly semicolon: number; readonly end: number } | null {
  const { semicolon } = findTextEnd(source, from, to, isBlank)
  // A `;` that is left out is followed by nothing that is printed apart: the
  // line is printed as the line without it.
  return semicolon === null || findTextLineSemicolons(source).has(semicolon)
    ? null
    : { semicolon, end: to }
}

/**
 * Whether the statement is a `title`, an `accTitle:`, or an `accDescr:` line: a
 * keyword and a text that runs to the end of its line, which the formatter
 * trims at its end (see `findTextEnd`). A unit that a diagram printer makes of
 * several statements has no type and is none.
 */
export function isTextLine(statement: { readonly type?: string }): boolean {
  return (
    statement.type?.endsWith("TitleStatement") === true ||
    statement.type?.endsWith("AccDescrStatement") === true
  )
}

/**
 * The edits that print a text at `[start, end)` that a `;` that the line rule
 * ignores may end (see `findTextEnd`): the blanks before the `;` and what
 * stands after it as `ignoredSemicolonEdits` says, and the runs of spaces and
 * tabs inside the text as `collapseRunEdits` says. `collapsesRuns` is false
 * for a text whose runs stay as written, which still has the runs before the
 * directives that end it printed as one space. This is the one place that
 * decides what a text that the `;` ends prints, in a line and in a block.
 */
export function semicolonEndedTextEdits(
  source: Source,
  start: number,
  end: number,
  collapsesRuns: boolean,
): TextEdit[] {
  return [
    ...ignoredSemicolonEdits(source, start, end),
    ...collapseRunEdits(
      source,
      start,
      end,
      collapsesRuns ? "all" : "beforeEnd",
    ),
  ]
}

/**
 * The edits of `semicolonEndedTextEdits` for the text of a description block at
 * `[textStart, end)`, whose value starts at `valueStart`. Whitespace of any kind
 * between the text and the `;` is left out, as it is in a line, whose text the
 * tree ends before it.
 */
export function blockSemicolonEndedTextEdits(
  source: Source,
  valueStart: number,
  textStart: number,
  end: number,
): TextEdit[] {
  const { semicolon } = findTextEnd(source, valueStart, end)
  let gapStart = semicolon ?? valueStart
  while (gapStart > valueStart && isInlineWhitespace(source.text[gapStart - 1]))
    gapStart--
  const gap: TextEdit[] =
    semicolon !== null && gapStart > valueStart && gapStart < semicolon
      ? [{ range: [gapStart, semicolon], replacement: "" }]
      : []
  return [
    ...gap,
    ...editsBesides(gap, semicolonEndedTextEdits(source, textStart, end, true)),
  ]
}

/**
 * The edits that print the blanks around the `;` that the line rule ignores and
 * that ends the text at `[start, end)` (see `findTextEnd`) as they are printed
 * where nothing but that `;` follows the text: the spaces and tabs before it
 * are left out, and what stands after it, up to `end`, is printed as
 * `semicolonTailEdits` says. None where no such `;` ends the text. A layout
 * whose text keeps its runs uses them for what stands outside the text.
 */
export function ignoredSemicolonEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const { semicolon, blanks } = findTextEnd(source, start, end)
  return [
    ...(blanks === null ? [] : [{ range: blanks, replacement: "" }]),
    ...(semicolon === null ? [] : semicolonTailEdits(source, semicolon, end)),
  ]
}

/**
 * The edits that print what stands from the `;` at `semicolon` that ends a
 * text (see `findTextEnd`) to `end` as it is printed where nothing but that
 * `;` follows the text: a run of blanks before a directive is one space, and
 * the run at the end of the range is left out where the line ends there and is
 * one space where a directive or a comment starts there (`isBlank` is the one
 * of `findTextEnd`). A character of another kind that follows the range, such as
 * a U+2028 or a U+2029 that is part of the text, leaves the run as written.
 */
export function semicolonTailEdits(
  source: Source,
  semicolon: number,
  end: number,
  isBlank: (character: string) => boolean = isSpaceOrTab,
): TextEdit[] {
  const edits: TextEdit[] = []
  let position = semicolon + 1
  while (position < end) {
    let blanksEnd = position
    while (blanksEnd < end && isBlank(source.text[blanksEnd])) blanksEnd++
    if (blanksEnd === end) {
      const next = source.text[end]
      const replacement =
        next === undefined || next === "\n" || next === "\r"
          ? ""
          : source.text.startsWith("%%", end)
            ? " "
            : null
      if (replacement !== null && blanksEnd > position)
        edits.push({ range: [position, blanksEnd], replacement })
      break
    }
    if (blanksEnd > position)
      edits.push({ range: [position, blanksEnd], replacement: " " })
    const directive =
      findTriviaBetween(source, blanksEnd, blanksEnd + 1).find(
        (item) => item.type === "Directive" && item.range[0] === blanksEnd,
      )?.range ?? findClosedDirectiveRangeStartingAt(source, blanksEnd)
    if (directive === undefined) break
    position = directive[1]
  }
  return edits
}

/**
 * The nodes of `nodes` with each one that ends after `end` cut there: the node
 * that holds the text of a statement, where the `;` that ends the text stands
 * at `end` and what follows it is printed apart (see `appendSemicolonTail`).
 */
export function cutNodesAt(nodes: readonly Node[], end: number): Node[] {
  return nodes.map((node) =>
    node.range[1] > end ? { ...node, range: [node.range[0], end] } : node,
  )
}

/**
 * Ends the atoms of a statement, or of a line of an ishikawa diagram, with the
 * `;` that the line rule ignores and that ends its text, and what follows it up
 * to `tail.end` (see `findSemicolonTail`): the `;` stands against the text, and
 * what follows it is printed as `semicolonTailEdits` says. The layout makes the
 * atoms of the text before the `;` alone, so that the text is printed as it is
 * where nothing follows the `;`.
 */
export function appendSemicolonTail(
  source: Source,
  atoms: Atom[],
  rules: Map<number, GapRule>,
  tail: { readonly semicolon: number; readonly end: number },
): void {
  atoms.push({ start: tail.semicolon, end: tail.end })
  replaceInAtoms(
    source,
    atoms,
    semicolonTailEdits(source, tail.semicolon, tail.end),
  )
  rules.set(tail.semicolon, "none")
}

/**
 * Where the part of the text at `[start, end)` ends that the directives at its
 * end do not end: the offset after the last character that is no space or tab
 * before the first of the directives that touch the end of the text with only
 * spaces and tabs between them, or `end` where none does. A directive at the
 * start of the text is no such directive.
 */
function findHeadEnd(source: Source, start: number, end: number): number {
  let headEnd = end
  let position = end
  for (;;) {
    while (position > start && isSpaceOrTab(source.text[position - 1]))
      position--
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] <= start) break
    position = directive.range[0]
    headEnd = position
  }
  while (headEnd > start && isSpaceOrTab(source.text[headEnd - 1])) headEnd--
  return headEnd
}

/**
 * Whether the text from `from` to `to` holds a character that mermaid.js
 * removes before it reads it and that is no `;` that the line rule ignores.
 * Such a `;` keeps no run: a run printed as one space leaves whitespace where
 * there was some, so the rule ignores the same `;` in the printed line
 * (docs/compatibility.md, Lines that hold a `;`).
 */
function holdsRemovedBesidesSemicolons(
  source: Source,
  from: number,
  to: number,
): boolean {
  let position = from
  for (const semicolon of source.ignoredSemicolons) {
    if (semicolon < position || semicolon >= to) continue
    if (holdsRemoved(source, position, semicolon)) return true
    position = semicolon + 1
  }
  return holdsRemoved(source, position, to)
}

/**
 * The text at `[start, end)` without its closed directives: mermaid.js removes
 * them before it reads the text, so a line break inside one is no line break of
 * the text.
 */
function withoutClosedDirectives(
  source: Source,
  start: number,
  end: number,
): string {
  let read = ""
  let position = start
  for (const item of findTriviaBetween(source, start, end)) {
    if (item.type !== "Directive" || !item.closed) continue
    read += source.text.slice(position, item.range[0])
    position = item.range[1]
  }
  return read + source.text.slice(position, end)
}

/**
 * What decides the runs of the text at `[start, end)`, which a `;` that the
 * line rule ignores may end (see `findTextEnd`): where the text ends, where its
 * head ends, and whether the text keeps its runs as written. The head is the
 * text without the directives that end it where a `;` ends it: mermaid.js
 * removes a directive before it reads the line, so the text is printed as the
 * line without the `;` and what follows it is, which ends with those
 * directives, and they are no mark of the text (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). `keeps` is true where the text
 * holds a character that keeps its runs or a mark in its head, `keepsHead`
 * where it holds a mark in its head only. `apartFromWhiteSpace` leaves a
 * declared `white-space` out of what keeps the runs.
 */
function readRunsOfText(
  source: Source,
  start: number,
  end: number,
  apartFromWhiteSpace = false,
): {
  readonly textEnd: number
  readonly headEnd: number
  readonly keeps: boolean
  readonly keepsHead: boolean
  readonly cut: readonly Range[]
} {
  const { end: textEnd, semicolon } = findTextEnd(source, start, end)
  const headEnd =
    semicolon === null ? textEnd : findHeadEnd(source, start, textEnd)
  // The runs of a description that can name what a subgraph holds stay.
  if (holdsKeptMemberText(source, start, end))
    return { textEnd, headEnd, keeps: true, keepsHead: false, cut: [] }
  // mermaid.js removes the directives of a title, an `accTitle`, and an
  // `accDescr` before it reads the text, so they are no mark of it, and the runs
  // beside them are drawn as one space, as the other runs are
  // (docs/compatibility.md, Runs of whitespace in a text that are drawn the
  // same).
  const keywordStart = findKeywordTextStart(source, start, textEnd)
  const keepsHead =
    keywordStart !== undefined
      ? findTriviaBetween(source, start, headEnd).some(
          (item) => item.type !== "Directive" || !item.closed,
        )
      : holdsRemovedBesidesSemicolons(source, start, headEnd) ||
        findTriviaBetween(source, start, headEnd).length > 0
  const keepsCharacters =
    keepsRunsByTag(source, keywordStart ?? start, textEnd) ||
    (!apartFromWhiteSpace &&
      isReachedByWhiteSpace(source, keywordStart ?? start, textEnd)) ||
    [...withoutClosedDirectives(source, start, headEnd)].some(
      (character) =>
        character === "\n" ||
        character === "\r" ||
        // In a quadrant chart, these are characters of a word, and a run beside
        // one is drawn as one space, as beside any other.
        (source.root.body.type !== "QuadrantDiagram" &&
          (character === "\u2028" || character === "\u2029")),
    )
  const cut = findCutDirectives(source, start, textEnd, apartFromWhiteSpace)
  return {
    textEnd,
    headEnd,
    keeps: cut.length === 0 && (keepsCharacters || keepsHead),
    keepsHead: cut.length === 0 && !keepsCharacters && keepsHead,
    cut,
  }
}

/**
 * Where the text of a title, an `accTitle`, or an `accDescr` starts in
 * `[start, end)`, which can begin at the blanks and the directives that precede
 * it; `undefined` where the text there is none of these.
 */
function findKeywordTextStart(
  source: Source,
  start: number,
  end: number,
): number | undefined {
  const { keywordTexts } = findTexts(source)
  if (findCoveringRange(keywordTexts, start, end) !== undefined) return start
  const textStart = findTextStart(source, [start, end], isBlankBeforeText).start
  return findCoveringRange(keywordTexts, textStart, end) === undefined
    ? undefined
    : textStart
}

/**
 * Records the descriptions of the states of a state diagram that have two or
 * more: mermaid.js draws each run of such a description as one space, while the
 * description of a state that has one can wrap and keep its runs
 * (docs/state.md, Descriptions and labels). A statement that writes a state
 * with a description adds one, and an alias definition without a body adds its
 * string, unless that is only whitespace, and, after a `:`, the second
 * description. Only a description that every version that counts reads as one
 * is counted. None is in a diagram with a body that some of those versions do
 * not open, since which lines they read as descriptions changes there. None is
 * recorded where `flowchart.htmlLabels` is false or a style of the diagram
 * names `white-space` or declares a value that can keep the runs, since the
 * drawing shows the runs then, or where the text holds a formula, whose spaces
 * can be drawn each.
 */
function collectStateDescriptions(source: Source, found: FoundText[]): void {
  if (
    source.root.diagramType !== "stateDiagram" ||
    settingsDisableHtmlLabels(source) ||
    declaresWhiteSpaceInStateStyles(source) ||
    findCommentedRests(source).leavesBodyUnopened
  ) {
    return
  }
  const descriptions = new Map<string, { count: number; ranges: Range[] }>()
  const commented = findCommentedRests(source)

  /** Counts `text` as a description of the state `name`. */
  function add(name: string, text: Node): void {
    let state = descriptions.get(name)
    if (state === undefined) {
      state = { count: 0, ranges: [] }
      descriptions.set(name, state)
    }
    state.count++
    state.ranges.push(text.range)
  }

  // The composite states and alias definitions with a body that hold the node.
  const bodies = new Set<Node>()

  /**
   * Whether every version that counts reads the description at `range` as one.
   */
  function isReadAsDescription(range: Range): boolean {
    // A statement in a commented rest of a line is a comment to some versions.
    if (commented.holds(range[0])) return false
    return bodies.size > 0 || !startsWithTouchingPercents(source, range)
  }

  traverseNodes(source.root, {
    enterNode(node) {
      if (
        (node.type === "StateCompositeStatement" ||
          node.type === "StateAliasDefinitionStatement") &&
        node.body !== null
      )
        bodies.add(node)
      if (
        node.type === "StateDefinitionStatement" &&
        node.description !== null &&
        node.reference.state.type === "Identifier"
      ) {
        if (isReadAsDescription(node.description.range))
          add(node.reference.state.name, node.description)
      } else if (
        node.type === "StateAliasDefinitionStatement" &&
        node.id !== null &&
        // Each composite state and region has a state of its own of this id.
        node.id.value !== "[*]" &&
        // The oldest versions read a comment after the id as a part of it.
        findCommentAfterAliasId(source, node) === null &&
        !commented.holds(node.range[0])
      ) {
        // A string of only whitespace gives no description by itself.
        if (node.description.value.trim() !== "")
          add(node.id.value, node.description)
        if (node.secondDescription !== null)
          add(node.id.value, node.secondDescription)
      }
    },
    leaveNode(node) {
      bodies.delete(node)
    },
  })
  for (const { count, ranges } of descriptions.values()) {
    if (count < 2) continue
    for (const range of ranges) {
      if (!holdsFormula(source, range) && !holdsTagWithValue(source, range))
        found.push({ range, blank: false, tags: preformattedTags })
    }
  }
}

/**
 * Whether the text holds a tag and, after its start, a `=`: a value of an
 * attribute, such as the target of a link, is read with its whitespace.
 */
function holdsTagWithValue(source: Source, [start, end]: Range): boolean {
  const text = source.text.slice(start, end)
  const tag = findTagStart(text)
  return tag !== -1 && text.includes("=", tag)
}

/**
 * Whether a `<` in the text at `[start, end)` keeps its runs: one of a tag
 * that keeps them in this text (see `tagTextSlots`). A `<` that starts a tag
 * does also in a text that the tree has no text for.
 */
function keepsRunsByTag(source: Source, start: number, end: number): boolean {
  const written = source.text.slice(start, end)
  if (!holdsTagStart(written)) return false
  const texts = findTexts(source)
  const text =
    findCoveringRange(texts.ranges, start, end) ??
    findCoveringRange(texts.unreachedOnly, start, end)
  if (text === undefined) return true
  const tags = texts.tags.get(text[0])
  return tags !== undefined && holdsKeepingTag(written, tags)
}

/** The tags that keep the runs of the field `key` of `node`, which holds `item`. */
function findKeepingTags(
  source: Source,
  node: Node,
  key: string,
  item: Node,
): KeepingTags | undefined {
  const tags = tagTextSlots[node.type]?.[key]
  if (tags !== undefined) return tags
  return holdsFormula(source, item.range)
    ? formulaTextSlots[node.type]?.[key]
    : undefined
}

/** The texts at `[start, end)` that mermaid.js draws as HTML. */
function findHtmlTexts(
  source: Source,
  start: number,
  end: number,
): readonly Range[] {
  const { htmlRanges } = findTexts(source)
  const first = findFirstIndex(htmlRanges, (range) => range[1] > start)
  const after = findFirstIndex(htmlRanges, (range) => range[0] >= end)
  return htmlRanges.slice(first, after)
}

/**
 * Where the texts at `[start, end)` that mermaid.js draws as HTML can hold an
 * attribute value of a tag (see `findValueRanges`), as ranges of the source.
 * Such a value can be the target of a link or the text of a tooltip, so its
 * runs of spaces and tabs are part of the figure and stay as written. Each text
 * is read without its directives, since mermaid.js removes them before the text
 * is drawn.
 */
function findKeptValues(
  source: Source,
  start: number,
  end: number,
): readonly Range[] {
  return findHtmlTexts(source, start, end).flatMap(([from, to]) => {
    const offsets: number[] = []
    for (let offset = from; offset < to; offset++) {
      const directive = findDirectiveRangeStartingAt(source, offset)
      if (directive === undefined) offsets.push(offset)
      else offset = directive[1] - 1
    }
    const characters = offsets.map((offset) => source.text[offset])
    return findValueRangesAfter(source.text[from - 1], characters).map(
      ([open, close]): Range => [offsets[open] ?? to, offsets[close] ?? to],
    )
  })
}

/**
 * Whether the text holds an opening tag that is one of `tags`, or, where
 * `tags` counts a `style` attribute, an opening tag and such an attribute. The
 * end of the tag is not looked for, and the declarations are not read: a value
 * of another attribute may hold a `>`, and a property may be written with a CSS
 * escape.
 */
function holdsKeepingTag(text: string, tags: KeepingTags): boolean {
  const lower = text.toLowerCase()
  let holdsOpeningTag = false
  for (
    let index = lower.indexOf("<");
    index !== -1;
    index = lower.indexOf("<", index + 1)
  ) {
    let nameEnd = index + 1
    while (isAsciiLetter(lower.charAt(nameEnd))) nameEnd++
    if (nameEnd === index + 1) continue
    if (tags.names.includes(lower.slice(index + 1, nameEnd))) return true
    holdsOpeningTag = true
  }
  return holdsOpeningTag && tags.styleAttribute && holdsStyleAttribute(lower)
}

/** Whether the text in lower case holds `style` that a `=` follows. */
function holdsStyleAttribute(lower: string): boolean {
  for (
    let index = lower.indexOf("style");
    index !== -1;
    index = lower.indexOf("style", index + 1)
  ) {
    let next = index + "style".length
    while ([" ", "\t", "\n", "\r", "\f"].includes(lower.charAt(next))) next++
    if (lower.charAt(next) === "=") return true
  }
  return false
}

/** Whether `character` is an ASCII letter in lower case. */
export function isAsciiLetter(character: string): boolean {
  return character >= "a" && character <= "z"
}

/** Whether the text holds a `$$…$$` formula. */
function holdsFormula(source: Source, [start, end]: Range): boolean {
  const text = source.text.slice(start, end)
  const opening = text.indexOf("$$")
  return opening !== -1 && text.lastIndexOf("$$") >= opening + 2
}

/** Where the first `<` that may start a tag stands in the text, and -1 without one. */
function findTagStart(text: string): number {
  for (
    let index = text.indexOf("<");
    index !== -1;
    index = text.indexOf("<", index + 1)
  ) {
    const next = text.charAt(index + 1)
    if (isAsciiLetter(next.toLowerCase()) || ["/", "!", "?"].includes(next))
      return index
  }
  return -1
}

/**
 * Whether the text holds a `<` that starts a tag as HTML reads it: one that an
 * ASCII letter, `/`, `!`, or `?` follows.
 */
function holdsTagStart(text: string): boolean {
  return findTagStart(text) !== -1
}

/**
 * Whether the text at `[start, end)` stays as written: it holds a comment, a
 * directive, or a `;` that the line rule ignores, a line break, or, except in a
 * quadrant chart, a U+2028 or U+2029, which are characters of the text and mark
 * where a rule of mermaid.js reads the line, or a `<` that may keep the
 * whitespace (see
 * `keepsRunsByTag`), or a setting or a style declares `white-space` for
 * it (see `isReachedByWhiteSpace`). What stands after the end of the text (see
 * `findTextEnd`) is no mark of it, and nor is a directive that ends it where a
 * `;` ends it (see `readRunsOfText`).
 */
export function staysAsWritten(
  source: Source,
  start: number,
  end: number,
): boolean {
  return readRunsOfText(source, start, end).keeps
}

/**
 * Whether the text at `[start, end)` stays as written for a reason other than a
 * declared `white-space` (see `staysAsWritten`).
 */
function staysAsWrittenApartFromWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  return readRunsOfText(source, start, end, true).keeps
}

/**
 * Whether `white-space` can reach the text at `[start, end)`: the frontmatter or
 * a directive declares it in a rule (see `settingsDeclareWhiteSpace`), or a
 * `classDef` declares it in a rule other than that of its class, which reach
 * every text that mermaid.js draws, or the settings declare it directly in the
 * rule of the figure and the text inherits it (see `isInheritingText`), or a
 * statement that names it reaches the text (see `findStyledTexts`). A text of an
 * accessibility statement is drawn by none of them (see
 * `accessibilityTextSlots`), and no more is a text that no declared
 * `white-space` shows (see `unreachedTextSlots`).
 */
export function isReachedByWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  const styled = findStyledTexts(source)
  const declaredIn = settingsDeclareWhiteSpace(source)
  const declared = declaredIn === "everywhere" || styled.everywhere
  if (!declared && declaredIn === "none" && styled.texts.length === 0) {
    return false
  }
  const texts = findTexts(source)
  if (findCoveringRange(texts.unreachedOnly, start, end) !== undefined) {
    return false
  }
  const text = findCoveringRange(texts.ranges, start, end)
  if (text !== undefined && texts.unreached.has(text[0])) return false
  return (
    declared ||
    (declaredIn === "figure" && isInheritingText(source, texts, text)) ||
    findCoveringRange(styled.texts, start, end) !== undefined
  )
}

/**
 * Whether a declaration of `white-space` directly in the rule of the figure
 * reaches the text, which is the text of `ranges` that covers it, if there is
 * one: every text of a diagram type of `inheritingDiagrams`, and the texts of
 * the fields of `inheritingTextSlots` in the other types.
 */
function isInheritingText(
  source: Source,
  texts: Texts,
  text: Range | undefined,
): boolean {
  return (
    inheritingDiagrams.has(source.root.diagramType) ||
    (text !== undefined && texts.inheriting.has(text[0]))
  )
}

/**
 * Whether a character is whitespace that the text after a directive can start
 * with: any whitespace but LF and CR, which end the line.
 */
function isBlankBeforeText(character: string): boolean {
  return character !== "\n" && character !== "\r" && character.trim() === ""
}

/**
 * Where the text at `[start, end)` starts after the directives that stand at
 * its start and the whitespace that follows each, or `start` where none does.
 * mermaid.js removes those directives before it reads the line, so they are no
 * mark of the text after them, whose runs are printed as those of a text
 * without them; what stands from the start of the text to that place is printed
 * as it is without this (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same). A directive that a U+2028 or a U+2029 cuts is none
 * of them.
 */
function findStartAfterDirectives(
  source: Source,
  start: number,
  end: number,
): number {
  let textStart = start
  const { directiveEnds } = findTextStart(
    source,
    [start, end],
    isBlankBeforeText,
  )
  for (const directiveEnd of directiveEnds) {
    const directive = findDirectiveEndingAt(source, directiveEnd)
    if (directive === undefined || directiveEnd > end) break
    const written = source.text.slice(...directive.range)
    if (written.includes("\u2028") || written.includes("\u2029")) break
    textStart = skipBlanks(source, directiveEnd, end, isBlankBeforeText)
  }
  return textStart
}

/**
 * The edits of `collapseRunEdits` for what stands at `[start, end)` after the
 * directives at the start of a text. The directives that end it are no part of
 * the text either, as on the line without the leading directives: the runs
 * before each of them are one space, and the blanks that end the line are left
 * out. A text that a declared `white-space` reaches stays as written, with the
 * gaps of those directives and the blanks.
 */
function collapseRunEditsAfterDirectives(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  // Where a `;` that the line rule ignores ends the text, `findTextEnd` finds
  // the directives that follow it.
  if (findTextEnd(source, start, end).semicolon !== null)
    return collapseRunEdits(source, start, end)
  if (isReachedByWhiteSpace(source, start, end)) return []
  const edits: TextEdit[] = []
  // A text that reaches over lines keeps what stands at its end.
  const endsLine =
    (end === source.text.length || isLineBreak(source.text[end])) &&
    !source.text.slice(start, end).includes("\n")
  let textEnd = end
  for (;;) {
    let blanksStart = textEnd
    while (blanksStart > start && isSpaceOrTab(source.text[blanksStart - 1]))
      blanksStart--
    const directive = findClosedDirectiveRangeEndingAt(source, blanksStart)
    const atLineEnd = textEnd === end && endsLine
    if (blanksStart < textEnd && (textEnd < end || atLineEnd))
      edits.unshift({
        range: [blanksStart, textEnd],
        replacement: atLineEnd ? "" : " ",
      })
    if (directive === undefined || directive[0] < start) {
      if (textEnd < end || atLineEnd) textEnd = blanksStart
      break
    }
    textEnd = directive[0]
  }
  return [...collapseRunEdits(source, start, textEnd), ...edits]
}

/**
 * The edits that print as one space each run of spaces and tabs that stands
 * outside the directives of the text at `[start, end)`, which holds some. None
 * where something else keeps the text as written: a comment, a directive that
 * is not closed, a `;` that the line rule ignores, a U+2028 or U+2029, a tag
 * that keeps them, or a declared `white-space`. mermaid.js removes the
 * directives before it reads the text, so the runs beside them are drawn as one
 * space, as the other runs are (docs/ishikawa.md, Trailing whitespace).
 */
export function collapseRunsAroundDirectives(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  const directives = findTriviaBetween(source, start, end)
  const text = source.text.slice(start, end)
  if (
    directives.length === 0 ||
    directives.some((item) => item.type !== "Directive" || !item.closed) ||
    text.includes("\u2028") ||
    text.includes("\u2029") ||
    keepsRunsByTag(source, start, end) ||
    isReachedByWhiteSpace(source, start, end)
  )
    return []
  const edits: TextEdit[] = []
  let position = start
  for (const [from, to] of [
    ...directives.map((directive) => directive.range),
    [end, end],
  ]) {
    // A removed character outside the directives is an ignored `;`. Directives
    // that touch one another are one removed range, so only a stretch between
    // them is looked at.
    if (position < from && holdsRemoved(source, position, from)) return []
    while (position < from) {
      if (!isSpaceOrTab(source.text[position])) {
        position++
        continue
      }
      let runEnd = position
      while (runEnd < from && isSpaceOrTab(source.text[runEnd])) runEnd++
      edits.push({ range: [position, runEnd], replacement: " " })
      position = runEnd
    }
    position = to
  }
  return edits
}

/**
 * The edits that print each run of spaces and tabs at `[start, end)` as one
 * space, or none where the text stays as written (see `collapsedRunsAtom`). A
 * layout that makes its own edits to a text uses them for the part of the text
 * that the atom-wide collapse cannot reach: a text that a directive ends. Where
 * a `;` that the line rule ignores ends the text, the runs before the
 * directives that end it are one space also where the text stays as written
 * for a mark in its head (see `readRunsOfText`), and `runs` `"beforeEnd"` tells
 * that these are the only runs that are printed as one space, for a text whose
 * runs stay as written.
 */
export function collapseRunEdits(
  source: Source,
  start: number,
  end: number,
  runs: "all" | "beforeEnd" = "all",
): TextEdit[] {
  const textStart = findStartAfterDirectives(source, start, end)
  if (textStart > start && runs === "all")
    return collapseRunEditsAfterDirectives(source, textStart, end)
  const { textEnd, headEnd, keeps, keepsHead, cut } = readRunsOfText(
    source,
    start,
    end,
  )
  if (keeps && !keepsHead) return []
  const edits: TextEdit[] = []
  // A directive that ends the text is printed as written, as one inside the
  // head is, where the runs are kept.
  const directiveEnds = new Map([
    ...cut,
    ...findDirectiveRangesBetween(
      source,
      findKeywordTextStart(source, start, textEnd) === undefined
        ? headEnd
        : start,
      textEnd,
    ),
  ])
  const texts = findTexts(source)
  const covering = findCoveringRange(texts.ranges, start, textEnd)
  const keepsSingleTabs =
    covering !== undefined && texts.keeps.get(covering[0]) === "single tabs"
  const values = findKeptValues(source, start, textEnd)
  let position =
    cut.length === 0 && (keeps || runs === "beforeEnd") ? headEnd : start
  while (position < textEnd) {
    const directiveEnd = directiveEnds.get(position)
    if (directiveEnd !== undefined) {
      position = directiveEnd
      continue
    }
    if (!isSpaceOrTab(source.text[position])) {
      position++
      continue
    }
    let runEnd = position
    while (runEnd < textEnd && isSpaceOrTab(source.text[runEnd])) runEnd++
    if (
      findCoveringRange(values, position) !== undefined ||
      (keepsSingleTabs &&
        runEnd === position + 1 &&
        source.text[position] === "\t")
    ) {
      position = runEnd
      continue
    }
    // The tree holds the blanks at the end of the line in a text that a cut
    // directive stands in, and the line is printed without them.
    const endsLine =
      cut.length > 0 &&
      (runEnd === source.text.length || isLineBreak(source.text[runEnd]))
    edits.push({
      range: [position, runEnd],
      replacement: endsLine ? "" : " ",
    })
    position = runEnd
  }
  return edits
}

const titlesOfSource = new WeakMap<Source, readonly Range[]>()

/** The ranges of the values of the `title` statements, in source order. */
function findTitles(source: Source): readonly Range[] {
  let titles = titlesOfSource.get(source)
  if (titles === undefined) {
    const found: Range[] = []
    traverseNodes(source.root, {
      enterNode(node) {
        const { type } = node
        if (
          !type.endsWith("TitleStatement") ||
          type.endsWith("AccTitleStatement")
        )
          return
        const { value } = node as { readonly value?: Node | null }
        if (value != null) found.push(value.range)
      },
      leaveNode() {
        // The titles are collected on the way down.
      },
    })
    titles = found
    titlesOfSource.set(source, titles)
  }
  return titles
}

/**
 * The ranges of the directives of a text that a U+2028 or a U+2029 cuts, with
 * that character, and of its other closed directives, where nothing else in the
 * text keeps its runs; otherwise none. A cut directive is not removed whole, so
 * what follows the character is drawn as text; the runs around it are drawn as
 * one space, as with a space in the place of the character
 * (docs/compatibility.md, Directives that hold a line break or a semicolon).
 */
function findCutDirectives(
  source: Source,
  start: number,
  end: number,
  apartFromWhiteSpace: boolean,
): readonly Range[] {
  // A U+2028 or a U+2029 may stand right after the last directive.
  if (![...source.text.slice(start, end + 1)].some(isLineSeparator)) return []
  // Only the value of a `title` statement: in the other texts that hold such a
  // directive, the other runs stay as written, and
  // `findCutDirectiveGapRespellings` decides the one before the directive.
  // The text may start before the value, with the space after the keyword.
  const isTitle = findTitles(source).some(
    ([from, to]) => from < end && start < to,
  )
  if (!isTitle) return []
  const ranges: Range[] = []
  let cuts = false
  let outside = ""
  let from = start
  for (const item of findTriviaBetween(source, start, end)) {
    if (item.type !== "Directive" || !("closed" in item)) return []
    const cut = isCutDirective(source, item)
    // The character is in the range of the directive, or follows it.
    const follows = isLineSeparator(source.text[item.range[1]])
    if (!cut && !item.closed) return []
    cuts ||= cut
    const range: Range = [
      item.range[0],
      item.range[1] + (cut && follows ? 1 : 0),
    ]
    ranges.push(range)
    outside += source.text.slice(from, range[0])
    from = range[1]
  }
  if (!cuts) return []
  outside += source.text.slice(from, end)
  return ["<", ";", "\n", "\r", "\u2028", "\u2029"].some((character) =>
    outside.includes(character),
  ) ||
    (!apartFromWhiteSpace && isReachedByWhiteSpace(source, start, end))
    ? []
    : ranges
}

/**
 * Whether `item` is a directive that a U+2028 or a U+2029 cuts: one that is not
 * closed and that holds such a character, or that one follows.
 */
function isCutDirective(source: Source, item: Trivia): boolean {
  return (
    item.type === "Directive" &&
    !item.closed &&
    (isLineSeparator(source.text[item.range[1]]) ||
      [...source.text.slice(...item.range)].some(isLineSeparator))
  )
}

/**
 * Records one space for the spaces and tabs before each directive that a U+2028
 * or a U+2029 cuts in the texts of `textSlots`, `accessibilityTextSlots`, and
 * `cutDirectiveTextSlots`: such a directive is not removed whole, so the run is
 * one of the text, which every version draws as one space. The run stays where
 * the drawing shows it: in a text that keeps it for a `<` or a tooltip, under a
 * declared `white-space`, and in the second description of a state where the
 * settings turn HTML labels off or a style names `white-space`. The texts whose
 * other runs stay because a wrapped one is drawn differently are not in those
 * tables. What follows the text on its line does not decide this. The spaces and
 * tabs that end the line of a text are left out too, except where it keeps its
 * runs (see `leaveOutBlanksEndingLine`; docs/compatibility.md, Directives that
 * hold a line break or a semicolon).
 *
 * This decides the run before such a directive; the other runs of a `title`
 * that holds one are decided by `findCutDirectives`.
 */
export function findCutDirectiveGapRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  if (![...source.text].some(isLineSeparator)) return
  traverseNodes(source.root, {
    enterNode(node) {
      // The lines of a description block are not read to their end.
      if (node.type.endsWith("AccDescrBlockStatement")) return
      for (const key of [
        ...(textSlots[node.type] ?? []),
        ...(accessibilityTextSlots[node.type] ?? []),
        ...(cutDirectiveTextSlots[node.type] ?? []),
      ]) {
        const value = (node as unknown as Record<string, unknown>)[key]
        for (const child of Array.isArray(value) ? value : [value]) {
          if (child != null)
            respellCutDirectiveGaps(source, node, child as Node, found)
        }
      }
    },
    leaveNode() {
      // The runs are found on the way down.
    },
  })
}

/** `findCutDirectiveGapRespellings` for the text `item` of `node`. */
function respellCutDirectiveGaps(
  source: Source,
  node: Node,
  item: Node,
  found: Map<number, Respelling>,
): void {
  const [start, end] = item.range
  const directives = findTriviaBetween(source, start, end).filter((trivia) =>
    isCutDirective(source, trivia),
  )
  if (directives.length === 0) return
  const texts = findTexts(source)
  const text = findCoveringRange(texts.ranges, start, end)
  const keeps =
    texts.keptApart.get(start) ??
    (text === undefined ? undefined : texts.keeps.get(text[0]))
  if (
    (keeps !== undefined && keeps !== "tabs" && keeps !== "single tabs") ||
    keepsRunsByTag(source, start, end) ||
    isReachedByWhiteSpace(source, start, end) ||
    (node.type === "StateAliasDefinitionStatement" &&
      (settingsDisableHtmlLabels(source) ||
        declaresWhiteSpaceInStateStyles(source)))
  )
    return
  leaveOutBlanksEndingLine(source, start, end, found)
  const values = findKeptValues(source, start, end)
  for (const {
    range: [from],
  } of directives) {
    let blanks = from
    while (blanks > start && isSpaceOrTab(source.text[blanks - 1])) blanks--
    // The blanks at the start of the text stand after its keyword.
    if (
      blanks === from ||
      blanks === start ||
      findCoveringRange(values, blanks) !== undefined
    )
      continue
    const run = source.text.slice(blanks, from)
    const keptTabs =
      (keeps === "single tabs" && run === "\t") ||
      (keeps === "tabs" && [...run].every((character) => character === "\t"))
    if (!keptTabs && run !== " ") found.set(blanks, { end: from, text: " " })
  }
}

/**
 * Records that the spaces and tabs that end the line of the text at
 * `[start, end)` are left out, except where a comment holds them. What follows
 * a cut directive is read as text, so the trims of the printers do not reach
 * the end of such a line. Nothing is left out where more than whitespace, `;`,
 * comments, and directives follows the text on its line: another text can
 * stand there, and can hold a line break after spaces of its own.
 */
function leaveOutBlanksEndingLine(
  source: Source,
  start: number,
  end: number,
  found: Map<number, Respelling>,
): void {
  let lineEnd = end
  while (
    lineEnd < source.text.length &&
    !["\n", "\r"].includes(source.text[lineEnd])
  ) {
    const trivia = findTriviaAt(source, lineEnd)
    if (trivia !== undefined) lineEnd = trivia.range[1]
    else if (source.text[lineEnd] === ";" || isWhitespace(source.text[lineEnd]))
      lineEnd++
    else return
  }
  let blanks = lineEnd
  while (blanks > start && isSpaceOrTab(source.text[blanks - 1])) blanks--
  const held = findTriviaBetween(source, start, lineEnd).some(
    (item) => item.range[0] < blanks && blanks < item.range[1],
  )
  if (blanks < lineEnd && !held) found.set(blanks, { end: lineEnd, text: "" })
}

/**
 * The doc with the runs of spaces and tabs in its strings printed as one. It
 * reaches the strings and the arrays of the doc only, and not the contents of
 * its commands, which `utils.mapDoc` of `prettier/doc` would also reach: a
 * layout puts text that stays as written inside a command, such as the text
 * that a railroad-beta call ignores: `r = terminal(%%{!  }%% "a");` keeps both
 * spaces of `%%{!  }%%`, which `mapDoc` would print as one.
 */
function collapseDoc(doc: Doc, collapse: (text: string) => string): Doc {
  if (typeof doc === "string") {
    const collapsed = collapse(doc)
    return collapsed === doc ? doc : collapsed
  }
  if (Array.isArray(doc)) {
    const parts = doc.map((part) => collapseDoc(part, collapse))
    return parts.every((part, index) => part === doc[index]) ? doc : parts
  }
  return doc
}

/**
 * The fields of the nodes of a diagram that hold a text whose runs of spaces
 * and tabs are printed as one space, by the type of the node that has the
 * field (see `textSlots`).
 */
export type TextSlots = Readonly<Record<string, readonly string[]>>

/**
 * The texts of a sequence diagram that mermaid.js reads instead of drawing, and
 * the parts of them that it keeps with their whitespace: the name and the URL
 * of a link (`"link parts"`), and the strings of the JSON of `links` and
 * `properties` (`"JSON strings"`).
 */
type ReadParts = "link parts" | "JSON strings"

/**
 * Which runs of a text stay although the text is not written as it is: those
 * between its words, so that only the runs at the ends are printed as one space
 * (`"between words"`), the runs of tabs alone, so that every other run is
 * printed as one space (`"tabs"`), a tab that stands alone (`"single tabs"`,
 * see `singleTabTextSlots`), those that start or end with a tab (`"tabs at
 * words"`, see `spaceSplitTextSlots`), those inside the parts that mermaid.js reads
 * (see `ReadParts`), so that every other run is printed as one space, or all of
 * them (`"all"`), as in the text of a `details` statement, which mermaid.js
 * reads as the `id` of an element of the page.
 */
type KeptRuns =
  "between words" | "tabs" | "single tabs" | "tabs at words" | "all" | ReadParts

/** A text found in the tree: its range, and what decides how it is collapsed. */
interface FoundText {
  readonly range: Range
  /** Whether a text of spaces and tabs only is one space. */
  readonly blank: boolean
  /**
   * Whether the text is the label of an architecture diagram, which mermaid.js
   * draws word by word.
   */
  readonly label?: boolean
  /**
   * Whether the text is one of an accessibility statement, which no style and
   * no setting reaches (see `accessibilityTextSlots`), or one that no declared
   * `white-space` shows (see `unreachedTextSlots`).
   */
  readonly unreached?: boolean
  /**
   * Whether the text is no text whose runs this module prints as one space, and
   * it is found to tell that no declared `white-space` reaches it: the field is
   * one of `unreachedTextSlots` only, and no text of `textSlots`, or the text is
   * a class text that the CSS of the diagram can read (`classAttributeSlots`),
   * which stays as written.
   */
  readonly unreachedOnly?: boolean
  /**
   * Whether the field is one of `inheritingTextSlots`: a declaration of
   * `white-space` directly in the rule of the figure reaches the text, in a
   * diagram type that `inheritingDiagrams` does not list.
   */
  readonly inheriting?: boolean
  /** The tags that keep the runs of the text (see `tagTextSlots`). */
  readonly tags?: KeepingTags
  /**
   * The range of what mermaid.js draws of a text with `tags`, where it is not
   * the whole `range`: a string without its quotes.
   */
  readonly drawn?: Range
  /**
   * Which of its runs stay although the text is not written as it is (see
   * `KeptRuns`). Without it, each run is printed as one space.
   */
  readonly keeps?: KeptRuns
  /**
   * The length of the start of the text that stays as written, a color that
   * CSS can read in an attribute (see `findAttributeColor`).
   */
  readonly keptHead?: number
  /**
   * Whether the text is a markdown string, whose runs at the ends are those
   * inside its backquotes (see `collapseEndRuns`).
   */
  readonly markdown?: boolean
  /**
   * Whether a declared `white-space` leaves the runs at the ends of the text
   * alone: mermaid.js draws them as one space with it too, and only the runs
   * between the words are drawn otherwise. The runs between the words then stay
   * where a declared `white-space` reaches the text, and the runs at its ends
   * are printed as one space.
   */
  readonly endsDrawnTheSame?: boolean
  /**
   * The text of a title, an `accTitle`, or an `accDescr`, which mermaid.js
   * reads without its directives.
   */
  readonly keywordText?: boolean
}

interface Texts {
  /** The ranges of the texts, in source order and disjoint. */
  readonly ranges: readonly Range[]
  /**
   * The starts of the ranges where a text of spaces and tabs only is one
   * space.
   */
  readonly blanks: ReadonlySet<number>
  /**
   * The starts of the ranges of the labels of an architecture diagram, whose
   * runs of spaces and tabs between words may stay (see `collapseLabelRuns`).
   */
  readonly labels: ReadonlySet<number>
  /** The starts of the ranges of the texts that no `white-space` reaches. */
  readonly unreached: ReadonlySet<number>
  /**
   * The ranges of the texts that no `white-space` reaches and that are no text
   * of `ranges` (`FoundText.unreachedOnly`), in source order.
   */
  readonly unreachedOnly: readonly Range[]
  /**
   * The starts of the ranges of the texts that a declaration of `white-space`
   * directly in the rule of the figure reaches in a diagram type that
   * `inheritingDiagrams` does not list (`FoundText.inheriting`).
   */
  readonly inheriting: ReadonlySet<number>
  /** The `tags` of the texts that have them, by the starts of their ranges. */
  readonly tags: ReadonlyMap<number, KeepingTags>
  /** The `keeps` of the texts that keep runs, by the starts of their ranges. */
  readonly keeps: ReadonlyMap<number, KeptRuns>
  /**
   * The `keeps` of the texts that are not in `ranges`, by the starts of their
   * ranges: one that CSS reads, or one over several lines, whose runs before a
   * cut directive stay all the same (see `findCutDirectiveGapRespellings`).
   */
  readonly keptApart: ReadonlyMap<number, KeptRuns>
  /** The `keptHead` of the texts that have one, by the starts of their ranges. */
  readonly keptHeads: ReadonlyMap<number, number>
  /** The starts of the ranges of the texts that are markdown strings. */
  readonly markdowns: ReadonlySet<number>
  /** The starts of the ranges of the texts whose ends a `white-space` leaves. */
  readonly endsDrawnTheSame: ReadonlySet<number>
  /**
   * The ranges of the texts that are `FoundText.keywordText`, in source order.
   */
  readonly keywordTexts: readonly Range[]
  /**
   * The ranges of the texts that mermaid.js draws as HTML (`KeepingTags.html`),
   * in source order: of two nested ones, the outer one.
   */
  readonly htmlRanges: readonly Range[]
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots`, `accessibilityTextSlots`,
 * `blankTextSlots`, `endTextSlots`, and `keptTextSlots` list: of two nested
 * texts, the outer one, and none over several lines, whose lines keep their
 * columns. The fields that only `unreachedTextSlots` lists, and the class texts
 * that the CSS of the diagram can read, are kept apart, as `unreachedOnly`, and
 * so are the ranges of the texts that no declared `white-space` reaches and
 * that this list leaves out for being over several lines or in another text.
 */
function findTexts(source: Source): Texts {
  let texts = textsOfSource.get(source)
  if (texts === undefined) {
    const found: FoundText[] = []
    collectTexts(source, source.root, found)
    collectStateDescriptions(source, found)
    found.sort((a, b) => a.range[0] - b.range[0] || b.range[1] - a.range[1])
    const ranges: Range[] = []
    const blanks = new Set<number>()
    const labels = new Set<number>()
    const unreached = new Set<number>()
    const unreachedOnly: Range[] = []
    const inheriting = new Set<number>()
    const tags = new Map<number, KeepingTags>()
    const keeps = new Map<number, KeptRuns>()
    const keptApart = new Map<number, KeptRuns>()
    const keptHeads = new Map<number, number>()
    const markdowns = new Set<number>()
    const endsDrawnTheSame = new Set<number>()
    const keywordTexts: Range[] = []
    const htmlRanges: Range[] = []
    for (const {
      range,
      blank,
      label,
      unreached: isUnreached,
      unreachedOnly: isUnreachedOnly,
      inheriting: isInheriting,
      tags: keepingTags,
      drawn,
      keeps: kept,
      keptHead,
      markdown,
      endsDrawnTheSame: isEndsDrawnTheSame,
      keywordText,
    } of found) {
      if (keepingTags !== undefined) tags.set(range[0], keepingTags)
      if (keywordText === true) keywordTexts.push(range)
      if (
        keepingTags?.html === true &&
        (htmlRanges.length === 0 ||
          range[0] >= htmlRanges[htmlRanges.length - 1][1])
      ) {
        htmlRanges.push(drawn ?? range)
      }
      if (isUnreachedOnly === true) {
        if (kept !== undefined) keptApart.set(range[0], kept)
        unreachedOnly.push(range)
      } else if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !withoutClosedDirectives(
          source,
          range[0],
          findTextEnd(source, range[0], range[1]).end,
        ).includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
        if (isUnreached === true) unreached.add(range[0])
        if (isInheriting === true) inheriting.add(range[0])
        if (kept !== undefined) keeps.set(range[0], kept)
        if (keptHead !== undefined) keptHeads.set(range[0], keptHead)
        if (markdown === true) markdowns.add(range[0])
        if (isEndsDrawnTheSame === true) endsDrawnTheSame.add(range[0])
      } else {
        // A second entry of a text of `ranges` says nothing about its runs.
        if (
          kept !== undefined &&
          findCoveringRange(ranges, range[0], range[1]) === undefined
        ) {
          keptApart.set(range[0], kept)
        }
        // A text that no declared `white-space` reaches stays unreached where
        // it lies over several lines or in another text: the block of a
        // treeView description holds the lines between its braces.
        if (
          isUnreached === true &&
          (unreachedOnly.length === 0 ||
            range[0] >= unreachedOnly[unreachedOnly.length - 1][1])
        ) {
          unreachedOnly.push(range)
        }
      }
    }
    texts = {
      ranges,
      blanks,
      labels,
      unreached,
      unreachedOnly,
      inheriting,
      tags,
      keeps,
      keptApart,
      keptHeads,
      markdowns,
      endsDrawnTheSame,
      keywordTexts,
      htmlRanges,
    }
    textsOfSource.set(source, texts)
  }
  return texts
}

/**
 * Records the ranges of the texts among the arguments of a C4 statement: a
 * string or a bare literal at the place of a text (see `c4ArgumentFields`), and
 * a named attribute of a text at any place after the aliases, since mermaid.js
 * stores its value under its name, not under the place.
 */
function collectC4Texts(
  node: C4BoundaryStatement | C4ElementStatement | C4RelationshipStatement,
  found: FoundText[],
): void {
  const fields = c4ArgumentFields[node.keyword]
  const unreachedFields = c4UnreachedTextFields[node.type] ?? []
  node.arguments.forEach((argument, index) => {
    const field = fields[index]
    if (argument === null) return
    if (
      (argument.type === "StringLiteral" || argument.type === "C4Literal") &&
      field !== undefined &&
      c4TextFields.has(field)
    ) {
      found.push({
        range: argument.range,
        blank: false,
        unreached: unreachedFields.includes(field),
      })
    } else if (argument.type === "C4NamedAttribute" && argument.key !== null) {
      const name = argument.key.value
      if (!c4NameFields.has(field ?? "") && c4TextFields.has(name)) {
        found.push({
          range: argument.value.range,
          blank: false,
          unreached: unreachedFields.includes(name),
        })
      }
    }
  })
}

interface FlowFacts {
  /** The ids that a data block (`S@{ … }`) is written for. */
  readonly dataIds: ReadonlySet<string>
  /** Whether the diagram can draw the lanes of a swimlane diagram. */
  readonly swimlane: boolean
}

const flowFactsOfSource = new WeakMap<Source, FlowFacts>()

/**
 * What decides how mermaid.js draws the titles of the flows of an agentflow
 * diagram (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same): a data block written for the id of a flow (`S@{ view: collapsed }`
 * draws it as a collapsed group), and whether the diagram draws lanes (see
 * `agentflowDrawsSwimlanes`). mermaid.js generates an id, such as `subGraph0`,
 * only for a flow without a name, which has no title.
 */
function findFlowFacts(source: Source): FlowFacts {
  let facts = flowFactsOfSource.get(source)
  if (facts === undefined) {
    const dataIds = new Set<string>()
    collectDataIds(source, source.root, dataIds)
    facts = {
      dataIds,
      swimlane: agentflowDrawsSwimlanes(source),
    }
    flowFactsOfSource.set(source, facts)
  }
  return facts
}

/** Records the ids of the vertices of an agentflow diagram that carry a data block. */
function collectDataIds(source: Source, node: Node, ids: Set<string>): void {
  traverseNodes(node, {
    enterNode(item) {
      if (item.type === "AgentflowVertex") {
        const data = (item as { readonly data?: unknown }).data
        if (Array.isArray(data) ? data.length > 0 : data != null) {
          ids.add(source.text.slice(...item.id.range))
        }
      }
    },
    leaveNode() {
      // The ids are collected on the way down.
    },
  })
}

/**
 * Records the range of the title of a subgraph of a flowchart, or of a flow of
 * an agentflow diagram. The title of a subgraph keeps the runs between its
 * words in every case: some versions that count draw them once the title wraps,
 * and only the runs at its ends are printed as one space. The title of a flow
 * keeps them where mermaid.js passes a width to `createText`, which wraps the
 * title and draws its runs there: a markdown title, a flow with a data block, a
 * collapsed group, and a lane (see `agentflowDrawsSwimlanes`), and where a
 * declared `white-space` reaches it. None of them keeps the runs at the ends of
 * a title, which every version that counts draws as one space.
 */
function collectSubgraphTexts(
  source: Source,
  node: AgentflowFlowStatement | FlowchartSubgraphStatement,
  found: FoundText[],
): void {
  if (node.type === "FlowchartSubgraphStatement") {
    const title = node.title ?? node.name
    if (title !== null) {
      found.push({
        range: title.range,
        blank: false,
        keeps: "between words",
        markdown: title.kind === "markdown",
        endsDrawnTheSame: true,
        ...describeTags(subgraphTitleTags, title),
      })
    }
    return
  }
  const facts = findFlowFacts(source)
  const title = node.title
  if (title === null) return
  const isWrapped =
    facts.swimlane ||
    title.kind === "markdown" ||
    node.data.length > 0 ||
    (node.name !== null && facts.dataIds.has(subgraphId(source, node.name)))
  found.push({
    range: title.range,
    blank: false,
    ...(isWrapped ? { keeps: "between words" } : {}),
    markdown: title.kind === "markdown",
    endsDrawnTheSame: true,
    ...describeTags(subgraphTitleTags, title),
  })
}

/**
 * The fields of `node` whose runs are all printed as one space, and those of
 * which only the runs at the ends are. A diagram whose settings set
 * `flowchart.htmlLabels` to false can make mermaid.js draw the runs between the
 * words of a block label and the whitespace after the visibility mark of a
 * class attribute (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same).
 */
function findSlots(
  source: Source,
  node: Node,
): { all: readonly string[]; ends: readonly string[] } {
  const all = textSlots[node.type] ?? []
  const ends = endTextSlots[node.type] ?? []
  if (!settingsDisableHtmlLabels(source)) return { all, ends }
  if (node.type === "BlockShape" || node.type === "BlockArrowShape")
    return { all: [], ends: all }
  if (node.type === "ClassAttribute") return { all, ends: [] }
  return { all, ends }
}

/**
 * Which runs stay in the text that the field `key` of the statement `node`
 * holds, where mermaid.js does not only draw that text: it reads it (see
 * `linkTextSlots`, `jsonTextSlots`, and `elementIdTextSlots`), or a tab in it
 * can be a character of it (see `singleTabTextSlots` and
 * `spaceSplitTextSlots`).
 */
function findReadRuns(node: Node, key: string): KeptRuns | undefined {
  if (linkTextSlots[node.type]?.includes(key) === true) return "link parts"
  if (jsonTextSlots[node.type]?.includes(key) === true) return "JSON strings"
  if (elementIdTextSlots[node.type]?.includes(key) === true) return "all"
  if (singleTabTextSlots[node.type]?.includes(key) === true)
    return "single tabs"
  if (spaceSplitTextSlots[node.type]?.includes(key) === true)
    return "tabs at words"
  return undefined
}

/**
 * What `FoundText` holds of the tags of the text `item`: none where it has no
 * tags.
 */
function describeTags(
  tags: KeepingTags | undefined,
  item: Node,
): Pick<FoundText, "tags" | "drawn"> {
  if (tags === undefined) return {}
  const [start, end] = item.range
  if (item.type === "StringLiteral")
    return { tags, drawn: [start + 1, item.closed ? end - 1 : end] }
  // A title that starts with a string is drawn from after its opening quote.
  // Text can follow the string, so its closing quote can stand anywhere.
  const startsWithString =
    (item.type === "FlowchartLabel" || item.type === "AgentflowLabel") &&
    item.kind !== "text"
  return startsWithString ? { tags, drawn: [start + 1, end] } : { tags }
}

/**
 * Records the ranges of the texts below `node` in the fields of the slots.
 * `keeps` tells which runs stay in the texts of `node`, which the statement that
 * holds them decides: the runs of tabs alone where mermaid.js can wrap the text
 * (see `canWrapText`), or those that `findReadRuns` names for its field.
 */
function collectTexts(
  source: Source,
  node: Node,
  found: FoundText[],
  keeps?: KeptRuns,
  inherited?: KeepingTags,
): void {
  if (
    node.type === "FlowchartSubgraphStatement" ||
    node.type === "AgentflowFlowStatement"
  ) {
    collectSubgraphTexts(source, node, found)
  }
  if (
    node.type === "C4BoundaryStatement" ||
    node.type === "C4ElementStatement" ||
    node.type === "C4RelationshipStatement"
  ) {
    collectC4Texts(node, found)
  }
  const { all, ends } = findSlots(source, node)
  const keptFields = keptTextSlots[node.type] ?? []
  const blankFields = blankTextSlots[node.type] ?? []
  const accessibilityFields = accessibilityTextSlots[node.type] ?? []
  const classFields = classAttributeSlots[node.type] ?? []
  const unreachedFields = unreachedTextSlots[node.type] ?? []
  const inheritingFields = inheritingTextSlots[node.type] ?? []
  const holdsKeywordText =
    node.type.endsWith("TitleStatement") ||
    node.type.endsWith("AccDescrStatement") ||
    node.type.endsWith("AccDescrBlockStatement") ||
    node.type === "C4AccDescriptionStatement"
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      const itemKeeps: KeptRuns | undefined = canWrapText(
        source,
        node,
        key,
        item,
      )
        ? "tabs"
        : findReadRuns(node, key)
      const textKeeps = keeps ?? itemKeeps
      const tags = inherited ?? findKeepingTags(source, node, key, item)
      // A class text that the CSS of the diagram can read is no text of the
      // slots: it stays as written, and no declared `white-space` reaches it,
      // since it is the value of an attribute and no text that is drawn.
      // Keep the whole color that `findAttributeColor` identifies. In a `box`
      // it is only the start of the text, so the title after it still follows
      // its own whitespace rules (see `keptHead`).
      if (
        node.type !== "SequenceBoxText" &&
        item === findAttributeColor(source, node)
      ) {
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          unreachedOnly: true,
          keeps: "all",
        })
        continue
      }
      const color =
        item.type === "SequenceBoxText"
          ? findAttributeColor(source, item)
          : null
      const keptHead =
        color === null ? undefined : color.range[1] - item.range[0]
      if (classFields.includes(key) && canReadClassAttribute(source))
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          unreachedOnly: true,
          keeps: "all",
          ...describeTags(tags, item),
        })
      else if (all.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
          unreached:
            accessibilityFields.includes(key) || unreachedFields.includes(key),
          inheriting: inheritingFields.includes(key),
          keywordText: holdsKeywordText && key === "value",
          ...describeTags(tags, item),
          ...(textKeeps === undefined ? {} : { keeps: textKeeps }),
          ...(keptHead === undefined ? {} : { keptHead }),
        })
      else if (accessibilityFields.includes(key))
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          keywordText: holdsKeywordText,
          ...(textKeeps === undefined ? {} : { keeps: textKeeps }),
        })
      else if (unreachedFields.includes(key))
        found.push({
          range: item.range,
          blank: false,
          unreached: true,
          unreachedOnly: true,
          keywordText: holdsKeywordText && key === "value",
          ...describeTags(tags, item),
        })
      else if (ends.includes(key))
        found.push({
          range: item.range,
          blank: false,
          keeps: "between words",
          endsDrawnTheSame: node.type === "ClassMethod",
          ...describeTags(tags, item),
        })
      else if (keptFields.includes(key))
        found.push({ range: item.range, blank: false, keeps: "all" })
      else if (blankFields.includes(key))
        found.push({ range: item.range, blank: true })
      collectTexts(source, item, found, itemKeeps, tags)
    }
  }
}

/**
 * What a decision about the text at `[start, end)` reads, such as whether it is
 * read the same without quotes, and what is then printed of its runs of spaces
 * and tabs:
 *
 * - `"collapsed"`: the text lies in a text of `textSlots`, or of the C4 and
 *   agentflow texts, so each run is read and printed as one space.
 * - `"kept"`: it lies in a text that keeps runs (`FoundText.keeps`), so each run
 *   is read as one space, as mermaid.js reads the text the same with and without
 *   quotes whatever its runs are, and is printed as it is written. That holds
 *   where the text stays as written (see `staysAsWritten`) too: a declared
 *   `white-space` keeps its runs and its ends, and the ends still need quotes.
 * - `"written"`: any other text that stays as written, and one of
 *   `blankTextSlots`, are read as written.
 */
export function findRunsForm(
  source: Source,
  start: number,
  end: number,
): "collapsed" | "kept" | "written" {
  const texts = findTexts(source)
  const text = findCoveringRange(texts.ranges, start, end)
  if (text === undefined || texts.blanks.has(text[0])) return "written"
  if (findKeptRuns(source, texts, text, start, end) !== undefined) return "kept"
  return staysAsWritten(source, start, end) ? "written" : "collapsed"
}

/**
 * Which runs of the text at `[start, end)` stay as written, as `text`, the range
 * of the text that covers it, gives them (see `FoundText.keeps`): the runs
 * between the words of a text whose ends a declared `white-space` leaves alone
 * (see `FoundText.endsDrawnTheSame`) also where the declaration reaches it.
 */
function findKeptRuns(
  source: Source,
  texts: Texts,
  text: Range,
  start: number,
  end: number,
): KeptRuns | undefined {
  const kept = texts.keeps.get(text[0])
  if (kept !== undefined) return kept
  return texts.endsDrawnTheSame.has(text[0]) &&
    isReachedByWhiteSpace(source, start, end)
    ? "between words"
    : undefined
}

/**
 * The atoms with the runs of spaces and tabs of the texts printed as one
 * space, for the atoms that lie in a text of the slots: the atom of a text
 * may be the text without the whitespace that its range takes.
 */
export function collapseTextAtoms(
  source: Source,
  atoms: readonly Atom[],
): readonly Atom[] {
  const texts = findTexts(source)
  if (texts.ranges.length === 0) return atoms
  return atoms.map((atom) => {
    if (atom.protectedPrefix === true) return atom
    // The text of the tree starts after the directives that stand before it.
    const text =
      findCoveringRange(texts.ranges, atom.start, atom.end) ??
      findCoveringRange(
        texts.ranges,
        findStartAfterDirectives(source, atom.start, atom.end),
        atom.end,
      )
    if (text === undefined) return atom
    const kept = findKeptRuns(source, texts, text, atom.start, atom.end)
    return kept === "all"
      ? atom
      : collapsedRunsAtom(source, atom, {
          printsBlankAsOne: texts.blanks.has(text[0]),
          label: texts.labels.has(text[0]),
          ends: kept === "between words",
          markdown: texts.markdowns.has(text[0]),
          endsDrawnTheSame: texts.endsDrawnTheSame.has(text[0]),
          tabs: kept === "tabs",
          singleTabs: kept === "single tabs",
          tabsAtWords: kept === "tabs at words",
          inParts:
            kept === "link parts" || kept === "JSON strings" ? kept : undefined,
          keptHead: texts.keptHeads.get(text[0]),
        })
  })
}
