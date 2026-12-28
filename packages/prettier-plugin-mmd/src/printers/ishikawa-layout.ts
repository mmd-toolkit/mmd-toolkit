import type {
  IshikawaDiagram,
  IshikawaNode,
  Node,
  Range,
} from "@mmd-toolkit/ast"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import {
  findLeadingDirectives,
  findNodeLineStart,
  findNodeLineTextStart,
  isCommentEnd,
} from "./indentation-lines.ts"
import type { LeadingDirectives } from "./indentation-lines.ts"
import { isLineBreak, keptAsWritten, replaceInAtoms } from "./layout.ts"
import type { TextEdit } from "./layout.ts"
import { collectLineEndEdits, trimmedTextEnd } from "./statement-rules.ts"
import {
  appendSemicolonTail,
  findSemicolonTail,
  collapseRunsAroundDirectives,
} from "./text-runs.ts"
import type { Source } from "./source.ts"
import {
  findTriviaBetween,
  isSpaceOrTab,
  isWhitespace,
  textRead,
} from "./source.ts"

/** All Ishikawa values are literals, including numbers and apparent strings. */
export const ishikawaValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "IshikawaLiteral",
])

/** A node's own text, with its depth taken directly from AST nesting. */
export interface IshikawaLine {
  readonly range: Range
  readonly depth: number
  /**
   * The whitespace written before the node on its physical line, or null for
   * a root that stands on the line of the header.
   */
  readonly indentation: string | null
  /**
   * The number of whitespace characters before the node on its physical line,
   * also the ones after a directive, which mermaid.js removes first. For a
   * root on the line of the header, the ones between the header and its text.
   */
  readonly column: number
  readonly separatorWidth: 0 | 1
  /**
   * Whether comment lines join the line of the node to that separator, which
   * stays then.
   */
  readonly joinsSeparator: boolean
  readonly leading: LeadingDirectives | null
  /** A root-touching directive keeps this line with the header. */
  readonly keepsHeaderGroup: boolean
}

/**
 * Visits the written tree in source order. No source indentation is interpreted
 * again: the AST already records clamping and nearest-smaller parenting
 * (diagrams/ishikawa.md, Indentation and parents; docs/ishikawa.md, Indentation).
 */
export function ishikawaLines(
  source: Source,
  diagram: IshikawaDiagram,
  headerEnd: number,
): IshikawaLine[] {
  const lines: IshikawaLine[] = []

  /** Adds a node's own literal before its children. */
  function add(node: IshikawaNode, depth: number): void {
    const textStart = node.text.range[0]
    const start = Math.max(headerEnd, findNodeLineStart(source, textStart))
    // The comment lines that join lines from the separator that starts this
    // line are not part of it.
    const own = Math.max(headerEnd, findNodeLineTextStart(source, textStart))
    let content = own
    while (content < textStart && isWhitespace(source.text[content])) content++
    const indentation =
      start === headerEnd ? null : source.text.slice(own, content)
    let leading = findLeadingDirectives(source, content, textStart)
    // A root on the line of the header has the whitespace between the header
    // and its text as its indentation.
    const column = [...textRead(source, start, textStart)].filter(
      isWhitespace,
    ).length
    let keepsHeaderGroup = false
    if (start === headerEnd) {
      // A header-attached prefix stays with the header. Once whitespace
      // separates a directive from that prefix, the remaining directives move
      // with a separated root and their gaps count as its indentation (I7/I8).
      // A directive touching the root instead keeps the whole header group
      // (diagrams/ishikawa.md, Directives; docs/ishikawa.md, Standalone directives).
      const directives = leading.directives
      keepsHeaderGroup = directives.at(-1)?.[1] === textStart
      content = textStart
      if (!keepsHeaderGroup) {
        let previousEnd = headerEnd
        for (const range of directives) {
          if (range[0] > previousEnd) {
            content = range[0]
            break
          }
          previousEnd = range[1]
        }
      }
      leading = findLeadingDirectives(source, content, textStart)
    }
    lines.push({
      range: [content, node.text.range[1]],
      depth,
      indentation,
      column,
      separatorWidth: isCommentEnd(source, start) ? 1 : 0,
      joinsSeparator: isCommentEnd(source, start) && own > start,
      leading: leading.directives.length === 0 ? null : leading,
      keepsHeaderGroup,
    })
    for (const child of node.children) add(child, depth + 1)
  }

  if (diagram.root !== null) add(diagram.root, 1)
  return lines
}

/**
 * Literals retain embedded regions and every physical continuation column. The
 * spaces and tabs at the end of a literal are left out: mermaid.js trims the
 * literal, so the Db and the figure are the same without them
 * (docs/ishikawa.md, Trailing whitespace).
 */
export function layoutIshikawaLine(
  source: Source,
  line: IshikawaLine,
): AtomLayout {
  const start = line.leading?.textStart ?? line.range[0]
  // Any whitespace at the end of the text goes, since mermaid.js trims a
  // literal, but for a U+2028 or U+2029 that a comment follows, also after
  // other whitespace: it starts the line of the comment. The line is laid out
  // as it is without them.

  /** Whether a comment follows the whitespace of the line at `offset`. */
  function commentFollows(offset: number): boolean {
    let next = offset
    while (
      next < source.text.length &&
      isWhitespace(source.text[next]) &&
      !isLineBreak(source.text[next])
    )
      next++
    return source.text.startsWith("%%", next)
  }

  /** Where the text at `[start, end)` ends without what goes at its end. */
  function endWithoutWhitespace(end: number): number {
    // The gap before a directive that follows is that of the directive.
    if (
      source.root.directives.some((directive) => directive.range[0] === end)
    ) {
      return end
    }
    const commented = commentFollows(end)

    /** Whether a character at the end of the text is left out. */
    function goes(character: string): boolean {
      return isWhitespace(character) && !(commented && isLineBreak(character))
    }

    let position = end
    while (position > start + 1 && goes(source.text[position - 1])) position--
    return position
  }

  // The `;` that the line rule ignores and that ends the literal, with the
  // directives and blanks after it, is what follows the text. The tree holds it
  // in the literal where whitespace follows the last directive and leaves it out
  // where nothing does, and the text is printed as it is in the second case, so
  // that the line is printed the same with and without the whitespace at its end
  // (docs/compatibility.md, Lines that hold a `;`).
  const tail = findSemicolonTail(source, [
    start,
    endWithoutWhitespace(line.range[1]),
  ])
  const textRangeEnd = endWithoutWhitespace(tail?.semicolon ?? line.range[1])
  const textEnd = trimmedTextEnd(source, start, textRangeEnd, isSpaceOrTab)
  let end = textEnd.end
  const atoms: Atom[] = []
  const lineEnd = collectLineEndEdits(
    source,
    [start, end],
    {
      runs: "collapsedWithoutLeadingDirectives",
      gapBeforePlace: "likeRuns",
      isDroppedAtLineEnd: isWhitespace,
    },
    textRangeEnd,
  )
  // The runs beside a directive inside the literal, but for those that the
  // edits of the end of the line print.
  const innerEdits = collapseRunsAroundDirectives(source, start, end)

  /** The edits inside the literal that overlap none of the given edits. */
  function apartFrom(edits: readonly TextEdit[]): TextEdit[] {
    return innerEdits.filter((inner) =>
      edits.every(
        (edit) =>
          inner.range[1] <= edit.range[0] || edit.range[1] <= inner.range[0],
      ),
    )
  }

  if (lineEnd !== null) {
    // The literal ends with directives, which are printed as at the end of a
    // line, with the whitespace before them as the same literal has when the
    // directives stand after it: one space each (docs/ishikawa.md, Trailing
    // whitespace). A directive that holds a line break or a `;` is one of
    // them: the literal ends before it where no whitespace follows it.
    atoms.push({ start, end: textRangeEnd })
    replaceInAtoms(source, atoms, [...lineEnd, ...apartFrom(lineEnd)])
  } else {
    // The gap before a directive that follows the literal is that of the
    // directive, so the literal keeps its end there, and the gap is part of its
    // atom: it is printed as the runs of the literal are, which the rule of the
    // texts makes one space and leaves as written for a literal that stays as
    // written (see `staysAsWritten`). A literal that stays as written and ends
    // with a place after a `;` comes here too: `collectLineEndEdits` leaves it,
    // with `gapBeforePlace: "likeRuns"`, to this branch (`directiveFollows`).
    const directiveFollows = findTriviaBetween(source, end, end + 1).some(
      (item) => item.type === "Directive" && item.range[0] === end,
    )
    if (!directiveFollows) {
      while (end > start + 1 && isSpaceOrTab(source.text[end - 1])) end--
    }
    atoms.push({
      start,
      end: textEnd.trailingBlanks === null ? end : textRangeEnd,
    })
    const edits: TextEdit[] = []
    if (end < textEnd.end)
      edits.push({ range: [end, textEnd.end], replacement: "" })
    if (textEnd.trailingBlanks !== null)
      edits.push({ range: textEnd.trailingBlanks, replacement: "" })
    replaceInAtoms(source, atoms, [...edits, ...apartFrom(edits)])
  }
  if (tail === null) return { ...keptAsWritten(start, line.range[1]), atoms }
  const rules = new Map<number, GapRule>()
  appendSemicolonTail(source, atoms, rules, tail)
  return { ...keptAsWritten(start, line.range[1]), atoms, rules }
}

/**
 * Whether 11.13.0, the one version that counts that takes the levels from the
 * column of the root, reads the tree of the specification from the whitespace
 * written before the nodes: a node stands as many columns deep as it is right
 * of the root, one at least, under the nearest node before it that is less
 * deep. A root on the line of the header has the whitespace between the header
 * and its text as its column. Where the version reads another tree, printing
 * the nodes by depth would change what it draws, so the printer keeps the
 * written indentation then (docs/ishikawa.md, Indentation;
 * docs/compatibility.md, Forms kept for versions of mermaid.js that count). A
 * node that follows a comment-ending separator on its line is left to the
 * ordinary rules: the separator is a whitespace character in the count of one
 * reading and not in the other. A root that follows one leaves the whole
 * diagram to them, because no version that counts draws such a diagram.
 */
export function indentationShowsTree(lines: readonly IshikawaLine[]): boolean {
  // Every version that counts rejects a root that follows a comment-ending
  // separator, so the indentation of such a diagram decides no drawing.
  if (lines.some((line) => line.depth === 1 && line.separatorWidth !== 0))
    return true
  const [root, ...nodes] = lines
  const levels = [0]
  for (const line of nodes) {
    const level = Math.max(line.column - root.column, 1)
    while (levels.length > 1 && levels[levels.length - 1] >= level) {
      levels.pop()
    }
    if (line.separatorWidth !== 0) {
      // Left to the ordinary rules: it stands at its depth for the lines
      // after it, and decides nothing about the lines before it.
      levels.length = Math.min(levels.length, line.depth - 1)
      while (levels.length < line.depth - 1) levels.push(levels.at(-1) ?? 0)
    } else if (levels.length + 1 !== line.depth) return false
    levels.push(level)
  }
  return true
}
