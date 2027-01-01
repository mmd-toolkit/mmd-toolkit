import type {
  KanbanClassStatement,
  KanbanIconStatement,
  KanbanNode,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import {
  findLeadingDirectives,
  findNodeLineEnd,
  findNodeLineStart,
  findNodeLineTextStart,
  isCommentEnd,
} from "./indentation-lines.ts"
import type { LeadingDirectives } from "./indentation-lines.ts"
import { isSpaceOrTab } from "./source.ts"
import type { AtomLayout } from "./atoms.ts"
import { findIndentationStart } from "./kept-lines.ts"
import { expectToken, keptAsWritten, printWithEdits } from "./layout.ts"
import { keptWithDirectiveEnd } from "./statement-rules.ts"
import type { TextEdit } from "./layout.ts"
import {
  isPlainLine,
  printShapeText,
  printDecoration,
  joinDecorationWords,
  collectDecorationWordEdits,
  collectIconWordEdits,
  joinDecorationLines,
  trimBlanksEnd,
} from "./padded-text.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findFirstIndex,
  findTokenStartingAt,
  findTriviaBetween,
  isWhitespace,
  textRead,
} from "./source.ts"
import { printedStretch } from "./spelling.ts"

/** The leaves printed as written (docs/kanban.md, Labels and Data blocks). */
export const kanbanValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "KanbanLiteral",
  "KanbanLabel",
  "KanbanDataBlock",
])

/**
 * A node or decoration, with the extent of its printed line and what decides
 * its indentation (docs/kanban.md, Indentation).
 */
export interface KanbanLine {
  /** The node, icon line, or class line that the line prints. */
  readonly node: KanbanNode | KanbanIconStatement | KanbanClassStatement
  readonly range: Range
  /**
   * The step of its indentation: 1 for a section, 2 for an item, and that of
   * its node for an icon or a class line.
   */
  readonly depth: 1 | 2
  /**
   * The number of characters of its indentation that the gap before it
   * prints as written: 1 for the U+2028 or U+2029 that ends a diagram comment
   * on the line before, which counts as indentation, and 0 otherwise.
   */
  readonly separatorWidth: 0 | 1
  /**
   * For an inline-directive line, the directives that stand before its text
   * on its line, after any comment region that mermaid.js removes before it
   * (see `findNodeLineTextStart`), and the whitespace after each of them,
   * which is indentation too; null for any other line.
   */
  readonly leading: LeadingDirectives | null
  /**
   * For a class line with no directive on it, the text after its `:::`; null
   * for any other line, a class line with a directive included, which is
   * printed as written.
   */
  readonly cssClass: Node | null
}

/** The lines of each board, found once per source. */
const linesBySource = new WeakMap<Source, readonly KanbanLine[]>()

/**
 * Reads columns from body and cards from children, preserving decorations in
 * source order (ast/kanban.md, KanbanDiagram; docs/kanban.md, Nodes one per
 * line). Node ranges include descendants and decorations, so printed ends use
 * the last data block, shape, or id instead. A decoration uses its node's depth.
 */
export function kanbanLines(source: Source): readonly KanbanLine[] {
  const cached = linesBySource.get(source)
  if (cached !== undefined) return cached
  const { body: diagram } = source.root
  if (diagram.type !== "KanbanDiagram") {
    throw new Error("prettier-plugin-mmd: a kanban printer for another diagram")
  }
  const headerEnd = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  ).range[1]
  const lines: KanbanLine[] = []
  for (const node of diagram.body) {
    addNode(node, 1)
    for (const card of node.children) addNode(card, 2)
  }
  linesBySource.set(source, lines)
  return lines

  /** A node's decorations precede its cards and retain the node's role. */
  function addNode(node: KanbanNode, depth: 1 | 2): void {
    lines.push(lineOf(node, depth))
    for (const decoration of node.decorations)
      lines.push(lineOf(decoration, depth))
  }

  /**
   * Keeps an inline-directive line whole, from its first directive or node
   * through its end. On the header line, only the post-header suffix moves
   * (docs/kanban.md, Header and Directives).
   */
  function lineOf(
    node: KanbanNode | KanbanIconStatement | KanbanClassStatement,
    depth: 1 | 2,
  ): KanbanLine {
    const end =
      node.type === "KanbanNode"
        ? (node.data.at(-1) ?? node.shape ?? node.id ?? node).range[1]
        : node.range[1]
    const start = Math.max(headerEnd, findNodeLineStart(source, node.range[0]))
    const separatorWidth = isCommentEnd(source, start) ? 1 : 0
    const lineEnd = findNodeLineEnd(source, end)
    const textStart = findNodeLineTextStart(source, node.range[0])
    const directives = findTriviaBetween(source, textStart, lineEnd).filter(
      (item) => item.type === "Directive",
    )
    if (directives.length === 0) {
      return {
        node,
        range: [node.range[0], end],
        depth,
        separatorWidth,
        leading: null,
        cssClass: node.type === "KanbanClassStatement" ? node.cssClass : null,
      }
    }
    let content = textStart
    while (content < node.range[0] && isWhitespace(source.text[content]))
      content++
    return {
      node,
      range: [content, lineEnd],
      depth,
      separatorWidth,
      leading: findLeadingDirectives(source, content, node.range[0]),
      cssClass: null,
    }
  }
}

/**
 * Every character inside a node, decoration, or opaque suffix is retained,
 * except the line breaks of an icon (see `printKanbanText`) and the spaces and
 * tabs of the text of a class line with no directive: those at its ends go, and
 * a run between two words is one space, since the class text is only a list of
 * class names, so ` hot ` and `hot` name the same class (docs/kanban.md, Icons
 * and classes). A class of only whitespace is printed as one space. The spaces
 * and tabs of the text of an icon are printed the same way (see
 * `printKanbanText`). The id of a card is read with the whitespace at its end,
 * which the `id` of the card in the SVG holds, so the whitespace in the id of a
 * card stays as written, as the whitespace in the id of a column does
 * (docs/kanban.md, Trailing whitespace).
 */
export function layoutKanbanLine(source: Source, line: KanbanLine): AtomLayout {
  const start = line.leading?.textStart ?? line.range[0]
  // The spaces before comments are added after the rest of the line, so that
  // the atom of the data blocks stays one that they can be formatted in.
  return addEdits(
    source,
    layoutKanbanText(source, line, start),
    collectCommentSpaces(source, [start, line.range[1]]),
  )
}

/** `layout` with `edits` too, each of which inserts text. */
function addEdits(
  source: Source,
  layout: AtomLayout,
  edits: readonly TextEdit[],
): AtomLayout {
  const atoms = [...layout.atoms]
  for (const edit of edits) {
    const [at] = edit.range
    const index = atoms.findIndex((atom) => atom.start <= at && at <= atom.end)
    const atom = atoms[index]
    if (atom.doc === undefined) {
      const before = { ...atom, end: at }
      const after = { start: at, end: atom.end, edits: [edit] }
      const doc = printWithEdits(source, [at, atom.end], [edit])
      atoms.splice(index, 1, before, { ...after, doc })
    } else if (atom.edits !== undefined) {
      const all = [...atom.edits, edit].sort((a, b) => a.range[0] - b.range[0])
      const doc = printWithEdits(source, [atom.start, atom.end], all)
      atoms[index] = { ...atom, doc, edits: all }
    }
  }
  return { ...layout, atoms }
}

/** The layout of the line of `line` from `start` on, but for comment spaces. */
function layoutKanbanText(
  source: Source,
  line: KanbanLine,
  start: number,
): AtomLayout {
  const wordEdits = collectKanbanWordEdits(source, line)
  const { cssClass } = line
  if (cssClass === null) {
    const printed = printKanbanText(source, line)
    if (printed === undefined) {
      // The id of a column or of a card with a bare id is read with the
      // whitespace at its end, which the figure depends on (see
      // `printKanbanText`), so only a line whose text does not end with such
      // an id prints the end of its text.
      const end = findPrintedEnd(source, line)
      if (holdsBareId(line.node)) return keptAsWritten(start, end)
      if (!holdsOpenDirective(source, [start, line.range[1]])) {
        return keptWithDirectiveEnd(source, start, end, "oneSpace", wordEdits)
      }
      // A directive that is not closed takes the rest of the text: its
      // spaces and tabs at the end of the line go (docs/kanban.md, Final
      // newline).
      return keptWithDirectiveEnd(
        source,
        start,
        line.range[1],
        "kept",
        wordEdits,
      )
    }
    return {
      atoms: [{ start, end: line.range[1], doc: printed }],
      rules: new Map(),
      outdented: new Set(),
      lineBreaks: "kept",
    }
  }
  const written = source.text.slice(...cssClass.range)
  // A class of whitespace only draws as one space does (docs/kanban.md, Icons
  // and classes); a line separator stays.
  const blank =
    written.trim() === "" &&
    !written.includes("\u2028") &&
    !written.includes("\u2029")
  const text = blank ? " " : joinDecorationWords(written)
  if (text === written) {
    return keptWithDirectiveEnd(source, start, line.range[1])
  }
  // A class of spaces and tabs only is printed as one space: the grammar
  // rejects an empty class (docs/kanban.md, Icons and classes).
  return {
    atoms: [{ start, end: line.range[1], doc: [":::", text] }],
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * One space before each comment in `[from, to)` that touches a closed
 * directive: a line with such a directive stays as written, so no gap of the
 * line gives the space (docs/kanban.md, Comments). A directive that holds a
 * U+2028 or a U+2029 is left as it is, since the comment can belong to it.
 */
function collectCommentSpaces(
  source: Source,
  [from, to]: Range,
): readonly TextEdit[] {
  const { comments, directives } = source.root
  const edits: TextEdit[] = []
  for (
    let index = findFirstIndex(directives, (item) => item.range[0] >= from);
    index < directives.length && directives[index].range[1] < to;
    index++
  ) {
    const directive = directives[index]
    const end = directive.range[1]
    const text = source.text.slice(...directive.range)
    const comment =
      comments[findFirstIndex(comments, (item) => item.range[0] >= end)]
    if (
      directive.closed &&
      !text.includes("\u2028") &&
      !text.includes("\u2029") &&
      comment?.range[0] === end
    ) {
      edits.push({ range: [end, end], replacement: " " })
    }
  }
  return edits
}

/**
 * The edits of the words of an icon or a class line that stays otherwise. On a
 * class line that no directive stands before, they also space the directives
 * before the first word of the class.
 */
function collectKanbanWordEdits(
  source: Source,
  { node, leading }: KanbanLine,
): readonly TextEdit[] {
  if (node.type === "KanbanIconStatement")
    return collectIconWordEdits(source, node.icon.range)
  if (node.type === "KanbanClassStatement") {
    // A class of spaces and tabs only is one space here too (see
    // `layoutKanbanText`). With another character it stays as written, as that
    // character does after a directive (docs/kanban.md, Trailing whitespace).
    if ([...source.text.slice(...node.cssClass.range)].every(isSpaceOrTab))
      return [{ range: node.cssClass.range, replacement: " " }]
    const words = collectDecorationWordEdits(source, node.cssClass.range)
    return (leading?.directives.length ?? 0) === 0
      ? [
          ...collectSpacesBeforeLeadingDirectives(source, node.cssClass.range),
          ...words,
        ]
      : words
  }
  return []
}

/**
 * One space for the spaces and tabs before each directive that stands before
 * the first word of the class at `[from, to)`, as on a mindmap class line
 * (docs/kanban.md, Icons and classes). None where no word follows: the
 * directives then end the line, which has a rule of its own.
 */
function collectSpacesBeforeLeadingDirectives(
  source: Source,
  [from, to]: Range,
): readonly TextEdit[] {
  const edits: TextEdit[] = []
  let offset = from
  while (offset < to) {
    const directive = findClosedDirectiveRangeStartingAt(source, offset)
    if (directive === undefined) {
      if (!isWhitespace(source.text[offset])) return edits
      offset++
      continue
    }
    let start = offset
    while (start > from && isSpaceOrTab(source.text[start - 1])) start--
    if (start < offset && source.text.slice(start, offset) !== " ")
      edits.push({ range: [start, offset], replacement: " " })
    offset = directive[1]
  }
  return []
}

/**
 * Where the printed line ends: before the spaces and tabs at the end of a line
 * that holds a comment or that ends in a shape, a data block, or an icon, and
 * of a class line where they follow no other whitespace, since a class is a
 * list of names; at the end of the line otherwise. An id with no shape can go
 * on after a comment that it holds, over a U+2028, and the spaces at its end
 * are drawn.
 */
export function findPrintedEnd(source: Source, line: KanbanLine): number {
  const { node, range } = line
  const end = range[0] + trimBlanksEnd(source.text.slice(...range)).length
  const endsNode =
    node.type === "KanbanIconStatement"
      ? node.range[1] === end
      : node.type === "KanbanNode" &&
        (node.data.at(-1) ?? node.shape)?.range[1] === end
  const endsClass =
    node.type === "KanbanClassStatement" &&
    !isWhitespace(source.text.charAt(end - 1)) &&
    // Spaces and tabs right after `:::` are the whole name of the class.
    !(
      end === node.cssClass.range[0] &&
      source.text.startsWith(":::", end - ":::".length)
    )
  const last = findTriviaBetween(source, ...range).at(-1)
  const endsWithComment =
    last?.type === "Comment" && (last.range[1] >= end || !holdsBareId(node))
  return endsNode || endsClass || endsWithComment ? end : range[1]
}

/** Whether a directive that starts in `[from, to)` is not closed. */
function holdsOpenDirective(source: Source, [from, to]: Range): boolean {
  const { directives } = source.root
  const first = findFirstIndex(directives, ({ range }) => range[0] >= from)
  const after = findFirstIndex(directives, ({ range }) => range[0] >= to)
  return directives.slice(first, after).some((directive) => !directive.closed)
}

/**
 * Whether the node is a card or a column whose text is its id alone, with no
 * shape and no data block after it: the id then runs to the end of the line.
 */
function holdsBareId(node: KanbanLine["node"]): boolean {
  return (
    node.type === "KanbanNode" &&
    node.id !== null &&
    node.shape === null &&
    node.data.length === 0
  )
}

/**
 * The text of a line of a card, a column, or an icon without the spaces and
 * tabs at the ends of its icon, which mermaid.js keeps in the Db and draws
 * without (docs/compatibility.md, Mindmap texts that are drawn the same). The
 * label of a shape stays as written except for a label of nothing but
 * whitespace (see `printShapeText`), since the padding of a label is drawn once
 * the label reaches its maximum width. Undefined where the line stays as
 * written: a line that starts with a directive, one over lines other than an
 * icon whose lines can be joined (see `holdsJoinableLines`), one with a
 * comment or a directive on the same printed line, a node with a data block, a
 * bare id or a shape alone, and the texts that `printDecoration` leaves. The id
 * of a card and of a column stays as written, with the whitespace before its
 * shape and at its end: mermaid.js tells two columns apart by it, so `todo [A]`
 * and `todo[B]` are two columns, and not once the space is gone, and the `id`
 * of the node of a card in the SVG holds it.
 */
function printKanbanText(source: Source, line: KanbanLine): string | undefined {
  const { node } = line
  if (line.leading !== null) return undefined
  if (node.type === "KanbanIconStatement") {
    const joined = joinDecorationLines(source, node.range, node.icon.range)
    if (joined !== undefined) return joined
  }
  if (!isPlainLine(source, ...line.range)) return undefined
  if (node.type === "KanbanIconStatement")
    return printedStretch(
      source,
      node.range[0],
      node.range[1],
      printDecoration(source, node.range, node.icon.range),
    )
  if (node.type === "KanbanClassStatement" || node.data.length > 0)
    return undefined
  const { id, shape } = node
  // A shape alone takes its id from the label, so a blank label stays as
  // written: with one space, two columns can get one id (docs/kanban.md,
  // Labels). Such a node has no other text to print anew.
  if (shape === null || id === null) return undefined
  // The text runs to the shape: a `;` that the line rule ignores between them
  // stays, as every `;` of a line does (docs/kanban.md, Semicolons).
  const text = source.text.slice(id.range[0], shape.range[0])
  return text + printShapeText(source, shape)
}

/**
 * Protects complete gaps with blank/comment runs after a diagram comment, or
 * its Unicode ending (diagrams/kanban.md, Comments; docs/kanban.md, Blank
 * lines and Whitespace characters). Common comment lines alone use ordinary
 * alignment. No value or data text is scanned here: bounds delimit a gap.
 * Returns where the text that is kept as written stops: before the
 * indentation of the statement that follows, which the printer decides, after
 * the U+2028 or U+2029 that ends a diagram comment when that is the last
 * thing before it; or, at the end of the board, after the last character
 * that is no whitespace or separator, since the output ends with one line break
 * (docs/kanban.md, Final newline). Undefined
 * for a gap that is formatted as usual. The indentation of the statement that
 * follows is whitespace other than a line feed and a separator that ends a
 * diagram comment (see `findIndentationStart`).
 */
export function findKeptGapEnd(
  source: Source,
  start: number,
  end: number,
  beforeStatement: boolean,
): number | undefined {
  const keptEnd = beforeStatement
    ? findIndentationStart(
        start,
        end,
        (offset) =>
          isWhitespace(source.text[offset]) &&
          source.text[offset] !== "\n" &&
          !isCommentEnd(source, offset),
      )
    : findEndOfWrittenText(source, start, end)
  return holdsKeptGap(source, start, end, keptEnd) ? keptEnd : undefined
}

/**
 * Where the last line that holds more than whitespace ends in the gap at the
 * end of a board, without the spaces, tabs, and separators at its end, or the
 * end of the gap where a directive that is not closed reaches it, whose ending
 * the line of the directive decides.
 */
function findEndOfWrittenText(
  source: Source,
  start: number,
  end: number,
): number {
  if (source.root.directives.at(-1)?.closed === false) return end
  let position = end
  while (position > start && isWhitespace(source.text[position - 1])) position--
  const lineFeed = source.text.indexOf("\n", position)
  let lineEnd = lineFeed === -1 || lineFeed > end ? end : lineFeed
  while (
    lineEnd > position &&
    [" ", "\t", "\r", "\u2028", "\u2029"].includes(source.text[lineEnd - 1])
  )
    lineEnd--
  return lineEnd
}

/**
 * Whether the gap holds a diagram comment that makes it a kept gap, by what
 * follows the comment up to `keptEnd`, where the text that is kept stops.
 */
function holdsKeptGap(
  source: Source,
  start: number,
  end: number,
  keptEnd: number,
): boolean {
  // A kept stretch may already have printed the comment's final selected
  // semicolon. Its separator still belongs to this gap (docs/kanban.md,
  // Blank lines and Whitespace characters).
  if (isCommentEnd(source, start)) return true
  const all = source.root.comments
  const comments = all
    .slice(
      findFirstIndex(all, (comment) => comment.range[1] >= start),
      findFirstIndex(all, (comment) => comment.range[1] > end),
    )
    .filter((comment) => textRead(source, ...comment.range) !== "")
  for (const comment of comments) {
    const after = textRead(source, comment.range[1], keptEnd)
    if (after.includes("\u2028") || after.includes("\u2029")) return true
    if (comments.some((next) => next.range[0] >= comment.range[1])) return true
    const lines = after.split("\n")
    if (lines.slice(1, -1).some((line) => line.trim() === "")) return true
  }
  return false
}
