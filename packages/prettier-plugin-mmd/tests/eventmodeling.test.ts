/** Escaped eventmodeling Unicode/control/EOL cases keep their contextual reading. */
import { describe, expect, it } from "vitest"
import type { Node } from "@mmd-toolkit/ast"
import { parse, visitorKeys } from "@mmd-toolkit/parser"
import { formatMermaid } from "./helpers.ts"
import {
  dbOfText,
  defaultEmbedded,
  describeFrontmatterChange,
  writtenEmbeddedTexts,
  writtenTextKeptUpToSeparators,
} from "./db-reading.ts"
import { dataBlockEmbeddedForFormattingComparison } from "./data-block-margins.ts"
import { eventmodelingCases } from "./eventmodeling-cases.ts"
import { loadFormatFixtures } from "./fixtures.ts"
import { withoutOpeningPadding } from "./hidden-forms.ts"
import {
  eventmodelingDbForFormattingComparison,
  eventmodelingEmbeddedForFormattingComparison,
} from "./eventmodeling-data-margins.ts"

/** Owner paths and source text must survive moving ordinary clause/item lines. */
function hiddenOwners(text: string): readonly (readonly [string, string])[] {
  const owners: [string, string][] = []
  const normalized = parserText(text)
    .replaceAll("\r\n", "\n")
    .replaceAll("\r", "\n")

  /** Follow the authored child fields without reconstructing effective values. */
  function visit(node: Node, path: string): void {
    if (node.type === "EventmodelingIgnoredText")
      owners.push([
        path,
        withoutOpeningPadding(normalized.slice(...node.range)),
      ])
    for (const key of visitorKeys[node.type]) {
      const value = (node as unknown as Record<string, unknown>)[key]
      if (Array.isArray(value))
        for (const [index, child] of (value as Node[]).entries())
          visit(child, `${path}.${key}[${index}]`)
      else if (value !== null) visit(value as Node, `${path}.${key}`)
    }
  }

  visit(parse(normalized), "root")
  return owners
}

/** The source Prettier gives the parser, without a leading byte order mark. */
function parserText(text: string): string {
  return text.startsWith("\ufeff") ? text.slice(1) : text
}

describe("eventmodeling escaped cases", () => {
  it.each(eventmodelingCases)("$name", async (fixture) => {
    const { input, output, options } = fixture
    expect(await formatMermaid(input, "diagram.mmd", options)).toBe(output)
    const twice = await formatMermaid(output, "diagram.mmd", options)
    expect(twice).toBe(output)
    expect(await formatMermaid(twice, "diagram.mmd", options)).toBe(twice)
    const before = parserText(input)
    const after = parserText(output)
    const embedded = defaultEmbedded()
    const dbBefore = dbOfText(before, embedded)
    expect(
      eventmodelingDbForFormattingComparison(
        dbBefore,
        dbOfText(after, embedded),
      ),
    ).toEqual(dbBefore)
    const writtenBefore = writtenEmbeddedTexts(before)
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        writtenBefore,
        writtenEmbeddedTexts(after),
        before,
      ),
    ).toEqual(writtenBefore)
    expect(await describeFrontmatterChange(before, after, options)).toBeNull()
    expect(writtenTextKeptUpToSeparators(before, after)).toBe(true)
    expect(hiddenOwners(output)).toEqual(hiddenOwners(input))
  })
})

describe("eventmodeling authored owners", async () => {
  const fixtures = await loadFormatFixtures("eventmodeling")
  it.each(fixtures)("$id", (fixture) => {
    const before = hiddenOwners(fixture.input)
    const after = hiddenOwners(fixture.output!)
    // The lines of a directive inside a hidden text move as they do elsewhere.
    const texts = dataBlockEmbeddedForFormattingComparison(
      before.map(([, text]) => text),
      after.map(([, text]) => text),
    )
    expect(after.map(([owner], index) => [owner, texts[index]])).toEqual(before)
  })
})
