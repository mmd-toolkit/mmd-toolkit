import { describe, expect, it } from "vitest"
import type { DbSummary } from "@mmd-toolkit/tests"
import {
  eventmodelingDbForFormattingComparison,
  eventmodelingEmbeddedForFormattingComparison,
} from "./eventmodeling-data-margins.ts"

describe("eventmodeling's permitted data margins", () => {
  it.each([
    {
      name: "a single unindented line",
      before: "{\nx\n}",
      after: "{\n  x\n}",
    },
    {
      name: "a first line at zero and a later positive margin",
      before: "{\nx\n  y\n}\n",
      after: "{\n  x\n    y\n}\n",
    },
    {
      name: "a margin removed from every row",
      before: "{\n    x\n      y\n}",
      after: "{\n  x\n    y\n}",
    },
    {
      name: "a smaller margin following the first row",
      before: "{\n      x\n    y\n}",
      after: "{\n    x\n  y\n}",
    },
    {
      name: "blank rows and trailing whitespace retained byte for byte",
      before: "{\nx \t\n \t\n  y\t\n}",
      after: "{\n  x \t\n \t\n    y\t\n}",
    },
    {
      name: "an interior tab retained as content",
      before: "{\nx\ty\n}",
      after: "{\n  x\ty\n}",
    },
    {
      name: "the rest that a directive touching the closer leaves",
      before: "{\n  x\n}\n",
      after: "{\n  x\n}",
    },
  ])("accepts $name", ({ before, after }) => {
    expect(
      eventmodelingEmbeddedForFormattingComparison([before], [after]),
    ).toEqual([before])
  })

  it.each([
    {
      name: "a changed closing-LF boundary",
      before: "{\nx\n}\n",
      after: "{\n  x\n}",
    },
    {
      name: "an indented closer",
      before: "{\nx\n}",
      after: "{\n  x\n  }",
    },
    {
      name: "opening-line padding",
      before: "{ \t\nx\n}",
      after: "{ \t\n  x\n}",
    },
    {
      name: "inline data",
      before: "{ x }",
      after: "{  x }",
    },
    {
      name: "changed content",
      before: "{\nx\n}",
      after: "{\n  y\n}",
    },
    {
      name: "different positive output margins",
      before: "{\n  x\n    y\n}",
      after: "{\n    x\n     y\n}",
    },
    {
      name: "rows brought to one depth",
      before: "{\n  x\n    y\n  z\n}",
      after: "{\n  x\n  y\n  z\n}",
    },
    {
      name: "a zero output margin",
      before: "{\n    x\n      y\n}",
      after: "{\nx\ny\n}",
    },
    {
      name: "a later output row without a margin",
      before: "{\n    x\n  y\n}",
      after: "{\n  x\ny\n}",
    },
    {
      name: "an inserted tab",
      before: "{\nx\n}",
      after: "{\n\tx\n}",
    },
    {
      name: "a removed tab",
      before: "{\n\tx\n}",
      after: "{\n  x\n}",
    },
    {
      name: "other leading whitespace",
      before: "{\n\u00a0x\n}",
      after: "{\n  \u00a0x\n}",
    },
    {
      name: "changed whitespace on a blank row",
      before: "{\nx\n \n  y\n}",
      after: "{\n  x\n  \n  y\n}",
    },
    {
      name: "changed trailing whitespace",
      before: "{\nx \t\n}",
      after: "{\n  x \n}",
    },
    {
      name: "an added physical row",
      before: "{\nx\n}",
      after: "{\n  x\n\n}",
    },
    {
      name: "a changed space-separated word boundary after LF",
      before: "{\nx\ny\n}",
      after: "{\n  x\n  y\n}",
    },
    {
      name: "HTML line-break content",
      before: "{\nx<br/>y\n}",
      after: "{\n  x<br/>y\n}",
    },
    {
      name: "an entity that can become HTML",
      before: "{\nx&lt;br/&gt;y\n}",
      after: "{\n  x&lt;br/&gt;y\n}",
    },
    {
      name: "a native entity protected by its semicolons",
      before: "{\nx#lt;br/#gt;y\n}",
      after: "{\n  x#lt;br/#gt;y\n}",
    },
    {
      name: "an embedded directive",
      before: "{\nx%%{wrap}%%y\n}",
      after: "{\n  x%%{wrap}%%y\n}",
    },
  ])("keeps $name visible to strict comparison", ({ before, after }) => {
    expect(
      eventmodelingEmbeddedForFormattingComparison([before], [after]),
    ).toEqual([after])
  })

  it("accepts another form of a block that no frame of the input reads", () => {
    const before = "{\nx  \n\n\n  <b>\n}"
    const after = "{\n  x\n\n    <b>\n}"
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        [after],
        `eventmodeling\ntf 01 evt A\ndata D ${before}\n`,
      ),
    ).toEqual([before])
  })

  it("keeps a margin change of a read block with an entity visible", () => {
    const before = "{\nx#lt;br/#gt;y\n}"
    const after = "{\n  x#lt;br/#gt;y\n}"
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        [after],
        `eventmodeling\ntf 01 evt A [[D]]\ndata D ${before}\n`,
      ),
    ).toEqual([after])
  })

  it("finds a read block in a text with lone carriage returns", () => {
    const before = "{\nx#lt;br/#gt;y\n}"
    const after = "{\n  x#lt;br/#gt;y\n}"
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        [after],
        "eventmodeling\rtf 01 evt A [[D]]\rdata D {\rx#lt;br/#gt;y\r}\r",
      ),
    ).toEqual([after])
  })

  it("keeps the blank line of a body of comment lines alone visible", () => {
    const before = "{\n%% c\n\n}"
    const after = "{\n  %% c\n}"
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        [after],
        `eventmodeling\nnote 01 ${before}\n`,
      ),
    ).toEqual([after])
  })

  it("keeps a blank line that moves behind the comment lines of a body visible", () => {
    const before = "{\n\n%% c\n}"
    const text = `eventmodeling\nnote 01 ${before}\n`
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        ["{\n  %% c\n\n}"],
        text,
      ),
    ).toEqual(["{\n  %% c\n\n}"])
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        [before],
        ["{\n  %% c\n}"],
        text,
      ),
    ).toEqual([before])
  })

  it("checks every block while retaining directives, order and extra entries", () => {
    const before = ["%%{init: {}}%%", "{\nunused\n}", "{\nnote\n}"]
    const after = [
      "%%{init: {x: 1}}%%",
      "{\n  unused\n}",
      "{\n  note\n}",
      "{\nextra\n}",
    ]
    expect(eventmodelingEmbeddedForFormattingComparison(before, after)).toEqual(
      ["%%{init: {x: 1}}%%", "{\nunused\n}", "{\nnote\n}", "{\nextra\n}"],
    )
  })
})

describe("eventmodeling's explicit Db comparison", () => {
  it("restores only a verified block margin and leaves both raw Dbs intact", () => {
    const before: DbSummary = {
      accTitle: "before",
      frames: [{ name: "01", data: { kind: "block", value: "{\nx\n}" } }],
    }
    const after: DbSummary = {
      accTitle: "changed",
      frames: [
        { name: "02", data: { kind: "block", value: "{\n  x\n}", extra: 1 } },
      ],
    }
    const originalBefore = structuredClone(before)
    const originalAfter = structuredClone(after)
    expect(eventmodelingDbForFormattingComparison(before, after)).toEqual({
      accTitle: "changed",
      frames: [
        { name: "02", data: { kind: "block", value: "{\nx\n}", extra: 1 } },
      ],
    })
    expect(before).toEqual(originalBefore)
    expect(after).toEqual(originalAfter)
  })

  it("leaves inline values, invalid block changes and frame additions visible", () => {
    const before: DbSummary = {
      frames: [
        { data: { kind: "inline", value: "{\nx\n}" } },
        { data: { kind: "block", value: "{\nx\n}" } },
      ],
    }
    const after: DbSummary = {
      frames: [
        { data: { kind: "inline", value: "{\n  x\n}" } },
        { data: { kind: "block", value: "{\n  y\n}" } },
        { data: null },
      ],
    }
    expect(eventmodelingDbForFormattingComparison(before, after)).toEqual(after)
  })

  it("does not substitute absent readings or missing frame data", () => {
    const after: DbSummary = { frames: [{ data: null }] }
    expect(eventmodelingDbForFormattingComparison(null, after)).toBe(after)
    expect(eventmodelingDbForFormattingComparison(after, null)).toBeNull()
    expect(
      eventmodelingDbForFormattingComparison(
        { frames: [{ data: { kind: "block", value: "{\nx\n}" } }] },
        after,
      ),
    ).toEqual(after)
  })
})
