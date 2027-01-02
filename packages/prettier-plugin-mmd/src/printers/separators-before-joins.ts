import type {
  Comment,
  Node,
  Range,
  SequenceDetailsStatement,
  SequenceLinksStatement,
  SequenceLinkStatement,
  SequenceMessageStatement,
  SequenceNoteStatement,
  SequencePropertiesStatement,
  SequenceTitleStatement,
  Token,
} from "@mmd-toolkit/ast"
import { forEachNode } from "./accessibility-form.ts"
import { holdsDirection } from "./accessibility-lines.ts"
import { appendItems, findNodes } from "./collections.ts"
import { isStyleStatement } from "./graph-kept-lines.ts"
import {
  findLineFeedAfterDirective,
  isBlankBesideJoin,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findClosedDirectiveRangeStartingAt,
  findDirectiveEndingAt,
  findFirstIndex,
  findRangeAround,
  findTextRanges,
  findTokensBetween,
  findTriviaBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import { findStateKeptLines } from "./state-kept-lines.ts"
import { findRewrittenBodyOpenings } from "./state-layout.ts"
import { findTimelineHeaderLineStatements } from "./timeline-header-line.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where it stands in a
 * gap whose line feed is joined after a directive (docs/compatibility.md, Line
 * breaks after a directive). In the statements named by
 * `readsSeparatorAsSpace` the printer prints such a separator as a space, and
 * outside a state diagram it prints none that indents the line after the line
 * feed (see `findUnprintedSeparators`), so the line feed has to be joined
 * already in the first formatting. Also each one before a `{` whose line the
 * printer writes anew from its start (see `findRewrittenBodyOpenings`).
 * Undefined where there is no such character.
 */
export function spaceSeparatorsBeforeJoins(source: Source): string | undefined {
  const offsets: number[] = []
  const diagram = source.root.body
  const openings =
    diagram.type === "StateDiagram"
      ? findRewrittenBodyOpenings(source, diagram.body)
      : new Set<number>()
  // A state diagram keeps lines as written, which `readsSeparatorAsSpace`
  // leaves alone.
  if (diagram.type !== "StateDiagram")
    appendItems(offsets, findUnprintedSeparators(source))
  forEachNode(diagram, (node) => {
    const readsAt = readsSeparatorAsSpace(source, node, openings)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index - 1], tokens[index])) continue
      const joined = findJoinedSeparators(
        source,
        tokens[index - 1].range[1],
        tokens[index].range[0],
        openings,
      )
      appendItems(offsets, joined?.separators ?? [])
    }
  })
  // The printer writes the start of the line of the `{` anew even where the
  // line break stays, as after a comment (docs/state.md, Line separators).
  for (const opening of openings)
    appendItems(offsets, findSeparatorsOnLineBefore(source, opening))
  if (offsets.length === 0) return undefined
  const characters = source.text.split("")
  for (const offset of offsets) characters[offset] = " "
  return characters.join("")
}

/**
 * The offsets of the separators between the line feed before `end` and `end`,
 * where only whitespace and directives stand between them. Empty where
 * anything else stands on the line before `end`.
 */
function findSeparatorsOnLineBefore(
  source: Source,
  end: number,
): readonly number[] {
  const separators: number[] = []
  let offset = end
  for (;;) {
    const directive = findDirectiveEndingAt(source, offset)
    if (directive !== undefined) {
      offset = directive.range[0]
      continue
    }
    const character = source.text.charAt(offset - 1)
    if (character === "\n") return separators
    if (character === "" || !isWhitespace(character)) return []
    if (isLineSeparator(character)) separators.push(offset - 1)
    offset--
  }
}

/**
 * The offsets of the separators beside a line feed that is joined after a
 * directive and that the printer does not print: it would join the line only in
 * the next formatting. Those are the ones that indent the line after the line
 * feed, and in a flowchart and an agentflow diagram those before it too
 * (docs/compatibility.md, Line breaks after a directive).
 */
function findUnprintedSeparators(source: Source): readonly number[] {
  const { type, range } = source.root.body
  const printsNoneBeforeLineFeed =
    type === "FlowchartDiagram" || type === "AgentflowDiagram"
  const tokens = findTokensBetween(source, ...range).filter(
    (token) => token.type !== "Directive",
  )
  // Found only for a flowchart or an agentflow diagram with such a gap.
  let keptGaps: ReadonlySet<number> | undefined
  const offsets: number[] = []
  for (let index = 1; index < tokens.length; index++) {
    const from = tokens[index - 1].range[1]
    const joined = findJoinedSeparators(
      source,
      from,
      tokens[index].range[0],
      new Set(),
    )
    if (joined === undefined) continue
    const { lineFeed, separators } = joined
    if (printsNoneBeforeLineFeed) keptGaps ??= findGapsThatKeepThem(source)
    appendItems(
      offsets,
      keptGaps?.has(from) === false
        ? separators
        : separators.filter((offset) => offset > lineFeed),
    )
  }
  return offsets
}

/**
 * The starts of the gaps of a flowchart or an agentflow diagram where a
 * separator before the line feed is left as written: those that start at the end
 * of a statement, where no line is joined, and those inside a `style`, `classDef`, or
 * `linkStyle` statement, which keeps its line breaks.
 */
function findGapsThatKeepThem(source: Source): ReadonlySet<number> {
  const gaps = new Set<number>()
  forEachNode(source.root.body, (node) => {
    if (!node.type.endsWith("Statement")) return
    gaps.add(node.range[1])
    if (!isStyleStatement(node)) return
    for (const token of findTokensBetween(source, ...node.range))
      gaps.add(token.range[1])
  })
  return gaps
}

/**
 * Which gaps of a statement read a U+2028 or a U+2029 as a space, given the
 * tokens on both sides of the gap: the one before the `{` of a description
 * block or of a C4 boundary, the one between the braces of an empty description
 * block, of an empty class body, and of an empty attribute block of an er
 * entity, those of an accessibility line of flowchart and of agentflow, those of
 * the eventmodeling statements other than the title and the accessibility
 * statements, and in a state diagram the one before the `{` of a composite state
 * whose opening line is not kept as written, and every other one that no line
 * printed as written holds. Undefined for every other node.
 */
function readsSeparatorAsSpace(
  source: Source,
  node: Node,
  openings: ReadonlySet<number>,
): ((previous: Token, next: Token) => boolean) | undefined {
  switch (node.type) {
    case "C4BoundaryStatement":
      return opensBlock
    case "StateDiagram":
      return (previous, next) =>
        opensBlock(previous, next)
          ? openings.has(next.range[0])
          : !holdsKeptLine(source, previous.range[1], next)
    case "ClassDeclaration":
    case "ErEntityStatement":
      return standsInEmptyBlock
    case "AgentflowAccTitleStatement":
    case "AgentflowAccDescrStatement":
    case "FlowchartAccTitleStatement":
    case "FlowchartAccDescrStatement":
    case "EventmodelingTimeFrameStatement":
    case "EventmodelingResetFrameStatement":
    case "EventmodelingModelEntityStatement":
    case "EventmodelingDataEntityStatement":
    case "EventmodelingNoteStatement":
    case "EventmodelingGwtStatement":
      return () => true
    default:
      if (node.type.endsWith("AccDescrBlockStatement")) {
        return (previous, next) =>
          opensBlock(previous, next) || standsInEmptyBlock(previous, next)
      }
      return undefined
  }
}

/** Whether the second of two tokens opens the block of a statement. */
function opensBlock(_previous: Token, next: Token): boolean {
  return next.value === "{"
}

/** Whether two tokens are the braces of a block that holds nothing. */
function standsInEmptyBlock(previous: Token, next: Token): boolean {
  return previous.value === "{" && next.value === "}"
}

/**
 * Whether a line of a state diagram that is printed as written reaches into the
 * gap from `from` to the token `next`. The line of a `}` is never printed so.
 */
function holdsKeptLine(source: Source, from: number, next: Token): boolean {
  const { verbatim } = findStateKeptLines(source)
  const lastLine = lineStartOf(source, next.range[0])
  let line =
    next.value === "}" && lastLine > from
      ? lineStartOf(source, lastLine - 1)
      : lastLine
  while (!verbatim.has(line)) {
    if (line <= from) return false
    line = lineStartOf(source, line - 1)
  }
  return true
}

/**
 * The line feed of the gap from `from` to `to`, two tokens, that is joined once
 * the separators of the gap are spaces, and the offsets of those separators.
 * One inside a directive is part of it, and stays as written. Undefined where
 * the gap has no separator or no such line feed.
 */
function findJoinedSeparators(
  source: Source,
  from: number,
  to: number,
  dropsEmptyLinesBefore: ReadonlySet<number>,
): { lineFeed: number; separators: readonly number[] } | undefined {
  const separators: number[] = []
  let start = from
  for (const { range } of findTriviaBetween(source, from, to)) {
    appendItems(separators, findSeparatorsBetween(source, start, range[0]))
    start = range[1]
  }
  appendItems(separators, findSeparatorsBetween(source, start, to))
  if (separators.length === 0) return undefined
  const lineFeed = findLineFeedAfterDirective(
    source,
    from,
    to,
    (offset, isAfterLineFeed) =>
      isLineSeparator(source.text[offset]) ||
      isBlankBesideJoin(source, from, to, offset, isAfterLineFeed),
    dropsEmptyLinesBefore,
  )
  return lineFeed === undefined ? undefined : { lineFeed, separators }
}

/** The diagrams that read how far a line is indented. */
const typesThatCountIndentation: ReadonlySet<string> = new Set([
  "IshikawaDiagram",
  "KanbanDiagram",
  "MindmapDiagram",
])

/** The statements whose styles mermaid.js reads to the end of the line. */
const styleLineTypes: ReadonlySet<string> = new Set([
  "AgentflowClassDefStatement",
  "AgentflowDefaultLinkStyleStatement",
  "AgentflowLinkStyleStatement",
  "AgentflowStyleStatement",
  "BlockClassDefStatement",
  "BlockStyleStatement",
  "ClassClassDefStatement",
  "ClassStyleStatement",
  "FlowchartClassDefStatement",
  "FlowchartDefaultLinkStyleStatement",
  "FlowchartLinkStyleStatement",
  "FlowchartStyleStatement",
])

/** The statements of a line that mermaid.js reads as a direction line. */
const directionLineTypes: ReadonlySet<string> = new Set([
  "ClassDirectionStatement",
  "ErDirectionStatement",
  "FlowchartDirectionStatement",
  "RequirementDirectionStatement",
  "StateDirectionStatement",
])

/** A statement of a sequence diagram whose text follows a `:`. */
type SequenceColonTextStatement =
  | SequenceDetailsStatement
  | SequenceLinksStatement
  | SequenceLinkStatement
  | SequenceMessageStatement
  | SequenceNoteStatement
  | SequencePropertiesStatement
  | SequenceTitleStatement

/** The types of `SequenceColonTextStatement`. */
const sequenceColonTextTypes: ReadonlySet<string> = new Set<
  SequenceColonTextStatement["type"]
>([
  "SequenceDetailsStatement",
  "SequenceLinksStatement",
  "SequenceLinkStatement",
  "SequenceMessageStatement",
  "SequenceNoteStatement",
  "SequencePropertiesStatement",
  "SequenceTitleStatement",
])

/** Whether `node` is a `SequenceColonTextStatement`. */
function isSequenceColonTextStatement(
  node: Node,
): node is SequenceColonTextStatement {
  return sequenceColonTextTypes.has(node.type)
}

/**
 * The text with the U+2028 and U+2029 beside comments written as line breaks,
 * where the text reads the same so (docs/compatibility.md, A comment line
 * after U+2028 or U+2029): before a comment line, and after a comment that the
 * character ends. One at the end of a line is left out. One inside a name or a
 * value stays, since the name or the value goes on over the comment line, and
 * so does one that a version that counts reads otherwise (see
 * `findReadsOverBreak`). Undefined where no character is written so.
 */
export function breakSeparatorsBesideComments(
  source: Source,
): string | undefined {
  const edits = findSeparatorBreaks(source)
  if (edits.length === 0) return undefined
  let text = ""
  let copied = 0
  // What is inserted at an offset stands before what replaces the character
  // there.
  for (const [start, end, written] of edits.sort(
    (a, b) => a[0] - b[0] || a[1] - b[1],
  )) {
    text += source.text.slice(copied, start) + written
    copied = end
  }
  return text + source.text.slice(copied)
}

/** What `breakSeparatorsBesideComments` writes, as replacements of ranges. */
function findSeparatorBreaks(source: Source): [number, number, string][] {
  const { text, joiningRegions, root } = source
  const readsOverBreak = findReadsOverBreak(source)
  const texts = findTextRanges(root)
  const readsOn = findReadsOn(source, readTextAhead(source))

  /** Whether the character at `offset` stays as written. */
  function staysAsWritten(offset: number): boolean {
    // A name or a value that holds the character would be read otherwise.
    return (
      readsOverBreak(offset) ||
      readsOn(offset) ||
      findRangeAround(texts, offset) !== undefined
    )
  }

  // The characters that end a comment, which a block comment never does, and
  // those before a comment line.
  const offsets = new Set([
    ...root.comments
      .filter(({ mark }) => mark !== "/*" && mark !== "(*")
      .map(({ range }) => range[1])
      .filter((offset) => holdsTextAfter(text, offset + 1)),
    ...joiningRegions
      .filter(({ insideText }) => insideText === undefined)
      .flatMap(({ start, comment }) =>
        staysAsWritten(start - 1)
          ? []
          : // The region takes the lines before its comment line with it, so a
            // separator there stands before a comment line too.
            [
              start - 1,
              ...findSeparatorsBetween(source, start, comment.range[0]),
            ],
      ),
  ])
  const countsIndentation = typesThatCountIndentation.has(root.body.type)
  // What is written for each character, by its offset.
  const written = new Map<number, string>()
  const spaces: number[] = []
  // What a walk back over blanks and separators has passed, which a later walk
  // that reaches it need not pass again.
  const passed = new Set<number>()

  /** Writes what stands for the U+2028 or U+2029 at `offset`. */
  function writeForSeparator(offset: number): void {
    if (!holdsTextAfter(text, offset + 1)) {
      // The line ends after it already, so another line break would leave an
      // empty line.
      for (let at = offset; text[at] !== "\n" && at < text.length; at++)
        if (isLineSeparator(text[at])) written.set(at, "")
      return
    }
    // At the start of a line it would leave one too.
    let before = offset - 1
    while (isSpaceOrTab(text[before])) before--
    if (text[before] === "\n") {
      written.set(offset, "")
      return
    }
    if (!written.has(offset)) written.set(offset, "\n")
    // One right before it then ends a line, so it is left out in the same way.
    for (
      let at = offset - 1;
      !passed.has(at) && (isSpaceOrTab(text[at]) || isLineSeparator(text[at]));
      at--
    ) {
      passed.add(at)
      if (isLineSeparator(text[at]) && !staysAsWritten(at)) written.set(at, "")
    }
  }

  for (const offset of offsets) {
    if (!isLineSeparator(text[offset]) || staysAsWritten(offset)) continue
    writeForSeparator(offset)
    if (!countsIndentation) continue
    // The character is one character of the indentation of what follows it,
    // past the comment lines that start at it, so a space stands for it there.
    let after = offset + 1
    for (
      let at = findFirstIndex(joiningRegions, ({ start }) => start >= after);
      joiningRegions[at]?.start === after;
      at++
    )
      after = joiningRegions[at].end
    if (holdsTextAfter(text, after)) spaces.push(after)
  }
  return [
    ...[...written].map(([at, value]): [number, number, string] => [
      at,
      at + 1,
      value,
    ]),
    ...spaces.map((at): [number, number, string] => [at, at, " "]),
  ]
}

/**
 * Whether mermaid.js, as the pinned version reads it, goes on at `offset` with
 * what stands before it, which a line break there would end
 * (docs/compatibility.md, A comment line after U+2028 or U+2029).
 */
function findReadsOn(
  source: Source,
  ahead: TextAhead,
): (offset: number) => boolean {
  const comments = findContinuedComments(source, ahead)
  // A direction line takes the rest of its line in every diagram that has one.
  const onDirectionLine = findOnLineOf(source, ahead, (node) =>
    directionLineTypes.has(node.type),
  )
  const goesOnInDiagram = findGoesOnInDiagram(source, ahead)
  return (offset) => {
    const next = ahead.startAfter(offset)
    // Where the line ends before what follows, a line break ends nothing more.
    return (
      !ahead.endsLine(offset + 1, next) &&
      (findRangeAround(comments, offset) !== undefined ||
        onDirectionLine(offset) ||
        goesOnInDiagram(offset, next))
    )
  }
}

/**
 * Whether a header or a statement of the diagram type goes on over the
 * character at `offset`, which the text at `next` follows.
 */
function findGoesOnInDiagram(
  source: Source,
  ahead: TextAhead,
): (offset: number, next: number) => boolean {
  const { root, text } = source
  const { body } = root
  switch (body.type) {
    case "FlowchartDiagram": {
      // The direction on the line of the header is read as a statement where a
      // line break stands before it.
      const headerEnd =
        body.direction === null
          ? 0
          : (findTokensBetween(source, ...body.range)
              .filter((token) => token.type !== "Directive")
              .at(1)?.range[0] ?? 0)
      const subgraphs = findNodes(
        body,
        (node) => node.type === "FlowchartSubgraphStatement",
      ).map((node) => node.range)
      const texts = findTextRanges(root)
      return (offset, next) =>
        (body.range[0] < offset && offset < headerEnd) ||
        // A `;` that would start a line in a subgraph, where it is a
        // statement.
        (text[next] === ";" &&
          findRangeAround(texts, next) === undefined &&
          isLineSeparator(text[offset]) &&
          !followsLineEnd(source, offset) &&
          subgraphs.some(([start, end]) => start < offset && offset < end))
    }
    case "StateDiagram": {
      // A newline ends a list of styles that has started.
      const styleLists = findNodes(
        body,
        (node) =>
          node.type === "StateClassDefStatement" ||
          node.type === "StateStyleStatement",
      ).flatMap((node): Range[] =>
        "styles" in node && node.styles[0]
          ? [[node.styles[0].range[0], node.range[1]]]
          : [],
      )
      const precedesClassName = findClassNameStarts(body)
      // A statement that opens names of states takes what follows it, up to a
      // `<<fork>>` or another such mark.
      const onLine = findOnLineOf(
        source,
        ahead,
        (node) => opensStateNames(source, node),
        (node) => node.type === "StatePseudostateDefinitionStatement",
      )
      return (offset, next) =>
        findRangeAround(styleLists, offset) !== undefined ||
        precedesClassName.has(next) ||
        onLine(offset)
    }
    case "BlockDiagram": {
      const precedesClassName = findClassNameStarts(body)
      return (_, next) => precedesClassName.has(next)
    }
    case "QuadrantDiagram": {
      // A title with no text on its line takes it from a later one.
      const titles = body.body.filter(
        (statement) => statement.type === "QuadrantTitleStatement",
      )
      return (offset) => {
        const title =
          titles[findFirstIndex(titles, ({ range }) => range[1] > offset)]
        return (
          title !== undefined &&
          title.range[0] < offset &&
          title.value !== null &&
          offset < title.value.range[0]
        )
      }
    }
    default:
      return () => false
  }
}

/**
 * Where the class names of the `class` statements of state and block diagrams
 * start. A newline before one ends the statement without it.
 */
function findClassNameStarts(body: Node): ReadonlySet<number> {
  return new Set(
    findNodes(
      body,
      (node) =>
        node.type === "StateClassStatement" ||
        node.type === "BlockClassStatement",
    ).flatMap((node) =>
      "cssClass" in node && node.cssClass ? [node.cssClass.range[0]] : [],
    ),
  )
}

/**
 * Whether `offset` stands on the line of a node that `takes` what follows it on
 * the line, with no node that `ends` that between them.
 */
function findOnLineOf(
  source: Source,
  ahead: TextAhead,
  takes: (node: Node) => boolean,
  ends: (node: Node) => boolean = () => false,
): (offset: number) => boolean {
  const nodes = findNodes(
    source.root.body,
    (node) => takes(node) || ends(node),
  ).sort((a, b) => a.range[0] - b.range[0])
  return (offset) => {
    const node =
      nodes[findFirstIndex(nodes, ({ range }) => range[0] >= offset) - 1]
    return (
      node !== undefined &&
      takes(node) &&
      !ahead.endsLine(node.range[1], offset)
    )
  }
}

/**
 * Whether mermaid.js reads what follows the statement on its line as names of
 * states: a statement that `state` starts, which no `{` and no `<<fork>>` or
 * another such mark ends.
 */
function opensStateNames(source: Source, node: Node): boolean {
  const [start] = node.range
  return (
    node.type.startsWith("State") &&
    node.type !== "StatePseudostateDefinitionStatement" &&
    source.text.startsWith("state", start) &&
    isWhitespace(source.text.charAt(start + "state".length)) &&
    !holdsStateBody(node)
  )
}

/** Whether a node is a state with a body between `{` and `}`. */
function holdsStateBody(node: Node): boolean {
  return (
    (node.type === "StateCompositeStatement" ||
      node.type === "StateAliasDefinitionStatement") &&
    node.body !== null
  )
}

/**
 * What stands after a position of the text as mermaid.js reads it, without
 * the comment lines and the directives, which it removes first.
 */
interface TextAhead {
  /**
   * Where what follows the character at `offset` starts, past whitespace,
   * directives, and comment lines.
   */
  startAfter(offset: number): number
  /**
   * Whether a line ends from `start` to `end`: a line feed or a carriage
   * return outside the directives and the comment lines there.
   */
  endsLine(start: number, end: number): boolean
}

/** Reads what stands after positions of `source`, passing each one once. */
function readTextAhead(source: Source): TextAhead {
  const { text } = source

  /** Where the comment lines or the directive that start at `offset` end. */
  function removedEnd(offset: number): number | undefined {
    const region = findRangeAround(source.commentRegions, offset)
    if (region !== undefined) return region[1]
    return findClosedDirectiveRangeStartingAt(source, offset)?.[1]
  }

  const findStart = rememberWalk((position) =>
    position >= text.length
      ? undefined
      : (removedEnd(position) ??
        (isWhitespace(text[position]) ? position + 1 : undefined)),
  )
  const findLineEnd = rememberWalk((position) => {
    if (position >= text.length) return undefined
    const end = removedEnd(position)
    if (end !== undefined) return end
    const character = text[position]
    return character === "\n" || character === "\r" ? undefined : position + 1
  })
  return {
    startAfter: (offset) => findStart(offset + 1),
    endsLine: (start, end) => findLineEnd(start) < end,
  }
}

/**
 * Where a walk ends that goes on from a position with `step` up to the one
 * where `step` gives no next. Each position is passed once: a walk that reaches
 * one that an earlier walk passed ends where that one did. A walk starts at
 * every line of a long run of comment lines.
 */
function rememberWalk(
  step: (position: number) => number | undefined,
): (from: number) => number {
  const ends = new Map<number, number>()
  return (from) => {
    const passed: number[] = []
    let position = from
    let end = ends.get(position)
    while (end === undefined) {
      const next = step(position)
      if (next === undefined) {
        end = position
      } else {
        passed.push(position)
        position = next
        end = ends.get(position)
      }
    }
    for (const at of passed) ends.set(at, end)
    return end
  }
}

/**
 * Whether only whitespace stands before `offset` since a line ended. A line
 * break at `offset` is then removed with the comment line after it.
 */
function followsLineEnd(source: Source, offset: number): boolean {
  for (let position = offset - 1; position >= 0; position--) {
    const character = source.text.charAt(position)
    if (!isWhitespace(character)) return false
    if (character === "\n" || character === "\r" || isLineSeparator(character))
      return true
  }
  return false
}

/**
 * Where a diagram comment goes on past comment lines with text that starts no
 * comment of its own: from the fragment before that text, up to it (ast.md,
 * Comments, directives, and frontmatter). A line break there would end the
 * comment, and the text would be read as a part of the diagram.
 */
function findContinuedComments(
  source: Source,
  ahead: TextAhead,
): readonly Range[] {
  const ranges: Range[] = []
  const bodies = findNodes(source.root.body, holdsStateBody).map(
    (node) => node.range,
  )
  let head: Comment | undefined
  let previous = 0
  for (const comment of source.root.comments) {
    const { mark, range } = comment
    if (mark !== null) {
      // A comment line is no diagram comment, and a block comment ends at its
      // mark.
      if (findRangeAround(source.commentRegions, range[0]) !== undefined)
        continue
      head = mark === "/*" || mark === "(*" ? undefined : comment
    } else if (
      head !== undefined &&
      !startsComment(source, ahead, head, range, bodies)
    )
      ranges.push([previous, range[0]])
    previous = range[0]
  }
  return ranges
}

/**
 * Whether the fragment at `range` of the comment `head`, past its directives,
 * is read as a comment on a line of its own. In a state diagram, outside the
 * `bodies` of states, a line that holds a direction is read as one also behind
 * a comment mark (packages/spec/docs/diagrams/state.md, The direction line).
 */
function startsComment(
  source: Source,
  ahead: TextAhead,
  head: Comment,
  range: Range,
  bodies: readonly Range[],
): boolean {
  const start = ahead.startAfter(range[0] - 1)
  const { type } = source.root.body
  if (
    type === "StateDiagram" &&
    !bodies.some(([from, to]) => from < start && start < to) &&
    holdsDirection(source, { range, text: null })
  )
    return false
  if (type === "SequenceDiagram" || type === "StateDiagram")
    return (
      source.text[start] === "#" ||
      (source.text[start] === "%" && source.text[start + 1] !== "{")
    )
  return head.mark !== null && source.text.startsWith(head.mark, start)
}

/** The separators from `start` to `end`, outside the directives there. */
function findSeparatorsBetween(
  source: Source,
  start: number,
  end: number,
): readonly number[] {
  const separators: number[] = []
  let offset = end
  while (offset > start) {
    const directive = findDirectiveEndingAt(source, offset)
    if (directive !== undefined) {
      offset = directive.range[0]
      continue
    }
    offset--
    if (isLineSeparator(source.text.charAt(offset))) separators.push(offset)
  }
  return separators
}

/**
 * Whether a version of mermaid.js that counts reads the U+2028 or U+2029 at
 * `offset` otherwise than a line break, which the tree, read as the pinned
 * version reads it, does not say (docs/compatibility.md, A comment line after
 * U+2028 or U+2029).
 */
function findReadsOverBreak(source: Source): (offset: number) => boolean {
  const { root, text } = source
  const { body } = root
  // Where the line of the header ends as mermaid.js reads it: a line break in a
  // comment or a directive ends none.
  const headerEnd = lineEndOf(source, body.range[0])
  switch (body.type) {
    // 10.9.8 rejects a line break after the `:` of a statement whose text is
    // empty, as a message or a note. A text that starts on a later line is read
    // over the character, and a line break there would end the statement before
    // it, or, after `title:`, put the indentation of that line into the title.
    case "SequenceDiagram": {
      const statements = findNodes(body, isSequenceColonTextStatement)
      return (offset) => {
        // Where the `:` or the wrap mark before the character ends.
        const end = findTextEndBefore(source, offset)
        if (text[end - 1] !== ":") return false
        const statement =
          statements[findFirstIndex(statements, ({ range }) => range[1] >= end)]
        if (statement === undefined || statement.range[0] >= end) return false
        if (statement.type === "SequenceTitleStatement") {
          return offset < statement.value.range[0]
        }
        if (statement.text === null) return true
        const { value } = statement.text
        return value !== null && offset < value.range[0]
      }
    }
    // 11.7.0 has no subgraph, and reads `end` as a name, which the character
    // is a part of.
    case "ErDiagram": {
      const ends = new Set(
        findNodes(body, (node) => node.type === "ErSubgraphStatement").map(
          (node) => node.range[1],
        ),
      )
      return (offset) => ends.has(findTextEndBefore(source, offset))
    }
    // 10.9.8 and 11.7.0 have no direction, and read the header line with it as
    // periods, with the line that closes a description block of it.
    case "TimelineDiagram": {
      if (body.direction === null) return () => false
      const onHeaderLine = findTimelineHeaderLineStatements(source)
      return (offset) => {
        const end = findTextEndBefore(source, offset)
        return (
          end <= headerEnd ||
          onHeaderLine.some(
            ({ range }) =>
              range[0] < end &&
              (end === range[1] ||
                lineStartOf(source, end) === lineStartOf(source, range[0])),
          )
        )
      }
    }
    // The versions that read an ishikawa or a mindmap header reject a directive
    // before a line break on its line.
    case "IshikawaDiagram":
    case "MindmapDiagram": {
      // A directive before the header keyword is not on the line that they
      // reject.
      const directive = root.directives.find(
        ({ range }) => range[0] >= body.range[0],
      )
      const directiveEnd = directive?.range[1] ?? Infinity
      return (offset) => offset <= headerEnd && directiveEnd <= offset
    }
    default: {
      // mermaid.js reads a style that no `;` ends to the end of its line, over
      // the character, which the browser then reads in the style; and a name
      // after a backtick that nothing closes goes on over it.
      const styles = findNodes(body, (node) => styleLineTypes.has(node.type))
        .map((node) => node.range)
        .sort((a, b) => a[0] - b[0])
      return (offset) => {
        const lineStart = lineStartOf(source, offset)
        // Of the styles of a line, only the last one before the character can
        // reach it.
        const style =
          styles[findFirstIndex(styles, ([start]) => start >= offset) - 1]
        return (
          (style !== undefined &&
            style[0] >= lineStart &&
            !findTokensBetween(source, style[1], offset).some(
              (token) =>
                token.value === ";" &&
                !source.ignoredSemicolons.has(token.range[0]),
            )) ||
          (body.type === "ClassDiagram" &&
            text.slice(lineStart, offset).split("`").length % 2 === 0)
        )
      }
    }
  }
}

/**
 * Where the text before `offset` ends, before its blanks, its directives, and
 * the `;` that the line rule ignores.
 */
function findTextEndBefore(source: Source, offset: number): number {
  let position = offset
  for (;;) {
    const directive = findDirectiveEndingAt(source, position)
    if (directive !== undefined) position = directive.range[0]
    else if (
      isSpaceOrTab(source.text[position - 1]) ||
      source.ignoredSemicolons.has(position - 1)
    )
      position--
    else return position
  }
}

/** Whether something other than whitespace follows `offset` on its line. */
function holdsTextAfter(text: string, offset: number): boolean {
  let position = offset
  while (position < text.length && text[position] !== "\n") {
    if (!isWhitespace(text[position])) return true
    position++
  }
  return false
}
