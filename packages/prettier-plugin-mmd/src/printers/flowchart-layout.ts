import type {
  FlowchartLabel,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  Node,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import {
  flowchartStyleListUse,
  addHeadingTitleRules,
  addShapeRules,
  addEdgeIdAfterDataBlockRules,
  addLinkRules,
  addBlankCallbackRule,
  startClickLinesAtFirstColumn,
  readCallbackArguments,
  findGraphAccessibilityJoins,
  layoutGraphAccessibility,
  addGraphColonRules,
} from "./graph-layout.ts"
import { findFlowchartKeptLines } from "./flowchart-kept-lines.ts"
import { isFlowchartStyleStatement } from "./graph-kept-lines.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  collectAtoms,
  collectValueNodes,
  descriptionBraceRules,
  expectToken,
  findAccDescrBlockClosing,
  findAccDescrBlockStretches,
  formatDescriptionBlock,
  printWithEdits,
  replaceInAtoms,
  toAsciiLowerCase,
  walk,
  type TextEdit,
} from "./layout.ts"
import {
  isBeforeHeadingSuffix,
  isDroppedSemicolon,
  keepsStyleTerminator,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import type { DiagramStatements, StatementListsOf } from "./data-blocks.ts"
import {
  findDirectiveEndingAt,
  findStructuralToken,
  findTokensBetween,
  isSpaceOrTab,
  findTriviaBetween,
  isWhitespace,
  textRead,
} from "./source.ts"
import {
  normalizeBlankLabels,
  normalizeCallArguments,
  findCallStretches,
  findCallTriviaStretches,
  type CallArguments,
  normalizeStyleList,
  readsSpaceBefore,
} from "./statement-rules.ts"
import { settingsMaySetHandDrawn } from "./settings.ts"
import { findTextEnd, semicolonTailEdits } from "./text-runs.ts"

/**
 * The node types whose text is a value, printed as written. They have no
 * child fields; `tests/value-nodes.test.ts` checks that every other node
 * type without child fields is left out on purpose.
 */
export const valueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "FlowchartLabel",
  "FlowchartLiteral",
  "FlowchartDataBlock",
  "FlowchartIgnoredText",
])

/**
 * Whether an atom starts inside one of the kept stretches. The name of a
 * subgraph without a title may end with line breaks, and the line ends before
 * the last of them (see `findSubgraphHeaderEnd`), so the token of the name
 * reaches past the stretch that holds its text. Only this layout cuts a token
 * of a name on purpose, and `collectAtoms` still rejects a stretch that cuts a
 * value node.
 */
function startsInside(kept: readonly Atom[], atom: Atom): boolean {
  return kept.some(
    (stretch) => stretch.start <= atom.start && atom.start < stretch.end,
  )
}

/**
 * Whether the name of a subgraph without a title is one word: mermaid.js makes
 * the name the id of the subgraph, unless the text of the name holds
 * whitespace, which it reads with the trailing whitespace of the name. So the
 * whitespace after a name of one word decides whether the subgraph has the
 * name as its id or a generated id, while a name of several words has a
 * generated id either way (docs/flowchart.md, Subgraph header).
 */
export function isOneWord(name: FlowchartLabel): boolean {
  return ![...name.value.trimEnd()].some((character) => character.trim() === "")
}

/**
 * The end of the header of a subgraph without a title whose name has several
 * words, when its line ends at `end`: the start of the directives that end the
 * line, if there are any, and `end` otherwise. Whitespace after a directive
 * makes mermaid.js read the directive as part of the name, so the token of the
 * name reaches over `S1 S2  %%{x}%%  `, while without that whitespace the name
 * ends before the directive. The whitespace at the end of the name of several
 * words decides nothing, so both are laid out as a name that ends before the
 * directives, and a second formatting finds the text it has printed (docs/
 * flowchart.md, Subgraph header). A name of one word keeps its whitespace.
 */
export function findSeveralWordsHeaderEnd(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  end: number,
): number {
  if (subgraph.title !== null || isOneWord(subgraph.name)) return end
  let position = end
  let directivesStart = end
  while (position > subgraph.name.range[0]) {
    while (
      position > subgraph.name.range[0] &&
      isSpaceOrTab(source.text[position - 1])
    )
      position--
    const directive = findDirectiveEndingAt(source, position)
    if (directive === undefined) break
    position = directive.range[0]
    directivesStart = position
  }
  return directivesStart
}

/** Whether the statements of the line of `offset` stay on it as written. */
function staysWholeLine(source: Source, offset: number): boolean {
  const kept = findFlowchartKeptLines(source)
  const line = lineStartOf(source, offset)
  return kept.joined.has(line) || kept.verbatim.has(line)
}

/**
 * Whether the line of the header of `subgraph` ends at `offset`, apart from a
 * `;` that is dropped: an ignored one, or the one that ends the header, on a
 * line that is not kept with its `;` (see `findFlowchartKeptLines`).
 */
function endsLine(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  offset: number,
): boolean {
  let next = offset
  while (isSpaceOrTab(source.text[next])) next++
  const character = source.text[next]
  if (character === undefined || character === "\n" || character === "\r")
    return true
  if (character !== ";") return false
  return (
    !staysWholeLine(source, next) &&
    (isDroppedSemicolon(source, next) ||
      subgraph.body[0] === undefined ||
      next < subgraph.body[0].range[0])
  )
}

/**
 * The atom of the name of a subgraph without a title, up to `end`. Spaces and
 * tabs that end the line after a `;` that the line rule ignores end a name of
 * one word for mermaid.js, which then does not take it as the id of the
 * subgraph. Where the printer would leave them all out, as they follow the `;`
 * or a directive that touches it, one space stays for them. The `;` is left out
 * where a `;` that ends a statement is, and stays before the space elsewhere
 * (docs/flowchart.md, Subgraph header). Where whitespace stands between the `;`
 * and a directive, it is printed as one space and ends the name already.
 */
function layoutSubgraphName(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  end: number,
): Atom {
  const start = subgraph.name.range[0]
  const atom = { start, end }
  if (!isOneWord(subgraph.name)) return atom
  const { semicolon, blanks } = findTextEnd(source, start, end)
  if (semicolon === null) return atom
  const [tail, ...others] = semicolonTailEdits(source, semicolon, end)
  if (others.length > 0 || tail?.replacement !== "") return atom
  const edits: TextEdit[] = [{ range: tail.range, replacement: " " }]
  if (
    !staysWholeLine(source, semicolon) &&
    isDroppedSemicolon(source, semicolon)
  ) {
    const from = blanks?.[0] ?? semicolon
    edits.unshift({ range: [from, semicolon + 1], replacement: "" })
  }
  return { ...atom, doc: printWithEdits(source, [start, end], edits), edits }
}

/**
 * The layout of the `subgraph` line. A name of one word without a title is
 * printed with the whitespace after it, which mermaid.js reads as part of the
 * name; the whitespace at the end of the line of a name of several words
 * decides nothing and is left out.
 */
export function layoutSubgraphHeader(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
  headerEnd: number,
): AtomLayout {
  // A block, a `;` that stays or a directive on the line stands after the
  // whitespace, which then separates them from the name: only the whitespace
  // at the end of the line is left out, before a `;` that is dropped too.
  // The run of that whitespace is one space, as in a name that mermaid.js
  // draws without its runs, unless it is the indentation of a line that the
  // name takes (docs/flowchart.md, Subgraph header).
  let keptEnd = headerEnd
  let runStart: number | undefined
  if (subgraph.title === null && !isOneWord(subgraph.name)) {
    let position = headerEnd
    while (
      position > subgraph.name.range[0] &&
      isSpaceOrTab(source.text[position - 1])
    )
      position--
    if (endsLine(source, subgraph, headerEnd)) keptEnd = position
    else if (position < headerEnd && !isWhitespace(source.text[position - 1]))
      runStart = position
  }
  const kept: Atom[] =
    subgraph.title === null
      ? [layoutSubgraphName(source, subgraph, keptEnd)]
      : []
  const values: Node[] =
    subgraph.title === null ? [] : [subgraph.name, subgraph.title]
  // The `[` of the title touches the name (docs/flowchart.md, Subgraph header).
  const rules = new Map<number, GapRule>()
  const closers = new Set<number>()
  if (subgraph.title !== null) {
    rules.set(
      expectToken(
        findStructuralToken(source, subgraph.name.range[1]),
        "the `[` before the title of a subgraph",
      ).range[0],
      "none",
    )
    addHeadingTitleRules(source, subgraph.title, rules, closers)
  }
  const atoms = collectAtoms(
    source,
    subgraph.range[0],
    keptEnd,
    values,
    kept,
  ).filter((atom) => kept.includes(atom) || !startsInside(kept, atom))
  if (runStart !== undefined) {
    replaceInAtoms(source, atoms, [
      { range: [runStart, keptEnd], replacement: " " },
    ])
  }
  return {
    atoms,
    rules,
    outdented: closers,
    lineBreaks: "joined",
    omittedRanges: findTokensBetween(source, subgraph.range[0], headerEnd)
      .filter(
        (token) =>
          token.type === "IgnoredSemicolon" &&
          isBeforeHeadingSuffix(source, token.range[0]) &&
          isDroppedSemicolon(source, token.range[0]),
      )
      .map((token) => token.range),
  }
}

/**
 * The layout of a statement other than a subgraph, from its start to
 * `end` (see `findPrintedEnd`).
 */
export function layoutStatement(
  source: Source,
  statement: Exclude<FlowchartStatement, FlowchartSubgraphStatement>,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  const accessibility = layoutGraphAccessibility(
    source,
    statement,
    end,
    findFlowchartKeptLines(source),
  )
  if (accessibility !== null) return accessibility
  const call =
    statement.type === "FlowchartClickCallbackStatement"
      ? readCallbackArguments(source, statement)
      : null
  const kept = findKeptStretches(source, statement, end, call)
  // The arguments of a call are printed with their parentheses, in stretches.
  const values = collectValueNodes(statement, valueNodeTypes).filter(
    (value) =>
      statement.type !== "FlowchartClickCallbackStatement" ||
      value !== statement.arguments,
  )
  const closers = findOutdentedAtoms(source, statement)
  const rules: Map<number, GapRule> =
    statement.type === "FlowchartVertexStatement"
      ? vertexStatementRules(source, statement, closers)
      : statement.type === "FlowchartAccDescrBlockStatement"
        ? descriptionBraceRules(source, start)
        : new Map()
  addLineValueRules(source, statement, rules)
  addGraphColonRules(
    source,
    statement,
    end,
    findFlowchartKeptLines(source),
    rules,
  )
  if (statement.type === "FlowchartClickCallbackStatement") {
    const blank = addBlankCallbackRule(source, statement, rules)
    // A `)` on a line of its own, after a comment line, closes the bracket.
    if (blank !== null) closers.add(blank.closing.range[0])
    if (call !== null) closers.add(call.call[1] - 1)
  }
  const atoms = collectAtoms(source, start, end, values, kept)
  normalizeBlankLabels(source, atoms, values)
  if (statement.type === "FlowchartClickCallbackStatement") {
    normalizeCallArguments(source, atoms, call)
  }
  if (
    statement.type === "FlowchartClickUrlStatement" ||
    statement.type === "FlowchartClickCallbackStatement"
  ) {
    startClickLinesAtFirstColumn(source, statement, atoms)
  }
  const layout: AtomLayout = {
    atoms,
    rules,
    outdented: closers,
    // The lines of an `accDescr` block are lines of its text.
    lineBreaks:
      statement.type === "FlowchartAccDescrBlockStatement" ? "kept" : "joined",
    joinedBefore: findGraphAccessibilityJoins(
      source,
      statement,
      end,
      findFlowchartKeptLines(source),
      atoms,
    ),
  }
  if (isFlowchartStyleStatement(statement)) {
    normalizeStyleList(
      source,
      atoms,
      statement,
      flowchartStyleListUse(source, statement),
    )
  }
  if (statement.type !== "FlowchartAccDescrBlockStatement") return layout
  return formatDescriptionBlock(source, statement, layout)
}

/**
 * Adds the rule of the direction of a `direction` statement and of the first
 * style of a `style`, a `linkStyle`, and a `classDef`:
 * one space on each side of a directive between it and what stands before it,
 * as the other diagram types print the gap after an accessibility keyword and
 * as Prettier prints a block comment between two things (docs/flowchart.md,
 * Directives). mermaid.js removes the directive, so the gap is read as without
 * it.
 */
function addLineValueRules(
  source: Source,
  statement: Exclude<FlowchartStatement, FlowchartSubgraphStatement>,
  rules: Map<number, GapRule>,
): void {
  switch (statement.type) {
    case "FlowchartDirectionStatement": {
      let keyword = findStructuralToken(source, statement.range[0])
      while (
        keyword !== undefined &&
        keyword.range[1] <= statement.range[1] &&
        toAsciiLowerCase(keyword.value) !== "direction"
      )
        keyword = findStructuralToken(source, keyword.range[1])
      const value =
        keyword === undefined
          ? undefined
          : findStructuralToken(source, keyword.range[1])
      if (value !== undefined && value.range[1] <= statement.range[1])
        rules.set(value.range[0], "space")
      break
    }
    case "FlowchartStyleStatement":
    case "FlowchartClassDefStatement":
    case "FlowchartLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement": {
      const first = statement.styles[0]
      const gap = findKeptFirstStyleGap(source, statement)
      if (gap?.isRun === true) rules.set(gap.start, "none")
      else if (first !== null && first !== undefined && gap === null)
        rules.set(first.range[0], "space")
      break
    }
    default:
      break
  }
}

/**
 * The gap before the first style of a `linkStyle`, where it stays as written,
 * and null where it does not. It stays where mermaid.js draws another figure
 * with a second whitespace character before that style (`readsSpaceBefore`: a
 * `fill` with link numbers, a `stroke:`): where the gap holds a directive,
 * beside which a space would be added, and mermaid.js reads one whitespace
 * character or none in it, and where it holds none and mermaid.js reads two or
 * more, which one space would replace. A space or a run before `stroke:`
 * changes the drawing only with the `handDrawn` look (docs/flowchart.md,
 * Whitespace between tokens).
 */
export function findKeptFirstStyleGap(
  source: Source,
  statement: Node,
): { readonly start: number; readonly isRun: boolean } | null {
  if (
    statement.type !== "FlowchartLinkStyleStatement" &&
    statement.type !== "FlowchartDefaultLinkStyleStatement"
  ) {
    return null
  }
  const style = statement.styles[0]?.range[0]
  if (style === undefined) return null
  let text = style
  while (isSpaceOrTab(source.text[text])) text++
  const previous = findTokensBetween(
    source,
    statement.range[0],
    style,
  ).findLast(
    ({ type, value }) =>
      type !== "Directive" &&
      type !== "IgnoredSemicolon" &&
      value.trim() !== "",
  )
  if (previous === undefined) return null
  const start = previous.range[1]
  const isRun = textRead(source, start, text).length > 1
  const readsSpace = readsSpaceBefore(source, text, {
    keepsSpaceBeforeFill: statement.type === "FlowchartLinkStyleStatement",
    isLinkStyle: settingsMaySetHandDrawn(source),
  })
  const holdsTrivia = findTriviaBetween(source, start, text).length > 0
  // A space on each side of a directive is read as a run is, so a run with a
  // directive needs no form of its own.
  return readsSpace && isRun !== holdsTrivia ? { start, isRun } : null
}

/**
 * The atoms of a statement whose line starts at the statement's
 * indentation: the `}` of an `accDescr` block (see
 * `findAccDescrBlockClosing`).
 */
function findOutdentedAtoms(
  source: Source,
  statement: Exclude<FlowchartStatement, FlowchartSubgraphStatement>,
): Set<number> {
  if (statement.type !== "FlowchartAccDescrBlockStatement") return new Set()
  const closing = findAccDescrBlockClosing(source, statement)
  return closing === null ? new Set() : new Set([closing])
}

/**
 * The stretches of a statement that are printed exactly as written:
 *
 * - a list of styles, from where its first style starts (`findStylesStart`):
 *   after the whitespace that follows the id or the
 *   names before it, which is one space when printed
 *   (docs/flowchart.md, Whitespace between tokens). Everything after it is
 *   part of the first style, as mermaid.js reads it, directives and
 *   whitespace included: in `style A %%{init: {}}%%  fill:red`, the two
 *   spaces after the directive belong to the style. The whitespace around
 *   its commas is part of the values that mermaid.js stores, also when a
 *   style is all whitespace and has no node.
 * - the call of a callback: from its name through the `(` after it, and its
 *   parentheses with the arguments between them (`findCallStretches`).
 * - an `accDescr { ... }` block from the `{` to the end of its text and of
 *   the comments and directives after the text, when the text starts on a
 *   later line than the `{`: it is one stretch here, so that no gap rule
 *   reaches into it, and `formatDescriptionBlock` then indents its lines
 *   (docs/flowchart.md, Multi-line values).
 *   The whitespace after the `{` is read with the `{`, so the text on the
 *   line of the `{` is spaced as any other token.
 * - a `;` that is a statement of its own: its `;` is its structure, not a
 *   `;` that separates statements or that the line rule ignores.
 */
function findKeptStretches(
  source: Source,
  statement: Exclude<FlowchartStatement, FlowchartSubgraphStatement>,
  end: number,
  call: CallArguments | null,
): Atom[] {
  switch (statement.type) {
    case "FlowchartStyleStatement":
    case "FlowchartClassDefStatement":
    case "FlowchartLinkStyleStatement":
    case "FlowchartDefaultLinkStyleStatement": {
      const styles = findStylesStart(source, statement)
      // A run that stays is printed as a part of what is kept.
      const gap = findKeptFirstStyleGap(source, statement)
      const start = gap?.isRun === true ? gap.start : styles
      return [{ start, end }]
    }
    case "FlowchartClickCallbackStatement":
      return findCallStretches(
        source,
        statement.callback.range[1],
        end,
        call === null
          ? []
          : (findCallTriviaStretches(call) ?? [
              { start: call.call[0], end: call.call[1] },
            ]),
      )
    case "FlowchartAccDescrBlockStatement":
      return findAccDescrBlockStretches(source, statement)
    case "FlowchartEmptyStatement":
      return [{ start: statement.range[0], end }]
    default:
      return []
  }
}

/**
 * Where the styles of a style, class definition, or link style statement
 * start, as written: at the first style when it has a text, at the first `,`
 * when the first style is all whitespace and has no node, and at the end of
 * the statement's last token when no style has a text. The whitespace of a
 * style that has no node lies after that token, and is part of what
 * mermaid.js reads (ast/flowchart.md, FlowchartStyleStatement).
 */
function findStylesStart(
  source: Source,
  statement: Extract<
    FlowchartStatement,
    {
      type:
        | "FlowchartStyleStatement"
        | "FlowchartClassDefStatement"
        | "FlowchartLinkStyleStatement"
        | "FlowchartDefaultLinkStyleStatement"
    }
  >,
): number {
  const first = statement.styles.find((style) => style !== null)
  if (first === undefined) return statement.range[1]
  if (statement.styles[0] !== null) return first.range[0]
  const comma = findTokensBetween(
    source,
    statement.range[0],
    first.range[0],
  ).find((token) => token.value === ",")
  return comma?.range[0] ?? first.range[0]
}

/**
 * The gap rules of a vertex statement, from its shapes and links.
 *
 * - Inside a shape, a label without quotes touches its brackets, as
 *   mermaid.js drops that whitespace (docs/flowchart.md, Label inner
 *   whitespace).
 * - A link has one space before and after it, and one space on each side of
 *   text between two arrows, except where a quote must touch a thick arrow
 *   (docs/flowchart.md, Arrow spacing). An edge id touches its `@` and the
 *   arrow, and touches the data block before it. Text between `|` touches the
 *   `|` and the `|` touch the arrow.
 */
function vertexStatementRules(
  source: Source,
  statement: FlowchartStatement & { type: "FlowchartVertexStatement" },
  closers: Set<number>,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  walk(statement, (node) => {
    if (node.type === "FlowchartShape")
      addShapeRules(source, node, rules, closers)
    if (node.type === "FlowchartLink")
      addLinkRules(source, node, rules, closers)
  })
  addEdgeIdAfterDataBlockRules(source, statement, rules)
  return rules
}

/** The lists of statements that the node holds, the diagram included. */
export function flowchartStatementListsOf(
  node: MermaidAst,
): ReturnType<StatementListsOf> {
  return node.type === "FlowchartDiagram" ||
    node.type === "FlowchartSubgraphStatement"
    ? [{ head: node.range[0], statements: node.body }]
    : []
}

/**
 * Whether a statement of the diagram is dropped: a `;` of its own, where the
 * Db does not list it, unless a style terminator on a later line still ends
 * the style before a removed comment (docs/flowchart.md, Semicolons).
 */
export function isDroppedAtTopLevel(source: Source, statement: Node): boolean {
  return (
    statement.type === "FlowchartEmptyStatement" &&
    !keepsStyleTerminator(source, statement.range[0])
  )
}

/** The statements of a flowchart (see `DiagramStatements`). */
export function flowchartStatements(source: Source): DiagramStatements {
  return {
    listsOf: flowchartStatementListsOf,
    isDroppedAtTopLevel: (statement) => isDroppedAtTopLevel(source, statement),
  }
}
