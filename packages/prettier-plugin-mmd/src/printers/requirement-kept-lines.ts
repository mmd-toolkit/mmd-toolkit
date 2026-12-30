import type {
  Range,
  RequirementDiagram,
  RequirementStatement,
} from "@mmd-toolkit/ast"
import type { BlockRules } from "./blocks.ts"
import { findWrittenStretches } from "./blocks.ts"
import { expectToken } from "./layout.ts"
import { classifyRequirementStatement } from "./requirement-layout.ts"
import {
  holdsDirection,
  holdsDirectionOnlyWhenJoined,
  holdsStatementAfter,
  sharesLinesWithSemicolonOrPercents,
} from "./accessibility-lines.ts"
import type { KeptLines } from "./kept-lines.ts"
import {
  findKeptBreaks,
  findLinesEndedBySemicolon,
  findLinesWithOwnSemicolons,
  completeKeptLines,
  findPercentDirectionLines,
  findSemicolonLines,
  holdsJoiningRegion,
  lineEndOf,
  lineStartOf,
  spansKeptBreaks,
} from "./kept-lines.ts"
import { findTokenStartingAt, type Source } from "./source.ts"

/** The kept lines of each source, found once per source. */
const keptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * The rules of a requirement diagram that say where a statement ends and which
 * statements hold others.
 */
export const requirementStretchRules: Pick<
  BlockRules<RequirementStatement>,
  "printedEnd" | "holdsStatements"
> = {
  printedEnd: (statement) => statement.range[1],
  holdsStatements: (statement) =>
    classifyRequirementStatement(statement).kind === "block",
}

/**
 * Finds the kept lines of a requirement diagram, whose statements stay
 * together (docs/requirement.md, Statements one per line): the lines that
 * hold a `;` (see `findLinesWithOwnSemicolons`; no `;` separates statements
 * in a requirement diagram, so every `;` is a character of a text or one
 * that the line rule ignores), and the lines of the `accTitle` and `accDescr`
 * statements that keep the first column (see `findAccessibilityLines`). A
 * line that a `;` decides the end of is printed as written (see
 * `findLinesEndedBySemicolon`), and so is a line that ends with a statement
 * that the next lines continue and that cannot be joined (see
 * `findLinesOfContinuedStatements`).
 */
export function findRequirementKeptLines(source: Source): KeptLines {
  const cached = keptLinesBySource.get(source)
  if (cached !== undefined) return cached
  const kept = requirementKeptLinesWith(
    source,
    findRequirementPercentDirectionLines(source),
  )
  keptLinesBySource.set(source, kept)
  return kept
}

/**
 * The kept lines of a requirement diagram where the `%%` direction statements
 * of `percentLines` stay on their lines.
 */
function requirementKeptLinesWith(
  source: Source,
  percentLines: Iterable<number>,
): KeptLines {
  const { body } = diagramOf(source)
  const lines = new Set(percentLines)
  return {
    joined: new Set([...findRequirementJoinedLines(source), ...lines]),
    verbatim: new Set([
      ...findRequirementVerbatimLines(source),
      ...findPercentLinesAfterContinuedClass(source, body, lines),
    ]),
    ownIndentation: new Set(findAccessibilityLines(source, body)),
  }
}

/** The joined lines, without those of the direction statements. */
function findRequirementJoinedLines(source: Source): ReadonlySet<number> {
  const { body } = diagramOf(source)
  return new Set([
    ...findLinesWithOwnSemicolons(source),
    ...findAccessibilityLines(source, body),
    ...findContinuedStatements(source, body).map(({ statement }) =>
      lineStartOf(source, statement.range[0]),
    ),
  ])
}

/** The lines printed as written, without those after a continued `class`. */
function findRequirementVerbatimLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findLinesEndedBySemicolon(source),
    ...findLinesWrittenForContinuedStatements(source),
  ])
}

/** The lines of the continued statements of `isKeptAsWrittenWithPrevious`. */
function findLinesWrittenForContinuedStatements(source: Source): number[] {
  const semicolonLines = findSemicolonLines(source)
  return findContinuedStatements(source, diagramOf(source).body)
    .filter((continued) =>
      isKeptAsWrittenWithPrevious(source, semicolonLines, continued),
    )
    .map(({ statement }) => lineStartOf(source, statement.range[0]))
}

/** `findPercentDirectionLines` of a requirement diagram. */
export function findRequirementPercentDirectionLines(
  source: Source,
  split: ReadonlySet<number> = new Set(),
): ReadonlySet<number> {
  return new Set(
    findPercentDirectionLines(
      source,
      diagramOf(source).body,
      (percentLines) => ({
        rules: { kept: requirementKeptLinesWith(source, percentLines) },
        writtenStretches: (kept) =>
          findRequirementWrittenStretches(source, kept),
      }),
      split,
    ),
  )
}

/**
 * The stretches of the diagram that are printed as written with the lines of
 * `kept`: a direction statement stands in no body.
 */
function findRequirementWrittenStretches(
  source: Source,
  kept: KeptLines,
): Range[] {
  const diagram = diagramOf(source)
  const keyword = expectToken(
    findTokenStartingAt(source, diagram.range[0]),
    "the header keyword",
  )
  return findWrittenStretches(source, kept, requirementStretchRules, {
    statements: diagram.body,
    start: keyword.range[1],
    end: source.text.length,
  })
}

/** The body of the requirement diagram of a source. */
function diagramOf(source: Source): RequirementDiagram {
  const { body } = source.root
  if (body.type !== "RequirementDiagram") {
    throw new Error(
      "prettier-plugin-mmd: kept lines of a non-requirement diagram",
    )
  }
  return body
}

/**
 * The statements that the next lines continue, that start after a `style`,
 * `classDef`, or `class` statement on its line, and that cannot take a line of
 * their own: the statement cannot be joined into one line (see
 * `spansKeptBreaks`), or the line keeps its statements together because it
 * holds a `;` (see `findSemicolonLines`). The lexer is still in the style
 * context after such a statement, so a string on its line starts the next
 * statement and the line feed after it, not the statement context's `newline`
 * unit, lets that statement go on: `style r fill:red "r"` and a line `:::c`
 * give r the class c, while `"r"` and `:::c` on lines of their own are
 * rejected (diagrams/requirement.md, The style context). Such a statement
 * stays on the line of the statement before it, keeps its line breaks, and its
 * lines stand at the indentation of the statements (docs/requirement.md,
 * Statements one per line).
 */
function findContinuedStatements(
  source: Source,
  statements: readonly RequirementStatement[],
): ContinuedStatement[] {
  const semicolonLines = findSemicolonLines(source)
  return statements.flatMap((statement, index) => {
    const previous = statements[index - 1]
    const line = lineStartOf(source, statement.range[0])
    const continued =
      previous !== undefined &&
      endsInStyleContext(previous) &&
      lineStartOf(source, previous.range[1] - 1) === line &&
      (spansKeptBreaks(
        source,
        findKeptBreaks(source, statement.range[0], statement.range[1]),
        statement.range[0],
        statement.range[1],
      ) ||
        semicolonLines.has(line) ||
        isWrittenWithItsLine(source, semicolonLines, statement))
    return continued ? [{ previous, statement }] : []
  })
}

/** A statement that the next lines continue, and the statement before it. */
interface ContinuedStatement {
  readonly previous: RequirementStatement
  readonly statement: RequirementStatement
}

const continuedStatementsBySource = new WeakMap<
  Source,
  ReadonlySet<RequirementStatement>
>()

/** Whether the statement is one of `findContinuedStatements`. */
export function isContinuedStatement(
  source: Source,
  statement: RequirementStatement,
): boolean {
  let continued = continuedStatementsBySource.get(source)
  if (continued === undefined) {
    continued = new Set(
      findContinuedStatements(source, diagramOf(source).body).map(
        (item) => item.statement,
      ),
    )
    continuedStatementsBySource.set(source, continued)
  }
  return continued.has(statement)
}

/**
 * Whether a comment region that joins lines makes the printer print the line
 * of a continued statement as written, from the statement before it (see
 * `holdsRegionJoiningText` and `endsInStretchPrintedAsWritten`).
 */
function isWrittenWithItsLine(
  source: Source,
  semicolonLines: ReadonlySet<number>,
  statement: RequirementStatement,
): boolean {
  return (
    endsInStretchPrintedAsWritten(source, semicolonLines, statement) ||
    holdsRegionJoiningText(
      source,
      statement.range[0],
      lineEndOf(source, statement.range[1] - 1),
    )
  )
}

/**
 * Whether the statement and the one before it are kept on their line as they
 * are written: a comment region joins the line (see `isWrittenWithItsLine`), or
 * they are not a string that starts after a statement of one line. Those are
 * the lines that keep their line breaks and have the whitespace between their
 * parts formatted (docs/requirement.md, Statements one per line).
 */
function isKeptAsWrittenWithPrevious(
  source: Source,
  semicolonLines: ReadonlySet<number>,
  { previous, statement }: ContinuedStatement,
): boolean {
  return (
    source.text[statement.range[0]] !== '"' ||
    lineStartOf(source, previous.range[0]) !==
      lineStartOf(source, statement.range[0]) ||
    isWrittenWithItsLine(source, semicolonLines, statement)
  )
}

/**
 * Whether the statement ends on a line that holds a `;` (see
 * `findSemicolonLines`), with a comment region that joins lines between the
 * statement and the end of the line (see `holdsJoiningRegion`). The line keeps
 * its statements together, so the statement and what follows it on the line
 * are one stretch, and the region makes the printer print the stretch as
 * written from the start of the statement: on a line of its own, the string
 * that starts the statement would stand alone. Without the region the stretch
 * is printed as formatted, with the statement on a line of its own. A `;` that
 * decides where the line ends makes the statement keep its line break instead
 * (see `findKeptBreaks`).
 */
function endsInStretchPrintedAsWritten(
  source: Source,
  semicolonLines: ReadonlySet<number>,
  statement: RequirementStatement,
): boolean {
  return (
    semicolonLines.has(lineStartOf(source, statement.range[1] - 1)) &&
    holdsJoiningRegion(
      source,
      statement.range[0],
      lineEndOf(source, statement.range[1] - 1),
    )
  )
}

/**
 * Whether a comment line of a region that joins the line to the text after it
 * starts in the range: where nothing follows the region, the printer puts the
 * comment on a line of its own and the parts of the statement on one line, as
 * it does without the region (docs/requirement.md, Statements one per line).
 */
function holdsRegionJoiningText(
  source: Source,
  start: number,
  end: number,
): boolean {
  return source.joiningRegions.some(
    (region) =>
      region.hasTextAfter &&
      start <= region.comment.range[0] &&
      region.comment.range[0] < end,
  )
}

/**
 * The lines of `percentLines` (see `findPercentDirectionLines`) on which a
 * `class` statement ends that starts on an earlier line: joined into one line,
 * the statement would be followed by `%%`, which mermaid.js rejects there, so
 * the lines are printed as written (docs/requirement.md, Statements one per
 * line).
 */
function findPercentLinesAfterContinuedClass(
  source: Source,
  statements: readonly RequirementStatement[],
  percentLines: ReadonlySet<number>,
): number[] {
  return statements.flatMap((statement) => {
    if (statement.type !== "RequirementClassStatement") return []
    const end = lineStartOf(source, statement.range[1] - 1)
    return end !== lineStartOf(source, statement.range[0]) &&
      percentLines.has(end)
      ? [end]
      : []
  })
}

/** Whether the lexer is in the style context after a statement, on its last line. */
function endsInStyleContext(statement: RequirementStatement): boolean {
  return (
    statement.type === "RequirementStyleStatement" ||
    statement.type === "RequirementClassDefStatement" ||
    statement.type === "RequirementClassStatement"
  )
}

/**
 * The lines of the `accTitle` and `accDescr` statements whose first printed
 * line holds `direction`, followed by whitespace and a direction (see
 * `holdsDirection`). The lexer tries the rule of a direction line before the
 * rules of the other statements, but after the rules of `accTitle` and
 * `accDescr` (diagrams/requirement.md, The statement context): at the first
 * column, `accTitle: direction LR` is a title, while after an indentation,
 * the line is a direction line with the text `accTitle:` before it. So the
 * statement keeps the first column that it was written at (docs/requirement.md,
 * Accessibility statements).
 */
function findAccessibilityLines(
  source: Source,
  statements: readonly RequirementStatement[],
): number[] {
  const lines: number[] = []
  for (const statement of statements) {
    if (
      isAccessibilityStatement(statement) &&
      holdsDirection(source, directionStatementOf(source, statement)) &&
      // A statement that the printer brings to its `:` at the first column
      // of a line of its own needs no line kept as written.
      (!isDirectionBroughtToTheColon(source, statement) ||
        sharesLinesWithSemicolonOrPercents(source, statement))
    ) {
      lines.push(lineStartOf(source, statement.range[0]))
    }
  }
  return lines
}

/** The statements of `accTitle` and `accDescr`, the ones that can hold a direction. */
function isAccessibilityStatement(
  statement: RequirementStatement,
): statement is Extract<
  RequirementStatement,
  {
    type:
      | "RequirementAccTitleStatement"
      | "RequirementAccDescrStatement"
      | "RequirementAccDescrBlockStatement"
  }
> {
  return (
    statement.type === "RequirementAccTitleStatement" ||
    statement.type === "RequirementAccDescrStatement" ||
    statement.type === "RequirementAccDescrBlockStatement"
  )
}

/** What `holdsDirection` reads of an `accTitle` or `accDescr` statement. */
function directionStatementOf(
  source: Source,
  statement: Extract<
    RequirementStatement,
    {
      type:
        | "RequirementAccTitleStatement"
        | "RequirementAccDescrStatement"
        | "RequirementAccDescrBlockStatement"
    }
  >,
): Parameters<typeof holdsDirection>[1] {
  return {
    range: [statement.range[0], lineEndOf(source, statement.range[1])],
    text:
      statement.type === "RequirementAccDescrBlockStatement" ||
      holdsStatementAfter(source, statement.range[1])
        ? null
        : statement.value.value,
    valueStart:
      statement.type === "RequirementAccDescrBlockStatement"
        ? undefined
        : statement.value.range[0],
  }
}

/**
 * Whether the printer brings the text of a statement to the `:` and the line
 * then holds a direction, which the written line does not. The statement then
 * starts at the first column: at the first column `accTitle: direction LR` is
 * a title, as the statement is read when its text stands on a later line,
 * while after an indentation it is a direction line (see
 * `findAccessibilityLines`).
 */
export function isDirectionBroughtToTheColon(
  source: Source,
  statement: RequirementStatement,
): boolean {
  return (
    isAccessibilityStatement(statement) &&
    holdsDirectionOnlyWhenJoined(
      source,
      directionStatementOf(source, statement),
    )
  )
}

/** The kept lines of each source as `printBlock` takes them, found once. */
const completeKeptLinesBySource = new WeakMap<Source, KeptLines>()

/**
 * Whether the line that holds `offset` is a kept line of the requirement
 * diagram.
 */
export function isRequirementLineKept(source: Source, offset: number): boolean {
  let kept = completeKeptLinesBySource.get(source)
  if (kept === undefined) {
    kept = completeKeptLines(source, findRequirementKeptLines(source))
    completeKeptLinesBySource.set(source, kept)
  }
  const line = lineStartOf(source, offset)
  return kept.joined.has(line) || kept.verbatim.has(line)
}
