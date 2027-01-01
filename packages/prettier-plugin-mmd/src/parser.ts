import type { Parser, ParserOptions } from "prettier"
import type { Node, Position, Range, Root } from "@mmd-toolkit/ast"
import type { ParseError } from "@mmd-toolkit/parser"
import { parse } from "@mmd-toolkit/parser"
import { readOpenYaml } from "./printers/acc-value-join.ts"
import {
  prepareDescriptionBlocksAndCynefinLines,
  writeMemberSpacing,
} from "./printers/accessibility-form.ts"
import { agentflowLayouts } from "./printers/agentflow.ts"
import { breakC4DescriptionLines } from "./printers/c4.ts"
import { flowchartLayouts } from "./printers/flowchart.ts"
import { writesSemicolonMember } from "./printers/flowchart-clusters.ts"
import {
  trimLineEndsAfterTitleSemicolons,
  trimSemicolonsAfterEmptyStyles,
} from "./printers/graph-kept-lines.ts"
import { removeLeftOutBlockSemicolons } from "./printers/layout.ts"
import {
  breakRailroadCallLines,
  simplifyRailroadRules,
} from "./printers/railroad-layout.ts"
import { spaceSeparatorsBeforeJoins } from "./printers/separators-before-joins.ts"
import type { DiagramPrinter, DiagramTextRules } from "./printers/index.ts"
import { diagramPrinters, diagramTextRules } from "./printers/index.ts"
import type { Source } from "./printers/source.ts"
import {
  createSource,
  trimLineEndsAfterDirectives,
  trimLineEndsAfterWordArguments,
} from "./printers/source.ts"
import { respellingsOf } from "./printers/spelling.ts"
import { chooseQuoteMarks } from "./printers/tag-attributes.ts"

/**
 * A document whose diagram type has a printer. Prettier walks from this node
 * into `root`, the tree the parser returned, and into `keptQuotes` when
 * there are two layouts to compare.
 *
 * This departs from Prettier's usual shape, where the parser's tree is the
 * top node, for two reasons:
 *
 * - The wrapper carries what is decided once while parsing: the printer of
 *   the diagram type, and the printing context (`source`).
 * - It keeps `Root.comments` away from Prettier's own comment handling.
 *   Prettier reads a `comments` array on the top node, attaches each comment
 *   to a node, and throws for every comment that no printer printed that
 *   way. The diagram printers do not use that mechanism: they print
 *   comments and directives from the source between the things they print,
 *   because a directive can lie inside a name or touch a token without
 *   whitespace, and a comment can lie inside a statement written over
 *   several lines, where attaching them to nodes would move them.
 */
export interface FormattedDocument {
  readonly type: "FormattedDocument"
  readonly range: Range
  readonly root: Root
  /** The same text printed without moving or removing double quotes. */
  readonly keptQuotes?: FormattedDocument
  /**
   * The same text with what a hidden yaml block leaves open kept as written,
   * and what the layout must leave as it is to be printed instead
   * (docs/compatibility.md, Accessibility lines that the oldest version reads
   * to the end).
   */
  readonly keptOpenYaml?: FormattedDocument
  readonly openYaml?: string
  /** The printer of the diagram type, chosen once while parsing. */
  readonly printDiagram: DiagramPrinter
  /** The source text with the tree, for the printers. */
  readonly source: Source
  /** Constraints selected with the diagram printer, when it needs them. */
  readonly textRules: DiagramTextRules | undefined
}

/** Every node Prettier walks through. */
export type MermaidAst = FormattedDocument | Node

/**
 * Parses Mermaid text and prepares the layouts for its diagram type.
 *
 * A `ParseError` is rethrown with its position in the shape Prettier uses
 * for its code frame. Any other error, such as a bug in the parser, is
 * rethrown unchanged.
 */
export function parseDocument(
  text: string,
  options?: ParserOptions<MermaidAst>,
): FormattedDocument {
  const written = parseText(text)
  const document = prepareDocument(written, options)
  const openYaml = readOpenYaml(written.source)
  if (openYaml === undefined) return document
  const kept = parseText(written.source.text, false, true)
  return {
    ...document,
    openYaml,
    keptOpenYaml: prepareDocument(kept, options),
  }
}

/**
 * What the printed `text` holds of what a hidden yaml block leaves open (see
 * `readOpenYaml`), or undefined where it holds nothing or does not parse.
 */
export function readPrintedOpenYaml(text: string): string | undefined {
  try {
    return readOpenYaml(parseText(text).source)
  } catch {
    return undefined
  }
}

/**
 * The document without the `;` that its description blocks leave out: what
 * follows reads the text as it is without them (docs/compatibility.md, A `;`
 * at the end of a line of a description block). Without one, another can be
 * left out, so the text is read again until none is.
 */
function withoutLeftOutSemicolons(
  document: FormattedDocument,
): FormattedDocument {
  let current = document
  for (;;) {
    const next = readAgain(
      current,
      removeLeftOutBlockSemicolons(current.source),
    )
    if (next === current) return current
    current = next
  }
}

/** Reads the text again where a layout needs it written in another way. */
function prepareDocument(
  written: FormattedDocument,
  options: ParserOptions<MermaidAst> | undefined,
): FormattedDocument {
  const readable = withoutLeftOutSemicolons(written)
  const text = readable.source.text
  // Whitespace at the ends of the lines that a directive takes after a word is
  // left out before the text is printed. mermaid.js reads both texts the same,
  // so an error in reading the shorter one is a fault of the plugin and is
  // thrown.
  const trimmed = trimLineEndsAfterWordArguments(text, readable.root.directives)
  const argumentsTrimmed =
    trimmed === undefined
      ? readable
      : parseText(trimmed, false, readable.source.keepsOpenYaml)
  // The same holds for the blanks after a directive that ends a title or
  // accessibility line.
  const shortened = trimLineEndsAfterDirectives(
    argumentsTrimmed.source.text,
    argumentsTrimmed.root,
  )
  const document = readAgain(argumentsTrimmed, shortened)
  const titled = readAgain(
    document,
    trimLineEndsAfterTitleSemicolons(document.source),
  )
  const chained = readAgain(
    titled,
    trimSemicolonsAfterEmptyStyles(titled.source),
  )
  // A separator beside a line feed that is joined after a directive is printed
  // as a space, so the document is read again with it written so
  // (docs/compatibility.md, Line breaks after a directive). A `;` before such a
  // separator then ends its line, so the description blocks are read once more.
  const spaced = withoutLeftOutSemicolons(
    readAgain(chained, spaceSeparatorsBeforeJoins(chained.source)),
  )
  // Read the line ends that C4 prints before deciding which descriptions
  // end their line, including those rewritten before layout.
  const broken = readAgain(
    spaced,
    breakC4DescriptionLines(spaced.source, options),
  )
  // Read the argument lines of railroad calls before deciding which lines
  // stay together (docs/railroad.md, Semicolons), once the forms of a rule
  // that draw the same are in their one form.
  const simplified = readAgain(broken, simplifyRailroadRules(broken.source))
  const calls = readAgain(
    simplified,
    breakRailroadCallLines(simplified.source, options),
  )
  const final = splitDescriptionLines(calls)
  const { source } = final
  const prepared = withBlockIndentation(final, options)
  if (
    source.quoteMarks === undefined ||
    !respellingsOf(source).movesOrRemovesQuotes
  )
    return prepared
  // Prettier caches the Doc of each node, so the two layouts need separate
  // trees of the same text (docs/compatibility.md, Strings between `"`).
  return {
    ...prepared,
    keptQuotes: withBlockIndentation(
      carrySemicolonMember(
        keepDescriptionLines(
          parseText(source.text, true, source.keepsOpenYaml),
          source.verbatimDescriptionLines,
        ),
        source.writesSemicolonMember,
      ),
      options,
    ),
  }
}

/** The document with the indentation that it is printed with. */
function withBlockIndentation(
  document: FormattedDocument,
  options: ParserOptions<MermaidAst> | undefined,
): FormattedDocument {
  if (options === undefined) return document
  const { tabWidth, useTabs } = options
  return {
    ...document,
    source: { ...document.source, blockIndentation: { tabWidth, useTabs } },
  }
}

/**
 * The document with the lines after its description blocks split, and the
 * description and cynefin lines that stay as written marked, so that they are
 * kept even when other blocks are rewritten before layout
 * (docs/compatibility.md, A description block on one line).
 *
 * A split is judged by the members of the text as it is read, and the spacing
 * of the layouts can change them. So while the members keep a line from being
 * split, the text is read again: with the other lines split, or, where no line
 * is left to split, with the spacing that changes the members written, if a
 * line can then be split (docs/flowchart.md, Statements one per line). It is
 * read again as well while the part of a line that a block written over lines
 * moves to a line of its own is left to judge there. Each round that goes on
 * turns a block into its `:` form, so the rounds end.
 */
function splitDescriptionLines(document: FormattedDocument): FormattedDocument {
  let current = document
  for (;;) {
    const { type } = current.source.root.body
    const graph =
      type === "FlowchartDiagram"
        ? flowchartLayouts
        : type === "AgentflowDiagram"
          ? agentflowLayouts
          : undefined
    const { text, verbatim, keptByMembers, deferred } =
      prepareDescriptionBlocksAndCynefinLines(current.source, graph)
    const split = readAgain(current, text)
    if (split !== current) {
      if (!keptByMembers && !deferred) {
        return keepDescriptionLines(split, new Set(verbatim.values()))
      }
      current = split
      continue
    }
    const kept = keepDescriptionLines(current, new Set(verbatim.keys()))
    if (!keptByMembers) return kept
    // The layouts see the lines that are kept, as when they print them.
    const spaced = readAgain(current, writeMemberSpacing(kept.source, graph!))
    if (spaced === current) return kept
    const next = readAgain(
      spaced,
      prepareDescriptionBlocksAndCynefinLines(spaced.source, graph).text,
    )
    // Where no line can be split even so, the spacing is left to the layouts.
    if (next === spaced) return kept
    current = next
  }
}

/** The document told of the `;` member of the text before it was rewritten. */
function carrySemicolonMember(
  document: FormattedDocument,
  written: boolean | undefined,
): FormattedDocument {
  if (written === undefined) return document
  const source = { ...document.source, writesSemicolonMember: written }
  return { ...document, source }
}

/** The document with the starts of the description lines printed as written. */
function keepDescriptionLines(
  document: FormattedDocument,
  lines: ReadonlySet<number> | undefined,
): FormattedDocument {
  if (lines === undefined || lines.size === 0) return document
  return {
    ...document,
    source: { ...document.source, verbatimDescriptionLines: lines },
  }
}

/**
 * The document of `rewritten`, or `document` where there is no rewritten text
 * or it does not parse, so that the text is printed as it is.
 */
function readAgain(
  document: FormattedDocument,
  rewritten: string | undefined,
): FormattedDocument {
  if (rewritten === undefined) return document
  try {
    return carrySemicolonMember(
      parseText(rewritten, false, document.source.keepsOpenYaml),
      document.source.writesSemicolonMember ??
        writesSemicolonMember(document.source),
    )
  } catch {
    return document
  }
}

/** Parses the text and chooses the printer of its diagram type. */
function parseText(
  text: string,
  keepsWrittenQuotes = false,
  keepsOpenYaml = false,
): FormattedDocument {
  const range: Range = [0, text.length]
  let root: Root
  try {
    root = parse(text)
  } catch (error) {
    if (isParseError(error)) throw toPrettierError(error, text)
    throw error
  }
  const printDiagram = diagramPrinters[root.body.type]
  const textRules = diagramTextRules[root.body.type]
  return {
    type: "FormattedDocument",
    range,
    root,
    printDiagram,
    source: createSource(
      text,
      root,
      textRules?.keepsCommentLines,
      keepsWrittenQuotes,
      chooseQuoteMarks(text),
      keepsOpenYaml,
    ),
    textRules,
  }
}

/**
 * Checks by name rather than with `instanceof`, so that the check also holds
 * when two copies of the parser are installed.
 */
function isParseError(error: unknown): error is ParseError {
  return error instanceof Error && error.name === "ParseError"
}

/**
 * Converts a `ParseError` to the error Prettier reports with a code frame.
 *
 * Prettier counts lines as its code frame does: a line ends at a line feed,
 * a carriage return, U+2028, and U+2029, and a column is 1-based. The
 * parser counts the lines that Mermaid has, which end at the first three
 * only, so the position is made again from the offsets of the error. An
 * error that ends at the start of a line has no end: the code frame fails
 * on a line that is empty or does not exist. The original error is kept as
 * the `cause`.
 */
function toPrettierError(error: ParseError, text: string): SyntaxError {
  const converted = new SyntaxError(error.message, { cause: error })
  const start = findPosition(text, error.range[0])
  const end = findPosition(text, error.range[1])
  const endsAtLineStart = end.column === 1 && end.line > start.line
  return Object.assign(converted, {
    loc: endsAtLineStart ? { start } : { start, end },
  })
}

/**
 * The 1-based line and column of an offset, with the line ends of Prettier's
 * code frame: `\r\n`, `\n`, `\r`, U+2028, and U+2029.
 */
function findPosition(text: string, offset: number): Position {
  let line = 1
  let lineStart = 0
  for (let index = 0; index < offset; index++) {
    const character = text[index]
    if (character === "\r" && text[index + 1] === "\n") continue
    if (
      character === "\n" ||
      character === "\r" ||
      character === "\u2028" ||
      character === "\u2029"
    ) {
      line++
      lineStart = index + 1
    }
  }
  return { line, column: offset - lineStart + 1 }
}

export const mermaidParser: Parser<MermaidAst> = {
  parse: parseDocument,
  astFormat: "mermaid",
  locStart: (node) => node.range[0],
  locEnd: (node) => node.range[1],
}
