import type {
  C4BoundaryStatement,
  C4ElementStatement,
  C4RelationshipStatement,
  C4Statement,
  C4UpdateStatement,
  Node,
  Token,
} from "@mmd-toolkit/ast"
import { findTokensBetween, isLineSeparator } from "./source.ts"
import type { Source } from "./source.ts"
import type { Respelling } from "./spelling.ts"

/**
 * The statements of a C4 diagram that are calls with arguments, without the
 * body of a boundary.
 */
export type C4Call =
  | C4BoundaryStatement
  | C4ElementStatement
  | C4RelationshipStatement
  | C4UpdateStatement

/**
 * The places of a call where an argument follows another with no comma, which
 * the printer adds: the examples in the documentation of mermaid.js write a
 * comma between every two arguments (docs/c4.md, Argument spacing). Only after
 * a string or a named attribute, which ends with its quote, can an argument
 * stand so.
 */
export interface C4Adjacency {
  /** The ends of the arguments that a comma is added after. */
  readonly ends: ReadonlySet<number>
  /** The starts of those that then follow a comma on their line. */
  readonly starts: ReadonlySet<number>
}

const adjacencies = new WeakMap<C4Call, C4Adjacency>()

/**
 * Whether mermaid.js removes the token from the text before it reads the call: a
 * directive, and a `;` that the line rule ignores.
 */
function isRemovedBeforeReading(token: Token): boolean {
  return token.type === "Directive" || token.type === "IgnoredSemicolon"
}

/** The places of `statement` where a comma is added, found once for a call. */
export function findC4Adjacency(
  source: Source,
  statement: C4Call,
): C4Adjacency {
  let found = adjacencies.get(statement)
  if (found !== undefined) return found
  const ends = new Set<number>()
  const starts = new Set<number>()
  statement.arguments.forEach((argument, index) => {
    const next = statement.arguments[index + 1]
    if (argument === null || next === null || next === undefined) return
    const [end, start] = [argument.range[1], next.range[0]]
    if (!findTokensBetween(source, end, start).every(isRemovedBeforeReading))
      return
    ends.add(end)
    if (
      ![...source.text.slice(end, start)].some(
        (character) => character === "\n" || isLineSeparator(character),
      )
    )
      starts.add(start)
  })
  found = { ends, starts }
  adjacencies.set(statement, found)
  return found
}

/** Whether a comma is added after the argument of `node` that ends at `end`. */
export function addsC4Comma(source: Source, node: Node, end: number): boolean {
  return (
    node.type.startsWith("C4") &&
    "arguments" in node &&
    findC4Adjacency(source, node as C4Call).ends.has(end)
  )
}

/**
 * The commas of the calls of a C4 diagram: one is added between two arguments
 * that have none, and the one after the last argument is left out where that
 * argument is printed in quotes, since mermaid.js reads the call the same
 * without it. An argument without quotes keeps the comma, without which the `)`
 * would be a part of its text (docs/c4.md, Empty entries). The quote forms
 * stand in `found` already.
 */
export function findC4CommaRespellings(
  source: Source,
  found: Map<number, Respelling>,
): void {
  const { body } = source.root
  if (body.type !== "C4Diagram") return
  respellStatements(source, found, body.body)
}

/** Adds the commas of the calls of `statements` and of the boundaries in them. */
function respellStatements(
  source: Source,
  found: Map<number, Respelling>,
  statements: readonly C4Statement[],
): void {
  for (const statement of statements) {
    if (!("arguments" in statement)) continue
    respellCall(source, found, statement)
    if (statement.type === "C4BoundaryStatement")
      respellStatements(source, found, statement.body)
  }
}

/**
 * Appends the comma to the text of each argument that another follows without
 * one, and drops the comma after a last argument that is printed in quotes.
 */
function respellCall(
  source: Source,
  found: Map<number, Respelling>,
  statement: C4Call,
): void {
  const { ends: adjacent } = findC4Adjacency(source, statement)
  const last = statement.arguments.at(-1)
  for (const argument of statement.arguments) {
    if (argument === null) continue
    const end = argument.range[1]
    const isLast = argument === last
    if (!isLast && !adjacent.has(end)) continue
    // The last token of the argument: of a string, of a text without quotes, or
    // of the value of a named attribute.
    const token = findTokensBetween(source, argument.range[0], end).at(-1)
    if (token === undefined) continue
    const printed =
      found.get(token.range[0])?.text ?? source.text.slice(...token.range)
    if (adjacent.has(end))
      found.set(token.range[0], { end: token.range[1], text: `${printed},` })
    else if (
      printed.endsWith('"') &&
      // A text without quotes that holds a `"`, which a tab before it makes of
      // a string, is not printed in quotes.
      (argument.type !== "C4Literal" ||
        !source.text.slice(argument.range[0], end).includes('"'))
    ) {
      const comma = findTokensBetween(source, end, statement.range[1]).find(
        (next) => !isRemovedBeforeReading(next),
      )
      if (comma?.value === ",")
        found.set(comma.range[0], { end: comma.range[1], text: "" })
    }
  }
}
