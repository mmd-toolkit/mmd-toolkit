/**
 * How the statement context of the graph diagrams cuts a text into units
 * (diagrams/flowchart.md, The statement context; diagrams/agentflow.md, Shared
 * units and ordered contexts).
 */
import { isDigit, isWordCharacter } from "./source.ts"

/**
 * The keywords of both graph diagrams that are a unit where no word character
 * follows them (diagrams/flowchart.md, The statement context, rules 7, 12, and
 * 13).
 */
const SHARED_KEYWORDS: readonly string[] = [
  "style",
  "default",
  "linkStyle",
  "interpolate",
  "classDef",
  "class",
  "end",
  "_self",
  "_blank",
  "_parent",
  "_top",
]

/** The shared keywords and those of rules 10 and 11, in their order. */
export const FLOWCHART_KEYWORDS: readonly string[] = [
  ...SHARED_KEYWORDS,
  "flowchart-elk",
  "swimlane-beta",
  "graph",
  "flowchart",
  "subgraph",
]

/**
 * The shared keywords and those that take the place of rules 10 and 11
 * (diagrams/agentflow.md, Shared units and ordered contexts).
 */
export const AGENTFLOW_KEYWORDS: readonly string[] = [
  ...SHARED_KEYWORDS,
  "agentflow-beta",
  "flow",
  "connector",
  "global",
]

/**
 * Whether a text, which begins where a unit starts, ends with a `word` unit,
 * with `keywords` as the keywords of the diagram type.
 */
export function endsWithUnit(
  text: string,
  word: string,
  keywords: readonly string[],
): boolean {
  return (
    text.endsWith(word) && startsUnit(text, text.length - word.length, keywords)
  )
}

/** The characters that are a unit of their own (rule 17). */
const PUNCTUATION_UNITS: ReadonlySet<string> = new Set("#:&;,*")

/**
 * The characters beside letters and digits that an id run holds; a `-` is one
 * too where no `>`, `-`, or `.` follows it (rule 21).
 */
const ID_RUN_MARKS: ReadonlySet<string> = new Set("!\"#$%&'*+.`?\\_/")

/**
 * Whether a unit starts at `offset` of `text`, which begins where a unit
 * starts: the lexer reads each unit by the first rule that matches
 * (diagrams/flowchart.md, The statement context). `-->1click` is the number `1`
 * and `click`, `a1click` and `a-click` are ids.
 */
function startsUnit(
  text: string,
  offset: number,
  keywords: readonly string[],
): boolean {
  let at = 0
  while (at < offset) at = findLexicalUnitEnd(text, at, keywords)
  return at === offset
}

/**
 * Where the unit that starts at `start` ends, by the rules that can read the
 * characters of a name or a value: a string is one unit, and any other
 * character is a unit of its own.
 */
function findLexicalUnitEnd(
  text: string,
  start: number,
  keywords: readonly string[],
): number {
  const keyword = keywords.find(
    (candidate) =>
      text.startsWith(candidate, start) &&
      !isWordCharacter(text[start + candidate.length]),
  )
  if (keyword !== undefined) return start + keyword.length
  if (text[start] === '"')
    return text.indexOf('"', start + 1) + 1 || text.length
  let end = start
  // Rule 16: a number.
  while (isDigit(text[end])) end++
  if (end > start) return end
  if (PUNCTUATION_UNITS.has(text[start])) return start + 1
  // Rule 20: `v` that no word character follows.
  if (text[start] === "v" && !isWordCharacter(text[start + 1])) return start + 1
  // Rule 21: an id run, as many characters as possible.
  while (end < text.length && isIdRunCharacter(text, end)) end++
  return Math.max(end, start + 1)
}

/** Whether an id run holds the character at `index`. */
function isIdRunCharacter(text: string, index: number): boolean {
  const character = text[index]
  if (character === "-") return !">-.".includes(text[index + 1])
  return isWordCharacter(character) || ID_RUN_MARKS.has(character)
}
