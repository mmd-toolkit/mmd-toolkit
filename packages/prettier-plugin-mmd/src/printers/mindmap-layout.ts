import { appendItems } from "./collections.ts"
import type {
  MindmapClassStatement,
  MindmapDiagram,
  MindmapIconStatement,
  MindmapNode,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { AtomLayout } from "./atoms.ts"
import { holdsReadableClassText } from "./attribute-selectors.ts"
import {
  findLeadingDirectives,
  findNodeLineTextStart,
} from "./indentation-lines.ts"
import {
  includesLineSeparator,
  readRunOnItsLine,
  takesSpaceBetweenDirectives,
} from "./gap.ts"
import { changesIgnoredSemicolonsWithout } from "./kept-lines.ts"
import {
  type TextEdit,
  expectToken,
  isLineBreak,
  keptAsWritten,
} from "./layout.ts"
import {
  isPlainLine,
  joinDecorationLines,
  printShapeText,
  trimBlanksEnd,
  withoutIgnoredSemicolonsEnd,
  printDecoration,
  collectDecorationWordEdits,
  collectIconWordEdits,
} from "./padded-text.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findTokenStartingAt,
  findTriviaBetween,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import { printedStretch } from "./spelling.ts"
import {
  endsWithDirectives,
  keptWithDirectiveEnd,
  keptWithEdits,
} from "./statement-rules.ts"

/**
 * The node types of a mindmap whose text is a value, printed as written: the
 * text of a node, an icon, and a class, and the label of a shape. They have
 * no child fields; `tests/value-nodes.test.ts` checks that every other such
 * node type is left out on purpose.
 */
export const mindmapValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "MindmapLiteral",
  "MindmapLabel",
])

/**
 * A line of a mindmap: a node, or an icon or a class line that decorates the
 * node before it. The tree nests the nodes by their indentation, and a node
 * holds its children; the printer prints the lines one after the other, in
 * source order, each at an indentation of its own.
 */
export type MindmapLine =
  MindmapNode | MindmapIconStatement | MindmapClassStatement

/** A node with a shape. */
type MindmapNodeWithShape = MindmapNode & {
  readonly shape: NonNullable<MindmapNode["shape"]>
}

/** Whether a node has a shape. */
function hasShape(node: MindmapNode): node is MindmapNodeWithShape {
  return node.shape !== null
}

/**
 * The lines of a mindmap in source order: each node, then its icon and class
 * lines, then its children, as the tree holds them.
 */
export function flattenMindmap(diagram: MindmapDiagram): MindmapLine[] {
  const lines: MindmapLine[] = []

  /** Adds a node, its decorations, and the nodes below it. */
  function addNode(node: MindmapNode): void {
    lines.push(node)
    appendItems(lines, node.decorations)
    for (const child of node.children) addNode(child)
  }

  if (diagram.root !== null) addNode(diagram.root)
  return lines
}

/**
 * The indentation of each line beyond the root's, in characters: the
 * indentation of a node minus that of the root, which is the level of the
 * node in the Db, and the indentation of its node for an icon or a class line
 * (docs/mindmap.md, Indentation). The indentation of the root itself is no
 * part of the Db. Where no child of a node has a node below it, the children
 * stand one level of `levelWidth` characters deeper than the node: the line to
 * a child is as thick as the indentation of its parent sets, not of the child.
 * A child that stands after a directive on its line keeps its width, which
 * counts the whitespace after the directive, and so do its siblings.
 */
export function findIndentationSteps(
  source: Source,
  diagram: MindmapDiagram,
  levelWidth: number,
): ReadonlyMap<MindmapLine, number> {
  const steps = new Map<MindmapLine, number>()
  const { root } = diagram
  if (root === null) return steps
  const leadingRuns = findLeadingDirectiveRuns(source)

  /** Adds the steps of a node, its decorations, and the nodes below it. */
  function addNode(node: MindmapNode, step: number, rootIndent: number): void {
    steps.set(node, step)
    for (const decoration of node.decorations) steps.set(decoration, step)
    const isLeafGroup = node.children.every(
      (child) => child.children.length === 0 && !leadingRuns.has(child),
    )
    for (const child of node.children)
      addNode(
        child,
        isLeafGroup ? step + levelWidth : child.indent - rootIndent,
        rootIndent,
      )
  }

  addNode(root, 0, root.indent)
  return steps
}

/**
 * Where the printed text of a line ends: at the end of the shape, or of the
 * node text for a node without a shape, and at the end of an icon or a class
 * line. The range of a node reaches the end of the nodes below it.
 */
export function findMindmapPrintedEnd(line: MindmapLine): number {
  if (line.type !== "MindmapNode") return line.range[1]
  return line.shape?.range[1] ?? line.id?.range[1] ?? line.range[1]
}

/**
 * The blanks at the end of a class line that ends at `end`, where only
 * directives follow it and a U+2028 or U+2029 stands before them: the gap is
 * printed as a space, which takes the place of the blanks (docs/mindmap.md,
 * Directives).
 */
function findBlanksBeforeSpacedDirectives(
  source: Source,
  end: number,
): Range | undefined {
  const run = readRunOnItsLine(source, end)
  if (
    !run?.printsOnlyAbsentItems ||
    !includesLineSeparator(source.text.slice(end, run.range[0]))
  )
    return undefined
  let start = end
  while (isSpaceOrTab(source.text[start - 1])) start--
  return start < end ? [start, end] : undefined
}

/**
 * The layout of a line: its text from its start to its printed end, without
 * the whitespace that is not drawn (see `printMindmapText`), and as written
 * where that does not apply. A node without a shape stays as written whole,
 * with the whitespace at its end and before and after a directive that ends
 * it: that whitespace is part of the text, which is drawn once it reaches its
 * maximum width (docs/mindmap.md, Node text and Directives). A shape, a
 * markdown string, and an icon may go over lines, with the whitespace at the
 * start of the later lines part of the text (docs/mindmap.md, Node text and
 * Multi-line texts).
 */
export function layoutMindmapLine(
  source: Source,
  line: MindmapLine,
): AtomLayout {
  const end = findMindmapPrintedEnd(line)
  if (line.type === "MindmapNode" && !hasShape(line))
    return keptAsWritten(line.range[0], end)
  const printed = printMindmapText(source, line, end)
  if (printed === undefined) {
    // The text of a class runs to the end of the line, so the whitespace around
    // a directive that ends the line is part of the attribute too.
    const wordEdits =
      line.type === "MindmapNode" || holdsReadableClassText(source, line)
        ? []
        : line.type === "MindmapIconStatement"
          ? collectIconWordEdits(source, line.icon.range)
          : collectDecorationWordEdits(source, line.cssClass.range)
    if (line.type === "MindmapClassStatement") {
      if (holdsReadableClassText(source, line))
        return keptAsWritten(line.range[0], end)
      // Where the directives do not end the text for `keptWithDirectiveEnd`
      // (a U+3000 after them, a U+2028 in one), the spaces and tabs are still
      // only whitespace of the `class` attribute.
      const spaces = endsWithDirectives(source, [line.range[0], end])
        ? []
        : collectClassSpaceEdits(source, [line.range[0], end])
      const blanks = findBlanksBeforeSpacedDirectives(source, end)
      const removed =
        blanks === undefined ? [] : [{ range: blanks, replacement: "" }]
      // All at once, so that a second formatting finds nothing left.
      const added = [...spaces, ...removed]
      const edits = [
        ...wordEdits.filter((word) =>
          added.every(
            (edit) =>
              word.range[1] <= edit.range[0] || word.range[0] >= edit.range[1],
          ),
        ),
        ...added,
      ].sort((a, b) => a.range[0] - b.range[0])
      return spaces.length > 0
        ? keptWithEdits(source, line.range[0], end, edits)
        : keptWithDirectiveEnd(source, line.range[0], end, "kept", edits)
    }
    return keptWithDirectiveEnd(source, line.range[0], end, "kept", wordEdits)
  }
  return {
    atoms: [{ start: line.range[0], end, doc: printed }],
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * One space for the spaces and tabs before the first directive of a class
 * line, and nothing for those at its end. None where the line holds no
 * directive, or one that takes the whitespace at the end of the line, as one
 * that is not closed does (docs/mindmap.md, Directives).
 */
function collectClassSpaceEdits(source: Source, [from, to]: Range): TextEdit[] {
  const directives = findTriviaBetween(source, from, to).filter(
    (item) => item.type === "Directive",
  )
  // The range of a line with no whitespace at its end stops before the
  // directive that ends it.
  const first =
    directives[0] ??
    findTriviaBetween(source, to, to + 1).find(
      (item) =>
        item.type === "Directive" && item.range[0] === to && item.closed,
    )
  const textEnd = from + trimBlanksEnd(source.text.slice(from, to)).length
  if (first === undefined || directives.some((item) => item.range[1] > textEnd))
    return []
  const edits: TextEdit[] = []
  const gapStart =
    from + trimBlanksEnd(source.text.slice(from, first.range[0])).length
  if (
    gapStart < first.range[0] &&
    source.text.slice(gapStart, first.range[0]) !== " "
  )
    edits.push({ range: [gapStart, first.range[0]], replacement: " " })
  // The printed end can stop before a directive of the line, which the spaces
  // then stand in front of.
  if (
    textEnd < to &&
    (to === source.text.length || isLineBreak(source.text[to]))
  )
    edits.push({ range: [textEnd, to], replacement: "" })
  return edits
}

/**
 * The text of a line of an icon, a class, or a node with a shape, printed
 * without the whitespace that mermaid.js keeps in the Db and does not draw
 * (docs/compatibility.md, Mindmap texts that are drawn the same): the spaces
 * and tabs at the ends of an icon and of a class, their runs between words,
 * and the whitespace between
 * the node text and its shape, which goes with the node text. The text of the
 * shape stays as written except for a text of nothing but whitespace (see
 * `printShapeText`). Undefined where the line stays as written: a line over
 * lines, one with a comment or a directive on the same printed line, and the
 * texts that `printDecoration` leaves.
 */
function printMindmapText(
  source: Source,
  line: MindmapNodeWithShape | MindmapIconStatement | MindmapClassStatement,
  end: number,
): string | undefined {
  if (
    line.type === "MindmapIconStatement" &&
    !holdsReadableClassText(source, line)
  ) {
    const joined = joinDecorationLines(source, line.range, line.icon.range)
    if (joined !== undefined) return joined
  }
  if (!isPlainLine(source, line.range[0], end)) return undefined
  // The text of a class is the value of a `class` attribute in every version
  // that counts, and the text of an icon is in 10.9.8 and 11.7.0. The CSS of
  // the diagram can read the whitespace in it (docs/compatibility.md, Class
  // texts that CSS can read).
  if (holdsReadableClassText(source, line)) return undefined
  if (line.type === "MindmapIconStatement") {
    return printedStretch(
      source,
      line.range[0],
      line.range[1],
      printDecoration(source, line.range, line.icon.range),
    )
  }
  if (line.type === "MindmapClassStatement")
    return printDecoration(source, line.range, line.cssClass.range)
  const { id, shape } = line
  const name =
    id === null
      ? ""
      : trimBlanksEnd(nodeTextBeforeShape(source, id.range, shape.range))
  const text = printShapeText(source, shape)
  return name + (startsAnotherUnit(name, text) ? " " : "") + text
}

/**
 * Whether the text of a node, written against its shape, starts another unit
 * than a node text: `::icon(` in any case starts an icon line, and `-)` is an
 * opener, so a node `::icon` keeps one space before a `(`, and a node `-` one
 * before a `)` (docs/mindmap.md, Node text).
 */
function startsAnotherUnit(name: string, shape: string): boolean {
  const written = (name + shape).toLowerCase()
  return (
    name !== "" && (written.startsWith("::icon(") || written.startsWith("-)"))
  )
}

/**
 * The text of a node up to its shape. A `;` that the line rule ignores between
 * the text and the shape is left out with the whitespace around it, as
 * mermaid.js removes it, except where the rule would then ignore another `;` of
 * the line, which would change the text that mermaid.js reads: there the `;`
 * stays, touching the text (docs/mindmap.md, Node text).
 */
function nodeTextBeforeShape(source: Source, id: Range, shape: Range): string {
  for (let offset = id[0]; offset < shape[0]; offset++) {
    if (
      source.ignoredSemicolons.has(offset) &&
      changesIgnoredSemicolonsWithout(source, offset)
    )
      return (
        trimBlanksEnd(source.text.slice(id[0], offset)) +
        source.text.slice(offset, shape[0])
      )
  }
  return withoutIgnoredSemicolonsEnd(source, id)
}

/**
 * The directives that start the line of a node, and the whitespace after them.
 * The indentation of a node is all the whitespace before its text in the text
 * without its directives, the whitespace after a directive too
 * (diagrams/mindmap.md, Whitespace and lines).
 */
export interface LeadingDirectiveRun {
  /** Where the first directive starts: the printed line starts there. */
  readonly start: number
  /**
   * The number of whitespace characters between the first directive and the
   * text in the printed line, which are indentation; the directives are not
   * counted.
   */
  readonly whitespaceAfter: number
  /**
   * How many characters wider the indentation of the line prints than it is
   * written, by the spaces of `replacements`.
   */
  readonly widening: number
  /**
   * The spaces printed before directives that touch each other, and the
   * whitespace before the text that they take the place of
   * (docs/compatibility.md, Directives that touch each other).
   */
  readonly replacements: readonly {
    readonly range: Range
    readonly text: string
  }[]
  /**
   * The whitespace characters after the directives that the printer writes as
   * it writes those of an indentation, each by its offset, in source order.
   * `separatesDirectives` marks one that is all that stands between two
   * directives.
   */
  readonly indentationCharacters: readonly {
    readonly offset: number
    readonly separatesDirectives: boolean
  }[]
}

const leadingDirectiveRunsBySource = new WeakMap<
  Source,
  ReadonlyMap<MindmapLine, LeadingDirectiveRun>
>()

/**
 * The lines of a mindmap that start with a directive: only whitespace and
 * directives lie before their text on their line, which starts at a line feed
 * or at a U+2028 or U+2029 that ends a diagram comment (see
 * `findNodeLineStart`; docs/mindmap.md, Line separators). Such a line is
 * printed as written from its first directive, and the whitespace before the
 * directive and the characters of the whitespace after each one are the
 * printer's (docs/mindmap.md, Directives). Found once per source.
 */
export function findLeadingDirectiveRuns(
  source: Source,
): ReadonlyMap<MindmapLine, LeadingDirectiveRun> {
  const cached = leadingDirectiveRunsBySource.get(source)
  if (cached !== undefined) return cached
  const runs = new Map<MindmapLine, LeadingDirectiveRun>()
  for (const line of flattenMindmap(mindmapOf(source))) {
    const run = findLeadingDirectiveRun(source, line)
    if (run !== null) runs.set(line, run)
  }
  leadingDirectiveRunsBySource.set(source, runs)
  return runs
}

/**
 * The directives that start the line of a node, or null for any other line.
 * With `startsPrintedLine`, they start the printed line also where the source
 * has the header keyword before them, as those of a root that leaves that line.
 */
export function findLeadingDirectiveRun(
  source: Source,
  line: MindmapLine,
  startsPrintedLine = false,
): LeadingDirectiveRun | null {
  // The root may stand on the line of the header, whose text starts after the
  // keyword.
  const keyword = expectToken(
    findTokenStartingAt(source, mindmapOf(source).range[0]),
    "the header keyword",
  )
  let content = Math.max(
    findNodeLineTextStart(source, line.range[0]),
    keyword.range[1],
  )
  while (content < line.range[0] && isWhitespace(source.text[content])) {
    content++
  }
  const { directives, gaps } = findLeadingDirectives(
    source,
    content,
    line.range[0],
  )
  if (directives.length === 0 || directives[0][0] !== content) return null
  // A root that stays on the line of the header does not start that line.
  const startsLine =
    startsPrintedLine ||
    findNodeLineTextStart(source, line.range[0]) >= keyword.range[1]
  let whitespaceAfter = 0
  let writtenAfter = 0
  const replacements: { range: Range; text: string }[] = []
  const kept: { offset: number; separatesDirectives: boolean }[] = []
  const last = directives.length - 1
  for (const [index, directive] of directives.entries()) {
    const gapEnd = directive[1] + gaps[index]
    for (let offset = directive[1]; offset < gapEnd; offset++) {
      if (!isWhitespace(source.text[offset])) return null
    }
    // One space stands after each closed directive of a line that starts with
    // one (rule 1 of docs/printed-form.md); between two that touch, where
    // `takesSpaceBetweenDirectives`.
    const next = directives[index + 1]
    const spaced =
      findClosedDirectiveRangeStartingAt(source, directive[0]) !== undefined &&
      ((startsLine && (gaps[index] > 0 || next === undefined)) ||
        (next !== undefined &&
          takesSpaceBetweenDirectives(source, next[0], startsPrintedLine)))
    if (spaced) {
      if (source.text.slice(directive[1], gapEnd) !== " ")
        replacements.push({ range: [directive[1], gapEnd], text: " " })
    } else {
      const separatesDirectives = index < last && gaps[index] === 1
      for (let offset = directive[1]; offset < gapEnd; offset++) {
        kept.push({ offset, separatesDirectives })
      }
    }
    whitespaceAfter += spaced ? 1 : gaps[index]
    writtenAfter += gaps[index]
  }
  let indentationCharacters = kept
  // A line that the directives do not start keeps what stands before them, so
  // each added space takes the column of one before the text, where one is
  // there. Only what is read as indentation is taken: a directive that is not
  // closed takes the whitespace after it, and `gaps` counts none there.
  if (!startsLine) {
    const taken = Math.min(replacements.length, gaps[last])
    const after = directives[last][1]
    if (taken > 0) {
      replacements.push({ range: [after, after + taken], text: "" })
      indentationCharacters = kept.filter(
        ({ offset }) => offset < after || offset >= after + taken,
      )
    }
    whitespaceAfter -= taken
  }
  return {
    start: content,
    whitespaceAfter,
    widening: whitespaceAfter - writtenAfter,
    replacements,
    indentationCharacters,
  }
}

/** Whether a source is a mindmap, for the checks of the kept lines. */
export function mindmapOf(source: Source): MindmapDiagram {
  const { body } = source.root
  if (body.type !== "MindmapDiagram") {
    throw new Error(
      "prettier-plugin-mmd: a mindmap printer for another diagram",
    )
  }
  return body
}
