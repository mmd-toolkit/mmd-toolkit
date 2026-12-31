import type {
  Node,
  Range,
  RequirementClassStatement,
  RequirementElementField,
  RequirementElementStatement,
  RequirementIdentifier,
  RequirementLiteral,
  RequirementName,
  RequirementRelationshipStatement,
  RequirementRequirementStatement,
  RequirementRiskField,
  RequirementStatement,
  RequirementValueField,
  RequirementVerifyMethodField,
  Token,
} from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { AtomLayout, GapRule } from "./atoms.ts"
import { printAsWritten } from "./lines.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  isFirstOnItsLine,
  spansKeptBreaks,
} from "./kept-lines.ts"
import {
  isContinuedStatement,
  startsInStyleContext,
  isDirectionBroughtToTheColon,
} from "./requirement-kept-lines.ts"
import { sharesLinesWithSemicolonOrPercents } from "./accessibility-lines.ts"
import {
  alignBlockOpeningLine,
  collectAtoms,
  collectValueNodes,
  expectToken,
  expectValue,
  dropSeparatorsBesideDirectives,
  indentDescriptionLines,
  keepFirstGapLineTails,
  keptAsWritten,
  layoutCompactEmptyDescriptionBlockWithFallback,
  layoutDescriptionBlock,
  layoutEmptyDescriptionBlock,
  toAsciiLowerCase,
} from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findStructuralToken,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  isStructural,
  textRead,
} from "./source.ts"
import {
  accessibilityRules,
  addClassListRules,
  classStatementRules,
  directionRules,
  findStyleAtomEnd,
  printStyleUnitSpacing,
  styleStatementRules,
  styleUnitsCanCompact,
} from "./statement-rules.ts"

/**
 * The node types of a requirement diagram whose text is a value, printed as
 * written: the names, the values of the fields, the styles, the accessibility
 * texts, and the text that mermaid.js does not read. They have no child
 * fields; `tests/value-nodes.test.ts` checks that every other such node type
 * is left out on purpose.
 */
export const requirementValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "RequirementIdentifier",
  "RequirementLiteral",
  "RequirementIgnoredText",
])

/** A statement with a body between braces: a requirement or an element. */
export type RequirementBlockStatement =
  RequirementRequirementStatement | RequirementElementStatement

/** A statement that holds no body. */
export type RequirementSimpleStatement = Exclude<
  RequirementStatement,
  RequirementBlockStatement
>

/** A field of a requirement or an element. */
export type RequirementField =
  | RequirementValueField
  | RequirementRiskField
  | RequirementVerifyMethodField
  | RequirementElementField

/** An item of a body: a field, or an empty description block. */
export type RequirementBodyItem = RequirementBlockStatement["body"][number]

/** A statement, with the kind of statement it is. */
export type ClassifiedRequirementStatement =
  | { readonly kind: "block"; readonly statement: RequirementBlockStatement }
  | { readonly kind: "simple"; readonly statement: RequirementSimpleStatement }

/**
 * Which kind of statement a node is: a requirement or an element, whose body
 * stands between braces, or a statement that holds none; null for a node
 * that is no statement of a requirement diagram. The kinds are decided here
 * only. Every statement type is listed, and the check after the cases fails
 * when a statement type of the tree is not listed.
 */
export function classifyRequirementStatement(
  node: RequirementStatement,
): ClassifiedRequirementStatement
export function classifyRequirementStatement(
  node: MermaidAst,
): ClassifiedRequirementStatement | null
export function classifyRequirementStatement(
  node: MermaidAst,
): ClassifiedRequirementStatement | null {
  switch (node.type) {
    case "RequirementRequirementStatement":
    case "RequirementElementStatement":
      return { kind: "block", statement: node }
    case "RequirementRelationshipStatement":
    case "RequirementDirectionStatement":
    case "RequirementStyleStatement":
    case "RequirementClassDefStatement":
    case "RequirementClassStatement":
    case "RequirementClassShorthandStatement":
    case "RequirementAccTitleStatement":
    case "RequirementAccDescrStatement":
    case "RequirementAccDescrBlockStatement":
      return { kind: "simple", statement: node }
    default:
      node satisfies Exclude<MermaidAst, RequirementStatement>
      return null
  }
}

/** The `{` and the `}` of the body of a requirement or an element. */
export function findBlockBraces(
  source: Source,
  statement: RequirementBlockStatement,
): { readonly opening: Token; readonly closing: Token } {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `}` of a body",
  )
  expectValue(closing, "}")
  const opening = expectToken(
    findTokensBetween(source, statement.range[0], closing.range[0]).find(
      (token) => isStructural(source, token) && token.value === "{",
    ),
    "the `{` of a body",
  )
  return { opening, closing }
}

/**
 * In the statement context, the lexer reads an unquoted `title` as a title
 * if one whitespace character and a character other than `#`, `;`, or a line
 * feed follow it (diagrams/requirement.md, The statement context, rule 1).
 * The grammar accepts no title there.
 */
function isUnquotedTitle(name: RequirementName | RequirementLiteral): boolean {
  if (name.type === "StringLiteral") return false
  const text = name.type === "RequirementIdentifier" ? name.name : name.value
  return toAsciiLowerCase(text) === "title"
}

/**
 * The layout of the line that opens a body, from the start of the statement
 * to the end of its `{`: the keyword, the name, and the classes. One space
 * stands before the name and before the `{` except after an unquoted
 * `title` (see `isUnquotedTitle`), and the classes touch their
 * `:::` and the `,` between them (docs/requirement.md, Bodies and Class
 * lists). A statement written over lines, where the lexer reads the line
 * break as whitespace, stands on one line; one with a comment or a directive
 * in it keeps its line breaks and aligns structural continuations.
 */
export function layoutBlockOpening(
  source: Source,
  statement: RequirementBlockStatement,
  opening: Token,
): AtomLayout {
  const start = statement.range[0]
  const end = opening.range[1]
  const keptBreaks = findKeptBreaks(source, start, end)
  if (holdsJoiningRegion(source, start, end)) {
    return keptAsWritten(start, end)
  }
  const beforeBrace = statement.cssClasses.at(-1) ?? statement.name
  const rules = new Map<number, GapRule>([
    [statement.name.range[0], "space"],
    [opening.range[0], isUnquotedTitle(beforeBrace) ? "none" : "space"],
  ])
  addClassListRules(
    source,
    statement.cssClasses,
    statement.name.range[1],
    rules,
  )
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, requirementValueNodeTypes).filter(
      (value) => value.range[1] <= opening.range[0],
    ),
    [],
  )
  return alignBlockOpeningLine(
    source,
    {
      atoms: keepFirstGapLineTails(
        source,
        atoms,
        (from, to) => gapKeepsLineBreak(source, keptBreaks, from, to),
        " ",
      ),
      rules,
      // A U+2028 or U+2029 before the `{` is no part of the name or the
      // class before it, and mermaid.js reads it as a space there
      // (docs/requirement.md, Bodies and Class lists).
      spacedSeparatorGaps: new Set([opening.range[0]]),
      outdented: new Set(),
      lineBreaks: "joined",
    },
    opening.range[0],
  )
}

/**
 * The layout of an item of a body. A field is printed on one line: its
 * keyword, the `:` touching it, and its value after one space; a field
 * written over lines, where the lexer reads the line break as whitespace,
 * stands on one line too. Comments and directives retain line breaks while
 * structural continuations align. An empty description block, which mermaid.js
 * does not read, is
 * compacted with the shared empty-block layout (docs/requirement.md, Fields
 * and Empty description blocks).
 */
export function layoutBodyItem(
  source: Source,
  item: RequirementBodyItem,
): AtomLayout {
  const [start, end] = item.range
  if (item.type === "RequirementIgnoredText") {
    return layoutCompactEmptyDescriptionBlockWithFallback(
      source,
      start,
      end,
      () => {
        const block = { range: item.range, value: null, closed: true }
        return dropSeparatorsBesideDirectives(
          source,
          block,
          indentDescriptionLines(
            source,
            block,
            layoutEmptyDescriptionBlock(source, start, end, true),
          ),
        )
      },
    )
  }
  const keptBreaks = findKeptBreaks(source, start, end)
  if (holdsJoiningRegion(source, start, end)) {
    return keptAsWritten(start, end)
  }
  const keyword = expectToken(findStructuralToken(source, start), "a field")
  const colon = expectToken(
    findStructuralToken(source, keyword.range[1]),
    "the `:` of a field",
  )
  expectValue(colon, ":")
  const value = expectToken(
    findStructuralToken(source, colon.range[1]),
    "the value of a field",
  )
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(item, requirementValueNodeTypes),
    [],
  )
  return {
    atoms: keepFirstGapLineTails(
      source,
      atoms,
      (from, to) => gapKeepsLineBreak(source, keptBreaks, from, to),
      " ",
    ),
    rules: new Map<number, GapRule>([
      [colon.range[0], "none"],
      [value.range[0], "space"],
    ]),
    outdented: new Set(),
    lineBreaks: "joined",
  }
}

/**
 * The layout of a statement that holds no body, from its start to `end` (the
 * end of its range).
 *
 * - A statement written over several lines stands on one line where the
 *   lexer reads the line break as whitespace (diagrams/requirement.md, The
 *   statement context); comments and directives keep line breaks while
 *   structural continuations align. Semicolon boundaries and joining regions
 *   keep their source. The lines of an
 *   `accDescr` block are lines of its text, and are kept (docs/requirement.md,
 *   Accessibility statements). A `class` statement is laid out as
 *   `joinsClassStatement` says.
 * - A relationship has one space between its units except after an unquoted
 *   `title` (see `isUnquotedTitle`). Comments and directives
 *   prevent joining its lines, while the existing atoms still align structural
 *   gaps. Joining regions and textual semicolon boundaries keep their source
 *   (docs/requirement.md, Relationship spacing).
 * - The other statements follow the rules shared with an ER diagram (see
 *   `statement-rules.ts`).
 */
export function layoutRequirementStatement(
  source: Source,
  statement: RequirementSimpleStatement,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  if (statement.type === "RequirementAccDescrBlockStatement") {
    return layoutDescriptionBlock(
      source,
      statement,
      end,
      requirementValueNodeTypes,
    )
  }
  const ending = findStyleLeavingGaps(source, statement)
  const keptBreaks = findStatementKeptBreaks(source, statement)
  const keepsLineBreaks = spansKeptBreaks(
    source,
    keptBreaks,
    start,
    end,
    ending,
  )
  if (keepsLineBreaks && holdsJoiningRegion(source, start, end)) {
    return keptAsWritten(start, end)
  }
  // The text of a statement that is brought to its `:` makes a direction line
  // when it is read after an indentation (see `isDirectionBroughtToTheColon`).
  // A statement that follows another on its line stays as written where it
  // cannot take a line of its own at the first column.
  if (
    isDirectionBroughtToTheColon(source, statement) &&
    !isFirstOnItsLine(source, start) &&
    sharesLinesWithSemicolonOrPercents(source, statement)
  ) {
    return keptAsWritten(start, end)
  }
  // A statement with a kept line break keeps its styles as written: printing
  // them changes whether joining its lines is safe, so a second pass would
  // join them.
  const styles =
    (statement.type === "RequirementStyleStatement" ||
      statement.type === "RequirementClassDefStatement") &&
    !keepsLineBreaks &&
    // A `;` that the printer keeps matters only on a line with a `#`, and on
    // any line of a statement that holds a directive or a comment.
    styleUnitsCanCompact(
      source,
      start,
      end,
      statement.styles,
      findTriviaBetween(source, start, end).length === 0,
    )
      ? statement.styles
      : []
  const atoms = collectAtoms(
    source,
    start,
    end,
    collectValueNodes(statement, requirementValueNodeTypes),
    styles.map((style) => {
      const unitEnd = findStyleAtomEnd(source, style)
      return {
        start: style.range[0],
        end: unitEnd,
        doc: [
          printStyleUnitSpacing(source, style),
          unitEnd === style.range[1]
            ? ""
            : printAsWritten(source, style.range[1], unitEnd),
        ],
      }
    }),
  )
  const continued = isContinuedStatement(source, statement)
  const keepsEveryBreak = keepsEveryRequirementBreak(source, statement)
  // The breaks after the one that leaves the style context are read in the
  // statement context, where a line feed that no whitespace precedes ends the
  // statement: one of them that stays keeps a space before it.
  const readBreaks = keepsEveryBreak
    ? findLineFeedGaps(source, statement).slice(1)
    : []
  return {
    atoms: keepFirstGapLineTails(
      source,
      atoms,
      (from, to) =>
        readBreaks.some(
          (gap) => gap[0] === from && !holdsSpaceBeforeDirective(source, gap),
        ) || gapKeepsLineBreak(source, keptBreaks, from, to, ending),
      " ",
    ),
    rules: statementRules(source, statement, styles.length > 0),
    outdented: new Set(continued ? atoms.map((atom) => atom.start) : []),
    triviaAtStatementIndentation: continued,
    lineBreaks: keepsEveryBreak ? "kept" : "joined",
    statementEndingGapsBefore: ending,
  }
}

/**
 * The starts of the tokens of a `class` statement, or of a statement that starts
 * in the style context, that follow its line breaks up to the one with which the
 * printed statement leaves that context, the first that stays; undefined for
 * another node. An empty line right after that line break would end the
 * statement, so the printer prints none before these tokens (see
 * `AtomLayout.statementEndingGapsBefore`). The line breaks before it are joined,
 * and the later ones are read in the statement context, where the whitespace
 * before them takes the empty lines (docs/requirement.md, Styles and classes,
 * and Blank lines).
 */
function findStyleLeavingGaps(
  source: Source,
  node: Node,
): ReadonlySet<number> | undefined {
  if (
    node.type !== "RequirementClassStatement" &&
    !startsInStyleContext(source, node)
  ) {
    return undefined
  }
  const gaps = findLineFeedGaps(source, node)
  const ends = gaps.map(([, to]) => to)
  // A continued statement keeps every line break.
  const joins =
    node.type === "RequirementClassStatement"
      ? joinsClassStatement(source, node, gaps[0])
      : !isContinuedStatement(source, node)
  if (!joins) return new Set(ends.slice(0, 1))
  const all = new Set(ends)
  const kept = findKeptBreaks(source, ...node.range, false, all)
  const leaving = gaps.findIndex(([from, to]) =>
    gapKeepsLineBreak(source, kept, from, to, all),
  )
  return leaving === -1 ? all : new Set(ends.slice(0, leaving + 1))
}

/**
 * The line breaks of a node that stay (see `findKeptBreaks`), judged without the
 * empty lines that the printer drops from it (see `findStyleLeavingGaps`). The
 * layout of a statement and the rules of its quotes both ask this.
 */
export function findStatementKeptBreaks(
  source: Source,
  node: Node,
): ReadonlySet<number> {
  return findKeptBreaks(
    source,
    ...node.range,
    false,
    findStyleLeavingGaps(source, node),
  )
}

/**
 * Whether the printed statement keeps every line break that it is written
 * with: a `class` statement that cannot be joined, and a continued statement
 * (see `isContinuedStatement`).
 */
export function keepsEveryRequirementBreak(
  source: Source,
  node: Node,
): boolean {
  return (
    isContinuedStatement(source, node) ||
    (node.type === "RequirementClassStatement" &&
      !joinsClassStatement(source, node))
  )
}

/**
 * Whether whitespace stands before a directive on the first line of the gap:
 * it stands before the line break once the directive is removed, so no space
 * is needed after the directive.
 */
function holdsSpaceBeforeDirective(source: Source, [from, to]: Range): boolean {
  return findTriviaBetween(source, from, to).some((trivia) => {
    if (trivia.type !== "Directive") return false
    const read = textRead(source, from, trivia.range[1])
    return read !== "" && !read.includes("\n")
  })
}

/**
 * Only a line feed between units leaves the style context. Read the gaps
 * outside strings, without directives or comment regions
 * (diagrams/requirement.md, The style context, rules 8 and 9).
 */
export function findLineFeedGaps(source: Source, statement: Node): Range[] {
  const gaps: Range[] = []
  let from = statement.range[0]
  for (const token of findTokensBetween(source, ...statement.range)) {
    if (!isStructural(source, token)) continue
    const to = token.range[0]
    if (textRead(source, from, to).includes("\n")) gaps.push([from, to])
    from = token.range[1]
  }
  return gaps
}

/**
 * Whether a `class` statement can be joined. The lexer reads the
 * names of the statement after its first line break in the statement
 * context, where an unquoted name may hold whitespace and other characters,
 * and the names before it in the style context, where it is a `style-word`,
 * one or more ASCII word characters (diagrams/requirement.md, The style
 * context, rule 1). On one line, all of them would be read in the style
 * context, so the statement stands on one line only when the names after the
 * first line break are strings or read as `style-word` units; otherwise it
 * keeps its line break (docs/requirement.md, Styles and classes).
 */
function joinsClassStatement(
  source: Source,
  statement: RequirementClassStatement,
  gap: Range | undefined = findLineFeedGaps(source, statement).at(0),
): boolean {
  if (gap === undefined) return true
  return [...statement.names, ...statement.cssClasses]
    .filter((name) => name.range[0] >= gap[1])
    .every(
      (name) =>
        name.type !== "RequirementIdentifier" || isStyleWord(source, name),
    )
}

/**
 * Whether a break that leaves the style context, or a later one, stays in the
 * printed statement before `before`, so that what follows it is read in the
 * statement context; `asWritten` says that every break of the statement stays.
 */
export function classContinuesOnNextLine(
  source: Source,
  statement: RequirementClassStatement,
  asWritten: boolean,
  before: number = statement.range[1],
): boolean {
  const gaps = findLineFeedGaps(source, statement).filter(
    ([, to]) => to <= before,
  )
  if (gaps.length === 0) return false
  if (asWritten || !joinsClassStatement(source, statement, gaps[0])) return true
  const ending = findStyleLeavingGaps(source, statement)
  const kept = findStatementKeptBreaks(source, statement)
  return gaps.some(([from, to]) =>
    gapKeepsLineBreak(source, kept, from, to, ending),
  )
}

/**
 * Whether an unquoted name reads as a `style-word` unit: ASCII word
 * characters only, and no `;` that the line rule ignores and no directive
 * inside it, which the parser rejects inside a unit of the style context
 * (diagrams/requirement.md, Known divergences).
 */
function isStyleWord(source: Source, name: RequirementIdentifier): boolean {
  return (
    name.name !== "" &&
    findTriviaBetween(source, name.range[0], name.range[1]).length === 0 &&
    ![...source.ignoredSemicolons].some(
      (offset) => name.range[0] <= offset && offset < name.range[1],
    ) &&
    [...name.name].every(
      (character) =>
        (character >= "a" && character <= "z") ||
        (character >= "A" && character <= "Z") ||
        (character >= "0" && character <= "9") ||
        character === "_",
    )
  )
}

/** The gap rules of a statement that holds no body. */
function statementRules(
  source: Source,
  statement: Exclude<
    RequirementSimpleStatement,
    { type: "RequirementAccDescrBlockStatement" }
  >,
  compactStyles = false,
): Map<number, GapRule> {
  switch (statement.type) {
    case "RequirementRelationshipStatement":
      return relationshipRules(source, statement)
    case "RequirementDirectionStatement":
      return directionRules(source, statement)
    case "RequirementStyleStatement":
      return styleStatementRules(
        source,
        statement.names,
        statement.styles,
        compactStyles,
      )
    case "RequirementClassDefStatement":
      return styleStatementRules(
        source,
        statement.cssClasses,
        statement.styles,
        compactStyles,
      )
    case "RequirementClassStatement":
      return classStatementRules(source, statement.names, statement.cssClasses)
    case "RequirementClassShorthandStatement": {
      const rules = new Map<number, GapRule>()
      addClassListRules(
        source,
        statement.cssClasses,
        statement.name.range[1],
        rules,
      )
      return rules
    }
    case "RequirementAccTitleStatement":
    case "RequirementAccDescrStatement":
      return accessibilityRules(source, statement)
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown statement ${JSON.stringify(statement satisfies never)}`,
      )
  }
}

/**
 * One space between the units of a relationship, except between an unquoted
 * `title` and the first mark (docs/requirement.md, Relationship spacing).
 */
function relationshipRules(
  source: Source,
  statement: RequirementRelationshipStatement,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>([[statement.right.range[0], "space"]])
  let gap: GapRule = isUnquotedTitle(statement.left) ? "none" : "space"
  for (const token of findTokensBetween(
    source,
    statement.left.range[1],
    statement.right.range[0],
  )) {
    if (!isStructural(source, token)) continue
    rules.set(token.range[0], gap)
    gap = "space"
  }
  return rules
}
