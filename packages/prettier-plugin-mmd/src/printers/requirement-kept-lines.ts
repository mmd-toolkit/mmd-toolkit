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
  ])
}

/** The lines printed as written, without those after a continued `class`. */
function findRequirementVerbatimLines(source: Source): ReadonlySet<number> {
  return new Set([
    ...findLinesEndedBySemicolon(source),
    ...findLinesOfContinuedStatements(source, diagramOf(source).body),
  ])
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
 * The lines on which a statement that the next lines continue starts after a
 * `style`, `classDef`, or `class` statement, when the statement cannot be
 * joined into one line (see `spansKeptBreaks`) or the line keeps
 * its statements together because it holds a `;` (see `findSemicolonLines`).
 * The lexer is still in the style context after such a statement, so a string on its line
 * starts the next statement and the line feed after it, not the statement
 * context's `newline` unit, lets that statement go on: `style r fill:red "r"`
 * and a line `:::c` give r the class c, while `"r"` and `:::c` on lines of
 * their own are rejected (diagrams/requirement.md, The style context). A
 * statement that is joined stands on a line of its own with its parts on
 * one line, but one that cannot be joined, such as one with a comment line or
 * a directive in it, has to stay on the line of the statement before it, and
 * so has one on a line that holds a `;`, whose statements stay together, and
 * one whose last line a comment region that joins lines starts in, where the
 * region joins text (see `holdsRegionJoiningText`), and one that ends on such
 * a line with a comment region that joins lines after it (see
 * `endsInStretchPrintedAsWritten`): the line is printed as written
 * (docs/requirement.md, Statements one per line).
 */
function findLinesOfContinuedStatements(
  source: Source,
  statements: readonly RequirementStatement[],
): number[] {
  const semicolonLines = findSemicolonLines(source)
  const lines: number[] = []
  for (const [index, statement] of statements.entries()) {
    const previous = statements[index - 1]
    const line = lineStartOf(source, statement.range[0])
    if (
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
        endsInStretchPrintedAsWritten(source, semicolonLines, statement) ||
        holdsRegionJoiningText(
          source,
          statement.range[0],
          lineEndOf(source, statement.range[1] - 1),
        ))
    ) {
      lines.push(line)
    }
  }
  return lines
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
