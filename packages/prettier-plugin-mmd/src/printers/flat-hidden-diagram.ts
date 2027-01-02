import { builders, printer } from "prettier/doc"
import { appendItems } from "./collections.ts"
import type { AstPath, Doc, ParserOptions } from "prettier"
import type { Node, Range } from "@mmd-toolkit/ast"
import type { MermaidAst } from "../parser.ts"
import type { Atom, AtomLayout, GapRule } from "./atoms.ts"
import { printAtoms } from "./atoms.ts"
import type { PrintedBlock } from "./blocks.ts"
import {
  openingLine,
  printBlock,
  printClosedBlock,
  printDiagramBlock,
  printOpenBlock,
} from "./blocks.ts"
import {
  findHiddenKeptLines,
  hiddenBlockRules,
  needsSpaceBefore,
} from "./hidden-forms.ts"
import type { DiagramPrinter } from "./index.ts"
import {
  findFormsKeepingLines,
  findFormsThatStartLines,
  keepsHiddenFormLines,
  findLinesWithOwnSemicolons,
  withHiddenFormLines,
  isAfterUnclosedDirective,
  lineEndOf,
  lineStartOf,
  spansLines,
  keepsIgnoredSemicolons,
} from "./kept-lines.ts"
import { findLayoutEnd } from "./layout.ts"
import { findOpenString, indentationOf, printAsWritten } from "./lines.ts"
import type { Source, Trivia } from "./source.ts"
import {
  findDirectiveEndingAt,
  findDirectiveRangesBetween,
  findFirstIndex,
  findTriviaAt,
  findTokensBetween,
  findTriviaBetween,
  textRead,
  isClosedDirective,
  isHiddenForm,
  isSpaceOrTab,
  isWhitespace,
} from "./source.ts"
import { findRespellings } from "./spelling.ts"

const { literalline } = builders

/** A statement with its own authored body and opening/closing layouts. */
export interface HiddenBlockLayout<Statement extends Node> {
  /** Ends at the opener, before forms owned by its opening edge. */
  readonly header: AtomLayout
  /** Includes opening-edge hidden forms before the ordinary body items. */
  readonly body: readonly Statement[]
  /** Starts at the closer and includes any trailing hidden forms. */
  readonly closing: AtomLayout
}

/** An authored child body that ends at its range rather than a delimiter. */
export interface HiddenOpenBlockLayout<Statement extends Node> {
  readonly header: AtomLayout
  readonly body: readonly Statement[]
  readonly end: number
}

type HiddenBodyLayout<Statement extends Node> =
  HiddenBlockLayout<Statement> | HiddenOpenBlockLayout<Statement>

/** Source layouts and the kind of the diagram's retained hidden forms. */
interface FlatHiddenLayouts<Diagram extends Node, Statement extends Node> {
  readonly type: Diagram["type"]
  readonly ignoredType: Statement["type"]
  /** Top-level body depth; one unless this diagram uses unindented statements. */
  readonly bodyDepth?: 0 | 1
  /**
   * The first atom starts at the header keyword. The printer uses its start
   * as the end of the retained prefix.
   */
  readonly header: (source: Source, diagram: Diagram) => AtomLayout
  readonly statement: (
    source: Source,
    statement: Statement,
    options: ParserOptions<MermaidAst>,
  ) => AtomLayout | HiddenBodyLayout<Statement>
  /** Where the text that stays as written to its end starts, if it does. */
  readonly keptTailStart?: (source: Source) => number | undefined
  /** Whether the statement written on the line of the header stays on it. */
  readonly keepsHeaderLine?: (source: Source, diagram: Diagram) => boolean
  /**
   * Whether the first statement moves off the header line also where a hidden
   * form or a `;` follows it there; a form before it on that line keeps it.
   */
  readonly splitsHeaderLineBeforeForms?: boolean
  /** `BlockRules.spacesLeadingComment` of every block. */
  readonly spacesLeadingComment?: boolean
  /** Keep the complete source gap attached to this unit, including its LF. */
  readonly writtenGapBefore?: (source: Source, statement: Statement) => boolean
  /**
   * Whether the layout of the statement breaks it into lines however it is
   * written, so that only the line breaks that its texts and its comments hold
   * keep a line.
   */
  readonly breaksOwnLines?: (source: Source, statement: Statement) => boolean
  /**
   * Statements that mermaid.js ends without the line feed that a hidden form
   * after them takes.
   */
  readonly needsNoLineEnd?: (statement: Statement) => boolean
  /**
   * Statements that need a line feed only in the form the formatter prints:
   * mermaid.js also accepts the next statement on their line.
   */
  readonly acceptsNoLineEnd?: (statement: Statement) => boolean
  /** Forms at the end of a child header, which precede its body. */
  readonly headerSuffixes?: (statement: Statement) => readonly Node[]
  /** Forms owned before a child header are printed by the containing body. */
  readonly prefixes?: (statement: Statement) => readonly Statement[]
  /** Trailing forms can belong to the last member of a grouped statement. */
  readonly suffixes?: (statement: Statement) => readonly Node[]
  /** Ordinary gaps when protection keeps neighboring statements on one line. */
  readonly inlineGapBefore?: (statement: Node) => GapRule | undefined
}

/** The printer and the root-prefix constraint selected with it. */
export interface FlatHiddenPrinter {
  readonly print: DiagramPrinter
  readonly keepsPrefix: (source: Source) => boolean
}

/**
 * Prints bodies whose hidden forms retain source-owned boundaries, and
 * keeps its detection-skipped prefix from becoming effective frontmatter
 * (docs/pie.md and docs/gitgraph.md, Hidden yaml and Frontmatter yaml).
 */
export function createFlatHiddenDiagramPrinter<
  Diagram extends Node & {
    readonly body: readonly Statement[]
    readonly textBeforeHeader: readonly Node[]
  },
  Statement extends Node & { readonly textAfter?: readonly Node[] },
>(layouts: FlatHiddenLayouts<Diagram, Statement>): FlatHiddenPrinter {
  /** The body type selects this diagram's layouts and prefix rule together. */
  function isDiagram(node: MermaidAst): node is Diagram {
    return node.type === layouts.type
  }

  /** Root cleanup must not promote detection-skipped YAML into frontmatter. */
  function keepsPrefix(source: Source): boolean {
    const diagram = source.root.body
    return isDiagram(diagram) && diagram.textBeforeHeader.length > 0
  }

  /**
   * The text from `from` on as written, where the line terminators at the end
   * of the text are one line break.
   */
  function printTail(source: Source, from: number): Doc {
    if (findOpenString(source) !== null)
      return printAsWritten(source, from, source.text.length)
    let end = source.text.length
    while (end > from && "\r\n".includes(source.text[end - 1])) end--
    return [printAsWritten(source, from, end), literalline]
  }

  /** Applies the selected header and statement layouts through shared blocks. */
  function print(
    path: AstPath<MermaidAst>,
    options: ParserOptions<MermaidAst>,
    _print: (path: AstPath<MermaidAst>) => Doc,
    source: Source,
  ): Doc {
    const diagram = path.node
    if (!isDiagram(diagram))
      throw new Error(
        `prettier-plugin-mmd: ${diagram.type} is no ${layouts.type}`,
      )
    // The statements from there on are no part of the layout: the text is
    // printed as written after it.
    const tailStart = layouts.keptTailStart?.(source)
    // Where it is kept from its start, the diagram has no layout.
    if (tailStart === diagram.range[0])
      return printTail(source, layouts.header(source, diagram).atoms[0].start)
    const items =
      tailStart === undefined
        ? diagram.body
        : diagram.body.filter((item) => item.range[0] < tailStart)
    const headerLayout = layouts.header(source, diagram)
    const first = headerLayout.atoms[0]
    if (first === undefined)
      throw new Error("prettier-plugin-mmd: a diagram header has no atoms")
    // The forms of the header and of every body, in the order of the text.
    const allHidden: Node[] = []
    const headerForms: Node[] = []
    // Where the lines of the diagram may be broken: after the header, and
    // before and after each statement and its parts, in the order of the text.
    // A statement over several lines is printed by what its lines hold, and
    // keeps them.
    const headerTextEnd = findLayoutEnd(headerLayout)
    const breaks: number[] = [headerTextEnd]
    const keepingLines: Range[] = []
    const starts: number[] = []
    collectBodyHidden(items)
    const everyForm = [...allHidden, ...headerForms]
    const forms = {
      byEnd: new Map(everyForm.map((item) => [item.range[1], item])),
      byStart: new Map(everyForm.map((item) => [item.range[0], item])),
    }
    const endingForms = keepsHiddenFormLines(source)
      ? new Set<Node>()
      : findFormsEndingLines(source, allHidden)
    const startingForms = new Set(findFormsThatStartLines(source, allHidden))
    // The forms at the end of their lines that stand apart from a directive
    // before them (see `placeDirectivesBesideForms`).
    const formsAfterDirectives = new Set<Node>()
    // Only leading forms attached to the header belong to its edge. A
    // statement's textAfter remains a body boundary even when a kept segment
    // leaves that statement on the header's line (docs/packet.md, Blank lines).
    const headerHiddenEnds = new Set<number>()
    let headerEnd = headerTextEnd
    for (const item of items) {
      if (
        item.type !== layouts.ignoredType ||
        lineStartOf(source, item.range[0]) !== lineStartOf(source, headerEnd)
      )
        break
      headerHiddenEnds.add(item.range[1])
      headerEnd = item.range[1]
    }
    const bodyDepth = layouts.bodyDepth ?? 1
    const firstItem = items.at(0)
    const colon =
      firstItem === undefined
        ? undefined
        : findLeftOutColonBefore(source, firstItem)
    // A `;` changes nothing in how the line of the header is broken
    // (docs/compatibility.md, Lines that hold a `;`).
    const headerLine = lineStartOf(source, headerTextEnd)
    // A description block on the line of a statement that moves below the
    // header keeps nothing of the header as written, so the `:` of a header
    // that is split is decided without it.
    const splitSource = withoutVerbatimLine(source, headerLine)
    const splitColon =
      firstItem === undefined
        ? undefined
        : findLeftOutColonBefore(splitSource, firstItem)
    const splitsHeaderLine =
      firstItem !== undefined &&
      source.keepsHeaderLineWhole !== true &&
      !spansLines(source, headerTextEnd, firstItem.range[0]) &&
      (layouts.splitsHeaderLineBeforeForms === true
        ? !isHiddenForm(firstItem) &&
          allHidden.every(
            (form) =>
              lineStartOf(source, form.range[0]) !== headerLine ||
              form.range[0] >= firstItem.range[0],
          )
        : findLinesWithOwnSemicolons(source).has(headerLine) &&
          !withHiddenFormLines(source, new Set(), allHidden).has(headerLine)) &&
      keepsIgnoredSemicolons(source, headerLine, splitColon?.offset, [
        headerTextEnd,
        firstItem.range[0],
      ]) &&
      layouts.keepsHeaderLine?.(source, diagram) !== true
    // A line that holds a `;` of its own stays together only where breaking it
    // there changes which `;` the line rule ignores
    // (docs/compatibility.md, Lines that hold a `;`).
    const semicolonLines = new Set<number>()
    const brokenLines = new Set<number>()
    let keeping = 0
    for (const line of findLinesWithOwnSemicolons(source)) {
      const end = lineEndOf(source, line)
      while ((keepingLines[keeping]?.[1] ?? Infinity) <= line) keeping++
      const lineBreaks = breaks.slice(
        findFirstIndex(breaks, (at) => at > line),
        findFirstIndex(breaks, (at) => at >= end),
      )
      if (
        (line === headerLine && !splitsHeaderLine) ||
        !holdsLaterStart(line, end) ||
        (keepingLines[keeping]?.[0] ?? Infinity) < end ||
        holdsSemicolonAfterComment(source, line, end) ||
        // Whether a comment moves to the next line is not known yet, so both
        // places of the break are judged.
        ![lineBreaks, withCommentStarts(source, line, end, lineBreaks)].every(
          (at) => keepsIgnoredSemicolons(source, line, undefined, at),
        )
      )
        semicolonLines.add(line)
      else brokenLines.add(line)
    }
    // A hidden form that follows text is laid out as a closed directive is,
    // except where `findFormsKeepingLines` keeps its line.
    const hiddenKept = findHiddenKeptLines(
      source,
      findFormsKeepingLines(source, allHidden),
      semicolonLines,
    )
    // The line of such a form, and a line that is printed as written, stay
    // together whatever `;` they hold.
    for (const line of brokenLines)
      if (hiddenKept.joined.has(line) || hiddenKept.verbatim.has(line))
        brokenLines.delete(line)
    const kept =
      layouts.keepsHeaderLine?.(source, diagram) === true
        ? {
            ...hiddenKept,
            joined: new Set(hiddenKept.joined).add(
              lineStartOf(source, first.start),
            ),
          }
        : hiddenKept
    // The statements are laid out for the lines that are printed.
    const printedSource = {
      ...source,
      printedBreaks: breaks.filter(
        (at) =>
          brokenLines.has(lineStartOf(source, at)) ||
          (splitsHeaderLine && at === firstItem.range[0]),
      ),
    }
    const block = printBody(
      items,
      findLayoutEnd(headerLayout),
      tailStart ?? source.text.length,
      bodyDepth,
      true,
      headerHiddenEnds,
    )
    // Where the stretch that the line of the header starts is printed as
    // written for a later line of it that is kept as written, the line of the
    // header is one of those lines, which decides its `:`
    // (docs/compatibility.md, The colon after a header).
    const headerSource = splitsHeaderLine
      ? splitSource
      : colon !== undefined &&
          holdsVerbatimDescriptionLine(
            source,
            colon.offset,
            block.openingStretchAsWrittenEnd,
          )
        ? withVerbatimLine(source, lineStartOf(source, colon.offset))
        : source
    const printedColon =
      headerSource === source || firstItem === undefined
        ? colon
        : findLeftOutColonBefore(headerSource, firstItem)
    const printedLayout =
      headerSource === source
        ? headerLayout
        : layouts.header(headerSource, diagram)
    // Where the first statement stays on the line of the header, the directives
    // before a `:` that is left out are spaced as the directives before that
    // statement are, as the next format prints them.
    const spacesBeforeColon =
      block.continuesOpeningLine &&
      firstItem !== undefined &&
      printedColon?.followsDirective === true &&
      inlineGapBefore(firstItem) === "space"
    const printedHeader = printAtoms(
      headerSource,
      spacesBeforeColon
        ? {
            ...printedLayout,
            rules: new Map(printedLayout.rules).set(
              printedColon.offset,
              "space",
            ),
          }
        : printedLayout,
      {
        statement: "",
        // A header of one line holds no continuation.
        continuation:
          (printedLayout.continuationGapsBefore?.size ?? 0) > 0
            ? indentationOf(options, 1)
            : "",
      },
    )
    const opening = openingLine(printedHeader.doc, block, false)
    // Judge the line without its colon after directives are removed, rather
    // than looking for a style rule in text that mermaid.js may discard.
    // Keeping the line lets the ordinary spelling and body paths retain the
    // colon together (docs/compatibility.md, The colon after a header). Where
    // the statement moves to the next line, a directive that is not closed
    // takes the line break. A line with a `;` is then not split either, as a
    // line without one is not.
    if (
      printedColon !== undefined &&
      isAfterUnclosedDirective(source, printedColon.offset) &&
      (block.continuesOpeningLine
        ? !staysApart(opening.doc, block.lines[0].doc)
        : joinsHeaderWord(
            source,
            [opening.doc, "\n", block.lines[0].doc],
            [first.start, first.end],
          ))
    )
      return print(path, options, _print, {
        ...withVerbatimLine(source, lineStartOf(source, printedColon.offset)),
        keepsHeaderLineWhole: true,
      })
    // Where the first statement stays on the line of the header and nothing
    // but directives stands between it and a `:` that is left out, the header
    // word and the statement must stay apart once mermaid.js removes the
    // directives. Where the statement is printed as written and no directive
    // stands before the `:`, a space always takes its place. Elsewhere a space
    // is added unless the header or the line of the statement is printed with
    // one, which the gap rules do not say: a gap that holds a directive keeps
    // its whitespace (docs/cynefin.md, Header).
    const header =
      block.continuesOpeningLine &&
      firstItem !== undefined &&
      printedColon !== undefined &&
      printedColon.touches &&
      ((block.openingStretchAsWrittenEnd !== undefined &&
        !printedColon.followsDirective) ||
        !staysApart(opening.doc, block.lines[0].doc)) &&
      !isHiddenForm(firstItem)
        ? { ...opening, doc: [opening.doc, " "] }
        : opening
    const printed = printDiagramBlock(
      source,
      header,
      tailStart === undefined
        ? block
        : { ...block, writtenEnd: printTail(source, tailStart) },
      options,
      bodyDepth,
    )
    // Without its colon, the header word must not meet a `;` once mermaid.js
    // removes the directives, or it reads no diagram type. The printed text
    // says so, whatever printed the line (docs/compatibility.md, The colon
    // after a header).
    if (
      source.root.body.type === "CynefinDiagram" &&
      source.keepsHeaderColon !== true &&
      meetsSemicolon(source, printed, [first.start, first.end])
    )
      return print(path, options, _print, {
        ...source,
        keepsHeaderColon: true,
      })
    // The lines before the header are printed by the root
    // (`printRetainedPrefix`).
    return printed

    /**
     * The rule of the gap before an item that stays on the line of another.
     * The first statement touches what follows a header directive and its
     * left-out `:`, as it does where the header never had the `:`.
     */
    function inlineGapBefore(item: Node): GapRule | undefined {
      if (needsSpaceBefore(source, item)) return "space"
      const rule = layouts.inlineGapBefore?.(item)
      if (rule !== undefined) return rule
      if (item === firstItem && colon?.followsDirective === true) return "none"
      return formsAfterDirectives.has(item) ? "space" : undefined
    }

    /**
     * The ends of the forms whose preceding statement `needsNoLineEnd` holds
     * for.
     */
    function findEndsAfter(
      body: readonly Statement[],
      owner: Statement | undefined,
      needsNoLineEnd: ((statement: Statement) => boolean) | undefined,
    ): ReadonlySet<number> {
      const ends = new Set<number>()
      let previous = owner
      if (owner !== undefined)
        for (const form of layouts.headerSuffixes?.(owner) ?? [])
          add(owner, form)
      for (const item of body) {
        for (const prefix of layouts.prefixes?.(item) ?? [])
          add(previous, prefix)
        if (item.type === layouts.ignoredType) {
          add(previous, item)
          continue
        }
        previous = item
        for (const suffix of layouts.suffixes?.(item) ?? item.textAfter ?? [])
          add(item, suffix)
      }
      return ends

      /** Records a form after such a statement. */
      function add(statement: Statement | undefined, form: Node): void {
        if (statement !== undefined && needsNoLineEnd?.(statement) === true)
          ends.add(form.range[1])
      }
    }

    /**
     * Whether `item` is a hidden form with only spaces and tabs between
     * `start`, where what is printed of it starts, and a hidden form before it.
     */
    function followsBesideForm(item: Node, start: number): boolean {
      if (forms.byStart.get(item.range[0]) !== item) return false
      return forms.byEnd.has(skipSpacesBefore(start))
    }

    /** Where the spaces and tabs before `offset` start. */
    function skipSpacesBefore(offset: number): number {
      let start = offset
      while (isSpaceOrTab(source.text[start - 1])) start--
      return start
    }

    /**
     * Whether a directive can share the line of a hidden form: it is closed and
     * written on one line.
     */
    function sharesLine(directive: Trivia | undefined): directive is Trivia {
      return (
        directive !== undefined &&
        isClosedDirective(directive) &&
        !source.text.slice(...directive.range).includes("\n")
      )
    }

    /**
     * Places each hidden form and the closed directives written on one line
     * beside it (docs/compatibility.md, Where a hidden form stands). Where a
     * statement or a part of one follows the form on its line, the directives
     * become a part of what is printed for the form, so that they move with it
     * to a line they share. Where none does, they stay behind the text that
     * they follow, and a form that stands apart from one keeps one space.
     * `statements` is in the order of the text. Returns the forms that touch a
     * directive now printed with them, each with the offset where it starts.
     */
    function placeDirectivesBesideForms(
      statements: Map<Node, AtomLayout>,
    ): ReadonlyMap<Node, number> {
      const touched = new Map<Node, number>()
      const entries = [...statements]
      for (const [index, [item, layout]] of entries.entries()) {
        if (forms.byStart.get(item.range[0]) !== item) continue
        const previousEnd = entries[index - 1]?.[1].atoms.at(-1)!.end ?? 0
        const before: Atom[] = []
        let start = item.range[0]
        for (;;) {
          const directive = findDirectiveEndingAt(
            source,
            skipSpacesBefore(start),
          )
          if (!sharesLine(directive) || directive.range[0] < previousEnd) break
          start = directive.range[0]
          before.unshift({ start, end: directive.range[1] })
        }
        if (endingForms.has(item)) {
          const end = before.at(-1)?.end
          if (end !== undefined && end < item.range[0])
            formsAfterDirectives.add(item)
          continue
        }
        const after: Atom[] = []
        let read = item.range[1]
        for (;;) {
          while (isSpaceOrTab(source.text[read])) read++
          const directive = findTriviaAt(source, read)
          if (directive?.type !== "Directive" || !sharesLine(directive)) break
          after.push({ start: read, end: (read = directive.range[1]) })
        }
        // The directives before another form are that form's.
        if (
          entries[index + 1]?.[1].atoms[0].start !== read ||
          forms.byStart.has(read)
        )
          after.length = 0
        const atoms = [...before, ...layout.atoms, ...after]
        const rules = new Map(layout.rules)
        for (let at = 1; at < atoms.length; at++) {
          if (at > before.length && at < before.length + layout.atoms.length)
            continue
          const touches = atoms[at - 1].end === atoms[at].start
          rules.set(atoms[at].start, touches ? "none" : "space")
        }
        if (before.at(-1)?.end === layout.atoms[0].start)
          touched.set(item, layout.atoms[0].start)
        statements.set(item, { ...layout, atoms, rules })
      }
      return touched
    }

    /**
     * Where a form that a directive touches starts a printed line with it, one
     * space stands between them. The two stay on a line behind other things,
     * and touching, where they stand beside another form, keep a written gap,
     * or follow text on a line that is kept together (docs/compatibility.md,
     * Where a hidden form stands).
     */
    function spaceDirectivesThatStartLines(
      statements: Map<Node, AtomLayout>,
      touched: ReadonlyMap<Node, number>,
      formsBeforeWrittenGaps: ReadonlySet<Node>,
    ): void {
      for (const [item, formStart] of touched) {
        const layout = statements.get(item)!
        const { start } = layout.atoms[0]
        const line = lineStartOf(source, start)
        if (
          followsBesideForm(item, start) ||
          formsBeforeWrittenGaps.has(item) ||
          ((kept.joined.has(line) || kept.verbatim.has(line)) &&
            textRead(source, line, start).trim() !== "")
        )
          continue
        statements.set(item, {
          ...layout,
          rules: new Map(layout.rules).set(formStart, "space"),
        })
      }
    }

    /** Only authored body boundaries join lines; inner component gaps do not. */
    function collectBodyHidden(body: readonly Statement[]): void {
      for (const item of body) {
        appendItems(headerForms, layouts.headerSuffixes?.(item) ?? [])
        appendItems(allHidden, layouts.prefixes?.(item) ?? [])
        if (item.type === layouts.ignoredType) allHidden.push(item)
        appendItems(allHidden, layouts.suffixes?.(item) ?? item.textAfter ?? [])
        const isUnit = item.type !== layouts.ignoredType
        if (isUnit) {
          breaks.push(item.range[0])
          starts.push(item.range[0])
        }
        const selected = layouts.statement(source, item, options)
        if ("body" in selected) collectBodyHidden(selected.body)
        // So does a statement that keeps the gap before it as written.
        else if (
          layouts.writtenGapBefore?.(source, item) === true ||
          (layouts.breaksOwnLines?.(source, item) === true
            ? holdsTextOverLines(source, item.range)
            : staysOverLines(source, item.range, selected))
        )
          keepingLines.push(item.range)
        if (isUnit) {
          let end = item.range[1]
          while (
            isSpaceOrTab(source.text[end]) ||
            source.ignoredSemicolons.has(end)
          )
            end++
          // A comment stays on the line of what it follows.
          if (findTriviaAt(source, end)?.type !== "Comment") breaks.push(end)
        }
      }
    }

    /**
     * The forms that keep the gap before them as written, as the statement
     * that follows them on their line keeps the gap before it: both then stay
     * on the line that they follow, as they do with a directive in the place of
     * the form (docs/eventmodeling.md, Statements one per line). A form that
     * starts its line keeps nothing. `entries` is in the order of the text.
     */
    function findFormsBeforeWrittenGaps(
      entries: readonly (readonly [Node, AtomLayout])[],
      bodyStatements: ReadonlyMap<Node, Statement>,
    ): ReadonlySet<Node> {
      const found = new Set<Node>()
      // Right to left, so that the form that follows is decided first.
      for (let index = entries.length - 2; index >= 0; index--) {
        const [item, layout] = entries[index]
        const [next, nextLayout] = entries[index + 1]
        if (
          forms.byStart.get(item.range[0]) !== item ||
          startingForms.has(item) ||
          lineStartOf(source, layout.atoms[0].start) !==
            lineStartOf(source, nextLayout.atoms[0].start)
        )
          continue
        const statement = bodyStatements.get(next)
        if (
          found.has(next) ||
          (statement !== undefined &&
            layouts.writtenGapBefore?.(source, statement) === true)
        )
          found.add(item)
      }
      return found
    }

    /**
     * Whether a statement or a part of one starts on the line from `line` to
     * `end` after other text of the line, so that breaking the line changes
     * what is printed.
     */
    function holdsLaterStart(line: number, end: number): boolean {
      let content = line
      while (isSpaceOrTab(source.text[content])) content++
      const next = starts[findFirstIndex(starts, (at) => at > content)]
      return next !== undefined && next < end
    }

    /**
     * The offsets of the `;` that follow `end`, where the line rule ignores
     * them on a line that is broken: they are printed touching what they
     * follow, so that the break comes after them and the rule ignores them
     * there as well (docs/compatibility.md, Lines that hold a `;`).
     */
    function semicolonsEndingLine(end: number): readonly number[] {
      const found: number[] = []
      if (!brokenLines.has(lineStartOf(source, end))) return found
      for (let offset = end; ; offset++) {
        while (isSpaceOrTab(source.text[offset])) offset++
        if (!source.ignoredSemicolons.has(offset)) return found
        found.push(offset)
      }
    }

    /** `layout` with the `;` of `semicolonsEndingLine` after it. */
    function withSemicolonsEndingLine(layout: AtomLayout): AtomLayout {
      const semicolons = semicolonsEndingLine(findLayoutEnd(layout))
      if (semicolons.length === 0) return layout
      const rules = new Map(layout.rules)
      for (const offset of semicolons) rules.set(offset, "none")
      const atoms = semicolons.map((start) => ({ start, end: start + 1 }))
      return { ...layout, atoms: [...layout.atoms, ...atoms], rules }
    }

    /** The same suffix and hidden-boundary path prints every authored body. */
    function printBody(
      body: readonly Statement[],
      start: number,
      end: number,
      depth: number,
      isTopLevel: boolean,
      openingHiddenEnds: ReadonlySet<number>,
      {
        rangeEnded = false,
        owner,
        printedOutside = new Set(),
      }: {
        /** Whether the body ends where its last statement ends. */
        readonly rangeEnded?: boolean
        /** The statement whose body this is. */
        readonly owner?: Statement
        /** The forms at its end that the containing block prints. */
        readonly printedOutside?: ReadonlySet<Node>
      } = {},
    ): PrintedBlock {
      const indentation = {
        statement: indentationOf(options, depth),
        continuation: indentationOf(options, depth + 1),
      }
      const ownBody = body.filter((item) => !printedOutside.has(item))
      const hidden: Node[] = ownBody.flatMap((item) => [
        ...(layouts.prefixes?.(item) ?? []),
        ...(item.type === layouts.ignoredType ? [item] : []),
      ])
      const statements = new Map<Node, AtomLayout>()
      // Prefixes and suffixes can be as numerous as body statements. Resolve
      // membership directly, rather than searching the body for each form.
      const bodyStatements = new Map<Node, Statement>(
        body.map((item) => [item, item]),
      )
      const nested = new Map<Node, HiddenBodyLayout<Statement>>()
      /** The forms at the end of a child body that this block prints. */
      const handedOut = new Map<Node, ReadonlySet<Node>>()
      const freeEnds = findEndsAfter(body, owner, layouts.needsNoLineEnd)
      const optionalEnds = findEndsAfter(body, owner, layouts.acceptsNoLineEnd)
      if (owner !== undefined)
        appendItems(hidden, layouts.headerSuffixes?.(owner) ?? [])
      for (const item of ownBody) {
        let selected = layouts.statement(printedSource, item, options)
        const prefixes = layouts.prefixes?.(item) ?? []
        const prefixEnd = prefixes.at(-1)?.range[1]
        const ownedHeader = "body" in selected ? selected.header : selected
        // As with suffixes below, a protected atom crossing this boundary
        // remains whole (docs/eventmodeling.md, Semicolons).
        if (
          prefixEnd !== undefined &&
          prefixes.every((prefix) =>
            hasExactAtom(ownedHeader.atoms, prefix.range),
          )
        ) {
          for (const prefix of prefixes)
            statements.set(prefix, {
              atoms: [{ start: prefix.range[0], end: prefix.range[1] }],
              rules: new Map(),
              outdented: new Set(),
              lineBreaks: "kept",
            })
          const trimmed = {
            ...ownedHeader,
            atoms: ownedHeader.atoms.filter((atom) => atom.start >= prefixEnd),
          }
          selected =
            "body" in selected ? { ...selected, header: trimmed } : trimmed
        }
        const selectedLayout =
          "body" in selected
            ? "closing" in selected
              ? selected.closing
              : selected.header
            : selected
        // A protected opening prefix can already contain a child's value.
        // Keep its suffix as a body boundary, but do not print those covered
        // atoms again (docs/cynefin.md, Hidden boundaries and Semicolons).
        const layout = {
          ...selectedLayout,
          // The atoms from `end` on are printed by the containing block.
          atoms: selectedLayout.atoms.filter(
            (atom) => atom.end > start && atom.start < end,
          ),
        }
        const suffixes = (
          layouts.suffixes?.(item) ??
          item.textAfter ??
          []
        ).filter((suffix) => !printedOutside.has(suffix))
        appendItems(hidden, suffixes)
        // The forms at the end of a body without a closer, where a statement
        // follows on their line, stand between this statement and that one,
        // so this block prints them, at its own depth
        // (docs/compatibility.md, Where a hidden form stands).
        const outside =
          "end" in selected &&
          suffixes.length > 0 &&
          !endingForms.has(suffixes.at(-1)!)
            ? suffixes
            : []
        if ("body" in selected) {
          if (outside.length > 0 && "end" in selected) {
            // The directives before the forms are printed with them.
            let childEnd = outside[0].range[0]
            for (;;) {
              while (isSpaceOrTab(source.text[childEnd - 1])) childEnd--
              const directive = findDirectiveEndingAt(source, childEnd)
              if (directive === undefined) break
              childEnd = directive.range[0]
            }
            selected = { ...selected, end: childEnd }
            handedOut.set(item, new Set(outside))
          }
          nested.set(item, selected)
        }
        // A protected segment can span a suffix boundary. Keep that layout
        // whole rather than cutting an indivisible atom.
        const firstSuffix = suffixes.at(0)
        if (
          firstSuffix === undefined ||
          (outside.length === 0 &&
            suffixes.some(
              (suffix) => !hasExactAtom(layout.atoms, suffix.range),
            ))
        ) {
          if (layout.atoms.length > 0) statements.set(item, layout)
          continue
        }
        const beforeSuffix = layout.atoms.filter(
          (atom) => atom.end <= firstSuffix.range[0],
        )
        if (beforeSuffix.length > 0)
          statements.set(item, {
            ...layout,
            atoms: outside.length > 0 ? layout.atoms : beforeSuffix,
          })
        // Suffix forms are real nodes too. Give their exterior trivia to the
        // shared block printer, including between suffixes of the same statement
        // (diagrams/packet.md, Grammar; docs/packet.md, Blank lines and Comments).
        for (const suffix of suffixes) {
          statements.set(suffix, {
            atoms: [{ start: suffix.range[0], end: suffix.range[1] }],
            rules: new Map(),
            outdented: new Set(),
            lineBreaks: "kept",
          })
        }
      }
      const touched = keepsHiddenFormLines(source)
        ? new Map<Node, number>()
        : placeDirectivesBesideForms(statements)
      for (const [item, layout] of statements)
        statements.set(item, withSemicolonsEndingLine(layout))
      const formsBeforeWrittenGaps = findFormsBeforeWrittenGaps(
        [...statements],
        bodyStatements,
      )
      spaceDirectivesThatStartLines(statements, touched, formsBeforeWrittenGaps)
      for (const [item, layout] of nested)
        nested.set(item, {
          ...layout,
          header: withSemicolonsEndingLine(layout.header),
          ...("end" in layout
            ? {
                end:
                  (semicolonsEndingLine(layout.end).at(-1) ?? layout.end - 1) +
                  1,
              }
            : {}),
        })
      const hiddenEnds = new Set(hidden.map((item) => item.range[1]))
      const rules = hiddenBlockRules(
        source,
        hiddenEnds,
        forms,
        { free: freeEnds, optional: optionalEnds },
        kept,
        (item: Node) => {
          const bodyLayout = nested.get(item)
          return bodyLayout !== undefined && "end" in bodyLayout
            ? bodyLayout.end
            : findLayoutEnd(statements.get(item)!)
        },
        openingHiddenEnds,
        headerTextEnd,
      )
      return printBlock(
        [...statements].map(([item, layout]) => {
          const nestedLayout = nested.get(item)
          if (nestedLayout === undefined)
            return printAtoms(source, layout, indentation).doc
          const nestedBody = printBody(
            nestedLayout.body,
            findLayoutEnd(nestedLayout.header),
            "closing" in nestedLayout
              ? layout.atoms[0].start
              : nestedLayout.end,
            depth + 1,
            false,
            new Set(),
            {
              rangeEnded: "end" in nestedLayout,
              owner: item as Statement,
              printedOutside: handedOut.get(item),
            },
          )
          if (!("closing" in nestedLayout))
            return printOpenBlock(
              openingLine(
                printAtoms(source, nestedLayout.header, indentation).doc,
                nestedBody,
                false,
              ),
              nestedBody,
              depth,
              options,
            )
          return printClosedBlock(
            openingLine(
              printAtoms(source, nestedLayout.header, indentation).doc,
              nestedBody,
              false,
            ),
            nestedBody,
            printAtoms(source, layout, indentation).doc,
            depth,
            options,
          )
        }),
        source,
        {
          statements: [...statements.keys()],
          start,
          end,
          isTopLevel,
        },
        {
          ...rules,
          spacesLeadingComment: layouts.spacesLeadingComment,
          ...(isTopLevel ? { omittedRanges: headerLayout.omittedRanges } : {}),
          printedStart: (item) => {
            const layout = nested.get(item)?.header ?? statements.get(item)!
            return layout.atoms[0].start
          },
          writtenGapBefore: (item) => {
            const statement = bodyStatements.get(item)
            if (statement === undefined) return false
            if (
              layouts.writtenGapBefore?.(source, statement) === true ||
              formsBeforeWrittenGaps.has(item)
            )
              return true
            if (!rangeEnded || statement !== body[0]) return false
            // A form that stays behind is laid out as other lines are.
            const prefix = layouts.prefixes?.(statement).at(-1)
            return prefix !== undefined && !endingForms.has(prefix)
          },
          // A form that ends its line stays behind the text that it follows,
          // and forms side by side share a line.
          joinsPreviousLine: (item) =>
            (endingForms.has(item) && !startingForms.has(item)) ||
            followsBesideForm(item, statements.get(item)!.atoms[0].start),
          inlineGapBefore,
          holdsStatements: (item) => nested.has(item),
          ...(isTopLevel && splitsHeaderLine
            ? { keepsOpeningLine: false }
            : {}),
        },
      )
    }
  }

  return { print, keepsPrefix }
}

/**
 * The header `:` that is left out before the statement, with nothing but
 * whitespace and directives between them: whether it touches the statement,
 * with directives alone between them, and whether a directive stands before
 * it, with whitespace alone between them.
 */
function findLeftOutColonBefore(
  source: Source,
  statement: Node,
):
  | {
      readonly offset: number
      readonly touches: boolean
      readonly followsDirective: boolean
    }
  | undefined {
  const colon = findRunStart(source, statement.range[0], true) - 1
  if (findRespellings(source).get(colon)?.text !== "") return undefined
  let before = colon
  while (isWhitespace(source.text.charAt(before - 1))) before--
  return {
    offset: colon,
    touches: findRunStart(source, statement.range[0], false) - 1 === colon,
    followsDirective: findDirectiveEndingAt(source, before) !== undefined,
  }
}

/**
 * Whether a `%%` comment on the line from `line` to `end` holds a `;` in a text
 * with `style` or `classDef` and a `#`, without which the line rule ignores no
 * `;`. Which `;` it ignores there also depends on the gaps as printed and on a
 * `:` of the header that is left out, which are not read yet. The whole text is
 * read, since formatting moves other statements onto and off that line.
 */
function holdsSemicolonAfterComment(
  source: Source,
  line: number,
  end: number,
): boolean {
  return (
    (source.text.includes("style") || source.text.includes("classDef")) &&
    source.text.includes("#") &&
    findTriviaBetween(source, line, end).some(
      (item) =>
        item.type === "Comment" &&
        source.text.startsWith("%%", item.range[0]) &&
        source.text.slice(item.range[0], end).includes(";"),
    )
  )
}

/**
 * `lineBreaks` with the offsets where the comments from `line` to `end` start:
 * a comment goes to the next line with what follows it.
 */
function withCommentStarts(
  source: Source,
  line: number,
  end: number,
  lineBreaks: readonly number[],
): readonly number[] {
  const starts = findTriviaBetween(source, line, end)
    .filter((item) => item.type === "Comment")
    .map((item) => item.range[0])
  return [...new Set([...lineBreaks, ...starts])].sort((a, b) => a - b)
}

/**
 * Whether a line that is kept as written starts after `start` and before `end`,
 * where there is an `end`.
 */
function holdsVerbatimDescriptionLine(
  source: Source,
  start: number,
  end: number | undefined,
): boolean {
  return (
    end !== undefined &&
    [...(source.verbatimDescriptionLines ?? [])].some(
      (line) => line > start && line < end,
    )
  )
}

/**
 * The source in which no description block keeps the line that starts at
 * `line` as written.
 */
function withoutVerbatimLine(source: Source, line: number): Source {
  if (source.verbatimDescriptionLines?.has(line) !== true) return source
  const lines = new Set(source.verbatimDescriptionLines)
  lines.delete(line)
  return { ...source, verbatimDescriptionLines: lines }
}

/** The source with the line that starts at `line` printed as written. */
function withVerbatimLine(source: Source, line: number): Source {
  return {
    ...source,
    verbatimDescriptionLines: new Set([
      ...(source.verbatimDescriptionLines ?? []),
      line,
    ]),
  }
}

/**
 * Where the run of directives, and with `whitespace` of whitespace, that ends
 * at `end` starts.
 */
function findRunStart(
  source: Source,
  end: number,
  whitespace: boolean,
): number {
  let start = end
  for (;;) {
    const directive = findDirectiveEndingAt(source, start)
    if (directive !== undefined) start = directive.range[0]
    else if (whitespace && isWhitespace(source.text.charAt(start - 1))) start--
    else return start
  }
}

/** Whether an ordered atom list contains exactly this authored range. */
function hasExactAtom(atoms: readonly Atom[], range: Range): boolean {
  const first = findFirstIndex(atoms, (atom) => atom.start >= range[0])
  for (let index = first; index < atoms.length; index++) {
    const atom = atoms[index]
    if (atom.start !== range[0]) break
    if (atom.end === range[1]) return true
  }
  return false
}

/**
 * Whether the printed header and the printed line of the statement after it
 * have a space, tab, or line break between their words once their directives
 * are gone, which mermaid.js removes before it reads the line.
 */
function staysApart(header: Doc, line: Doc): boolean {
  const word = textBesideDirectives(header).trimEnd()
  const next = textBesideDirectives([header, line]).charAt(word.length)
  return isSpaceOrTab(next) || next === "\n" || next === "\r"
}

/**
 * Whether a `;` follows the header word, which starts at `range`, in the
 * printed text once mermaid.js has removed the directives.
 */
function meetsSemicolon(source: Source, printed: Doc, range: Range): boolean {
  return textAfterHeaderWord(source, printed, range)?.startsWith(";") === true
}

/**
 * Whether the header word, which starts at `range`, joins the text after it in
 * the printed text once mermaid.js has removed the directives.
 */
function joinsHeaderWord(source: Source, printed: Doc, range: Range): boolean {
  const next = textAfterHeaderWord(source, printed, range)?.charAt(0)
  return next !== undefined && next !== "" && !isWhitespace(next)
}

/**
 * What follows the header word, which starts at `range`, in the printed text
 * once mermaid.js has removed the directives, or undefined where the text does
 * not start with the word. It removes them twice: first those of the tree, each
 * found by its text, since no mark ends one that is not closed, which also
 * takes the whitespace after it; then what that brings together, as around a
 * nested directive.
 */
function textAfterHeaderWord(
  source: Source,
  printed: Doc,
  range: Range,
): string | undefined {
  const word = source.text.slice(...range)
  const text = printDoc(printed)
  if (!text.startsWith(word)) return undefined
  let rest = text.slice(word.length)
  let from = 0
  for (const directive of source.root.directives) {
    // One before the header is not in the printed text, and its text may be
    // that of a later one.
    if (directive.range[0] < range[1]) continue
    const written = source.text.slice(...directive.range)
    const found = rest.indexOf(written, from)
    if (found < 0) continue
    let end = found + written.length
    while (
      !directive.closed &&
      end < rest.length &&
      isWhitespace(rest.charAt(end))
    )
      end++
    rest = rest.slice(0, found) + rest.slice(end)
    from = found
  }
  return textBesideDirectives(rest)
}

/** The printed text on lines of any width. */
function printDoc(printed: Doc): string {
  return printer.printDocToString(printed, {
    printWidth: Number.POSITIVE_INFINITY,
    tabWidth: 2,
    useTabs: false,
  }).formatted
}

/**
 * Whether the statement at `range` is written over several lines and printed
 * over several lines too: the line breaks that its layout does not join, as of
 * a text or of a data block over lines. A line break in a directive ends no
 * line.
 */
function staysOverLines(
  source: Source,
  range: Range,
  layout: AtomLayout,
): boolean {
  if (!spansLines(source, ...range)) return false
  const printed = printAtoms(source, layout, {
    statement: "",
    continuation: "",
  }).doc
  let inDirectives = 0
  for (const [start, end] of findDirectiveRangesBetween(source, ...range))
    inDirectives += countLineFeeds(
      source.text.slice(start, Math.min(end, range[1])),
    )
  return countLineFeeds(printDoc(printed)) > inDirectives
}

/** How many line feeds a text holds. */
function countLineFeeds(text: string): number {
  return text.split("\n").length - 1
}

/** Whether a token or a comment of the statement at `range` holds lines. */
function holdsTextOverLines(source: Source, range: Range): boolean {
  return (
    findTriviaBetween(source, ...range).some(
      (item) => item.type === "Comment",
    ) ||
    findTokensBetween(source, ...range).some(
      (token) =>
        token.type !== "Directive" &&
        source.text.slice(...token.range).includes("\n"),
    )
  )
}

/** The printed text without its directives. */
function textBesideDirectives(printed: Doc): string {
  let rest = printDoc(printed)
  for (let open = rest.indexOf("%%{"); open >= 0; open = rest.indexOf("%%{")) {
    const close = rest.indexOf("}%%", open)
    rest = rest.slice(0, open) + (close < 0 ? "" : rest.slice(close + 3))
  }
  return rest
}

/**
 * Of the hidden forms, those that no statement follows on their line, and that
 * therefore stay behind what stands before them there; comments, directives,
 * and other such forms may follow (docs/compatibility.md, Where a hidden form
 * stands).
 */
function findFormsEndingLines(
  source: Source,
  forms: readonly Node[],
): ReadonlySet<Node> {
  const ending = new Set<Node>()
  const endsByStart = new Map<number, number>()
  // Right to left, so that a form that follows is decided first.
  for (const form of forms.toSorted((a, b) => b.range[0] - a.range[0])) {
    const end = lineEndOf(source, form.range[1])
    let read = form.range[1]
    const trivia = findTriviaBetween(source, read, end)
    let next = 0
    while (read < end) {
      if (isSpaceOrTab(source.text[read])) read++
      else if (trivia[next]?.range[0] === read) read = trivia[next++].range[1]
      else if (endsByStart.has(read)) read = endsByStart.get(read)!
      else break
      while (next < trivia.length && trivia[next].range[0] < read) next++
    }
    if (source.text.slice(read, lineEndOf(source, read)).trim() !== "") continue
    ending.add(form)
    endsByStart.set(form.range[0], form.range[1])
  }
  return ending
}
