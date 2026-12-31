import { describe, expect, it } from "vitest"
import { dataBlockEmbeddedForFormattingComparison } from "./data-block-margins.ts"

describe("data blocks' permitted uniform margins", () => {
  it.each([
    {
      name: "unchanged inline and empty blocks",
      before: "@{ label: Alpha }",
      after: "@{ label: Alpha }",
    },
    {
      name: "an inline block padded with one space inside each end",
      before: "@{label: Alpha}",
      after: "@{ label: Alpha }",
    },
    {
      name: "an inline block whose spaces and tabs at the ends are replaced",
      before: "@{ \t label: Alpha\t  }",
      after: "@{ label: Alpha }",
    },
    {
      name: "an inline block with a document marker after a space",
      before: "@{ ---}",
      after: "@{ --- }",
    },
    {
      name: "an inline block of spaces and tabs only",
      before: "@{ \t  }",
      after: "@{}",
    },
    {
      name: "an inline block of one space",
      before: "@{ }",
      after: "@{}",
    },
    {
      name: "an inline block of spaces that a sequence diagram keeps one of",
      before: "@{   }",
      after: "@{ }",
    },
    {
      name: "an inline block that starts with a no-break space inside",
      before: "@{\u00a0label: Alpha}",
      after: "@{ \u00a0label: Alpha }",
    },
    {
      name: "an inward move with relative indentation",
      before: "@{\ncustom:\n  nested: yes\n}",
      after: "@{\n    custom:\n      nested: yes\n  }",
    },
    {
      name: "an outward move and a closer at the column of the statement",
      before: "@{\n        label: Alpha\n  }",
      after: "@{\n    label: Alpha\n  }",
    },
    {
      name: "a closer on the last body line",
      before: "@{\n      label: Alpha }",
      after: "@{\n    label: Alpha }",
    },
    {
      name: "a closer after text put on a line of its own",
      before: "@{\n      label: Alpha }",
      after: "@{\n    label: Alpha\n  }",
    },
    {
      name: "a closer after a literal scalar put on a line of its own",
      before: "@{\nlabel: |\n  text }",
      after: "@{\n    label: |\n      text \n  }",
    },
    {
      name: "an inline block with a directive",
      before: "@{label:%%{init: {}}%%a}",
      after: "@{ label:%%{init: {}}%%a }",
    },
    {
      name: "an inline block that starts as no document marker",
      before: "@{---x}",
      after: "@{ ---x }",
    },
    {
      name: "space-only rows shifted inward and empty rows kept empty",
      before: "@{\nlabel: |+\n  alpha  \n    \n\n  beta\n}",
      after: "@{\n    label: |+\n      alpha  \n        \n\n      beta\n  }",
    },
    {
      name: "space-only rows shortened or emptied by an outward move",
      before:
        "@{\n      label: |+\n        alpha\n          \n \n\n        beta\n}",
      after: "@{\n    label: |+\n      alpha\n        \n\n\n      beta\n  }",
    },
    {
      name: "trailing whitespace and interior tabs preserved",
      before: "@{\nlabel: alpha\tbeta \t\n}",
      after: "@{\n    label: alpha\tbeta \t\n  }",
    },
    {
      name: "only the separate closer moving",
      before: "@{\n    label: Alpha\n}",
      after: "@{\n    label: Alpha\n  }",
    },
    {
      name: "an inline block split into one entry on each line",
      before: '@{ shape: rect, label: "A, B", h: 60 }',
      after: '@{\n    shape: rect\n    label: "A, B"\n    h: 60\n  }',
    },
    {
      name: "an inline block split, with no space after its commas",
      before: "@{a: 1,b: 2}",
      after: "@{\n    a: 1\n    b: 2\n  }",
    },
    {
      name: "an inline block split, with spaces and tabs around its commas",
      before: "@{ a: 1 \t,\t b: 2 }",
      after: "@{\n    a: 1\n    b: 2\n  }",
    },
    {
      name: "a directive whose lines that start with `*` move",
      before: "%%{x\n * a\n   * b\n}%%",
      after: "%%{x\n    * a\n      * b\n  }%%",
    },
    {
      name: "the same move with the level in tabs",
      before: "%%{x\n * a\n * b}%%",
      after: "%%{x\n\t\t * a\n\t\t * b}%%",
    },
    {
      name: "a comment line set to the margin of the next line",
      before: "@{\n label: |\n  x\n%% note\n  y\n}",
      after: "@{\n    label: |\n     x\n     %% note\n     y\n  }",
    },
    {
      name: "a last comment line set to the margin of the line before it",
      before: "@{\n label: Alpha\n%% note\n}",
      after: "@{\n    label: Alpha\n    %% note\n  }",
    },
    {
      name: "spaces and tabs removed at the end of an entry",
      before: "@{\nlabel: Alpha \t\n}",
      after: "@{\n    label: Alpha\n  }",
    },
  ])("accepts $name", ({ before, after }) => {
    expect(dataBlockEmbeddedForFormattingComparison([before], [after])).toEqual(
      [before],
    )
  })

  it("rejects a comment line moved apart where comments keep their depth", () => {
    const before = "@{\n  label: Alpha\n    %% note\n}"
    const after = "@{\n    label: Alpha\n    %% note\n  }"
    expect(
      dataBlockEmbeddedForFormattingComparison([before], [after], false, true),
    ).toEqual([after])
  })

  it.each([
    {
      name: "a comment line at another margin than the next line",
      before: "@{\n label: Alpha\n%% note\n shape: rect\n}",
      after: "@{\n    label: Alpha\n %% note\n    shape: rect\n  }",
    },
    {
      name: "a comment line with a changed text",
      before: "@{\n label: Alpha\n %% note\n}",
      after: "@{\n    label: Alpha\n    %% other\n  }",
    },
    {
      name: "a split block with a changed entry",
      before: "@{ a: 1, b: 2 }",
      after: "@{\n    a: 1\n    b: 3\n  }",
    },
    {
      name: "a split block with a dropped entry",
      before: "@{ a: 1, b: 2 }",
      after: "@{\n    a: 1\n    b: 2\n    c: 3\n  }",
    },
    {
      name: "a split block whose entries are not as deep",
      before: "@{ a: 1, b: 2 }",
      after: "@{\n    a: 1\n   b: 2\n  }",
    },
    {
      name: "a split block whose last entry had a comma after it",
      before: "@{ a: 1, b: 2, }",
      after: "@{\n    a: 1\n    b: 2\n  }",
    },
    {
      name: "a split block of one entry",
      before: "@{ a: 1 }",
      after: "@{\n    a: 1\n  }",
    },
    {
      name: "a split block whose entries were in another order",
      before: "@{ a: 1, b: 2 }",
      after: "@{\n    b: 2\n    a: 1\n  }",
    },
    {
      name: "a split block with a space changed inside an entry",
      before: "@{ a: x y, b: 2 }",
      after: "@{\n    a: x  y\n    b: 2\n  }",
    },
    {
      name: "a closer with a tab before it",
      before: "@{\nlabel: |+\n  alpha\n}",
      after: "@{\n    label: |+\n      alpha\n\t}",
    },
    {
      name: "a closer with a no-break space before it",
      before: "@{\nlabel: |+\n  alpha\n}",
      after: "@{\n    label: |+\n      alpha\n\u00a0  }",
    },
    {
      name: "a closer deeper than the text moving to the statement",
      before: "@{\nlabel: |\n  alpha\n        }",
      after: "@{\n    label: |\n      alpha\n  }",
    },
    {
      name: "changed content",
      before: "@{\nlabel: Alpha\n}",
      after: "@{\n    label: Beta\n  }",
    },
    {
      name: "an added line",
      before: "@{\nlabel: Alpha\n}",
      after: "@{\n    label: Alpha\n\n  }",
    },
    {
      name: "a removed line",
      before: "@{\nlabel: Alpha\n\n}",
      after: "@{\n    label: Alpha\n  }",
    },
    {
      name: "different movement on different body lines",
      before: "@{\ncustom:\n  nested: yes\n}",
      after: "@{\n    custom:\n     nested: yes\n  }",
    },
    {
      name: "an independently moved space-only row",
      before: "@{\nlabel: |+\n  alpha\n    \n}",
      after: "@{\n    label: |+\n      alpha\n      \n  }",
    },
    {
      name: "spaces added to an empty row",
      before: "@{\nlabel: Alpha\n\n}",
      after: "@{\n    label: Alpha\n    \n  }",
    },
    {
      name: "a text row replaced by a blank row",
      before: "@{\nlabel: Alpha\n}",
      after: "@{\n    \n  }",
    },
    {
      name: "changed trailing whitespace of a literal scalar",
      before: "@{\nlabel: |\n  a \n}",
      after: "@{\n    label: |\n      a\n  }",
    },
    {
      name: "a space changed inside a comment",
      before: "@{\nlabel : Alpha  #  a  b\n}",
      after: "@{\n    label: Alpha # a b\n  }",
    },
    {
      name: "changed opening text",
      before: "@{\nlabel: Alpha\n}",
      after: "@{ \n    label: Alpha\n  }",
    },
    {
      name: "a tab substituted for body spaces",
      before: "@{\nlabel: Alpha\n}",
      after: "@{\n\tlabel: Alpha\n  }",
    },
    {
      name: "a closer moved onto the last body line",
      before: "@{\nlabel: Alpha\n}",
      after: "@{\n    label: Alpha }\n",
    },
    {
      name: "an inline block padded with two spaces",
      before: "@{ label: Alpha }",
      after: "@{  label: Alpha }",
    },
    {
      name: "an inline block changed inside",
      before: "@{label: Alpha}",
      after: "@{ label: Beta }",
    },
    {
      name: "an inline block with a no-break space removed at its end",
      before: "@{label: Alpha\u00a0}",
      after: "@{ label: Alpha }",
    },
    {
      name: "a document marker after a directive given a space before it",
      before: "@{%%{init: {}}%%---}",
      after: "@{ %%{init: {}}%%--- }",
    },
    {
      name: "the spaces before the closer of a literal scalar removed",
      before: "@{\nlabel: |\n  text }",
      after: "@{\n    label: |\n      text\n  }",
    },
    {
      name: "a closer after a scalar that keeps its line breaks moved",
      before: "@{\nlabel: |+\n  text }",
      after: "@{\n    label: |+\n      text \n  }",
    },
    {
      name: "an inline block with U+2028 inside",
      before: "@{label:\u2028a}",
      after: "@{ label:\u2028a }",
    },
    {
      name: "an inline block with U+2029 inside",
      before: "@{label:\u2029a}",
      after: "@{ label:\u2029a }",
    },
    {
      name: "a document marker at the first column given a space before it",
      before: "@{---}",
      after: "@{ --- }",
    },
    {
      name: "a document end marker at the first column given a space before it",
      before: "@{... a}",
      after: "@{ ... a }",
    },
    {
      name: "a YAML directive mark at the first column given a space before it",
      before: "@{%a: 1}",
      after: "@{ %a: 1 }",
    },
    {
      name: "an inline block of spaces only given more spaces",
      before: "@{   }",
      after: "@{  }",
    },
    {
      name: "an inline block of one line made several",
      before: "@{label: Alpha}",
      after: "@{\nlabel: Alpha\n}",
    },
    {
      name: "changed spaces in a block without body text",
      before: "@{\n \n}",
      after: "@{\n   \n  }",
    },
    {
      name: "a directive whose lines move by different numbers of spaces",
      before: "%%{x\n * a\n * b\n}%%",
      after: "%%{x\n    * a\n   * b\n  }%%",
    },
    {
      name: "a directive with a moved line that starts with no `*`",
      before: "%%{x\n * a\n b\n}%%",
      after: "%%{x\n    * a\n    b\n  }%%",
    },
  ])("leaves $name visible", ({ before, after }) => {
    expect(dataBlockEmbeddedForFormattingComparison([before], [after])).toEqual(
      [after],
    )
  })

  it("keeps order, changed directives and extra entries visible without mutation", () => {
    const before = ["%%{init: {}}%%", "@{\nlabel: Alpha\n}"]
    const after = [
      "%%{init: {x: 1}}%%",
      "@{\n    label: Alpha\n  }",
      "@{ label: Beta }",
    ]
    const originalBefore = [...before]
    const originalAfter = [...after]
    expect(dataBlockEmbeddedForFormattingComparison(before, after)).toEqual([
      after[0],
      before[1],
      after[2],
    ])
    expect(
      dataBlockEmbeddedForFormattingComparison(before, after.toReversed()),
    ).toEqual([after[2], before[1], after[0]])
    expect(dataBlockEmbeddedForFormattingComparison(before, [])).toEqual([])
    expect(before).toEqual(originalBefore)
    expect(after).toEqual(originalAfter)
  })
})
