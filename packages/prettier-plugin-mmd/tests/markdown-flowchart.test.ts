/**
 * Formats flowcharts in Markdown code blocks with the real parser and
 * printer. `markdown.test.ts` checks, with a stand-in parser, which blocks
 * reach the plugin; this file checks what comes back into the blocks.
 */
import { describe, expect, it } from "vitest"
import * as prettier from "prettier"
import plugin from "../src/index.ts"
import { dbOfText, defaultEmbedded } from "./db-reading.ts"
import { formatMarkdown, formatMarkdownWithoutPlugin } from "./helpers.ts"

/** Formats Markdown, and checks that formatting the result changes nothing. */
async function formatTwice(markdown: string): Promise<string> {
  const output = await formatMarkdown(markdown)
  expect(await formatMarkdown(output)).toBe(output)
  return output
}

describe("a flowchart in a Markdown code block", () => {
  it("keeps direction priority with tabWidth zero", async () => {
    const input = "```mermaid\nflowchart LR\n  accTitle: t;direction TB\n```\n"
    const output = "```mermaid\nflowchart LR\n accTitle: t;direction TB\n```\n"
    const options = { parser: "markdown", tabWidth: 0, plugins: [plugin] }
    expect(await prettier.format(input, options)).toBe(output)
    expect(await prettier.format(output, options)).toBe(output)
    const before = "flowchart LR\n  accTitle: t;direction TB\n"
    const after = "flowchart LR\n accTitle: t;direction TB\n"
    expect(dbOfText(after, defaultEmbedded())).toEqual(
      dbOfText(before, defaultEmbedded()),
    )
  })

  it("counts the last line break of a code block against the default size limit", async () => {
    // `flowchart TD`, the two spaces and the brackets of the node, and the
    // two line breaks take 19 of the 50000 characters.
    const label = "a".repeat(50000 - 19)
    expect(
      await formatTwice(`\`\`\`mermaid\nflowchart TD\nA[${label}]\n\`\`\`\n`),
    ).toBe(`\`\`\`mermaid\nflowchart TD\n  A[${label}]\n\`\`\`\n`)
    const over = `\`\`\`mermaid\nflowchart TD\nA[${label}a]\n\`\`\`\n`
    expect(await formatTwice(over)).toBe(over)
  })

  it("is formatted at the top level", async () => {
    expect(
      await formatTwice(
        "# Title\n\n```mermaid\nflowchart LR\nA-->B;B-->C\nsubgraph S\nC\nend\n```\n",
      ),
    ).toBe(
      "# Title\n\n```mermaid\nflowchart LR\n  A --> B\n  B --> C\n  subgraph S\n    C\n  end\n```\n",
    )
  })

  it("is formatted in a list item, indented from the list item's column", async () => {
    expect(
      await formatTwice(
        "- item\n\n  ```mermaid\n  flowchart LR\n  A-->B\n  subgraph S\n  C\n  end\n  ```\n",
      ),
    ).toBe(
      "- item\n\n  ```mermaid\n  flowchart LR\n    A --> B\n    subgraph S\n      C\n    end\n  ```\n",
    )
  })

  it("is formatted in a block quote", async () => {
    expect(
      await formatTwice(
        "> ```mermaid\n> flowchart LR\n> A-->B\n> subgraph S\n> C\n> end\n> ```\n",
      ),
    ).toBe(
      "> ```mermaid\n> flowchart LR\n>   A --> B\n>   subgraph S\n>     C\n>   end\n> ```\n",
    )
  })

  it("keeps the info string, and uses the fence Prettier prints", async () => {
    expect(
      await formatTwice("~~~~mermaid title=x\nflowchart LR\nA-->B\n~~~~\n"),
    ).toBe("```mermaid title=x\nflowchart LR\n  A --> B\n```\n")
  })

  it("has its frontmatter formatted as YAML", async () => {
    expect(
      await formatTwice(
        "```mermaid\n---\ntitle:   'x'\n---\nflowchart LR\n%% c\nA-->B\n```\n",
      ),
    ).toBe(
      '```mermaid\n---\ntitle: "x"\n---\nflowchart LR\n  %% c\n  A --> B\n```\n',
    )
  })

  it("keeps the text after a frontmatter that opens an HTML tag as written", async () => {
    // docs/compatibility.md, HTML tags that start in the frontmatter
    expect(
      await formatTwice(
        "```mermaid\n---\ntitle: <a b=\n---\nflowchart LR\nA-->B\n```\n",
      ),
    ).toBe("```mermaid\n---\ntitle: <a b=\n---\nflowchart LR\nA-->B\n```\n")
  })

  it("keeps whitespace at the end of a line inside the block", async () => {
    expect(
      await formatTwice(
        "```mermaid\nflowchart LR\n%% \nA\nstyle A fill:#f00, \nB\n```\n",
      ),
    ).toBe(
      "```mermaid\nflowchart LR\n  %% \n  A\n  style A fill: #f00, \n  B\n```\n",
    )
  })

  // A known limitation: Prettier's Markdown printer removes whitespace at the
  // end of the last line of every code block, with or without this plugin.
  // mermaid.js rejects `style A fill: #f00,`, which it accepts with the space.
  it("loses whitespace at the end of its last line, as without the plugin", async () => {
    const markdown =
      "```mermaid\nflowchart LR\n  A\n  style A fill: #f00, \n```\n"
    const expected =
      "```mermaid\nflowchart LR\n  A\n  style A fill: #f00,\n```\n"
    expect(await formatMarkdownWithoutPlugin(markdown)).toBe(expected)
    expect(await formatMarkdown(markdown)).toBe(expected)
  })
})
