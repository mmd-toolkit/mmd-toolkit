import type { Doc, ParserOptions } from "prettier"
import { utils } from "prettier/doc"
import type {
  Node,
  EventmodelingDiagram,
  EventmodelingBodyItem,
  EventmodelingGwtClause,
  EventmodelingGwtItem,
  EventmodelingGwtStatement,
  EventmodelingTitleStatement,
  EventmodelingAccTitleStatement,
  EventmodelingAccDescrStatement,
  EventmodelingAccDescrBlockStatement,
  EventmodelingDataEntityStatement,
  EventmodelingNoteStatement,
  EventmodelingTimeFrameStatement,
  EventmodelingResetFrameStatement,
  EventmodelingModelEntityStatement,
  EventmodelingIgnoredText,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { readOnce, readOnceEach } from "./collections.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import type { HiddenOpenBlockLayout } from "./flat-hidden-diagram.ts"
import {
  isFollowedByDirectivesOnly,
  readGap,
  takesSpaceAtLineEnd,
} from "./gap.ts"
import { isSpacesAndTabs, protectHiddenGaps } from "./hidden-forms.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  findItemsForOwnLine,
  keptAsWritten,
  layoutKeywordHeader,
  keepsLinesForLineRule,
  protectSemicolonPrefixes,
  replaceInAtoms,
  spansLinesThatCannotJoin,
  walk,
} from "./layout.ts"
import { isLineBreak } from "./layout.ts"
import { indentationOf } from "./lines.ts"
import { findLineFeedAfterDirective } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { touchingDirectiveEdits } from "./statement-rules.ts"
import { collapseRunEdits } from "./text-runs.ts"
import {
  findDirectiveRangeAt,
  findStructuralToken,
  findTokenStartingAt,
  findTokensBetween,
  findTriviaBetween,
  isCssWhitespace,
  isSpaceOrTab,
  isWhitespace,
  findDirectiveRangeStartingAt,
  textRead,
} from "./source.ts"

/**
 * Where the `data` declarations start that a frame reads: the first one of the
 * name that the frame refers to. mermaid.js draws nothing of any other `data`
 * block, nor of a note.
 */
export const findReadData: (diagram: Node) => ReadonlySet<number | undefined> =
  readOnce((diagram) => {
    const declarations = new Map<string, number>()
    const names: string[] = []
    for (const statement of (diagram as EventmodelingDiagram).body) {
      if (statement.type === "EventmodelingDataEntityStatement") {
        const { name } = statement.name
        if (!declarations.has(name)) declarations.set(name, statement.range[0])
      } else if (
        (statement.type === "EventmodelingTimeFrameStatement" ||
          statement.type === "EventmodelingResetFrameStatement") &&
        statement.dataReference !== null
      )
        names.push(statement.dataReference.name.name)
    }
    return new Set(names.map((name) => declarations.get(name)))
  })

/** Values retain their written spelling, including leading zeroes and quotes. */
export const eventmodelingValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "EventmodelingLiteral",
  "EventmodelingIgnoredText",
])

export type EventmodelingStatement =
  EventmodelingBodyItem | EventmodelingGwtClause | EventmodelingGwtItem

type ClassifiedStatement =
  | { readonly kind: "gwt"; readonly statement: EventmodelingGwtStatement }
  | { readonly kind: "clause"; readonly statement: EventmodelingGwtClause }
  | {
      readonly kind: "common"
      readonly statement:
        | EventmodelingTitleStatement
        | EventmodelingAccTitleStatement
        | EventmodelingAccDescrStatement
        | EventmodelingAccDescrBlockStatement
    }
  | {
      readonly kind: "data"
      readonly statement:
        EventmodelingDataEntityStatement | EventmodelingNoteStatement
    }
  | {
      readonly kind: "ordinary"
      readonly statement:
        | EventmodelingTimeFrameStatement
        | EventmodelingResetFrameStatement
        | EventmodelingModelEntityStatement
        | EventmodelingGwtItem
    }
  | { readonly kind: "hidden"; readonly statement: EventmodelingIgnoredText }

/** One exhaustive classification controls body, common and data boundaries. */
export function classifyEventmodelingStatement(
  statement: EventmodelingStatement,
): ClassifiedStatement {
  switch (statement.type) {
    case "EventmodelingGwtStatement":
      return { kind: "gwt", statement }
    case "EventmodelingGwtClause":
      return { kind: "clause", statement }
    case "EventmodelingTitleStatement":
    case "EventmodelingAccTitleStatement":
    case "EventmodelingAccDescrStatement":
    case "EventmodelingAccDescrBlockStatement":
      return { kind: "common", statement }
    case "EventmodelingDataEntityStatement":
    case "EventmodelingNoteStatement":
      return { kind: "data", statement }
    case "EventmodelingTimeFrameStatement":
    case "EventmodelingResetFrameStatement":
    case "EventmodelingModelEntityStatement":
    case "EventmodelingGwtItem":
      return { kind: "ordinary", statement }
    case "EventmodelingIgnoredText":
      return { kind: "hidden", statement }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown eventmodeling item ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/** The header's first atom follows every retained pre-header native form. */
export function layoutEventmodelingHeader(
  source: Source,
  diagram: EventmodelingDiagram,
): AtomLayout {
  return layoutKeywordHeader(
    source,
    expectToken(
      findStructuralToken(
        source,
        diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
      ),
      "the eventmodeling header",
    ),
  )
}

/**
 * A common statement stays as written, except that a directive at the start of
 * the text of a `title` or of an `accDescr:` line, after whitespace, has a space
 * after it. No drawing shows that blank; the tooltip of an `accTitle` does, so
 * it keeps a directive as written (docs/eventmodeling.md, Title).
 */
function layoutCommonStatement(
  source: Source,
  statement: Extract<
    ReturnType<typeof classifyEventmodelingStatement>,
    { kind: "common" }
  >["statement"],
  options: ParserOptions<MermaidAst>,
): AtomLayout {
  const [start, end] = statement.range
  const atoms: Atom[] = [{ start, end }]
  if (statement.type === "EventmodelingAccDescrBlockStatement") {
    const text = formatDescriptionBlock(
      source,
      statement,
      indentationOf(options, 1),
    )
    if (text !== source.text.slice(start, end))
      atoms[0] = { start, end, doc: utils.replaceEndOfLine(text) }
  } else if (
    statement.type === "EventmodelingTitleStatement" ||
    statement.type === "EventmodelingAccDescrStatement"
  ) {
    // The text follows the `:` of an `accDescr:` line and the keyword of a
    // `title`.
    const delimiter = statement.type === "EventmodelingTitleStatement" ? 0 : 1
    const token = expectToken(
      findTokensBetween(source, start, end).filter(
        (item) => item.type !== "Directive",
      )[delimiter],
      "an eventmodeling title or description",
    )
    replaceInAtoms(
      source,
      atoms,
      touchingDirectiveEdits(source, [token.range[1], end]),
    )
    // No drawing shows the text of a `title`, and a description is read with
    // its runs as one space (docs/eventmodeling.md, Title).
    if (
      findTriviaBetween(source, start, end).every(
        (item) => item.type !== "Directive",
      )
    ) {
      // Blanks before a comment on the line are one gap, which the collapsing
      // of runs prints as one space.
      let textEnd = end
      if (end === source.text.length || isLineBreak(source.text[end]))
        while (
          textEnd > token.range[1] &&
          isSpaceOrTab(source.text[textEnd - 1])
        )
          textEnd--
      replaceInAtoms(source, atoms, [
        ...collapseRunEdits(source, token.range[1], textEnd),
        ...(textEnd < end
          ? [
              {
                range: [textEnd, end] satisfies [number, number],
                replacement: "",
              },
            ]
          : []),
      ])
    }
  }
  return { ...keptAsWritten(start, end), atoms }
}

/**
 * Whether every `accDescr { }` block keeps its text from `accDescr` to the `{`
 * as written: the diagram holds what the line rule of mermaid.js looks for, and
 * joining lines can change which `;` it ignores (common.md, The `style` and
 * `classDef` lines). The whole diagram is read, not the line that a join makes,
 * since formatting moves other statements onto and off that line.
 */
const keepsDescriptionHeads = readOnceEach(
  (source: Source, diagram: EventmodelingDiagram): boolean => {
    const [start, end] = diagram.range
    // mermaid.js removes the directives, which can join the parts of a word.
    return (
      holdsLineRuleTrigger(source.text.slice(start, end)) ||
      holdsLineRuleTrigger(textRead(source, start, end))
    )
  },
)

/**
 * Whether the text holds `style` or `classDef`, and a `:`, a `#`, and a `;` in
 * this order, without which the line rule of mermaid.js ignores no `;`.
 */
function holdsLineRuleTrigger(text: string): boolean {
  const colon = text.indexOf(":")
  const hash = colon === -1 ? -1 : text.indexOf("#", colon)
  return (
    (text.includes("style") || text.includes("classDef")) &&
    hash !== -1 &&
    text.includes(";", hash)
  )
}

/**
 * An `accDescr { }` block with its lines one level inside, one blank line at
 * most between them, and its spaces and tabs inside a line as one space. A run
 * of whitespace is replaced only by another run, never written or dropped:
 * mermaid.js reads the keyword and the braces into the description, which a
 * browser reads with each run as one space (docs/eventmodeling.md,
 * Description blocks). Directives that nothing else follows on the line of the
 * `{` go on a line of their own: a line break and the indentation take the
 * place of the spaces and tabs before them, and of no other character.
 */
function formatDescriptionBlock(
  source: Source,
  statement: EventmodelingAccDescrBlockStatement,
  indent: string,
): string {
  const { text } = source
  const [start, end] = statement.range
  const open = openingBraceOf(source, start, end)
  // The specification reads such a block only with its `}`.
  const block = { range: statement.range, value: statement.value, closed: true }
  const moved = findItemsForOwnLine(source, block, open + 1)
  // Where the line break goes that puts the directives on a line of their own:
  // before the spaces and tabs that end what stands between the `{` and them.
  // The rest of it stays on the line of the `{`, since the description holds it.
  // Where a character stands among or after them that a browser does not read
  // as whitespace, they stay: the description holds it, and mermaid.js drops it
  // where a line break comes before it.
  let breakAt =
    moved !== undefined &&
    [...textRead(source, moved.start, moved.lineFeed)].every(
      (character) => isCssWhitespace(character) || character === "\r",
    )
      ? moved.start
      : undefined
  if (breakAt !== undefined) {
    while (isSpaceOrTab(text[breakAt - 1])) breakAt--
  }

  // Between the keyword and the brace, a directive keeps the whole of it as
  // written, and so does a diagram that the line rule can read.
  const { body } = source.root
  const keepsHead =
    text.slice(start, open).includes("%%{") ||
    (body.type === "EventmodelingDiagram" &&
      keepsDescriptionHeads(source, body))
  let result = keepsHead ? text.slice(start, open) : ""
  for (let position = keepsHead ? open : start; position < end;) {
    if (moved !== undefined && position === breakAt) {
      result += `\n${indent}`
      position = moved.start
      breakAt = undefined
      continue
    }
    const directive = findDirectiveRangeAt(source, position)
    if (directive !== undefined) {
      result += text.slice(position, directive[1])
      position = directive[1]
      continue
    }
    let stop = position
    while (stop < end && isDescriptionSpace(text[stop])) stop++
    if (stop === position) {
      result += text[position]
      position++
    } else {
      result += spaceOfDescription(
        text.slice(position, stop),
        position === open + 1,
        stop === end - 1,
        position <= open,
        indent,
      )
      position = stop
    }
  }
  return result
}

/** The offset of the `{` of the block, not one of a directive before it. */
function openingBraceOf(source: Source, start: number, end: number): number {
  let open = start
  while (open < end && source.text[open] !== "{") {
    open = findDirectiveRangeAt(source, open)?.[1] ?? open + 1
  }
  return open
}

/** A character that `formatDescriptionBlock` may replace. */
function isDescriptionSpace(character: string): boolean {
  return isSpaceOrTab(character) || character === "\n"
}

/** The form of one run of whitespace of an `accDescr { }` block. */
function spaceOfDescription(
  run: string,
  opensBody: boolean,
  closesBody: boolean,
  beforeBody: boolean,
  indent: string,
): string {
  const firstBreak = run.indexOf("\n")
  if (beforeBody || firstBreak === -1) return " "
  if (closesBody) return "\n"
  const blank = !opensBody && run.includes("\n", firstBreak + 1)
  return (blank ? "\n\n" : "\n") + indent
}

/**
 * Common EM terminals include keyword, padding and delimiters in their values;
 * none can use ordinary accessibility layout or description compaction
 * (diagrams/eventmodeling.md, Common statements; docs/eventmodeling.md,
 * Common boundaries and Description blocks). Other components use one layout.
 */
export function layoutEventmodelingStatement(
  source: Source,
  statement: EventmodelingStatement,
  options: ParserOptions<MermaidAst>,
): AtomLayout | HiddenOpenBlockLayout<EventmodelingStatement> {
  const [start, end] = statement.range
  const selected = classifyEventmodelingStatement(statement)
  switch (selected.kind) {
    case "common":
      return layoutCommonStatement(source, selected.statement, options)
    case "hidden":
      return keptAsWritten(start, end)
    case "gwt": {
      const gwt = selected.statement
      return {
        header: layoutComponents(
          source,
          gwt,
          start,
          gwt.sourceFrame.range[1],
          options.tabWidth,
        ),
        body: [gwt.given, ...(gwt.when === null ? [] : [gwt.when]), gwt.then],
        end,
      }
    }
    case "clause": {
      const clause = selected.statement
      const keyword = expectToken(
        findStructuralToken(
          source,
          clause.textBefore.at(-1)?.range[1] ?? start,
        ),
        "a GWT clause",
      )
      return {
        header: layoutComponents(
          source,
          clause,
          start,
          keyword.range[1],
          options.tabWidth,
        ),
        body: clause.body,
        end,
      }
    }
    case "ordinary":
    case "data":
      return layoutComponents(source, statement, start, end, options.tabWidth)
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown eventmodeling kind ${JSON.stringify(selected satisfies never)}`,
      )
  }
}

/**
 * A line break after a native directive inside a statement is one space, as
 * after any directive (docs/compatibility.md, Line breaks after a directive). A
 * YAML block ends its line, and before a `title` the break stays (see
 * `layoutComponents`).
 */
function joinAfterNativeDirectives(
  source: Source,
  layout: AtomLayout,
  values: readonly Node[],
  titleStarts: ReadonlySet<number>,
  joinedBefore: Set<number>,
): void {
  const rules = layout.rules as Map<number, GapRule>
  const writtenGaps = layout.writtenGapsBefore as Set<number>
  const textGaps = layout.textGapsBefore as Set<number>
  for (const item of values) {
    if (
      item.type !== "EventmodelingIgnoredText" ||
      !source.text.startsWith("%%{", item.range[0])
    )
      continue
    let next = item.range[1]
    while (isWhitespace(source.text.charAt(next))) next++
    if (
      !source.text.slice(item.range[1], next).includes("\n") ||
      titleStarts.has(next) ||
      !layout.atoms.some((atom) => atom.start === next)
    )
      continue
    writtenGaps.delete(next)
    textGaps.delete(next)
    rules.set(next, "space")
    joinedBefore.add(next)
  }
}

/**
 * Whole data bodies are atoms; tags, dots and references have tight inner edges.
 * A required identifier title retains its successful LF boundary, since padded
 * title would become EM_TITLE (diagrams/eventmodeling.md, Data and Common
 * statements; docs/eventmodeling.md, Frame components and Qualified names).
 */
function layoutComponents(
  source: Source,
  statement: EventmodelingStatement,
  start: number,
  end: number,
  tabWidth: number,
): AtomLayout {
  const values = collectValueNodes(
    statement,
    eventmodelingValueNodeTypes,
  ).filter((node) => start <= node.range[0] && node.range[1] <= end)
  const kept: Atom[] = []
  let blockOpening: number | undefined
  walk(statement, (node) => {
    if (
      (node.type === "EventmodelingInlineData" ||
        node.type === "EventmodelingDataBlock") &&
      node.range[1] <= end
    ) {
      const opening = expectToken(
        node.value?.type === "StringLiteral"
          ? findTokenStartingAt(source, node.value.range[0])
          : findTokensBetween(source, node.range[0], node.range[1]).find(
              (token) => token.type === "Punctuator" && token.value === "{",
            ),
        "a data body",
      )
      if (node.type === "EventmodelingDataBlock")
        blockOpening = opening.range[0]
      kept.push({ start: opening.range[0], end: node.range[1] })
    }
  })
  const atoms = collectAtoms(source, start, end, values, kept)
  const rules = new Map<number, GapRule>()
  const joinedBefore = new Set<number>()
  const writtenGapsBefore = new Set<number>()
  const commentSpaces = new Map<
    number,
    readonly [before: boolean, after: boolean | undefined]
  >()
  const canJoin = !spansLinesThatCannotJoin(source, start, end)
  // The line feed after directives at the end of a line is joined beside
  // other comments and directives too (see `findLineFeedAfterDirective`).
  const canJoinAfterDirective = !spansLinesThatCannotJoin(source, start, end, {
    ignoresTrivia: true,
  })
  // Reuse authored title starts instead of searching all values at each edge.
  const titleStarts = new Set(
    values
      .filter((node) => node.type === "Identifier" && node.name === "title")
      .map((node) => node.range[0]),
  )
  const keepsLineRule = keepsLinesForLineRule(source, start, end, {
    keepsBreaksBesideTrivia: true,
  })
  let inTag = false
  for (const [index, atom] of atoms.entries()) {
    const token = findTokenStartingAt(source, atom.start)
    const previous = atoms[index - 1]
    const before =
      previous === undefined
        ? undefined
        : findTokenStartingAt(source, previous.start)
    // A `;` that the line rule ignores is removed by mermaid.js: where the
    // atom touches it, nothing separates the atom from what stands before the
    // `;`, which a title after a block comment needs (docs/eventmodeling.md,
    // Semicolons).
    const touchesIgnoredSemicolon =
      previous !== undefined &&
      source.ignoredSemicolons.has(atom.start - 1) &&
      !isWhitespace(source.text[atom.start - 2])
    // The marks that a comment touches on their side: a dot, the brackets of a
    // data reference, and the backticks of a type tag.
    const followsMark =
      before?.value === "." ||
      before?.value === "[[" ||
      (inTag && before?.value === "`")
    const precedesMark =
      token?.value === "." ||
      token?.value === "]]" ||
      (inTag && token?.value === "`")
    const touches = followsMark || precedesMark || touchesIgnoredSemicolon
    if (previous !== undefined) {
      rules.set(atom.start, touches ? "none" : "space")
      // A comment touches a mark beside it and has one space on each other
      // side. Before a `title`, its side of the comment stays as written, since
      // padding there can turn the name into `EM_TITLE`
      // (docs/eventmodeling.md, Comments).
      // Where the statement keeps its lines because joining them can change
      // which `;` the line rule ignores, a space written or dropped beside a
      // comment would change that answer for the printed text.
      if (!touchesIgnoredSemicolon && !keepsLineRule)
        commentSpaces.set(atom.start, [
          !followsMark,
          titleStarts.has(atom.start) ? undefined : !precedesMark,
        ])
      const titleBoundary = !touches && titleStarts.has(atom.start)
      if (
        titleBoundary &&
        findTriviaBetween(source, previous.end, atom.start).length === 0 &&
        !source.text.slice(previous.end, atom.start).includes("\n")
      )
        writtenGapsBefore.add(atom.start)
      if (
        !titleBoundary &&
        ((canJoin &&
          findTriviaBetween(source, previous.end, atom.start).length === 0) ||
          (canJoinAfterDirective &&
            findLineFeedAfterDirective(source, previous.end, atom.start) !==
              undefined))
      )
        joinedBefore.add(atom.start)
    }
    if (token?.value === "`") inTag = !inTag
  }
  const protectedLayout = protectHiddenGaps(
    source,
    {
      atoms: protectSemicolonPrefixes(
        source,
        start,
        end,
        atoms,
        new Set(),
        new Set(),
        { keepsBreaksBesideTrivia: true },
      ),
      rules,
      commentSpaces,
      outdented: new Set(),
      lineBreaks: "kept",
      joinedBefore,
    },
    values.filter((node) => node.type === "EventmodelingIgnoredText"),
  )
  const layout: AtomLayout = {
    ...protectedLayout,
    writtenGapsBefore: new Set([
      ...(protectedLayout.writtenGapsBefore ?? []),
      ...writtenGapsBefore,
    ]),
  }
  if (canJoinAfterDirective)
    joinAfterNativeDirectives(source, layout, values, titleStarts, joinedBefore)
  return classifyEventmodelingStatement(statement).kind === "data"
    ? layoutDataBody(
        source,
        layout,
        values,
        blockOpening,
        tabWidth,
        statement.type === "EventmodelingDataEntityStatement" &&
          findReadData(source.root.body).has(statement.range[0]),
      )
    : layout
}

/**
 * Indents a data or note body. Its final atom is the required body, or a
 * semicolon-protected span covering it.
 */
function layoutDataBody(
  source: Source,
  layout: AtomLayout,
  values: readonly Node[],
  blockOpening: number | undefined,
  tabWidth: number,
  isRead: boolean,
): AtomLayout {
  const body = layout.atoms.at(-1)!
  // Ordinary retained header breaks use continuation indentation. Keep a
  // safe body one further step inside that line, not beside its name
  // (docs/eventmodeling.md, Declarations and notes and Data blocks).
  const continuedHeader =
    !values.some(
      (node) =>
        node.type === "EventmodelingIgnoredText" && node.range[0] < body.start,
    ) &&
    layout.atoms.some((atom, index) => {
      const previous = layout.atoms[index - 1]
      return (
        previous !== undefined &&
        !layout.joinedBefore?.has(atom.start) &&
        !layout.writtenGapsBefore?.has(atom.start) &&
        readGap(source, previous.end, atom.start, true).breaksLine
      )
    })
  // A semicolon-protected replacement owns its written indentation and
  // complete source; only the unprotected brace-body atom can be indented.
  const bodyDoc =
    body.start === blockOpening && body.writtenIndentation === undefined
      ? (isRead ? indentedDataBlock : indentedUndrawnBlock)(
          source.text.slice(body.start, body.end),
          tabWidth * (continuedHeader ? 2 : 1),
        )
      : undefined
  // The spaces and tabs after the closer are left to the gap before the next
  // statement (docs/eventmodeling.md, Data boundaries).
  const atoms: Atom[] = [
    ...layout.atoms.slice(0, -1),
    { ...body, doc: bodyDoc },
  ]
  // In a body that no frame reads, a directive that ends the line of the `{`
  // takes the space of the end of a line (docs/compatibility.md, Directives at
  // the end of a line).
  if (!isRead && blockOpening !== undefined)
    spaceOpeningDirective(source, atoms, blockOpening + 1)
  return { ...layout, atoms }
}

/**
 * Puts one space before a directive that ends the line of the `{` before
 * `after`, also where spaces or tabs stand there.
 */
function spaceOpeningDirective(
  source: Source,
  atoms: Atom[],
  after: number,
): void {
  let start = after
  while (source.text[start] === " " || source.text[start] === "\t") start++
  const directive = findDirectiveRangeStartingAt(source, start)
  if (
    directive !== undefined &&
    (start === after
      ? takesSpaceAtLineEnd(source, { range: directive })
      : isFollowedByDirectivesOnly(source, directive[1]))
  )
    replaceInAtoms(source, atoms, [{ range: [after, start], replacement: " " }])
}

/**
 * Shifts the nonblank body lines together, so that the shallowest one stands
 * one level in and each keeps its depth beside the others, while keeping the
 * space-separated words of Mermaid's data label. A new space on a later
 * physical line adds a visible nonbreaking space; tabs, markup, entity spellings
 * and padded openers need their authored text (docs/eventmodeling.md, Data
 * blocks).
 */
function indentedDataBlock(text: string, tabWidth: number): Doc | undefined {
  if (
    tabWidth === 0 ||
    !text.startsWith("{\n") ||
    !text.endsWith("\n}") ||
    text.includes("<") ||
    text.includes("&") ||
    text.includes("%%{") ||
    // Mermaid's native entity spellings, such as `#amp;`, end in a `;`.
    text.includes(";")
  )
    return undefined

  const rows = text.slice(2, -2).split("\n")
  const margins = rows.map((row) => {
    let margin = 0
    while (row[margin] === " ") margin++
    return margin
  })
  let shallowest: number | undefined
  for (const [index, row] of rows.entries()) {
    if (row.trim() === "") continue
    const margin = margins[index]
    shallowest = Math.min(shallowest ?? margin, margin)
    if (isWhitespace(row[margin]) || (index > 0 && margin === 0))
      return undefined
  }

  if (shallowest === undefined) return undefined
  const indentation = " ".repeat(tabWidth)
  const indented = rows.map((row) =>
    row.trim() === "" ? row : indentation + row.slice(shallowest),
  )
  return utils.replaceEndOfLine(`{\n${indented.join("\n")}\n}`)
}

/**
 * Prints a body that draws nothing one level in: the margin that its nonblank
 * lines share becomes the indentation, the spaces and tabs at the ends of the
 * lines are dropped, a run of blank lines between two lines is one, and a body
 * of blank lines is one empty line. A body whose nonblank lines are all
 * comment lines keeps one blank line after them where one is written there. A
 * body that holds a directive, which mermaid.js reads wherever it stands, stays
 * as written (docs/eventmodeling.md, Data blocks).
 */
function indentedUndrawnBlock(text: string, tabWidth: number): Doc | undefined {
  const opening = text.indexOf("\n")
  const closing = text.length - 2
  if (
    !isSpacesAndTabs(text.slice(1, opening)) ||
    !text.endsWith("\n}") ||
    text.includes("%%{")
  )
    return undefined
  // `{` and `}` with one line break between them hold no line.
  if (opening === closing) return utils.replaceEndOfLine("{\n}")

  const rows: string[] = []
  let blankBefore = false
  for (const written of text.slice(opening + 1, closing).split("\n")) {
    let end = written.length
    while (end > 0 && isSpaceOrTab(written[end - 1])) end--
    const row = written.slice(0, end)
    if (row === "") {
      blankBefore = rows.length > 0
      continue
    }
    if (blankBefore) rows.push("")
    blankBefore = false
    rows.push(row)
  }
  // Versions that count drop comment lines, with the blank lines before them,
  // before they read the diagram, and a body with no line left takes in the
  // statements after it.
  if (blankBefore && rows.every(isCommentRow)) rows.push("")
  const shared = countSharedMargin(rows.filter((row) => row !== ""))
  const indentation = " ".repeat(tabWidth)
  const indented = rows.map((row) =>
    row === "" ? row : indentation + row.slice(shared),
  )
  // A `}` at column one would close the body there.
  if (indented.some((row) => row.startsWith("}"))) return undefined
  return utils.replaceEndOfLine(`{\n${indented.join("\n")}\n}`)
}

/** Whether a line of a body is a comment line or, between two, blank. */
function isCommentRow(row: string): boolean {
  return row === "" || row.trimStart().startsWith("%%")
}

/** How many spaces and tabs at the start of the rows are the same in every one. */
function countSharedMargin(rows: readonly string[]): number {
  const [first = "", ...others] = rows
  let length = 0
  while (isSpaceOrTab(first[length])) length++
  for (const row of others) {
    let shared = 0
    while (shared < length && row[shared] === first[shared]) shared++
    length = shared
  }
  return length
}
