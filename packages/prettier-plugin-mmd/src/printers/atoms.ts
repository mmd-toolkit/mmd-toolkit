import type { Doc } from "prettier"
import type { Range } from "@mmd-toolkit/ast"
import { builders } from "prettier/doc"
import { findErTildeBreaks } from "./er-kept-lines.ts"
import type { Gap, InlineGap } from "./gap.ts"
import {
  endsWithSpaceOrTab,
  includesLineSeparator,
  printAbsentItems,
  readGap,
  beforeLineBreak,
  keepsCommentSpacing,
  takesSpaceBetweenDirectives,
  findDirectiveSpacesBeforeColon,
} from "./gap.ts"
import {
  findKeptBreaks,
  gapHasKeptBreak,
  gapKeepsLineBreak,
  keepsRuleStretchWhitespace,
  lineEndOf,
  printsSeparatorGapAsSpaces,
  findLineFeedAfterDirective,
} from "./kept-lines.ts"
import type { TextEdit } from "./layout.ts"
import { printWithEdits } from "./layout.ts"
import type { Line } from "./lines.ts"
import {
  lineBreakBetween,
  printAsWritten,
  printTextGap,
  withLeading,
  withLineStart,
  withTrailing,
} from "./lines.ts"
import type { Source } from "./source.ts"
import { appendItems, readOnceEach } from "./collections.ts"
import {
  findFirstIndex,
  isLineSeparator,
  isSeparatorGapCharacter,
  isSpaceOrTab,
  findTriviaBetween,
  textReadBeforeLineRule,
} from "./source.ts"
import { mergeRespelledAtoms, writtenWithRespellings } from "./spelling.ts"
import { removeQuoteMarks } from "./tag-attributes.ts"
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
  /**
   * A later-line atom stands at the first column, and so do the lines of
   * comments and directives before it in its gap: mermaid.js would read their
   * indentation as a text.
   */
  readonly atFirstColumn?: true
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
 * `"braced-directives"` is the gap of braces that hold directives and nothing
 * else: no space inside the braces, and one between the directives, as beside
 * a block comment (docs/printed-form.md, rule 1).
 */
export type GapRule =
  "space" | "none" | "single" | "after" | "braced-directives"

/**
 * How a line break in a gap that holds nothing but whitespace is printed:
 * kept, or joined into the line, as whitespace on one line is (see
 * `printAtoms`).
 */
export type LineBreakRule = "kept" | "joined"

/** The atoms of a layout, and what it prints without between them. */
export interface AtomsToPrint {
  readonly atoms: readonly Atom[]
  /** The offsets of the U+2028 and U+2029 between two of them that it drops. */
  readonly dropped: ReadonlySet<number>
}

/** The atoms of a statement in source order, and the rules for their gaps. */
export interface AtomLayout {
  /**
   * The starts of the atoms before which the space of their rule is added also
   * inside a stretch of the line rule, where no `:` and `#` touch across the
   * gap (see `keepsRuleStretchWhitespace`).
   */
  readonly spacedInRuleStretches?: ReadonlySet<number>
  /**
   * The offsets before which the printer prints a space that the source does
   * not hold, which the line rule reads (see `findKeptBreaks`).
   */
  readonly printedSpaces?: ReadonlySet<number>
  /**
   * The starts of the atoms that start a line of their own, also where the
   * source has no line break before them.
   */
  readonly breaksBefore?: ReadonlySet<number>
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
   * Whether the comments between two atoms of one line have a space before and
   * after them, by the start of the second atom. Without an entry, each side
   * keeps what the gap says.
   */
  readonly commentSpaces?: ReadonlyMap<
    number,
    readonly [before: boolean, after: boolean | undefined]
  >
  /**
   * The starts of the atoms whose line, when the source breaks the line
   * before them, starts at the indentation of the statement rather than one
   * level deeper, such as the `}` that closes an `accDescr` block.
   */
  readonly outdented: ReadonlySet<number>
  /** Whether comment lines inside the statement start at its indentation too. */
  readonly triviaAtStatementIndentation?: boolean
  /**
   * The `{` and the `}` of an `accDescr` block. A `{` that starts a line of
   * its own stands at the level of its line, and the `}` stands at that level
   * too, with the lines between one level deeper (docs/printed-form.md, Lines
   * inside a block). A block that is not closed has no `closing`, and its lines
   * run to the end.
   */
  readonly descriptionBraces?: {
    readonly opening: number
    readonly closing?: number
  }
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
  /**
   * Whether the printed statement has a space after every `:`, which decides
   * which of its lines can join (see `findKeptBreaks`).
   */
  readonly printsColonsSpaced?: boolean
  /** Gaps that retain every blank line while their items and tokens align. */
  readonly keptBreaksBefore?: ReadonlySet<number>
  /**
   * The most empty lines that stay in the gap before the atom that starts at
   * the key: a run of empty lines is one empty line, and none stands at the
   * start or at the end of a block (docs/printed-form.md, Lines inside a
   * block). It covers the gaps of `keptBreaksBefore` too, whose breaks are
   * otherwise all kept. The gap is the stretch before its first comment line,
   * the stretches between comment lines, and the stretch before the atom:
   * `first` is the limit of the first stretch, `last` that of the last, and
   * one empty line is the limit of the stretches between.
   */
  readonly blankLineLimits?: ReadonlyMap<number, BlankLineLimit>
  /**
   * The starts of the atoms in whose gap an empty line can end the statement.
   * None is printed right after the last line of the gap that holds more than
   * directives, or, where the gap has no such line, right after the line before
   * the gap: the lines that follow are empty once mermaid.js removes their
   * directives, and the atom comes after them (docs/state.md, Composite
   * states; docs/requirement.md, Styles and classes, and Blank lines).
   */
  readonly statementEndingGapsBefore?: ReadonlySet<number>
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
  /**
   * The starts of the atoms whose gap before them keeps a U+2028 or U+2029 as
   * written, although the gap would be printed as spaces: a version of
   * mermaid.js that counts reads the character in it differently from a space
   * (docs/sequence.md, Line separators).
   */
  readonly keptSeparatorGaps?: ReadonlySet<number>
  /**
   * The starts of the atoms before which a gap with U+2028 or U+2029 follows
   * the gap rules, although neither a mark nor a word stands after it (see
   * `printsSeparatorGapAsSpaces`).
   */
  readonly spacedSeparatorGaps?: ReadonlySet<number>
  /**
   * The starts of the atoms before which a gap leaves its U+2028 and U+2029
   * out, also beside directives, which are spaced by the rule of the gap.
   */
  readonly droppedSeparatorGaps?: ReadonlySet<number>
  /** Align these atoms after retained hidden LF, outside the hidden source. */
  readonly alignedGapsBefore?: ReadonlySet<number>
  /**
   * The starts of the atoms after a hidden form whose new line, where the gap
   * holds a line break, is one level deeper than the statement
   * (docs/pie.md, docs/packet.md and docs/railroad.md, Hidden forms).
   */
  readonly continuationGapsBefore?: ReadonlySet<number>
  /**
   * Whether a line that a comment region joins to the line before it starts at
   * the first column, as written, and not at the indentation of the trivia: the
   * whitespace before it is part of the text that the line before it ends
   * with, as for the later event of a period in a timeline, which the printer
   * does not add to.
   */
  readonly keepsJoinedLinesFlush?: boolean
}

/** The most empty lines in the first and in the last stretch of a gap. */
export interface BlankLineLimit {
  readonly first: number
  readonly last: number
}

/**
 * The most empty lines in the stretch of a gap at `index` of `count`, or
 * undefined where the layout has no limit: a gap of one stretch is at the start
 * and at the end of what it separates.
 */
function stretchLimit(
  limit: BlankLineLimit | undefined,
  index: number,
  count: number,
): number | undefined {
  if (limit === undefined) return undefined
  if (count === 1) return Math.min(limit.first, limit.last)
  if (index === 0) return limit.first
  return index === count - 1 ? limit.last : 1
}

/** Where the lines of a statement start. */
export interface StatementIndentation {
  /** Explicit trivia columns when indentation itself is grammar. */
  readonly trivia?: string
  /** The column of a line that starts with no comment line, if not `trivia`. */
  readonly otherTriviaLines?: string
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
 * The line breaks that a layout that joins its line breaks keeps, those that
 * cannot go: the statement is not kept whole for them (see `findKeptBreaks`).
 * Without `respells`, the atoms are read as they are written.
 */
export function findLayoutKeptBreaks(
  source: Source,
  layout: AtomLayout,
  respells = true,
): ReadonlySet<number> {
  return layout.lineBreaks === "joined" && layout.atoms.length > 0
    ? findKeptBreaks(
        source,
        layout.atoms[0].start,
        layout.atoms.at(-1)!.end,
        layout.printsColonsSpaced,
        layout.statementEndingGapsBefore,
        layout.printedSpaces,
        {
          atoms: layout.atoms,
          dropped: findDroppedSeparators(source, layout, respells),
        },
      )
    : new Set()
}

/**
 * The U+2028 and U+2029 between two atoms that the printed line does not hold.
 * A gap with a line break that is joined is printed as the space between its
 * atoms alone, and one without a line break is written anew unless
 * `keepsSeparatorGap` keeps it. A gap that holds anything but whitespace is
 * left out.
 */
function findDroppedSeparators(
  source: Source,
  layout: AtomLayout,
  respells: boolean,
): ReadonlySet<number> {
  const dropped = new Set<number>()
  // The atoms that are printed: a link that is written in another form, or
  // kept as written, holds the gaps inside it.
  const atoms = respells
    ? mergeRespelledAtoms(source, layout.atoms)
    : layout.atoms
  for (let index = 1; index < atoms.length; index++) {
    const from = atoms[index - 1].end
    const atom = atoms[index]
    const written = source.text.slice(from, atom.start)
    if (
      !includesLineSeparator(written) ||
      ![...written].every(
        (character) => character === "\n" || isSeparatorGapCharacter(character),
      ) ||
      (!written.includes("\n") &&
        keepsSeparatorGap(source, layout, from, atom, respells))
    )
      continue
    for (let offset = from; offset < atom.start; offset++)
      if (isLineSeparator(source.text[offset])) dropped.add(offset)
  }
  return dropped
}

/**
 * Whether the layout joins a line break of the gap from `from` to the atom that
 * starts at `to`: it joins its line breaks, or the one before that atom, and
 * this one is not kept (see `gapKeepsLineBreak`).
 */
function joinsGapBreak(
  source: Source,
  layout: AtomLayout,
  keptBreaks: ReadonlySet<number>,
  from: number,
  to: number,
): boolean {
  return (
    layout.joinedBefore?.has(to) === true ||
    (layout.lineBreaks === "joined" &&
      !gapKeepsLineBreak(
        source,
        keptBreaks,
        from,
        to,
        layout.statementEndingGapsBefore,
      ))
  )
}

const keptLineBreaksByLayout = new WeakMap<AtomLayout, readonly number[]>()

/**
 * The offsets, in order, of the line breaks from the first atom of the layout to
 * its last one that the printed statement keeps, those inside an atom and those
 * of a gap that is not joined. They are found once for a layout: each data
 * block of a statement asks for them.
 */
function findKeptLineBreaks(
  source: Source,
  layout: AtomLayout,
): readonly number[] {
  const cached = keptLineBreaksByLayout.get(layout)
  if (cached !== undefined) return cached
  const { atoms } = layout
  const keptBreaks = findLayoutKeptBreaks(source, layout)
  const found: number[] = []
  let next = 0
  let asked: number | undefined
  let joined = false
  for (
    let at = source.text.indexOf("\n", atoms[0].start);
    at !== -1 && at < atoms.at(-1)!.end;
    at = source.text.indexOf("\n", at + 1)
  ) {
    while (atoms[next].end <= at) next++
    if (atoms[next].start <= at) {
      found.push(at)
      continue
    }
    if (asked !== next) {
      asked = next
      const { end } = atoms[next - 1]
      joined = joinsGapBreak(source, layout, keptBreaks, end, atoms[next].start)
    }
    if (!joined) found.push(at)
  }
  keptLineBreaksByLayout.set(layout, found)
  return found
}

/**
 * The offset of the last line break in the source from `from` to `to` that the
 * printed statement keeps (see `findKeptLineBreaks`; one outside the atoms is
 * kept), or -1 where there is none.
 */
export function findLastKeptLineBreak(
  source: Source,
  layout: AtomLayout,
  from: number,
  to: number,
): number {
  const { atoms } = layout
  let at = source.text.lastIndexOf("\n", to - 1)
  if (at >= atoms[0].start && at < atoms.at(-1)!.end) {
    const kept = findKeptLineBreaks(source, layout)
    const index = findFirstIndex(kept, (offset) => offset >= to) - 1
    at =
      index >= 0
        ? kept[index]
        : source.text.lastIndexOf("\n", atoms[0].start - 1)
  }
  return at >= from ? at : -1
}

/**
 * Whether `printAtoms` keeps the line break before the value of a direction
 * statement, at `offset`: no atom starts there, so the text around it is
 * printed as written, or the gap after the atom before it is not joined. That
 * atom can hold the rest of its line (see `keepFirstGapLineTails`), so the gap
 * can be shorter than the one between the tokens. Such a layout writes no gap
 * before the value as written, and `printAtoms` respells and collapses none of
 * its atoms: the atoms of the layout are read as they are, since respelling
 * reads the kept lines of the diagram, which ask this.
 */
export function keepsLineBreakBefore(
  source: Source,
  layout: AtomLayout,
  offset: number,
): boolean {
  const { atoms } = layout
  const index = atoms.findIndex((atom) => atom.start === offset)
  return (
    index <= 0 ||
    !joinsGapBreak(
      source,
      layout,
      findLayoutKeptBreaks(source, layout, false),
      atoms[index - 1].end,
      offset,
    )
  )
}

/**
 * The gap from `start` to `end` as written, except that each of its lines is
 * indented by `indentation`, also a line that starts with a directive or a
 * comment. An empty line and the lines inside a directive or a comment stay.
 */
function indentedLines(
  source: Source,
  start: number,
  end: number,
  indentation: string,
): Doc[] {
  const trivia = findTriviaBetween(source, start, end)
  const printed: Doc[] = []
  let from = start
  for (
    let lineBreak = source.text.indexOf("\n", start);
    lineBreak !== -1 && lineBreak < end;
    lineBreak = source.text.indexOf("\n", lineBreak + 1)
  ) {
    if (
      trivia.some(({ range }) => range[0] <= lineBreak && lineBreak < range[1])
    )
      continue
    let position = lineBreak + 1
    while (isSpaceOrTab(source.text.charAt(position))) position++
    if ("\r\n".includes(source.text.charAt(position))) continue
    printed.push(printAsWritten(source, from, lineBreak + 1), indentation)
    from = position
  }
  printed.push(printAsWritten(source, from, end))
  return printed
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
  /** One level of indentation. */
  const unit = indentation.continuation.slice(indentation.statement.length)
  let currentBlank = false
  let currentEndsWithWhitespace = false
  let currentOutdented = false
  let currentDeeper = false
  // `openingOutdented` is whether the `{` of a description block that starts a
  // line is outdented; `openingIndentation` is the indentation of such a `{`
  // that stands after a comment or a directive, which its `}` follows.
  let openingOutdented: boolean | undefined,
    openingIndentation: string | undefined,
    currentWrittenIndentation: string | undefined,
    currentWrittenBreak: Doc | undefined,
    previous: Atom | undefined

  /** Ends the current line and starts a new one. */
  function breakCurrentLine(
    blankBefore: boolean,
    outdented: boolean,
    writtenIndentation?: string,
    deeper = false,
  ): void {
    lines.push({
      doc: current,
      blankBefore: currentBlank,
      endsWithWhitespace: currentEndsWithWhitespace,
      outdented: currentOutdented,
      ...(currentDeeper ? { extraIndentation: unit } : {}),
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
    currentDeeper = deeper
    currentWrittenIndentation = writtenIndentation
    currentWrittenBreak = undefined
  }

  const keptBreaks = findLayoutKeptBreaks(source, layout)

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
      const textGap =
        layout.textGapsBefore?.has(atom.start) === true
          ? printTextGap(source, previous.end, atom.start)
          : null
      if (
        textGap === null &&
        layout.writtenGapsBefore?.has(atom.start) === true
      ) {
        // A new line after a hidden form keeps the consumed LF and closer
        // padding. An aligned atom uses the statement depth there
        // (docs/cynefin.md, Hidden forms), and each line of a continuation one
        // level more. Other hidden gaps remain exact.
        const depth =
          layout.alignedGapsBefore?.has(atom.start) === true
            ? indentation.statement
            : undefined
        if (layout.continuationGapsBefore?.has(atom.start) === true) {
          appendItems(
            current,
            indentedLines(
              source,
              previous.end,
              atom.start,
              indentation.continuation,
            ),
          )
        } else {
          const lastBreak = source.text.lastIndexOf("\n", atom.start - 1)
          if (
            depth !== undefined &&
            lastBreak >= previous.end &&
            [...source.text.slice(lastBreak + 1, atom.start)].every(
              (character) => character === " " || character === "\t",
            )
          ) {
            current.push(
              printAsWritten(source, previous.end, lastBreak + 1),
              depth,
            )
          } else current.push(printAsWritten(source, previous.end, atom.start))
        }
        current.push(printAtomText(source, atom))
        currentEndsWithWhitespace = endsWithSpaceOrTab(text)
        previous = atom
        continue
      }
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
        keepsGapAfterRemovedLineFeed(source, layout, previous.end, atom.start)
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
      // The line feed after directives at the end of a line is joined where the
      // layout joins the line break without them, as it does before the `}` of
      // braces that hold only directives.
      const joins =
        layout.lineBreaks === "joined" ||
        layout.joinedBefore?.has(atom.start) === true ||
        layout.rules.get(atom.start) === "braced-directives"
      const lineFeed = joins
        ? findLineFeedAfterDirective(
            source,
            previous.end,
            atom.start,
            undefined,
            layout.statementEndingGapsBefore,
          )
        : undefined
      // A line break that a `~` word of an ER diagram would run on over stays
      // in every layout, also in one that joins the break before an atom.
      const endsTildeWord =
        findErTildeBreaks(source, previous.end, atom.start).length > 0
      const gap = readGap(source, previous.end, atom.start, true, {
        omitted: layout.omittedRanges,
        joinedLineFeed:
          lineFeed !== undefined &&
          !endsTildeWord &&
          !gapHasKeptBreak(keptBreaks, previous.end, atom.start)
            ? lineFeed
            : undefined,
      })
      if (
        gap.breaksLine &&
        !endsTildeWord &&
        joinsGapBreak(source, layout, keptBreaks, previous.end, atom.start)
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
            current.push(absent.doc)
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
      } else if (
        gap.breaksLine ||
        layout.breaksBefore?.has(atom.start) === true
      ) {
        let gapOffset = previous.end
        const braces = layout.descriptionBraces
        if (braces !== undefined && atom.start === braces.opening)
          openingOutdented = layout.outdented.has(atom.start)
        // The lines before this atom stand one level deeper when they are
        // inside the braces and the `{` is not outdented.
        const insideBraces =
          braces !== undefined &&
          openingOutdented === false &&
          braces.opening < atom.start &&
          (braces.closing === undefined || atom.start <= braces.closing)
        const keepsBreaks = layout.keptBreaksBefore?.has(atom.start) === true
        const blankLimit = layout.blankLineLimits?.get(atom.start)
        // A `;` that the line rule ignores before the `}` that the layout
        // breaks before stays on the line of the text, with the directives of
        // its run: the rule reads it only on that line.
        const endsTextLine =
          atom.start === braces?.closing &&
          gap.leading?.absentItems?.some((item) => item.isSemicolon) === true
        const leading = endsTextLine ? null : gap.leading
        // A directive before the `}` on its line stands on a line of its own,
        // as a line of the block, and the `}` on the line after it. Its line
        // takes the empty lines of a line of the block, not those before the
        // `}`.
        const followsDirective =
          atom.start === braces?.closing && leading !== null
        const stretches = gap.lines.length + (followsDirective ? 2 : 1)
        const closedStretch =
          layout.statementEndingGapsBefore?.has(atom.start) === true
            ? gap.lines.findLastIndex((line) => !line.directivesOnly) + 1
            : undefined
        if (gap.trailing !== null) {
          current = [withTrailing(current, gap.trailing)]
          currentEndsWithWhitespace = gap.trailing.endsWithWhitespace
          gapOffset = gap.trailing.range[1]
        }
        if (endsTextLine && gap.leading !== null) {
          // Printed as where the `}` stays on the line, so the whitespace
          // before such a `;` is left out; the line break after it takes a
          // space that stands before the `}` there.
          const absent =
            gap.trailing === null && gap.lines.length === 0
              ? printAbsentItems(
                  source,
                  previous.end,
                  atom.start,
                  gap.leading,
                  layout.rules.get(atom.start),
                )
              : null
          current =
            absent === null
              ? [withTrailing(current, gap.leading)]
              : [current, absent.doc]
          gapOffset = gap.leading.range[1]
        }
        for (const [index, line] of gap.lines.entries()) {
          const limit =
            index === closedStretch
              ? 0
              : stretchLimit(blankLimit, index, stretches)
          // A line that a comment region joins to the line before it, by the
          // line feed that it removes, has no indentation of its own: the
          // whitespace before it is part of the text that the line before it
          // ends with, which the printer does not add to.
          // An indentation of the trivia that the layout sets is written as it
          // is, so the level inside the braces is part of it.
          const triviaIndentation = atom.atFirstColumn
            ? ""
            : (alignedIndentation ??
              (line.startsWithCommentLine
                ? undefined
                : indentation.otherTriviaLines) ??
              (layout.triviaAtStatementIndentation === true
                ? indentation.statement
                : indentation.trivia))
          breakCurrentLine(
            line.blankBefore && limit !== 0,
            false,
            layout.keepsJoinedLinesFlush === true &&
              joinsLineBefore(source, line.run.range[0])
              ? ""
              : insideBraces && triviaIndentation !== undefined
                ? triviaIndentation + unit
                : triviaIndentation,
            insideBraces,
          )
          currentWrittenBreak = keepsBreaks
            ? literalBreaksBetween(source, gapOffset, line.run.range[0], limit)
            : undefined
          // A line of directives in a gap that ends a statement is empty once
          // mermaid.js removes them, unless whitespace stands on it: where the
          // indentation is empty, it takes one space (docs/requirement.md,
          // Styles and classes; docs/state.md, Composite states).
          const leftEmpty =
            closedStretch !== undefined &&
            index >= closedStretch &&
            (triviaIndentation ?? indentation.continuation) === ""
          current = leftEmpty ? [" ", line.run.doc] : [line.run.doc]
          currentEndsWithWhitespace = line.run.endsWithWhitespace
          gapOffset = line.run.range[1]
        }
        const limit =
          gap.lines.length === closedStretch
            ? 0
            : stretchLimit(blankLimit, gap.lines.length, stretches)
        // The `{` on a line of its own stands where a comment or a directive
        // line of the statement stands, also where a directive starts its line,
        // and the `}` stands under it.
        let lineIndentation = atom.atFirstColumn
          ? ""
          : (atom.writtenIndentation ?? alignedIndentation)
        if (
          lineIndentation === undefined &&
          atom.start === braces?.opening &&
          openingOutdented === false
        ) {
          lineIndentation = indentation.trivia
          openingIndentation = lineIndentation
        }
        if (atom.start === braces?.closing && openingIndentation !== undefined)
          lineIndentation = openingIndentation
        if (followsDirective) {
          const triviaIndentation = alignedIndentation ?? indentation.trivia
          breakCurrentLine(
            gap.blankAfter && limit !== 0,
            false,
            insideBraces && triviaIndentation !== undefined
              ? triviaIndentation + unit
              : triviaIndentation,
            insideBraces,
          )
          // Nothing follows the directive on its line, so it takes no space
          // after it.
          const directiveLine = beforeLineBreak(leading.standingApart())
          current = [directiveLine.doc]
          currentEndsWithWhitespace = directiveLine.endsWithWhitespace
        }
        breakCurrentLine(
          !followsDirective && gap.blankAfter && limit !== 0,
          atom.start === braces?.closing && openingOutdented !== undefined
            ? openingOutdented
            : layout.outdented.has(atom.start),
          lineIndentation,
          insideBraces && atom.start !== braces?.closing,
        )
        // A line that the layout breaks before has no written line break to
        // copy, and takes one, as the kept lines after it do.
        currentWrittenBreak = keepsBreaks
          ? (literalBreaksBetween(
              source,
              gapOffset,
              leading?.range[0] ?? atom.start,
              limit,
            ) ?? [builders.literalline])
          : undefined
        if (!followsDirective && leading !== null)
          current = [withLineStart(leading, "")]
      } else {
        const inline = inlineAtomGap(source, layout, previous, atom, gap)
        if (inline !== null) {
          current.push(inline.doc)
        } else {
          current = [withTrailing(current, gap.trailing)]
          if (gap.leading !== null) {
            const sides =
              gap.trailing === null
                ? layout.commentSpaces?.get(atom.start)
                : undefined
            // Each side is asked on its own: the line rule can read at one
            // end of the gap and not at the other.
            const before =
              sides === undefined || keepsCommentSpacing(source, previous.end)
                ? undefined
                : sides[0]
            const after =
              sides === undefined || keepsCommentSpacing(source, atom.start)
                ? undefined
                : sides[1]
            const spaced =
              before ??
              (gap.trailing === null
                ? gap.leading.spaceBefore
                : gap.trailing.spaceAfter)
            const run = spaced ? gap.leading.standingApart() : gap.leading
            const leading =
              after === undefined ? run : { ...run, spaceAfter: after }
            current = [current, spaced ? " " : "", withLeading(leading, "")]
          }
        }
      }
    }
    current.push(printAtomText(source, atom))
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

/**
 * What is printed for an atom: its doc, or its text, with a space between the
 * directives that `findDirectiveSpacesBeforeColon` sets apart.
 */
function printAtomText(source: Source, atom: Atom): Doc {
  // A doc without edits holds no text of the atom as written.
  const spaces =
    atom.doc !== undefined && atom.edits === undefined
      ? []
      : findDirectiveSpacesBeforeColon(source, atom.start, atom.end).filter(
          // Some layouts have put their own space there.
          (offset) =>
            atom.edits?.some(
              ({ range }) => range[0] === offset && range[1] === offset,
            ) !== true,
        )
  if (spaces.length === 0)
    return atom.doc ?? printAsWritten(source, atom.start, atom.end)
  const edits: TextEdit[] = [
    ...(atom.edits ?? []),
    ...spaces.map((offset): TextEdit => ({
      range: [offset, offset],
      replacement: " ",
    })),
  ].sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1])
  return printWithEdits(source, [atom.start, atom.end], edits)
}

/** A line of a statement, and whether it starts at the statement's indentation. */
interface StatementLine extends Line {
  readonly outdented: boolean
}

/**
 * What the printer puts between two atoms on a line, or null for items that
 * keep the whitespace on each side. A joined graph line needs the same
 * decision before printing, to check which semicolons the line rule ignores.
 */
function inlineAtomGap(
  source: Source,
  layout: AtomLayout,
  previous: Atom,
  atom: Atom,
  gap: Gap,
): InlineGap | null {
  if (gap.trailing !== null) return null
  const rule = layout.rules.get(atom.start)
  if (gap.leading !== null) {
    // Blanks removed at the start of a text are no whitespace of its own
    // after a directive (as in a timeline title on the next line).
    const firstEdit = atom.edits?.at(0)
    const textStart =
      firstEdit?.range[0] === atom.start && firstEdit.replacement === ""
        ? firstEdit.range[1]
        : atom.start
    return printAbsentItems(
      source,
      previous.end,
      atom.start,
      gap.leading,
      rule,
      {
        atLineStart: false,
        atLineEnd: false,
        textStart,
        dropsSeparators: layout.droppedSeparatorGaps?.has(atom.start) === true,
        spacedInRuleStretch:
          layout.spacedInRuleStretches?.has(atom.start) === true,
      },
    )
  }

  const written = source.text.slice(previous.end, atom.start)
  if (keepsSeparatorGap(source, layout, previous.end, atom))
    return { doc: written }
  // Directives that touch each other can be parts of their own, as after the
  // name of an agentflow heading.
  if (written === "" && takesSpaceBetweenDirectives(source, atom.start))
    return { doc: " ", spaced: true }
  // Inside a stretch of the line rule, keep whether whitespace was written,
  // but for a gap of `spacedInRuleStretches` that the rule does not need so.
  const keepsWritten = keepsRuleStretchWhitespace(
    source,
    previous.end,
    atom.start,
    layout.spacedInRuleStretches?.has(atom.start) === true,
  )
  const whitespace = keepsWritten
    ? written === ""
      ? ""
      : " "
    : spaceFor(rule, previous, atom)
  return { doc: whitespace, spaced: whitespace !== "" }
}

/**
 * Whether the gap from `from` to `atom` is printed as written for a U+2028 or
 * U+2029 in it: these characters can end a segment of the line rule or a
 * direction line, so they are kept unless mermaid.js reads the gap as it reads
 * spaces.
 */
export function keepsSeparatorGap(
  source: Source,
  layout: AtomLayout,
  from: number,
  atom: Atom,
  respells = true,
): boolean {
  return (
    includesLineSeparator(source.text.slice(from, atom.start)) &&
    layout.joinedBefore?.has(atom.start) !== true &&
    (layout.keptSeparatorGaps?.has(atom.start) === true ||
      (layout.spacedSeparatorGaps?.has(atom.start) !== true &&
        layout.droppedSeparatorGaps?.has(atom.start) !== true &&
        !printsSeparatorGapAsSpaces(
          source,
          from,
          atom.start,
          atom.doc === undefined
            ? removeQuoteMarks(
                respells
                  ? writtenWithRespellings(source, atom.start, atom.end)
                  : source.text.slice(atom.start, atom.end),
                source.quoteMarks,
              ).charAt(0)
            : source.text.charAt(atom.start),
        )))
  )
}

/** The atoms of a layout with the respelled runs merged, found once. */
const mergedLayoutAtoms = readOnceEach(mergeRespelledAtoms)

/**
 * The gaps whose rules insert or remove whitespace on a line. The line rule
 * reads through directives, so only whitespace outside them counts. For the
 * gaps in `separatorGaps`, also report a U+2028 or U+2029 replaced by a space,
 * even where the default spacing applies.
 */
export function gapEditsOnLine(
  source: Source,
  layout: AtomLayout,
  line: number,
  separatorGaps?: ReadonlySet<number>,
): TextEdit[] {
  const edits: TextEdit[] = []
  const atoms = mergedLayoutAtoms(source, layout.atoms)
  const lineEnd = lineEndOf(source, line)
  const first = findFirstIndex(atoms, (atom) => atom.start >= line)
  // Only the gaps before the atoms that start on the line are on it, so a
  // statement of many lines is not walked whole for each of them.
  for (
    let index = Math.max(1, first);
    index < atoms.length && atoms[index].start <= lineEnd;
    index++
  ) {
    const previous = atoms[index - 1]
    const atom = atoms[index]
    const separator = separatorGaps?.has(atom.start)
    if (
      (!separator && !layout.rules.has(atom.start)) ||
      layout.writtenGapsBefore?.has(atom.start)
    )
      continue
    const start = previous.end
    const end = atom.start
    if (start < line) continue
    if (keepsGapAfterRemovedLineFeed(source, layout, start, end)) continue
    const written = textReadBeforeLineRule(source, start, end)
    if (![...written].every(isSeparatorGapCharacter)) continue
    const gap = readGap(source, start, end, true, {
      omitted: layout.omittedRanges,
    })
    const spaced = inlineAtomGap(source, layout, previous, atom, gap)?.spaced
    if (spaced !== undefined && (separator || spaced !== (written !== ""))) {
      edits.push({ range: [start, end], replacement: spaced ? " " : "" })
    }
  }
  return edits
}

/** The space printed between two atoms on one line with nothing between them. */
function spaceFor(
  rule: GapRule | undefined,
  previous: Atom,
  next: Atom,
): string {
  if (rule === "space" || rule === "single") return " "
  if (rule === "none" || rule === "after" || rule === "braced-directives") {
    return ""
  }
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
  blankLineLimit?: number,
): Doc | undefined {
  const breaks = source.text.slice(start, end).split("\n").slice(1)
  if (breaks.length === 0) return undefined
  const kept =
    blankLineLimit === undefined ? breaks : breaks.slice(0, blankLineLimit + 1)
  return kept.map(() => builders.literalline)
}

/**
 * Whether the layout keeps the gap from `from` to the atom at `offset` as
 * written because a comment region removes the preceding line feed. Only
 * spaces and tabs can follow that line feed, which ends the previous atom
 * or lies in the gap.
 */
function keepsGapAfterRemovedLineFeed(
  source: Source,
  layout: AtomLayout,
  from: number,
  offset: number,
): boolean {
  if (!layout.keepsJoinedLinesFlush) return false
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
