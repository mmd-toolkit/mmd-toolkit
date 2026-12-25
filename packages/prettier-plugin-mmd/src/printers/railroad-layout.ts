import type {
  Node,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadExpression,
  RailroadExpressionMember,
  RailroadIgnoredText,
  RailroadRule,
  Range,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { builders } from "prettier/doc"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import type { Gap, ItemRun } from "./gap.ts"
import { isSeparatedComment, readGap, readGapElement } from "./gap.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  findPrintedLineCuts,
  findSemicolonLines,
  grammaticalSemicolonsOf,
  isInsideStyleRuleStretch,
  joiningChangesIgnoredSemicolon,
  lineEndOf,
  lineStartOf,
  omittedEbnfColonsOf,
  spansLines,
  touchesStyleRuleStretch,
} from "./kept-lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  layoutKeywordHeader,
  keptAsWritten,
  protectSemicolonPrefixes,
  walk,
} from "./layout.ts"
import type { Source } from "./source.ts"
import { printAsWritten } from "./lines.ts"
import { gapAfterMarkForQuotes } from "./tag-attributes.ts"
import { collapsedRunsAtom } from "./text-runs.ts"
import {
  findFirstIndex,
  findStructuralToken,
  findTokenStartingAt,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  isSpaceOrTab,
} from "./source.ts"

const {
  group,
  hardline,
  ifBreak,
  indent,
  line,
  literalline,
  markAsRoot,
  softline,
} = builders

/** Written text leaves retain spelling, quotes and physical value columns. */
export const railroadValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "RailroadLiteral",
  "RailroadIgnoredText",
  "RailroadSpecialSequence",
  "RailroadNumericValue",
])

/** The first atom starts at the selected dialect's authored header keyword. */
export function layoutRailroadHeader(
  source: Source,
  diagram: RailroadDiagram,
): AtomLayout {
  return layoutKeywordHeader(
    source,
    expectToken(
      findStructuralToken(
        source,
        diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
      ),
      "the railroad header",
    ),
  )
}

/**
 * Hidden values protect their gaps in both readings
 * (docs/railroad.md, Semicolons).
 */
function railroadValues(statement: RailroadBodyItem): {
  values: readonly Node[]
  hidden: readonly RailroadIgnoredText[]
} {
  const values = collectValueNodes(statement, railroadValueNodeTypes)
  const hidden = values
    .filter(
      (value): value is RailroadIgnoredText =>
        value.type === "RailroadIgnoredText",
    )
    .sort((a, b) => a.range[0] - b.range[0])
  return { values, hidden }
}

/**
 * The AST already distinguishes dialect-specific expressions and token
 * spellings. Common metadata uses the shared layouts (diagrams/railroad.md,
 * Grammar; docs/railroad.md, Assignment, Choices and Component newlines).
 */
export function layoutRailroadStatement(
  source: Source,
  statement: RailroadBodyItem,
): AtomLayout {
  const [start, end] = statement.range
  const { values, hidden } = railroadValues(statement)
  let wrapsCalls = false
  let layout: AtomLayout
  switch (statement.type) {
    case "RailroadIgnoredText":
      layout = {
        atoms: [{ start, end }],
        rules: new Map(),
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    case "RailroadTitleStatement":
    case "RailroadAccTitleStatement":
    case "RailroadAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "RailroadTitleStatement",
      )
      break
    case "RailroadAccDescrBlockStatement":
      layout = layoutCommonDescription(
        source,
        statement,
        railroadValueNodeTypes,
      )
      break
    case "RailroadRule": {
      const lines = railroadRuleLines(source, statement)
      wrapsCalls = lines.wrapsCalls
      layout = layoutRule(source, statement, values, hidden, lines)
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown railroad item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  return protectHiddenGaps(
    source,
    {
      ...layout,
      atoms: wrapsCalls
        ? layout.atoms
        : protectSemicolonPrefixes(
            source,
            start,
            end,
            layout.atoms,
            grammaticalSemicolonsOf(source),
          ),
    },
    statement.type === "RailroadRule" && wrapsCalls
      ? hidden.filter(
          (item) =>
            item.range[0] < statement.definition.range[0] ||
            item.range[1] > statement.definition.range[1],
        )
      : hidden,
  )
}

interface RuleLines {
  readonly wrapsCalls: boolean
  readonly joiningChanges: boolean
  readonly keptAsWritten: boolean
}

/**
 * How the lines of a rule are laid out (docs/railroad.md, Semicolons and Long
 * lines). A rule kept as written also keeps the gap after its assignment when
 * counting the quotes of HTML attributes (common.md, HTML attribute quotes).
 */
export function railroadRuleLines(
  source: Source,
  statement: RailroadRule,
): RuleLines {
  const range = printedLineRange(source, ...statement.range)
  const gaps = printedRuleGaps(source, statement, ...range)
  const { spaced, removed, callGaps } = gaps
  const joiningChanges = joiningChangesIgnoredSemicolon(
    source,
    ...range,
    spaced,
    removed,
  )
  let wrapsCalls = !joiningChanges && canWrapCalls(source, statement)
  // Inside parentheses printCallGap can also close a gap beside a comment.
  // The ordinary layout can still join (docs/railroad.md, Semicolons).
  if (wrapsCalls && callGaps.length > 0) {
    for (const gap of callGaps) applyCallGap(source, gap, gaps)
    wrapsCalls = !joiningChangesIgnoredSemicolon(
      source,
      ...range,
      spaced,
      removed,
    )
  }
  return {
    wrapsCalls,
    joiningChanges,
    keptAsWritten: !wrapsCalls && keepsUnwrappedRule(source, statement),
  }
}

/**
 * Argument lines cannot keep a stretch of the line rule intact. Semicolons
 * inside values alone do not prevent them (docs/railroad.md, Semicolons).
 */
function canWrapCalls(source: Source, statement: RailroadRule): boolean {
  const [start, end] = statement.range
  return (
    source.root.diagramType === "railroad" &&
    !touchesStyleRuleStretch(source, start, end) &&
    !findTokensBetween(source, start, end).some((token) =>
      source.ignoredSemicolons.has(token.range[0]),
    )
  )
}

/**
 * A required terminator alone does not keep the rule as written
 * (docs/railroad.md, Semicolons).
 */
function keepsUnwrappedRule(source: Source, statement: RailroadRule): boolean {
  const [start, end] = statement.range
  const text = source.text.slice(start, end)
  const grammatical = grammaticalSemicolonsOf(source)
  return (
    text.includes("\n") &&
    (text
      .split("")
      .some(
        (character, index) =>
          character === ";" && !grammatical.has(start + index),
      ) ||
      findSemicolonLines(source).has(lineStartOf(source, end - 1)))
  )
}

/**
 * The range of the source that is printed on the lines of a statement: from
 * where the printer starts its first line to where it starts the line after
 * it, and otherwise to the ends of its lines as written.
 */
function printedLineRange(
  source: Source,
  start: number,
  end: number,
): [number, number] {
  const cuts = findPrintedLineCuts(source)
  const before = cuts[findFirstIndex(cuts, (cut) => cut > start) - 1]
  const after = cuts[findFirstIndex(cuts, (cut) => cut >= end)]
  return [
    Math.max(lineStartOf(source, start), before ?? 0),
    Math.min(lineEndOf(source, end - 1), after ?? source.text.length),
  ]
}

/** How the printer changes the gaps of the lines that are read joined. */
interface PrintedGaps {
  /** The offsets before which a space is printed that the source lacks. */
  readonly spaced: Set<number>
  /** The offsets of the spaces and tabs that are not printed. */
  readonly removed: Set<number>
  /** The gaps of the rule being decided that only argument lines change. */
  readonly callGaps: Range[]
}

/**
 * The gaps of every rule printed on the lines from `start` to `end`, also of
 * another rule than `statement` across a required terminator
 * (docs/railroad.md, Semicolons).
 */
function printedRuleGaps(
  source: Source,
  statement: RailroadRule,
  start: number,
  end: number,
): PrintedGaps {
  const gaps: PrintedGaps = {
    spaced: new Set(),
    removed: new Set(),
    callGaps: [],
  }
  const { body } = source.root
  if (body.type !== "RailroadDiagram" || !spansLines(source, start, end))
    return gaps
  const omitted = omittedEbnfColonsOf(source)
  let before = start
  const first = findFirstIndex(body.body, (item) => item.range[1] > start)
  for (let index = first; index < body.body.length; index++) {
    const rule = body.body[index]
    if (rule.range[0] >= end) break
    if (rule.type !== "RailroadRule") continue
    addCommentSpaces(source, before, rule.range[0], gaps.spaced)
    before = rule.range[1]
    const wraps = canWrapCalls(source, rule)
    if (!wraps && keepsUnwrappedRule(source, rule)) continue
    const { values, hidden } = railroadValues(rule)
    const layout = protectHiddenGaps(
      source,
      railroadGapLayout(source, rule, values),
      hidden,
    )
    for (const [position, atom] of layout.atoms.entries()) {
      const previous = layout.atoms[position - 1]
      if (
        previous === undefined ||
        previous.end >= end ||
        atom.start < start ||
        layout.writtenGapsBefore?.has(atom.start) === true
      )
        continue
      addCommentSpaces(source, previous.end, atom.start, gaps.spaced)
      const gapRule = layout.rules.get(atom.start)
      if (
        gapRule === undefined ||
        isInsideStyleRuleStretch(source, previous.end, atom.start)
      )
        continue
      const read = readBlankGap(source, previous.end, atom.start)
      if (read === null) continue
      if (read.holdsComment) {
        const [open, close] = rule.definition.range
        if (!wraps || previous.end <= open || atom.start >= close) continue
        const gap: Range = [previous.end, atom.start]
        if (rule === statement) gaps.callGaps.push(gap)
        else applyCallGap(source, gap, gaps)
      } else if (gapRule === "none") {
        for (const offset of read.blanks) gaps.removed.add(offset)
      } else if (gapRule === "space" && read.blanks.length === 0) {
        // A respelled `::=` keeps only its `=`.
        let offset = atom.start
        while (omitted.has(offset)) offset++
        gaps.spaced.add(offset)
      }
    }
  }
  addCommentSpaces(source, before, end, gaps.spaced)
  return gaps
}

/** A comment that touches the text before it is printed with a space. */
function addCommentSpaces(
  source: Source,
  from: number,
  to: number,
  spaced: Set<number>,
): void {
  if (from >= to) return
  for (const item of findTriviaBetween(source, from, to)) {
    if (isSeparatedComment(source, item.range[0])) spaced.add(item.range[0])
  }
}

/**
 * The spaces and tabs of a gap outside its comments and directives, and
 * whether it holds a comment; null where it holds anything else, such as a
 * line break, which the judgment tries with both joints.
 */
function readBlankGap(
  source: Source,
  from: number,
  to: number,
): { blanks: readonly number[]; holdsComment: boolean } | null {
  const blanks: number[] = []
  let holdsComment = false
  for (let offset = from; offset < to;) {
    const { element, end } = readGapElement(source, offset)
    if (element.kind === "item") {
      if (element.item.type === "Comment") holdsComment = true
      else if (element.item.type !== "Directive") return null
    } else if (isSpaceOrTab(source.text[offset])) blanks.push(offset)
    else return null
    offset = end
  }
  return { blanks, holdsComment }
}

/**
 * printCallGap removes padding against a parenthesis or before a comma,
 * keeping the comment run intact (docs/railroad.md, Semicolons).
 */
function applyCallGap(
  source: Source,
  [from, to]: Range,
  { spaced, removed }: PrintedGaps,
): void {
  const items = findTriviaBetween(source, from, to)
  if (source.text[from - 1] === "(") {
    const first = items[0].range[0]
    spaced.delete(first)
    for (let at = from; at < first; at++) removed.add(at)
  }
  const last = items.at(-1)!.range[1]
  if (source.text[to] === ")" || source.text[to] === ",") {
    for (let at = last; at < to; at++) removed.add(at)
  } else if (last === to) spaced.add(to)
}

/**
 * Calls, groups, postfixes, predicates and repeats attach; binary separators
 * and sequence members separate. Values are indivisible atoms, so question
 * marks in a special sequence never become postfixes (docs/railroad.md,
 * Groups, Postfixes, Predicates, Repeats, Calls and Special sequences).
 */
function layoutRule(
  source: Source,
  statement: RailroadRule,
  values: readonly Node[],
  hidden: readonly RailroadIgnoredText[],
  lines: RuleLines,
): AtomLayout {
  const [start, end] = statement.range
  if (lines.keptAsWritten) return keptAsWritten(start, end)
  const { wrapsCalls, joiningChanges } = lines
  // Native IR padding is independent of columns. Structural calls retain
  // opaque hidden forms while laying out the grammar around them; protected
  // segments keep their existing atom path (diagrams/railroad.md, IR grammar;
  // docs/railroad.md, Long lines).
  const layout = railroadGapLayout(
    source,
    statement,
    values,
    wrapsCalls
      ? {
          start: statement.definition.range[0],
          end: statement.definition.range[1],
          doc: printCall(source, statement.definition, hidden),
        }
      : undefined,
  )
  // Lines are not joined where joining would change which `;` the line rule
  // ignores (docs/railroad.md, Semicolons).
  if (joiningChanges) return layout
  const joinedBefore = new Set<number>()
  // Preserve authored paragraphs at the rule's outer alternatives. Padding
  // within groups, sequences and repeats keeps its compact layout instead
  // (docs/railroad.md, Long lines and Component newlines).
  const alternativeBreaks = new Set<number>()
  if (!wrapsCalls && statement.definition.type === "RailroadChoiceExpression") {
    alternativeBreaks.add(statement.definition.range[0])
    for (
      let index = 1;
      index < statement.definition.alternatives.length;
      index++
    ) {
      const separator = expectToken(
        findStructuralToken(
          source,
          statement.definition.alternatives[index - 1].range[1],
        ),
        "the separator between railroad alternatives",
      )
      alternativeBreaks.add(separator.range[0])
    }
  }
  for (const [index, atom] of layout.atoms.entries()) {
    const previous = layout.atoms[index - 1]
    if (previous === undefined) continue
    if (
      findTriviaBetween(source, previous.end, atom.start).length === 0 &&
      !hidden.some(
        (item) =>
          item.range[0] === atom.start || item.range[1] === previous.end,
      ) &&
      !(
        alternativeBreaks.has(atom.start) &&
        source.text.slice(previous.end, atom.start).includes("\n")
      )
    )
      joinedBefore.add(atom.start)
  }
  return { ...layout, joinedBefore }
}

/** The gaps for both layout and joining (docs/railroad.md, Semicolons). */
function railroadGapLayout(
  source: Source,
  statement: RailroadRule,
  values: readonly Node[],
  call?: Atom,
): AtomLayout {
  const [start, end] = statement.range
  const atoms = collectAtoms(source, start, end, values, [
    ...(call === undefined ? [] : [call]),
    { start: end - 1, end },
  ])
  const rules = new Map<number, GapRule>()
  const outdented = new Set<number>([end - 1])
  const binary = new Set(["=", "::=", "<-", "|", "/", "-"])
  for (const [index, atom] of atoms.entries()) {
    const previous = atoms[index - 1]
    if (previous === undefined) continue
    const token = findTokenStartingAt(source, atom.start)
    const before = findTokenStartingAt(source, previous.start)
    if (
      before?.type === "Punctuator" &&
      (before.value === "=" || before.value === "::=")
    ) {
      rules.set(
        atom.start,
        gapAfterMarkForQuotes(source, before.range[1], statement),
      )
    } else {
      rules.set(
        atom.start,
        (token?.type === "Punctuator" && binary.has(token.value)) ||
          (before?.type === "Punctuator" &&
            (binary.has(before.value) || before.value === ","))
          ? "space"
          : "none",
      )
    }
    if (
      token?.type === "Punctuator" &&
      (token.value === ")" || token.value === "]" || token.value === "}")
    )
      outdented.add(atom.start)
  }
  walk(statement, (node) => {
    if (node.type !== "RailroadSequenceExpression") return
    for (const member of node.elements.slice(1))
      rules.set(member.range[0], "space")
  })
  return { atoms, rules, outdented, lineBreaks: "kept" }
}

/** IR calls expose argument structure; simple quoted leaves stay together. */
function printCall(
  source: Source,
  expression: RailroadExpression,
  hidden: readonly RailroadIgnoredText[],
): Doc {
  if (expression.type === "StringLiteral") {
    // A run of spaces and tabs inside a string is drawn as one space, as in
    // the other syntaxes. A rule name holds no whitespace, so the string of a
    // nonterminal that holds a run refers to no rule (docs/compatibility.md,
    // Runs of whitespace in a text that are drawn the same).
    const [start, end] = expression.range
    return (
      collapsedRunsAtom(source, { start, end }).doc ??
      printAsWritten(source, start, end)
    )
  }
  let arguments_: readonly RailroadExpression[],
    members: readonly RailroadExpressionMember[] | undefined
  let valueCall = false
  switch (expression.type) {
    case "RailroadSequenceCall":
    case "RailroadChoiceCall":
      members = expression.arguments
      arguments_ = members.map((member) => member.expression)
      break
    case "RailroadOptionalCall":
    case "RailroadOneOrMoreCall":
    case "RailroadZeroOrMoreCall":
      arguments_ = [expression.element]
      break
    case "RailroadTerminalCall":
      arguments_ = [expression.value]
      valueCall = true
      break
    case "RailroadNonterminalCall":
      arguments_ = [expression.name]
      valueCall = true
      break
    case "RailroadSpecialCall":
      arguments_ = [expression.text]
      valueCall = true
      break
    default:
      throw new Error(
        `prettier-plugin-mmd: ${expression.type} is not an IR call`,
      )
  }
  const keyword = expectToken(
    findTokenStartingAt(source, expression.range[0]),
    "an IR constructor",
  )
  const opening = expectToken(
    findStructuralToken(
      source,
      expression.textBeforeOpen.at(-1)?.range[1] ?? keyword.range[1],
    ),
    "an IR call opening parenthesis",
  )
  expectValue(opening, "(")
  const closing = expectToken(
    findTokenEndingBefore(source, expression.range[1]),
    "an IR call closing parenthesis",
  )
  expectValue(closing, ")")
  const gapOptions = { opaqueNodes: hidden }
  const constructorGap = readGap(
    source,
    keyword.range[1],
    opening.range[0],
    true,
    gapOptions,
  )
  const firstGap = readGap(
    source,
    opening.range[1],
    arguments_[0].range[0],
    true,
    gapOptions,
  )
  const closingGap = readGap(
    source,
    arguments_.at(-1)!.range[1],
    closing.range[0],
    true,
    gapOptions,
  )

  /** Whether a gap holds more than block comments that stand on one line. */
  function breaksLeaf(gap: Gap, start: number, end: number): boolean {
    return (
      hasCallTrivia(gap) &&
      (gap.breaksLine ||
        hidden.some((node) => start <= node.range[0] && node.range[1] <= end) ||
        findTriviaBetween(source, start, end).some(
          (item) =>
            item.type !== "Comment" ||
            source.text[item.range[0]] !== "/" ||
            source.text.slice(...item.range).includes("\n"),
        ))
    )
  }

  const breaksArguments =
    !valueCall ||
    breaksLeaf(constructorGap, keyword.range[1], opening.range[0]) ||
    breaksLeaf(firstGap, opening.range[1], arguments_[0].range[0]) ||
    breaksLeaf(closingGap, arguments_.at(-1)!.range[1], closing.range[0])
  const contents: Doc[] = []
  let previousEnd = opening.range[1]
  for (const [index, argument] of arguments_.entries()) {
    if (index > 0) {
      const comma = expectToken(
        // Member ranges include their authored hidden forms before the comma.
        findStructuralToken(
          source,
          members?.[index - 1].range[1] ?? previousEnd,
        ),
        "an IR argument comma",
      )
      expectValue(comma, ",")
      contents.push(
        printCallGap(
          readGap(source, previousEnd, comma.range[0], true, gapOptions),
          "",
          "comma",
        ),
        ",",
      )
      previousEnd = comma.range[1]
    }
    contents.push(
      printCallGap(
        index === 0
          ? firstGap
          : readGap(source, previousEnd, argument.range[0], true, gapOptions),
        breaksArguments ? (index === 0 ? softline : line) : "",
        "leading",
      ),
      printCall(source, argument, hidden),
    )
    previousEnd = argument.range[1]
  }
  const call: Doc = [
    printCallGap(constructorGap, "", "constructor"),
    "(",
    indent(contents),
    printCallGap(closingGap, breaksArguments ? softline : "", "closing"),
    ")",
  ]
  return group(
    [
      printAsWritten(source, ...keyword.range),
      constructorGap.breaksLine && hasCallTrivia(constructorGap)
        ? indent(call)
        : call,
    ],
    { shouldBreak: breaksArguments },
  )
}

/**
 * IR call padding is ordinary whitespace, so trivia uses readable outside
 * spacing at each syntactic boundary (diagrams/railroad.md, IR grammar;
 * docs/railroad.md, Comments and Global directives).
 */
function printCallGap(
  gap: Gap,
  ordinary: Doc,
  placement: "leading" | "constructor" | "comma" | "closing",
): Doc {
  if (!hasCallTrivia(gap)) return ordinary
  // A directive that is not closed takes the whitespace after its argument,
  // which is printed with it: no space is added after such a run.
  if (!gap.breaksLine) {
    const run = gap.leading ?? gap.trailing!
    const space = run.endsWithWhitespace ? "" : " "
    if (placement === "leading") return [ordinary, run.doc, space]
    return [
      " ",
      run.doc,
      placement === "closing"
        ? ifBreak(ordinary, "")
        : placement === "constructor"
          ? space
          : "",
    ]
  }
  const trivia: Doc[] = gap.trailing === null ? [] : [" ", gap.trailing.doc]
  let previous = gap.trailing
  for (const item of gap.lines) {
    trivia.push(triviaBreak(previous, item.blankBefore), item.run.doc)
    previous = item.run
  }
  if (gap.leading !== null) {
    trivia.push(triviaBreak(previous, gap.blankAfter), gap.leading.doc)
    previous = gap.leading
  }
  const after =
    gap.leading !== null
      ? placement === "leading" || placement === "constructor"
        ? gap.leading.endsWithWhitespace
          ? ""
          : " "
        : ""
      : triviaBreak(previous, gap.leading === null && gap.blankAfter)
  return placement === "closing" ? [indent(trivia), after] : [trivia, after]
}

/** Whitespace-only gaps collapse to their ordinary call separator. */
function hasCallTrivia(gap: Gap): boolean {
  return gap.trailing !== null || gap.lines.length > 0 || gap.leading !== null
}

/** A literal break keeps comment tails while adopting this call's indentation. */
function triviaBreak(previous: ItemRun | null, blank = false): Doc {
  const boundary =
    previous?.endsWithWhitespace === true ? markAsRoot(literalline) : hardline
  return blank ? [boundary, hardline] : boundary
}
