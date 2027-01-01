import type { AstPath, Doc, ParserOptions } from "prettier"
import type { MindmapDiagram, MindmapNode, Range } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import { printAtoms } from "./atoms.ts"
import type { BlockRules } from "./blocks.ts"
import { openingLine, printBlock, printDiagramBlock } from "./blocks.ts"
import { expectToken, isLineBreak, layoutKeywordHeader } from "./layout.ts"
import { findTouchingCommentSpaces } from "./kept-comment-space.ts"
import { findMindmapKeptLines } from "./mindmap-kept-lines.ts"
import { findCommentEndInLine } from "./indentation-lines.ts"
import type { MindmapLine } from "./mindmap-layout.ts"
import {
  findIndentationSteps,
  findLeadingDirectiveRun,
  findLeadingDirectiveRuns,
  findMindmapPrintedEnd,
  flattenMindmap,
  layoutMindmapLine,
} from "./mindmap-layout.ts"
import { holdsJoiningRegion, lineStartOf } from "./kept-lines.ts"
import { isPathOfType } from "./paths.ts"
import { indentationOf, significantIndentationOf } from "./lines.ts"
import type { Source } from "./source.ts"
import { findTokenStartingAt, findTriviaBetween } from "./source.ts"

/**
 * Prints the body of a mindmap and the nodes below it, to the end of the text
 * (docs/mindmap.md).
 *
 * The indentation of a node is the level of the node in the Db, so the width of
 * a step between a node and its children is kept as written, in characters, but
 * for children that have no node below them (see `findIndentationSteps`). The
 * root stands one level deeper than the header, as the statements of every
 * diagram type do, and each other line stands as many characters deeper than
 * the root as it was written; the characters are those of the options, a space
 * or a tab. An icon or a class line stands at the column of its node. The tree
 * nests the nodes, but the lines are printed in source order, one after the
 * other, so comments, directives, and empty lines between them are handled as
 * in any block (see `printBlock`).
 */
export function printMindmap(
  path: AstPath<MermaidAst>,
  options: ParserOptions<MermaidAst>,
  _print: (path: AstPath<MermaidAst>) => Doc,
  source: Source,
): Doc {
  if (!isPathOfType(path, "MindmapDiagram")) {
    throw new Error(
      `prettier-plugin-mmd: ${path.node.type} is no node of a mindmap that is printed on its own`,
    )
  }
  const diagram = path.node
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const lines = flattenMindmap(diagram)
  const block = printBlock(
    lines.map((line) => printLine(source, options, line)),
    source,
    {
      statements: lines,
      start: keyword.range[1],
      end: source.text.length,
      isTopLevel: true,
    },
    lineBlockRules(source, options, diagram),
  )
  const header = openingLine(
    printAtoms(source, layoutKeywordHeader(source, keyword), {
      statement: "",
      continuation: significantIndentationOf(options, 1),
    }).doc,
    block,
    false,
  )
  return printDiagramBlock(source, header, block, options)
}

/** Prints a line of a mindmap: its text as written. */
function printLine(
  source: Source,
  options: ParserOptions<MermaidAst>,
  line: MindmapLine,
): Doc {
  return printAtoms(source, layoutMindmapLine(source, line), {
    statement: significantIndentationOf(options, 1),
    continuation: significantIndentationOf(options, 2),
  }).doc
}

/**
 * The whitespace before each directive that stands on the header line, which
 * ends at `offset` with the keyword, where the root leaves that line past a
 * comment region that joins it: the directives stay there and touch the
 * keyword, since mermaid.js rejects a header line that ends with whitespace
 * once they are left out (docs/mindmap.md, Root on header line).
 */
function findSpacesBeforeDirectives(
  source: Source,
  offset: number,
  root: MindmapNode,
): readonly Range[] {
  const spaces: Range[] = []
  let end = offset
  for (const item of findTriviaBetween(source, offset, root.range[0])) {
    const space = source.text.slice(end, item.range[0])
    if (item.type !== "Directive" || [...space].some(isLineBreak)) break
    spaces.push([end, item.range[0]])
    end = item.range[1]
  }
  return spaces
}

/**
 * The block rules of the lines of a mindmap (see `BlockRules`): no line holds
 * others or is dropped, and each stands deeper than the block by the width of
 * its step beyond the root, written in the indentation character of the
 * options. A diagram comment takes the rest of its line and no line break, so
 * no line of only whitespace is kept after one (docs/mindmap.md, Comments).
 *
 * The whitespace after a directive at the start of a line counts as the
 * indentation of the node, and the line is printed as written from the
 * directive; the whitespace before the directive is what makes the indentation
 * the width of the step. When the whitespace after the directive is wider than
 * the root's level and the step together, every line stands deeper by the
 * difference, so that the root stands at a column that no step is narrower
 * than. An icon or a class line, whose indentation mermaid.js does not read,
 * starts at the first column instead.
 */
function lineBlockRules(
  source: Source,
  options: ParserOptions<MermaidAst>,
  diagram: MindmapDiagram,
): BlockRules<MindmapLine> {
  const steps = findIndentationSteps(
    source,
    diagram,
    significantIndentationOf(options, 1).length,
  )
  const character = options.useTabs ? "\t" : " "
  const rootWidth = significantIndentationOf(options, 1).length
  // The shared block already supplies Prettier's configured indentation.
  // Supply only the missing part of the significant root level here.
  const rootPadding = rootWidth - indentationOf(options, 1).length

  /** The step of a line beyond the root, in characters. */
  function stepOf(line: MindmapLine): number {
    return steps.get(line) ?? 0
  }

  /** How much deeper every line stands for the directives before a node. */
  function shiftOf(runs: ReturnType<typeof findLeadingDirectiveRuns>): number {
    let shift = 0
    for (const [line, run] of runs) {
      // The indentation of an icon or a class line is no part of the Db.
      if (line.type !== "MindmapNode") continue
      shift = Math.max(shift, run.whitespaceAfter - rootWidth - stepOf(line))
    }
    return shift
  }

  const writtenRuns = findLeadingDirectiveRuns(source)
  // A root on the header line is printed on a line of its own, also where the
  // line of the header is kept (docs/mindmap.md, Root on header line). One
  // after a directive is a line that starts with a directive too: its line of
  // the diagram starts after the keyword, so it takes the indentation of such a
  // line.
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  const { root } = diagram
  const rootRun = root === null ? undefined : writtenRuns.get(root)
  // A directive before the root may hold line breaks, and then the root itself
  // starts on a later line of the source.
  const rootStart = rootRun?.start ?? diagram.root?.range[0]
  const isRootOnHeaderLine =
    rootStart !== undefined &&
    lineStartOf(source, rootStart) === lineStartOf(source, diagram.range[0])
  // A comment region can join the header line to the lines after it, and such a
  // line is kept as written (docs/mindmap.md, Root on header line). The root
  // stays on it unless the nodes below would then not keep their steps beyond
  // the root: unless some stand there and the root does not already have the
  // indentation that the printer gives it, as it is written and as the line
  // prints it.
  const joinedRoot =
    root !== null && holdsJoiningRegion(source, keyword.range[1], root.range[1])
      ? root
      : null
  const movesRoot =
    isRootOnHeaderLine &&
    !(
      joinedRoot !== null &&
      (joinedRoot.children.length === 0 ||
        (joinedRoot.indent === rootWidth + shiftOf(writtenRuns) &&
          (rootRun?.widening ?? 0) === 0))
    )
  // A root that leaves the header line starts its printed line, so its
  // directives are spaced there as those of any line.
  const leadingRuns =
    movesRoot && root !== null && rootRun !== undefined
      ? new Map(writtenRuns).set(
          root,
          findLeadingDirectiveRun(source, root, true)!,
        )
      : writtenRuns
  const shift = shiftOf(leadingRuns)
  const rootLineStart =
    movesRoot && rootRun !== undefined ? keyword.range[1] : undefined
  const omittedRanges =
    movesRoot && joinedRoot !== null
      ? findSpacesBeforeDirectives(source, keyword.range[1], joinedRoot)
      : undefined
  return {
    keepsOpeningLine: !movesRoot,
    omittedRanges,
    kept: findMindmapKeptLines(source),
    printedEnd: findMindmapPrintedEnd,
    lineEndStatementOf: (line) => line,
    writtenReplacements: (line) => {
      const run = leadingRuns.get(line)
      // The whitespace after a leading directive is indentation, save one
      // character that is all that stands between two directives, which is a
      // space as between two comments (docs/mindmap.md, Directives).
      const indentation = (run?.indentationCharacters ?? []).map(
        ({ offset, separatesDirectives }) => ({
          range: [offset, offset + 1] as Range,
          text: separatesDirectives ? " " : character,
        }),
      )
      return [
        ...[...(run?.replacements ?? []), ...indentation].toSorted(
          (a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1],
        ),
        ...findTouchingCommentSpaces(source, findMindmapPrintedEnd(line)),
      ]
    },
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    extraIndentationOf: (line) =>
      character.repeat(rootPadding + stepOf(line) + shift),
    keptIndentationOf: (line) =>
      character.repeat(
        Math.max(
          0,
          rootWidth +
            shift +
            stepOf(line) -
            (leadingRuns.get(line)?.whitespaceAfter ?? 0),
        ),
      ),
    // A line that starts with a directive starts there, not at its text, so
    // that the directive stays with the line.
    printedStart: (line) => leadingRuns.get(line)?.start ?? line.range[0],
    // Comment-ending separators start node lines even inside a kept LF line
    // (docs/mindmap.md, Line separators).
    diagramLineEnd: (offset) =>
      offset === rootLineStart ? offset : findCommentEndInLine(source, offset),
  }
}
