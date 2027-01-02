import type {
  Node,
  Range,
  TimelineAccDescrStatement,
  TimelineAccTitleStatement,
  TimelineEventStatement,
  TimelinePeriodStatement,
  TimelineSectionStatement,
  TimelineStatement,
  TimelineTitleStatement,
  Token,
} from "@mmd-toolkit/ast"
import { util } from "prettier"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { appendItems } from "./collections.ts"
import { readGap } from "./gap.ts"
import { timelineKeywordWords } from "./keyword-spellings.ts"
import {
  lineEndOf,
  findKeptBreaks,
  keepsLineFeed,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  spansKeptBreaks,
} from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  keepFirstGapLineTails,
  keptAsWritten,
  replaceInAtoms,
  spansLinesThatCannotJoin,
  layoutDescriptionBlock,
  layoutEmptyDescriptionBlock,
  toAsciiLowerCase,
} from "./layout.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { alignsLaterColons } from "./timeline-spacing.ts"
import type { TimelineSpacing } from "./timeline-spacing.ts"
import {
  appendSemicolonTail,
  cutNodesAt,
  findSemicolonTail,
  isReachedByWhiteSpace,
} from "./text-runs.ts"
import {
  findContinuedTextStart,
  isIndentation,
  spaceDirectivesEndingText,
  accessibilityRules,
  collectTextEndEdits,
  trimTextAfterKeyword,
  trimmedTextEnd,
  titleGapRule,
} from "./statement-rules.ts"
import type { Source } from "./source.ts"
import {
  findStructuralTokenEndingBefore,
  isAtLineEnd,
  findCoveringRange,
  findDirectiveEndingAt,
  findStructuralToken,
  findTokensBetween,
  findTriviaBetween,
  isSpaceOrTab,
  isWhitespace,
  skipRemoved,
  textRead,
} from "./source.ts"

/**
 * The node types of a timeline whose text is a value, printed as written:
 * the texts of the statements (periods, events, titles, sections,
 * accessibility texts). They have no child fields; `tests/value-nodes.test.ts`
 * checks that every other such node type is left out on purpose.
 */
export const timelineValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "TimelineLiteral",
])

/**
 * Whether a statement is a period that is the word `title` or `section`
 * alone, with no events and no whitespace after the word: the lexer reads it
 * as a period because no text follows the word on its line, and a line of
 * only a directive after it is an empty line once the directive is removed.
 * Whitespace before that directive would be the text of a title or a section
 * (diagrams/timeline.md, The statement context, Keywords and what follows
 * them; Trivia between units).
 */
export function isBareKeywordPeriod(statement: TimelineStatement): boolean {
  return (
    statement.type === "TimelinePeriodStatement" &&
    statement.events.length === 0 &&
    isKeywordWord(statement.period.value)
  )
}

/**
 * Whether the text is the word `title` or `section` in any case, which the
 * lexer reads as the keyword of a title or a section once whitespace follows
 * it.
 */
export function isKeywordWord(text: string): boolean {
  return timelineKeywordWords.includes(toAsciiLowerCase(text))
}

/**
 * The layout of the line of the header: the keyword `timeline`, and the
 * direction after one space where there is one (docs/timeline.md, Header and
 * direction). The direction is the structural token after the keyword, which
 * the tree names in the `direction` field of the diagram.
 */
export function layoutTimelineHeader(
  source: Source,
  keyword: Token,
): AtomLayout {
  const { body } = source.root
  if (body.type !== "TimelineDiagram") {
    throw new Error("prettier-plugin-mmd: the header of a non-timeline diagram")
  }
  const atoms: Atom[] = [{ start: keyword.range[0], end: keyword.range[1] }]
  const rules = new Map<number, GapRule>()
  if (body.direction !== null) {
    const direction = expectToken(
      findStructuralToken(source, keyword.range[1]),
      "the direction of the header",
    )
    expectValue(direction, body.direction)
    atoms.push({ start: direction.range[0], end: direction.range[1] })
    rules.set(direction.range[0], "space")
  }
  return { atoms, rules, outdented: new Set(), lineBreaks: "kept" }
}

/**
 * One space for the spaces and tabs that a period holds before the comment on
 * its line (docs/timeline.md, Periods and events).
 */
function findPeriodEndBeforeComment(
  source: Source,
  statement: TimelinePeriodStatement | TimelineEventStatement,
): TextEdit[] {
  if (statement.type !== "TimelinePeriodStatement") return []
  const [from, to] = statement.period.range
  const [next] = findTriviaBetween(source, to, to + 1)
  if (next?.type !== "Comment" || next.range[0] !== to) return []
  let end = to
  while (end > from && isSpaceOrTab(source.text[end - 1])) end--
  return end === to ? [] : [{ range: [end, to], replacement: " " }]
}

/** The offset after the `;` that the line rule ignores at `offset`, if any. */
function skipIgnoredSemicolons(source: Source, offset: number): number {
  let position = offset
  while (source.ignoredSemicolons.has(position)) position++
  return position
}

/**
 * The layout of a statement, from its start to `end` (the end of its range).
 *
 * - A period with its events, and the events after another statement, keep
 *   the line breaks between the units: a period and an event keep their
 *   whitespace as their text, so no event moves from line to line. The later
 *   event colons align under the period's colon when it immediately follows
 *   the period on its line (docs/timeline.md, Periods and events). The line
 *   break that is the one whitespace character after the `:` of an event is
 *   not one of them (see `layoutEvents`).
 * - A title, a section, and an accessibility statement written over several
 *   lines stand on one line where the lexer reads the line break as
 *   whitespace, which it does only right after a keyword. Accessibility line
 *   trivia keeps its breaks with ordinary continuation columns; titles,
 *   sections, events and protected regions retain their original layout
 *   (docs/timeline.md, Multi-line statements).
 */
export function layoutTimelineStatement(
  source: Source,
  statement: TimelineStatement,
  end: number,
  spacing: TimelineSpacing,
): AtomLayout {
  const layout = layoutTimelineStatementUnits(source, statement, end, spacing)
  // A version that reads no direction draws the text of a statement on the
  // line of the header as the text of a period, and reads a U+2028 or U+2029
  // in it differently from a space (docs/timeline.md, Header and direction).
  return staysOnTimelineHeaderLine(source, statement)
    ? {
        ...layout,
        keptSeparatorGaps: new Set(layout.atoms.map((atom) => atom.start)),
      }
    : layout
}

/** The layout of the units of a statement of a timeline. */
function layoutTimelineStatementUnits(
  source: Source,
  statement: TimelineStatement,
  end: number,
  spacing: TimelineSpacing,
): AtomLayout {
  const start = statement.range[0]
  switch (statement.type) {
    case "TimelineAccDescrBlockStatement": {
      if (!staysOnTimelineHeaderLine(source, statement)) {
        return layoutDescriptionBlock(
          source,
          statement,
          end,
          timelineValueNodeTypes,
        )
      }
      // A block that stands on the line of the header: an old version draws
      // each of its lines as the text of a period, so the lines stay lines,
      // also where the block holds no text, and the whitespace between two of
      // its tokens on a line is the whitespace of a text.
      const emptyOverLines =
        statement.value === null && source.text.slice(start, end).includes("\n")
      const layout = emptyOverLines
        ? layoutEmptyDescriptionBlock(source, start, end, true)
        : layoutDescriptionBlock(source, statement, end, timelineValueNodeTypes)
      return {
        ...layout,
        // The `}` of a block without text stands at the level of the statement,
        // as the `}` of a block with text does.
        outdented: emptyOverLines
          ? new Set([layout.atoms.at(-1)!.start])
          : layout.outdented,
        textGapsBefore: new Set(
          layout.atoms.slice(1).map((atom) => atom.start),
        ),
      }
    }
    case "TimelinePeriodStatement":
    case "TimelineEventStatement":
      return layoutEvents(source, statement, end, spacing)
    default:
      break
  }
  if (startsTitleTextWithHashAfterWhitespace(source, statement)) {
    return keptAsWritten(start, end)
  }
  // The `;` that the line rule ignores and that ends a title, with the
  // directives and blanks after it, is what follows the text. The tree holds it
  // in the value where whitespace follows the last directive and leaves it out
  // where nothing does, so the text is decided as it is without it, and the
  // line is printed the same with and without the whitespace at its end
  // (docs/compatibility.md, Lines that hold a `;`). Where a declared
  // `white-space` reaches the title, the drawing shows the blanks at its end, so
  // they stay as written around the `;` too.
  const tail =
    statement.type === "TimelineTitleStatement" &&
    !isReachedByWhiteSpace(source, ...statement.value.range)
      ? findSemicolonTail(source, statement.value.range)
      : null
  const textEnd = tail?.semicolon ?? end
  const keptBreaks = findKeptBreaks(source, start, end)
  const keepsLineBreaks =
    spansKeptBreaks(source, keptBreaks, start, textEnd) &&
    (statement.type !== "TimelineTitleStatement" ||
      // Under a declared `white-space` such a title stays as written.
      isReachedByWhiteSpace(source, ...statement.value.range) ||
      keepsLineFeed(source, keptBreaks, start, textEnd))
  // The indentation of a continuation line becomes part of the value. A title
  // that no declared `white-space` reaches draws none of it.
  const titleStart =
    statement.type === "TimelineTitleStatement"
      ? findContinuedTextStart(source, statement.value.range)
      : null
  const formatsTriviaLines =
    statement.type === "TimelineAccTitleStatement" ||
    statement.type === "TimelineAccDescrStatement" ||
    (statement.type === "TimelineTitleStatement" &&
      // Only a text on a later line than the keyword is indented, and a title
      // of whitespace only has no text.
      source.text.slice(start, titleStart!).includes("\n") &&
      // Not after a `;` of the line, which the title keeps on its line.
      !findTokensBetween(source, start, titleStart!).some(
        (token) => token.value === ";",
      ) &&
      statement.value.value.trim() !== "" &&
      // A line that starts with `#` is drawn with its indentation.
      source.text[titleStart!] !== "#" &&
      !isReachedByWhiteSpace(source, ...statement.value.range))
  // Where the value of a title that keeps its line breaks starts, and its text.
  const continuedTitle =
    keepsLineBreaks &&
    formatsTriviaLines &&
    statement.type === "TimelineTitleStatement"
      ? {
          from: statement.value.range[0],
          text: titleStart!,
        }
      : null
  // Trivia prevents joining, but ordinary structural gaps still use atoms.
  // Value columns, semicolon lines and removed-line regions stay written.
  if (
    keepsLineBreaks &&
    (!formatsTriviaLines || holdsJoiningRegion(source, start, end))
  ) {
    return keptAsWritten(start, end)
  }
  // The line breaks, comments, and directives that start a title on a later
  // line stand between it and its keyword, as before an accessibility title.
  const atoms = collectAtoms(
    source,
    start,
    textEnd,
    cutNodesAt(
      collectValueNodes(statement, timelineValueNodeTypes),
      textEnd,
    ).map((value) =>
      continuedTitle === null
        ? value
        : { ...value, range: [continuedTitle.text, value.range[1]] },
    ),
    [],
  ).filter(
    // A directive that starts such a title leaves the indentation before it as
    // a token of the value, which the printed line has of its own.
    (atom) =>
      continuedTitle === null ||
      atom.start >= continuedTitle.text ||
      !isIndentation(source, atom, continuedTitle.from),
  )
  const rules = textStatementRules(source, statement)
  // Start the gap after an ignored `;`, so that a directive there gets the same
  // spacing on a joined line as on one line (docs/timeline.md, Titles and
  // sections).
  const keyword = atoms[0]
  if (!formatsTriviaLines)
    atoms[0] = {
      ...keyword,
      end: skipIgnoredSemicolons(source, keyword.end),
    }
  trimTextAfterKeyword(
    source,
    atoms,
    statement.type === "TimelineTitleStatement"
      ? [continuedTitle?.text ?? statement.value.range[0], textEnd]
      : null,
    "collapsed",
    undefined,
    true,
  )
  if (
    statement.type === "TimelineTitleStatement" &&
    isAtLineEnd(source, textEnd)
  )
    spaceDirectivesEndingText(
      source,
      atoms,
      statement,
      statement.value.range[0],
      textEnd,
    )
  if (tail !== null) appendSemicolonTail(source, atoms, rules, tail)
  return {
    atoms: keepFirstGapLineTails(source, atoms, (from, to) =>
      gapKeepsLineBreak(source, keptBreaks, from, to),
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * Whether a title has more than one whitespace character between its keyword
 * and a `#`, or a line break and an indentation before it: `title` and two
 * spaces, or a tab and a space, and `# c`; or `title`, a line break, an
 * indentation, and `# c`. The oldest version that counts has a title rule that
 * takes the whitespace after the first character as the text of the title when
 * a `#` follows it, so the `# c` is a comment there, while `title # c` with one
 * whitespace character is the period `title` and a comment. A `#` at the start
 * of its line is no title text there, and the title is the period `title` in
 * both forms. The statement stays as written (docs/timeline.md, Titles and
 * sections; docs/compatibility.md, Forms kept for versions of mermaid.js that
 * count).
 */
function startsTitleTextWithHashAfterWhitespace(
  source: Source,
  statement: TimelineStatement,
): boolean {
  if (statement.type !== "TimelineTitleStatement") return false
  const text = textRead(source, ...statement.value.range)
  if (!text.trimStart().startsWith("#")) return false
  const beforeHash =
    textRead(source, statement.range[0], statement.value.range[0]) +
    text.slice(0, text.length - text.trimStart().length)
  const lineBreak = beforeHash.lastIndexOf("\n")
  if (lineBreak >= 0) return lineBreak + 1 < beforeHash.length
  return beforeHash.length > "title".length + 1
}

/** The gap rules of a title, a section, or an accessibility statement. */
function textStatementRules(
  source: Source,
  statement:
    | TimelineTitleStatement
    | TimelineSectionStatement
    | TimelineAccTitleStatement
    | TimelineAccDescrStatement,
): Map<number, GapRule> {
  switch (statement.type) {
    case "TimelineTitleStatement":
      return new Map<number, GapRule>([
        [statement.value.range[0], titleGapRule(source, statement.value)],
      ])
    case "TimelineSectionStatement":
      return new Map<number, GapRule>([[statement.name.range[0], "single"]])
    case "TimelineAccTitleStatement":
    case "TimelineAccDescrStatement":
      return accessibilityRules(source, statement)
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/**
 * The layout of a period with its events, or of events alone: the period and
 * the `:` and text of every event, with the gaps between them as written. A
 * period holds the whitespace before its `:`, and so does an event before the
 * next `:`; where a text has none, one space is added, except after the word
 * `title` (`title : x` is a title with the text `: x`) and on a line that is
 * kept up to a later colon. The text of an event stands after one space, whatever
 * whitespace character was the separator after the `:`, except before a later
 * colon that the author lined up, where the line stays as written
 * (docs/timeline.md, Periods and events).
 *
 * The separator may be a line break, with the text on the next line: that
 * line break is whitespace to the lexer, and the text moves to the line of
 * the `:`. A comment there keeps the line break, and the text after it stands
 * one level deeper, without the spaces and tabs written before it: the
 * indentation is whitespace at the start of the event, which the drawing does
 * not show, also where a declared `white-space` reaches it, since an event is
 * drawn word by word. A statement is kept as written where such a text is
 * whitespace only, and where joining or reindenting would change the `;` that
 * the line rule ignores (see `spansLinesThatCannotJoin`).
 */
function layoutEvents(
  source: Source,
  statement: TimelinePeriodStatement | TimelineEventStatement,
  end: number,
  spacing: TimelineSpacing,
): AtomLayout {
  const start = statement.range[0]
  const continued = findContinuedEvents(source, statement)
  // From the start of each event that is continued on a later line to its text.
  const beforeTexts = Array.from(continued, ([from, textStart]): Range => [
    from,
    textStart,
  ])
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, timelineValueNodeTypes).map((value) => {
      const from = continued.get(value.range[0])
      return from === undefined
        ? value
        : { ...value, range: [from, value.range[1]] }
    }),
    [],
  ).filter(
    // A directive that starts such a text leaves the indentation before it as
    // a token of the value, which the printed line has of its own.
    (atom) => {
      const beforeText = findCoveringRange(beforeTexts, atom.start)
      return (
        beforeText === undefined || !isIndentation(source, atom, beforeText[0])
      )
    },
  )
  const rules = new Map<number, GapRule>()
  const joinedBefore = new Set<number>()
  let commentGap = false
  const alignedColons = new Set<number>()
  const colons = new Set<number>()
  const lineEnds: Node[] = []
  let statementPadding: string | undefined =
    statement.type === "TimelineEventStatement" ? "" : undefined
  const atomIndexes = new Map(atoms.map((atom, index) => [atom.start, index]))
  /** The indexes of the colons that are printed as one with their events. */
  const merged: number[] = []
  for (const [order, event] of statement.events.entries()) {
    const textStart = continued.get(event.range[0]) ?? event.range[0]
    const eventIndex = atomIndexes.get(textStart) ?? -1
    const colon = eventIndex < 1 ? undefined : atoms[eventIndex - 1]
    if (colon === undefined) {
      throw new Error(
        `prettier-plugin-mmd: no colon before the event at offset ${event.range[0]}`,
      )
    }
    // The text before the `:` gets one space where it ends without whitespace
    // and nothing stands between them (docs/timeline.md, Periods and events).
    colons.add(colon.start)
    const text = atoms[eventIndex - 2]
    const addsSpace =
      !spacing.keptColons.has(colon.start) &&
      text !== undefined &&
      skipRemoved(source, text.end) === colon.start &&
      !isWhitespace(source.text[text.end - 1]) &&
      !(
        statement.type === "TimelinePeriodStatement" &&
        event === statement.events[0] &&
        toAsciiLowerCase(statement.period.value) === "title"
      )
    if (addsSpace) rules.set(colon.start, "single")
    if (
      event === statement.events[0] &&
      statement.type === "TimelinePeriodStatement"
    ) {
      if (alignsLaterColons(source, statement, { range: [colon.start, 0] })) {
        // Keep tabs as tab stops and replace each remaining span by its display
        // width, so later colons align under the first one, which stands one
        // space further where that space is added (docs/timeline.md, Periods
        // and events).
        statementPadding =
          printEdited(
            source,
            [statement.period.range[0], colon.start],
            spacing.edits.get(start) ?? [],
          )
            .split("\t")
            .map((part) => " ".repeat(util.getStringWidth(part)))
            .join("\t") + (addsSpace ? " " : "")
      }
    } else if (statementPadding !== undefined) {
      alignedColons.add(colon.start)
    }
    // A gap with a comment is not joined; the event stands on its own line,
    // one level deeper.
    if (continued.has(event.range[0])) {
      // Whitespace alone is the value of its event, so it takes no
      // indentation.
      if (event.value.trim() === "") return keptAsWritten(start, end)
      commentGap = true
    } else if (readGap(source, colon.end, event.range[0], true).breaksLine) {
      joinedBefore.add(event.range[0])
    }
    const previous = statement.events[order - 1]
    if (
      previous !== undefined &&
      readGap(source, previous.range[1], colon.start, true).breaksLine
    ) {
      lineEnds.push(previous)
    }
    if (spacing.keptSeparators.has(colon.start)) {
      merged.push(eventIndex - 1)
    } else rules.set(textStart, "space")
  }
  // The colon, what stands after it, and its event are printed as one.
  mergePairs(atoms, merged)
  // A gap with a comment is not joined, but its statement is still kept where
  // joining would change the `;` that the line rule ignores.
  if (
    (joinedBefore.size > 0 && spansLinesThatCannotJoin(source, start, end)) ||
    (commentGap &&
      spansLinesThatCannotJoin(source, start, end, { ignoresTrivia: true }))
  ) {
    return keptAsWritten(start, end)
  }
  const last = statement.events.at(-1)
  if (last !== undefined) lineEnds.push(last)
  trimEventEnds(source, atoms, lineEnds, [
    ...(spacing.edits.get(start) ?? []),
    ...findPeriodEndBeforeComment(source, statement),
  ])
  // Each of these events ends a printed line, inside the statement too. The
  // directives after the range of the statement are printed by the block.
  for (const event of lineEnds) {
    spaceDirectivesEndingText(
      source,
      atoms,
      statement,
      event.range[0],
      Math.min(lineEndOf(source, event.range[0]), statement.range[1]),
    )
  }
  const atFirstColumn =
    statement.type === "TimelinePeriodStatement" &&
    isKeywordWord(statement.period.value) &&
    readsIndentationAfterWord(source, statement.period.range[1])
  return {
    atoms: atoms.map((atom) => {
      if (atFirstColumn && colons.has(atom.start)) {
        return { ...atom, atFirstColumn }
      }
      return alignedColons.has(atom.start)
        ? { ...atom, statementPadding }
        : atom
    }),
    rules,
    outdented: new Set(),
    lineBreaks: "kept",
    joinedBefore,
    keepsJoinedLinesFlush: true,
  }
}

/**
 * The events of a statement that a comment and a line break stand before, by
 * where each starts, with where its text starts after the indentation that was
 * written.
 */
function findContinuedEvents(
  source: Source,
  statement: TimelinePeriodStatement | TimelineEventStatement,
): Map<number, number> {
  const continued = new Map<number, number>()
  for (const event of statement.events) {
    const colon = expectToken(
      findStructuralTokenEndingBefore(source, event.range[0]),
      "the `:` of an event",
    )
    if (
      readGap(source, colon.range[1], event.range[0], true).breaksLine &&
      findTriviaBetween(source, colon.range[1], event.range[0]).some(
        (item) => item.type === "Comment",
      )
    )
      continued.set(event.range[0], findContinuedTextStart(source, event.range))
  }
  return continued
}

/**
 * Makes one atom of the atom at each of `indexes`, in ascending order, and the
 * atom after it.
 */
function mergePairs(atoms: Atom[], indexes: readonly number[]): void {
  let kept = 0
  let next = 0
  for (let index = 0; index < atoms.length; index++) {
    if (indexes[next] === index) {
      atoms[kept++] = { start: atoms[index].start, end: atoms[index + 1].end }
      index++
      next++
    } else atoms[kept++] = atoms[index]
  }
  atoms.length = kept
}

/** The text of a range with the edits inside it. */
function printEdited(
  source: Source,
  [from, to]: readonly [number, number],
  edits: readonly TextEdit[],
): string {
  let text = ""
  let offset = from
  for (const edit of edits) {
    if (edit.range[0] < from || edit.range[1] > to) continue
    text += source.text.slice(offset, edit.range[0]) + edit.replacement
    offset = edit.range[1]
  }
  return text + source.text.slice(offset, to)
}

/**
 * Whether the lexer would read the indentation of a line after the word `title`
 * or `section` that ends at `end` as the text of a title or a section: nothing
 * but directives and `;` that the line rule ignores, which mermaid.js removes,
 * follows the word on its line, and the line that mermaid.js
 * reads after it is not empty. That line holds the `:` of an event or a
 * directive. A comment region takes the empty lines and the lines of
 * directives before its comment with it, so the line that follows the word is
 * the one after those regions (diagrams/timeline.md, The statement context,
 * Keywords and what follows them; common.md, Comment lines).
 */
function readsIndentationAfterWord(source: Source, end: number): boolean {
  const trivia = findTriviaBetween(source, end, lineEndOf(source, end))
  let offset = end
  let next = 0
  for (;;) {
    const item = trivia.at(next)
    if (source.ignoredSemicolons.has(offset)) offset++
    else if (item?.type === "Directive" && item.range[0] === offset) {
      offset = item.range[1]
      next++
    } else break
  }
  if (source.text[offset] !== "\n") return false
  let position = offset + 1
  for (;;) {
    const region = findCoveringRange(source.commentRegions, position)
    if (region === undefined) return source.text[position] !== "\n"
    position = region[1]
  }
}

/**
 * Leaves the spaces and tabs at the end of the events that end their line out
 * of what is printed: the last event of the statement, and an event that a line
 * break separates from the next `:`. mermaid.js keeps them in the Db as the end
 * of the event and draws the same text without them; the whitespace before a
 * `:` on the same line is padding of the colons and stays (docs/timeline.md,
 * Periods and events). An event of whitespace only stays as written.
 */
function trimEventEnds(
  source: Source,
  atoms: Atom[],
  events: readonly Node[],
  spacing: readonly TextEdit[],
): void {
  const edits: TextEdit[] = [...spacing]
  for (const event of events) {
    const [from, to] = event.range
    const textEnd = trimmedTextEnd(source, from, to, isSpaceOrTab)
    let contentEnd = textEnd.end
    while (contentEnd > from && isSpaceOrTab(source.text[contentEnd - 1])) {
      contentEnd--
    }
    if (contentEnd === from) continue
    // The directives at the end of the event, and the whitespace around them,
    // are printed as at the end of a title, except that the runs inside the
    // event stay (docs/compatibility.md, Texts after a keyword that are drawn
    // the same).
    if (
      textEnd.trailingBlanks !== null ||
      findTriviaBetween(source, to, to + 1).some(
        (item) => item.type === "Directive" && item.range[0] === to,
      ) ||
      findDirectiveEndingAt(source, contentEnd) !== undefined
    ) {
      appendItems(edits, collectTextEndEdits(source, from, to, "kept"))
    } else if (contentEnd !== to) {
      edits.push({ range: [contentEnd, to], replacement: "" })
    }
  }
  if (edits.length > 0) replaceInAtoms(source, atoms, edits)
}
