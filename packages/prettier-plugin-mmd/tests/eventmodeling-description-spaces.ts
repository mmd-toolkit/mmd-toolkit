import type { DbSummary } from "@mmd-toolkit/tests"

/**
 * The Db of a formatted eventmodeling text with the written whitespace of its
 * accessibility texts restored (docs/eventmodeling.md, Description blocks): the
 * value holds the keyword and the padding before it, and a browser reads each
 * run of whitespace as one space. A description may differ in the length and
 * the kind of its runs, and a run that one side does not have is a difference;
 * a title only in the run at its start.
 */
export function eventmodelingDescriptionDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
): DbSummary | null {
  if (before === null || after === null) return after
  const written = before as unknown as Record<string, unknown>
  const compared = { ...(after as unknown as Record<string, unknown>) }
  const keys = [
    ["accDescr", collapsed],
    ["accTitle", collapsedAtStart],
  ] as const
  for (const [key, form] of keys) {
    const one = written[key]
    const other = compared[key]
    if (
      typeof one === "string" &&
      typeof other === "string" &&
      form(one) === form(other)
    )
      compared[key] = one
  }
  return compared as unknown as DbSummary
}

/** The text with each run of spaces, tabs, and line breaks as one space. */
function collapsed(text: string): string {
  let result = ""
  let pending = false
  for (const character of text) {
    if (isSpace(character)) pending = true
    else {
      result += (pending ? " " : "") + character
      pending = false
    }
  }
  return pending ? `${result} ` : result
}

/** The text with the run at its start as one space. */
function collapsedAtStart(text: string): string {
  let start = 0
  while (start < text.length && isSpace(text[start])) start++
  return start === 0 ? text : ` ${text.slice(start)}`
}

/** Whether the character is a space, a tab, or a line feed. */
function isSpace(character: string): boolean {
  return character === " " || character === "\t" || character === "\n"
}
