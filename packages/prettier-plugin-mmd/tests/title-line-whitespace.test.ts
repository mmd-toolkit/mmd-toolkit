/**
 * A line of whitespace only is printed empty, so after a line that ends with
 * `title:` it ends the keyword of a title, and the line of `%%` and a space
 * after it loses the space (compatibility.md, A line of `%%` alone). The
 * characters are written as escapes, and no fixture holds them.
 */
import { describe, expect, it } from "vitest"
import { formatMermaid } from "./helpers.ts"

describe("a line of whitespace only after `title:`", () => {
  it("sequence whitespace-only line of U+00A0 before a line of `%%`", async () => {
    const input = "sequenceDiagram\nA->>title:\n\u00a0\n%% \n"
    const output = "sequenceDiagram\n  A ->> title:\n\n  %%\n"
    expect(await formatMermaid(input)).toBe(output)
    expect(await formatMermaid(output)).toBe(output)
  })
})
