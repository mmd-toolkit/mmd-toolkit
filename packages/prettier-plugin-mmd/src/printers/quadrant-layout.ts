import type {
  Node,
  QuadrantAxisStatement,
  QuadrantClassDefStatement,
  QuadrantPointStatement,
  QuadrantStatement,
  QuadrantTitleStatement,
  Range,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutDescriptionBlock,
  replaceInAtoms,
} from "./layout.ts"
import {
  findKeptBreaks,
  findSemicolonLines,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  lineStartOf,
  spansKeptBreaks,
} from "./kept-lines.ts"
import { includesLineSeparator, takesSpaceAtLineEnd } from "./gap.ts"
import type { Source } from "./source.ts"
import {
  findQuadrantKeptLines,
  findQuadrantWordEnd,
  isBlankAtWordEnd,
  isTextBeforeLoneArrow,
} from "./quadrant-kept-lines.ts"
import { writtenWithRespellings } from "./spelling.ts"
import { collapseTextAtoms } from "./text-runs.ts"
import {
  findStructuralToken,
  findTriviaBetween,
  findDirectiveEndingAt,
  findTokensBetween,
  isStructural,
  isWhitespace,
  isLineSeparator,
} from "./source.ts"
import { accessibilityRules } from "./statement-rules.ts"

/**
 * The node types of a quadrant chart whose text is a value, printed as
 * written: a title, a text of an accessibility statement, a coordinate, and a
 * style (QuadrantLiteral), with ordinary style-colon padding normalized below;
 * the text of an axis or of a quadrant and the name
 * of a point (QuadrantLabel), whose whitespace is in the Db; the name of a
 * class of `classDef` (QuadrantIdentifier); and the class name of a point
 * (Identifier). They have no child fields; `tests/value-nodes.test.ts` checks
 * that every other such node type is left out on purpose.
 */
export const quadrantValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "QuadrantLiteral",
  "QuadrantLabel",
  "QuadrantIdentifier",
  "Identifier",
])

/**
 * The layout of a statement, from its start to `end` (the end of its range).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace (diagrams/quadrant.md, Lexical
 *   structure, Line breaks). Point and accessibility line trivia keeps its
 *   breaks with ordinary continuation columns; semicolon lines, joining
 *   regions and other statements retain their layout (docs/quadrant.md,
 *   Multi-line statements).
 * - The rules of the gaps are those of docs/quadrant.md: Keywords and texts,
 *   Axes, Points, Styles, and Titles and accessibility statements.
 */
export function layoutQuadrantStatement(
  source: Source,
  statement: QuadrantStatement,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  if (statement.type === "QuadrantAccDescrBlockStatement") {
    return layoutDescriptionBlock(
      source,
      statement,
      end,
      quadrantValueNodeTypes,
    )
  }
  const keptBreaks = findKeptBreaks(source, start, end)
  const keepsLineBreaks = spansKeptBreaks(source, keptBreaks, start, end)
  const formatsTriviaLines =
    statement.type === "QuadrantPointStatement" ||
    statement.type === "QuadrantAccTitleStatement" ||
    statement.type === "QuadrantAccDescrStatement"
  // Trivia prevents joining, but ordinary structural gaps still use atoms.
  // Value columns, semicolon lines and removed-line regions stay written.
  if (
    keepsLineBreaks &&
    (!formatsTriviaLines || holdsJoiningRegion(source, start, end))
  ) {
    return keptAsWritten(start, end)
  }
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, quadrantValueNodeTypes),
    [],
  )
  const styleStarts = new Set(
    statement.type === "QuadrantPointStatement" ||
      statement.type === "QuadrantClassDefStatement"
      ? statement.styles.map((style) => style.range[0])
      : [],
  )
  const words = wordStarts(statement)
  const styledAtoms = atoms.map((atom) => {
    if (styleStarts.has(atom.start)) return formatStyleAtom(source, atom)
    if (!words.has(atom.start)) return atom
    return formatWordsAtom(
      source,
      statement,
      atom,
      isTextBeforeLoneArrow(statement, atom.start),
    )
  })
  const rules = statementRules(source, statement)
  return {
    atoms: keepFirstGapLineTails(
      source,
      statement.type === "QuadrantTitleStatement"
        ? withCutDirective(source, statement, styledAtoms, rules)
        : styledAtoms,
      (from, to) => gapKeepsLineBreak(source, keptBreaks, from, to),
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * The atoms of a title whose text follows a directive that a U+2028 or a U+2029
 * cuts, with such a character before the directive: the whitespace there is
 * printed as one space, as in the titles of the other diagram types
 * (docs/compatibility.md, Texts after a keyword that are drawn the same). The
 * atom of the text starts at the end of the keyword to hold that whitespace.
 */
function withCutDirective(
  source: Source,
  statement: QuadrantTitleStatement,
  atoms: Atom[],
  rules: Map<number, GapRule>,
): Atom[] {
  const { value } = statement
  if (value === null) return atoms
  const cut = findTriviaBetween(
    source,
    statement.range[0],
    value.range[0],
  ).find(
    (item) =>
      item.type === "Directive" &&
      isLineSeparator(source.text[item.range[1] - 1]),
  )
  const keywordEnd = atoms[0].end
  if (cut === undefined) return atoms
  const run = source.text.slice(keywordEnd, cut.range[0])
  if (![...run].every(isWhitespace) || !includesLineSeparator(run)) return atoms
  rules.set(keywordEnd, "none")
  const held = atoms.map((atom) =>
    atom.start === value.range[0] ? { ...atom, start: keywordEnd } : atom,
  )
  replaceInAtoms(source, held, [
    { range: [keywordEnd, cut.range[0]], replacement: " " },
  ])
  return held
}

/** The starts of the texts and the names of a statement. */
function wordStarts(statement: QuadrantStatement): ReadonlySet<number> {
  switch (statement.type) {
    case "QuadrantAxisStatement":
      return new Set(
        [statement.start, statement.end].flatMap((node) =>
          node === null ? [] : [node.range[0]],
        ),
      )
    case "QuadrantPointStatement":
      return new Set([statement.name.range[0]])
    case "QuadrantQuadrantStatement":
      return new Set([statement.text.range[0]])
    default:
      return new Set()
  }
}

/**
 * A text or a name without the characters at its ends that draw nothing. One
 * that is nothing but them stays, and so does the start of one that goes on
 * with a `-` after them. A directive that only such characters part from an end
 * stands apart from what is left. With `keepsEnd`, the end stays. Whether the
 * runs of what is left are one space is read without what is left out, as the
 * next formatting reads it.
 */
function formatWordsAtom(
  source: Source,
  statement: QuadrantStatement,
  atom: Atom,
  keepsEnd: boolean,
): Atom {
  const ranges = findPrintedWordRanges(source, atom.start, atom.end, keepsEnd)
  if (ranges === null) return atom
  const { leading, word, trailing } = ranges
  const parts = [...leading, word, ...trailing]
  const [text] = collapseTextAtoms(source, [{ start: word[0], end: word[1] }])
  // A directive before the atom stays apart from it.
  const followsDirective =
    parts[0][0] > atom.start &&
    findDirectiveEndingAt(source, atom.start) !== undefined
  if (
    !followsDirective &&
    parts.length === 1 &&
    word[0] === atom.start &&
    word[1] === atom.end
  ) {
    return atom
  }
  return {
    ...atom,
    doc: [
      followsDirective ? " " : "",
      ...parts.map((part, index) => {
        const printed =
          part === word && text.doc !== undefined
            ? text.doc
            : writtenWithRespellings(source, part[0], part[1])
        if (index === 0) return printed
        // A directive that the word follows is not touched by it, and neither
        // is the word of an axis or a quadrant by the directive that follows
        // it, which ends the line or stands before the arrow.
        const spaced =
          part === word ||
          part[0] > parts[index - 1][1] ||
          (parts[index - 1] === word &&
            statement.type !== "QuadrantPointStatement" &&
            takesSpaceAtLineEnd(
              source,
              { range: part },
              { statement, opensBlock: false },
            ))
        return [spaced ? " " : "", printed]
      }),
    ],
  }
}

/** A text or a name split into what is printed of it. */
interface PrintedWordRanges {
  readonly leading: readonly Range[]
  readonly word: Range
  readonly trailing: readonly Range[]
}

/**
 * What is printed of the text or the name from `from` to `to`
 * (`formatWordsAtom`), or `null` where it is printed as written.
 */
function findPrintedWordRanges(
  source: Source,
  from: number,
  to: number,
  keepsEnd: boolean,
): PrintedWordRanges | null {
  const leading: Range[] = []
  const trailing: Range[] = []
  let start = from
  for (;;) {
    while (start < to && isBlankAtWordEnd(source.text[start])) start++
    const trivia = findTriviaBetween(source, start, start + 1).at(0)
    if (trivia?.type !== "Directive" || trivia.range[0] !== start) break
    leading.push(trivia.range)
    start = trivia.range[1]
  }
  // A text and a name start with a word, so a `-` cannot come to their start:
  // what stands before it stays.
  if (start > from && source.text[start] === "-") {
    leading.length = 0
    start = from
  }
  const end = keepsEnd ? to : findQuadrantWordEnd(source, start, to, trailing)
  if (start >= end) return null
  return { leading, word: [start, end], trailing }
}

/**
 * Ordinary style name/colon/value boundaries have one form. Keep the source
 * range and value bytes; trivia, line rules and suffix forms stay opaque
 * (docs/quadrant.md, Styles).
 */
function formatStyleAtom(source: Source, atom: Atom): Atom {
  const text = source.text.slice(atom.start, atom.end)
  const colon = text.indexOf(":")
  if (
    colon < 0 ||
    text.includes(":", colon + 1) ||
    text.includes(";") ||
    findTriviaBetween(source, atom.start, atom.end).length > 0 ||
    holdsJoiningRegion(source, atom.start, atom.end) ||
    findSemicolonLines(source).has(lineStartOf(source, atom.start)) ||
    [...text].some(
      (character) =>
        character !== " " && character !== "\t" && isWhitespace(character),
    )
  )
    return atom
  let nameEnd = colon
  while (text[nameEnd - 1] === " " || text[nameEnd - 1] === "\t") nameEnd--
  let valueStart = colon + 1
  while (text[valueStart] === " " || text[valueStart] === "\t") valueStart++
  return {
    ...atom,
    doc: [
      text.slice(0, nameEnd),
      ": ",
      writtenWithRespellings(source, atom.start + valueStart, atom.end),
    ],
  }
}

/** The gap rules of a statement, by the start of the atom after the gap. */
function statementRules(
  source: Source,
  statement: Exclude<
    QuadrantStatement,
    { type: "QuadrantAccDescrBlockStatement" }
  >,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  switch (statement.type) {
    case "QuadrantTitleStatement":
      // The keyword and its text stand apart by one space, also where they
      // touched (docs/quadrant.md, Keywords and texts).
      if (statement.value !== null) {
        rules.set(statement.value.range[0], "space")
      }
      break
    case "QuadrantQuadrantStatement":
      rules.set(statement.text.range[0], "space")
      break
    case "QuadrantAxisStatement":
      addAxisRules(source, statement, rules)
      break
    case "QuadrantPointStatement":
      addPointRules(source, statement, rules)
      break
    case "QuadrantClassDefStatement":
      addClassDefRules(source, statement, rules)
      break
    case "QuadrantAccTitleStatement":
    case "QuadrantAccDescrStatement":
      accessibilityRules(source, statement, rules)
      break
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
  return rules
}

/**
 * The rules of an axis statement: the text stands after the keyword, the
 * arrow after the text, and the text after the arrow, each after one space
 * (docs/quadrant.md, Keywords and texts and Axes).
 */
function addAxisRules(
  source: Source,
  statement: QuadrantAxisStatement,
  rules: Map<number, GapRule>,
): void {
  rules.set(statement.start.range[0], "space")
  if (!statement.arrow) return
  const arrow = expectToken(
    findStructuralToken(source, statement.start.range[1]),
    "the arrow of an axis",
  )
  rules.set(arrow.range[0], "space")
  if (statement.end !== null) rules.set(statement.end.range[0], "space")
}

/**
 * The rules of a point: the `:::`, the class name, and the `:` touch what is
 * before them, the `[` stands after one space, the coordinates and the `]`
 * touch the `[` and the second coordinate, and the second coordinate stands
 * after one space (docs/quadrant.md, Points).
 */
function addPointRules(
  source: Source,
  statement: QuadrantPointStatement,
  rules: Map<number, GapRule>,
): void {
  const { name, className, x, y } = statement
  if (className !== null) {
    const classMark = expectToken(
      findStructuralToken(source, name.range[1]),
      "the `:::` of a point",
    )
    expectValue(classMark, ":::")
    rules.set(classMark.range[0], "none")
    rules.set(className.range[0], "none")
  }
  const colon = expectToken(
    findStructuralToken(source, (className ?? name).range[1]),
    "the `:` of a point",
  )
  expectValue(colon, ":")
  rules.set(colon.range[0], "none")
  const bracket = expectToken(
    findStructuralToken(source, colon.range[1]),
    "the `[` of a point",
  )
  expectValue(bracket, "[")
  rules.set(bracket.range[0], "space")
  rules.set(x.range[0], "none")
  const comma = expectToken(
    findStructuralToken(source, x.range[1]),
    "the `,` of a point",
  )
  expectValue(comma, ",")
  rules.set(comma.range[0], "none")
  rules.set(y.range[0], "space")
  const closing = expectToken(
    findStructuralToken(source, y.range[1]),
    "the `]` of a point",
  )
  expectValue(closing, "]")
  rules.set(closing.range[0], "none")
  addStyleRules(source, statement.styles, closing.range[1], rules)
}

/**
 * The rules of a `classDef` statement: the name stands after one space, and
 * the styles are laid out as those of a point, the first after one space,
 * which the grammar counts as one character each (docs/quadrant.md, Styles).
 */
function addClassDefRules(
  source: Source,
  statement: QuadrantClassDefStatement,
  rules: Map<number, GapRule>,
): void {
  rules.set(statement.name.range[0], "single")
  addStyleRules(source, statement.styles, statement.name.range[1], rules)
}

/**
 * The rules of the styles of a point after its `]` at `from`: the first
 * stands after one space, the `,` between two touches the style before it,
 * and the style after a `,` stands after one space.
 */
function addStyleRules(
  source: Source,
  styles: readonly Node[],
  from: number,
  rules: Map<number, GapRule>,
): void {
  const last = styles.at(-1)
  if (last === undefined) return
  for (const style of styles) rules.set(style.range[0], "space")
  for (const token of findTokensBetween(source, from, last.range[0])) {
    if (isStructural(source, token) && token.value === ",") {
      rules.set(token.range[0], "none")
    }
  }
}

/**
 * Where the printed text of a statement ends: at its last token, or, where
 * that is a text whose end is not printed (`formatWordsAtom`), at the end of
 * what is printed of it, so that what follows is printed as after the text.
 * On a kept line, what follows the last token is printed as written.
 */
export function findQuadrantPrintedEnd(
  source: Source,
  statement: QuadrantStatement,
): number {
  const [start, end] = statement.range
  const word =
    statement.type === "QuadrantQuadrantStatement"
      ? statement.text
      : statement.type === "QuadrantAxisStatement"
        ? (statement.end ?? statement.start)
        : null
  if (
    word?.range[1] !== end ||
    spansKeptBreaks(source, findKeptBreaks(source, start, end), start, end) ||
    isOnQuadrantKeptLine(source, end - 1)
  ) {
    return end
  }
  const ranges = findPrintedWordRanges(source, word.range[0], end, false)
  if (ranges === null) return end
  return (ranges.trailing.at(-1) ?? ranges.word)[1]
}

/** Whether the line that holds `offset` keeps its statements together. */
function isOnQuadrantKeptLine(source: Source, offset: number): boolean {
  const { joined, verbatim } = findQuadrantKeptLines(source)
  const line = lineStartOf(source, offset)
  return joined.has(line) || verbatim.has(line)
}
