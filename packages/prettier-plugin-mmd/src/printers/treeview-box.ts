import { appendItems } from "./collections.ts"
import type {
  Node,
  Range,
  TreeviewBodyItem,
  TreeviewAccDescrBlockStatement,
  TreeviewDiagram,
  TreeviewIgnoredText,
  TreeviewNode,
} from "@mmd-toolkit/ast"
import {
  isMetadataLine,
  treeviewBoxCharacters,
  treeviewBranchCharacters,
} from "./treeview-characters.ts"
import { isUnclosedDirective } from "./gap.ts"
import { walk } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import { lineStartOf } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeEndingAt,
  findFirstIndex,
  findStructuralToken,
  findTriviaBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
  mergeRanges,
  skipRemoved,
  textRead,
} from "./source.ts"
import type { TreeviewLine, TreeviewPhysicalLine } from "./treeview-layout.ts"
import {
  isTreeviewCommonStatement,
  treeviewPhysicalLines,
  treeviewStatementRange,
} from "./treeview-layout.ts"

/** A complete box plan is selected before any source structure is replaced. */
export type TreeviewBoxPlan =
  | {
      readonly kind: "written"
      readonly reasons: readonly string[]
      /** The edits of the source that the text kept as written takes. */
      readonly edits: readonly TextEdit[]
    }
  | {
      readonly kind: "drawn"
      /**
       * Whether the printed text has no box character left, so that it is
       * read with indentation and its statements stand one level in.
       */
      readonly indented: boolean
      readonly lines: readonly TreeviewLine[]
      readonly heads: ReadonlyMap<TreeviewNode, string>
      readonly decorations: ReadonlyMap<TreeviewIgnoredText, string>
      readonly trailingDecorations: ReadonlyMap<
        TreeviewNode,
        readonly TreeviewIgnoredText[]
      >
      readonly omitted: readonly Range[]
      /**
       * The gaps whose whitespace is a run that carried to a node that is
       * given a branch, which the branch replaces (see `planTreeviewBox`).
       */
      readonly relocated: readonly Range[]
      readonly joinedAnnotations: ReadonlySet<number>
      /** Whether the first row takes a space after the directives before it. */
      readonly spacesFirstRow: boolean
      readonly keptOpenerGaps: ReadonlyMap<
        TreeviewAccDescrBlockStatement,
        Range
      >
    }

/**
 * Whether a line of a name or of the text of an `accDescr` block, one that
 * starts inside it, holds nothing but `│`, `┃`, and whitespace, and at least
 * one of the two bars.
 */
function isBarLineOfValue(
  line: TreeviewPhysicalLine,
  values: readonly Node[],
): boolean {
  const characters = [...line.text]
  const offset = line.offsets[0]
  return (
    characters.some((character) => character === "│" || character === "┃") &&
    characters.every(
      (character) =>
        isWhitespace(character) || character === "│" || character === "┃",
    ) &&
    values.some((value) => value.range[0] < offset && offset < value.range[1])
  )
}

/**
 * The rows where a node of `followers`, which stays on the line of the node
 * before it and takes no branch, is no next sibling that a branch is drawn for
 * (docs/treeview.md, Branch prefixes).
 */
function withoutBranchesFor(
  rows: readonly TreeviewLine[],
  followers: ReadonlySet<Node>,
): TreeviewLine[] {
  const parents = new Set<Node | undefined>()
  const result: TreeviewLine[] = []
  // Right to left, so that the later siblings are seen first.
  for (const row of rows.toReversed()) {
    const parent = row.ancestors.at(-1)
    result.push({ ...row, hasNextSibling: parents.has(parent) })
    if (!followers.has(row.item)) parents.add(parent)
  }
  return result.reverse()
}

/** A source interval intersects another, without inventing token boundaries. */
function overlaps(a: Range, b: Range): boolean {
  return a[0] < b[1] && b[0] < a[1]
}

/** Only tabs Mermaid reads within a value can change with a branch line. */
function valueHasTab(line: TreeviewPhysicalLine, value: Range): boolean {
  for (
    let index = line.text.indexOf("\t");
    index !== -1;
    index = line.text.indexOf("\t", index + 1)
  ) {
    const offset = line.offsets[index]
    if (value[0] <= offset && offset < value[1]) return true
  }
  return false
}

/** The first token after a common statement's owned prefix. */
export function treeviewContentStart(
  source: Source,
  item: TreeviewBodyItem,
): number {
  if (item.type === "TreeviewNode") return item.name.range[0]
  if (item.type === "TreeviewIgnoredText") return item.range[0]
  return findStructuralToken(source, item.prefix?.range[1] ?? item.range[0])!
    .range[0]
}

/**
 * Whether the text of a node that ends at `nodeEnd` holds a U+2028 or U+2029 in
 * the whitespace at its end, and a comment region or a directive follows that
 * whitespace on its line.
 */
function endsAtLineSeparatorBeforeTrivia(
  source: Source,
  nodeEnd: number,
): boolean {
  let start = nodeEnd
  while (
    start > 0 &&
    source.text[start - 1] !== "\n" &&
    isWhitespace(source.text[start - 1])
  )
    start--
  let end = nodeEnd
  while (
    end < source.text.length &&
    source.text[end] !== "\n" &&
    isWhitespace(source.text[end])
  )
    end++
  return (
    [...source.text.slice(start, end)].some(isLineSeparator) &&
    (source.joiningRegions.some(
      (region) => start <= region.start && region.start <= end,
    ) ||
      findTriviaBetween(source, end, end + 1).at(0)?.type === "Directive")
  )
}

/** A line of a box drawing as its indentation is read. */
type BranchLine = {
  /** Its offset in the source, which orders the lines. */
  readonly at: number
} & (
  | {
      /** The column of its branch. */
      readonly column: number
      /** Whether it is a row, and not a line of a value or an annotation. */
      readonly isRow: boolean
    }
  | {
      /** A row without a branch, which keeps the indentation as written. */
      readonly column: null
      readonly indent: number
      readonly isRow: true
    }
)

/**
 * What the indentation of `lines` says: for a row, the row that it stands under,
 * and for another line, its level. The first branch column that is not zero is
 * the width that every column is divided by, and a branch stands for four units
 * of indentation at each level (diagrams/treeview.md, Columns and prefix
 * indentation and Indentation and parents).
 */
function readBranchColumns(lines: readonly BranchLine[]): number[] {
  const width = lines.find((line) => (line.column ?? 0) > 0)?.column ?? 4
  const open: { readonly indent: number; readonly index: number }[] = []
  return lines.map((line, index) => {
    if (!line.isRow) return Math.round(line.column / width)
    const indent =
      line.column === null
        ? line.indent
        : 4 * (Math.round(line.column / width) + 1)
    while (open.length > 0 && open.at(-1)!.indent >= indent) open.pop()
    const parent = open.at(-1)?.index ?? -1
    open.push({ indent, index })
    return parent
  })
}

/**
 * Whether a box drawing is read the same after its first row moves to `column`:
 * a column of the first row other than zero becomes the width, which can change
 * the row that a later row stands under.
 */
function keepsBranchReading(
  lines: readonly BranchLine[],
  column: number,
): boolean {
  const ordered = lines.toSorted((a, b) => a.at - b.at)
  const first = ordered.findIndex((line) => line.isRow)
  const before = readBranchColumns(ordered)
  const after = readBranchColumns(
    ordered.map((line, index) =>
      index === first ? { ...line, column } : line,
    ),
  )
  return before.every((read, index) => read === after[index])
}

/**
 * The edits that give one space between the prefix of the first row of a box
 * drawing and the closed directives that start the row, in a box that is kept
 * as written. There are none where the space would change how the drawing is
 * read (docs/treeview.md, Directives). Directives that touch each other stay
 * touching.
 */
function findFirstRowDirectiveEdits(
  source: Source,
  rows: readonly TreeviewNode[],
  physical: readonly TreeviewPhysicalLine[],
): TextEdit[] {
  const prefix = rows[0]?.prefix
  if (!prefix) return []
  const edits: TextEdit[] = []
  let end = prefix.range[0]
  for (;;) {
    let from = end
    while (isSpaceOrTab(source.text[from - 1])) from--
    const directive = findClosedDirectiveRangeEndingAt(source, from)
    if (directive === undefined) break
    if (end === prefix.range[0] || from < end)
      edits.unshift({ range: [from, end], replacement: " " })
    end = directive[0]
  }
  const startsRow = [...textRead(source, lineStartOf(source, end), end)].every(
    isWhitespace,
  )
  if (!startsRow || edits.length === 0) return []
  const rowPrefixes = new Set(rows.map((row) => row.prefix?.range[0]))
  const lines: BranchLine[] = physical
    .filter((line) => line.column >= 0)
    .map((line) => ({
      at: line.range[0],
      column: line.column,
      isRow: rowPrefixes.has(line.prefix![0]),
    }))
  for (const row of rows)
    if (row.prefix === null)
      lines.push({
        at: row.name.range[0],
        column: null,
        indent: row.indent,
        isRow: true,
      })
  const column = physical.find(
    (line) => line.prefix?.[0] === prefix.range[0],
  )!.column
  // A tab counts as four columns (diagrams/treeview.md, Columns and prefix
  // indentation).
  const moved = edits.reduce((sum, edit) => {
    const gap = [...source.text.slice(...edit.range)]
    return sum + 1 - gap.length - 3 * gap.filter((part) => part === "\t").length
  }, column)
  return keepsBranchReading(lines, moved) ? edits : []
}

/**
 * Decisions 3–5, redrawing 1–10 (docs/treeview.md, Branch prefixes): decide
 * the whole body's safety once, then supply heads and omitted structure to
 * the existing block/atom path. Never parse a candidate output at run time.
 */
export function planTreeviewBox(
  source: Source,
  diagram: TreeviewDiagram,
  lines: readonly TreeviewLine[],
  headerEnd: number,
  protectedRows: boolean,
  followers: ReadonlySet<Node>,
): TreeviewBoxPlan {
  const physical = treeviewPhysicalLines(source, headerEnd)
  const physicalByPrefix = new Map<number, TreeviewPhysicalLine>()

  for (const line of physical)
    if (line.prefix !== null) physicalByPrefix.set(line.prefix[0], line)

  /** Locate each form's line without walking all physical lines again. */
  function physicalLineAt(offset: number): TreeviewPhysicalLine | undefined {
    const after = findFirstIndex(physical, (line) => line.range[0] > offset)
    const line = physical[after - 1]
    return line !== undefined && offset <= line.range[1] ? line : undefined
  }

  const rows = withoutBranchesFor(
    lines.filter((line) => line.item.type === "TreeviewNode"),
    followers,
  )
  const byNode = new Map(rows.map((line) => [line.item, line]))
  const forest = rows.some(
    (line) =>
      line.ancestors.length === 0 &&
      line.item.type === "TreeviewNode" &&
      line.item.prefix !== null,
  )
  const heads = new Map<TreeviewNode, string>()
  for (const row of rows) {
    const node = row.item as TreeviewNode
    const ancestors = row.ancestors.slice(forest ? 0 : 1)
    heads.set(
      node,
      !followers.has(node) && (forest || row.ancestors.length > 0)
        ? ancestors
            .map((ancestor) =>
              byNode.get(ancestor)!.hasNextSibling ? "│   " : "    ",
            )
            .join("") + (row.hasNextSibling ? "├── " : "└── ")
        : "",
    )
  }
  const forms: Node[] = []
  const values: Node[] = []
  walk(diagram, (node) => {
    if (
      node.type === "TreeviewBranchPrefix" ||
      node.type === "TreeviewIgnoredText"
    )
      forms.push(node)
    if (
      node.type === "StringLiteral" ||
      node.type === "TreeviewIdentifier" ||
      node.type === "TreeviewLiteral"
    )
      values.push(node)
  })
  const reasons = new Set<string>()
  if (protectedRows) reasons.add("protected row boundary")
  const trivia = [...source.root.directives, ...source.root.comments]
  const prefixes = forms.filter((form) => form.type === "TreeviewBranchPrefix")
  const decorations = forms.filter(
    (form) => form.type === "TreeviewIgnoredText",
  )
  for (const prefix of prefixes) {
    const physicalLine = physicalByPrefix.get(prefix.range[0])
    const content =
      findStructuralToken(source, prefix.range[1])?.range[0] ?? prefix.range[1]
    const comment =
      source.root.comments.find((item) => item.range[0] >= prefix.range[1])
        ?.range[0] ?? Infinity
    // The logical prefix includes its separator up to the first component.
    // Source directives in that separator must not lose their contact gaps.
    const through = Math.max(
      prefix.range[1],
      Math.min(content, comment, physicalLine?.range[1] ?? Infinity),
    )
    const range: Range = [lineStartOf(source, prefix.range[0]), through]
    if (
      trivia.some((item) => overlaps(range, item.range)) ||
      [...source.ignoredSemicolons].some(
        (at) => range[0] <= at && at < range[1],
      )
    )
      reasons.add("shared trivia or selected semicolon in prefix")
    if (
      [
        ...source.text.slice(
          lineStartOf(source, prefix.range[0]),
          prefix.range[1],
        ),
      ].some(
        (character) =>
          !isWhitespace(character) &&
          !treeviewBoxCharacters.includes(character),
      )
    )
      reasons.add("arbitrary text in prefix")
  }
  for (const decoration of decorations) {
    const line = physicalLineAt(decoration.range[0])
    if (
      line !== undefined &&
      trivia.some((item) => overlaps(line.range, item.range))
    )
      reasons.add("shared trivia on decoration line")
  }
  const joinedAnnotations = new Set<number>()
  const trailingDecorations = new Map<
    TreeviewNode,
    readonly TreeviewIgnoredText[]
  >()
  for (const row of rows) {
    const node = row.item as TreeviewNode
    let previousEnd = node.name.range[1]
    let description = false
    const after: TreeviewIgnoredText[] = []
    for (const annotation of node.annotations) {
      const marker = findStructuralToken(
        source,
        annotation.prefix?.range[1] ??
          annotation.textBefore.at(-1)?.range[1] ??
          annotation.range[0],
      )!
      if (annotation.prefix !== null) {
        const gap: Range = [previousEnd, marker.range[0]]
        if (description) reasons.add("prefixed annotation after description")
        if (
          trivia.some((item) => overlaps(gap, item.range)) ||
          source.joiningRegions.some((region) =>
            overlaps(gap, [region.start, region.end]),
          ) ||
          [...source.ignoredSemicolons].some(
            (at) => gap[0] <= at && at < gap[1],
          )
        )
          reasons.add("trivia between a node and its prefixed annotation")
        if (
          heads.get(node) === "" &&
          annotation.type === "TreeviewDescriptionAnnotation" &&
          [...(annotation.value?.value ?? "")].some((character) =>
            treeviewBranchCharacters.includes(character),
          )
        )
          reasons.add("joining annotation exposes a branch inside its value")
        const physicalLine = physicalByPrefix.get(annotation.prefix.range[0])
        if (
          heads.get(node) === "" &&
          annotation.type === "TreeviewDescriptionAnnotation" &&
          annotation.value !== null &&
          physicalLine !== undefined &&
          valueHasTab(physicalLine, annotation.value.range)
        )
          reasons.add("joining annotation changes value tabs")
        joinedAnnotations.add(marker.range[0])
        appendItems(after, annotation.textBefore)
      }
      description ||= annotation.type === "TreeviewDescriptionAnnotation"
      previousEnd = annotation.range[1]
    }
    trailingDecorations.set(node, after)
  }

  const outerPrefixStarts = new Set(prefixes.map((prefix) => prefix.range[0]))
  const enclosed = physical.filter(
    (line) =>
      line.prefix !== null &&
      !outerPrefixStarts.has(line.prefix[0]) &&
      values.some(
        (value) =>
          value.range[0] <= line.prefix![0] && line.prefix![0] < value.range[1],
      ),
  )
  const columns = [
    ...rows.flatMap((row) => {
      const node = row.item as TreeviewNode
      const head = heads.get(node)!
      return head === ""
        ? []
        : [{ at: node.name.range[0], column: head.length - 4 }]
    }),
    ...enclosed.map((line) => ({ at: line.prefix![0], column: line.column })),
  ].sort((a, b) => a.at - b.at)
  const width = columns.find((column) => column.column > 0)?.column ?? 4
  const oldWidth = physical.find((line) => line.column > 0)?.column ?? 4
  if (
    enclosed.some(
      (line) =>
        Math.round(line.column / width) !== Math.round(line.column / oldWidth),
    )
  )
    reasons.add("redraw changes prefix indentation inside a value")

  // Compare branch-line reading where a branch is newly added or removed:
  // tabs expand there and owned common-whitespace tails disappear. Inspect
  // authored value spans on that line, rather than reparsing printed text.
  for (const row of rows) {
    const node = row.item as TreeviewNode
    const original = physicalLineAt(node.name.range[0])
    if (
      heads.get(node) === "" &&
      original !== undefined &&
      original.offsets[0] < node.name.range[0] &&
      node.prefix === null &&
      isWhitespace(source.text[skipRemoved(source, node.name.range[0])] ?? "x")
    )
      reasons.add("splitting a logical line exposes leading value whitespace")
    if (heads.get(node) === "" || original?.prefix !== null) continue
    // A name or a description of a line without a branch holds the U+2028 or
    // U+2029 at its end, as a character of the text. With a branch it does
    // not: the character is whitespace before the comment or the directive,
    // which the printer puts on a line of its own, or trims at the end of the
    // text (docs/treeview.md, Branch prefixes).
    const nodeEnd = node.annotations.at(-1)?.range[1] ?? node.name.range[1]
    if (endsAtLineSeparatorBeforeTrivia(source, nodeEnd))
      reasons.add(
        "adding a branch changes where a line separator ends the line",
      )
    if (
      original !== undefined &&
      values.some((value) => {
        const from = Math.max(value.range[0], node.name.range[0])
        const to = Math.min(value.range[1], original.range[1])
        // The spaces and tabs at the end of a line are dropped
        // (docs/treeview.md, Trailing whitespace).
        let end = to
        while (
          value.type !== "StringLiteral" &&
          to === original.range[1] &&
          isSpaceOrTab(source.text[end - 1])
        )
          end--
        return (
          from < end &&
          (valueHasTab(original, [from, end]) ||
            (to === original.range[1] &&
              isWhitespace(textRead(source, from, end).at(-1) ?? "x")))
        )
      })
    )
      reasons.add("adding a branch changes value tabs or an owned tail")
  }
  for (const item of diagram.body) {
    if (!isTreeviewCommonStatement(item)) continue
    const removed = [
      item.prefix,
      ...(item.type === "TreeviewAccDescrBlockStatement"
        ? item.textBeforeOpen
        : []),
    ].filter((form) => form?.type === "TreeviewBranchPrefix")
    for (const form of removed) {
      const line = physicalByPrefix.get(form.range[0])
      if (
        line !== undefined &&
        item.value !== null &&
        valueHasTab(line, item.value.range)
      )
        reasons.add("removing a common prefix changes value tabs")
    }
  }
  const selectingDecorations = decorations.filter((decoration) => {
    const line = physicalLineAt(decoration.range[0])
    return line !== undefined && line.candidate && line.decoration
  })
  const selectingLines = new Set(
    selectingDecorations.map((decoration) =>
      physicalLineAt(decoration.range[0]),
    ),
  )
  // Whether the printed text has a box character on a line that selects the
  // mode, decorations aside: a branch that the printer draws, or a character
  // that stays where it is written. A written branch prefix goes, also the one
  // of a common statement or of an annotation, so that its characters do not
  // count, and a `title`, `accTitle` or `accDescr` line that loses one no
  // longer selects the mode. A line of a value has no prefix, and keeps all of
  // its own.
  const remainingSelector =
    columns.length > 0 ||
    physical.some((line) => {
      if (!line.candidate || selectingLines.has(line)) return false
      const kept = line.offsets.flatMap((offset, index) =>
        prefixes.some(
          (prefix) => prefix.range[0] <= offset && offset < prefix.range[1],
        )
          ? []
          : [line.text[index]],
      )
      return (
        !isMetadataLine(kept.join("").trimStart()) &&
        kept.some((character) => treeviewBoxCharacters.includes(character))
      )
    })
  // A text that only its decorations would still read as a box diagram is read
  // the same with indentation, so they go, unless a value holds a line of
  // nothing but `│`, which only the box diagram leaves out of it: then one of
  // them stays (docs/treeview.md, Decorations).
  const onlySelectors = !remainingSelector && selectingDecorations.length > 0
  const needsSelector =
    onlySelectors && physical.some((line) => isBarLineOfValue(line, values))
  const keptSelectors = new Set<Node>(
    needsSelector ? selectingDecorations.slice(0, 1) : [],
  )
  if (!remainingSelector && selectingDecorations.length === 0)
    reasons.add("redraw removes the box-mode selector")
  const keptOpenerGaps = new Map<TreeviewAccDescrBlockStatement, Range>()
  for (const item of diagram.body) {
    if (
      item.type !== "TreeviewAccDescrBlockStatement" ||
      !item.textBeforeOpen.some((form) => keptSelectors.has(form))
    )
      continue
    const keyword = findStructuralToken(
      source,
      treeviewContentStart(source, item),
    )!
    const brace = findStructuralToken(
      source,
      item.textBeforeOpen.at(-1)!.range[1],
    )!
    keptOpenerGaps.set(item, [keyword.range[1], brace.range[0]])
  }

  if (reasons.size > 0)
    return {
      kind: "written",
      reasons: [...reasons],
      edits: findFirstRowDirectiveEdits(
        source,
        rows.map((row) => row.item as TreeviewNode),
        physical,
      ),
    }
  const drawings = new Map<TreeviewIgnoredText, string>()
  for (const decoration of decorations) {
    if (keptSelectors.has(decoration)) {
      drawings.set(decoration, source.text.slice(...decoration.range))
      continue
    }
    const next =
      rows[
        findFirstIndex(
          rows,
          (row) =>
            row.item.type === "TreeviewNode" &&
            row.item.name.range[0] > decoration.range[1],
        )
      ]
    const previous =
      rows[
        findFirstIndex(
          rows,
          (row) =>
            row.item.type === "TreeviewNode" &&
            row.item.name.range[1] > decoration.range[0],
        ) - 1
      ]
    const ancestors = next?.ancestors.slice(forest ? 0 : 1) ?? []
    drawings.set(
      decoration,
      next !== undefined && previous !== undefined
        ? (
            ancestors
              .map((node) =>
                byNode.get(node)!.hasNextSibling ? "│   " : "    ",
              )
              .join("") + (forest || next.ancestors.length > 0 ? "│" : "")
          ).trimEnd()
        : "",
    )
  }

  /**
   * Whether trivia follow a node line on its line so that the whitespace
   * before them stays in the printed line and carries to the next node: after
   * a comment on any line, and after a directive on a line without a branch.
   * The line where a node ends has a branch only if the node has one and its
   * text ends on the physical line where its name starts: the later lines of a
   * name in quotes written over lines have none, whatever the node is given.
   */
  function keepsRunBeforeTrivia(
    line: TreeviewLine,
    node: TreeviewNode,
  ): boolean {
    const lineFeed = source.text.indexOf("\n", line.range[1])
    const tail = findTriviaBetween(
      source,
      line.range[1],
      lineFeed === -1 ? source.text.length : lineFeed,
    )
    const branchLine = physicalLineAt(node.name.range[0])
    const endsOnBranchLine =
      heads.get(node) !== "" &&
      branchLine !== undefined &&
      line.range[1] <= branchLine.range[1]
    return (
      tail.some((item) => item.type === "Comment") ||
      (tail.length > 0 && !endsOnBranchLine)
    )
  }

  const planned: TreeviewLine[] = []
  for (const line of lines) {
    if (line.item.type === "TreeviewIgnoredText") {
      if (drawings.get(line.item) !== "") planned.push(line)
      continue
    }
    if (line.item.type === "TreeviewNode") {
      for (const decoration of line.item.textBeforeName) {
        if (drawings.get(decoration) === "") continue
        planned.push({ ...line, item: decoration, range: decoration.range })
      }
    }
    planned.push({
      ...line,
      range: [
        line.leading?.directives[0]?.[0] ??
          treeviewContentStart(source, line.item),
        line.range[1],
      ],
    })
  }
  // A run after a quote, a class or an icon carries to the next node, across
  // trivia and decorations. A branch that the node is given is a second run,
  // which mermaid.js rejects, if the run stands before trivia that stay on the
  // line: a comment, or a directive on a line without a branch. So the run
  // disappears, and the trivia that stood after it touch the thing before them
  // (docs/treeview.md, Carried indentation).
  const relocated: Range[] = []
  let previous:
    { readonly line: TreeviewLine; readonly node: TreeviewNode } | undefined
  for (const line of lines) {
    const { item } = line
    if (item.type === "TreeviewIgnoredText") continue
    if (
      item.type === "TreeviewNode" &&
      previous !== undefined &&
      item.prefix === null &&
      heads.get(item) !== "" &&
      item.indent > 0 &&
      !isWhitespace(physicalLineAt(item.name.range[0])?.text[0] ?? "x") &&
      keepsRunBeforeTrivia(previous.line, previous.node)
    )
      relocated.push([
        previous.line.range[1],
        treeviewContentStart(source, item),
      ])
    previous = item.type === "TreeviewNode" ? { line, node: item } : undefined
  }
  // Directives that leave the line of the statement before them for a line of
  // their own touch each other where the last of them is not closed: it takes
  // the line break, so whitespace between them would indent the branch of the
  // next statement (docs/treeview.md, Statements one per line).
  for (const [index, line] of lines.slice(1).entries()) {
    const previousEnd = treeviewStatementRange(lines[index].item)[1]
    const directives = findTriviaBetween(
      source,
      previousEnd,
      treeviewStatementRange(line.item)[0],
    ).filter((item) => item.type === "Directive")
    const last = directives.at(-1)
    if (
      last === undefined ||
      !isUnclosedDirective(last) ||
      lineStartOf(source, last.range[0]) !==
        lineStartOf(source, previousEnd - 1)
    )
      continue
    for (const [at, directive] of directives.slice(1).entries())
      relocated.push([directives[at].range[1], directive.range[0]])
  }
  return {
    kind: "drawn",
    indented: onlySelectors && !needsSelector,
    lines: planned,
    heads,
    decorations: drawings,
    trailingDecorations,
    omitted: forms
      .filter((form) => !keptSelectors.has(form))
      .map((form) => form.range)
      .sort((a, b) => a[0] - b[0]),
    // Both kinds of ranges above are searched as one list in source order.
    relocated: mergeRanges(relocated),
    joinedAnnotations,
    keptOpenerGaps,
    // The first row is drawn at column zero. A row that has no branch takes no
    // space, which mermaid.js rejects before it.
    spacesFirstRow:
      heads.get(rows[0]?.item as TreeviewNode) !== "" &&
      keepsBranchReading(
        [
          ...rows.map((row): BranchLine => {
            const head = heads.get(row.item as TreeviewNode)!
            const at = row.item.range[0]
            // A root that is drawn without a branch stands at column zero.
            return head === ""
              ? { at, column: null, indent: 0, isRow: true }
              : { at, column: head.length - 4, isRow: true }
          }),
          ...enclosed.map((line) => ({
            at: line.range[0],
            column: line.column,
            isRow: false,
          })),
        ],
        1,
      ),
  }
}
