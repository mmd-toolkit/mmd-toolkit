import type {
  AgentflowArrow,
  AgentflowLabel,
  AgentflowOpeningArrow,
  AgentflowStatement,
  FlowchartArrow,
  FlowchartLabel,
  FlowchartOpeningArrow,
  FlowchartStatement,
  Node,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import {
  findAgentflowKeptLines,
  findContainerHeaderEnd,
} from "./agentflow-kept-lines.ts"
import { findFlowchartKeptLines } from "./flowchart-kept-lines.ts"
import { includesLineSeparator } from "./gap.ts"
import { printsStatementAsWritten } from "./graph-written-statements.ts"
import {
  canIgnoreSemicolon,
  changesSemicolonsOfJoinedLines,
  findHoldingStatement,
  findKeptBreaks,
  findSemicolonsIgnoredAfterEdits,
  gapKeepsLineBreak,
  isInsideStyleRuleStretch,
  lineEndOf,
  lineStartOf,
  printsSeparatorGapAsSpaces,
  spansLines,
  touchesStyleRuleStretch,
} from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import { childrenOf, walk } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveRangeAt,
  findFirstIndex,
  isInlineWhitespace,
  isStructural,
  mergeRanges,
  textRead,
} from "./source.ts"
import type { Respelling } from "./spelling.ts"
import { gapAfterMark } from "./tag-attributes.ts"

/**
 * The opening and the closing arrow of a link whose label is written between
 * two arrows (`-- text -->`), by the arrow that a label between `|` follows
 * (`-->|text|`).
 */
const labelledArrows: Readonly<
  Record<string, { readonly opening: string; readonly closing: string }>
> = {
  "-->": { opening: "--", closing: "-->" },
  "---": { opening: "--", closing: "---" },
  "--o": { opening: "--", closing: "--o" },
  "--x": { opening: "--", closing: "--x" },
  "-.->": { opening: "-.", closing: ".->" },
  "-.-": { opening: "-.", closing: ".-" },
  "==>": { opening: "==", closing: "==>" },
  "===": { opening: "==", closing: "===" },
}

/** The characters of a label that either form of a link writes the same. */
const plainLabelCharacters =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 _,?!"

/**
 * The form of the label of a link that the examples in the documentation of
 * the pinned mermaid.js use at least twice as often as the other, by the
 * diagram type (docs/compatibility.md, Spellings that are drawn the same):
 * between two arrows in an agentflow diagram, between `|` in a swimlane
 * diagram. The label of a flowchart stays as written.
 */
const labelForms: Readonly<Record<string, "arrows" | "pipes">> = {
  agentflow: "arrows",
  swimlane: "pipes",
}

/**
 * The arrows that a link with a label written between two arrows can have, by
 * the diagram type: an agentflow diagram reads the other arrows between `|`
 * only. A swimlane diagram reads all of them.
 */
const arrowsBetween: Readonly<Record<string, readonly string[]>> = {
  agentflow: ["-->", "--x"],
  swimlane: Object.keys(labelledArrows),
}

type Arrow = AgentflowArrow | FlowchartArrow
type OpeningArrow = AgentflowOpeningArrow | FlowchartOpeningArrow
type Label = AgentflowLabel | FlowchartLabel

/**
 * Records, for each link whose label is plain text (letters, digits, spaces,
 * `_`, `,`, `?`, `!`, and `%%`; a label in quotes counts when the printer writes
 * it without them, which `found` holds already), and for each markdown label of
 * a swimlane diagram, the label in the form of the diagram type: the stretch
 * from the arrow to the second `|` becomes the stretch from the opening arrow
 * to the closing arrow, or the other way round, with the arrows that mermaid.js
 * reads the same. Only whitespace lies between the tokens of the stretch;
 * between the arrow and the `|` of an agentflow link, directives may lie too,
 * and the label is then recorded as two stretches around them.
 * A label between `|` is written only where what follows the closing arrow
 * can follow a `|` (docs/flowchart.md, Link label form).
 */
export function findLinkLabelRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const form = labelForms[source.root.diagramType]
  if (form === undefined) return
  const links: Node[] = []
  walk(source.root, (node) => {
    if (node.type === "FlowchartLink" || node.type === "AgentflowLink") {
      links.push(node)
    }
  })
  const tokens = source.root.tokens
  // The other forms chosen so far: the line rule reads a line as a whole.
  const chosen: TextEdit[] = []
  for (const link of links) {
    let arrow: Arrow | null = null
    let opening: OpeningArrow | null = null
    let label: Label | null = null
    for (const child of childrenOf(link)) {
      if (
        child.type === "AgentflowOpeningArrow" ||
        child.type === "FlowchartOpeningArrow"
      ) {
        opening = child
      } else if (
        child.type === "AgentflowArrow" ||
        child.type === "FlowchartArrow"
      ) {
        arrow = child
      } else if (
        child.type === "AgentflowLabel" ||
        child.type === "FlowchartLabel"
      ) {
        label = child
      }
    }
    if (arrow === null || label === null) continue
    const isMarkdown = label.kind === "markdown"
    if (isMarkdown && form !== "pipes") continue
    // A label in quotes that is printed without them is a text here, in the
    // form that the printer writes (quote-form.ts).
    const unquoted =
      label.kind === "string" ? found.get(label.range[0]) : undefined
    if (
      label.kind === "string" &&
      (unquoted === undefined || unquoted.end !== label.range[1])
    )
      continue
    const text = unquoted?.text ?? source.text.slice(...label.range)
    // Between `|` without quotes the lexer of agentflow rejects a `%`, so a
    // label with `%%` loses its quotes only where it moves between the arrows.
    if (form === "arrows" && opening === null && text.includes("%%"))
      found.delete(label.range[0])
    if (
      text.trim() === "" ||
      (!isMarkdown &&
        [...text.replaceAll("%%", "")].some(
          (character) => !plainLabelCharacters.includes(character),
        ))
    ) {
      continue
    }
    const index = findFirstIndex(
      tokens,
      (token) => token.range[0] >= label.range[0],
    )
    if (form === "arrows" && opening === null) {
      // The arrow stands before the `|`, also with directives between them.
      let arrowIndex = index - 2
      while (tokens[arrowIndex].type === "Directive") arrowIndex--
      const stretch = tokens.slice(arrowIndex, index + 2)
      const parts = [stretch[0], ...stretch.slice(-3)]
      const printedArrow =
        found.get(arrow.range[0])?.text ?? textOf(source, parts[0])
      const arrows = labelledArrows[printedArrow]
      if (
        arrows === undefined ||
        !arrowsBetween[source.root.diagramType].includes(printedArrow) ||
        parts.length !== 4 ||
        parts[0].range[0] !== arrow.range[0] ||
        textOf(source, parts[1]) !== "|" ||
        textOf(source, parts[3]) !== "|" ||
        !isOnlyBlanksBetween(source, stretch)
      ) {
        continue
      }
      // Directives between the arrow and the `|` stay between the arrow that
      // opens the label and its text. Text printed as written puts no space
      // beside them, so the link keeps its written form there.
      // Where the line rule reads in the link, no space is put beside them
      // either, and mermaid.js can read the arrow, the directives, and the
      // text that then touch as another arrow (`--%%{d}%%x` as `--x`).
      // A U+2028 or a U+2029 keeps the two sides touching there too, also one
      // that an unclosed directive takes.
      if (stretch.length > parts.length) {
        if (
          includesLineSeparator(
            source.text.slice(parts[0].range[1], parts[1].range[0]),
          ) ||
          touchesStyleRuleStretch(
            source,
            stretch[0].range[0],
            parts[3].range[1],
          )
        )
          continue
        found.set(parts[0].range[0], {
          end: parts[0].range[1],
          text: arrows.opening,
          formattedOnly: true,
        })
        found.set(parts[1].range[0], {
          end: parts[3].range[1],
          text: `${text} ${arrows.closing}`,
          formattedOnly: true,
        })
        continue
      }
      const respelled = `${arrows.opening} ${text} ${arrows.closing}`
      const range: Range = [parts[0].range[0], parts[3].range[1]]
      const edit = { range, replacement: respelled }
      if (changesIgnoredSemicolons(source, edit, chosen)) continue
      chosen.push(edit)
      found.delete(label.range[0])
      found.set(range[0], { end: range[1], text: respelled })
    } else if (form === "pipes" && opening !== null) {
      // The `"` after the arrow has to stay against its `=` (`gapAfterMark`).
      if (gapAfterMark(source, arrow) === "none") continue
      const parts = tokens.slice(index - 1, index + 2)
      const openingText = textOf(source, parts[0])
      const closingText = textOf(source, parts[2])
      const pipeArrow = Object.keys(labelledArrows).find(
        (candidate) =>
          labelledArrows[candidate].opening === openingText &&
          labelledArrows[candidate].closing === closingText,
      )
      if (
        pipeArrow === undefined ||
        !arrowsBetween[source.root.diagramType].includes(pipeArrow) ||
        parts.length !== 3 ||
        parts[0].range[0] !== opening.range[0] ||
        parts[2].range[0] !== arrow.range[0] ||
        !isOnlyBlanksBetween(source, parts)
      ) {
        continue
      }
      const stretch = findStretchToNode(source, tokens, index + 1)
      const node = stretch[stretch.length - 1]
      const between = source.text.slice(arrow.range[1], node.range[0])
      // A line break that stays there is rejected after the second `|`, so the
      // link keeps its written form.
      if (
        between.includes("\r") ||
        keepsLineBreak(source, arrow.range[1], node.range[0])
      )
        continue
      // Keep the separator of a gap on one line, even inside a directive. If
      // the gap became a space, the second formatting would move the label
      // between `|`.
      if (includesLineSeparator(between) && !between.includes("\n")) {
        found.delete(label.range[0])
        found.set(opening.range[0], {
          end: node.range[1],
          text: source.text.slice(opening.range[0], node.range[1]),
        })
        continue
      }
      // Where the line rule may read the whitespace, each run on either
      // side of a directive or an ignored `;` becomes one space.
      const gaps = findWhitespaceRuns(source, stretch)
      if (
        gaps.length > 1 &&
        isInsideStyleRuleStretch(source, arrow.range[1], node.range[0])
      )
        continue
      // Text printed as written keeps this whitespace, and only one character
      // of it can follow a `|`: with more, the link stays as written there,
      // and its label is still printed in its own form.
      const formattedOnly = gaps.join("").length > 1
      const edit: TextEdit = {
        range: [parts[0].range[0], parts[2].range[1]],
        replacement: `${pipeArrow}|${text}|`,
      }
      if (changesIgnoredSemicolons(source, edit, chosen)) continue
      chosen.push(edit)
      if (!formattedOnly) found.delete(label.range[0])
      found.set(parts[0].range[0], {
        end: parts[2].range[1],
        text: `${pipeArrow}|${text}|`,
        formattedOnly,
      })
    }
  }
}

const statementBreaks = new WeakMap<Node, ReadonlySet<number>>()

/**
 * The line breaks of a statement that are not joined where its layout prints it
 * (see `findKeptBreaks`); the layout of a flow that asks here is that of its
 * heading. They are found once for a statement: each link of a chain asks for
 * them.
 */
function findStatementBreaks(
  source: Source,
  statement: Node,
): ReadonlySet<number> {
  let kept = statementBreaks.get(statement)
  if (kept === undefined) {
    const [start, end] = statement.range
    kept = findKeptBreaks(
      source,
      start,
      statement.type === "AgentflowFlowStatement"
        ? findContainerHeaderEnd(source, statement)
        : end,
    )
    statementBreaks.set(statement, kept)
  }
  return kept
}

const writtenRangesBySource = new WeakMap<Source, readonly Range[]>()

/**
 * Whether the character at `offset` stands on a line that the printer prints as
 * written.
 */
function isPrintedAsWritten(source: Source, offset: number): boolean {
  let ranges = writtenRangesBySource.get(source)
  if (ranges === undefined) {
    const { writtenRanges } =
      source.root.diagramType === "agentflow"
        ? findAgentflowKeptLines(source)
        : findFlowchartKeptLines(source)
    ranges = mergeRanges(writtenRanges)
    writtenRangesBySource.set(source, ranges)
  }
  const next = findFirstIndex(ranges, ([start]) => start > offset)
  return next > 0 && offset < ranges[next - 1][1]
}

/**
 * Whether the printer keeps a line break from `from` to `to`, a place between
 * two units of a statement or after it: one in a directive, on a line or in a
 * statement that is printed as written, or one that is not joined (see
 * `gapKeepsLineBreak`).
 */
export function keepsLineBreak(
  source: Source,
  from: number,
  to: number,
): boolean {
  if (!source.text.slice(from, to).includes("\n")) return false
  for (
    let at = source.text.indexOf("\n", from);
    at !== -1 && at < to;
    at = source.text.indexOf("\n", at + 1)
  )
    if (
      findDirectiveRangeAt(source, at) !== undefined ||
      isPrintedAsWritten(source, at)
    )
      return true
  const statement = findHoldingStatement(source, from)!
  if (
    printsStatementAsWritten(
      source,
      statement as AgentflowStatement | FlowchartStatement,
    )
  )
    return true
  const kept = findStatementBreaks(source, statement)
  return gapKeepsLineBreak(source, kept, from, to)
}

/**
 * The tokens from the closing arrow at `arrow` to the node after it, past the
 * directives and the `;` that the line rule ignores.
 */
function findStretchToNode(
  source: Source,
  tokens: readonly Token[],
  arrow: number,
): readonly Token[] {
  let node = arrow + 1
  while (!isStructural(source, tokens[node])) node++
  return tokens.slice(arrow, node + 1)
}

/**
 * The runs of whitespace that mermaid.js reads between the tokens. A directive
 * that is not closed takes the whitespace after it (common.md, Where a
 * directive is).
 */
function findWhitespaceRuns(
  source: Source,
  tokens: readonly Token[],
): readonly string[] {
  return tokens
    .slice(1)
    .map((token, index) =>
      textRead(source, tokens[index].range[1], token.range[0]),
    )
    .filter((gap) => gap !== "")
}

/**
 * Whether the other form of a link, written by `edit` beside the forms in
 * `chosen`, changes which `;` the line rule ignores: the two forms of a link
 * have their spaces at other places (docs/flowchart.md, Link label form). A
 * statement of several lines is compared as printed, with the lines joined
 * that the printer joins.
 */
function changesIgnoredSemicolons(
  source: Source,
  edit: TextEdit,
  chosen: readonly TextEdit[],
): boolean {
  const statement = findHoldingStatement(source, edit.range[0])!
  const [first, end] = statement.range
  // A form chosen for a statement before this one can reach from an earlier
  // line onto its first line; the lines are then compared from where it starts.
  const start = chosen.reduceRight((from, { range }) => {
    const line = lineStartOf(source, from)
    return range[0] < line && range[1] > line ? range[0] : from
  }, first)
  if (spansLines(source, start, end)) {
    if (!statementCanIgnoreSemicolon(source, statement, start)) return false
    return changesSemicolonsOfJoinedLines(
      source,
      start,
      end,
      findJoinedBreaks(source, start, end),
      // Those of other statements of these lines are read with them.
      chosen.filter(
        ({ range }) =>
          range[0] >= lineStartOf(source, start) &&
          range[1] <= lineEndOf(source, end - 1),
      ),
      edit,
    )
  }
  if (!touchesStyleRuleStretch(source, ...edit.range)) return false
  const line = lineStartOf(source, edit.range[0])
  const others = chosen.filter(
    ({ range }) => lineStartOf(source, range[0]) === line,
  )
  const before = findSemicolonsIgnoredAfterEdits(source, line, others)
  const after = findSemicolonsIgnoredAfterEdits(source, line, [...others, edit])
  return before.join() !== after.join()
}

/**
 * The line feeds from `start` to `end` that end a line for mermaid.js (see
 * `lineEndOf`) and that the printer turns into whitespace: those between tokens
 * that it does not keep (see `keepsLineBreak`). One inside a value, as in a
 * string or a data block, stays where it is.
 */
function findJoinedBreaks(
  source: Source,
  start: number,
  end: number,
): ReadonlySet<number> {
  const { tokens } = source.root
  const joined = new Set<number>()
  for (
    let at = lineEndOf(source, start);
    at < end;
    at = lineEndOf(source, at + 1)
  ) {
    const token = tokens[findFirstIndex(tokens, ({ range }) => range[1] > at)]
    const isInValue = token !== undefined && token.range[0] <= at
    if (!isInValue && !keepsLineBreak(source, at, at + 1)) joined.add(at)
  }
  return joined
}

const semicolonStatements = new WeakMap<Node, boolean>()

/**
 * Whether the line rule can ignore a `;` of the lines from that of `start` to
 * the last of a statement. It is found once for a statement: each link of a
 * chain asks for it with the same `start`.
 */
function statementCanIgnoreSemicolon(
  source: Source,
  statement: Node,
  start: number,
): boolean {
  let can = semicolonStatements.get(statement)
  if (can === undefined) {
    const [, end] = statement.range
    can = canIgnoreSemicolon(
      source,
      lineStartOf(source, start),
      lineEndOf(source, end - 1),
    )
    semicolonStatements.set(statement, can)
  }
  return can
}

/** The text of a token, or an empty text where there is no token. */
function textOf(source: Source, token: Token | undefined): string {
  return token === undefined ? "" : source.text.slice(...token.range)
}

/**
 * Whether nothing but whitespace that does not end its line lies between
 * consecutive tokens (a no-break space beside a label is dropped as a space
 * is), or a gap that is printed as spaces (`printsSeparatorGapAsSpaces`).
 */
function isOnlyBlanksBetween(
  source: Source,
  tokens: readonly Token[],
): boolean {
  return tokens.every((token, index) => {
    if (index === 0) return true
    const from = tokens[index - 1].range[1]
    return (
      ([...source.text.slice(from, token.range[0])].every(
        (character) => character === "\n" || isInlineWhitespace(character),
      ) &&
        !keepsLineBreak(source, from, token.range[0])) ||
      printsSeparatorGapAsSpaces(source, from, token.range[0])
    )
  })
}
