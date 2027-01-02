import type { AstPath, Doc, ParserOptions } from "prettier"
import { builders } from "prettier/doc"
import type { Node, Range, Token, TreeviewDiagram } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import {
  findDroppedDescriptionLineEnd,
  keptLinesOfBlock,
  openingLine,
  printBlock,
  printDiagramBlock,
} from "./blocks.ts"
import { relocatedWhitespaceStart } from "./common-layout.ts"
import { rangesAroundDirectiveCommentLines } from "./gap.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  findUnsplittableLines,
  holdsBoxTextAfterBlock,
  becomesCommentLineOnItsOwnLine,
  lineStartOf,
  withJoinedLines,
} from "./kept-lines.ts"
import {
  expectToken,
  findLayoutEnd,
  layoutKeywordHeader,
  printWithEdits,
} from "./layout.ts"
import {
  type LeadingDirectives,
  indentationOfKeptLine,
  placeLeadingDirectives,
} from "./indentation-lines.ts"
import { printAsWritten, significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import {
  endBeforeTakenWhitespace,
  findTokenStartingAt,
  textReadBeforeLineRule,
} from "./source.ts"
import type { TreeviewBoxPlan } from "./treeview-box.ts"
import { planTreeviewBox } from "./treeview-box.ts"
import type { TreeviewLine } from "./treeview-layout.ts"
import {
  layoutTreeviewStatement,
  treeviewBoxMode,
  treeviewLines,
  treeviewStatementRange,
} from "./treeview-layout.ts"

/**
 * What the printer of a treeView reads of the text before it plans the lines:
 * the mode, the lines that keep a `;` or are read over several lines, and the
 * plan of a box drawing.
 */
interface TreeviewLayout {
  readonly keyword: Token
  readonly boxMode: boolean
  readonly keptRules: Pick<KeptLines, "joined" | "verbatim">
  readonly originalLines: readonly TreeviewLine[]
  /** The bare `;` nodes that stay on the line of the node before them. */
  readonly semicolonFollowers: ReadonlySet<Node>
  readonly protectedRows: boolean
  readonly holdsHiddenCommentLine: boolean
  readonly plan: TreeviewBoxPlan | undefined
}

const layoutsBySource = new WeakMap<Source, TreeviewLayout>()

/** The layout of the treeView of `source`, read once. */
function readTreeviewLayout(
  source: Source,
  diagram: TreeviewDiagram,
): TreeviewLayout {
  const cached = layoutsBySource.get(source)
  if (cached !== undefined) return cached
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the treeview header",
  )
  const boxMode = treeviewBoxMode(source, keyword.range[1])
  const originalLines = treeviewLines(
    source,
    diagram,
    keyword.range[1],
    boxMode,
  )
  // A node that is a bare `;` written against the node before it has no branch
  // of its own. Where another node stands before that node on the line, the two
  // are one row, so that the line is split like any other
  // (docs/treeview.md, Statements one per line). Without box characters mermaid.js reads the `;` written after
  // text as a node that is not indented, so a node that is not indented after
  // it would become its child once it is printed indented: there the `;` is not
  // joined.
  const lastUnindented = originalLines.findLastIndex(
    ({ item }) => item.type === "TreeviewNode" && item.indent === 0,
  )
  const semicolonFollowers = new Set<Node>()
  const statements: { range: Range; isRow: boolean }[] = []
  for (const [index, { item }] of originalLines.entries()) {
    const range = treeviewStatementRange(item)
    const isNode = item.type === "TreeviewNode"
    const name = isNode
      ? textReadBeforeLineRule(source, ...item.name.range)
      : undefined
    const isBare = name !== undefined && isBareSemicolonName(name)
    const previous = originalLines[index - 1]?.item
    const before = originalLines[index - 2]?.item
    if (
      name === ";" &&
      (boxMode || index === lastUnindented) &&
      previous?.type === "TreeviewNode" &&
      treeviewStatementRange(previous)[1] === range[0] &&
      before?.type === "TreeviewNode" &&
      lineStartOf(source, before.range[0]) === lineStartOf(source, range[0])
    ) {
      semicolonFollowers.add(item)
      const row = statements.pop()!
      statements.push({ ...row, range: [row.range[0], range[1]] })
    } else statements.push({ range, isRow: isNode && !isBare })
  }
  // A line whose box characters follow a description block is kept as one with
  // a `;` is.
  const boxTextLines = diagram.body
    .map((statement) => lineStartOf(source, statement.range[0]))
    .filter((line) => holdsBoxTextAfterBlock(source, line))
  const keptLines = {
    joined: findUnsplittableLines(
      source,
      new Set([...findLinesWithOwnSemicolons(source), ...boxTextLines]),
      statements,
    ),
    verbatim: findLinesEndedBySemicolon(source),
    ownIndentation: new Set<number>(),
  }
  // Without the box characters the indentation of a node is read from its
  // line, so the lines that mermaid.js reads over several lines of the source,
  // because a comment line or a directive that is not closed removes a line
  // feed, are kept lines too: the nodes on them are read with the indentation
  // of the first. The box mode plans these lines itself (see `planTreeviewBox`).
  const { joined: ownSemicolons, verbatim } = boxMode
    ? keptLines
    : withJoinedLines(source, keptLines)
  const items = originalLines.map((line) => line.item)
  const nodes = items.filter((item) => item.type === "TreeviewNode")
  const singleRootLine = nodes.every(
    (node) =>
      node.indent === 0 &&
      lineStartOf(source, treeviewStatementRange(node)[0]) ===
        lineStartOf(source, treeviewStatementRange(nodes[0])[0]),
  )
  // The lines that the block prints as written, the ones that the plan cannot
  // redraw: where a node shares such a line with another, the rows are fixed
  // (docs/treeview.md, Branch prefixes).
  const keptRules = {
    joined: boxMode ? new Set([...ownSemicolons, ...verbatim]) : ownSemicolons,
    verbatim: boxMode ? new Set<number>() : verbatim,
  }
  const writtenLines = keptLinesOfBlock(source, {
    kept: { ...keptRules, ownIndentation: new Set() },
    joiningRegionsPrintedAsWritten: true,
  })
  const protectedRows =
    !singleRootLine &&
    items.some(
      (item) =>
        item.type === "TreeviewNode" &&
        items.some(
          (other) =>
            other !== item &&
            (lineStartOf(source, treeviewStatementRange(other)[0]) ===
              lineStartOf(source, treeviewStatementRange(item)[0]) ||
              lineStartOf(source, treeviewStatementRange(other)[1] - 1) ===
                lineStartOf(source, treeviewStatementRange(item)[0])) &&
            (writtenLines.joined.has(
              lineStartOf(source, treeviewStatementRange(item)[0]),
            ) ||
              writtenLines.verbatim.has(
                lineStartOf(source, treeviewStatementRange(item)[0]),
              )),
        ),
    )
  // A node that starts with whitespace and a comment, after another node on
  // its line, stays on its line (docs/treeview.md, Statements one per line).
  const holdsHiddenCommentLine = nodes.some((node) =>
    becomesCommentLineOnItsOwnLine(source, treeviewStatementRange(node)[0]),
  )
  const plan = boxMode
    ? planTreeviewBox(
        source,
        diagram,
        originalLines,
        keyword.range[1],
        protectedRows,
        new Set(
          [...semicolonFollowers].filter(
            (node) => !keptRules.joined.has(lineStartOf(source, node.range[0])),
          ),
        ),
      )
    : undefined
  const layout = {
    keyword,
    boxMode,
    keptRules,
    originalLines,
    protectedRows,
    holdsHiddenCommentLine,
    semicolonFollowers,
    plan,
  }
  layoutsBySource.set(source, layout)
  return layout
}

/**
 * What `printAccessibilityLine` reads of a statement of a treeView: the
 * statement and the characters of a box drawing that are not printed, or
 * undefined for a description block inside which the drawing keeps characters,
 * which then stays as written (docs/treeview.md, Branch prefixes). The printer
 * and the decision of the space before a comment both ask this.
 */
export function treeviewStatementRead(
  source: Source,
  item: Node,
): { statement: Node; omitted: readonly Range[] | undefined } | undefined {
  const diagram = source.root.body
  if (diagram.type !== "TreeviewDiagram") return undefined
  const { plan } = readTreeviewLayout(source, diagram)
  const drawing = plan?.kind === "drawn" ? plan : undefined
  return item.type === "TreeviewAccDescrBlockStatement" &&
    drawing?.keptOpenerGaps.has(item) === true
    ? undefined
    : { statement: item, omitted: drawing?.omitted }
}

/**
 * `leading` where a line break follows its directives: without the whitespace
 * that a last directive that is not closed takes (docs/compatibility.md, A
 * line that a directive that is not closed joins).
 */
function beforeLineBreakDirectives(
  source: Source,
  leading: LeadingDirectives,
): LeadingDirectives {
  const last = leading.directives.at(-1)!
  return {
    ...leading,
    directives: [
      ...leading.directives.slice(0, -1),
      [last[0], endBeforeTakenWhitespace(source.root, last)],
    ],
  }
}

/**
 * The directives that start a row that is drawn, with one space before its
 * branch (docs/treeview.md, Directives).
 */
function printBeforeBranch(source: Source, directives: readonly Range[]): Doc {
  return [
    ...directives.map((range) => printAsWritten(source, range[0], range[1])),
    " ",
  ]
}

/** Prints the authored forest from its mode's column and safety plan. */
export function printTreeview(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  const diagram = path.node
  if (diagram.type !== "TreeviewDiagram")
    throw new Error(
      `prettier-plugin-mmd: ${diagram.type} is no treeview diagram`,
    )
  const {
    keyword,
    boxMode,
    keptRules,
    originalLines,
    protectedRows,
    holdsHiddenCommentLine,
    semicolonFollowers,
    plan,
  } = readTreeviewLayout(source, diagram)
  if (plan?.kind === "written")
    return printWithEdits(
      source,
      [diagram.range[0], source.text.length],
      plan.edits,
    )
  if (!boxMode && (protectedRows || holdsHiddenCommentLine))
    return printAsWritten(source, diagram.range[0], source.text.length)
  const drawing = plan?.kind === "drawn" ? plan : undefined
  // Whether the statements of the printed text stand at column one, as those
  // of a box diagram do.
  const atColumnOne = boxMode && drawing?.indented !== true
  const lines = drawing?.lines ?? originalLines
  const firstRow = lines.find(({ item }) => item.type === "TreeviewNode")
  const placements = new Map<
    TreeviewLine,
    {
      readonly indentation: string
      readonly head: Doc
      readonly keptIndentation?: string
    }
  >(
    lines.map((line, index) => {
      const previous = lines[index - 1]
      if (atColumnOne) {
        if (line.leading === null) return [line, { indentation: "", head: "" }]
        // A moved directive must not shift or cross a new branch
        // (docs/treeview.md, Statements one per line).
        const breaks =
          line.item.type === "TreeviewNode" &&
          previous?.item.type === "TreeviewNode" &&
          lineStartOf(source, line.leading.directives[0][0]) ===
            lineStartOf(source, previous.range[1] - 1)
        const leading = breaks
          ? beforeLineBreakDirectives(source, line.leading)
          : line.leading
        return [
          line,
          {
            indentation: "",
            head: [
              line === firstRow && drawing?.spacesFirstRow
                ? printBeforeBranch(source, leading.directives)
                : placeLeadingDirectives(source, leading, 0, " ").head,
              breaks ? builders.literalline : "",
            ],
          },
        ]
      }
      const column = significantIndentationOf(options, line.depth)
      return [
        line,
        line.leading === null
          ? { indentation: column, head: "" }
          : placeLeadingDirectives(
              source,
              line.leading,
              column.length,
              options.useTabs ? "\t" : " ",
            ),
      ]
    }),
  )
  const relocatedWhitespace: Range[] = lines.flatMap((line, index) => {
    const start =
      index === 0
        ? keyword.range[1]
        : relocatedWhitespaceStart(
            source,
            lines[index - 1].item,
            lines[index - 1].range[1],
            line.range[0],
          )
    return rangesAroundDirectiveCommentLines(source, start, line.range[0])
  })
  const layouts = new Map(
    lines.map((line) => [
      line,
      line.item.type === "TreeviewIgnoredText" && drawing !== undefined
        ? undefined
        : layoutTreeviewStatement(
            source,
            line.item,
            atColumnOne ? "" : significantIndentationOf(options, line.depth),
            atColumnOne,
            drawing,
          ),
    ]),
  )
  const block = printBlock(
    lines.map((line) => {
      if (line.item.type === "TreeviewIgnoredText" && drawing !== undefined)
        return drawing.decorations.get(line.item)!
      const head =
        line.item.type === "TreeviewNode"
          ? (drawing?.heads.get(line.item) ?? "")
          : ""
      const after =
        line.item.type === "TreeviewNode"
          ? (drawing?.trailingDecorations.get(line.item) ?? [])
          : []
      const descriptionIndentation =
        line.item.type === "TreeviewAccDescrBlockStatement"
          ? significantIndentationOf(options, atColumnOne ? 1 : line.depth + 1)
          : ""
      return [
        placements.get(line)!.head,
        head,
        printAtoms(source, layouts.get(line)!, {
          statement: atColumnOne
            ? ""
            : significantIndentationOf(options, line.depth),
          continuation: descriptionIndentation,
          trivia: descriptionIndentation,
        }).doc,
        ...after.flatMap((decoration) => {
          const guide = drawing!.decorations.get(decoration)!
          return guide === "" ? [] : [builders.literalline, guide]
        }),
      ]
    }),
    source,
    {
      statements: lines,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    {
      kept: {
        // Content prefixes still use shared semicolon protection. Its source
        // columns are now replaced by the planned head, not a verbatim old head.
        ...keptRules,
        ownIndentation: new Set(
          lines.map((line) => lineStartOf(source, line.range[0])),
        ),
      },
      omittedRanges: drawing?.omitted,
      blankAfterStatement: (line) =>
        line.item.type === "TreeviewNode" &&
        drawing?.trailingDecorations
          .get(line.item)
          ?.some((decoration) => drawing.decorations.get(decoration) === "") ===
          true,
      relocatedWhitespace: boxMode
        ? (drawing?.relocated ?? [])
        : relocatedWhitespace,
      indentsOnlyCommentLines: true,
      indentsDirectiveLinesBeforeComments: true,
      extraIndentationOf: (line) => placements.get(line)!.indentation,
      joiningRegionsPrintedAsWritten: true,
      joinsPreviousLine: (line) =>
        semicolonFollowers.has(line.item) &&
        !keptRules.joined.has(lineStartOf(source, line.range[0])),
      lineEndStatementOf: (line) => line.item,
      // A unit here is a line, so the statement that it holds is asked
      // (docs/compatibility.md, Whitespace at the end of a line of a
      // description block).
      writtenReplacements: (line) =>
        findDroppedDescriptionLineEnd(source, line.item),
      printedEnd: (line) =>
        layouts.get(line) === undefined
          ? line.range[1]
          : findLayoutEnd(layouts.get(line)!),
      holdsStatements: () => false,
      keepsUnclosedDirectivesWithNext: !boxMode,
      isDroppedAtTopLevel: () => false,
      // The drawing of a box stands between the tokens of a block where
      // the box keeps the characters between the keyword and the brace; the
      // other characters are redrawn, not printed (docs/treeview.md, Branch
      // prefixes).
      onlyStatementOf: (line) => {
        const read = treeviewStatementRead(source, line.item)
        return read && { ...read, head: placements.get(line)!.head }
      },
      keepsWhitespaceLineAfterComment: false,
      keepsDirectiveLinesUnindented: false,
      keepsTrailingWhitespaceInKeptTrivia: true,
      writtenIndentationOf: (line) => placements.get(line)!.indentation,
      keptIndentationOf: (line, asWritten) =>
        indentationOfKeptLine(placements.get(line)!, asWritten),
    },
  )
  return printDiagramBlock(
    source,
    openingLine(
      printAtoms(source, layoutKeywordHeader(source, keyword), {
        statement: "",
        continuation: "",
      }).doc,
      block,
      false,
    ),
    block,
    options,
    0,
  )
}

/**
 * Whether a name is a `;` alone, or one that starts a name after it with a
 * space or a tab: on a line of its own it reads as a stray mark
 * (docs/treeview.md, Statements one per line).
 */
function isBareSemicolonName(name: string): boolean {
  return name === ";" || name.startsWith("; ") || name.startsWith(";\t")
}
