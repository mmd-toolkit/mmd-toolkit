import type {
  ClassAnnotation,
  ClassCallbackStatement,
  ClassDeclaration,
  ClassAttribute,
  ClassMethod,
  ClassName,
  ClassNamespaceStatement,
  ClassRelationStatement,
  ClassMemberStatement,
  ClassStatement,
  Node,
  StringLiteral,
  Token,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import { holdsDirection } from "./accessibility-lines.ts"
import { findWrittenWhitespaceEnd } from "./gap.ts"
import { findClassSemicolonLines } from "./class-kept-lines.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  holdsJoiningRegion,
  lineStartOf,
  printsSeparatorGapAsSpaces,
  spansKeptBreaks,
  keepsBreakBetweenBraces,
} from "./kept-lines.ts"
import { findOpenString } from "./lines.ts"
import {
  collectAtoms,
  collectValueNodes,
  descriptionBraceRules,
  expectToken,
  expectValue,
  findAccDescrBlockClosing,
  findAccDescrBlockStretches,
  formatDescriptionBlock,
  keepFirstGapLineTails,
  layoutCompactEmptyDescriptionBlockWithFallback,
  walk,
} from "./layout.ts"
import type { Source } from "./source.ts"
import { appendItems, findNodes } from "./collections.ts"
import type { Respelling } from "./spelling.ts"
import { isAsciiLetter } from "./text-runs.ts"
import {
  addCssClassRules,
  endOfJoinedStyle,
  findCallParentheses,
  findCallTriviaStretches,
  readCallArguments,
  normalizeCallArguments,
  normalizeStyleList,
  styleStatementRules,
  ignoredSemicolonDirectionRules,
  accessibilityRules,
} from "./statement-rules.ts"
import {
  findStructuralToken,
  findStructuralTokenEndingBefore,
  findTokenEndingBefore,
  findTokensBetween,
  findTriviaBetween,
  isStructural,
  isWordCharacter,
  isSpaceOrTab,
  isWhitespace,
  skipBlanksAndRemoved,
  skipRemoved,
  textRead,
} from "./source.ts"
import { settingsDisableHtmlLabels } from "./settings.ts"

/**
 * The node types of a class diagram whose text is a value, printed as
 * written: the shared leaf nodes other than `Identifier`, of which no class
 * statement holds a `NumericLiteral` yet, and the leaf nodes of the diagram
 * type other than `ClassIdentifier`. An `Identifier` and a `ClassIdentifier`
 * are printed as their tokens instead, since a class name of several name
 * parts is one `ClassIdentifier` over the whitespace between them
 * (docs/class.md, Whitespace between tokens). They have no child fields;
 * `tests/value-nodes.test.ts` checks that every other such node type is left
 * out on purpose.
 */
export const classValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "StringLiteral",
  "NumericLiteral",
  "ClassLiteral",
  "ClassIgnoredText",
])

/** A statement that holds no other statement and no member body. */
export type ClassSimpleStatement = Exclude<
  ClassStatement,
  ClassNamespaceStatement | ClassDeclaration
>

/** A statement, with the kind of statement it is. */
export type ClassifiedClassStatement =
  | { readonly kind: "namespace"; readonly statement: ClassNamespaceStatement }
  | { readonly kind: "declaration"; readonly statement: ClassDeclaration }
  | { readonly kind: "simple"; readonly statement: ClassSimpleStatement }

/**
 * Which kind of statement a node is: a namespace, whose body holds
 * statements; a class statement, which may have a body of member lines; or
 * a statement that holds neither; null for a node that is no statement of a
 * class diagram. The kinds are decided here only. Every statement type is
 * listed, the node of each case is checked against the type of its kind,
 * and the check after the cases fails when a statement type of the tree is
 * not listed.
 */
export function classifyClassStatement(
  node: ClassStatement,
): ClassifiedClassStatement
export function classifyClassStatement(
  node: MermaidAst,
): ClassifiedClassStatement | null
export function classifyClassStatement(
  node: MermaidAst,
): ClassifiedClassStatement | null {
  switch (node.type) {
    case "ClassNamespaceStatement":
      return { kind: "namespace", statement: node }
    case "ClassDeclaration":
      return { kind: "declaration", statement: node }
    case "ClassMemberStatement":
    case "ClassNameStatement":
    case "ClassAnnotationStatement":
    case "ClassRelationStatement":
    case "ClassNoteStatement":
    case "ClassCallbackStatement":
    case "ClassLinkStatement":
    case "ClassStyleStatement":
    case "ClassCssClassStatement":
    case "ClassClassDefStatement":
    case "ClassDirectionStatement":
    case "ClassAccTitleStatement":
    case "ClassAccDescrStatement":
    case "ClassAccDescrBlockStatement":
      return { kind: "simple", statement: node }
    default:
      node satisfies Exclude<MermaidAst, ClassStatement>
      return null
  }
}

/**
 * Whether a class statement is printed with its member body as a block: the
 * body holds a member line, or a comment or a directive between braces on
 * different lines. An empty body, with nothing but whitespace between its
 * braces, is printed as `{ }` on the line of the class (see
 * `isEmptyMemberBody`), and a body without members on one line keeps its
 * comments and directives on that line (docs/class.md, Member bodies).
 */
export function hasMemberBlock(
  source: Source,
  statement: ClassDeclaration,
): boolean {
  if (statement.members === null) return false
  if (statement.members.length > 0) return true
  if (isEmptyMemberBody(source, statement)) return false
  const { opening, closing } = findMemberBraces(source, statement)
  return keepsBreakBetweenBraces(source, opening, closing)
}

/**
 * Whether a class statement has an empty member body: nothing but
 * whitespace and line breaks between its braces. Every empty body is
 * printed as `{ }`, with one space (docs/class.md, Member bodies): `{}`,
 * `{   }`, and braces on different lines all declare the class without
 * members, and after a CSS class, where `class C:::c {}` is rejected, the
 * body needs a member line, which a line of only whitespace is, so `{ }`
 * is accepted there too.
 */
export function isEmptyMemberBody(
  source: Source,
  statement: ClassDeclaration,
): boolean {
  if (statement.members === null || statement.members.length > 0) return false
  const { opening, closing } = findMemberBraces(source, statement)
  return (
    findTriviaBetween(source, opening.range[1], closing.range[0]).length === 0
  )
}

/** The `{` and the `}` of the member body of a class statement. */
export function findMemberBraces(
  source: Source,
  statement: ClassDeclaration,
): { readonly opening: Token; readonly closing: Token } {
  const closing = expectToken(
    findTokenEndingBefore(source, statement.range[1]),
    "the `}` of a member body",
  )
  expectValue(closing, "}")
  const before = statement.members?.at(0)?.range[0] ?? closing.range[0]
  const opening = expectToken(
    findTokensBetween(source, statement.range[0], before)
      .filter((token) => isStructural(source, token) && token.value === "{")
      .at(-1),
    "the `{` of a member body",
  )
  return { opening, closing }
}

/**
 * The `{` that opens the body of a namespace: the first after its name, and
 * after the `]` of its label when it has one.
 */
export function findNamespaceOpening(
  source: Source,
  statement: ClassNamespaceStatement,
): Token {
  const opening = expectToken(
    findTokensBetween(
      source,
      (statement.label ?? statement.name).range[1],
      statement.range[1],
    ).find((token) => isStructural(source, token) && token.value === "{"),
    "the `{` of a namespace",
  )
  return opening
}

/** The layout of the header line: the keyword `classDiagram`. */
export function layoutClassHeader(source: Source, keyword: Token): AtomLayout {
  return {
    atoms: collectAtoms(source, keyword.range[0], keyword.range[1], [], []),
    rules: new Map(),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * The layout of the line that opens a block, from `start` to the end of its
 * `{`: a namespace with its name and label, or a class statement with its
 * name, label, CSS class or annotation. One space stands before the `{`
 * (docs/class.md, Member bodies and Indentation).
 */
export function layoutBlockOpening(
  source: Source,
  statement: ClassNamespaceStatement | ClassDeclaration,
  opening: Token,
): AtomLayout {
  if (holdsJoiningRegion(source, statement.range[0], opening.range[1])) {
    // A comment line cuts in, after a U+2028 or U+2029, and the line goes on
    // after it: `namespace N`, U+2028, `%% e`, and a line ` {` is the
    // namespace with its `{`. The line is kept as written
    // (docs/compatibility.md, A comment line after U+2028 or U+2029).
    return {
      atoms: [{ start: statement.range[0], end: opening.range[1] }],
      rules: new Map(),
      outdented: new Set(),
      lineBreaks: "kept",
    }
  }
  const rules = new Map<number, GapRule>([[opening.range[0], "space"]])
  addDeclarationRules(source, statement, rules)
  addGenericRules(source, statement, opening.range[0], rules)
  addNameDotRules(source, statement, rules)
  return {
    atoms: collectAtoms(
      source,
      statement.range[0],
      opening.range[1],
      collectValueNodes(statement, classValueNodeTypes).filter(
        (value) => value.range[1] <= opening.range[0],
      ),
      findGenericStretches(source, statement, opening.range[0]),
    ),
    rules,
    outdented: new Set(),
    lineBreaks: "kept",
    joinedBefore: findSeparatorsBesideNameDots(source, statement),
    spacedSeparatorGaps: findSpacedSeparatorGaps(
      source,
      statement,
      opening.range[0],
    ),
  }
}

/**
 * The layout of a statement that is printed on one line, from its start to
 * `end` (see `findClassPrintedEnd`): a statement that holds no other, and
 * a class statement without a member block (see `hasMemberBlock`).
 *
 * - An ordinary statement written over several lines stands on one line; a
 *   next-line accessibility value that would become a direction line keeps
 *   its break. A line
 *   break inside a statement is whitespace to the lexer only after
 *   `direction` and after the `:` of `accTitle` and `accDescr`
 *   (diagrams/class.md, The statement context); one with a comment or a
 *   directive keeps its line breaks and aligns structural continuations. The
 *   lines of an `accDescr { ... }` block are lines of its text, and are
 *   kept (docs/class.md, Multi-line values).
 * - A relation has one space on each side of its arrow and of its
 *   cardinalities, and the tokens of its arrow touch (docs/class.md, Arrow
 *   spacing).
 * - The `:` of a label has one space on each side; a label of only
 *   whitespace keeps the whitespace after its `:` (docs/class.md, Labels).
 * - A member line is kept as written (docs/class.md, Member lines), and so
 *   is a generic type, from its first `~` to its second (docs/class.md,
 *   Generic types).
 */
export function layoutClassStatement(
  source: Source,
  statement: ClassSimpleStatement | ClassDeclaration,
  end: number,
): AtomLayout {
  const start = statement.range[0]
  if (statement.type === "ClassAccDescrBlockStatement") {
    // A description block of a class diagram is always closed: one that is
    // not is rejected (diagrams/class.md, Units and contexts).
    const block = {
      range: statement.range,
      value: statement.value,
      closed: true,
    }

    /** Keeps the block's line breaks, including those around empty trivia. */
    function layoutExpandedBlock(): AtomLayout {
      const closing = findAccDescrBlockClosing(source, block)
      return formatDescriptionBlock(source, block, {
        atoms: collectAtoms(
          source,
          start,
          end,
          collectValueNodes(statement, classValueNodeTypes),
          findAccDescrBlockStretches(source, block),
        ),
        rules: descriptionBraceRules(source, start),
        outdented: closing === null ? new Set() : new Set([closing]),
        lineBreaks: "kept",
      })
    }

    return statement.value === null
      ? layoutCompactEmptyDescriptionBlockWithFallback(
          source,
          start,
          end,
          layoutExpandedBlock,
        )
      : layoutExpandedBlock()
  }
  const keptBreaks = findKeptBreaks(source, start, end)
  if (
    spansKeptBreaks(source, keptBreaks, start, end) &&
    holdsJoiningRegion(source, start, end)
  ) {
    return {
      atoms: [{ start, end }],
      rules: new Map(),
      outdented: new Set(),
      lineBreaks: "kept",
    }
  }
  const values = collectValueNodes(statement, classValueNodeTypes)
  const kept = [
    ...findGenericStretches(source, statement, end),
    ...findMemberStretches(source, statement),
    ...findBlankLabelStretches(source, statement),
    ...findOpenNameStretches(source, statement),
  ]
  const parentheses =
    statement.type === "ClassCallbackStatement"
      ? findCallParentheses(
          source,
          statement.callback.range[1],
          statement.arguments,
          statement.range[1],
        )
      : null
  const call =
    parentheses !== null &&
    statement.type === "ClassCallbackStatement" &&
    statement.arguments !== null
      ? readCallArguments(source, parentheses, statement.arguments)
      : null
  // The arguments of a call with a comment or a directive among them are
  // printed in stretches, not as one value.
  const argumentStretches = call === null ? null : findCallTriviaStretches(call)
  const outdented = new Set<number>()
  if (
    statement.type === "ClassCallbackStatement" &&
    statement.callback.type === "ClassLiteral"
  ) {
    // The callback-name lexer reads through trivia up to `(`, including the
    // whitespace outside the literal's range (diagrams/class.md, The callback
    // contexts). Keep that value boundary rather than indenting it as a gap.
    const opening = expectToken(
      parentheses?.opening,
      "the `(` after a callback name",
    )
    const [head, ...rest] = argumentStretches ?? []
    kept.push({
      start: statement.callback.range[0],
      end: head?.end ?? opening.range[1],
    })
    appendItems(kept, rest)
    // A `)` that starts a line, as after a comment line, closes the bracket,
    // and stands at the level of the first line of the statement.
    outdented.add(
      expectToken(parentheses?.closing, "the `)` of a call").range[0],
    )
  } else if (argumentStretches !== null) {
    appendItems(kept, argumentStretches)
  }
  const atoms = collectAtoms(
    source,
    start,
    end,
    values.filter(
      (value) =>
        !kept.some((stretch) => containsRange(stretch, value)) &&
        (argumentStretches === null ||
          statement.type !== "ClassCallbackStatement" ||
          value !== statement.arguments),
    ),
    kept,
  )
  if (statement.type === "ClassCallbackStatement") {
    normalizeCallArguments(source, atoms, call)
  }
  if (
    (statement.type === "ClassClassDefStatement" ||
      statement.type === "ClassStyleStatement") &&
    !spansKeptBreaks(source, keptBreaks, start, end)
  ) {
    // mermaid.js draws the same figure whatever the whitespace around the `:`
    // and the `,` of the styles (docs/class.md, Whitespace between tokens),
    // except in the selector of a rule of a `style` or a `classDef` (see
    // `StyleListUse.readsRules`), around a `,` that a string, a comment, or
    // `url(` holds (see `StyleListUse.keepsStringGaps`), around a `,` of a
    // `classDef` whose styles hold one `:` (see `StyleListUse.readsMemberText`),
    // and after a backslash that ends a style of a `style` or a `classDef`,
    // whose whitespace the last atom takes up to `end` (see
    // `findClassPrintedEnd`).
    // A statement with a kept line break keeps its styles as written: printing
    // them changes whether joining its lines is safe, so a second pass would
    // join them.
    const joinsStyles =
      statement.type === "ClassStyleStatement" ||
      statement.type === "ClassClassDefStatement"
    const lastAtom = atoms.at(-1)
    if (joinsStyles && lastAtom && lastAtom.end < end) {
      atoms[atoms.length - 1] = { ...lastAtom, end }
    }
    normalizeStyleList(source, atoms, statement, {
      joinsStyles,
      labelStyleNames:
        statement.type === "ClassStyleStatement" ? ["color", "text-align"] : [],
      labelStyleGaps: "none",
      collapsesWordGaps: true,
      joinsFormFeeds: statement.type === "ClassStyleStatement",
      readsRules: true,
      keepsStringGaps: true,
      readsMemberText: statement.type === "ClassClassDefStatement",
      dropsGapBeforeFirstColon: statement.type === "ClassStyleStatement",
    })
  }
  return {
    atoms: keepFirstGapLineTails(
      source,
      atoms,
      (from, to) => gapKeepsLineBreak(source, keptBreaks, from, to),
      "",
    ),
    rules: statementRules(source, statement),
    outdented,
    lineBreaks:
      (statement.type === "ClassAccTitleStatement" ||
        statement.type === "ClassAccDescrStatement") &&
      keepsDirectionValue(source, statement)
        ? "kept"
        : "joined",
    joinedBefore: findSeparatorsBesideNameDots(source, statement),
    spacedSeparatorGaps: findSpacedSeparatorGaps(source, statement, end),
  }
}

/**
 * Whether an `accTitle` or `accDescr:` statement keeps its line breaks, since
 * joining a value on a later line would make a direction line: class's rule is
 * greedy and case-sensitive, and TD is value text, not a class direction
 * (diagrams/class.md, The direction line; docs/class.md, Multi-line
 * statements).
 */
export function keepsDirectionValue(
  source: Source,
  statement: Extract<
    ClassStatement,
    { type: "ClassAccTitleStatement" | "ClassAccDescrStatement" }
  >,
): boolean {
  const { range, value } = statement
  return (
    source.text.slice(range[0], value.range[0]).includes("\n") &&
    holdsDirection(
      source,
      { range, text: value.value, valueStart: value.range[0] },
      { caseSensitive: true },
    )
  )
}

/**
 * Where the printed text of a statement ends: at its last token, except
 * for a label of only whitespace, whose whitespace after the `:` is printed
 * as written (see `findBlankLabelColon`), and for a backquoted name that is
 * not closed, which runs to the end of the text (see
 * `findOpenString`).
 */
export function findClassPrintedEnd(
  source: Source,
  statement: ClassStatement,
): number {
  if (findOpenNameIn(source, statement) !== null) return source.text.length
  const colon = findBlankLabelColon(source, statement)
  if (colon !== null) return findWrittenWhitespaceEnd(source, colon.range[1])
  // mermaid.js joins the styles of a `style`, and of a `classDef` that comes
  // after the class it is put on, with `;` as they are, so the whitespace
  // after a backslash that ends the last one stays (see `normalizeStyleList`).
  const lastStyle =
    statement.type === "ClassStyleStatement" ||
    statement.type === "ClassClassDefStatement"
      ? statement.styles.at(-1)
      : undefined
  return lastStyle
    ? Math.max(statement.range[1], endOfJoinedStyle(source, lastStyle.range))
    : statement.range[1]
}

/**
 * The unclosed backquoted name at the end of the text, when it lies in a
 * statement, or null.
 */
function findOpenNameIn(source: Source, statement: Node): StringLiteral | null {
  const open = findOpenString(source)
  if (
    open === null ||
    open.range[0] < statement.range[0] ||
    open.range[1] > statement.range[1]
  ) {
    return null
  }
  return open
}

/**
 * The stretch of an unclosed backquoted name, from its backquote to the end
 * of the text, as written (see `findOpenString`).
 */
function findOpenNameStretches(source: Source, statement: Node): Atom[] {
  const open = findOpenNameIn(source, statement)
  if (open === null) return []
  return [{ start: open.range[0], end: source.text.length }]
}

/**
 * The `:` of a label of only whitespace, or null. Such a label has a
 * meaning of its own: `A --> B : ` gives the relation an empty title, which
 * `A --> B` does not have, and `A : ` adds the class A, while `A :` is
 * rejected, since a label needs a character after its `:`
 * (diagrams/class.md, The shared rules and Building the summary). The tree
 * has the `:` token and no text (ast/class.md, ClassRelationStatement and
 * ClassMemberStatement).
 */
function findBlankLabelColon(
  source: Source,
  statement: ClassStatement,
): Token | null {
  if (statement.type === "ClassRelationStatement") {
    if (statement.label !== null) return null
    return findColonAfter(source, statement.to, statement.range[1])
  }
  if (statement.type === "ClassMemberStatement") {
    if (statement.member !== null) return null
    return findColonAfter(source, statement.class, statement.range[1])
  }
  return null
}

/** The `:` token right after a class name within a statement, or null. */
function findColonAfter(
  source: Source,
  name: ClassName,
  end: number,
): Token | null {
  const token = findStructuralToken(source, name.range[1])
  if (token === undefined || token.range[0] >= end) return null
  return token.value === ":" ? token : null
}

/**
 * The stretch of a label of only whitespace: its `:` and the whitespace
 * after it, as written (see `findBlankLabelColon`).
 */
function findBlankLabelStretches(source: Source, statement: Node): Atom[] {
  if (
    statement.type !== "ClassRelationStatement" &&
    statement.type !== "ClassMemberStatement"
  ) {
    return []
  }
  const colon = findBlankLabelColon(source, statement)
  if (colon === null) return []
  return [
    {
      start: colon.range[0],
      end: findWrittenWhitespaceEnd(source, colon.range[1]),
    },
  ]
}

/**
 * The member of a member statement, retaining its values while ordinary
 * method padding uses its planned layout. Whitespace after a visibility mark is part of
 * the member's name in the Db (diagrams/class.md, Building the summary):
 * `+ foo()` has the name ` foo`, and `+foo()` the name `foo`.
 */
function findMemberStretches(source: Source, statement: Node): Atom[] {
  if (statement.type !== "ClassMemberStatement" || statement.member === null) {
    return []
  }
  const { range } = statement.member
  return [
    {
      start: range[0],
      end: range[1],
      doc:
        statement.member.type === "ClassMethod" ||
        statement.member.type === "ClassAttribute"
          ? printClassMember(source, statement.member)
          : undefined,
    },
  ]
}

/**
 * The visibility mark and the gap after it, as one stretch. A gap that starts
 * with a space is part of the name, and the general rule prints it, but for one
 * that is the whole name of a method, which is printed as one space. Any other
 * gap depends on the member (docs/class.md, Member lines; docs/compatibility.md,
 * Forms kept for versions of mermaid.js that count):
 *
 * - After the mark of an attribute, a version that counts reads the gap as part
 *   of the name, while the others trim it. It is printed as one tab, since
 *   neither dropping the tab nor printing a space draws the same. A gap that
 *   holds a whitespace character other than a space and a tab stays as written,
 *   and so does every gap in a diagram whose settings set
 *   `flowchart.htmlLabels` to false.
 * - After the mark of a method, every version that counts ignores the gap, and
 *   nothing is printed for it, unless the method has no name: without the gap
 *   mermaid.js reads the mark as the name, so one tab is printed. The
 *   directives in the gap follow it.
 */
function findGapAfterVisibility(
  source: Source,
  member: ClassMethod | ClassAttribute,
): Atom | undefined {
  const [start, memberEnd] = member.range
  const mark = source.text[start]
  if (mark !== "+" && mark !== "-" && mark !== "#" && mark !== "~")
    return undefined
  const end = skipBlanksAndRemoved(source, start + 1, memberEnd, isWhitespace)
  const gap = textRead(source, start + 1, end)
  // Spaces and tabs that are the whole name of a method are read as one space,
  // so one is printed, unless a directive stands among them.
  if (
    member.type === "ClassMethod" &&
    gap.startsWith(" ") &&
    [...gap].every(isSpaceOrTab) &&
    source.text.slice(start + 1, end) === member.name?.value
  ) {
    return { start, end, doc: `${mark} ` }
  }
  if (gap === "" || gap.startsWith(" ")) return undefined
  let printedGap = "\t"
  if (member.type === "ClassMethod") {
    if (member.name !== null) printedGap = ""
  } else if (settingsDisableHtmlLabels(source) || ![...gap].every(isSpaceOrTab))
    printedGap = gap
  // Nothing reads the gap of an attribute without a name.
  if (member.type === "ClassAttribute" && member.name === null) printedGap = ""
  const directives = findTriviaBetween(source, start, end)
    .map(({ range }) => source.text.slice(...range))
    .join("")
  return { start, end, doc: `${mark}${printedGap}${directives}` }
}

/**
 * Member fields already exclude harmless exterior padding. Keep their contents
 * and, in a method, its classifier tail and return type, formatting only the
 * gaps around the AST fields: the classifier of an attribute touches its text
 * (diagrams/class.md, Member lines; docs/class.md, Member lines).
 */
export function printClassMember(
  source: Source,
  member: ClassMethod | ClassAttribute,
): Doc | undefined {
  const [start, end] = member.range
  const text = source.text.slice(start, end)
  if (
    (member.type === "ClassMethod" &&
      (member.textBefore !== null || member.textAfter !== null)) ||
    text.includes("\n") ||
    text.includes("\u2028") ||
    text.includes("\u2029") ||
    text.includes(";") ||
    findClassSemicolonLines(source).has(lineStartOf(source, start)) ||
    (member.type === "ClassAttribute" &&
      findTriviaBetween(source, start, end).length > 0)
  )
    return undefined
  const values = collectValueNodes(member, classValueNodeTypes)
  const markGap = findGapAfterVisibility(source, member)
  const atoms = collectAtoms(
    source,
    start,
    end,
    values,
    markGap === undefined ? [] : [markGap],
  )
  const rules = new Map<number, GapRule>()
  for (const atom of atoms.slice(1))
    rules.set(
      atom.start,
      member.type === "ClassMethod" &&
        atom.start === member.returnType?.range[0]
        ? "space"
        : "none",
    )
  return printAtoms(
    source,
    { atoms, rules, outdented: new Set(), lineBreaks: "joined" },
    { statement: "", continuation: "" },
  ).doc
}

/**
 * The generic types of the class names of a node before `end`, each from
 * its first `~` to its second, as written: the whitespace between the two
 * `~` is part of the type in the Db (diagrams/class.md, Building the
 * summary), and it is the value of `generic`, the whole `generic-text` unit
 * (ast/class.md, ClassName). The `~` are the structural tokens before and
 * after it: directives and a `;` that the line rule ignores may lie between
 * it and them. A name with the two `~` and nothing between them has no
 * generic and nothing to keep.
 */
function findGenericStretches(source: Source, node: Node, end: number): Atom[] {
  const stretches: Atom[] = []
  walk(node, (child) => {
    if (child.type !== "ClassName" || child.range[1] > end) return
    const { generic } = child
    if (generic === null) return
    const opening = findStructuralTokenEndingBefore(source, generic.range[0])
    const closing = findStructuralToken(source, generic.range[1])
    if (opening?.value !== "~" || closing?.value !== "~") {
      throw new Error(
        `prettier-plugin-mmd: the generic type at offset ${generic.range[0]} is not between two "~"`,
      )
    }
    stretches.push({ start: opening.range[0], end: closing.range[1] })
  })
  return stretches
}

/**
 * The start of the generic type of each class name of a node before `end`, its
 * first `~`, also where nothing stands between its two `~`. That `~` is a
 * delimiter: a name in backquotes can hold a `~` of its own, which a directive
 * can leave as a token by itself.
 */
function findGenericStarts(source: Source, node: Node, end: number): number[] {
  const starts: number[] = []
  walk(node, (child) => {
    if (child.type !== "ClassName" || child.range[1] > end) return
    const opening = findTokensBetween(source, ...child.range).find(
      (token) => token.type === "Punctuator" && token.value === "~",
    )
    if (opening !== undefined) starts.push(opening.range[0])
  })
  return starts
}

/** Whether a stretch contains the range of a node. */
function containsRange(stretch: Atom, node: Node): boolean {
  return stretch.start <= node.range[0] && node.range[1] <= stretch.end
}

/**
 * Adds the rules of the annotation of a class statement, `<<interface>>`:
 * one space stands before the `<<` and after the `>>`, and nothing stands
 * inside them, whatever whitespace the text was written with: mermaid.js
 * trims the text of an annotation outside a body (docs/class.md, Whitespace
 * between tokens). `after` is the start of what follows the `>>` on the
 * line, if a class name stands there.
 */
function addAnnotationRules(
  source: Source,
  annotation: ClassAnnotation,
  after: number | null,
  rules: Map<number, GapRule>,
): void {
  const tokens = findTokensBetween(
    source,
    annotation.range[0],
    annotation.range[1],
  )
  const opening = tokens.at(0)
  const closing = tokens.at(-1)
  if (opening === undefined || closing === undefined) return
  expectValue(opening, "<<")
  expectValue(closing, ">>")
  rules.set(opening.range[0], "space")
  const first = tokens.at(1)
  if (first !== undefined && first !== closing) {
    rules.set(first.range[0], "none")
    rules.set(closing.range[0], "none")
  }
  if (after !== null) rules.set(after, "space")
}

/**
 * Adds the rules of what follows the name of a class or a namespace: the
 * string between brackets, the CSS class after `:::`, and the annotation
 * (docs/class.md, Labels and Whitespace between tokens).
 */
function addDeclarationRules(
  source: Source,
  statement: ClassDeclaration | ClassNamespaceStatement,
  rules: Map<number, GapRule>,
): void {
  const name =
    statement.type === "ClassDeclaration"
      ? statement.name
      : (statement.prefix ?? statement.name)
  rules.set(name.range[0], "space")
  if (statement.label !== null) {
    addLabelBracketRules(source, statement.label, rules)
  }
  if (statement.type !== "ClassDeclaration") return
  if (statement.cssClass !== null) {
    addCssClassRules(source, statement.cssClass, rules)
  }
  if (statement.annotation !== null) {
    addAnnotationRules(source, statement.annotation, null, rules)
  }
}

/**
 * Adds the rules of the string between the `[` and the `]` of a class or a
 * namespace: nothing stands between the name and the `[`, nor between the
 * brackets and the quotes, whatever whitespace was written there
 * (docs/class.md, Labels).
 */
function addLabelBracketRules(
  source: Source,
  label: StringLiteral,
  rules: Map<number, GapRule>,
): void {
  const opening = expectToken(
    findStructuralTokenEndingBefore(source, label.range[0]),
    "the `[` before the label of a class",
  )
  expectValue(opening, "[")
  const closing = expectToken(
    findStructuralToken(source, label.range[1]),
    "the `]` after the label of a class",
  )
  expectValue(closing, "]")
  rules.set(opening.range[0], "none")
  rules.set(label.range[0], "none")
  rules.set(closing.range[0], "none")
}

/**
 * Adds the rule of the first `~` of the generic type of each class name in a
 * node before `end`: it touches what comes before it, whatever whitespace was
 * written there, since the whitespace between the name and the `~` is not in
 * the Db (docs/class.md, Generic types).
 */
function addGenericRules(
  source: Source,
  node: Node,
  end: number,
  rules: Map<number, GapRule>,
): void {
  for (const start of findGenericStarts(source, node, end))
    rules.set(start, "none")
}

/**
 * Adds the rules of the gaps beside the `.` of the class names and namespace
 * names of a node and of the nodes in it: the `.` touches what stands on either
 * side, whatever whitespace was written there, also beside a directive, since
 * mermaid.js reads a name without it (docs/class.md, Whitespace between
 * tokens).
 */
function addNameDotRules(
  source: Source,
  node: Node,
  rules: Map<number, GapRule>,
): void {
  for (const [, to] of findNameDotGaps(source, node)) rules.set(to, "none")
}

/**
 * The starts of the marks of a statement that `findSpacedSeparatorGaps` names
 * beside the `~`: the annotation of a class, the `{` of a class or a namespace,
 * and the arrow of a relation.
 */
function findMarkStarts(source: Source, node: Node): number[] {
  const starts: number[] = []
  if (node.type === "ClassDeclaration") {
    if (node.annotation !== null) starts.push(node.annotation.range[0])
    if (node.members !== null)
      starts.push(findMemberBraces(source, node).opening.range[0])
  }
  if (node.type === "ClassNamespaceStatement")
    starts.push(findNamespaceOpening(source, node).range[0])
  if (node.type === "ClassRelationStatement") starts.push(node.arrow.range[0])
  return starts
}

/**
 * The starts of the atoms before which a U+2028 or a U+2029 is printed as
 * spaces are, although the mark after it is none after which mermaid.js reads
 * the character so everywhere (see `startsMark`): the first `~` of each generic
 * type before `end`, the annotation of a class, the `{` of a class or a
 * namespace, and the arrow of a relation. A class diagram is drawn the same
 * before these marks with and without the character (docs/class.md,
 * Whitespace between tokens).
 */
function findSpacedSeparatorGaps(
  source: Source,
  node: ClassSimpleStatement | ClassDeclaration | ClassNamespaceStatement,
  end: number,
): ReadonlySet<number> {
  const starts = [
    ...findGenericStarts(source, node, end),
    ...findMarkStarts(source, node),
  ]
  return new Set(
    starts.filter((start) => {
      const before = expectToken(
        findTokenEndingBefore(source, start),
        "the token before a mark",
      )
      // The gap is read as one before a word, for which the rules of the whole
      // line are the most careful.
      return printsSeparatorGapAsSpaces(source, before.range[1], start, "a")
    }),
  )
}

/**
 * The ends of the gaps beside a `.` of the names of a node whose U+2028 and
 * U+2029 are left out as spaces are, which is wherever they are printed as
 * spaces: the `.` or the backquote after such a gap is part of the name
 * (docs/class.md, Whitespace between tokens).
 */
function findSeparatorsBesideNameDots(
  source: Source,
  node: Node,
): ReadonlySet<number> {
  return new Set(
    findNameDotGaps(source, node)
      .filter(([from, to]) => printsSeparatorGapAsSpaces(source, from, to))
      .map(([, to]) => to),
  )
}

const startsReadAsWords = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets before which a gap of a class diagram is judged as one before a
 * word, whatever character is written there: after a gap beside a `.` of a
 * name, the `.` or the backquote is part of the name, and before the marks of
 * `findSpacedSeparatorGaps`, no version that counts draws the character. The
 * printer leaves the U+2028 and U+2029 of these gaps out, and the join judgment
 * has to know it, so both ask `printsSeparatorGapAsSpaces`, which asks here. A
 * layout that leaves the characters of other gaps out this way adds them here.
 */
export function findStartsReadAsWords(source: Source): ReadonlySet<number> {
  let starts = startsReadAsWords.get(source)
  if (starts === undefined) {
    const { body } = source.root
    const words: number[] = []
    if (body.type === "ClassDiagram") {
      for (const [, to] of findNameDotGaps(source, body)) words.push(to)
      appendItems(words, findGenericStarts(source, body, body.range[1]))
      walk(body, (node) => {
        appendItems(words, findMarkStarts(source, node))
      })
    }
    starts = new Set(words)
    startsReadAsWords.set(source, starts)
  }
  return starts
}

/** The gaps beside a `.` of the names of a node and of the nodes in it. */
function findNameDotGaps(source: Source, node: Node): [number, number][] {
  const gaps = findGapsBesideNameDots(source, node)
  walk(node, (child) => {
    appendItems(gaps, findGapsBesideNameDots(source, child))
  })
  return gaps
}

/**
 * The gaps beside a `.` of the name of a node: between two tokens of name
 * parts (ast/class.md, ClassIdentifier), or between the name parts and the
 * backquoted name that they stand before. Each is its start and its end.
 */
function findGapsBesideNameDots(
  source: Source,
  node: Node,
): [number, number][] {
  if (node.type === "ClassIdentifier") {
    const tokens = findTokensBetween(source, ...node.range).filter(
      (token) => token.type === "RawText",
    )
    return tokens.slice(1).flatMap((next, index) => {
      const token = tokens[index]
      return token.value.endsWith(".") || next.value.startsWith(".")
        ? [[token.range[1], next.range[0]]]
        : []
    })
  }
  if (
    (node.type === "ClassName" || node.type === "ClassNamespaceStatement") &&
    node.prefix !== null &&
    node.name.type === "StringLiteral" &&
    textRead(source, ...node.prefix.range).endsWith(".")
  ) {
    return [[node.prefix.range[1], node.name.range[0]]]
  }
  return []
}

/** The gap rules of a statement. */
function statementRules(
  source: Source,
  statement: ClassSimpleStatement | ClassDeclaration,
): Map<number, GapRule> {
  const rules = new Map<number, GapRule>()
  switch (statement.type) {
    case "ClassRelationStatement":
      addRelationRules(source, statement, rules)
      break
    case "ClassMemberStatement":
      addLabelRules(source, statement.class, statement.member, rules)
      break
    case "ClassAccTitleStatement":
    case "ClassAccDescrStatement":
      accessibilityRules(source, statement, rules)
      break
    case "ClassClassDefStatement":
      // The `,` between the names touches both of them (docs/class.md,
      // Whitespace between tokens). The `,` between styles that are words
      // without a `:` stands as in ER: nothing before it, one space after it.
      for (const [offset, rule] of styleStatementRules(
        source,
        statement.cssClasses,
        statement.styles,
        true,
      ))
        rules.set(offset, rule)
      break
    case "ClassStyleStatement":
      for (const [offset, rule] of styleStatementRules(
        source,
        [],
        statement.styles,
        true,
      ))
        rules.set(offset, rule)
      break
    case "ClassAnnotationStatement":
      addAnnotationRules(
        source,
        statement.annotation,
        statement.class.range[0],
        rules,
      )
      break
    case "ClassNoteStatement":
      if (statement.class !== null) rules.set(statement.class.range[0], "space")
      rules.set(statement.text.range[0], "space")
      break
    case "ClassLinkStatement":
      rules.set(statement.class.range[0], "space")
      rules.set(statement.url.range[0], "space")
      if (statement.tooltip !== null) {
        rules.set(statement.tooltip.range[0], "space")
      }
      if (statement.target !== null) {
        const target = expectToken(
          findStructuralToken(
            source,
            (statement.tooltip ?? statement.url).range[1],
          ),
          "the link target of a link statement",
        )
        rules.set(target.range[0], "space")
      }
      break
    case "ClassDirectionStatement":
      return ignoredSemicolonDirectionRules(source, statement)
    case "ClassCssClassStatement":
      rules.set(statement.idList.range[0], "space")
      rules.set(statement.cssClass.range[0], "space")
      break
    case "ClassCallbackStatement":
      addCallbackRules(source, statement, rules)
      addBlankCallbackRules(source, statement, rules)
      break
    case "ClassDeclaration":
      addDeclarationRules(source, statement, rules)
      if (statement.members !== null) {
        const { opening, closing } = findMemberBraces(source, statement)
        rules.set(
          opening.range[0],
          spaceAfterName(source, statement.name, opening.range[0]),
        )
        // A declaration laid out here has no member block: its braces on one
        // line are empty or hold only directives, which some versions reject
        // without whitespace between the braces (docs/class.md, Member bodies).
        rules.set(closing.range[0], "space")
      }
      break
    default:
      break
  }
  addGenericRules(source, statement, statement.range[1], rules)
  addNameDotRules(source, statement, rules)
  return rules
}

/**
 * Adds the rules of the units of a callback statement, each after one space:
 * the class name, the `call` keyword, a function name written as a string,
 * and the tooltip (docs/class.md, Whitespace between tokens).
 */
function addCallbackRules(
  source: Source,
  statement: ClassCallbackStatement,
  rules: Map<number, GapRule>,
): void {
  rules.set(statement.class.range[0], "space")
  if (statement.callback.type === "StringLiteral") {
    rules.set(statement.callback.range[0], "space")
  } else {
    const keyword = expectToken(
      findStructuralToken(source, statement.class.range[1]),
      "the `call` of a callback statement",
    )
    rules.set(keyword.range[0], "space")
  }
  if (statement.tooltip !== null) {
    rules.set(statement.tooltip.range[0], "space")
  }
}

/**
 * Adds the rule of the blank parentheses of a callback, `f( )`: the `)`
 * touches the `(`, since mermaid.js reads `f( )` and `f()` the same
 * (docs/class.md, Whitespace between tokens). The whitespace between the
 * callback name and the `(` is part of the name and is not changed.
 */
function addBlankCallbackRules(
  source: Source,
  statement: ClassCallbackStatement,
  rules: Map<number, GapRule>,
): void {
  if (statement.arguments !== null) return
  const parentheses = findCallParentheses(
    source,
    statement.callback.range[1],
    null,
    statement.range[1],
  )
  if (parentheses !== null) {
    rules.set(parentheses.closing.range[0], "none")
  }
}

/**
 * Adds the rules of a relation: one space before and after its arrow and
 * each cardinality, none between the tokens of its arrow (docs/class.md,
 * Arrow spacing), and the rules of its label.
 */
function addRelationRules(
  source: Source,
  statement: ClassRelationStatement,
  rules: Map<number, GapRule>,
): void {
  const { fromCardinality, arrow, toCardinality, to } = statement
  if (fromCardinality !== null) {
    rules.set(
      fromCardinality.range[0],
      spaceAfterName(source, statement.from, fromCardinality.range[0]),
    )
  }
  const arrowTokens = findTokensBetween(
    source,
    arrow.range[0],
    arrow.range[1],
  ).filter((token) => isStructural(source, token))
  for (const [index, token] of arrowTokens.entries()) {
    rules.set(
      token.range[0],
      index === 0 && fromCardinality === null
        ? spaceAfterName(source, statement.from, token.range[0])
        : index === 0
          ? "space"
          : "none",
    )
  }
  if (toCardinality !== null) rules.set(toCardinality.range[0], "space")
  rules.set(to.range[0], "space")
  addLabelRules(source, to, statement.label, rules)
}

/**
 * The rule for the gap before a token that follows a class name: one space,
 * except that a token that touches a name ending with the word `call` stays
 * touching, where `call` starts a unit: not inside an ASCII word, but after a
 * `-`, a `.`, or a letter that is not ASCII. `call` followed by whitespace is a keyword that the lexer reads
 * where a unit starts (diagrams/class.md, the statement context, rule 10), so
 * `A call()--> B` with a space before the arrow would be a callback.
 */
function spaceAfterName(
  source: Source,
  name: ClassName,
  token: number,
): GapRule {
  if (token !== skipRemoved(source, name.range[1])) return "space"
  const text = textRead(source, ...name.range)
  const before = text.at(-"call".length - 1)
  const endsWithCall =
    text.endsWith("call") && (before === undefined || !isWordCharacter(before))
  return endsWithCall ? "none" : "space"
}

/**
 * Adds the rules of the label after a class name: one space on each side
 * of its `:` (docs/class.md, Labels). A label of only whitespace is a kept
 * stretch (see `findBlankLabelStretches`).
 *
 * On a line that holds a `;`, whether whitespace follows the `:` is kept as
 * written. The line rule (common.md, `style` and `classDef` lines) ignores
 * the last `;` of a line where a `:` is followed by text without whitespace
 * up to a `#`, after the text `style`: `styleA fill:#f00;` is the member
 * `#f00` of the class `styleAfill`, while in `styleA fill: #f00;` the rule
 * does not match, and the `;` is part of the member.
 */
function addLabelRules(
  source: Source,
  name: ClassName,
  text: Node | null,
  rules: Map<number, GapRule>,
): void {
  if (text === null) return
  const colon = findStructuralToken(source, name.range[1])
  if (colon?.value !== ":" || colon.range[0] >= text.range[0]) return
  rules.set(colon.range[0], spaceAfterName(source, name, colon.range[0]))
  const semicolonLines = findClassSemicolonLines(source)
  if (semicolonLines.has(lineStartOf(source, colon.range[0]))) return
  rules.set(text.range[0], "space")
}

/**
 * Prints each run of spaces and tabs in an annotation after a `:` that
 * mermaid.js reads as an HTML tag, `<<x   y>>`, as one space (docs/class.md,
 * Member lines).
 */
export function findClassTagAnnotationRespellings(
  source: Source,
  map: Map<number, Respelling>,
): void {
  for (const node of findNodes(source.root, isMemberStatement)) {
    const { member } = node
    if (member?.type !== "ClassAnnotation" || member.name === null) continue
    const [start, end] = member.name.range
    const name = source.text.slice(start, end)
    if (start !== member.range[0] + 2 || !isTagWithoutQuotes(name)) continue
    let from = start
    while (from < end) {
      let to = from
      while (to < end && isSpaceOrTab(source.text[to])) to++
      const run = source.text.slice(from, to)
      if (run !== "" && run !== " ") map.set(from, { end: to, text: " " })
      from = Math.max(to, from + 1)
    }
  }
}

/** Whether the node is a statement of a member after a class name. */
function isMemberStatement(node: Node): node is ClassMemberStatement {
  return node.type === "ClassMemberStatement"
}

/**
 * Whether the text after a `<` is read as an HTML tag whose runs of spaces and
 * tabs all stand between its parts: it starts with an ASCII letter and holds no
 * quote, whose value would keep its runs, and no `>`, which would end the tag.
 */
function isTagWithoutQuotes(text: string): boolean {
  return (
    isAsciiLetter(text.charAt(0).toLowerCase()) &&
    !['"', "'", ">"].some((character) => text.includes(character))
  )
}
