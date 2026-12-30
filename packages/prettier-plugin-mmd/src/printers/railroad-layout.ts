import type {
  Node,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadExpression,
  RailroadExpressionMember,
  RailroadIgnoredText,
  RailroadRule,
  Range,
  Root,
} from "@mmd-toolkit/ast"
import { parse } from "@mmd-toolkit/parser"
import type { Doc, ParserOptions } from "prettier"
import { builders, printer } from "prettier/doc"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import type { Gap, ItemRun } from "./gap.ts"
import { isSeparatedComment, readGap } from "./gap.ts"
import { withWrittenSpellings } from "./spelling.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  applyRailroadEdits,
  findRailroadEdits,
  type RailroadEdit,
} from "./railroad-form.ts"
import {
  findPrintedLineCuts,
  findSemicolonLines,
  grammaticalSemicolonsOf,
  isInsideStyleRuleStretch,
  lineStartOf,
  joiningChangesIgnoredSemicolon,
  lineEndOf,
  neededKeeps,
  readsAsWritten,
  printedBodyReadsAsWritten,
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
import { createSource, type Source } from "./source.ts"
import { indentationOf, printAsWritten, withLeading } from "./lines.ts"
import {
  findTags,
  gapAfterMark,
  readAttributeQuotes,
} from "./tag-attributes.ts"
import { collapsedRunsAtom } from "./text-runs.ts"
import {
  findFirstIndex,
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

/** The statements that share their lines, and the text of those lines. */
interface RailroadLineGroup {
  readonly statements: readonly RailroadBodyItem[]
  readonly range: Range
}

/** How a rule is printed: in its one form, or as far as it reads the same. */
type RailroadRuleForm = "compact" | "marks left out" | "as written"

/**
 * The text with the forms that draw the same in their one form
 * (docs/railroad.md, Groups, Postfixes, Ebnf sequences and Calls), before
 * anything reads its lines, or undefined where none changes.
 */
export function simplifyRailroadRules(source: Source): string | undefined {
  const { body } = source.root
  if (body.type !== "RailroadDiagram") return undefined
  const compact = findRailroadEdits(source, true)
  if (compact.size === 0) return undefined
  const compactOfRule = editsByStatement(body.body, compact)
  const marksOfRule = editsByStatement(
    body.body,
    findRailroadEdits(source, false),
  )
  const { value: header, range } = expectToken(
    findTokensBetween(source, body.range[0], source.text.length).find(
      ({ type }) => type === "Keyword",
    ),
    "the railroad header",
  )
  const tags = findTags(source.text, 0)
  const pairs = findAttributeQuotePairs(source.text, tags)
  /** The rules in an HTML tag whose lines the printer formats. */
  const spaced = new Set<RailroadBodyItem>()
  // The line rule reads one line at a time, so the rules are decided for each
  // group of statements that share their lines, and the time grows with the
  // number of groups, not with its square.
  const formOfRule = new Map(
    findRailroadLineGroups(source, body.body, range[1]).flatMap(chooseForms),
  )
  if ([...formOfRule.values()].every((form) => form === "as written"))
    return undefined
  return printLines([0, source.text.length], formOfRule)

  /** The text in the range with each rule in the form that `forms` gives. */
  function printLines(
    lines: Range,
    forms: ReadonlyMap<RailroadBodyItem, RailroadRuleForm>,
  ): string {
    const edits = new Map<number, RailroadEdit>()
    const assigned = new Set<number>()
    for (const [rule, form] of forms) {
      if (form === "as written") continue
      const chosen = form === "compact" ? compactOfRule : marksOfRule
      for (const [start, edit] of chosen.get(rule) ?? []) {
        edits.set(start, edit)
        if (spaced.has(rule)) assigned.add(start)
      }
    }
    return applyRailroadEdits(source, edits, lines, assigned)
  }

  /**
   * The form of each rule of the group that has another one than written, read
   * in the lines of the group alone, inside the HTML tags that reach into them.
   * Where the line rule ignores no `;` on the lines, a rule in a tag is read
   * with a space after its `=`, so a quote does not touch it there; the lines
   * that the line rule keeps, and a rule that stays as written, are read as
   * they stand.
   */
  function chooseForms({
    statements,
    range: lines,
  }: RailroadLineGroup): [RailroadBodyItem, RailroadRuleForm][] {
    const rules = statements.filter((rule) => compactOfRule.has(rule))
    if (rules.length === 0) return []
    const before = tagAround(tags, pairs, lines[0])
    const after = tagAround(tags, pairs, lines[1])
    const opening = before === "outside" ? "" : `%% <a${before}\n`
    const closing =
      after === "outside" ? "" : `\n%% ${after === "" ? "" : '"'}>`

    /** The text as the header reads it, inside the tags that reach into it. */
    function read(text: string): string {
      return `${opening}${header}${text}${closing}`
    }

    const written = read(source.text.slice(...lines))
    const root = parseWhereReadable(written)
    if (root === undefined) return []
    const flags = ignoredSemicolonFlags(written, root)
    if (!flags.includes(true)) {
      for (const rule of rules) {
        if (
          rule.type === "RailroadRule" &&
          isReachedByTag(tags, rule.range) &&
          !railroadRuleLines(source, rule).keptAsWritten
        )
          spaced.add(rule)
      }
    }

    // Leaving out a mark can put a space where the line rule reads none, which
    // changes which `;` it ignores; such a rule stays as written. Taking a line
    // break out can change what is read, which the text that keeps every line
    // break shows (docs/railroad.md, Semicolons).
    const values = valuesOf(root)
    const asWritten = neededKeeps(rules, (kept) =>
      holdsSameReading(flags, values, printGroup(kept, new Set(rules))),
    )
    const marksLeftOut = printGroup(asWritten, new Set(rules))
    const unjoined = createSource(marksLeftOut, parse(marksLeftOut))
    const unbroken = neededKeeps(rules, (kept) =>
      readsAsWritten(unjoined, printGroup(asWritten, kept)),
    )
    return [...formsOf(asWritten, unbroken)]

    /** The lines of the group with its rules in these forms, as they are read. */
    function printGroup(
      whole: ReadonlySet<RailroadBodyItem>,
      unbrokenRules: ReadonlySet<RailroadBodyItem>,
    ): string {
      return read(printLines(lines, formsOf(whole, unbrokenRules)))
    }

    /** The rules of the first set stay as written, those of the second unbroken. */
    function formsOf(
      whole: ReadonlySet<RailroadBodyItem>,
      unbrokenRules: ReadonlySet<RailroadBodyItem>,
    ): Map<RailroadBodyItem, RailroadRuleForm> {
      return new Map(
        rules.map((rule) => {
          if (whole.has(rule)) return [rule, "as written"]
          return [rule, unbrokenRules.has(rule) ? "marks left out" : "compact"]
        }),
      )
    }
  }
}

/** Whether one of the HTML tags and the range have a character in common. */
function isReachedByTag(
  tags: ReturnType<typeof findTags>,
  [start, end]: Range,
): boolean {
  const index = findFirstIndex(tags, (tag) => tag.end > start)
  return index < tags.length && tags[index].start < end
}

/** The pairs of quotes that mermaid.js reads as `'` in the tags, in order. */
function findAttributeQuotePairs(
  text: string,
  tags: ReturnType<typeof findTags>,
): Range[] {
  const pairs: Range[] = []
  for (const tag of tags) {
    readAttributeQuotes(text, tag, (opening, closing) => {
      pairs.push([opening, closing])
    })
  }
  return pairs
}

/**
 * Where the offset stands among the HTML tags: outside, inside one, or inside
 * one with a `="` that waits for its closing quote there, given as `="`.
 */
function tagAround(
  tags: ReturnType<typeof findTags>,
  pairs: readonly Range[],
  offset: number,
): "outside" | "" | '="' {
  const index = findFirstIndex(tags, ({ end }) => end > offset)
  if (index === tags.length || tags[index].start >= offset) return "outside"
  const pair = findFirstIndex(pairs, ([, closing]) => closing >= offset)
  return pair < pairs.length && pairs[pair][0] < offset ? '="' : ""
}

/**
 * The statements of the diagram by the lines that they share. A group ends
 * before the line break ahead of the line that its next statement starts on, so
 * that the text of each reads after the keyword of the header.
 */
function findRailroadLineGroups(
  source: Source,
  statements: readonly RailroadBodyItem[],
  headerEnd: number,
): RailroadLineGroup[] {
  const groups: RailroadLineGroup[] = []
  let first = 0
  let start = headerEnd
  for (let index = 1; index < statements.length; index++) {
    const lineBreak = lineStartOf(source, statements[index].range[0]) - 1
    if (lineBreak < statements[index - 1].range[1]) continue
    groups.push({
      statements: statements.slice(first, index),
      range: [start, lineBreak],
    })
    first = index
    start = lineBreak
  }
  groups.push({
    statements: statements.slice(first),
    range: [start, source.text.length],
  })
  return groups
}

/** The tree of the text, or undefined where the text is no diagram. */
function parseWhereReadable(text: string): Root | undefined {
  try {
    return parse(text)
  } catch (error) {
    if (error instanceof Error && error.name === "ParseError") return undefined
    throw error
  }
}

/**
 * Whether `text` has the values of `values`, and the line rule ignores the `;`
 * of it that `flags` say.
 */
function holdsSameReading(
  flags: readonly boolean[],
  values: readonly string[],
  text: string,
): boolean {
  const root = parseWhereReadable(text)
  if (root === undefined) return false
  const read = ignoredSemicolonFlags(text, root)
  const readValues = valuesOf(root)
  return (
    read.length === flags.length &&
    read.every((flag, index) => flag === flags[index]) &&
    readValues.length === values.length &&
    readValues.every((value, index) => value === values[index])
  )
}

/**
 * The names, strings, and numbers of the rules in turn, which no mark that is
 * left out changes.
 */
function valuesOf({ body }: Root): string[] {
  if (body.type !== "RailroadDiagram") return []
  return collectValueNodes(body, railroadValueNodeTypes).flatMap((node) => {
    switch (node.type) {
      case "Identifier":
        return [`${node.type} ${node.name}`]
      case "StringLiteral":
      case "NumericLiteral":
      case "RailroadLiteral":
      case "RailroadSpecialSequence":
      case "RailroadNumericValue":
        return [`${node.type} ${node.value}`]
      default:
        return []
    }
  })
}

/** For each `;` of the text in turn, whether the line rule ignores it. */
function ignoredSemicolonFlags(text: string, { tokens }: Root): boolean[] {
  const ignored = new Set(
    tokens
      .filter(({ type }) => type === "IgnoredSemicolon")
      .map(({ range }) => range[0]),
  )
  const flags: boolean[] = []
  for (let at = text.indexOf(";"); at >= 0; at = text.indexOf(";", at + 1))
    flags.push(ignored.has(at))
  return flags
}

/** The edits that start in each statement that has one, in source order. */
function editsByStatement(
  statements: readonly RailroadBodyItem[],
  edits: ReadonlyMap<number, RailroadEdit>,
): Map<RailroadBodyItem, [number, RailroadEdit][]> {
  const sorted = [...edits].sort(([a], [b]) => a - b)
  const found = new Map<RailroadBodyItem, [number, RailroadEdit][]>()
  let index = 0
  for (const statement of statements) {
    const inside: [number, RailroadEdit][] = []
    while (index < sorted.length && sorted[index][0] < statement.range[1])
      inside.push(sorted[index++])
    if (inside.length > 0) found.set(statement, inside)
  }
  return found
}

/**
 * Lay out calls before deciding which lines a semicolon or hidden form keeps
 * together (docs/railroad.md, Semicolons). The shared block printer then reads
 * their argument lines rather than the line that held the complete call. A rule
 * whose argument lines would read otherwise stays as written.
 */
export function breakRailroadCallLines(
  source: Source,
  options?: ParserOptions<MermaidAst>,
): string | undefined {
  const { body } = source.root
  if (source.root.diagramType !== "railroad" || body.type !== "RailroadDiagram")
    return undefined
  const written = withWrittenSpellings(source)
  const unit = options === undefined ? "  " : indentationOf(options, 1)
  const broken: { start: number; end: number; text: string }[] = []
  /**
   * Where the closing of the last call broken so far starts a line. The rules
   * after it on its written line are read from there.
   */
  let lineFrom = 0
  for (const statement of body.body) {
    if (
      statement.type !== "RailroadRule" ||
      !railroadRuleLines(written, statement, lineFrom).wrapsCalls
    )
      continue
    const hidden = collectValueNodes(statement, railroadValueNodeTypes)
      .filter(
        (value): value is RailroadIgnoredText =>
          value.type === "RailroadIgnoredText",
      )
      .sort((a, b) => a.range[0] - b.range[0])
    const call = layoutCall(written, statement.definition, hidden)
    if (!call.breaksArguments) continue
    const printed = printer.printDocToString(
      indent(
        printAtoms(
          written,
          layoutRailroadStatement(written, statement, false, lineFrom),
          { statement: unit, continuation: unit + unit },
        ).doc,
      ),
      {
        printWidth: options?.printWidth ?? 80,
        tabWidth: options?.tabWidth ?? 2,
        useTabs: options?.useTabs ?? false,
      },
    ).formatted
    const [start, end] = statement.range
    if (printed !== source.text.slice(start, end))
      broken.push({ start, end, text: printed })
    if (
      printed
        .slice(printed.lastIndexOf("\n") + 1)
        .trimStart()
        .startsWith(")")
    )
      lineFrom = statement.definition.range[1] - 1
  }
  if (broken.length === 0) return undefined

  /** The text with every broken rule but those of `kept` in its lines. */
  function textKeeping(kept: ReadonlySet<(typeof broken)[number]>): string {
    let from = 0
    let text = ""
    for (const rule of broken) {
      if (kept.has(rule)) continue
      text += source.text.slice(from, rule.start) + rule.text
      from = rule.end
    }
    return text + source.text.slice(from)
  }

  /** Whether that text reads as written. */
  function reads(kept: ReadonlySet<(typeof broken)[number]>): boolean {
    return printedBodyReadsAsWritten(
      source,
      textKeeping(kept).slice(body.range[0]),
    )
  }

  const needed = neededKeeps(broken, reads)
  return needed.size === broken.length ? undefined : textKeeping(needed)
}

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
  asWritten: boolean,
  lineFrom = 0,
): AtomLayout {
  const [start, end] = statement.range
  const values = collectValueNodes(statement, railroadValueNodeTypes)
  const hidden = values
    .filter(
      (value): value is RailroadIgnoredText =>
        value.type === "RailroadIgnoredText",
    )
    .sort((a, b) => a.range[0] - b.range[0])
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
        { keepsOpeningGap: asWritten },
      )
      break
    case "RailroadRule": {
      if (asWritten) {
        layout = keptAsWritten(start, end)
        break
      }
      const lines = railroadRuleLines(source, statement, lineFrom)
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
 * `lineFrom` is as for `touchesStyleRuleStretch`.
 */
export function railroadRuleLines(
  source: Source,
  statement: RailroadRule,
  lineFrom = 0,
): RuleLines {
  const [start, end] = statement.range
  // Ordinary IR values can contain semicolons without freezing their calls.
  // The line rule reads whole lines, with what is printed on the same line.
  const printedRange = printedLineRange(source, start, end)
  printedRange[0] = Math.max(printedRange[0], lineFrom)
  const separatedComments = findTriviaBetween(source, ...printedRange)
    .map((item) => item.range[0])
    .filter((offset) => isSeparatedComment(source, offset))
  const spaced = new Set(separatedComments)
  // Count the same separator spaces that layout prints, rather than the
  // touching source tokens (docs/railroad.md, Component newlines).
  // A protected stretch keeps its authored gaps instead.
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, railroadValueNodeTypes),
    [{ start: end - 1, end }],
  )
  for (const [offset, rule] of separatorGapRules(source, statement, atoms)) {
    if (rule === "space" && !isInsideStyleRuleStretch(source, offset, offset))
      spaced.add(offset)
  }
  const joiningChanges = joiningChangesIgnoredSemicolon(
    source,
    ...printedRange,
    spaced,
  )
  // The calls on arguments lines take no account of the gaps and the line
  // breaks that decide which `;` the line rule ignores.
  const wrapsCalls =
    !joiningChanges &&
    !touchesStyleRuleStretch(source, start, end, lineFrom) &&
    source.root.diagramType === "railroad" &&
    !findTokensBetween(source, start, end).some((token) =>
      source.ignoredSemicolons.has(token.range[0]),
    )
  const text = source.text.slice(start, end)
  const grammatical = grammaticalSemicolonsOf(source)
  // A required terminator alone does not prevent joining.
  const keepAsWritten =
    !wrapsCalls &&
    text.includes("\n") &&
    (text
      .split("")
      .some(
        (character, index) =>
          character === ";" && !grammatical.has(start + index),
      ) ||
      findSemicolonLines(source).has(lineStartOf(source, end - 1)))
  return { wrapsCalls, joiningChanges, keptAsWritten: keepAsWritten }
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
  const atoms = collectAtoms(source, start, end, values, [
    ...(wrapsCalls
      ? [
          {
            start: statement.definition.range[0],
            end: statement.definition.range[1],
            doc: layoutCall(source, statement.definition, hidden).doc,
          },
        ]
      : []),
    { start: end - 1, end },
  ])
  // Decide added space before an opening comment from the gap printed after
  // it, as the call layout does. Authored space before it still stays
  // (docs/railroad.md, Comments).
  if (!wrapsCalls && source.root.diagramType === "railroad") {
    for (let index = 1; index < atoms.length; index++) {
      const previous = atoms[index - 1]
      const atom = atoms[index]
      if (findTokenStartingAt(source, previous.start)?.value !== "(") continue
      const gap = readGap(source, previous.end, atom.start, true, {
        opaqueNodes: hidden,
      })
      const run = gap.leading
      if (
        gap.breaksLine ||
        gap.trailing !== null ||
        run === null ||
        !findTriviaBetween(source, previous.end, atom.start).some(
          (item) => item.type === "Comment",
        )
      )
        continue
      const spaceAfter = run.spaceAfter || run.endsWithWhitespace
      const spaceBefore =
        source.text.slice(previous.end, run.range[0]) !== "" ||
        (!spaceAfter && run.spaceBefore)
      atoms.splice(index, 0, {
        start: previous.end,
        end: atom.start,
        // Comment text is no value whose whitespace runs can collapse.
        doc: group([spaceBefore ? " " : "", withLeading(run, "")]),
      })
      index++
    }
  }
  const rules = separatorGapRules(source, statement, atoms)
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
    } else if (
      (token?.type === "Punctuator" &&
        (token.value === "=" ||
          token.value === "::=" ||
          token.value === "<-")) ||
      (before?.type === "Punctuator" && before.value === "<-")
    ) {
      rules.set(atom.start, "space")
    }
    if (
      token?.type === "Punctuator" &&
      (token.value === ")" || token.value === "]" || token.value === "}")
    )
      outdented.add(atom.start)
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
  // Lines are not joined where joining would change which `;` the line rule
  // ignores (docs/railroad.md, Semicolons).
  return {
    atoms,
    rules,
    outdented,
    joinedBefore: joiningChanges ? new Set() : joinedBefore,
    lineBreaks: "kept",
  }
}

/** The separator gaps used both by layout and by its line-joining decision. */
function separatorGapRules(
  source: Source,
  statement: RailroadRule,
  atoms: readonly Atom[],
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  const binary = new Set(["|", "/", "-"])
  for (const [index, atom] of atoms.entries()) {
    const previous = atoms[index - 1]
    if (previous === undefined) continue
    const token = findTokenStartingAt(source, atom.start)
    const before = findTokenStartingAt(source, previous.start)
    rules.set(
      atom.start,
      (token?.type === "Punctuator" && binary.has(token.value)) ||
        (before?.type === "Punctuator" &&
          (binary.has(before.value) || before.value === ","))
        ? "space"
        : "none",
    )
  }
  walk(statement, (node) => {
    if (node.type !== "RailroadSequenceExpression") return
    for (const member of node.elements.slice(1))
      rules.set(member.range[0], "space")
  })
  return rules
}

interface CallLayout {
  readonly doc: Doc
  readonly breaksArguments: boolean
}

/** IR calls expose argument structure; simple quoted leaves stay together. */
function layoutCall(
  source: Source,
  expression: RailroadExpression,
  hidden: readonly RailroadIgnoredText[],
): CallLayout {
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
      layoutCall(source, argument, hidden).doc,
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
  return {
    doc: group(
      [
        printAsWritten(source, ...keyword.range),
        constructorGap.breaksLine && hasCallTrivia(constructorGap)
          ? indent(call)
          : call,
      ],
      { shouldBreak: breaksArguments },
    ),
    breaksArguments,
  }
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
    // Where the call breaks, the line ends before the closing.
    if (placement === "closing")
      return [" ", ifBreak([run.docBeforeLineBreak, ordinary], run.doc)]
    return [" ", run.doc, placement === "constructor" ? space : ""]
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
