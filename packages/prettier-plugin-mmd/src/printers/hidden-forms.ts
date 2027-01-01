import type { Node } from "@mmd-toolkit/ast"
import { builders } from "prettier/doc"
import type { AtomLayout } from "./atoms.ts"
import type { BlockRules } from "./blocks.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  holdsIgnoredSemicolon,
  lineStartOf,
  lineEndOf,
  withHiddenFormLines,
} from "./kept-lines.ts"
import { printAsWritten } from "./lines.ts"
import {
  isPrintedCommentLineAtEnd,
  readGap,
  takesSpaceAtLineEnd,
} from "./gap.ts"
import type { Source } from "./source.ts"
import {
  findFirstIndex,
  findDirectiveStartingAt,
  findTriviaBetween,
  isHiddenForm,
  isSeparatorGapCharacter,
  isSpaceOrTab,
  isWhitespace,
  previousRead,
} from "./source.ts"

const { literalline } = builders

/**
 * Hidden body openers and closers share a line with their written neighbors
 * (docs/pie.md and docs/gitgraph.md, Hidden yaml and Hidden directives).
 */
export function findHiddenKeptLines(
  source: Source,
  hidden: readonly Node[],
  semicolonLines: ReadonlySet<number> = findLinesWithOwnSemicolons(source),
): KeptLines {
  return {
    joined: withHiddenFormLines(source, semicolonLines, hidden),
    verbatim: findLinesEndedBySemicolon(source),
    ownIndentation: new Set(),
  }
}

/** The hidden forms of a diagram, by the offsets where they end and start. */
export interface HiddenForms {
  readonly byEnd: ReadonlyMap<number, Node>
  readonly byStart: ReadonlyMap<number, Node>
}

/** Whether text is spaces and tabs only, also when it is empty. */
export function isSpacesAndTabs(text: string): boolean {
  return [...text].every((char) => char === " " || char === "\t")
}

/** Whether something other than hidden forms precedes a form on its line. */
function followsStatement(
  source: Source,
  form: Node,
  forms: ReadonlyMap<number, Node>,
): boolean {
  const from = lineStartOf(source, form.range[0])
  let end = form.range[0]
  while (end > from) {
    const before = forms.get(end)
    if (before !== undefined) end = before.range[0]
    else if (source.text[end - 1] === " " || source.text[end - 1] === "\t")
      end--
    else return true
  }
  return false
}

/**
 * Whether the next line after the one that holds `offset`, comment lines
 * aside, starts a statement: it is not empty and starts no hidden form.
 */
function isBeforeStatement(source: Source, offset: number): boolean {
  let lineEnd = lineEndOf(source, offset)
  while (lineEnd < source.text.length) {
    const start = lineEnd + 1
    lineEnd = lineEndOf(source, start)
    const line = source.text.slice(start, lineEnd).trim()
    if (line.startsWith("%%") && !line.startsWith("%%{")) continue
    return line !== "" && !line.startsWith("%%{") && !line.startsWith("---")
  }
  return false
}

/**
 * Whether the line feed that ends a line reaches mermaid.js: no hidden form
 * stands right before it, and removing comment lines does not take it, which
 * also takes the empty lines before a comment line.
 */
function survives(
  source: Source,
  lineFeed: number,
  forms: ReadonlyMap<number, Node>,
): boolean {
  // mermaid.js removes directives and the ignored `;` before a form takes the
  // line feed.
  if (forms.has(previousRead(source, lineFeed) + 1)) return false
  // The removal of a comment line takes the empty lines before it, also those
  // that the removal of directives leaves empty. So what counts is the first
  // thing from the start of the line that is neither.
  let offset = lineStartOf(source, lineFeed)
  while (offset < source.text.length) {
    const trivia = findTriviaAt(source, offset)
    if (trivia?.type === "Directive") offset = trivia.range[1]
    else if (isWhitespace(source.text[offset])) offset++
    else
      return trivia === undefined || !isPrintedCommentLineAtEnd(source, trivia)
  }
  return true
}

/** Where the comment or directive that ends at `offset` starts. */
function findTriviaEndingAt(
  source: Source,
  offset: number,
): number | undefined {
  const { trivia } = source
  const found =
    trivia[findFirstIndex(trivia, (item) => item.range[1] >= offset)]
  return found?.range[1] === offset ? found.range[0] : undefined
}

/** The comment or directive that starts at `offset`, if any. */
function findTriviaAt(source: Source, offset: number) {
  const { trivia } = source
  const found =
    trivia[findFirstIndex(trivia, (item) => item.range[0] >= offset)]
  return found?.range[0] === offset ? found : undefined
}

/**
 * Whether the spaces and tabs from `start` to `lineFeed`, after a hidden form
 * that ends at `start`, are what ends the statement before them: no earlier
 * line feed ends it, a statement follows, and no line feed without such spaces
 * stands between. Lines of hidden forms, comments, and directives are read
 * through. Of several such places, the first stays.
 */
function endsStatement(
  source: Source,
  start: number,
  lineFeed: number,
  headerEnd: number,
  forms: HiddenForms,
): boolean {
  return (
    followsOpenStatement(source, start, headerEnd, forms) &&
    reachesStatement(source, lineFeed, forms)
  )
}

/**
 * Whether a statement follows `from` with no line feed that reaches mermaid.js
 * between them. A line feed after spaces or tabs that follow a hidden form is
 * read through: where an earlier line feed ends a statement, they are dropped,
 * and the form takes it. Lines of hidden forms, comments, and directives are
 * read through.
 */
function reachesStatement(
  source: Source,
  from: number,
  forms: HiddenForms,
): boolean {
  let offset = from
  while (offset < source.text.length) {
    const after =
      forms.byStart.get(offset)?.range[1] ??
      findTriviaAt(source, offset)?.range[1]
    if (after !== undefined) offset = after
    else if (
      // Any whitespace that ends no line: the printer replaces it, also a
      // no-break space, U+2028, and U+2029.
      isSeparatorGapCharacter(source.text[offset]) ||
      source.ignoredSemicolons.has(offset)
    )
      offset++
    else if (source.text[offset] !== "\n") return true
    else {
      let before = offset
      while (isSpacesAndTabs(source.text[before - 1])) before--
      const isPadded =
        before < offset && forms.byEnd.has(previousRead(source, before) + 1)
      if (!isPadded && survives(source, offset, forms.byEnd)) return false
      offset++
    }
  }
  return false
}

/**
 * Whether a statement stands before `start` that no line feed has ended yet.
 * Lines of hidden forms, comments, and directives are read through.
 */
function followsOpenStatement(
  source: Source,
  start: number,
  headerEnd: number,
  forms: HiddenForms,
): boolean {
  let offset = start
  while (offset > headerEnd) {
    const before =
      forms.byEnd.get(offset)?.range[0] ?? findTriviaEndingAt(source, offset)
    if (before !== undefined) offset = before
    else if (
      isSeparatorGapCharacter(source.text[offset - 1]) ||
      source.ignoredSemicolons.has(offset - 1)
    )
      offset--
    else if (source.text[offset - 1] !== "\n") break
    else if (survives(source, offset - 1, forms.byEnd)) return false
    else offset--
  }
  return offset > headerEnd
}

/** The ends of the forms after a statement, by the line feed that it needs. */
export interface StatementEnds {
  /** After a statement that needs none. */
  readonly free: ReadonlySet<number>
  /** After one that needs it only in the printed form. */
  readonly optional: ReadonlySet<number>
}

/**
 * Preserve consumed LF and closing padding outside hidden ranges, while the
 * ordinary shared block printer still aligns standalone trivia.
 */
export function hiddenBlockRules<Statement extends Node>(
  source: Source,
  hiddenEnds: ReadonlySet<number>,
  forms: HiddenForms,
  { free: freeEnds, optional: optionalEnds }: StatementEnds,
  kept: KeptLines,
  printedEnd: (item: Statement) => number,
  headerHiddenEnds: ReadonlySet<number>,
  headerEnd: number,
): BlockRules<Statement> {
  /**
   * Hidden YAML and directives consume LF outside their ranges; closing
   * padding can instead leave that LF visible. Retain closing padding and
   * exclude the next statement's indentation; ordinary following blank lines
   * use the shared gap reading (docs/pie.md, Blank lines and Hidden yaml;
   * diagrams/pie.md, Hidden YAML and Hidden DIRECTIVE).
   */
  function hiddenGapEnd(
    start: number,
    end: number,
    beforeStatement: boolean,
  ): number | undefined {
    if (!hiddenEnds.has(start)) return undefined
    let stop = end
    if (beforeStatement) {
      while (
        stop > start &&
        (source.text[stop - 1] === " " || source.text[stop - 1] === "\t")
      )
        stop--
    }
    return stop
  }

  /** Only exterior ASCII blank lines use the ordinary blank-line decision. */
  function hasOrdinaryHiddenBreak(start: number, end: number): boolean {
    const text = source.text.slice(start, end)
    return (
      text.includes("\n") &&
      [...text].every((char) => char === " " || char === "\t" || char === "\n")
    )
  }

  /**
   * A statement needs a line feed before the next one, and a form right before
   * a line feed consumes it, so that the closing padding of one form can be
   * what keeps a line feed (`endsStatement`). `freeEnds` are the forms after a
   * statement that needs none. Every other padding is whitespace at the end of
   * a line (docs/compatibility.md, Spaces and tabs after a hidden
   * form).
   */
  function dropsPadding(start: number, padding: string): boolean {
    if (padding.length === 0 || !isSpacesAndTabs(padding)) return false
    const form = forms.byEnd.get(start)
    if (form === undefined) return false
    if (headerHiddenEnds.has(start) || freeEnds.has(start)) return true
    const after = start + padding.length
    if (after >= source.text.length || source.text[after] === "\n")
      return !endsStatement(source, start, after, headerEnd, forms)
    return (
      !followsStatement(source, form, forms.byEnd) ||
      !isBeforeStatement(source, start)
    )
  }

  /**
   * Whether only spaces and tabs stand between `start` and the next statement or
   * the `}` at `end`, or before a comment there, or they and directives before a
   * block comment there, on a line without a `;` that the line rule ignores
   * before `start`. They are whitespace between two things, which rule 1 prints
   * as one space (docs/compatibility.md, Spaces and tabs after a hidden form).
   */
  function isPlainGap(start: number, end: number): boolean {
    if (holdsIgnoredSemicolon(source, lineStartOf(source, start), start))
      return false
    let offset = start
    let followsDirective = false
    for (;;) {
      while (offset < end && isSpaceOrTab(source.text[offset])) offset++
      const directive = findDirectiveStartingAt(source, offset)
      if (directive === undefined) break
      offset = directive.range[1]
      followsDirective = true
    }
    if (
      source.text.startsWith("/*", offset) ||
      source.text.startsWith("(*", offset)
    )
      return true
    return (
      !followsDirective &&
      (offset === end ||
        (source.text.startsWith("%%", offset) &&
          source.text[offset + 2] !== "{"))
    )
  }

  /**
   * Whether only spaces and tabs stand between a form and what follows it on
   * its line. A form holds no line together, so the ordinary lines apply
   * (docs/compatibility.md, Where a hidden form stands).
   */
  function isOpenGap(start: number, end: number): boolean {
    return (
      hiddenEnds.has(start) && isSpacesAndTabs(source.text.slice(start, end))
    )
  }

  return {
    kept,
    printedEnd,
    joiningRegionsPrintedAsWritten: true,
    holdsStatements: () => false,
    isDroppedAtTopLevel: () => false,
    keepsWhitespaceLineAfterComment: false,
    keepsDirectiveLinesUnindented: false,
    // A hidden form keeps its closing line joined; comments on that line
    // still retain their trailing text (docs/pie.md, Comments).
    keepsTrailingWhitespaceInKeptTrivia: true,
    // A form with only whitespace after it on its line ends that line, so the
    // same gap rule receives single-line and multiline boundaries.
    diagramLineEnd: (offset) =>
      hiddenEnds.has(offset) &&
      source.text.slice(offset, lineEndOf(source, offset)).trim() === ""
        ? offset
        : undefined,
    keptInlineGapEnd: (start, end) =>
      hiddenEnds.has(start) && !isPlainGap(start, end)
        ? lineEndOf(source, start)
        : start,
    splitsClosingAfter: (start, end) =>
      hiddenEnds.has(start) && isPlainGap(start, end),
    keptGapEnd: (start, end, beforeStatement) => {
      if (findTriviaBetween(source, start, end).length > 0) return undefined
      if (beforeStatement && isOpenGap(start, end)) return undefined
      const stop = hiddenGapEnd(start, end, beforeStatement)
      return stop === undefined ||
        hasOrdinaryHiddenBreak(start, stop) ||
        dropsPadding(start, source.text.slice(start, stop))
        ? undefined
        : stop
    },
    triviaLineBreak: (start, end, terminal) => {
      if (!terminal && isOpenGap(start, end)) return undefined
      const stop = hiddenGapEnd(start, end, !terminal)
      if (stop === undefined) {
        // A kept line can extend past the form over a `;` and directives.
        // Once the printer drops trailing blanks and mermaid.js removes
        // those marks, the form takes the first LF. Keep the spare one
        // between statements (docs/pie.md, Blank lines).
        let lineFeed = start
        while (isSpaceOrTab(source.text[lineFeed])) lineFeed++
        if (terminal || source.text[lineFeed] !== "\n") return undefined
        let tail = lineFeed
        while (isSpaceOrTab(source.text[tail - 1])) tail--
        const formEnd = previousRead(source, tail) + 1
        if (
          formEnd === tail ||
          !hiddenEnds.has(formEnd) ||
          headerHiddenEnds.has(formEnd) ||
          freeEnds.has(formEnd) ||
          source.text.slice(start, end).trim() !== ""
        )
          return undefined
        const { blankAfter } = readGap(source, start, end, false)
        // Where nothing else ends a statement that needs a line feed, spaces or
        // tabs after the marks keep this one from the form, so they stay
        // (docs/compatibility.md, Spaces and tabs after a hidden form).
        if (
          tail < lineFeed &&
          !optionalEnds.has(formEnd) &&
          followsOpenStatement(source, formEnd, headerEnd, forms) &&
          reachesStatement(source, lineFeed + 1, forms)
        ) {
          const padding = source.text.slice(start, lineFeed)
          return blankAfter
            ? [padding, literalline, literalline]
            : [padding, literalline]
        }
        return blankAfter && lineFeed === start
          ? [builders.trim, literalline, literalline]
          : undefined
      }
      if (!hasOrdinaryHiddenBreak(start, stop))
        return dropsPadding(start, source.text.slice(start, stop))
          ? []
          : printAsWritten(source, start, stop)
      const gap = readGap(source, start, stop, false)
      const firstBreak = source.text.indexOf("\n", start)
      // The shared gap decision leaves at most one blank line. A spare LF
      // is needed after a statement even on the header's line. Only the
      // header's own hidden forms and EOF use the ordinary edge break.
      // Literal breaks retain the closer's padding; the block supplies the
      // next indentation
      // (docs/pie.md, docs/gitgraph.md, docs/info.md and docs/packet.md,
      // Blank lines).
      const breaks =
        !terminal && !headerHiddenEnds.has(start) && gap.blankAfter
          ? [literalline, literalline]
          : [literalline]
      // The shared terminal path adds LF to input that does not end in LF.
      if (terminal && !source.text.endsWith("\n")) breaks.pop()
      return dropsPadding(start, source.text.slice(start, firstBreak))
        ? breaks
        : [printAsWritten(source, start, firstBreak), ...breaks]
    },
  }
}

/**
 * Whether a hidden form touches what stands before it and ends its line, where
 * one space stands before it (docs/printed-form.md, The whitespace beside a
 * mark).
 */
export function needsSpaceBefore(source: Source, item: Node): boolean {
  return isHiddenForm(item) && takesSpaceAtLineEnd(source, item)
}

/**
 * A hidden token consumes LF outside its node range; moving or trimming that
 * gap can reject input. Hidden openers keep authored contact instead of an
 * ordinary spacing rule (diagrams/pie.md and diagrams/gitgraph.md, Hidden YAML
 * and Hidden DIRECTIVE; docs/pie.md and docs/gitgraph.md, Hidden yaml). With
 * `indentsContinuations`, the indentation of a new line after a form is that of
 * a continuation line.
 */
export function protectHiddenGaps(
  source: Source,
  layout: AtomLayout,
  hidden: readonly Node[],
  indentsContinuations = false,
): AtomLayout {
  const rules = new Map(layout.rules)
  const writtenGapsBefore = new Set<number>()
  const textGapsBefore = new Set(layout.textGapsBefore)
  const continuationGapsBefore = new Set<number>()
  // The forms after the last atom that is no hidden form follow the statement.
  const forms = new Set(hidden.map((item) => item.range[0]))
  const statementEnd =
    layout.atoms.findLast((atom) => !forms.has(atom.start))?.start ?? -1
  for (const item of hidden) {
    rules.delete(item.range[0])
    if (needsSpaceBefore(source, item)) rules.set(item.range[0], "space")
    const next =
      layout.atoms[
        findFirstIndex(layout.atoms, (atom) => atom.start >= item.range[1])
      ]
    if (next !== undefined) {
      writtenGapsBefore.add(next.start)
      // A run of spaces and tabs is one space, on the same side of the form.
      textGapsBefore.add(next.start)
      // An atom that starts with its indentation is a line kept as written.
      if (
        indentsContinuations &&
        next.start <= statementEnd &&
        !isSpaceOrTab(source.text[next.start])
      )
        continuationGapsBefore.add(next.start)
    }
  }
  return {
    ...layout,
    rules,
    writtenGapsBefore,
    textGapsBefore,
    continuationGapsBefore,
  }
}
