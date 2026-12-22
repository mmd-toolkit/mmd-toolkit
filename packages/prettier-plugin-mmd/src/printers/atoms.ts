import type { Doc } from "prettier"
import type { Range } from "@mmd-toolkit/ast"
import { builders } from "prettier/doc"
import { endsWithSpaceOrTab, printAbsentItems, readGap } from "./gap.ts"
import {
  findKeptBreaks,
  gapKeepsLineBreak,
  isInsideStyleRuleStretch,
} from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import type { Line } from "./lines.ts"
import {
  lineBreakBetween,
  printAsWritten,
  printTextGap,
  withLeading,
  withTrailing,
} from "./lines.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab } from "./source.ts"
import { mergeRespelledAtoms } from "./spelling.ts"
import { collapseTextAtoms } from "./text-runs.ts"

const { indent } = builders

/**
 * A source range printed as one piece: a token, a value (such as an id or a
 * label), or a stretch that must keep its exact text (such as a list of styles).
 * A structural range can instead carry its planned layout.
 */
export interface Atom {
  readonly start: number
  readonly end: number
  /** A planned layout, including an explicitly permitted data-margin change. */
  readonly doc?: Doc
  /**
   * The edits that `doc` prints in place of ranges of the source, in source
   * order, where the layout is the written text with them (see
   * `replaceInAtoms`).
   */
  readonly edits?: readonly TextEdit[]
  /** Indentation before a later-line atom; empty when its range owns it. */
  readonly writtenIndentation?: string
  /** Alignment of a later-line atom and its preceding own-line trivia. */
  readonly statementPadding?: string
  /**
   * The whole text of a segment up to a `;` that the line rule keeps, which
   * the printer leaves as written so that no `;` that mermaid.js ignores
   * changes (see `protectWholePrefixes`): no rule prints a run in it as one
   * space, also where the segment lies inside a text of the slots, after a
   * U+2028 or U+2029.
   */
  readonly protectedPrefix?: true
}

/**
 * How the whitespace before an atom is printed when the source has no line
 * break and no comment or directive there: one space, or none. Without a
 * rule, one space where the source has whitespace, none where it has none.
 * `"single"` is one space in all, whatever stands in the gap: where directives
 * stand in it, the space stands before them and they touch what follows, so
 * that the gap without them holds that one whitespace character. It is the rule
 * of the gaps where the form with a space after the directive is rejected or
 * is drawn as something else, since mermaid.js removes the directive and reads
 * the whitespace on both sides together: a unit that the lexer reads with
 * exactly one whitespace character (the name of a quadrant `classDef`, the node
 * after the label of a link of an agentflow diagram), the value of a Gantt
 * `tickInterval` and `todayMarker`, and the name of a section of a Gantt chart,
 * a user journey, and a timeline, which mermaid.js compares. It is also the
 * rule of the end of the period of a timeline before its colon, where a colon
 * takes no space before it (docs/compatibility.md, Directives between tokens).
 * `"after"` is none where nothing stands in the gap, and where directives stand
 * in it, they touch what stands before them and have one space after them: the
 * gap before the label of a shape or of a link in a graph, which touches the
 * bracket or the bar before it, as Prettier prints a comment after an opening
 * bracket (docs/flowchart.md, Directives).
 */
export type GapRule = "space" | "none" | "single" | "after"

/**
 * How a line break in a gap that holds nothing but whitespace is printed:
 * kept, or joined into the line, as whitespace on one line is (see
 * `printAtoms`).
 */
export type LineBreakRule = "kept" | "joined"

/** The atoms of a statement in source order, and the rules for their gaps. */
export interface AtomLayout {
  /**
   * Structural forms replaced by the caller's planned drawing, never values.
   * They are disjoint and in source order: `readGap` searches them (see its
   * `omitted` option).
   */
  readonly omittedRanges?: readonly Range[]
  /**
   * The atoms, in the order of their starts: `hasExactAtom` and
   * `protectHiddenGaps` search them by start.
   */
  readonly atoms: readonly Atom[]
  /** Rules by the start of the atom after the gap. */
  readonly rules: ReadonlyMap<number, GapRule>
  /**
   * The starts of the atoms whose line, when the source breaks the line
   * before them, starts at the indentation of the statement rather than one
   * level deeper, such as the `}` that closes an `accDescr` block.
   */
  readonly outdented: ReadonlySet<number>
  /**
   * How the line breaks between atoms are printed. A layout whose line
   * breaks are joined has none in a gap that holds a comment or a
   * directive: such a statement is laid out as one atom, kept as written.
   */
  readonly lineBreaks: LineBreakRule
  /**
   * The starts of the atoms whose gap before them is joined into the line
   * although the layout keeps its line breaks, as for the text that starts on
   * the line after the `:` of an event in a timeline, where the line break is
   * the one whitespace character that the lexer reads after the colon. Such a
   * gap holds no comment and no directive, as for a layout that joins its line
   * breaks. It also normalizes a Unicode separator in such a gap, as the
   * consumed separator of a title. Without it, no gap is joined.
   */
  readonly joinedBefore?: ReadonlySet<number>
  /** Gaps that retain every blank line while their items and tokens align. */
  readonly keptBreaksBefore?: ReadonlySet<number>
  /** Exact gaps after hidden forms, including a consumed LF outside the node. */
  readonly writtenGapsBefore?: ReadonlySet<number>
  /**
   * The starts of the atoms whose gap before them, where it holds whitespace
   * only and no line break, is part of text that a version of mermaid.js draws
   * as it is: each run of spaces and tabs is one space and every other
   * whitespace character stays (`printTextGap`). Other gaps follow the
   * ordinary rules.
   */
  readonly textGapsBefore?: ReadonlySet<number>
  /** Align these atoms after retained hidden LF, outside the hidden source. */
  readonly alignedGapsBefore?: ReadonlySet<number>
  /**
   * Whether a line that a comment region joins to the line before it starts at
   * the first column, as written, and not at the indentation of the trivia: the
   * whitespace before it is part of the text that the line before it ends
   * with, as for the later event of a period in a timeline, which the printer
   * does not add to.
   */
  readonly keepsJoinedLinesFlush?: boolean
}

/** Where the lines of a statement start. */
export interface StatementIndentation {
  /** Explicit trivia columns when indentation itself is grammar. */
  readonly trivia?: string
  /** The indentation of the statement's first line. */
  readonly statement: string
  /** The indentation of its later lines, one level deeper. */
  readonly continuation: string
}

/** A printed statement, and whether its last line ends with whitespace to keep. */
export interface PrintedAtoms {
  readonly doc: Doc
  readonly endsWithWhitespace: boolean
}

/**
 * Prints atoms with the gaps between them.
 *
 * Within a line, a run of whitespace becomes one space, or what the gap's
 * rule says. Comments and directives in a gap are printed as written, with
 * the spacing of the source around them. Where the source breaks the line
 * inside the statement, the line stays broken, and every later line of the
 * statement starts one level deeper, except the lines of the layout's
 * outdented atoms; runs of empty lines become one. An atom's written
 * indentation or statement-relative padding overrides that level. When the
 * layout joins line breaks, or joins
 * the one before an atom (`joinedBefore`), such a line break is printed as
 * whitespace on one line is.
 */
export function printAtoms(
  source: Source,
  layout: AtomLayout,
  indentation: StatementIndentation,
): PrintedAtoms {
  const lines: StatementLine[] = []
  let current: Doc[] = []
  let currentBlank = false
  let currentEndsWithWhitespace = false
  let currentOutdented = false
  let currentWrittenIndentation: string | undefined,
    currentWrittenBreak: Doc | undefined,
    previous: Atom | undefined

  /** Ends the current line and starts a new one. */
  function breakCurrentLine(
    blankBefore: boolean,
    outdented: boolean,
    writtenIndentation?: string,
  ): void {
    lines.push({
      doc: current,
      blankBefore: currentBlank,
      endsWithWhitespace: currentEndsWithWhitespace,
      outdented: currentOutdented,
      ...(currentWrittenIndentation === undefined
        ? {}
        : { writtenIndentation: currentWrittenIndentation }),
      ...(currentWrittenBreak === undefined
        ? {}
        : { writtenBreakBefore: currentWrittenBreak }),
    })
    current = []
    currentBlank = blankBefore
    currentEndsWithWhitespace = false
    currentOutdented = outdented
    currentWrittenIndentation = writtenIndentation
    currentWrittenBreak = undefined
  }

  // A layout that joins its line breaks keeps the ones that cannot go: the
  // statement is not kept whole for them (see `findKeptBreaks`).
  const keptBreaks: ReadonlySet<number> =
    layout.lineBreaks === "joined" && layout.atoms.length > 0
      ? findKeptBreaks(source, layout.atoms[0].start, layout.atoms.at(-1)!.end)
      : new Set()

  // The runs of spaces and tabs inside a text are drawn as one space.
  for (const atom of collapseTextAtoms(
    source,
    mergeRespelledAtoms(source, layout.atoms),
  )) {
    const text = source.text.slice(atom.start, atom.end)
    const alignedIndentation =
      atom.statementPadding === undefined
        ? undefined
        : indentation.statement + atom.statementPadding
    if (previous !== undefined) {
      if (layout.writtenGapsBefore?.has(atom.start) === true) {
        // An explicitly aligned atom after a hidden form keeps the consumed
        // LF and closer padding, while its new line uses the statement depth
        // (docs/cynefin.md, Hidden forms). Other hidden gaps remain exact.
        const lastBreak = source.text.lastIndexOf("\n", atom.start - 1)
        if (
          layout.alignedGapsBefore?.has(atom.start) === true &&
          lastBreak >= previous.end &&
          [...source.text.slice(lastBreak + 1, atom.start)].every(
            (character) => character === " " || character === "\t",
          )
        ) {
          current.push(
            printAsWritten(source, previous.end, lastBreak + 1),
            indentation.statement,
          )
        } else current.push(printAsWritten(source, previous.end, atom.start))
        current.push(atom.doc ?? printAsWritten(source, atom.start, atom.end))
        currentEndsWithWhitespace = endsWithSpaceOrTab(text)
        previous = atom
        continue
      }
      const textGap =
        layout.textGapsBefore?.has(atom.start) === true
          ? printTextGap(source, previous.end, atom.start)
          : null
      if (textGap !== null) {
        current.push(
          textGap,
          atom.doc ?? printAsWritten(source, atom.start, atom.end),
        )
        currentEndsWithWhitespace = endsWithSpaceOrTab(text)
        previous = atom
        continue
      }
      if (
        layout.keepsJoinedLinesFlush === true &&
        startsAfterRemovedLineFeed(source, previous.end, atom.start)
      ) {
        // The whitespace between a comment line that joins lines and the atom
        // after it is part of the text that the line before it ends with.
        current.push(
          printAsWritten(source, previous.end, atom.start),
          atom.doc ?? printAsWritten(source, atom.start, atom.end),
        )
        currentEndsWithWhitespace = endsWithSpaceOrTab(text)
        previous = atom
        continue
      }
      const gap = readGap(source, previous.end, atom.start, true, {
        omitted: layout.omittedRanges,
      })
      if (
        gap.breaksLine &&
        (layout.lineBreaks === "joined" ||
          layout.joinedBefore?.has(atom.start) === true) &&
        !(
          layout.lineBreaks === "joined" &&
          layout.joinedBefore?.has(atom.start) !== true &&
          gapKeepsLineBreak(source, keptBreaks, previous.end, atom.start)
        )
      ) {
        if (
          gap.trailing !== null &&
          gap.trailing.absentItems?.every((item) => item.isSemicolon) ===
            true &&
          gap.lines.length === 0 &&
          gap.leading === null
        ) {
          // A `;` that the line rule ignores before the line break: mermaid.js
          // reads the line as if it were not there, so the lines join and the
          // `;` stays against what comes before it, the gap having the rule
          // that it has without it (see `printAbsentItems`).
          const absent = printAbsentItems(
            source,
            previous.end,
            atom.start,
            gap.trailing,
            layout.rules.get(atom.start),
          )
          if (absent !== null) {
            current.push(absent)
            previous = atom
            current.push(
              atom.doc ?? printAsWritten(source, atom.start, atom.end),
            )
            currentEndsWithWhitespace = endsWithSpaceOrTab(text)
            continue
          }
          current = [withTrailing(current, gap.trailing)]
        } else if (
          gap.trailing !== null ||
          gap.lines.length > 0 ||
          gap.leading !== null
        ) {
          throw new Error(
            `prettier-plugin-mmd: a line break to join at offset ${previous.end} has a comment or a directive`,
          )
        }
        current.push(spaceFor(layout.rules.get(atom.start), previous, atom))
      } else if (gap.breaksLine) {
        let gapOffset = previous.end
        const keepsBreaks = layout.keptBreaksBefore?.has(atom.start) === true
        if (gap.trailing !== null) {
          current = [withTrailing(current, gap.trailing)]
          currentEndsWithWhitespace = gap.trailing.endsWithWhitespace
          gapOffset = gap.trailing.range[1]
        }
        for (const line of gap.lines) {
          // A line that a comment region joins to the line before it, by the
          // line feed that it removes, has no indentation of its own: the
          // whitespace before it is part of the text that the line before it
          // ends with, which the printer does not add to.
          breakCurrentLine(
            line.blankBefore,
            false,
            layout.keepsJoinedLinesFlush === true &&
              joinsLineBefore(source, line.run.range[0])
              ? ""
              : (alignedIndentation ?? indentation.trivia),
          )
          currentWrittenBreak = keepsBreaks
            ? literalBreaksBetween(source, gapOffset, line.run.range[0])
            : undefined
          current = [line.run.doc]
          currentEndsWithWhitespace = line.run.endsWithWhitespace
          gapOffset = line.run.range[1]
        }
        breakCurrentLine(
          gap.blankAfter,
          layout.outdented.has(atom.start),
          atom.writtenIndentation ?? alignedIndentation,
        )
        currentWrittenBreak = keepsBreaks
          ? literalBreaksBetween(
              source,
              gapOffset,
              gap.leading?.range[0] ?? atom.start,
            )
          : undefined
        if (gap.leading !== null) current = [withLeading(gap.leading, "")]
      } else if (gap.trailing !== null || gap.leading !== null) {
        // mermaid.js removes a directive and a `;` that the line rule ignores
        // from the text, so the gap follows its ordinary rule as if they were
        // absent (see `printAbsentItems`). The other items keep the whitespace
        // written on each side of them.
        const absent =
          gap.trailing === null && gap.leading !== null
            ? printAbsentItems(
                source,
                previous.end,
                atom.start,
                gap.leading,
                layout.rules.get(atom.start),
              )
            : null
        if (absent !== null) current.push(absent)
        else {
          current = [withTrailing(current, gap.trailing)]
          if (gap.leading !== null) {
            const spaced =
              gap.trailing === null
                ? gap.leading.spaceBefore
                : gap.trailing.spaceAfter
            current = [current, spaced ? " " : "", withLeading(gap.leading, "")]
          }
        }
      } else {
        const written = source.text.slice(previous.end, atom.start)
        // A U+2028 or U+2029 is not whitespace to every rule of mermaid.js,
        // which reads `class A`, U+2028, and ` direction LR` as one name,
        // and the same with a space as a statement and a direction: the gap
        // stays as written. A gap between a `:` and a `#` of a line that the
        // line rule may read keeps whether it holds whitespace, which decides
        // whether the rule ignores a `;` (see `isInsideStyleRuleStretch`): one
        // space where it holds some, none where the tokens touch.
        const inStyleRuleStretch = isInsideStyleRuleStretch(
          source,
          previous.end,
          atom.start,
        )
        current.push(
          (written.includes("\u2028") || written.includes("\u2029")) &&
            layout.joinedBefore?.has(atom.start) !== true
            ? written
            : inStyleRuleStretch
              ? written === ""
                ? ""
                : " "
              : spaceFor(layout.rules.get(atom.start), previous, atom),
        )
      }
    }
    current.push(atom.doc ?? printAsWritten(source, atom.start, atom.end))
    currentEndsWithWhitespace = endsWithSpaceOrTab(text)
    previous = atom
  }
  breakCurrentLine(false, false)
  return {
    doc: lines.map((line, index) => {
      if (index === 0) return line.doc
      const previousLine = lines[index - 1]
      if (line.outdented) {
        return [
          lineBreakBetween(previousLine, line, indentation.statement),
          line.doc,
        ]
      }
      return indent([
        lineBreakBetween(previousLine, line, indentation.continuation),
        line.doc,
      ])
    }),
    endsWithWhitespace: lines[lines.length - 1].endsWithWhitespace,
  }
}

/** A line of a statement, and whether it starts at the statement's indentation. */
interface StatementLine extends Line {
  readonly outdented: boolean
}

/** The space printed between two atoms on one line with nothing between them. */
function spaceFor(rule: GapRule | undefined, previous: Atom, next: Atom): Doc {
  if (rule === "space" || rule === "single") return " "
  if (rule === "none" || rule === "after") return ""
  return next.start > previous.end ? " " : ""
}

/**
 * Keeps exterior LFs while multiline items print their own contents. Native
 * metadata retains every blank line (docs/usecase.md, Native metadata).
 */
function literalBreaksBetween(
  source: Source,
  start: number,
  end: number,
): Doc | undefined {
  const breaks = source.text.slice(start, end).split("\n").slice(1)
  return breaks.length === 0
    ? undefined
    : breaks.map(() => builders.literalline)
}

/**
 * Whether the atom that starts at `offset` starts the line after a line feed
 * that a comment region removes, with only spaces and tabs between them, and
 * the line feed ends the atom before the gap that starts at `from` or lies in
 * that gap.
 */
function startsAfterRemovedLineFeed(
  source: Source,
  from: number,
  offset: number,
): boolean {
  let position = offset
  while (position > from && isSpaceOrTab(source.text[position - 1])) position--
  return position >= from && source.removedLineFeeds.has(position - 1)
}

/**
 * Whether the line feed before the line that starts at `offset` is one that a
 * comment region removes (`Source.removedLineFeeds`), with only whitespace
 * between them, so that mermaid.js reads the line with the one before it.
 */
function joinsLineBefore(source: Source, offset: number): boolean {
  let position = offset
  while (position > 0 && isSpaceOrTab(source.text[position - 1])) position--
  return position > 0 && source.removedLineFeeds.has(position - 1)
}
