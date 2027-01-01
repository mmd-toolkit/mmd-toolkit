/**
 * The `.` of a class name and the visibility mark of a member beside whitespace
 * that a fixture file cannot hold.
 */
import { describe, expect, it } from "vitest"
import { formatMermaid } from "./helpers.ts"

describe("class name dots", () => {
  it("class name dots: a no-break space beside a dot", async () => {
    await expect(
      formatMermaid("classDiagram\nclass A\u00a0.\u00a0B\n"),
    ).resolves.toBe("classDiagram\n  class A.B\n")
  })
})

describe("visibility marks", () => {
  it.each([
    [
      "visibility marks: a no-break space before an attribute",
      "+\u00a0x",
      "+\u00a0x",
    ],
    [
      "visibility marks: a tab and a no-break space before an attribute",
      "+\t\u00a0x",
      "+\t\u00a0x",
    ],
    [
      "visibility marks: a no-break space before a method",
      "+\u00a0m()",
      "+m()",
    ],
    [
      "visibility marks: a no-break space before a method without a name",
      "+\u00a0(a)",
      "+\t(a)",
    ],
    [
      "visibility marks: a space and a no-break space before a method without a name",
      "+ \u00a0(a)",
      "+ \u00a0(a)",
    ],
  ])("%s", async (_title, member, printed) => {
    const output = `classDiagram\n  class A {\n    ${printed}\n  }\n`
    await expect(
      formatMermaid(`classDiagram\nclass A {\n${member}\n}\n`),
    ).resolves.toBe(output)
    await expect(formatMermaid(output)).resolves.toBe(output)
  })
})
