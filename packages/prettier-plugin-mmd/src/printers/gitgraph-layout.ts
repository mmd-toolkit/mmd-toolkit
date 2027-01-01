import type {
  GitgraphBodyItem,
  GitgraphDiagram,
  GitgraphIgnoredText,
  Node,
  Range,
  Token,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  findPercentLineReadByOlderVersions,
  findSpacedValueComment,
  isKeptToItsEnd,
  isReadAsAccValueByOlderVersions,
  keepValueLine,
} from "./acc-value-join.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  holdsIgnoredSemicolon,
  isInsideStyleRuleStretch,
} from "./kept-lines.ts"
import { findRespellings, introducedMessagesOf } from "./spelling.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  keptAsWritten,
  protectSemicolonPrefixes,
} from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findStructuralToken,
  findTokenStartingAt,
  isSpaceOrTab,
  isWhitespace,
  textRead,
} from "./source.ts"

/** Written leaves retain quotes, digits and hidden source (docs/gitgraph.md). */
export const gitgraphValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "NumericLiteral",
  "GitgraphLiteral",
  "GitgraphIgnoredText",
])

/** Retained detection text precedes the actual header token. */
export function gitgraphKeyword(
  source: Source,
  diagram: GitgraphDiagram,
): Token {
  return expectToken(
    findStructuralToken(
      source,
      diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
    ),
    "the gitgraph header",
  )
}

/**
 * Keep authored direction/colon presence; only plain gaps compact
 * (diagrams/gitgraph.md, Keywords and components; docs/gitgraph.md, Header).
 */
export function layoutGitgraphHeader(
  source: Source,
  diagram: GitgraphDiagram,
): AtomLayout {
  const keyword = gitgraphKeyword(source, diagram)
  let end = keyword.range[1]
  if (diagram.direction !== null) {
    end = expectToken(
      findStructuralToken(
        source,
        diagram.textBeforeDirection.at(-1)?.range[1] ?? end,
      ),
      "the direction",
    ).range[1]
  }
  const colon = findStructuralToken(
    source,
    diagram.textBeforeColon.at(-1)?.range[1] ?? end,
  )
  if (colon?.value === ":") end = colon.range[1]
  const hidden = [...diagram.textBeforeDirection, ...diagram.textBeforeColon]
  const atoms = [...collectAtoms(source, keyword.range[0], end, hidden, [])]
  // A dropped colon belongs to the body gap, so standalone trivia before it
  // uses the same indentation as trivia before the first statement. Omit its
  // own line's preceding LF as well, leaving no empty colon line behind
  // (docs/gitgraph.md, Header).
  const yaml = diagram.textBeforeColon.at(-1)
  const omittedRanges: Range[] = []
  if (
    yaml !== undefined &&
    colon !== undefined &&
    findRespellings(source).get(colon.range[0])?.text === ""
  ) {
    const lineStart = source.text.lastIndexOf("\n", colon.range[0] - 1) + 1
    const onOwnLine = [...source.text.slice(lineStart, colon.range[0])].every(
      isSpaceOrTab,
    )
    omittedRanges.push([
      onOwnLine ? Math.max(yaml.range[1], lineStart - 1) : colon.range[0],
      colon.range[1],
    ])
    const colonIndex = atoms.findIndex((atom) => atom.start === colon.range[0])
    if (colonIndex >= 0) atoms.splice(colonIndex, 1)
  }
  const rules = gitgraphGapRules(source, atoms)
  return protectHiddenGaps(
    source,
    { atoms, rules, outdented: new Set(), lineBreaks: "kept", omittedRanges },
    hidden,
  )
}

/**
 * Plain operation/option gaps get one space, option colons touch their word.
 * Hidden and global trivia retain their boundaries through shared layouts
 * (diagrams/gitgraph.md, Keywords and components; docs/gitgraph.md, Option colons).
 */
export function layoutGitgraphStatement(
  source: Source,
  statement: GitgraphBodyItem,
): AtomLayout {
  const [start, end] = statement.range
  const isValue = isReadAsAccValueByOlderVersions(source, statement)
  const values = collectValueNodes(statement, gitgraphValueNodeTypes)
  if (isValue && isKeptToItsEnd(source, statement)) {
    return keptAsWritten(
      start,
      findSpacedValueComment(source, statement) ?? end,
    )
  }
  const percentLineEnd = findPercentLineReadByOlderVersions(source, statement)
  if (percentLineEnd !== undefined) return keptAsWritten(start, percentLineEnd)
  const hidden = values.filter(
    (value): value is GitgraphIgnoredText =>
      value.type === "GitgraphIgnoredText",
  )
  let layout: AtomLayout
  switch (statement.type) {
    case "GitgraphIgnoredText":
      layout = {
        atoms: [{ start, end }],
        rules: new Map(),
        outdented: new Set(),
        lineBreaks: "kept",
      }
      break
    case "GitgraphAccDescrBlockStatement":
      layout = layoutCommonDescription(
        source,
        statement,
        gitgraphValueNodeTypes,
      )
      break
    case "GitgraphTitleStatement":
    case "GitgraphAccTitleStatement":
    case "GitgraphAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "GitgraphTitleStatement",
      )
      break
    case "GitgraphCommitStatement":
    case "GitgraphBranchStatement":
    case "GitgraphCheckoutStatement":
    case "GitgraphMergeStatement":
    case "GitgraphCherryPickStatement": {
      const atoms = collectAtoms(source, start, end, values, [])
      const rules = gitgraphGapRules(source, atoms)
      layout = { atoms, rules, outdented: new Set(), lineBreaks: "kept" }
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown gitgraph item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const afterColons = findHiddenAfterOptionColons(source, layout.atoms, hidden)

  /** The layout of `atoms` with the gaps beside hidden forms as printed. */
  function withHiddenGaps(atoms: readonly Atom[]): AtomLayout {
    return spaceBefore(
      protectHiddenGaps(source, { ...layout, atoms }, hidden),
      afterColons,
    )
  }

  const printed = withHiddenGaps(
    protectSemicolonPrefixes(
      source,
      start,
      end,
      layout.atoms,
      undefined,
      // The `msg: ` before a message puts a space before it too.
      new Set([
        ...introducedMessagesOf(source).keys(),
        ...findAddedSpaces(source, withHiddenGaps(layout.atoms)),
      ]),
    ),
  )
  return isValue ? keepValueLine(source, statement, printed) : printed
}

/**
 * The starts of the hidden forms after the colon of an option, which take the
 * one space that a value takes there (docs/gitgraph.md, Option colons).
 */
function findHiddenAfterOptionColons(
  source: Source,
  atoms: readonly Atom[],
  hidden: readonly GitgraphIgnoredText[],
): ReadonlySet<number> {
  const starts = new Set(hidden.map((item) => item.range[0]))
  return new Set(
    atoms
      .slice(1)
      .filter(
        (atom, index) =>
          starts.has(atom.start) &&
          findTokenStartingAt(source, atoms[index].start)?.value === ":" &&
          !holdsIgnoredSemicolon(source, atoms[index].end, atom.start),
      )
      .map((atom) => atom.start),
  )
}

/**
 * The starts of the atoms that take a space where mermaid.js reads no whitespace
 * before them: a directive between two atoms is no whitespace, whatever it
 * holds. Atoms that touch where the line rule reads stay so (see
 * `isInsideStyleRuleStretch`).
 */
function findAddedSpaces(
  source: Source,
  { atoms, rules, writtenGapsBefore }: AtomLayout,
): number[] {
  return atoms
    .slice(1)
    .filter(
      (atom, index) =>
        rules.get(atom.start) === "space" &&
        writtenGapsBefore?.has(atom.start) !== true &&
        ![...textRead(source, atoms[index].end, atom.start)].some(
          isWhitespace,
        ) &&
        !isInsideStyleRuleStretch(source, atoms[index].end, atom.start),
    )
    .map((atom) => atom.start)
}

/** Puts one space before each of the atoms that start at `offsets`. */
function spaceBefore(
  layout: AtomLayout,
  offsets: ReadonlySet<number>,
): AtomLayout {
  const rules = new Map(layout.rules)
  for (const offset of offsets) rules.set(offset, "space")
  return { ...layout, rules }
}

/**
 * Ordinary components use one space except before a colon; the shared hidden
 * protection removes rules at hidden openers (docs/gitgraph.md, Operation
 * spacing, Option colons and Hidden yaml).
 */
function gitgraphGapRules(
  source: Source,
  atoms: readonly Atom[],
): ReadonlyMap<number, GapRule> {
  const rules = new Map<number, GapRule>(
    atoms
      .slice(1)
      .map((atom) => [
        atom.start,
        findTokenStartingAt(source, atom.start)?.value === ":"
          ? "none"
          : "space",
      ]),
  )
  return rules
}
