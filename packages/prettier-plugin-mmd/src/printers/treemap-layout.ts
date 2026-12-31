import type { Doc } from "prettier"
import { builders } from "prettier/doc"
import { appendItems } from "./collections.ts"
import type {
  Node,
  Range,
  TreemapBodyItem,
  TreemapClassDefStatement,
  TreemapDiagram,
  TreemapLeaf,
  TreemapSection,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  commonValueTextEnd,
  layoutCommonDescription,
  layoutCommonLine,
  relocatedWhitespaceStart,
  valueHoldsTrivia,
} from "./common-layout.ts"
import { readGapElement } from "./gap.ts"
import type { LeadingDirectives } from "./indentation-lines.ts"
import { findLeadingDirectives, fitDirectiveGaps } from "./indentation-lines.ts"
import {
  type TextEdit,
  collectAtoms,
  collectValueNodes,
  findLayoutEnd,
  keptAsWritten,
  protectSemicolonPrefixes,
  spansLinesThatCannotJoin,
} from "./layout.ts"
import { holdsVerbatimLine } from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findStyleEndTail,
  endingSemicolonOf,
  isDroppedSemicolon,
  isDroppedWithStyleLine,
  mayIgnoreKeptSemicolon,
  keepsStyleEndCharacter,
  lineEndOf,
  lineStartOf,
  findLineFeedAfterDirective,
  findValueLineEnd,
  holdsKeptSemicolon,
  staysForEarlierSemicolon,
  endsEntityName,
} from "./kept-lines.ts"
import { printAsWritten } from "./lines.ts"
import type { Source, Trivia } from "./source.ts"
import {
  findDirectiveEndingAt,
  findTokenStartingAt,
  findTriviaBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  skipBlanks,
  textRead,
} from "./source.ts"
import { normalizeStyleList } from "./statement-rules.ts"

const { hardline } = builders

/** Authored leaves preserve names, numeric spelling, selectors and styles. */
export const treemapValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "TreemapLiteral",
])

/** A statement, or the inseparable empty class definition and following row. */
export interface TreemapLine {
  readonly range: Range
  readonly statements: readonly TreemapBodyItem[]
  readonly depth: number
  readonly leading: LeadingDirectives | null
}

/**
 * The depth at which a line is printed. A title or an accessibility statement
 * is printed at the start of its line, unless it was written indented: the
 * first version with the diagram rejects such a statement when it is
 * indented, and accepts it at the start of its line and after the header on
 * the line of the header (`treemaptitle T`), so the printer does not indent
 * what was not written indented (docs/treemap.md, Title; docs/compatibility.md,
 * Forms kept for versions of mermaid.js that count). Every other line is
 * printed at its own depth.
 */
export function treemapPrintedDepth(source: Source, line: TreemapLine): number {
  const statement = line.statements[0]
  if (
    statement.type !== "TreemapTitleStatement" &&
    statement.type !== "TreemapAccTitleStatement" &&
    statement.type !== "TreemapAccDescrStatement" &&
    statement.type !== "TreemapAccDescrBlockStatement"
  ) {
    return line.depth
  }
  // mermaid.js removes the directives before the statement first, so a line
  // that starts with directives is indented only by the whitespace around them.
  const before = textRead(
    source,
    lineStartOf(source, statement.range[0]),
    statement.range[0],
  )
  const writtenIndented = before !== "" && [...before].every(isWhitespace)
  return writtenIndented ? line.depth : 0
}

/** Own row syntax in source order, always including the required name. */
function treemapRowParts(row: TreemapSection | TreemapLeaf): readonly Node[] {
  return [
    row.name,
    ...(row.type === "TreemapLeaf" ? [row.value] : []),
    ...(row.classSelector === null ? [] : [row.classSelector]),
  ]
}

/** The row's own components exclude its leading statements and descendants. */
export function treemapStatementRange(item: TreemapBodyItem): Range {
  if (item.type !== "TreemapSection" && item.type !== "TreemapLeaf")
    return item.range
  const parts = treemapRowParts(item)
  return [parts[0].range[0], parts.at(-1)!.range[1]]
}

/**
 * Where the whitespace that the planned indentation of the next line supplies
 * starts, after a line that ends with `statement` (see
 * `relocatedWhitespaceStart`). A title whose text is followed, with only
 * whitespace between, by a U+2028 or U+2029 ends its line at the character: a
 * directive and a comment after it are printed on a line of their own, where
 * the whitespace between them is part of the run that the next line supplies,
 * as on any line after the title, so the run starts at the end of the title
 * (docs/treemap.md, Title). The end of the title text is the one that
 * `layoutCommonLine` prints (`commonValueTextEnd`). Not so where a directive
 * stands right before the whitespace, which `layoutCommonLine` leaves out,
 * where the value holds a directive or a comment, which it prints as written,
 * or where the line is a kept line, which the whitespace after the title does
 * not leave: the title, the character, and what follows stay on the line as
 * written. The decision cannot be read from the layout: it is atoms and
 * rules, with no trace of what whitespace was trimmed.
 */
export function treemapRelocatedWhitespaceStart(
  source: Source,
  statement: TreemapBodyItem,
  end: number,
  kept: KeptLines,
): number {
  const line = lineStartOf(source, treemapStatementRange(statement)[0])
  if (
    (statement.type === "TreemapTitleStatement" ||
      statement.type === "TreemapAccTitleStatement") &&
    statement.value !== null &&
    !valueHoldsTrivia(source, statement.value) &&
    !kept.joined.has(line) &&
    !kept.verbatim.has(line) &&
    findValueLineEnd(source, statement.value.range[0]) === undefined
  ) {
    const textEnd = commonValueTextEnd(source, statement.value.range[0], end)
    if (
      [...source.text.slice(textEnd, end)].some(isLineSeparator) &&
      findDirectiveEndingAt(source, textEnd) === undefined
    )
      return end
  }
  return relocatedWhitespaceStart(source, statement, end)
}

/**
 * An empty class name touching a row must stay touching: whitespace would
 * consume the row as its style (diagrams/treemap.md, Class definitions;
 * docs/treemap.md, Statements one per line). No semicolon is synthesized.
 */
function touchesEmptyClass(
  source: Source,
  item: TreemapBodyItem,
  next: TreemapBodyItem | undefined,
): boolean {
  if (
    item.type !== "TreemapClassDefStatement" ||
    item.style !== null ||
    item.range[1] !== item.name.range[1] ||
    (next?.type !== "TreemapSection" && next?.type !== "TreemapLeaf")
  )
    return false
  return textRead(source, item.range[1], treemapStatementRange(next)[0]) === ""
}

/**
 * Groups only required contact and retains leading directives in a row's
 * indentation unit. Other gap whitespace is moved once to its planned column
 * (docs/treemap.md, Carried indentation and Directives).
 */
export function treemapLines(
  source: Source,
  diagram: TreemapDiagram,
  headerEnd: number,
): TreemapLine[] {
  const items: TreemapBodyItem[] = []
  const depths = new Map<TreemapBodyItem, number>()
  visit(diagram.body, 0)
  const zeroRoots = items.some((item, index) =>
    touchesEmptyClass(source, item, items[index + 1]),
  )
  const lines: TreemapLine[] = []
  let previousEnd = headerEnd
  for (let index = 0; index < items.length; index++) {
    const item = items[index]
    const next = items[index + 1]
    const statements = touchesEmptyClass(source, item, next)
      ? [item, next]
      : [item]
    if (statements.length === 2) index++
    const start = treemapStatementRange(item)[0]
    let from = start
    // Only a same-unit suffix of spaces/tabs and directives can lead a row.
    // A physical newline outside a directive ends that suffix; trailing runs
    // on earlier lines instead belong to the gap relocation below.
    for (;;) {
      while (
        from > previousEnd &&
        (source.text[from - 1] === " " || source.text[from - 1] === "\t")
      )
        from--
      const boundary = from
      const directive = source.trivia.findLast(
        (trivia) => trivia.type === "Directive" && trivia.range[1] === boundary,
      )
      if (directive === undefined || directive.range[0] < previousEnd) break
      from = directive.range[0]
    }
    const atLineStart =
      source.text.slice(lineStartOf(source, from), from).trim() === "" &&
      from > previousEnd
    const leading =
      atLineStart && findTriviaBetween(source, from, start).length > 0
        ? findLeadingDirectives(source, from, start)
        : null
    lines.push({
      range: [
        leading?.directives[0]?.[0] ?? start,
        treemapStatementRange(statements.at(-1)!)[1],
      ],
      statements,
      depth: depths.has(item) ? depths.get(item)! + (zeroRoots ? 0 : 1) : 1,
      leading,
    })
    previousEnd = treemapStatementRange(statements.at(-1)!)[1]
  }
  return lines

  /** Named gaps keep source order and body depth regardless of their owner. */
  function visit(body: readonly TreemapBodyItem[], depth: number): void {
    for (const item of body) {
      if (item.type === "TreemapSection" || item.type === "TreemapLeaf") {
        appendItems(items, item.statementsBefore)
        items.push(item)
        depths.set(item, depth)
        if (item.type === "TreemapSection") visit(item.children, depth + 1)
      } else items.push(item)
    }
  }
}

/**
 * Whether the section that stands on the line of the header moves to a line of
 * its own: that line is kept, and a row printed at `columnOf` would be read as
 * a child of the section there without being one, or as none while being one
 * (docs/treemap.md, Header).
 */
export function movesOffHeaderLine(
  source: Source,
  lines: readonly TreemapLine[],
  headerEnd: number,
  kept: KeptLines,
  columnOf: (line: TreemapLine) => string,
): boolean {
  const [first, ...rest] = lines
  const section = first?.statements[0]
  const headerLine = lineStartOf(source, headerEnd)
  if (
    section?.type !== "TreemapSection" ||
    !(kept.joined.has(headerLine) || kept.verbatim.has(headerLine))
  )
    return false
  const gap = textRead(source, headerEnd, treemapStatementRange(section)[0])
  if (gap.includes("\n")) return false
  // Where one of the lines printed with that of the header is printed as
  // written, they all are, with the whitespace before the section; a line that
  // is laid out has one space there, or none where the two touch.
  const sectionColumns = holdsVerbatimLine(
    source,
    kept,
    headerEnd,
    findKeptStretchEnd(source, lines, kept),
  )
    ? gap.length
    : Math.min(gap.length, 1)
  for (const line of rest) {
    const row = line.statements.find(
      (item) => item.type === "TreemapSection" || item.type === "TreemapLeaf",
    )
    if (row === undefined) continue
    // The range of a section ends with its last descendant.
    const isChild = treemapStatementRange(row)[0] < section.range[1]
    // A row that touches the class definition before it has no indentation.
    const columns = row === line.statements[0] ? columnOf(line).length : 0
    if (isChild !== columns > sectionColumns) return true
    // The first row after the children closes the section.
    if (!isChild) return false
  }
  return false
}

/**
 * Where the lines end that are printed together with the first one: while the
 * source line that the last of them ends on is kept, a line that starts there
 * belongs to them, as in the stretch that `printBlock` prints.
 */
function findKeptStretchEnd(
  source: Source,
  lines: readonly TreemapLine[],
  kept: KeptLines,
): number {
  let end = lines[0].range[1]
  for (const { range } of lines.slice(1)) {
    const last = lineStartOf(source, end - 1)
    if (
      !(kept.joined.has(last) || kept.verbatim.has(last)) ||
      range[0] >= lineEndOf(source, end)
    )
      break
    end = range[1]
  }
  return end
}

/**
 * The line with the directives that stand before its row from `from` on, as a
 * line that starts with them has them.
 */
export function withLeadingDirectives(
  source: Source,
  line: TreemapLine,
  from: number,
): TreemapLine {
  const start = treemapStatementRange(line.statements[0])[0]
  if (findTriviaBetween(source, from, start).length === 0) return line
  const leading = findLeadingDirectives(source, from, start)
  return {
    ...line,
    range: [leading?.directives[0]?.[0] ?? start, line.range[1]],
    leading,
  }
}

/**
 * What a moved line that is printed as written has in place of the whitespace
 * after each of its leading directives: it is cut to fit the column of the
 * line, as in a line that is laid out (docs/treemap.md, Header).
 */
export function findFittedDirectiveGaps(
  { directives, gaps, textStart }: LeadingDirectives,
  column: number,
  character: string,
): { readonly range: Range; readonly text: string }[] {
  const fitted = fitDirectiveGaps(gaps, column)
  return directives.map(([, end], index) => ({
    range: [end, directives[index + 1]?.[0] ?? textStart],
    text: character.repeat(fitted[index]),
  }))
}

/**
 * Where a style ends without the whitespace and the final `;` that the printer
 * drops, or undefined where it drops neither (docs/treemap.md, Styles and
 * Semicolons; docs/compatibility.md, Whitespace at the end of a style). Both
 * the printed stretch and the color word use this boundary.
 */
export function findTreemapStyleEnd(
  source: Source,
  statement: TreemapClassDefStatement,
): number | undefined {
  const { style } = statement
  if (style === null) return undefined
  const semicolon = endingSemicolonOf(source, statement.range, style)
  return semicolon === undefined
    ? findStyleEndWithoutSemicolon(source, statement, style)
    : findStyleEndBeforeDroppedSemicolon(source, statement, style, semicolon)
}

/**
 * Where a style ends before a dropped final semicolon, without the whitespace
 * before it that CSS reads as whitespace; undefined when the semicolon is not
 * dropped, or when a character that CSS does not read as whitespace stands
 * after a `;` that the line rule ignores: that character is a character of the
 * last style, mermaid.js draws another figure without it, and the style and
 * the `;` stay as written. A character of that kind before the `;` stays with
 * the style, and the spaces, tabs, and form feeds after it go with the `;`.
 */
function findStyleEndBeforeDroppedSemicolon(
  source: Source,
  statement: TreemapClassDefStatement,
  style: Node,
  semicolon: number,
): number | undefined {
  if (!isDroppedSemicolon(source, semicolon)) return undefined
  for (let after = semicolon + 1; after < statement.range[1]; after++) {
    if (keepsStyleEndCharacter(statement.type, source.text[after]))
      return undefined
  }
  return findEndBeforeBlanks(source, statement, style, semicolon)
}

/**
 * Where the style stops before the whitespace at `offset` that CSS reads as
 * whitespace.
 */
function findEndBeforeBlanks(
  source: Source,
  statement: TreemapClassDefStatement,
  style: Node,
  offset: number,
): number {
  let end = offset
  while (
    end > style.range[0] &&
    isWhitespace(source.text[end - 1]) &&
    !keepsStyleEndCharacter(statement.type, source.text[end - 1])
  )
    end--
  return end
}

/**
 * Where a style that no `;` ends stops before the whitespace that CSS reads as
 * whitespace, at the end of the line or after the directive that ends it; or
 * undefined where there is none to drop, where the style holds a `;`, a U+2028,
 * or a U+2029, which the line rule may read, where a comment follows, and
 * where a character that CSS does not read as whitespace stands at its end:
 * mermaid.js removes a directive before it reads the style, so such a
 * character counts before a directive too. A space after a backslash stays,
 * since CSS reads the escaped space as part of the value.
 */
function findStyleEndWithoutSemicolon(
  source: Source,
  statement: TreemapClassDefStatement,
  style: Node,
): number | undefined {
  const written = textRead(source, ...style.range)
  if (
    written.trim() === "" ||
    [";", "\u2028", "\u2029"].some((character) => written.includes(character))
  )
    return undefined
  for (let index = written.length - 1; index >= 0; index--) {
    if (!isWhitespace(written[index])) break
    if (keepsStyleEndCharacter(statement.type, written[index])) return undefined
  }
  let end = style.range[1]
  while (
    end > style.range[0] &&
    isWhitespace(source.text[end - 1]) &&
    !keepsStyleEndCharacter(statement.type, source.text[end - 1]) &&
    source.text[end - 2] !== "\\"
  )
    end--
  const last = findTriviaBetween(
    source,
    style.range[0],
    lineEndOf(source, style.range[0]),
  ).at(-1)
  const endsAtDirective =
    last === undefined || (last.type === "Directive" && last.range[1] === end)
  return end < style.range[1] && endsAtDirective ? end : undefined
}

/**
 * The style of a `classDef` whose `;` the line rule ignores and that stays,
 * since an earlier `;` of the line does: the style as written, without the
 * blanks around that `;` (docs/treemap.md, Semicolons). A `;` after the
 * statement is printed with the gap. Undefined in any other case, and where
 * something follows the `;` on its line other than whitespace that CSS reads as
 * whitespace.
 */
function printStyleBeforeKeptSemicolon(
  source: Source,
  statement: TreemapClassDefStatement,
  style: Node,
): Doc | undefined {
  const semicolon = endingSemicolonOf(source, statement.range, style)
  if (
    semicolon === undefined ||
    isDroppedWithStyleLine(source, semicolon) ||
    !staysForEarlierSemicolon(source, semicolon, source.ignoredSemicolons)
  )
    return undefined
  for (
    let after = semicolon + 1;
    after < lineEndOf(source, semicolon);
    after++
  ) {
    const character = source.text[after]
    if (
      !isWhitespace(character) ||
      keepsStyleEndCharacter(statement.type, character)
    )
      return undefined
  }
  const end = findEndBeforeBlanks(source, statement, style, semicolon)
  return [
    printAsWritten(source, style.range[0], end),
    semicolon < statement.range[1] ? ";" : "",
  ]
}

/**
 * The style of a `classDef` together with what follows it, printed without the
 * trailing whitespace or `;` that `findTreemapStyleEnd` drops, including the
 * whitespace around that `;`; none where the complete suffix stays. The `;`
 * is a unit at the end of the statement, or one that the line rule ignores:
 * right after the statement, or inside its style, which then holds the
 * whitespace that follows the `;`.
 */
function findTrimmedStyleStretches(
  source: Source,
  statement: TreemapBodyItem,
  column: string,
): Atom[] {
  if (statement.type !== "TreemapClassDefStatement" || statement.style === null)
    return []
  const [start] = statement.style.range
  const end = statement.range[1]
  // The style is printed as in a statement that ends before the whitespace that
  // a character `findStyleEndTail` selects stands in.
  const tail = findStyleEndTail(source, statement)
  if (tail !== undefined) {
    const style: Atom[] = [{ start, end: tail.start }]
    normalizeTreemapStyle(source, style, statement, tail.start)
    return [
      {
        start,
        end: Math.max(end, tail.end),
        doc: [
          style[0].doc ?? printAsWritten(source, start, tail.start),
          tail.text,
        ],
      },
    ]
  }
  const kept = printStyleBeforeKeptSemicolon(source, statement, statement.style)
  if (kept !== undefined) return [{ start, end, doc: kept }]
  const styleEnd = findTreemapStyleEnd(source, statement)
  if (styleEnd === undefined) return []
  // The style is printed as in a statement without that `;` (see
  // `normalizeTreemapStyle`), so that a second formatting finds the same text.
  const { contentEnd, comments } = splitTrailingCommentLines(
    source,
    statement.style,
    styleEnd,
  )
  const style: Atom[] = [{ start, end: contentEnd }]
  normalizeTreemapStyle(source, style, statement, contentEnd)
  return [
    {
      start,
      end,
      doc: [
        style[0].doc ?? printAsWritten(source, start, contentEnd),
        ...comments.map(({ range }) => [
          hardline,
          column,
          printAsWritten(source, ...range),
        ]),
      ],
    },
  ]
}

/**
 * The comment lines at the end of a style that stand before the dropped `;`,
 * and where the text before them ends. The style holds them, and without the
 * `;` they are comment lines after the statement, so they are printed as those
 * are (docs/treemap.md, Semicolons).
 */
function splitTrailingCommentLines(
  source: Source,
  style: Node,
  styleEnd: number,
): { contentEnd: number; comments: readonly Trivia[] } {
  const comments: Trivia[] = []
  let contentEnd = styleEnd
  const found = findTriviaBetween(source, style.range[0], styleEnd)
  for (const trivia of found.toReversed()) {
    const [from, to] = trivia.range
    let lineStart = from
    while (isSpaceOrTab(source.text.charAt(lineStart - 1))) lineStart--
    // Only a comment that starts its line is a comment line.
    if (
      trivia.type !== "Comment" ||
      source.text.slice(to, contentEnd).trim() !== "" ||
      !"\r\n".includes(source.text.charAt(lineStart - 1))
    )
      break
    comments.unshift(trivia)
    contentEnd = lineStart
    // A U+2028 before the line feed stays, at the end of the style.
    while (" \t\r\n".includes(source.text.charAt(contentEnd - 1))) contentEnd--
  }
  return { contentEnd, comments }
}

/**
 * Only a trailing comment keeps whitespace before its mark. Standalone
 * comments lose their leading run, while directive interiors are not gaps
 * (diagrams/treemap.md, Comments and authored boundaries;
 * docs/treemap.md, Component newlines).
 */
export function hasTrailingIndentation(
  source: Source,
  start: number,
  end: number,
): boolean {
  let hasWhitespace = false
  for (let offset = start; offset < end;) {
    const { element, end: next } = readGapElement(source, offset)
    // A U+2028 or U+2029 that a comment line follows ends the line, as a line
    // feed does: the printer puts the comment on a line of its own.
    if (
      element.kind === "lineTerminator" ||
      (element.kind === "whitespace" && element.breaksLine)
    )
      return false
    if (element.kind === "item" && element.item.type === "Comment")
      return hasWhitespace
    if (
      element.kind === "whitespace" &&
      (source.text[offset] === " " || source.text[offset] === "\t")
    )
      hasWhitespace = true
    offset = next
  }
  return false
}

/**
 * Where a line of the body is printed to: its range, except for a title, which
 * leaves out the whitespace at its end. That whitespace is then the gap before
 * a directive or a comment that follows the title on its line, which a gap rule
 * prints as one space, as in the other diagram types.
 */
export function findTreemapPrintedEnd(
  source: Source,
  line: TreemapLine,
): number {
  const last = line.statements.at(-1)!
  if (
    last.type !== "TreemapTitleStatement" &&
    last.type !== "TreemapAccTitleStatement" &&
    last.type !== "TreemapAccDescrStatement"
  )
    return line.range[1]
  return Math.min(
    line.range[1],
    // A kept line can end before a comment line (see `findValueLineEnd`).
    findValueLineEnd(source, treemapStatementRange(last)[0]) ?? line.range[1],
    findLayoutEnd(layoutTreemapStatement(source, last, "", "")),
  )
}

/** Ordinary row components join; trivia and protected segments keep their lines. */
export function layoutTreemapStatement(
  source: Source,
  statement: TreemapBodyItem,
  column: string,
  continuationPadding: string,
): AtomLayout {
  const [start, end] = treemapStatementRange(statement)
  let layout: AtomLayout
  switch (statement.type) {
    case "TreemapTitleStatement":
    case "TreemapAccTitleStatement":
    case "TreemapAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "TreemapTitleStatement",
      )
      break
    case "TreemapAccDescrBlockStatement":
      layout = layoutCommonDescription(source, statement, treemapValueNodeTypes)
      break
    case "TreemapSection":
    case "TreemapLeaf":
    case "TreemapClassDefStatement": {
      const dropped = findTrimmedStyleStretches(source, statement, column)
      const atoms = collectAtoms(
        source,
        start,
        end,
        statement.type === "TreemapClassDefStatement"
          ? collectValueNodes(statement, treemapValueNodeTypes).filter(
              (value) => value !== statement.style || dropped.length === 0,
            )
          : treemapRowParts(statement).flatMap((part) =>
              treemapValueNodeTypes.has(part.type)
                ? [part]
                : collectValueNodes(part, treemapValueNodeTypes),
            ),
        dropped,
      )
      const rules = new Map<number, GapRule>()
      const joinedBefore = new Set<number>()
      for (const [index, atom] of atoms.entries()) {
        const previous = atoms[index - 1]
        if (previous === undefined) continue
        const token = findTokenStartingAt(source, atom.start)
        const before = findTokenStartingAt(source, previous.start)
        const space =
          statement.type === "TreemapClassDefStatement"
            ? token?.value !== ";"
            : before?.value === ":" || before?.value === ","
        if (
          token?.value !== ";" ||
          !keepsSpaceBeforeSemicolon(source, atom.start)
        )
          rules.set(atom.start, space ? "space" : "none")
        // In a `classDef`, a gap with directives joins only the line feed
        // after them (docs/treemap.md, Style gaps).
        if (
          findTriviaBetween(source, previous.end, atom.start).length === 0 ||
          (statement.type === "TreemapClassDefStatement" &&
            findLineFeedAfterDirective(source, previous.end, atom.start) !==
              undefined)
        )
          joinedBefore.add(atom.start)
      }
      layout = {
        atoms: atoms.map((atom, index) => {
          const previous = atoms[index - 1]
          // One indentation unit may already precede a native comment in
          // this gap. A second run before the separator/number rejects
          // (diagrams/treemap.md, Headers and indentation;
          // docs/treemap.md, Component newlines).
          const hasEarlierIndentation =
            previous !== undefined &&
            hasTrailingIndentation(source, previous.end, atom.start)
          // The class-style separator consumes indentation, unlike row
          // selectors and native-comment row gaps (docs/treemap.md, Style gaps).
          const styleContinuation =
            statement.type === "TreemapClassDefStatement" &&
            statement.style?.range[0] === atom.start &&
            !hasEarlierIndentation
          let writtenIndentation = column
          if (
            hasEarlierIndentation ||
            findTokenStartingAt(source, atom.start)?.value === ":::" ||
            (statement.type !== "TreemapClassDefStatement" &&
              statement.classSelector?.range[0] === atom.start)
          )
            writtenIndentation = ""
          else if (styleContinuation) writtenIndentation += continuationPadding
          if (styleContinuation)
            return {
              ...atom,
              statementPadding: continuationPadding,
              writtenIndentation,
            }
          return { ...atom, writtenIndentation }
        }),
        rules,
        outdented: new Set(),
        lineBreaks: "kept",
        joinedBefore,
      }
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown treemap item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const laidOut = layout.atoms.map((atom) =>
    layout.outdented.has(atom.start)
      ? { ...atom, writtenIndentation: column }
      : atom,
  )
  // The spaces that are added to the styles of a `classDef`, with which the
  // line rule can read its lines as joined.
  const spaced = new Set(
    statement.type === "TreemapClassDefStatement"
      ? normalizeTreemapStyle(source, [...laidOut], statement)
          .filter((edit) => edit.replacement.endsWith(" "))
          .map((edit) => edit.range[1])
      : [],
  )
  const atoms = protectSemicolonPrefixes(
    source,
    start,
    end,
    laidOut,
    undefined,
    spaced,
  )
  // mermaid.js splits the style at the commas that no backslash escapes, and
  // takes the whitespace around the name and the value of each style away
  // before it draws, except in the selector of a rule (see
  // `StyleListUse.readsRules`) and in a string that holds a `,` (see
  // `StyleListUse.keepsStringGaps`), so the styles are printed as in the other
  // diagram types (docs/treemap.md, Styles; docs/compatibility.md, Styles that
  // are drawn the same).
  if (statement.type === "TreemapClassDefStatement") {
    normalizeTreemapStyle(source, atoms, statement)
    // A `classDef` stays as written where the line that would be printed, with
    // the spaces that are added, makes mermaid.js ignore a `;` that the printer
    // keeps otherwise than its lines do (docs/treemap.md, Style gaps).
    if (
      holdsKeptSemicolon(source, start, end) &&
      spansLinesThatCannotJoin(source, start, end, {
        ignoresTrivia: true,
        spaced,
      })
    )
      return keptAsWritten(start, end)
  }
  return { ...layout, atoms }
}

/**
 * Whether the whitespace before the `;` at `semicolon` stays: the printer keeps
 * the `;`, and without the whitespace it would end an entity name
 * (docs/treemap.md, Style gaps).
 */
function keepsSpaceBeforeSemicolon(source: Source, semicolon: number): boolean {
  if (source.text[semicolon] !== ";" || isDroppedSemicolon(source, semicolon))
    return false
  let textEnd = semicolon
  while (isWhitespace(source.text[textEnd - 1])) textEnd--
  return textEnd < semicolon && endsEntityName(source, textEnd)
}

/**
 * Where the style at `range` ends without the directives at its end, and
 * without the U+2028 and U+2029 there with the whitespace around them: the
 * styles before them are printed as before any other end of a line.
 */
function findStylesEnd(source: Source, [start, end]: Range): number {
  let stylesEnd = end
  for (;;) {
    let position = stylesEnd
    let holdsSeparator = false
    while (position > start && isWhitespace(source.text[position - 1])) {
      position--
      holdsSeparator ||= "\u2028\u2029".includes(source.text[position])
    }
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined || directive.range[0] <= start)
      return holdsSeparator ? position : stylesEnd
    stylesEnd = directive.range[0]
  }
}

/**
 * Prints the style of a `classDef` in the atoms as the styles of the other
 * diagram types are printed: the whitespace around the first `:` and the `,` of
 * each style, between the words of a style, and at the end of the style are
 * set. mermaid.js splits the style at the commas that no backslash escapes, and
 * takes the whitespace around the name and the value of each style away before
 * it draws, except in the selector of a rule and in a string that holds a `,`,
 * which stays as written (docs/treemap.md, Styles; docs/compatibility.md,
 * Styles that are drawn the same). A style stays as written where it holds a
 * comment or a directive, or a `;` that stays on a line where the line rule may
 * read it, since a second formatting must find the same. `styleEnd` is where
 * the style ends before a dropped suffix (see `findTrimmedStyleStretches`), so
 * that the whitespace and the `;` that are dropped decide nothing.
 */
function normalizeTreemapStyle(
  source: Source,
  atoms: Atom[],
  statement: TreemapClassDefStatement,
  styleEnd = statement.style?.range[1],
): readonly TextEdit[] {
  const { style } = statement
  if (style === null || styleEnd === undefined) return []
  // A directive at the end of the style is no part of the styles. The tree
  // holds one in the style where something follows it, as a `;` does.
  const stylesEnd = findStylesEnd(source, style.range)
  const range: Range = [style.range[0], Math.min(styleEnd, stylesEnd)]
  // A `;` that stays matters only where the line rule ignores one of the line.
  if (
    (holdsKeptSemicolon(source, ...range) &&
      mayIgnoreKeptSemicolon(
        source,
        lineStartOf(source, range[0]),
        lineEndOf(source, range[1]),
      )) ||
    findTriviaBetween(source, ...range).length > 0
  )
    return []
  return normalizeStyleList(
    source,
    atoms,
    {
      type: statement.type,
      range: [statement.range[0], styleEnd],
      styles: [{ ...style, range }],
    },
    {
      escapesComma: true,
      collapsesWordGaps: true,
      joinsFormFeeds: true,
      trimsEnd: !keepsSpaceBeforeSemicolon(
        source,
        skipBlanks(source, range[1], statement.range[1] + 1),
      ),
      readsRules: true,
      keepsStringGaps: true,
      formatsBesideDirectiveOrSemicolon: true,
    },
  )
}
