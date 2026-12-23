/** The `.` of a class name beside whitespace that a fixture file cannot hold. */
import { describe, expect, it } from "vitest"
import { formatMermaid } from "./helpers.ts"

describe("class name dots", () => {
  it("class name dots: a no-break space beside a dot", async () => {
    await expect(
      formatMermaid("classDiagram\nclass A\u00a0.\u00a0B\n"),
    ).resolves.toBe("classDiagram\n  class A.B\n")
  })
})
