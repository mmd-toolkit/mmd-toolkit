import type { DbSummary } from "@mmd-toolkit/tests"
import { parse } from "@mmd-toolkit/parser"
import { restoreStrings } from "./db-restore.ts"

/**
 * The Db of the written text with the spaces and tabs before each directive
 * that a U+2028 or a U+2029 cuts as one space, where the Db of the formatted
 * text `after` no longer holds them. mermaid.js keeps them in the Db and draws
 * them as one space (docs/compatibility.md, Directives that hold a line break
 * or a semicolon). Every other difference stays.
 */
export function cutDirectiveDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
): DbSummary | null {
  if (before === null || after === null) return before
  const gaps = findCutDirectiveGaps(beforeSource)
  if (gaps.length === 0) return before
  return restoreStrings(after, before, (printed, written) =>
    gaps.reduce(
      (text, [run, tail]) =>
        printed.includes(run + tail)
          ? text
          : text.split(run + tail).join(` ${tail}`),
      written,
    ),
  ) as DbSummary
}

/**
 * The run of spaces and tabs before each directive that a U+2028 or a U+2029
 * cuts, with what a text of the Db can hold right after it: the directive as
 * written, or what is left of it after that character, up to its `}}` or to a
 * `:` that ends the text.
 */
function findCutDirectiveGaps(source: string): [string, string][] {
  return parse(source).tokens.flatMap((token): [string, string][] => {
    if (token.type !== "Directive") return []
    const [from, to] = token.range
    // Split into code units, as the offsets count them.
    const cut = source
      .slice(from, to + 1)
      .split("")
      .findIndex(
        (character) => character === "\u2028" || character === "\u2029",
      )
    if (cut === -1) return []
    let start = from
    while (" \t".includes(source.charAt(start - 1)) && start > 0) start--
    if (start === from) return []
    const run = source.slice(start, from)
    const rest = source.slice(from + cut + 1).split("\n")[0]
    const end = rest.indexOf("}}")
    const colon = rest.indexOf(":")
    const tails = [
      source.slice(from, to),
      end === -1 ? rest : rest.slice(0, end + 2),
      // A text such as a period of a timeline ends before a `:`.
      ...(colon > 0 ? [rest.slice(0, colon)] : []),
    ]
    return tails.map((tail) => [run, tail])
  })
}
