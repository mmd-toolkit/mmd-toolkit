import type { Node, Root, Token } from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import { forEachNode } from "./accessibility-form.ts"
import { appendItems, findNodes } from "./collections.ts"
import {
  findLineFeedAfterDirective,
  isBlankBesideJoin,
  lineEndOf,
  lineStartOf,
} from "./kept-lines.ts"
import type { Source } from "./source.ts"
import {
  findDirectiveEndingAt,
  findFirstIndex,
  findRangeAround,
  findTextRanges,
  findTokensBetween,
  isLineSeparator,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import { findStateKeptLines } from "./state-kept-lines.ts"
import { findRewrittenBodyOpenings } from "./state-layout.ts"

/**
 * The text with each U+2028 and U+2029 written as a space where it stands in a
 * gap whose line feed is joined after a directive (docs/compatibility.md, Line
 * breaks after a directive). In the statements named by
 * `readsSeparatorAsSpace` the printer prints such a separator as a space, so
 * the line feed has to be joined already in the first formatting. Also each one
 * before a `{` whose line the printer writes anew from its start (see
 * `findRewrittenBodyOpenings`). Undefined where there is no such
 * character.
 */
export function spaceSeparatorsBeforeJoins(source: Source): string | undefined {
  const offsets: number[] = []
  const diagram = source.root.body
  const openings =
    diagram.type === "StateDiagram"
      ? findRewrittenBodyOpenings(source, diagram.body)
      : new Set<number>()
  forEachNode(diagram, (node) => {
    const indentsValue = startsValueOnIndentedLine(node)
    const readsAt = indentsValue
      ? () => true
      : readsSeparatorAsSpace(source, node, openings)
    if (readsAt === undefined) return
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type !== "Directive",
    )
    for (let index = 1; index < tokens.length; index++) {
      if (!readsAt(tokens[index - 1], tokens[index])) continue
      const from = tokens[index - 1].range[1]
      const joined = findJoinedSeparators(
        source,
        from,
        tokens[index].range[0],
        openings,
      )
      appendItems(
        offsets,
        indentsValue
          ? joined.filter((offset) =>
              source.text.slice(from, offset).includes("\n"),
            )
          : joined,
      )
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
 * Whether the statement is an accessibility line whose value can start on a
 * later line, where a U+2028 or a U+2029 before it is indentation that is not
 * printed. Such a character after the line feed is read as a space, so that the
 * line feed after a directive is joined in the first formatting
 * (docs/compatibility.md, Line breaks after a directive). One before the line
 * feed is printed as written. The accessibility lines of the other diagram
 * types are in `readsSeparatorAsSpace`, or do not go on over a line feed.
 */
function startsValueOnIndentedLine(node: Node): boolean {
  switch (node.type) {
    case "C4AccTitleStatement":
    case "C4AccDescrStatement":
    case "ClassAccTitleStatement":
    case "ClassAccDescrStatement":
    case "ErAccTitleStatement":
    case "ErAccDescrStatement":
    case "GanttAccTitleStatement":
    case "GanttAccDescrStatement":
    case "JourneyAccTitleStatement":
    case "JourneyAccDescrStatement":
    case "QuadrantAccTitleStatement":
    case "QuadrantAccDescrStatement":
    case "RequirementAccTitleStatement":
    case "RequirementAccDescrStatement":
    case "SequenceAccTitleStatement":
    case "SequenceAccDescrStatement":
    case "TimelineAccTitleStatement":
    case "TimelineAccDescrStatement":
    case "XychartAccTitleStatement":
    case "XychartAccDescrStatement":
      return true
    default:
      return false
  }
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
 * The offsets of the separators between `from` and `to`, two tokens, where the
 * gap has a line feed that is joined once they are spaces. Empty for every
 * other gap.
 */
function findJoinedSeparators(
  source: Source,
  from: number,
  to: number,
  dropsEmptyLinesBefore: ReadonlySet<number>,
): readonly number[] {
  const separators: number[] = []
  for (let offset = from; offset < to; offset++) {
    const character = source.text[offset]
    if (character === "\u2028" || character === "\u2029") {
      separators.push(offset)
    }
  }
  if (separators.length === 0) return []
  const isJoined =
    findLineFeedAfterDirective(
      source,
      from,
      to,
      (offset, isAfterLineFeed) =>
        "\u2028\u2029".includes(source.text[offset]) ||
        isBlankBesideJoin(source, from, to, offset, isAfterLineFeed),
      dropsEmptyLinesBefore,
    ) !== undefined
  return isJoined ? separators : []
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
  text += source.text.slice(copied)
  try {
    return readsAs(parse(text)) === readsAs(source.root) ? text : undefined
  } catch {
    // The parser rejects the text with line breaks there.
    return undefined
  }
}

/** What `breakSeparatorsBesideComments` writes, as replacements of ranges. */
function findSeparatorBreaks(source: Source): [number, number, string][] {
  const { text, joiningRegions, root } = source
  const readsOverBreak = findReadsOverBreak(source)
  const texts = findTextRanges(root)

  /** Whether the character at `offset` stays as written. */
  function staysAsWritten(offset: number): boolean {
    // A name or a value that holds the character would be read otherwise.
    return (
      readsOverBreak(offset) || findRangeAround(texts, offset) !== undefined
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
  for (const offset of offsets) {
    if (!isLineSeparator(text[offset]) || staysAsWritten(offset)) continue
    if (!holdsTextAfter(text, offset + 1)) {
      // The line ends after it already, so another line break would leave an
      // empty line.
      for (let at = offset; text[at] !== "\n" && at < text.length; at++)
        if (isLineSeparator(text[at])) written.set(at, "")
      continue
    }
    // At the start of a line it would leave one too.
    let before = offset - 1
    while (isSpaceOrTab(text[before])) before--
    if (text[before] === "\n") {
      written.set(offset, "")
      continue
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
    // 10.9.8 rejects a message or a note whose text is empty before a line
    // break.
    case "SequenceDiagram":
      return (offset) => text[findTextEndBefore(source, offset) - 1] === ":"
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
    // periods.
    case "TimelineDiagram": {
      if (body.direction === null) return () => false
      const starts = new Map(
        body.body.map(({ range }) => [range[1], range[0]] as const),
      )
      return (offset) => {
        const end = findTextEndBefore(source, offset)
        return (starts.get(end) ?? end) <= headerEnd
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
      // mermaid.js reads a style to the end of its line, over the character,
      // which the browser then reads in the style; and a name after a backtick
      // that nothing closes goes on over it.
      const styles = findNodes(body, (node) => styleLineTypes.has(node.type))
        .map((node) => node.range[0])
        .sort((a, b) => a - b)
      return (offset) => {
        const lineStart = lineStartOf(source, offset)
        const style =
          styles[findFirstIndex(styles, (start) => start >= lineStart)]
        return (
          (style !== undefined && style < offset) ||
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

/**
 * What a tree says of how its text is read: everything but where the nodes
 * stand, how wide an indentation is, since the tree holds the depth of a node
 * as its parent, and the empty statements of the diagram itself, which say
 * nothing there (one in a subgraph can name a node of the subgraph). A value
 * that holds the character holds a line feed there in the other text.
 */
function readsAs(root: Root): string {
  return JSON.stringify(root.body, (key, value: unknown) => {
    if (key === "range" || key === "loc" || key === "indent") return undefined
    if (value === ("body" in root.body ? root.body.body : undefined))
      return (value as readonly Node[]).filter(
        ({ type }) => !type.endsWith("EmptyStatement"),
      )
    return typeof value === "string"
      ? value.replaceAll("\u2028", "\n").replaceAll("\u2029", "\n")
      : value
  })
}
