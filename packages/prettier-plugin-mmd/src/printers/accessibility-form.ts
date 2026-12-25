import type { Node, Range, Token } from "@mmd-toolkit/ast"
import { visitorKeys } from "@mmd-toolkit/parser"
import {
  editsChangeSemicolons,
  nodesAt,
  splitsClosing,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  lineEndOf,
  lineStartOf,
  findLineFeedAfterDirective,
} from "./kept-lines.ts"
import { findAgentflowKeptLines } from "./agentflow-kept-lines.ts"
import { findFlowchartKeptLines } from "./flowchart-kept-lines.ts"
import { findGraphEndKeyword } from "./graph-layout.ts"
import type { Source } from "./source.ts"
import {
  findTokensBetween,
  findTriviaBetween,
  isWhitespace,
  textRead,
} from "./source.ts"
import {
  findStatementAfter,
  holdsStatementAfter,
} from "./accessibility-lines.ts"
import {
  diagramTypesWithJisonAccessibilityLines,
  isReadAsAccValueByOlderVersions,
} from "./acc-value-join.ts"
import { spansLinesThatCannotJoin } from "./layout.ts"
import { printedToken } from "./spelling.ts"
import { staysOnTimelineHeaderLine } from "./timeline-header-line.ts"
import { treeviewBoxCharacters } from "./treeview-characters.ts"
import { takesSpaceAfterRewrittenText } from "./gap.ts"
import { collapseRuns, staysAsWritten } from "./text-runs.ts"

/**
 * The diagram types whose form with the `:` ends the text before a `%%` and
 * reads the rest of the line as a comment, since their grammars are built on
 * the terminal `ACC_DESCR` of the common grammar of mermaid.js. A block reads
 * the `%%` as part of the text, so in these types the two forms differ where
 * the text holds a `%%`, and where a comment follows the block on its line.
 * The other types read the `%%` as part of the text in both forms, and reject
 * a comment after the `}` of a block or take it into the text of the form with
 * the `:`. So do these types for a comment of their own kind that does not
 * start with a `%%` (the four railroad types; see `commentsAfterAllowed`).
 */
const diagramTypesEndingTextAtPercent: ReadonlySet<string> = new Set([
  "architecture",
  "cynefin",
  "gitGraph",
  "info",
  "packet",
  "pie",
  "radar",
  "railroad",
  "railroadAbnf",
  "railroadEbnf",
  "railroadPeg",
  "treeView",
  "treemap",
  "wardley",
])

/**
 * The diagram types whose description is not the text of the block: mermaid.js
 * stores the token as it is written, with the keyword and the braces, so the
 * form with the `:` has another value (docs/compatibility.md, A description
 * block on one line).
 */
const diagramTypesStoringTheToken: ReadonlySet<string> = new Set([
  "eventmodeling",
])

/**
 * The bodies of the diagram types whose lexers read a line with `direction` as
 * the direction of the diagram (`.*direction\s+RL[^\n]*`).
 */
const bodiesReadingDirectionLines: ReadonlySet<string> = new Set([
  "FlowchartDiagram",
  "AgentflowDiagram",
  "ClassDiagram",
  "StateDiagram",
  "ErDiagram",
  "RequirementDiagram",
  "C4Diagram",
  "UsecaseDiagram",
])

/**
 * The characters that end a line in a text that the form with the `:` reads
 * to its end. U+2028 and U+2029 are no such characters: they are characters of
 * the text in both forms.
 */
const lineBreakCharacters = "\n\r"

/**
 * A description block of a diagram type, as far as the conversion reads it:
 * its range, its text, and, in the diagram types whose tree records it,
 * whether it is closed.
 */
interface DescriptionBlock {
  readonly type: string
  readonly range: readonly [number, number]
  readonly closed?: boolean
  readonly value: { readonly range: readonly [number, number] } | null
}

/** Whether a node of the tree is a description block (`accDescr { ... }`). */
function isDescriptionBlock(
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
): statement is DescriptionBlock {
  return (
    statement?.type?.endsWith("AccDescrBlockStatement") === true &&
    "value" in statement &&
    (statement.value === null ||
      (typeof statement.value === "object" && "range" in statement.value)) &&
    (!("closed" in statement) || typeof statement.closed === "boolean")
  )
}

/**
 * The parts of a description block that the conversion to the form with the
 * `:` reads: the tokens, the directives beside the braces, and the text.
 */
interface DescriptionBlockParts {
  readonly keyword: Token
  readonly open: Token
  readonly close: Token
  /** The directives between the keyword and the `{`. */
  readonly beforeBrace: readonly Token[]
  /** The directives between the `{` and the text. */
  readonly beforeText: readonly Token[]
  /** The directives between the text and the `}`. */
  readonly afterText: readonly Token[]
  /** The range of the text, without the whitespace around it. */
  readonly value: Range
  readonly text: string
}

/**
 * Reads a description block that the form with the `:` can hold, or returns
 * undefined where the statement stays as written (docs/compatibility.md, A
 * description block on one line): the block has a text of one line, with
 * whitespace around it, also a line break (the form with the `:` has the text
 * on the line of the keyword); directives may stand inside the text and beside
 * the braces, and nothing else may. It stays as written where the text has a
 * line break; where it holds a `%%` or a line separator in a diagram type of
 * `diagramTypesEndingTextAtPercent`; where a treeView text holds a character of
 * the drawing of a box; where a line terminator separates the text from the
 * keyword or from the `}` and a diagram type of `bodiesReadingDirectionLines`
 * holds `direction` in it (also split by a directive); and where the block is
 * not closed or has no text, and where the oldest version that counts reads
 * the block as the value of the empty `accTitle:` or `accDescr:` before it
 * (docs/compatibility.md, Accessibility lines that the oldest version reads to
 * the end). The characters in the `omitted` ranges are not
 * printed (the drawing of a box in a treeView), and count as whitespace.
 */
function readDescriptionBlock(
  source: Source,
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
  omitted: readonly Range[],
  printedFrom?: number,
): DescriptionBlockParts | undefined {
  if (
    !isDescriptionBlock(statement) ||
    isReadAsAccValueByOlderVersions(source, statement)
  ) {
    return undefined
  }
  const block = readBlockText(source, statement, omitted)
  // The rewrite before layout sees the whole line. A block printed alone
  // leaves the preceding colon behind.
  if (
    block !== undefined &&
    (printedFrom === undefined || printedFrom < statement.range[0]) &&
    openingSpaceExposesSemicolon(source, block)
  )
    return undefined
  return block
}

/** The ignored `;` immediately after the block, past any directives. */
function ignoredAfterBlock(source: Source, end: number): number | undefined {
  if (source.ignoredSemicolons.size === 0) return undefined
  const next = findTokensBetween(source, end, lineEndOf(source, end)).find(
    (token) => token.type !== "Directive",
  )
  return next?.type === "IgnoredSemicolon" ? next.range[0] : undefined
}

/**
 * The space of `accDescr: text` breaks a match from a preceding colon to a
 * hash in the text. The new colon cannot reach a hash across that space,
 * so the line rule needs only the space in place of the opening brace
 * (common.md, `style` and `classDef` lines).
 */
function openingSpaceExposesSemicolon(
  source: Source,
  block: DescriptionBlockParts,
): boolean {
  if (!block.text.includes("#")) return false
  const semicolon = ignoredAfterBlock(source, block.close.range[1])
  return (
    semicolon !== undefined &&
    editsChangeSemicolons(
      source,
      lineStartOf(source, block.open.range[0]),
      [{ range: block.open.range, replacement: " " }],
      (offset) => offset === semicolon,
      () => false,
    )
  )
}

/**
 * A space before the keyword breaks the same run as the space after the
 * colon. Keep the gap before a block that needs that run, too.
 */
export function keepsDescriptionGap(source: Source, item: Node): boolean {
  if (!isDescriptionBlock(item) || source.ignoredSemicolons.size === 0)
    return false
  const block = readBlockText(source, item, [])
  return block !== undefined && openingSpaceExposesSemicolon(source, block)
}

/**
 * Reads the parts of a description block whose text the form with the `:` can
 * hold, as `readDescriptionBlock` states, from its range and its text.
 */
function readBlockText(
  source: Source,
  statement: Omit<DescriptionBlock, "type">,
  omitted: readonly Range[],
): DescriptionBlockParts | undefined {
  if (
    statement.value === null ||
    statement.closed === false ||
    diagramTypesStoringTheToken.has(source.root.diagramType)
  ) {
    return undefined
  }
  const { value } = statement
  const tokens = source.root.tokens.filter(
    (token) =>
      !omitted.some(
        (range) => range[0] <= token.range[0] && token.range[1] <= range[1],
      ),
  )
  // The keyword is the first token of the statement, but for the prefix of a
  // branch in the box of a treeView, which the printer draws again.
  const index = tokens.findIndex(
    (token) => token.range[0] >= statement.range[0] && token.type === "Keyword",
  )
  const end = tokens.findIndex((token) => token.range[1] === statement.range[1])
  const parts = index === -1 || end === -1 ? [] : tokens.slice(index, end + 1)
  const open = parts.findIndex(
    (token, at) => at > 0 && token.type === "Punctuator",
  )
  const close = parts.at(-1)
  const inner = parts.slice(open + 1, -1)
  // A diagram type may put the whitespace around the text, and the line breaks
  // there, into the first and the last token of the text; a token of
  // whitespace only is no text.
  const first = inner.findIndex(
    (token) => token.type === "RawText" && !isBlank(token),
  )
  const last = inner.findLastIndex(
    (token) => token.type === "RawText" && !isBlank(token),
  )
  const firstToken = inner.findIndex((token) => token.type === "RawText")
  const lastToken = inner.findLastIndex((token) => token.type === "RawText")
  if (
    open < 1 ||
    close === undefined ||
    textOf(source, parts[open]) !== "{" ||
    textOf(source, close) !== "}" ||
    first === -1 ||
    inner.some(
      (token) => token.type !== "RawText" && token.type !== "Directive",
    ) ||
    parts.slice(1, open).some((token) => token.type !== "Directive") ||
    inner[firstToken].range[0] !== value.range[0] ||
    inner[lastToken].range[1] !== value.range[1]
  ) {
    return undefined
  }
  const beforeBrace = parts.slice(1, open)
  const beforeText = inner.slice(0, first).filter((token) => !isBlank(token))
  const afterText = inner.slice(last + 1).filter((token) => !isBlank(token))
  if (
    ![
      [parts[0], ...beforeBrace, parts[open], ...beforeText, inner[first]],
      [inner[last], ...afterText, close],
    ].every((run) =>
      run.every(
        (token, at) =>
          at === 0 ||
          isWhitespaceBetween(
            source,
            run[at - 1].range[1],
            token.range[0],
            omitted,
          ),
      ),
    ) ||
    findTriviaBetween(source, statement.range[0], statement.range[1]).some(
      (item) => item.type !== "Directive",
    )
  ) {
    return undefined
  }
  const textRange: Range = [
    inner[first].range[0] +
      textOf(source, inner[first]).length -
      textOf(source, inner[first]).trimStart().length,
    inner[last].range[1] -
      (textOf(source, inner[last]).length -
        textOf(source, inner[last]).trimEnd().length),
  ]
  const text = source.text.slice(...textRange)
  const spelled = textRead(source, ...textRange)
  // A lexer that reads a whole line starting at its beginning reads a line
  // with `direction` as the direction of the diagram, before or after the rule
  // of `accDescr`, so the form with the `:` reads the description as a
  // direction where the text of the block stood out of the reach of that rule:
  // after a line terminator that is no part of a line (LF, CR, U+2028, U+2029),
  // or with a directive inside the word, which mermaid.js takes away first.
  const apart =
    holdsLineTerminator(textRead(source, statement.range[0], textRange[0])) ||
    holdsLineTerminator(textRead(source, textRange[1], statement.range[1]))
  const endsAtPercent = diagramTypesEndingTextAtPercent.has(
    source.root.diagramType,
  )
  // A directive that is not closed takes the whitespace after it, line breaks
  // included, so in the form with the `:`, which ends at the line, what follows
  // would go on the line of the text.
  const holdsUnclosedDirective = source.root.directives.some(
    (directive) =>
      !directive.closed &&
      statement.range[0] <= directive.range[0] &&
      directive.range[0] < statement.range[1],
  )
  if (
    holdsLineBreak(spelled) ||
    holdsUnclosedDirective ||
    (apart &&
      bodiesReadingDirectionLines.has(source.root.body.type) &&
      spelled.toLowerCase().includes("direction")) ||
    (source.root.diagramType === "treeView" &&
      [...spelled].some((character) =>
        treeviewBoxCharacters.includes(character),
      )) ||
    (endsAtPercent &&
      (spelled.includes("\u2028") ||
        spelled.includes("\u2029") ||
        spelled.includes("%%")))
  ) {
    return undefined
  }
  return {
    keyword: parts[0],
    open: parts[open],
    close,
    beforeBrace,
    beforeText,
    afterText,
    value: textRange,
    text,
  }
}

/**
 * Whether the form with the `:` can hold a description block, so that without
 * the directives beside its braces it is written on the line of its keyword.
 */
export function isHeldByColonForm(
  source: Source,
  statement: Omit<DescriptionBlock, "type">,
): boolean {
  return readBlockText(source, statement, []) !== undefined
}

/**
 * Where to break the line after a block rewritten before layout, "trivia"
 * if nothing else is read on the line, or undefined to leave it for layout.
 * A graph needs the colon form before spacing the styles and gaps of a
 * joined line: the description will read any newly exposed `;` to its end
 * (docs/flowchart.md, Statements one per line, and docs/agentflow.md,
 * Kept lines). Where `end` moves, the ignored `;` stays with the description.
 */
function followingOf(
  source: Source,
  statement: Node,
  block: DescriptionBlockParts,
): number | "trivia" | undefined {
  const end = statement.range[1]
  const line = lineStartOf(source, end - 1)
  const semicolon = ignoredAfterBlock(source, end)
  const kept =
    semicolon === undefined
      ? undefined
      : statement.type === "FlowchartAccDescrBlockStatement"
        ? findFlowchartKeptLines(source)
        : statement.type === "AgentflowAccDescrBlockStatement"
          ? findAgentflowKeptLines(source)
          : undefined
  const joined =
    kept !== undefined && kept.joined.has(line) && !kept.verbatim.has(line)
  const hasDirective =
    block.beforeBrace.length > 0 || block.beforeText.length > 0
  if (!joined && !hasDirective) return undefined
  if (!holdsStatementAfter(source, end)) {
    return commentsAfterAllowed(source, end) ? "trivia" : undefined
  }
  if (joined && semicolon !== undefined) {
    const [container] = nodesAt(source, semicolon)
    if (
      (container?.type !== "FlowchartSubgraphStatement" &&
        container?.type !== "AgentflowFlowStatement" &&
        container?.type !== "AgentflowGlobalStatement") ||
      container.body.at(-1) !== statement
    )
      return undefined
    const closing = findGraphEndKeyword(source, container).range[0]
    return closing < lineEndOf(source, end) &&
      textRead(source, end, closing).trim() === "" &&
      commentsAfterAllowed(source, end) &&
      splitsClosing(source, kept, closing)
      ? closing
      : undefined
  }
  // A C4 diagram keeps the statements next to an empty block on their line.
  return source.root.diagramType !== "c4" &&
    !findLinesWithOwnSemicolons(source).has(line) &&
    !findLinesEndedBySemicolon(source).has(line)
    ? end
    : undefined
}

/**
 * The accessibility description `accDescr: text` that stands for a statement
 * `accDescr { text }`, or undefined where the statement stays as written
 * (docs/compatibility.md, A description block on one line). mermaid.js reads
 * the two forms the same, and the examples in its documentation use the form
 * with the `:` for a text of one line and never the block on one line. The
 * block is read by `readDescriptionBlock`. A directive before the `{` or
 * between the `{` and the text is not printed here: `rewriteDescriptionBlocks`
 * writes such a block with the `:` before the text is read, so that the rules
 * of the diagram type print the whitespace next to the directive. The caller
 * prints the statement on a line of its own, where no statement stays with it
 * on its line, as the form with the `:` runs to the end of the line. Where
 * what the source holds after the statement stays on its printed line, the
 * caller passes `keepsFollowingOnItsLine`. The statement then stays as written
 * where anything but whitespace and trivia follows it on its line. The caller
 * passes `printedFrom` at the first preceding statement that stays on the
 * printed line, or at the block itself when it is printed alone; for a stretch,
 * it is the stretch start, but never before the source line of the block.
 */
export function printAccessibilityLine(
  source: Source,
  statement:
    | {
        readonly type?: string
        readonly range: readonly [number, number]
      }
    | undefined,
  printedFrom: number,
  keepsFollowingOnItsLine = false,
  omitted: readonly Range[] = [],
): string | undefined {
  const block = readDescriptionBlock(source, statement, omitted, printedFrom)
  if (
    block === undefined ||
    statement === undefined ||
    block.beforeBrace.length > 0 ||
    block.beforeText.length > 0 ||
    (keepsFollowingOnItsLine &&
      holdsStatementAfter(source, statement.range[1])) ||
    holdsKeptSemicolonAfter(source, statement.range[1]) ||
    !commentsAfterAllowed(source, statement.range[1])
  ) {
    return undefined
  }
  // Keep the block where joining its lines changes the ignored `;` or the
  // end of its last line. Include only preceding statements that stay on its
  // printed line, since the line rule reads them too (docs/compatibility.md,
  // A description block on one line).
  if (
    spansLinesThatCannotJoin(source, printedFrom, statement.range[1], {
      ignoresTrivia: true,
    })
  ) {
    return undefined
  }
  // Whitespace before a directive that follows the text is kept as one space,
  // or none where the source has none.
  // The first one takes the space also where it touches the text, in a diagram
  // type that prints one there at the end of a line.
  const trailingDirectives = block.afterText
    .map(
      (token, index) =>
        (isWhitespace(source.text[token.range[0] - 1]) ||
        (index === 0 && takesSpaceAfterRewrittenText(source, token))
          ? " "
          : "") + textOf(source, token),
    )
    .join("")
  return `${printedToken(source, block.keyword)}: ${
    staysAsWritten(source, ...block.value)
      ? block.text
      : collapseRuns(block.text)
  }${trailingDirectives}`
}

/**
 * Whether a `;` that stays on the line follows the block that ends at `end`,
 * with only a comment or a directive after it on the line: the `;` is no `;` that
 * the line rule of mermaid.js ignores, the printer prints it with what follows,
 * and the form with the `:` would read it as a character of the text, which
 * changes the description (docs/compatibility.md, A description block on one
 * line). A `;` that a statement after the block holds is not on the line of the
 * block: that statement is printed on a line of its own, with its `;`.
 */
function holdsKeptSemicolonAfter(source: Source, end: number): boolean {
  const lineEnd = lineEndOf(source, end)
  const following = source.root.tokens.find(
    (token) =>
      end <= token.range[0] &&
      token.range[0] < lineEnd &&
      token.value !== ";" &&
      token.type !== "Directive",
  )
  const limit = following?.range[0] ?? lineEnd
  return source.root.tokens.some(
    (token) =>
      token.value === ";" &&
      end <= token.range[0] &&
      token.range[1] <= limit &&
      !source.ignoredSemicolons.has(token.range[0]) &&
      findTriviaBetween(source, token.range[1], lineEnd).length > 0 &&
      findStatementAfter(source, token.range[1]) === undefined &&
      !isEmptyStatementInBlock(source, token.range),
  )
}

/**
 * Whether the `;` at `range` is an empty statement of a block, which the
 * printer prints as a statement on a line of its own, so that it stays no `;`
 * on the line of the description block: an empty statement of the body of the
 * diagram is dropped, and the `;` stays with the line.
 */
export function isEmptyStatementInBlock(source: Source, range: Range): boolean {
  let found = false

  /** Looks for the empty statement below `node`, whose depth is `depth`. */
  function visit(node: Node, depth: number): void {
    if (
      depth > 1 &&
      node.type.endsWith("EmptyStatement") &&
      node.range[0] === range[0] &&
      node.range[1] === range[1]
    ) {
      found = true
    }
    for (const key of visitorKeys[node.type]) {
      const value = (node as unknown as Record<string, unknown>)[key]
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child !== null && child !== undefined)
          visit(child as Node, depth + 1)
      }
    }
  }

  visit(source.root.body, 0)
  return found
}

/**
 * Whether the comments that follow a block on its line leave the form with the
 * `:` the same: there are none, or the diagram type ends the text of the form
 * with the `:` before a `%%` and they start with a `%%`. A comment of another
 * kind in such a diagram type (the `; c` of an ABNF diagram, the `# c` of a
 * PEG diagram, the `(* c *)` of an EBNF diagram, and the comment that opens
 * with a slash and an asterisk in a railroad and an EBNF diagram) is part of
 * the text of the form with the `:`.
 */
function commentsAfterAllowed(source: Source, end: number): boolean {
  const endsTextAtPercent =
    diagramTypesEndingTextAtPercent.has(source.root.diagramType) &&
    !diagramTypesWithJisonAccessibilityLines.has(source.root.diagramType)
  // The comments after a statement that follows the block on its line stay
  // with that statement, which goes to a line of its own.
  return findTriviaBetween(
    source,
    end,
    findStatementAfter(source, end) ?? lineEndOf(source, end),
  ).every(
    (item) =>
      item.type === "Directive" ||
      textRead(source, ...item.range) === "" ||
      (endsTextAtPercent && source.text.startsWith("%%", item.range[0])),
  )
}

/**
 * Write the colon form before layout where the diagram's own rules need
 * to see it: a directive precedes the opening brace or the text, or a
 * joined graph line holds an ignored `;` after the block. The same rules
 * then apply as for a written `accDescr:` (docs/compatibility.md, A
 * description block on one line). Where a statement moves to its own
 * line, break before it, leaving an ignored `;` with the description.
 */
export function rewriteDescriptionBlocks(source: Source): string | undefined {
  const edits: [number, number, string][] = []
  forEachNode(source.root.body, (node) => {
    const block = readDescriptionBlock(source, node, [])
    if (
      block === undefined ||
      holdsLineBreak(readOnOneLine(source, block, node.range)) ||
      staysOnTimelineHeaderLine(source, node)
    ) {
      return
    }
    const following = followingOf(source, node, block)
    if (following === undefined) return
    if (typeof following === "number") edits.push([following, following, "\n"])
    let gapStart = block.open.range[0]
    while (isWhitespace(source.text[gapStart - 1])) gapStart--
    let textStart = block.open.range[1]
    while (isWhitespace(source.text[textStart])) textStart++
    let textEnd = block.close.range[0]
    while (isWhitespace(source.text[textEnd - 1])) textEnd--
    edits.push([gapStart, textStart, ": "], [textEnd, block.close.range[1], ""])
  })
  if (edits.length === 0) return undefined
  let text = source.text
  for (const [start, end, replacement] of edits.sort((a, b) => b[0] - a[0])) {
    text = text.slice(0, start) + replacement + text.slice(end)
  }
  return text
}

/**
 * The line feed after directives at the end of the keyword's line of a
 * description block, which the printer joins (see `findLineFeedAfterDirective`).
 */
function findJoinedLineFeed(
  source: Source,
  block: DescriptionBlockParts,
): number | undefined {
  return findLineFeedAfterDirective(
    source,
    block.keyword.range[1],
    block.open.range[0],
  )
}

/**
 * The text of a description block at `range` as mermaid.js reads it, without
 * the line feed that the printer joins (see `findJoinedLineFeed`).
 */
function readOnOneLine(
  source: Source,
  block: DescriptionBlockParts,
  [start, end]: Range,
): string {
  const lineFeed = findJoinedLineFeed(source, block)
  return lineFeed === undefined
    ? textRead(source, start, end)
    : textRead(source, start, lineFeed) + textRead(source, lineFeed + 1, end)
}

/** Calls `visit` for every node below `node`, in order. */
export function forEachNode(node: Node, visit: (node: Node) => void): void {
  visit(node)
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child !== null && child !== undefined)
        forEachNode(child as Node, visit)
    }
  }
}

/** The text of a token. */
function textOf(source: Source, token: Token): string {
  return source.text.slice(...token.range)
}

/**
 * Whether only whitespace lies between two offsets, not counting the
 * characters in the `omitted` ranges.
 */
function isWhitespaceBetween(
  source: Source,
  start: number,
  end: number,
  omitted: readonly Range[] = [],
): boolean {
  for (let offset = start; offset < end; offset++) {
    if (
      !isWhitespace(source.text[offset]) &&
      !omitted.some((range) => range[0] <= offset && offset < range[1])
    ) {
      return false
    }
  }
  return true
}

/** Whether a token is a text of whitespace only. */
function isBlank(token: Token): boolean {
  return token.type === "RawText" && token.value.trim() === ""
}

/**
 * Whether a text holds a character that ends a line for a rule that reads from
 * the start of a line to its end: LF, CR, U+2028, or U+2029.
 */
function holdsLineTerminator(text: string): boolean {
  return [...text].some((character) => "\n\r\u2028\u2029".includes(character))
}

/**
 * Whether a text holds a line break (LF or CR) that the form with the `:`
 * would end its text at.
 */
function holdsLineBreak(text: string): boolean {
  return [...text].some((character) => lineBreakCharacters.includes(character))
}
