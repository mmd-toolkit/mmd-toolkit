import type {
  Node,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadExpression,
  RailroadExpressionMember,
  RailroadIgnoredText,
  RailroadRule,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { builders } from "prettier/doc"
import type { AtomLayout, GapRule } from "./atoms.ts"
import type { Gap, ItemRun } from "./gap.ts"
import { readGap } from "./gap.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  findSemicolonLines,
  grammaticalSemicolonsOf,
  lineStartOf,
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
import { gapAfterMark } from "./tag-attributes.ts"
import { collapsedRunsAtom } from "./text-runs.ts"
import {
  findStructuralToken,
  findTokenStartingAt,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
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
 * The AST already distinguishes dialect-specific expressions and token
 * spellings. Common metadata uses the shared layouts (diagrams/railroad.md,
 * Grammar; docs/railroad.md, Assignment, Choices and Component newlines).
 */
export function layoutRailroadStatement(
  source: Source,
  statement: RailroadBodyItem,
  onOneLine: boolean,
  keepsBreaks: boolean,
): AtomLayout {
  const [start, end] = statement.range
  const values = collectValueNodes(statement, railroadValueNodeTypes)
  const hidden = hiddenTextsOf(values)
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
    case "RailroadRule":
      wrapsCalls = !onOneLine && canWrapCalls(source, statement)
      layout =
        !wrapsCalls && keepsUnwrappedRule(source, statement)
          ? keptAsWritten(start, end)
          : layoutRule(
              source,
              statement,
              values,
              hidden,
              wrapsCalls,
              keepsBreaks,
            )
      break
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

/**
 * Argument lines cannot keep a stretch of the line rule intact. Semicolons
 * inside values alone do not prevent them (docs/railroad.md, Semicolons).
 */
export function canWrapCalls(source: Source, statement: RailroadRule): boolean {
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
export function keepsUnwrappedRule(
  source: Source,
  statement: RailroadRule,
): boolean {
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
  wrapsCalls: boolean,
  keepsBreaks: boolean,
): AtomLayout {
  const [start, end] = statement.range
  // Native IR padding is independent of columns. Structural calls retain
  // opaque hidden forms while laying out the grammar around them; protected
  // segments keep their existing atom path (diagrams/railroad.md, IR grammar;
  // docs/railroad.md, Long lines).
  const atoms = collectAtoms(source, start, end, values, [
    ...(wrapsCalls
      ? [
          {
            start: statement.definition.range[0],
            end: statement.definition.range[1],
            doc: printCall(source, statement.definition, hidden).doc,
          },
        ]
      : []),
    { start: end - 1, end },
  ])
  const rules = new Map<number, GapRule>()
  const outdented = new Set<number>([end - 1])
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
      rules.set(atom.start, gapAfterMark(source, before))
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
    if (
      !keepsBreaks &&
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
  walk(statement, (node) => {
    if (node.type !== "RailroadSequenceExpression") return
    for (const member of node.elements.slice(1))
      rules.set(member.range[0], "space")
  })
  return { atoms, rules, outdented, joinedBefore, lineBreaks: "kept" }
}

/** The ignored texts of a statement, in the order of the source. */
function hiddenTextsOf(values: readonly Node[]): RailroadIgnoredText[] {
  return values
    .filter(
      (value): value is RailroadIgnoredText =>
        value.type === "RailroadIgnoredText",
    )
    .sort((a, b) => a.range[0] - b.range[0])
}

/**
 * Whether the arguments of the call that defines the IR rule go on lines of
 * their own where the rule may be wrapped.
 */
export function breaksCallArguments(
  source: Source,
  statement: RailroadRule,
): boolean {
  const values = collectValueNodes(statement, railroadValueNodeTypes)
  const hidden = hiddenTextsOf(values)
  return printCall(source, statement.definition, hidden).breaksArguments
}

/** IR calls expose argument structure; simple quoted leaves stay together. */
function printCall(
  source: Source,
  expression: RailroadExpression,
  hidden: readonly RailroadIgnoredText[],
): { readonly doc: Doc; readonly breaksArguments: boolean } {
  if (expression.type === "StringLiteral") {
    // A run of spaces and tabs inside a string is drawn as one space, as in
    // the other syntaxes. A rule name holds no whitespace, so the string of a
    // nonterminal that holds a run refers to no rule (docs/compatibility.md,
    // Runs of whitespace in a text that are drawn the same).
    const [start, end] = expression.range
    return {
      doc:
        collapsedRunsAtom(source, { start, end }).doc ??
        printAsWritten(source, start, end),
      breaksArguments: false,
    }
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
      printCall(source, argument, hidden).doc,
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
  const doc = group(
    [
      printAsWritten(source, ...keyword.range),
      constructorGap.breaksLine && hasCallTrivia(constructorGap)
        ? indent(call)
        : call,
    ],
    { shouldBreak: breaksArguments },
  )
  return { doc, breaksArguments }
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
