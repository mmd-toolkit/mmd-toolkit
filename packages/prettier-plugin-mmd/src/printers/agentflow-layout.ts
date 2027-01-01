import { isEmptyStatementInBlock } from "./accessibility-form.ts"
import { appendItems, readOnce } from "./collections.ts"
import { drawsSemicolonMembers } from "./flowchart-clusters.ts"
import type {
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  AgentflowConnectorStatement,
  AgentflowStatement,
  AgentflowName,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { readInlineRun } from "./blocks.ts"
import {
  agentflowStyleListUse,
  addHeadingTitleRules,
  addEdgeIdAfterDataBlockRules,
  addLinkRules,
  addShapeRules,
  addBlankCallbackRule,
  readCallbackArguments,
  startClickLinesAtFirstColumn,
  findGraphAccessibilityJoins,
  layoutGraphAccessibility,
  addGraphColonRules,
} from "./graph-layout.ts"
import { endsWithUnit } from "./graph-units.ts"
import {
  findAgentflowCompleteKeptLines,
  findAgentflowKeptLines,
} from "./agentflow-kept-lines.ts"
import type { DiagramStatements, StatementListsOf } from "./data-blocks.ts"
import {
  findLineStartBetween,
  readPrintedRunAfter,
  statementStretchesOf,
} from "./data-blocks.ts"
import {
  isLineBreak,
  collectAtoms,
  collectValueNodes,
  descriptionBraceRules,
  expectToken,
  findAccDescrBlockClosing,
  findAccDescrBlockStretches,
  formatDescriptionBlock,
  keptAsWritten,
  replaceInAtoms,
  walk,
} from "./layout.ts"
import {
  endsWithSpaceOrTab,
  findStatementBefore,
  isDroppedBeforeComment,
  isUnclosedDirective,
  findGapLineEnd,
  readGapElement,
  takesSpaceAtLineEnd,
} from "./gap.ts"
import type { ItemRun } from "./gap.ts"
import {
  endsEntityName,
  findCommentAfter,
  holdsIgnoredSemicolon,
  isBeforeHeadingSuffix,
  isDroppedSemicolon,
  isIgnoredByLineRule,
  keepsStyleTerminator,
  lineEndOf,
  lineStartOf,
  nodesAt,
  printedIgnoredSemicolonsOf,
} from "./kept-lines.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findDirectiveEndingAt,
  findDirectiveRangesBetween,
  findFirstIndex,
  findSeparatorGapAround,
  findTokensBetween,
  findTriviaAt,
  isSeparatorGapBeforeMark,
  isHeldByComment,
} from "./source.ts"
import type { Source } from "./source.ts"
import { findRespellings } from "./spelling.ts"
import {
  normalizeBlankLabels,
  normalizeCallArguments,
  findCallTriviaStretches,
  type CallArguments,
  normalizeStyleList,
  readsSpaceBefore,
} from "./statement-rules.ts"
import {
  findStructuralToken,
  holdsRemoved,
  findTriviaBetween,
  isAtLineEnd,
  isSpaceOrTab,
  isWhitespace,
  isWordCharacter,
  previousRead,
  skipBlanks,
  skipRemoved,
  textRead,
} from "./source.ts"

/** Written leaf values; the leaf coverage test accounts for the other leaves. */
export const agentflowValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "AgentflowLabel",
  "AgentflowLiteral",
  "AgentflowDataBlock",
  "AgentflowIgnoredText",
])

/** Common atom construction. */
function layoutRange(
  source: Source,
  start: number,
  end: number,
  values: readonly Node[],
  kept: readonly Atom[],
  rules: ReadonlyMap<number, GapRule>,
): AtomLayout {
  const atoms = collectAtoms(source, start, end, values, kept)
  normalizeBlankLabels(source, atoms, values)
  return {
    atoms,
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/** Flow/global headings share the closed-block path; connectors have no body. */
export function layoutContainerHeader(
  source: Source,
  node:
    | AgentflowFlowStatement
    | AgentflowGlobalStatement
    | AgentflowConnectorStatement,
  end: number,
  read: ReadonlySet<number> = new Set(),
): AtomLayout {
  if (node.type === "AgentflowGlobalStatement" || node.name === null) {
    return layoutRange(source, node.range[0], end, [], [], new Map())
  }
  const name = node.name
  const textEnd = findNameTextEnd(source, ...name.range)
  let nameStart = name.range[0]
  let nameEnd = name.range[1]
  const rules = new Map<number, GapRule>()
  // The directives that end a name; they are no text of the name atom, so
  // that they stand as directives after a unit do (see below).
  let endingDirectives: readonly Atom[] = []
  // The `;` that the line rule ignores after the name and that stay.
  const keptSemicolons: Atom[] = []
  // The directives of the name that stand after those `;`.
  let trailingDirectives: readonly Atom[] = []
  const endsHeading = node.title === null && node.data.length === 0
  // Where this is false, the heading is printed without the rules for the
  // whitespace after its name (see `keepsNameEndOnItsLine`).
  const endsOnItsLine = keepsNameEndOnItsLine(source, name)
  // The heading can run to a comment past a dropped `;` (see
  // `findNameEndBeforeComment`). The name itself ends before that `;`.
  const nameLimit =
    end > name.range[1] &&
    readGapElement(source, name.range[1]).element.kind === "separator"
      ? name.range[1]
      : end
  // Only an ordinary single-fragment heading shares flowchart's heading
  // rules. Erased click/empty forms and their context-exit gaps are Name text
  // (diagrams/agentflow.md, Names; docs/agentflow.md, Names and headings).
  if (name.parts.length === 1) {
    nameStart = findHeadingNameStart(source, name)
    // The data block of a heading without a title touches the name, whose
    // trailing whitespace mermaid.js trims, as the `[` of a title does; the
    // end of a heading with neither is trimmed the same way, since the flow
    // is the same flow with or without it. The directives that end the name
    // stand as directives after a unit do (docs/agentflow.md, Names and
    // headings).
    const trivia = findTriviaBetween(source, ...name.range)
    // Without the rules, a data block without a title touches only a name that
    // holds no directive and no comment.
    const hasSuffix =
      node.title !== null ||
      (node.data.length > 0 && (endsOnItsLine || trivia.length === 0))
    if (hasSuffix) {
      if (trivia.length === 0) {
        nameEnd = findNameTextEnd(source, nameStart, nameEnd)
      } else {
        nameEnd = findNameEndBeforeSuffix(source, nameStart, nameEnd)
        // A `;` that the line rule ignores is no text of the name, so that the
        // directives before it end the name, as they do once it stands apart.
        // One that is printed stands against them, and the title or the data
        // block against it. It can stand outside the range of the name, and so
        // can the last of the directives before it.
        const suffixStart = findSuffixStart(source, node, name)
        const beforeSuffix = readNameBeforeIgnoredSemicolons(
          source,
          nameStart,
          suffixStart,
        )
        for (let at = beforeSuffix.end; at < suffixStart; at++) {
          if (!printedIgnoredSemicolonsOf(source).has(at)) continue
          keptSemicolons.push({ start: at, end: at + 1 })
          rules.set(suffixStart, "none")
        }
        nameEnd =
          keptSemicolons.length > 0
            ? beforeSuffix.end
            : readNameBeforeIgnoredSemicolons(source, nameStart, nameEnd).end
        endingDirectives = endsOnItsLine
          ? findEndingDirectives(source, nameStart, nameEnd)
          : []
        nameEnd = findTextEndBefore(
          source,
          nameStart,
          nameEnd,
          endingDirectives,
        )
      }
    } else if (!trivia.some((item) => item.range[0] >= nameStart)) {
      nameEnd = findNameEndAtLineEnd(source, nameStart, nameEnd)
      // Elsewhere only the spaces and tabs go: U+2028 and U+2029 are characters
      // of the text there.
      // An ignored `;` goes with the spaces and tabs around it, unless it
      // stays. The spaces and tabs before an unclosed directive stay where no
      // such `;` is among them (docs/agentflow.md, Names and headings).
      const before = readNameBeforeIgnoredSemicolons(source, nameStart, nameEnd)
      const staysAsWritten =
        !source.text.slice(before.end, name.range[1]).includes(";") &&
        isBeforeUnclosedDirective(source, name.range[1])
      if (!staysAsWritten) nameEnd = before.end
      appendItems(keptSemicolons, before.kept)
      // Whitespace that stood before a dropped `;` ends the name now.
      if (!staysAsWritten && before.kept.length === 0)
        nameEnd = findNameEndAtLineEnd(source, nameStart, nameEnd)
      // A retained separator must stay apart from an entity-shaped name end:
      // removing the gap would form an entity (common.md, Entities;
      // docs/agentflow.md, Names and headings). The directives after the name
      // are removed before mermaid.js reads the text, so a separator behind
      // them touches the name as well. A separator is retained on a kept line,
      // and before a directive on its line.
      const semicolon = skipDirectivesAt(source, name.range[1])
      if (
        source.text[semicolon] === ";" &&
        (isOnKeptLine(source, name.range[0]) ||
          keepsSemicolon(source, name.range[1], semicolon)) &&
        endsEntityName(source, nameEnd)
      )
        nameEnd = name.range[1]
    } else if (endsHeading) {
      // A name that holds a directive or a comment keeps its text as written,
      // but a `;` that the printer drops is no text of the name, nor are the
      // spaces and tabs around it (see `readNameBeforeDroppedSemicolon`), and
      // neither are the directives at its end. An ignored `;` that stays is
      // no text of it either, and stands against it, as after any name. Here
      // one that the printed line reads (see `graphStatementLayout`) goes,
      // since directives beside it can leave an entity against it.
      const ignored = readNameAroundIgnoredSemicolons(
        source,
        name,
        nameStart,
        end,
        read,
      )
      trailingDirectives = ignored.trailingDirectives
      const ending = findEndingDirectives(source, nameStart, ignored.end)
      const textBeforeEnding = findTextEndBefore(
        source,
        nameStart,
        ignored.end,
        ending,
      )
      const keeps = ignored.kept.length > 0
      const before = keeps
        ? undefined
        : readNameBeforeDroppedSemicolon(source, name, nameStart)
      if (keeps) {
        // The directives at the end of the name stand as they do before a `;`
        // that is dropped, so that a second formatting finds them the same.
        endingDirectives = endsOnItsLine ? ending : []
        nameEnd = endsOnItsLine ? textBeforeEnding : ignored.end
        appendItems(keptSemicolons, ignored.kept)
      } else if (before !== undefined) {
        nameEnd = before.end
        endingDirectives = before.endingDirectives
        const first = endingDirectives.at(0)
        if (!endsOnItsLine && first !== undefined)
          rules.set(first.start, "none")
      } else if (endsOnItsLine) {
        const split = splitHeadingName(source, nameStart, nameLimit)
        nameEnd = split.end
        endingDirectives = split.endingDirectives
      }
    }
    if (isBlankName(source, name)) {
      // A name of whitespace alone keeps all its characters
      // (docs/agentflow.md, Names and headings).
      nameStart = endsHeading ? textEnd : name.range[0]
      nameEnd = findBlankNameEnd(source, name)
    }
    // The `[` of a title and the `@{` of a data block touch the name, as in a
    // flowchart. A directive or a comment between them keeps the whitespace
    // around it, and without the rules above so does one that ends the name
    // (docs/agentflow.md, Directives).
    const endsInTrivia =
      findTriviaBetween(source, name.range[0], nameEnd).at(-1)?.range[1] ===
      nameEnd
    if (hasSuffix && (endsOnItsLine || !endsInTrivia)) {
      touchUnlessTrivia(
        source,
        nameEnd,
        findSuffixStart(source, node, name),
        rules,
      )
    }
  } else if (name.parts.length > 1) {
    if (!endsOnItsLine) {
      // A click-context exit is outside the last Name fragment. Its exact
      // character stays before a title or data block, also a physical LF
      // (diagrams/agentflow.md, Names, strings, and click text).
      nameEnd = endsHeading ? nameLimit : findSuffixStart(source, node, name)
    } else if (endsHeading) {
      // The directives that end a name of several parts stand as they do
      // after a name of one part (docs/agentflow.md, Names and headings).
      // A `;` that the printed line reads is dropped; `end` of a name that
      // needs whitespace after its text is past it already.
      const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
      const split = splitHeadingName(
        source,
        nameStart,
        needsText || endsInClick
          ? nameLimit
          : trimReadSemicolons(source, nameStart, nameLimit, read),
      )
      nameEnd = split.end
      endingDirectives = split.endingDirectives
    } else {
      const suffixStart = findSuffixStart(source, node, name)
      nameEnd = suffixStart
      // mermaid.js trims the whitespace before the suffix, so the `[` or `@{`
      // touches what the name needs (see `findRequiredNameEnd`). It removes
      // the directives first, so that those of a name are looked past, and
      // the ones that end it stand as they do after a name of one part. A name
      // that holds a directive and has an ignored `;` before the suffix stays
      // as written. The character that leaves a click context stays as
      // written, also a physical LF (diagrams/agentflow.md, Names, strings,
      // and click text; docs/agentflow.md, Names and headings).
      if (
        findTriviaBetween(source, name.range[0], name.range[1]).length === 0
      ) {
        nameEnd = findRequiredNameEnd(source, name, suffixStart)
        touchUnlessTrivia(source, nameEnd, suffixStart, rules)
      } else if (!holdsIgnoredSemicolon(source, name.range[0], suffixStart)) {
        let written = suffixStart
        while (written > nameStart && isWhitespace(source.text[written - 1]))
          written--
        const ending = findEndingDirectives(source, nameStart, written)
        // A space printed before a directive can stand for one that is needed.
        nameEnd = findRequiredNameEnd(
          source,
          name,
          suffixStart,
          readNameGap(source, textEnd),
        )
        endingDirectives = ending.filter((atom) => atom.start >= nameEnd)
        touchUnlessTrivia(source, nameEnd, suffixStart, rules)
      }
    }
  }
  // The blanks that `end` and `global` take into a name are no text of it, so
  // they go also where the name holds a directive or several parts
  // (docs/agentflow.md, Names and headings). An ignored `;` that the name holds
  // after them stays against the keyword.
  if (endsHeading && endsOnItsLine && !isBlankName(source, name)) {
    const held = source.ignoredSemicolons.has(nameEnd - 1) ? nameEnd - 1 : null
    const limit = held ?? nameEnd
    const trimmed = trimSpacesAndTabsBefore(source, nameStart, limit)
    if (
      trimmed < limit &&
      endsNameWithSpaceTakingKeyword(source, name, nameStart, trimmed)
    ) {
      nameEnd = trimmed
      if (held !== null) keptSemicolons.push({ start: held, end: held + 1 })
    }
  }
  for (const semicolon of keptSemicolons) rules.set(semicolon.start, "none")
  const closers = new Set<number>()
  if (node.title !== null)
    addHeadingTitleRules(source, node.title, rules, closers)
  const nameAtom = { start: nameStart, end: nameEnd }
  // The directives that end the line of the heading without what is left out
  // after them take one space before them, as on the line that is printed.
  const ending = endingDirectives.at(0)
  if (
    ending !== undefined &&
    endsHeading &&
    keptSemicolons.length === 0 &&
    trailingDirectives.length === 0 &&
    findCommentAfter(source, name.range[1])?.crossesLineBreak !== false &&
    takesSpaceAtLineEnd(
      source,
      { range: [ending.start, ending.end] },
      { statement: node, opensBlock: true },
    )
  )
    rules.set(ending.start, "space")
  const headingAtoms = [
    nameAtom,
    ...endingDirectives,
    ...keptSemicolons,
    ...trailingDirectives,
  ]
  // If the name takes whitespace beyond the ignored `;`, the name atom omits
  // the `;` that the gap omits, and one that the printed line reads (see
  // `graphStatementLayout`; docs/agentflow.md, Names and headings).
  const ignored =
    endsHeading && nameEnd > textEnd
      ? findTokensBetween(source, textEnd, nameEnd).find(
          (token) => token.type === "IgnoredSemicolon",
        )
      : undefined
  if (ignored !== undefined) {
    const run = readNameGap(source, textEnd)
    // `run` is undefined where the gap is kept as written, with the `;` in it,
    // and null where the gap prints no item.
    const gapOmitsIt =
      run === null ||
      (run !== undefined &&
        !run.printedParts.some(
          ({ item }) => item.range[0] === ignored.range[0],
        ))
    // One that the printed line still ignores stays where whitespace of the
    // name follows it, so that the next formatting reads it in the name too.
    if (
      read.has(ignored.range[0]) ||
      (gapOmitsIt &&
        (isBlankName(source, name) ||
          nameEnd <= ignored.range[1] ||
          isReadOnSplitLine(source, ignored.range[0])))
    )
      replaceInAtoms(source, headingAtoms, [
        { range: ignored.range, replacement: "" },
      ])
  }
  const values: Node[] = [
    ...node.data,
    ...(node.title === null ? [] : [node.title]),
  ]
  const layout = layoutRange(
    source,
    node.range[0],
    end,
    values,
    headingAtoms,
    rules,
  )
  return {
    ...layout,
    outdented: closers,
    omittedRanges: findTokensBetween(source, node.range[0], end)
      .filter(
        (token) =>
          token.type === "IgnoredSemicolon" &&
          (read.has(token.range[0]) ||
            isReadOnSplitLine(source, token.range[0]) ||
            (isBeforeHeadingSuffix(source, token.range[0]) &&
              isDroppedSemicolon(source, token.range[0]))),
      )
      .map((token) => token.range),
    atoms: layout.atoms.filter(
      (atom) =>
        headingAtoms.includes(atom) ||
        atom.start < name.range[0] ||
        atom.start >= name.range[1],
    ),
  }
}

/**
 * `readNameBeforeIgnoredSemicolons` for a name that holds a directive or a
 * comment, with the directives of the name that the heading prints after the
 * `;` that stay.
 */
function readNameAroundIgnoredSemicolons(
  source: Source,
  name: AgentflowName,
  start: number,
  end: number,
  read: ReadonlySet<number>,
): {
  readonly end: number
  readonly kept: readonly Atom[]
  readonly trailingDirectives: readonly Atom[]
} {
  const closing = findDirectivesClosingLine(source, name, start)
  const position = closing.at(0)?.start
  if (position !== undefined) {
    const before = readNameBeforeIgnoredSemicolons(
      source,
      start,
      position,
      read,
    )
    if (before.kept.length > 0)
      return { ...before, trailingDirectives: closing }
  }
  // The `;` of `keepsSemicolonAgainstKeyword` lies after the range.
  const whole = readNameBeforeIgnoredSemicolons(
    source,
    start,
    Math.max(name.range[1], end),
    read,
  )
  return { ...whole, trailingDirectives: [] }
}

/**
 * The directives, touching one another, that end the range of `name` where
 * only spaces and tabs follow them up to the end of the line, and a space or
 * tab stands before them, or an ignored `;` after a name that holds no
 * directive or comment before it. The range takes them and that whitespace in
 * only because of the whitespace at the end of the line, so the name is read as
 * without them (docs/agentflow.md, Names and headings).
 */
function findDirectivesClosingLine(
  source: Source,
  name: AgentflowName,
  start: number,
): readonly Atom[] {
  const end = name.range[1]
  if (lineEndOf(source, end) !== end || !isSpaceOrTab(source.text[end - 1]))
    return []
  const directives = findEndingDirectives(
    source,
    start,
    trimSpacesAndTabsBefore(source, start, end),
  )
  let first = directives.length - 1
  while (first > 0 && directives[first - 1].end === directives[first].start)
    first--
  const closing = directives.slice(first)
  const position = closing.at(0)?.start
  if (position === undefined) return []
  return isSpaceOrTab(source.text[position - 1]) ||
    (source.ignoredSemicolons.has(position - 1) &&
      findTriviaBetween(source, start, position).length === 0)
    ? closing
    : []
}

/**
 * Whether a title or a data block follows the name that ends at `end`, with or
 * without directives that touch it in between.
 */
export function isBeforeNameSuffix(source: Source, end: number): boolean {
  const next = skipDirectivesAt(source, end)
  return source.text[next] === "[" || source.text.startsWith("@{", next)
}

/**
 * The end of the name from `start` to `end`, which a title or a data block
 * follows, without the whitespace before that, which is left out of the name
 * (docs/agentflow.md, Names and headings).
 */
export function findNameEndBeforeSuffix(
  source: Source,
  start: number,
  end: number,
): number {
  let position = end
  while (position > start && isWhitespace(source.text[position - 1])) position--
  return position
}

/**
 * The end of the name of a flow or a connector that runs from `start` to `end`,
 * without the whitespace at it where nothing is printed after the name on its
 * line: a U+2028 or a U+2029 there reads as a space does (docs/agentflow.md,
 * Names and headings). A name of whitespace only keeps its end.
 */
export function findNameEndAtLineEnd(
  source: Source,
  start: number,
  end: number,
): number {
  const textEnd = start + source.text.slice(start, end).trimEnd().length
  // The line after the name is read only where there is whitespace to leave
  // out, so that many names on a line do not each read the rest of it.
  if (textEnd === start || textEnd === end) return end
  return readNameGap(source, end) === null ? textEnd : end
}

/**
 * The end of a name before the `;` that the line rule ignores at the end of it,
 * and the spaces and tabs around them, and those of the `;` that stay. Only on
 * a kept line can removing one make the line rule ignore an earlier `;`
 * instead (see `keepsIgnoredSemicolon`). One in `read` is not kept.
 */
function readNameBeforeIgnoredSemicolons(
  source: Source,
  start: number,
  end: number,
  read: ReadonlySet<number> = new Set(),
): { readonly end: number; readonly kept: readonly Atom[] } {
  const kept: Atom[] = []
  let position = end
  while (position > start) {
    if (source.ignoredSemicolons.has(position - 1)) {
      if (
        !read.has(position - 1) &&
        isOnKeptLine(source, position - 1) &&
        keepsIgnoredSemicolon(source, position - 1)
      )
        kept.unshift({ start: position - 1, end: position })
    } else if (!isSpaceOrTab(source.text[position - 1])) break
    position--
  }
  return { end: position, kept }
}

/**
 * Whether the same line holds an earlier `;` that mermaid.js reads and the
 * printer would keep if the statements stayed together. Dropping the ignored
 * `;` at `offset` could then make the line rule ignore the earlier one instead
 * (docs/agentflow.md, Names and headings). A `;` in a directive does not count.
 */
export function keepsIgnoredSemicolon(source: Source, offset: number): boolean {
  for (let before = lineStartOf(source, offset); before < offset; before++) {
    if (
      source.text[before] === ";" &&
      skipRemoved(source, before) === before &&
      !isDroppedSemicolon(source, before)
    )
      return true
  }
  return false
}

/**
 * The heading keyword takes one whitespace character. The rest is read with
 * the name, which mermaid.js trims. Directives before the first character of
 * a single-part name stand in the gap, outside the name both for printing
 * and for recognizing its first word (docs/agentflow.md, Names and headings).
 */
export function findHeadingNameStart(
  source: Source,
  name: AgentflowName,
): number {
  let start = name.range[0]
  const end = name.range[1]
  if (name.parts.length !== 1) return start
  while (start < end) {
    const trivia = findTriviaBetween(source, start, start + 1).at(0)
    if (trivia !== undefined) start = Math.min(trivia.range[1], end)
    else if (
      isWhitespace(source.text[start]) ||
      source.ignoredSemicolons.has(start)
    )
      start++
    else break
  }
  return start
}

/** Where the title or the first data block of a heading starts. */
function findSuffixStart(
  source: Source,
  node: AgentflowFlowStatement | AgentflowConnectorStatement,
  name: AgentflowName,
): number {
  return node.title === null
    ? node.data[0].range[0]
    : expectToken(
        findStructuralToken(source, name.range[1]),
        "the heading title opener",
      ).range[0]
}

/**
 * Lets the suffix at `suffixStart` touch the name that ends at `nameEnd`, where
 * no directive or comment stands between them.
 */
function touchUnlessTrivia(
  source: Source,
  nameEnd: number,
  suffixStart: number,
  rules: Map<number, GapRule>,
): void {
  if (findTriviaBetween(source, nameEnd, suffixStart).length === 0)
    rules.set(suffixStart, "none")
}

/**
 * Whether an unclosed directive follows `offset`, past whitespace and other
 * directives, with no `;` before it.
 */
function isBeforeUnclosedDirective(source: Source, offset: number): boolean {
  let position = offset
  while (position < source.text.length) {
    const { element, end } = readGapElement(source, position)
    if (element.kind === "item") {
      if (isUnclosedDirective(element.item)) return true
      if (element.item.type !== "Directive") return false
    } else if (element.kind !== "whitespace") return false
    position = end
  }
  return false
}

/**
 * Whether the rules for the whitespace after a heading name apply: what ends
 * the name stands on the line of the text of the name, no directive up to there
 * is unclosed, and the whitespace that the name needs (see `readNameNeeds`)
 * stands after that text on that line. A line break before the text, or inside
 * a directive, is not looked at, nor is a `;` of the name (docs/agentflow.md,
 * Names and headings).
 */
function keepsNameEndOnItsLine(source: Source, name: AgentflowName): boolean {
  const textEnd = findNameTextEnd(source, ...name.range)
  const tailEnd = findNameTailEnd(source, textEnd)
  const isUnclosed = findTriviaBetween(source, name.range[0], tailEnd).some(
    (item) => item.type === "Directive" && !item.closed,
  )
  const rest = source.text.slice(tailEnd, name.range[1])
  if (isUnclosed || rest.includes("\n") || rest.includes("\r")) return false
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  const isSpaced = skipRemoved(source, textEnd) < tailEnd
  return isSpaced || (!needsText && !endsInClick)
}

/**
 * Splits the trailing directives from a name that ends a heading. A directive
 * followed by whitespace that `findHeadingNameEnd` kept is inside the name.
 */
function splitHeadingName(
  source: Source,
  nameStart: number,
  headingEnd: number,
): { readonly end: number; readonly endingDirectives: readonly Atom[] } {
  const endingDirectives = findEndingDirectives(source, nameStart, headingEnd)
  const end = findTextEndBefore(source, nameStart, headingEnd, endingDirectives)
  return { end, endingDirectives }
}

/**
 * Where a heading that ends with its name is printed to. Spaces and tabs
 * beside a directive at the end of the name are no text that stays with the
 * name: the directive stands as one after a unit does. They stay with a name
 * that ends like an entity before a `;` that is printed, which would join it
 * without them (docs/agentflow.md, Names and headings). A name that needs
 * whitespace after its text is ended by `findNeededNameEnd`. A name for which
 * `keepsNameEndOnItsLine` is false ends where it is written to. `isFlow` says
 * that the name is that of a `flow`, whose body the next line starts.
 */
export function findHeadingNameEnd(
  source: Source,
  name: AgentflowName,
  isFlow: boolean,
): number {
  const end = findTrimmedNameEnd(source, name, isFlow)
  if (!isBlankName(source, name)) return end
  // A name of whitespace alone is printed with all its characters. Where
  // something is printed after it, the statement ends where the name does,
  // since a space before that would add to the name. Where nothing is, the
  // gap still starts at the trimmed end, so that a `;` after a U+2028 or
  // U+2029 of the name is dropped with it (see `isAfterKeptLineSeparator`);
  // the line then ends with the name all the same (see `endsWithBlankName`).
  return readNameGap(source, end) === null
    ? end
    : findBlankNameEnd(source, name)
}

/**
 * Where a name of whitespace alone ends: with all of it, save the spaces and
 * tabs before a `;` that is dropped before a comment, which go with it, so
 * that the comment stands after the name as it does without the `;`.
 */
function findBlankNameEnd(source: Source, name: AgentflowName): number {
  const [start, end] = name.range
  const textEnd = trimSpacesAndTabsBefore(source, start, end)
  return textEnd > start &&
    isDroppedBeforeComment(source, skipDirectivesAt(source, end))
    ? textEnd
    : end
}

/** Whether a name has no text but whitespace. */
function isBlankName(source: Source, name: AgentflowName): boolean {
  return findNameTextEnd(source, ...name.range) <= name.range[0]
}

/**
 * Whether the printed line of a statement ends with the spaces or tabs of a
 * name of whitespace alone, which stay as written: the name is printed whole,
 * also where the statement's printed text is taken to end before them (see
 * `findHeadingNameEnd`; docs/agentflow.md, Names and headings).
 */
export function endsWithBlankName(
  source: Source,
  statement: AgentflowStatement,
): boolean {
  return (
    (statement.type === "AgentflowConnectorStatement" ||
      statement.type === "AgentflowFlowStatement") &&
    statement.name !== null &&
    statement.title === null &&
    statement.data.length === 0 &&
    isBlankName(source, statement.name) &&
    endsWithSpaceOrTab(source.text.slice(...statement.name.range))
  )
}

/**
 * Whether the name that ends a statement has no text of its own, so that the
 * space after it is its text, or ends a click id, and stays before a `;` that
 * the line rule ignores (docs/agentflow.md, Names and headings).
 */
export function needsSpaceAfterName(
  source: Source,
  statement: AgentflowStatement,
): boolean {
  if (
    (statement.type !== "AgentflowConnectorStatement" &&
      statement.type !== "AgentflowFlowStatement") ||
    statement.name === null ||
    statement.title !== null ||
    statement.data.length > 0
  )
    return false
  const textEnd = findNameTextEnd(source, ...statement.name.range)
  const needs = readNameNeeds(source, statement.name, textEnd)
  return needs.needsText || needs.endsInClick
}

/**
 * Whether the spaces and tabs after the text of `name` are no part of it where
 * it ends its line: not where it needs whitespace there or ends with a keyword
 * that takes them, which is read without the directives, and not where a name
 * that holds a directive ends, at `end`, with an ignored `;` that those spaces
 * follow (docs/agentflow.md, Names and headings).
 */
function takesNoSpaceAtLineEnd(
  source: Source,
  name: AgentflowName,
  end: number,
): boolean {
  const textEnd = findNameTextEnd(source, ...name.range)
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  const last = trimSpacesAndTabsBefore(source, textEnd, end) - 1
  return (
    !needsText &&
    !endsInClick &&
    !endsWithSpaceTakingKeyword(textRead(source, name.range[0], textEnd)) &&
    !(
      source.ignoredSemicolons.has(last) &&
      findTriviaBetween(source, ...name.range).length > 0
    )
  )
}

/** `findHeadingNameEnd` before the rule for a name of whitespace alone. */
function findTrimmedNameEnd(
  source: Source,
  name: AgentflowName,
  isFlow: boolean,
): number {
  const printedEnd = findNamePrintedEnd(source, name)
  if (!keepsNameEndOnItsLine(source, name)) return printedEnd
  const neededEnd = findNeededNameEnd(source, name, printedEnd, isFlow)
  if (neededEnd !== undefined) return neededEnd
  const end = trimReadSemicolons(source, name.range[0], printedEnd)
  const next = skipBlanks(source, end, source.text.length)
  if (keepsSemicolonAgainstKeyword(source, name, next)) return next + 1
  const textEnd = trimSpacesAndTabsBefore(source, name.range[0], end)
  // An ignored `;` that stays is printed against the name, and the whitespace
  // after it stands before the comment that follows, not in the name.
  if (
    findTriviaBetween(source, next, next + 1).at(0)?.type === "Comment" &&
    source.ignoredSemicolons.has(textEnd - 1) &&
    isOnKeptLine(source, textEnd - 1) &&
    keepsIgnoredSemicolon(source, textEnd - 1)
  )
    return textEnd
  const semicolon = skipDirectivesAt(source, next)
  // The line is read only at a `;`, so that many names on a line do not each
  // read the rest of it.
  const following =
    source.text[next] === ";"
      ? readNameGap(source, end)?.printedParts.at(0)?.item
      : undefined
  // Nothing is printed after the name on its line: the source line ends, or a
  // `;` that is dropped leaves nothing of it there.
  const endsLine =
    isAtLineEnd(source, next) ||
    (source.text[next] === ";" && following === undefined)
  // The spaces and tabs after the text are left out beside a directive, also
  // where a dropped `;` stands before it, and at the end of the line
  // (docs/agentflow.md, Names and headings).
  const isLeftOut =
    findTriviaBetween(source, next, next + 1).at(0)?.type === "Directive" ||
    following?.type === "Directive" ||
    findTriviaBetween(source, name.range[0], textEnd).at(-1)?.range[1] ===
      textEnd ||
    (endsLine && takesNoSpaceAtLineEnd(source, name, end))
  if (
    !isLeftOut ||
    (keepsSeparatorAt(source, semicolon) && endsEntityName(source, textEnd))
  )
    return end
  return textEnd
}

/**
 * Whether the `;` at `offset`, after the range of a name that holds a directive
 * or a comment and ends with `end` or `global`, is an ignored one that stays
 * before a comment. The name takes it and the whitespace after it into its
 * range only where whitespace follows the `;`; without it, the `;` stands
 * against the name all the same, so that a second formatting, which finds that
 * whitespace, changes nothing (docs/agentflow.md, Names and headings).
 */
function keepsSemicolonAgainstKeyword(
  source: Source,
  name: AgentflowName,
  offset: number,
): boolean {
  return (
    source.ignoredSemicolons.has(offset) &&
    findTriviaBetween(source, ...name.range).length > 0 &&
    findTriviaBetween(source, offset + 1, offset + 2).at(0)?.type ===
      "Comment" &&
    isOnKeptLine(source, offset) &&
    keepsIgnoredSemicolon(source, offset) &&
    endsNameWithSpaceTakingKeyword(
      source,
      name,
      name.range[0],
      findNameTextEnd(source, name.range[0], name.range[1]),
    )
  )
}

/**
 * Where a heading name that needs whitespace after its text (see
 * `readNameNeeds`) ends, where directives or a `;` follow that text. Undefined
 * for any other name, which its other rules end.
 * Of the whitespace after the text, the spaces and tabs that are not needed go,
 * and what the printer drops with them is not counted (docs/agentflow.md, Names
 * and headings). `printedEnd` is the end of the name as written (see
 * `findNamePrintedEnd`).
 */
function findNeededNameEnd(
  source: Source,
  name: AgentflowName,
  printedEnd: number,
  isFlow: boolean,
): number | undefined {
  const textEnd = findNameTextEnd(source, ...name.range)
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  if (!needsText && !endsInClick) return undefined
  const tailEnd = findNameTailEnd(source, textEnd)
  // Whitespace that nothing on the line follows is needed only as far as
  // mermaid.js reads it. A name of whitespace alone is printed with all of it.
  if (
    source.text[tailEnd] !== ";" &&
    !holdsRemoved(source, textEnd, tailEnd) &&
    (!isAtLineEnd(source, tailEnd) || isBlankName(source, name))
  )
    return undefined
  // As after the last `;` of a line (`findNeededEndAfterSemicolon`): the line
  // break ends the click context, and the indentation of an emptied line is
  // then the text that the name needs.
  if (
    endsInClick &&
    source.text[skipDirectivesAt(source, textEnd)] === ";" &&
    readLineAfterName(source, tailEnd, isFlow) === "indented"
  )
    return undefined
  const run = readNameGap(source, textEnd)
  if (run === undefined) return printedEnd
  const parts = run?.printedParts ?? []
  const following = parts.find(({ item }) => item.type !== "Directive")
  // A click id that the `;` touches has no whitespace before the `;` to keep,
  // and needs the one after it where the next line is read with the id.
  if (
    !(
      endsInClick &&
      source.text[textEnd] === ";" &&
      isReadWithId(readLineAfterName(source, tailEnd, isFlow))
    ) &&
    parts.some(({ item }) => source.text[item.range[0]] === ";") &&
    endsEntityName(source, textEnd)
  )
    return undefined

  /**
   * The offset after the last character before `end` that is no space and no
   * tab, and no earlier than the text: the whitespace up to it, such as a
   * no-break space, stays as it is written.
   */
  function findWrittenEnd(end: number): number {
    let previous = previousRead(source, end)
    while (previous >= textEnd && isSpaceOrTab(source.text[previous]))
      previous = previousRead(source, previous)
    return previous + 1
  }

  // The comment takes the spaces and tabs before it unless a printed `;`
  // stands between them, even one that the line rule ignores.
  if (following?.item.type === "Comment") {
    const writtenEnd = findWrittenEnd(tailEnd)
    if (writtenEnd > textEnd) return writtenEnd
    return parts[0].item.type === "Directive" && run?.spaceBefore
      ? textEnd
      : printedEnd
  }
  // At the end of the line or before a kept separator only spaces and tabs
  // go. Before a dropped separator the gap starts at the first directive
  // (docs/agentflow.md, Names and headings).
  const writtenEnd = findWrittenEnd(
    tailEnd === lineEndOf(source, textEnd) || keepsSeparatorAt(source, tailEnd)
      ? tailEnd
      : (parts.at(0)?.item.range[0] ?? textEnd),
  )
  return Math.max(writtenEnd, findRequiredNameEnd(source, name, tailEnd, run))
}

/**
 * Whether a statement is a closed description block with no text: mermaid.js
 * removes it before it reads the lines, with the directives and the line
 * breaks that it holds, so the line that holds it is empty where it starts at
 * the first column, and a line of whitespace where it is indented
 * (docs/agentflow.md, Click statements).
 */
export function isEmptyDescriptionBlock(node: Node): boolean {
  return (
    node.type === "AgentflowAccDescrBlockStatement" &&
    node.closed &&
    node.value === null
  )
}

/** The range of an empty description block that starts at `offset`. */
function findEmptyDescriptionBlockStartingAt(
  source: Source,
  offset: number,
): Range | undefined {
  const statement = findStatementBefore(source.root.body, offset + 1)
  return statement?.range[0] === offset && isEmptyDescriptionBlock(statement)
    ? statement.range
    : undefined
}

/**
 * How the line after the text of a name is read, where only whitespace and `;`
 * that the line rule ignores stand between that text and the line break at
 * `offset` (docs/agentflow.md, Names and headings). A `;` of a later line that is
 * an empty statement of a `flow` or a `global` is printed where a `;` member
 * draws (see `isEmptyStatementInBlock`), so it is a statement there. "text": a
 * click id is read together with that line. "comment":
 * mermaid.js reads it apart, but a line that is laid out needs the whitespace
 * before it for the comment to be printed alike a second time. The two others
 * are read apart. "indented": the printed line is of directives or of empty
 * description blocks, which mermaid.js empties down to its indentation.
 * "empty": the printed line is empty, or the text ends. An empty line is
 * printed between statements; none is at the start of the body of a `flow`
 * (`isFlow`) or before an `end`.
 */
function readLineAfterName(
  source: Source,
  offset: number,
  isFlow: boolean,
): "text" | "comment" | "indented" | "empty" {
  if (!isLineBreak(source.text[offset])) return "text"
  let isAfterEmptyLine = false
  let position = lineEndOf(source, offset) + 1
  while (position < source.text.length) {
    let end = position
    let holdsRemovedUnit = false
    let holdsBlock = false
    let holdsSemicolon = false
    for (;;) {
      const directive = findClosedDirectiveRangeStartingAt(source, end)
      const block = findEmptyDescriptionBlockStartingAt(source, end)
      const removed = directive ?? block
      if (removed !== undefined) {
        holdsRemovedUnit = true
        holdsBlock ||= block !== undefined
        end = removed[1]
      } else if (isSpaceOrTab(source.text[end]) || source.text[end] === "\r") {
        end++
      } else if (
        source.text[end] === ";" &&
        !isEmptyStatementInBlock(source, [end, end + 1])
      ) {
        holdsSemicolon = true
        end++
      } else break
    }
    const printedAfterEmptyLine = isAfterEmptyLine && !isFlow
    if (end < source.text.length && source.text[end] !== "\n") {
      const isEnd =
        source.text.startsWith("end", end) &&
        !isWordCharacter(source.text[end + "end".length])
      // What follows an empty description block is printed on a line after
      // the block, unless the line is kept.
      if (
        (holdsBlock && !isOnKeptLine(source, position)) ||
        (isEnd && holdsRemovedUnit)
      )
        return printedAfterEmptyLine ? "empty" : "indented"
      // A `;` keeps the empty line before it from standing at the `end`.
      if (printedAfterEmptyLine && (holdsSemicolon || !isEnd)) return "empty"
      return !holdsRemovedUnit && source.text.startsWith("%%", end)
        ? "comment"
        : "text"
    }
    // A line of directives or of empty description blocks stays wherever it
    // stands, and one of `;` alone is dropped between statements, after which
    // the empty line before it stays.
    if (holdsRemovedUnit) return printedAfterEmptyLine ? "empty" : "indented"
    if (!holdsSemicolon) isAfterEmptyLine = true
    else if (printedAfterEmptyLine) return "empty"
    position = lineEndOf(source, end) + 1
  }
  return "empty"
}

/** Whether a click id is read with the line that `readLineAfterName` tells of. */
function isReadWithId(line: ReturnType<typeof readLineAfterName>): boolean {
  return line === "text" || line === "comment"
}

/**
 * Where the name that ends `statement` needs the whitespace after the last `;`
 * of its line up to, on a line printed as written, or undefined where the
 * statement ends with no name that needs any (see `trimAfterSemicolon` in
 * blocks.ts; docs/agentflow.md, Names and headings).
 */
export function findNeededEndAfterSemicolon(
  source: Source,
  statement: AgentflowStatement,
): number | undefined {
  if (
    (statement.type !== "AgentflowConnectorStatement" &&
      statement.type !== "AgentflowFlowStatement") ||
    statement.name === null ||
    statement.title !== null ||
    statement.data.length > 0
  )
    return undefined
  const { name } = statement
  const textEnd = findNameTextEnd(source, ...name.range)
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  if (!needsText && !endsInClick) return undefined
  const tailEnd = findNameTailEnd(source, textEnd)
  const isFlow = statement.type === "AgentflowFlowStatement"
  const line = readLineAfterName(source, tailEnd, isFlow)
  // Where the `;` touches a name that ends in a click context, the line break
  // ends that context, and the indentation of an emptied line is then the text
  // that the name needs. A name that has its text needs whitespace only to end
  // a click id.
  if (
    (endsInClick &&
      source.text[skipDirectivesAt(source, textEnd)] === ";" &&
      line === "indented") ||
    (!needsText && line !== "text")
  )
    return undefined
  return findRequiredNameEnd(source, name, tailEnd)
}

/**
 * What mermaid.js needs after the text of a name that ends at `textEnd`: a
 * text fragment where none stands before, since a name needs one, and the
 * whitespace character that leaves a click context that is pending there
 * (diagrams/agentflow.md, Names, strings, and click text).
 */
function readNameNeeds(
  source: Source,
  name: AgentflowName,
  textEnd: number,
): { readonly needsText: boolean; readonly endsInClick: boolean } {
  const parts = name.parts.filter((part) => part.range[0] < textEnd)
  return {
    needsText: !parts.some((part) => part.type === "AgentflowLabel"),
    endsInClick: endsWithClickFragment(source, parts),
  }
}

/**
 * The whitespace, directives and ignored `;` after the name text end where
 * mermaid.js reads a comment, a line break or another unit.
 */
function findNameTailEnd(source: Source, textEnd: number): number {
  let position = textEnd
  while (position < source.text.length) {
    const { element, end } = readGapElement(source, position)
    if (
      element.kind !== "whitespace" &&
      (element.kind !== "item" || element.item.type === "Comment")
    )
      break
    position = end
  }
  return position
}

/** Whether a `;` that separates statements and is printed stands at `offset`. */
function keepsSeparatorAt(source: Source, offset: number): boolean {
  return source.text[offset] === ";" && !dropsSeparatorAt(source, offset)
}

/**
 * The shortest end of the name, in the text before `end`, with which the
 * printed line is still read: after its last character that is no whitespace,
 * then as many of the whitespace characters after it as `readNameNeeds` asks
 * for. A space printed by the gap can stand for a space or tab. A text
 * fragment comes after the character that leaves a click context. Without
 * a text fragment, the end of the input ends the click id by itself.
 */
function findRequiredNameEnd(
  source: Source,
  name: AgentflowName,
  end: number,
  run?: Pick<ItemRun, "printedParts" | "spaceBefore"> | null,
): number {
  const textEnd = findNameTextEnd(source, name.range[0], end)
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  let needed = Number(needsText)
  if (
    endsInClick &&
    (needsText ||
      !endsTheInput(source, textEnd) ||
      keepsSeparatorAt(source, findNameTailEnd(source, textEnd)))
  )
    needed++
  let position = textEnd
  while (needed > 0) {
    const next = skipRemoved(source, position)
    if (next >= end) break
    // Taking a character can take a directive with it. The remaining gap
    // then prints its own first space, if any (docs/agentflow.md, Names
    // and headings). The space before a comment belongs to the comment.
    const gap = run && position > textEnd ? readNameGap(source, position) : run
    const spaces = gap?.printedParts.filter(
      ({ item, spaceBefore }, index) =>
        item.range[0] > next &&
        item.range[0] <= end &&
        item.type !== "Comment" &&
        (index === 0 ? gap.spaceBefore : spaceBefore),
    )
    if (
      spaces !== undefined &&
      spaces.length >= needed &&
      isSpaceOrTab(source.text[next])
    )
      break
    position = next + 1
    needed--
  }
  return position
}

/** The names of the flows and connectors of a diagram, by where each ends. */
const findNamesByEnd = readOnce((diagram) => {
  const names = new Map<number, AgentflowName>()
  traverseNodes(diagram, {
    enterNode(node) {
      if (node.type === "AgentflowName") names.set(node.range[1], node)
    },
    leaveNode() {
      // Only the way down is read.
    },
  })
  return names
})

/**
 * Whether the `;` at `offset` stays because the name that it follows would be
 * left without a text: the name has no text but whitespace, and too little of
 * that whitespace would stay without the `;`. A name needs one whitespace
 * character as its text, and one more before it to leave a click context that
 * is pending there (see `readNameNeeds`). Without the `;`, a comment takes the
 * spaces and tabs before it, and the printer removes those at the end of a line
 * and at the start of one. What stays are the characters up to the last one
 * that is neither a space nor a tab, and, where no comment ends the line, those
 * that a directive follows (docs/agentflow.md, Names and headings).
 */
export function keepsNameTerminator(source: Source, offset: number): boolean {
  if (
    source.root.body.type !== "AgentflowDiagram" ||
    source.text[offset] !== ";" ||
    source.ignoredSemicolons.has(offset)
  )
    return false
  const names = findNamesByEnd(source.root.body)
  let end = offset
  let name = names.get(end)
  while (name === undefined) {
    const directive = findDirectiveEndingAt(source, end)
    if (directive === undefined) return false
    end = directive.range[0]
    name = names.get(end)
  }
  const textEnd = findNameTextEnd(source, name.range[0], name.range[1])
  const { needsText, endsInClick } = readNameNeeds(source, name, textEnd)
  if (!needsText) return false
  // The whitespace characters that the name holds, and of them the ones that
  // stay without the `;`: those up to the last one that is neither a space nor
  // a tab, or that a directive follows on a line that no comment ends.
  const takesSpaces = isCommentNext(source, offset + 1)
  let held = 0
  let staying = 0
  let holdsLineBreak = false
  for (let position = textEnd; position < offset; position++) {
    const directive = findTriviaBetween(source, position, position + 1).at(0)
    if (!takesSpaces && directive?.type === "Directive") staying = held
    position = skipRemoved(source, position)
    if (position >= offset) break
    const character = source.text[position]
    // Without the `;`, the whitespace around this line break goes.
    if (character === "\n" || character === "\r") holdsLineBreak = true
    held++
    if (!isSpaceOrTab(character)) staying = held
  }
  if (staying >= (endsInClick ? 2 : 1)) return false
  return holdsLineBreak || takesSpaces
}

/**
 * Whether a comment is the next thing on the line after `offset`, past
 * whitespace, directives, and the `;` that are printed as no statement of their
 * own. The whitespace holds U+2028, U+2029, and no-break spaces, which the gap
 * before a comment leaves out, as it does spaces and tabs.
 */
function isCommentNext(source: Source, offset: number): boolean {
  let position = offset
  for (;;) {
    const item = findTriviaBetween(source, position, position + 1).at(0)
    if (item?.type === "Comment") return true
    const character = source.text[position] ?? "\n"
    if (item !== undefined) position = item.range[1]
    else if (character === "\n" || character === "\r") return false
    else if (
      isWhitespace(character) ||
      (character === ";" &&
        !isEmptyStatementInBlock(source, [position, position + 1]))
    )
      position++
    else return false
  }
}

/**
 * The offset after the last character of the name from `nameStart`, before
 * `end`, that mermaid.js reads and that is no whitespace.
 */
function findNameTextEnd(
  source: Source,
  nameStart: number,
  end: number,
): number {
  let previous = previousRead(source, end)
  while (previous >= nameStart && isWhitespace(source.text[previous]))
    previous = previousRead(source, previous)
  return previous + 1
}

/**
 * Whether the block of an agentflow diagram drops a `;` that separates
 * statements before a comment (see `readGap`). The layouts that plan around
 * the printed gap ask `readPrintedRunAfter` with the same value.
 */
export const agentflowDropsSeparatorsBeforeComments = true

/**
 * Whether a click statement holds an erased `click`: mermaid.js rejects the
 * text if the line right after it holds a statement, the `end` of a container,
 * or whitespace only, unless one whitespace character, or one whitespace
 * character and a `;`, ends the statement on its line. It removes a directive
 * and a closed empty description block before it reads the lines, so a line of
 * only a directive or of only such a block that stands indented right after it
 * would be a line of whitespace only (docs/agentflow.md, Click statements).
 */
export function holdsErasedClick(statement: AgentflowStatement): boolean {
  switch (statement.type) {
    case "AgentflowClickUrlStatement":
      return [...statement.textBeforeUrl, ...statement.textBeforeTooltip].some(
        (text) => text.kind === "click",
      )
    case "AgentflowClickCallbackStatement":
      return statement.textBeforeTooltip.some((text) => text.kind === "click")
    default:
      return false
  }
}

/**
 * Whether the printer drops a statement of the list that the diagram holds: a
 * `;` of its own, which adds no meaning, unless a style terminator on a later
 * line still ends the style before a removed comment (docs/agentflow.md,
 * Semicolons). Whether this holds in a `flow` or a `global` too is
 * `BlockRules.dropsInBlocks`.
 */
export function isDroppedAtTopLevel(source: Source, statement: Node): boolean {
  return (
    statement.type === "AgentflowEmptyStatement" &&
    !keepsStyleTerminator(source, statement.range[0])
  )
}

/**
 * Where the text of a name that holds a directive or a comment ends, and the
 * directives at its end that stand after it, where the printer drops a `;`
 * after the name; undefined where it drops none. The `;` is no text of the
 * name, nor are the spaces and tabs around it: a `;` that the line rule
 * ignores at the end of the name where whitespace follows it, and a `;` that
 * separates statements right after the name (see `dropsSeparatorAt`), which
 * ends the name, so that mermaid.js reads the spaces and tabs before it with
 * the name, and trims them. The name is then printed as the text without the
 * `;` is: the spaces and tabs stand in the gap, which prints them as its rule
 * gives, one space before a comment, and where the printed line ends after the
 * name (see `readPrintedRunAfter`), the directives at the end of the name
 * stand after it, and the whitespace before them goes, as it does at the end
 * of any name. Not for a `;` that separates statements after a name whose last
 * word, before the directives at its end, is the keyword `end` or `global`:
 * that keyword takes the whitespace after it with or without the `;`, so that
 * whitespace is the name's own, which the heading layout leaves out
 * (docs/agentflow.md, Names and headings).
 */
function readNameBeforeDroppedSemicolon(
  source: Source,
  name: AgentflowName,
  nameStart: number,
):
  | { readonly end: number; readonly endingDirectives: readonly Atom[] }
  | undefined {
  const written = trimSpacesAndTabsBefore(source, nameStart, name.range[1])
  const ignoredAtEnd =
    written > nameStart &&
    source.ignoredSemicolons.has(written - 1) &&
    isDroppedSemicolon(source, written - 1)
  if (!ignoredAtEnd && !dropsSeparatorAt(source, name.range[1]))
    return undefined
  const end = ignoredAtEnd
    ? trimSpacesAndTabsBefore(source, nameStart, written - 1)
    : written
  const endingDirectives = findEndingDirectives(source, nameStart, end)
  const textEnd = findTextEndBefore(source, nameStart, end, endingDirectives)
  if (!ignoredAtEnd) {
    if (endsNameWithSpaceTakingKeyword(source, name, name.range[0], textEnd))
      return undefined
    const run = readPrintedRunAfter(
      source,
      name.range[1],
      agentflowStatements(source),
    )
    if (run !== null) return { end, endingDirectives: [] }
  }
  return { end: textEnd, endingDirectives }
}

/** `end` moved back over the spaces and tabs before it, down to `start`. */
function trimSpacesAndTabsBefore(
  source: Source,
  start: number,
  end: number,
): number {
  let position = end
  while (position > start && isSpaceOrTab(source.text[position - 1])) position--
  return position
}

/**
 * Whether the printer drops the `;` at `offset`, which separates statements:
 * its line is not kept (see `isOnKeptLine`), the name before it does not need
 * it (see `keepsNameTerminator`), and no item but a comment follows the `;` on
 * its line (see `keepsSemicolon`).
 */
function dropsSeparatorAt(source: Source, offset: number): boolean {
  return (
    source.text[offset] === ";" &&
    !isOnKeptLine(source, offset) &&
    !keepsNameTerminator(source, offset) &&
    !keepsSemicolon(source, offset, offset)
  )
}

/**
 * Whether mermaid.js reads nothing at the `;` at `offset` in the printed text,
 * where only spaces, tabs, `;`, and directives stand between it and a comment
 * on its line, so that the decision of the space before the comment reads past
 * it.
 *
 * One that the line rule ignores is removed before mermaid.js reads the line,
 * also where the printer keeps it. One that separates statements is read unless
 * the printer drops it: the gap drops it before a comment unless a directive
 * follows it, its line is kept, or a `;` that the line rule ignores and that
 * stays follows the comment (see `toRun`), and one that is an empty statement
 * of a `flow` or a `global` is printed as a statement where a `;` member draws.
 * `dropsSeparatorAt` reads the gap for that answer, which this decision cannot
 * ask of the gap that it is a part of.
 */
export function isUnreadBeforeComment(
  source: Source,
  offset: number,
  directiveFollows: boolean,
): boolean {
  if (source.ignoredSemicolons.has(offset)) return true
  if (
    directiveFollows ||
    isOnKeptLine(source, offset) ||
    isEmptyStatementInBlock(source, [offset, offset + 1])
  ) {
    return false
  }
  const lineEnd = lineEndOf(source, offset)
  return ![...source.ignoredSemicolons].some(
    (ignored) =>
      offset < ignored &&
      ignored < lineEnd &&
      !isDroppedSemicolon(source, ignored),
  )
}

/**
 * Whether the line that holds `offset` is kept: printed as written, or with
 * its statements together (see `findAgentflowCompleteKeptLines`).
 */
export function isOnKeptLine(source: Source, offset: number): boolean {
  const kept = findAgentflowCompleteKeptLines(source)
  const line = lineStartOf(source, offset)
  return kept.verbatim.has(line) || kept.joined.has(line)
}

/**
 * Whether the printed line reads the `;` at `offset`, which the line rule
 * ignores as written: its line is split into its statements, and the rule
 * does not ignore it on the line that starts with its statement. Such a `;`
 * is dropped, and nothing about a heading is decided from it (docs/agentflow.md,
 * Names and headings).
 */
export function isReadOnSplitLine(source: Source, offset: number): boolean {
  if (!source.ignoredSemicolons.has(offset) || isOnKeptLine(source, offset))
    return false
  const { starts } = statementStretchesOf(source, agentflowStatements(source))
  const after = findFirstIndex(starts, (start) => start > offset)
  const from = Math.max(lineStartOf(source, offset), starts[after - 1] ?? 0)
  return !isIgnoredByLineRule(source, offset, from)
}

/** Where the text before `offset` ends, without spaces and tabs. */
function endOfTextBefore(source: Source, offset: number): number {
  let end = offset
  while (isSpaceOrTab(source.text[end - 1])) end--
  return end
}

/**
 * The `;` from `start` to `end` that the line rule ignores as written and reads
 * where the printed line runs from `from` to `lineEnd`, as where a statement
 * moves to a line of its own or a line is split after a description block, and
 * that then change what the text before them is: one that ends an entity, also
 * across spaces and tabs, which are not printed (common.md, Entities), or that a
 * name ending in a click reads as its own text (diagrams/agentflow.md, Names,
 * strings, and click text). A `;` of a comment, or one right after a comment, is
 * not among them, since the comment holds it. Only the line of `from` is printed
 * otherwise than as written, so none of a later line is among them.
 */
export function findSemicolonsReadFrom(
  source: Source,
  from: number,
  start: number,
  end: number,
  lineEnd: number = lineEndOf(source, from),
): number[] {
  const last = Math.min(end, lineEnd)
  return [...source.ignoredSemicolons].filter(
    (offset) =>
      start <= offset &&
      offset < last &&
      (endsEntityName(source, endOfTextBefore(source, offset)) ||
        joinsClickName(source, offset)) &&
      !isHeldByComment(source, offset) &&
      !isIgnoredByLineRule(source, offset, from, lineEnd),
  )
}

/**
 * Whether the `;` at `offset` touches the text of a name that ends in a click,
 * which then reads it as part of itself. Only whitespace after the `;` makes
 * the name's range hold it, so the name is found by what stands before it.
 */
function joinsClickName(source: Source, offset: number): boolean {
  let end = offset
  for (;;) {
    const directive = findDirectiveEndingAt(source, end)
    if (directive === undefined) break
    end = directive.range[0]
  }
  const name = nodesAt(source, end - 1).find(
    (node) => node.type === "AgentflowName",
  )
  if (name === undefined) return false
  const textEnd = findNameTextEnd(source, ...name.range)
  return (
    skipDirectivesAt(source, textEnd) === offset &&
    readNameNeeds(source, name, textEnd).endsInClick
  )
}

/**
 * The `;` from `from` to `to` that separate statements and that the line rule
 * ignores on a line that starts at `lineStart` and ends at `lineEnd`. A `;` of
 * a statement or of a comment separates none.
 */
export function findSemicolonsIgnoredUpTo(
  source: Source,
  lineStart: number,
  from: number,
  to: number,
  lineEnd: number,
): number[] {
  const found: number[] = []
  for (let offset = from; offset < to; offset++) {
    if (
      source.text[offset] !== ";" ||
      source.ignoredSemicolons.has(offset) ||
      findTriviaAt(source, offset) !== undefined
    )
      continue
    const holder = nodesAt(source, offset).at(0)?.type
    if (
      (holder === undefined ||
        holder === "AgentflowDiagram" ||
        holder === "AgentflowFlowStatement" ||
        holder === "AgentflowGlobalStatement") &&
      isIgnoredByLineRule(source, offset, lineStart, lineEnd)
    )
      found.push(offset)
  }
  return found
}

/**
 * `end` moved back over the `;` that the printed line reads at the end of the
 * text from `start` (those of `read`, and those that `isReadOnSplitLine`
 * finds), and the spaces and tabs around them; `end` where no such `;` ends the
 * text.
 */
function trimReadSemicolons(
  source: Source,
  start: number,
  end: number,
  read: ReadonlySet<number> = new Set(),
): number {
  let position = end
  for (;;) {
    const before = trimSpacesAndTabsBefore(source, start, position)
    if (
      before === start ||
      (!read.has(before - 1) && !isReadOnSplitLine(source, before - 1))
    )
      break
    position = before - 1
  }
  return position === end
    ? end
    : trimSpacesAndTabsBefore(source, start, position)
}

/** The lists of statements that the node holds, the diagram included. */
export function statementListsOf(
  node: MermaidAst,
): ReturnType<StatementListsOf> {
  if (node.type === "AgentflowDiagram") {
    return [{ head: node.range[0], statements: node.body }]
  }
  const classified = classifyAgentflowStatement(node)
  return classified?.kind === "container"
    ? [{ head: node.range[0], statements: classified.statement.body }]
    : []
}

/** The statements of an agentflow diagram (see `DiagramStatements`). */
export function agentflowStatements(source: Source): DiagramStatements {
  return {
    listsOf: statementListsOf,
    isDroppedAtTopLevel: (statement) => isDroppedAtTopLevel(source, statement),
    dropsInBlocks: !drawsSemicolonMembers(source),
    dropsSeparatorsBeforeComments: agentflowDropsSeparatorsBeforeComments,
  }
}

/** The whole gap after the name text, including its ending directives. */
function readNameGap(
  source: Source,
  offset: number,
): Pick<ItemRun, "printedParts" | "spaceBefore"> | null | undefined {
  if (!isOnKeptLine(source, offset))
    return readPrintedRunAfter(source, offset, agentflowStatements(source))
  const lineEnd = lineEndOf(source, offset)
  const next = findLineStartBetween(
    source,
    agentflowStatements(source),
    offset,
    lineEnd,
  )
  // A title or a data block can follow the name before the next statement. No
  // run of a gap holds it, and the answer is that of a line that is not kept.
  if (findGapLineEnd(source, offset, next ?? lineEnd) === undefined)
    return undefined
  return readInlineRun(source, offset, next ?? lineEnd, {
    atLineStart: false,
    atLineEnd: next === undefined,
  })
}

/**
 * Whether the printed run after the name, which starts at `nameEnd`, keeps the
 * `;` at `semicolon`, which separates statements: the gap prints it as an item
 * where an item that is not a comment follows it on its line (see `toRun`,
 * which decides it once, and `readPrintedRunAfter`), because without the `;`
 * the whitespace before that item would be read with the statement before it.
 */
function keepsSemicolon(
  source: Source,
  nameEnd: number,
  semicolon: number,
): boolean {
  const run = readPrintedRunAfter(source, nameEnd, agentflowStatements(source))
  return run?.separators.includes(semicolon) === true
}

/**
 * The offset after the directives that start at `offset` and follow each other
 * without whitespace between them; `offset` where none starts there.
 */
function skipDirectivesAt(source: Source, offset: number): number {
  let position = offset
  for (;;) {
    const item = findTriviaBetween(source, position, position + 1).at(0)
    if (item?.type !== "Directive") return position
    position = item.range[1]
  }
}

/**
 * Where the text from `start` ends before `directives`, which end it at `end`.
 */
function findTextEndBefore(
  source: Source,
  start: number,
  end: number,
  directives: readonly Atom[],
): number {
  const first = directives.at(0)
  return first === undefined
    ? end
    : trimSpacesAndTabsBefore(source, start, first.start)
}

/**
 * The directives that end the text from `start` to `end` as atoms: a run of
 * directives with only spaces and tabs between them, the last of which ends at
 * `end`; none where the text does not end in a directive.
 */
function findEndingDirectives(
  source: Source,
  start: number,
  end: number,
): readonly Atom[] {
  const directives: Atom[] = []
  let position = end
  const items = findTriviaBetween(source, start, end)
  for (let index = items.length - 1; index >= 0; index--) {
    const item = items[index]
    if (item.type !== "Directive" || item.range[1] !== position) break
    directives.unshift({ start: item.range[0], end: item.range[1] })
    position = trimSpacesAndTabsBefore(source, start, item.range[0])
  }
  return directives
}

/**
 * Where a heading name is printed to: with the whitespace that leaves a click
 * context, without a line break that would end the printed text twice.
 */
function findNamePrintedEnd(source: Source, name: AgentflowName): number {
  const end = findNameAndExitEnd(source, name)
  return findEndWithoutLastLineBreak(source, name, end) ?? end
}

/**
 * Where a name that ends the printed text stands without the line break that
 * ends it at `end`, with the whitespace around it; undefined for any other
 * name. A line break after a click id only leaves the click context, which the
 * end of the text does too, and the printed line of the name ends the text with
 * one of its own. Not where the line of the name or the line at `end` is kept,
 * where the name needs the whitespace as its text, or where the printer prints
 * something after it (docs/agentflow.md, Names and headings).
 */
function findEndWithoutLastLineBreak(
  source: Source,
  name: AgentflowName,
  end: number,
): number | undefined {
  let position = end
  let holdsLineBreak = false
  for (;;) {
    const character = source.text[position - 1] ?? ""
    if (character === "\n" || character === "\r") holdsLineBreak = true
    else if (
      holdsLineBreak ? !isSpaceOrTab(character) : !isWhitespace(character)
    )
      break
    position--
  }
  if (
    !holdsLineBreak ||
    !endsTheInput(source, end) ||
    isOnKeptLine(source, name.range[0]) ||
    isOnKeptLine(source, end) ||
    readPrintedRunAfter(source, end, agentflowStatements(source)) !== null ||
    readNameNeeds(source, name, findNameTextEnd(source, name.range[0], end))
      .needsText
  )
    return undefined
  return position
}

/**
 * The written click-context exit after a final fragment can lie outside the
 * Name range. Keep that unit before the separator, so a generated LF does not
 * become the context exit and consume the next body line. At EOF the ordinary
 * final LF already preserves a written LF exit (diagrams/agentflow.md, Names,
 * strings, and click text; docs/agentflow.md, Names and headings).
 */
function findNameAndExitEnd(source: Source, name: AgentflowName): number {
  if (!endsWithClickFragment(source, name.parts)) {
    // The name is printed up to a `;` that stays, so that the whitespace
    // between it and a comment is that of a gap after a `;`, not text of the
    // name (docs/agentflow.md, Names and headings).
    const textEnd = trimSpacesAndTabsBefore(source, ...name.range)
    if (
      findTriviaBetween(source, ...name.range).length === 0 &&
      source.ignoredSemicolons.has(textEnd - 1) &&
      keepsIgnoredSemicolon(source, textEnd - 1)
    )
      return textEnd
    // Before a removed separator, a final part of unquoted whitespace becomes
    // exterior line whitespace, so the name is printed as that output is read
    // and the next format cannot remove another fragment. The only text of a
    // name stays where the `;` goes: nothing else would then give the name a
    // text. Where the `;` stays, the space printed before it can give the
    // name its text (docs/agentflow.md, Names and headings;
    // diagrams/agentflow.md, Names, strings, and click text).
    const last = name.parts.at(-1)
    if (
      name.parts.length > 1 &&
      last?.type === "AgentflowLabel" &&
      last.kind === "text" &&
      last.value.trim() === "" &&
      name.range[1] !== source.text.length
    ) {
      const next = readGapElement(source, name.range[1]).element
      if (
        next.kind === "separator" &&
        !isOnKeptLine(source, name.range[1]) &&
        !keepsNameTerminator(source, name.range[1]) &&
        (!readNameNeeds(source, name, findNameTextEnd(source, ...name.range))
          .needsText ||
          keepsSemicolon(source, name.range[1], name.range[1]))
      )
        return last.range[0]
    }
    return findNameEndBeforeComment(source, name) ?? name.range[1]
  }
  let position = name.range[1]
  while (position < source.text.length) {
    position = skipRemoved(source, position)
    if (position >= source.text.length) break
    const { element, end } = readGapElement(source, position)
    if (element.kind === "item" && element.item.type !== "Comment")
      position = end
    else if (element.kind === "whitespace") {
      // The space or tab that ends the click id is not needed when nothing
      // follows it: the text then ends the id, as at EOF without it.
      return isSpaceOrTab(source.text[position]) && endsTheInput(source, end)
        ? name.range[1]
        : end
    } else if (
      element.kind === "lineTerminator" &&
      textRead(source, end, source.text.length).trim() !== ""
    )
      return end
    else return name.range[1]
  }
  return name.range[1]
}

/**
 * The keywords that cut the text of a name into units. `default` and the link
 * targets are not among them, so that a click id as `default"` is not cut
 * before its `"`.
 */
const NAME_KEYWORDS: readonly string[] = [
  "agentflow-beta",
  "connector",
  "classDef",
  "linkStyle",
  "global",
  "class",
  "style",
  "flow",
  "end",
]

/**
 * Whether the text of a name ends with the keyword `end` or `global` as a unit
 * of its own: those two keywords take the spaces and tabs after them, so that
 * the whitespace belongs to the name when a comment follows (diagrams/
 * agentflow.md, Shared units and ordered contexts). In `Front end`,
 * `Front 9end`, `Front:end`, and `Front #end` the keyword is a unit, and in
 * `Front-end`, `Front9end`, and `Front#end` it is inside an id run. The tree
 * cannot say it: the text of a name before a `;` ends with its whitespace
 * whatever its last unit is.
 *
 * The text ends with the keyword as a unit when the units before it end where
 * it starts (see `endsWithUnit`).
 */
export function endsWithSpaceTakingKeyword(text: string): boolean {
  return ["end", "global"].some((word) =>
    endsWithUnit(text, word, NAME_KEYWORDS),
  )
}

/**
 * Whether the text of a name from `from` to `to` ends with the keyword `end` or
 * `global` (see `endsWithSpaceTakingKeyword`). A click id is no keyword: a name
 * that ends with one has none. The text is read after the last click id and
 * after the last ignored text, since both are units of their own, and what
 * stands before them can hold a `"` that no string starts with
 * (diagrams/agentflow.md, Names, strings, and click text).
 */
export function endsNameWithSpaceTakingKeyword(
  source: Source,
  name: AgentflowName,
  from: number,
  to: number,
): boolean {
  const parts = name.parts.filter((part) => part.range[0] < to)
  if (endsWithClickFragment(source, parts)) return false
  let unitStart = from
  for (const [index, part] of parts.entries()) {
    if (
      part.range[1] < to &&
      (part.type === "AgentflowIgnoredText" ||
        endsWithClickFragment(source, parts.slice(0, index + 1)))
    )
      unitStart = Math.max(from, part.range[1])
  }
  return endsWithSpaceTakingKeyword(textRead(source, unitStart, to))
}

/**
 * Where a name ends that a `;` follows which is dropped before a comment, for
 * the kinds of names that need it; undefined for any other. A name that ends
 * with `end` or `global` takes the whitespace after that keyword up to the
 * comment (see `endsWithSpaceTakingKeyword`): it ends at the comment, which is
 * then printed against it, and the heading layout leaves that whitespace out.
 * A name of several parts that ends with anything else ends before its spaces
 * and tabs, which the comment takes without the `;` (docs/agentflow.md, Names
 * and headings). The heading layout trims a name of one part that ends with
 * anything else.
 */
function findNameEndBeforeComment(
  source: Source,
  name: AgentflowName,
): number | undefined {
  const start = findHeadingNameStart(source, name)
  const end = name.range[1]
  const written = trimSpacesAndTabsBefore(source, start, end)
  let textEnd = written
  const hasTrivia = findTriviaBetween(source, start, end).length > 0
  let endsInDirective = false
  if (hasTrivia) {
    if (source.text[end] !== ";") return undefined
    const ending = findEndingDirectives(source, start, written)
    // The heading layout handles the directives that end a name of one part.
    if (ending.length > 0 && name.parts.length === 1) return undefined
    endsInDirective = ending.length > 0
    if (endsInDirective)
      textEnd = findTextEndBefore(source, start, written, ending)
  }
  // A directive can touch or split the final keyword, which is read without it
  // (diagrams/agentflow.md, Directives and ignored semicolons inside units).
  const takesSpace = endsNameWithSpaceTakingKeyword(
    source,
    name,
    start,
    textEnd,
  )
  const isSinglePart = name.parts.length === 1
  if (takesSpace ? endsInDirective && !isSinglePart : isSinglePart)
    return undefined
  if (isOnKeptLine(source, end)) return undefined
  const run = readPrintedRunAfter(source, end, agentflowStatements(source))
  if (run === null || run.separators.length > 0) return undefined
  const first = findTriviaBetween(source, run.range[0], run.range[0] + 1).at(0)
  if (first?.type !== "Comment") return undefined
  return takesSpace ? first.range[0] : written
}

/**
 * Whether nothing but whitespace, line breaks, and `;` that separate statements
 * follows `offset`, so that the statement before it is the last of the text.
 */
function endsTheInput(source: Source, offset: number): boolean {
  let position = offset
  while (position < source.text.length) {
    position = skipRemoved(source, position)
    if (position >= source.text.length) break
    const { element, end } = readGapElement(source, position)
    if (
      element.kind !== "whitespace" &&
      element.kind !== "lineTerminator" &&
      element.kind !== "separator"
    )
      return false
    position = end
  }
  return true
}

/**
 * Name parts split at a click-context exit. A later Label is ordinary text;
 * retained empty forms contribute no text but leave a pending click context
 * active until its exit. A gap after an erased form has already supplied that
 * exit; the first gap after the click keyword instead starts its id. Read the
 * kinds the AST already recognizes (diagrams/agentflow.md, Names, strings, and
 * click text).
 */
export function endsWithClickFragment(
  source: Source,
  parts: AgentflowName["parts"],
): boolean {
  let click = false
  let lastWasClick = false
  let previous: AgentflowName["parts"][number] | undefined
  for (const part of parts) {
    if (part.type === "AgentflowLabel") {
      lastWasClick =
        click &&
        (previous?.type !== "AgentflowIgnoredText" ||
          previous.kind === "click" ||
          !hasExitBefore(source, previous.range[1], part.range[0]))
      click = false
    } else {
      if (part.kind === "click") click = true
      else if (
        previous?.type === "AgentflowIgnoredText" &&
        previous.kind !== "click" &&
        hasExitBefore(source, previous.range[1], part.range[0])
      )
        click = false
      lastWasClick = click
    }
    previous = part
  }
  return lastWasClick
}

/**
 * Whether a retained form and the following name text already have an exit:
 * whitespace that no comment or directive holds. How a `;` there is printed is
 * not asked, since which closings move decides that, and asks here.
 */
function hasExitBefore(source: Source, start: number, end: number): boolean {
  let position = start
  while (position < end) {
    const trivia = findTriviaBetween(source, position, position + 1).at(0)
    if (trivia !== undefined) position = trivia.range[1]
    else if (isWhitespace(source.text[position])) return true
    else position++
  }
  return false
}

type SimpleStatement = Exclude<
  AgentflowStatement,
  AgentflowFlowStatement | AgentflowGlobalStatement
>

type ClassifiedStatement =
  | {
      readonly kind: "container"
      readonly statement: AgentflowFlowStatement | AgentflowGlobalStatement
    }
  | { readonly kind: "simple"; readonly statement: SimpleStatement }

/** Exhaustive statement kinds, so a future container cannot fall through as a leaf. */
export function classifyAgentflowStatement(
  statement: AgentflowStatement,
): ClassifiedStatement
export function classifyAgentflowStatement(
  statement: MermaidAst,
): ClassifiedStatement | null
export function classifyAgentflowStatement(
  statement: MermaidAst,
): ClassifiedStatement | null {
  switch (statement.type) {
    case "AgentflowFlowStatement":
    case "AgentflowGlobalStatement":
      return { kind: "container", statement }
    case "AgentflowEmptyStatement":
    case "AgentflowVertexStatement":
    case "AgentflowConnectorStatement":
    case "AgentflowStyleStatement":
    case "AgentflowClassDefStatement":
    case "AgentflowClassStatement":
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement":
    case "AgentflowClickCallbackStatement":
    case "AgentflowClickUrlStatement":
    case "AgentflowDirectionStatement":
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "AgentflowAccDescrBlockStatement":
      return { kind: "simple", statement }
    default:
      statement satisfies Exclude<MermaidAst, AgentflowStatement>
      return null
  }
}

/**
 * Adds the stretches of a click statement that are printed as written: from
 * its first id to its end, except the whitespace between the parentheses of a
 * call with blank arguments, `f( )`, which is dropped (docs/agentflow.md,
 * Click statements).
 */
function addClickKeptStretches(
  source: Source,
  statement: Extract<
    AgentflowStatement,
    { type: "AgentflowClickUrlStatement" | "AgentflowClickCallbackStatement" }
  >,
  end: number,
  kept: Atom[],
  rules: Map<number, GapRule>,
  closers: Set<number>,
  args: CallArguments | null,
): void {
  const idsStart = expectToken(
    findStructuralToken(
      source,
      expectToken(findStructuralToken(source, statement.range[0]), "click")
        .range[1],
    ),
    "click ids",
  ).range[0]
  const parentheses =
    statement.type === "AgentflowClickCallbackStatement"
      ? addBlankCallbackRule(source, statement, rules)
      : null
  // Blank parentheses are left out of what is kept, so that they can touch.
  let start = idsStart
  if (parentheses !== null) {
    keepWithSeparatorGaps(
      source,
      { start, end: parentheses.opening.range[1] },
      kept,
      rules,
    )
    start = parentheses.closing.range[0]
    // A `)` that starts a line closes the bracket.
    closers.add(start)
  }
  const call = args === null ? [] : (findCallTriviaStretches(args) ?? [])
  if (call.length < 2) {
    keepWithSeparatorGaps(source, { start, end }, kept, rules)
    return
  }
  // Comments or directives on lines of their own split the arguments.
  const last = call.at(-1)!
  keepWithSeparatorGaps(source, { start, end: call[0].end }, kept, rules)
  appendItems(kept, call.slice(1, -1))
  keepWithSeparatorGaps(source, { start: last.start, end }, kept, rules)
}

/**
 * Adds a stretch of a statement that is printed as written, except that a tab
 * that is the whole gap between two tokens that start before `limit` is printed
 * as one space. The grammar reads a tab and a space there alike, and takes no
 * more than one character (docs/agentflow.md, Single space gaps).
 */
function splitAtTabGaps(
  source: Source,
  stretch: Atom,
  limit: number,
  kept: Atom[],
  rules: Map<number, GapRule>,
): void {
  let start = stretch.start
  const tokens = findTokensBetween(source, stretch.start, limit).filter(
    (token) => token.type !== "Directive",
  )
  for (let index = 1; index < tokens.length; index++) {
    const gap: Range = [tokens[index - 1].range[1], tokens[index].range[0]]
    if (source.text.slice(...gap) !== "\t") continue
    kept.push({ start, end: gap[0] })
    rules.set(gap[1], "space")
    start = gap[1]
  }
  kept.push({ start, end: stretch.end })
}

/**
 * Splits the last atom of a style statement before its first style where a
 * directive stands there, so that the directive has a space on each side, as in
 * flowchart. A space before the `fill` of a numbered `linkStyle`, or before the
 * `stroke:` of a `linkStyle`, changes the figure, so whether there is one there
 * stays as written (docs/agentflow.md, Single space gaps).
 */
function splitAfterDirective(
  source: Source,
  statement: Node,
  first: Node,
  atoms: Atom[],
  rules: Map<number, GapRule>,
): void {
  // The text of a style can start before the directive, with whitespace alone.
  const tokens = findTokensBetween(
    source,
    statement.range[0],
    first.range[1],
  ).filter(
    (token) =>
      token.type !== "Directive" &&
      ![...token.value].every((character) => isSpaceOrTab(character)),
  )
  const index = tokens.findIndex((token) => token.range[1] > first.range[0])
  if (index < 1) return
  const [from, text] = [tokens[index - 1].range[1], tokens[index]]
  if (findTriviaBetween(source, from, text.range[0]).length === 0) return
  let start = text.range[0]
  while (isSpaceOrTab(source.text[start])) start++
  const last = atoms.at(-1)
  const readsSpace = readsSpaceBefore(source, start, {
    keepsSpaceBeforeFill: statement.type === "AgentflowLinkStyleStatement",
    isLinkStyle:
      statement.type === "AgentflowLinkStyleStatement" ||
      statement.type === "AgentflowDefaultLinkStyleStatement",
  })
  if (readsSpace || last === undefined) return
  atoms.splice(
    -1,
    1,
    { start: last.start, end: from },
    { start, end: last.end },
  )
  rules.set(start, "space")
}

/**
 * Adds a stretch of a click statement that is printed as written, except that
 * a tab that is the whole gap between two tokens and a gap of U+2028 or U+2029
 * before a string of the statement are printed as one space
 * (`isSeparatorGapBeforeMark`; docs/sequence.md, Line separators), and a gap
 * with a line break between two tokens is a gap of the statement, so its lines
 * are joined or kept as in the other statements.
 */
function keepWithSeparatorGaps(
  source: Source,
  stretch: Atom,
  kept: Atom[],
  rules: Map<number, GapRule>,
): void {
  let start = stretch.start
  const { tokens } = source.root
  for (
    let index = findFirstIndex(
      tokens,
      (token) => token.range[0] > stretch.start,
    );
    index < tokens.length && tokens[index].range[1] <= stretch.end;
    index++
  ) {
    const token = tokens[index]
    const previous = tokens[index - 1].range[1]
    // Comments can stand in a gap with a line break; directives are tokens.
    const gap = source.text.slice(previous, token.range[0])
    if (previous > start && (gap === "\t" || gap.includes("\n"))) {
      kept.push({ start, end: previous })
      rules.set(token.range[0], "space")
      start = token.range[0]
      continue
    }
    if (token.type !== "String") continue
    const gapStart = findSeparatorGapAround(
      source,
      token.range[0],
      token.range[0],
      start,
    ).start
    if (
      gapStart === start ||
      !isSeparatorGapBeforeMark(source, gapStart, token.range[0])
    )
      continue
    kept.push({ start, end: gapStart })
    rules.set(token.range[0], "space")
    start = token.range[0]
  }
  kept.push({ start, end: stretch.end })
}

/**
 * A description block that no `}` closes, ending where its printed text does:
 * the block around the statement prints the comments and the directives that
 * its range holds after that (`findOpenDescriptionEnd`).
 */
function endingAt(statement: SimpleStatement, end: number): SimpleStatement {
  if (statement.type !== "AgentflowAccDescrBlockStatement" || statement.closed)
    return statement
  const { value } = statement
  return {
    ...statement,
    range: [statement.range[0], end],
    value:
      value === null || value.range[0] >= end
        ? null
        : {
            ...value,
            range: [value.range[0], Math.min(value.range[1], end)],
          },
  }
}

/** Agentflow statements use flowchart's shared graph spacing and atom printer. */
export function layoutStatement(
  source: Source,
  written: SimpleStatement,
  end: number,
  read?: ReadonlySet<number>,
): AtomLayout {
  const statement = endingAt(written, end)
  const start = statement.range[0]
  if (statement.type === "AgentflowConnectorStatement")
    return layoutContainerHeader(source, statement, end, read)
  const accessibility = layoutGraphAccessibility(
    source,
    statement,
    end,
    findAgentflowKeptLines(source),
  )
  if (accessibility !== null) return accessibility
  const rules = new Map<number, GapRule>()
  const closers = new Set<number>()
  const kept: Atom[] = []
  const call =
    statement.type === "AgentflowClickCallbackStatement"
      ? readCallbackArguments(source, statement)
      : null
  switch (statement.type) {
    case "AgentflowClassStatement":
      splitAtTabGaps(source, { start, end }, end, kept, rules)
      // The commas of the empty items of the list (see `findRespellings`).
      replaceInAtoms(
        source,
        kept,
        findTokensBetween(source, start, end)
          .filter(
            (token) => findRespellings(source).get(token.range[0])?.text === "",
          )
          .map((token) => ({ range: token.range, replacement: "" })),
      )
      return { ...keptAsWritten(start, end), atoms: kept, rules }
    case "AgentflowStyleStatement":
    case "AgentflowClassDefStatement":
    case "AgentflowLinkStyleStatement":
    case "AgentflowDefaultLinkStyleStatement": {
      // Exactly one grammar unit precedes a value, and every further space is
      // value text (diagrams/agentflow.md, Style, classDef, class, and
      // linkStyle), which is drawn the same when it is left out before the
      // first style, except before a `fill` or a `stroke:` of a `linkStyle`
      // (docs/agentflow.md, Single space gaps).
      // The whitespace around the `:` and the `,` of the styles does not change
      // the figure, except before a style that starts with `fill` in a
      // `linkStyle` with link numbers, in the styles of a `linkStyle` where
      // mermaid.js reads them as the styles of a link, around a `,` that a
      // string of a `classDef` or a `linkStyle` holds (see
      // `StyleListUse.keepsStringGaps`), and between `stroke` and the `:` in the
      // styles that can reach a link (docs/agentflow.md, Single space gaps).
      const first = statement.styles.find((style) => style !== null)
      const atoms: Atom[] = []
      splitAtTabGaps(
        source,
        { start, end },
        first?.range[1] ?? end,
        atoms,
        rules,
      )
      if (first) splitAfterDirective(source, statement, first, atoms, rules)
      normalizeStyleList(
        source,
        atoms,
        statement,
        agentflowStyleListUse(statement),
      )
      return { ...keptAsWritten(start, end), atoms, rules }
    }
    case "AgentflowClickUrlStatement":
    case "AgentflowClickCallbackStatement":
      // Prefix nodes can straddle href or follow a second call. Their gaps
      // belong to the authored click spelling; extra whitespace units can
      // reject (diagrams/agentflow.md, Click, call, and href;
      // docs/agentflow.md, Click statements and Multiline statements and values).
      // Only the ordinary gap after the first click keyword is exterior to
      // its ids, values and retained prefixes, and the whitespace between the
      // parentheses of a call with blank arguments, which mermaid.js reads as
      // no arguments.
      addClickKeptStretches(source, statement, end, kept, rules, closers, call)
      break
    case "AgentflowEmptyStatement":
      return keptAsWritten(start, end)
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
      // One space on each side of a directive between the colon and the text,
      // and before one between the keyword and the colon, as the other diagram
      // types print it (docs/agentflow.md, Accessibility).
      addGraphColonRules(
        source,
        statement,
        end,
        findAgentflowKeptLines(source),
        rules,
      )
      break
    case "AgentflowAccDescrBlockStatement":
      appendItems(kept, findAccDescrBlockStretches(source, statement))
      for (const [position, rule] of descriptionBraceRules(source, start))
        rules.set(position, rule)
      break
    case "AgentflowVertexStatement": {
      walk(statement, (node) => {
        if (node.type === "AgentflowShape")
          addShapeRules(source, node, rules, closers)
        if (node.type === "AgentflowLink")
          addLinkRules(source, node, rules, closers)
      })
      addEdgeIdAfterDataBlockRules(source, statement, rules)
      break
    }
    default:
      break
  }
  // Agentflow label ranges include padding before internal comments. Whole
  // value atoms keep that content and its LF/continuation columns. The narrow
  // brace fold likewise does not authorize changing written value lines or
  // aligning opaque data closers (diagrams/agentflow.md, Preserved comments and
  // Label and closing-brace differences; docs/agentflow.md, Labels and
  // Multiline statements and values).
  const ranged = layoutRange(
    source,
    start,
    end,
    // The arguments of a call are in the stretches of its click statement.
    collectValueNodes(statement, agentflowValueNodeTypes).filter(
      (value) =>
        statement.type !== "AgentflowClickCallbackStatement" ||
        value !== statement.arguments,
    ),
    kept,
    rules,
  )
  const layout: AtomLayout = {
    ...ranged,
    // The lines of an `accDescr` block are lines of its text. A direction line
    // keeps the line break after a directive
    // (docs/compatibility.md, Line breaks after a directive).
    lineBreaks:
      statement.type === "AgentflowAccDescrBlockStatement" ||
      (statement.type === "AgentflowDirectionStatement" &&
        findDirectiveRangesBetween(source, start, end).length > 0)
        ? "kept"
        : ranged.lineBreaks,
    outdented: closers,
    joinedBefore: findGraphAccessibilityJoins(
      source,
      statement,
      end,
      findAgentflowKeptLines(source),
      ranged.atoms,
    ),
  }
  if (statement.type === "AgentflowAccDescrBlockStatement") {
    const closing = findAccDescrBlockClosing(source, statement)
    const descriptionLayout: AtomLayout = {
      ...layout,
      outdented: closing === null ? new Set() : new Set([closing]),
    }
    return formatDescriptionBlock(source, statement, descriptionLayout)
  }
  if (
    statement.type === "AgentflowClickCallbackStatement" ||
    statement.type === "AgentflowClickUrlStatement"
  ) {
    const atoms = [...layout.atoms]
    if (statement.type === "AgentflowClickCallbackStatement") {
      normalizeCallArguments(source, atoms, call)
    }
    startClickLinesAtFirstColumn(source, statement, atoms)
    if (call === null) return { ...layout, atoms }
    // A `)` that starts a line, as after a comment line, closes the bracket,
    // and stands at the level of the first line of the statement.
    return {
      ...layout,
      atoms,
      outdented: new Set([...layout.outdented, call.call[1] - 1]),
    }
  }
  return layout
}
