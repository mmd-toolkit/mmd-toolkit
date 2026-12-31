import { describe, expect, it } from "vitest"
import type { DbSummary } from "@mmd-toolkit/tests"
import {
  descriptionLineEndDbForFormattingComparison,
  withoutLineEndBlanks,
} from "./description-line-end-margins.ts"

/** Two Dbs of a text, before and after it is formatted. */
interface DbPair {
  readonly name: string
  readonly before: DbSummary
  readonly after: DbSummary
}

const restored: readonly DbPair[] = [
  {
    name: "two spaces at the end of a line",
    before: { accDescr: "x  \ny" },
    after: { accDescr: "x\ny" },
  },
  {
    name: "a tab and a line of spaces only",
    before: { accDescr: "x\t\n  \ny" },
    after: { accDescr: "x\n\ny" },
  },
  {
    name: "a form feed printed as one space before a directive",
    before: { accDescr: "x\f\ny" },
    after: { accDescr: "x \ny" },
  },
  {
    name: "a run inside a line besides the spaces at its end",
    before: { accDescr: "x  y  \nz" },
    after: { accDescr: "x y\nz" },
  },
]

const kept: readonly DbPair[] = [
  {
    name: "a no-break space at the end of a line",
    before: { accDescr: "x\u00a0\ny" },
    after: { accDescr: "x\ny" },
  },
  {
    name: "a U+3000 at the end of a line",
    before: { accDescr: "x\u3000\ny" },
    after: { accDescr: "x\ny" },
  },
  {
    name: "a changed word",
    before: { accDescr: "x  \ny" },
    after: { accDescr: "z\ny" },
  },
  {
    name: "spaces inside a line",
    before: { accDescr: "x y\nz" },
    after: { accDescr: "xy\nz" },
  },
  {
    name: "the spaces at the end of a title",
    before: { title: "x  " },
    after: { title: "x" },
  },
]

describe("the spaces and tabs at the end of a line of a description", () => {
  it.each(restored)("restores $name", ({ before, after }) => {
    expect(descriptionLineEndDbForFormattingComparison(before, after)).toEqual(
      before,
    )
  })

  it.each(kept)("keeps $name as a difference", ({ before, after }) => {
    expect(descriptionLineEndDbForFormattingComparison(before, after)).toEqual(
      after,
    )
  })

  it("passes a Db that is missing through", () => {
    expect(descriptionLineEndDbForFormattingComparison(null, null)).toBeNull()
  })

  it("removes the spaces and tabs at the end of each line", () => {
    expect(withoutLineEndBlanks("a \t\n \nb  ")).toBe("a\n\nb")
  })
})
