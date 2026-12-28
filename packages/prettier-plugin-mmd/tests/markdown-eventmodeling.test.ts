/** Markdown containers and dedented Eventmodeling payloads have separate checks. */
import { describe, expect, it } from "vitest"
import type { Options } from "prettier"
import * as prettier from "prettier"
import plugin from "../src/index.ts"
import {
  dbOfText,
  defaultEmbedded,
  writtenEmbeddedTexts,
  describeFrontmatterChange,
} from "./db-reading.ts"
import { formatMarkdownWithoutPlugin } from "./helpers.ts"
import {
  eventmodelingDbForFormattingComparison,
  eventmodelingEmbeddedForFormattingComparison,
} from "./eventmodeling-data-margins.ts"
import { eventmodelingDescriptionDbForFormattingComparison } from "./eventmodeling-description-spaces.ts"

interface MarkdownCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly payloadInput: string
  readonly payloadOutput: string
  readonly options: Options
  readonly rejected?: boolean
  readonly hostTrims?: boolean
}
const cases: readonly MarkdownCase[] = [
  {
    name: "eventmodeling Markdown: top-level",
    input: "```mermaid\neventmodeling tf 83evt Fenced\n```\n",
    output: "```mermaid\neventmodeling\ntf 83 evt Fenced\n```\n",
    payloadInput: "eventmodeling tf 83evt Fenced",
    payloadOutput: "eventmodeling\ntf 83 evt Fenced\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: data-declaration",
    input:
      "- item\n\n  ```mermaid\n  eventmodeling tf 74evt Host [[D]]\n    data D {\n     x\n  }\n  ```\n",
    output:
      "- item\n\n  ```mermaid\n  eventmodeling\n  tf 74 evt Host [[D]]\n  data D {\n    x\n  }\n  ```\n",
    payloadInput: "eventmodeling tf 74evt Host [[D]]\n  data D {\n   x\n}",
    payloadOutput: "eventmodeling\ntf 74 evt Host [[D]]\ndata D {\n  x\n}\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: list",
    input:
      "- item\n\n  ```mermaid\n  eventmodeling gwt 82 given evt Before then cmd After\n  ```\n",
    output:
      "- item\n\n  ```mermaid\n  eventmodeling\n  gwt 82\n    given\n      evt Before\n    then\n      cmd After\n  ```\n",
    payloadInput: "eventmodeling gwt 82 given evt Before then cmd After",
    payloadOutput:
      "eventmodeling\ngwt 82\n  given\n    evt Before\n  then\n    cmd After\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: quote",
    input:
      "> ```mmd\n> eventmodeling note 81 {\n>    written columns\n> }\n> ```\n",
    output:
      "> ```mmd\n> eventmodeling\n> note 81 {\n>   written columns\n> }\n> ```\n",
    payloadInput: "eventmodeling note 81 {\n   written columns\n}",
    payloadOutput: "eventmodeling\nnote 81 {\n  written columns\n}\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: zero",
    input: "```mermaid\neventmodeling  accDescr: Zero\ntf 80evt Zero\n```\n",
    output: "```mermaid\neventmodeling accDescr: Zero\ntf 80 evt Zero\n```\n",
    payloadInput: "eventmodeling  accDescr: Zero\ntf 80evt Zero",
    payloadOutput: "eventmodeling accDescr: Zero\ntf 80 evt Zero\n",
    options: {
      tabWidth: 0,
    },
  },
  {
    name: "eventmodeling Markdown: tabs",
    input:
      "```mermaid\neventmodeling gwt 79 given evt TabBefore then ui TabAfter\n```\n",
    output:
      "```mermaid\neventmodeling\ngwt 79\n\tgiven\n\t\tevt TabBefore\n\tthen\n\t\tui TabAfter\n```\n",
    payloadInput: "eventmodeling gwt 79 given evt TabBefore then ui TabAfter",
    payloadOutput:
      "eventmodeling\ngwt 79\n\tgiven\n\t\tevt TabBefore\n\tthen\n\t\tui TabAfter\n",
    options: {
      useTabs: true,
    },
  },
  {
    name: "eventmodeling Markdown: metadata",
    input:
      "```mermaid\neventmodeling tf 78evt Metadata \t%%{wrap}%%  accDescr: Exact\n```\n",
    output:
      "```mermaid\neventmodeling\ntf 78 evt Metadata \t%%{wrap}%%  accDescr: Exact\n```\n",
    payloadInput:
      "eventmodeling tf 78evt Metadata \t%%{wrap}%%  accDescr: Exact",
    payloadOutput:
      "eventmodeling\ntf 78 evt Metadata \t%%{wrap}%%  accDescr: Exact\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: hidden-boundary",
    input:
      "```mermaid\neventmodeling\n%%{{host}}%%\n \taccDescr: Hidden\n```\n",
    output:
      "```mermaid\neventmodeling\n%%{{host}}%%\n \taccDescr: Hidden\n```\n",
    payloadInput: "eventmodeling\n%%{{host}}%%\n \taccDescr: Hidden",
    payloadOutput: "eventmodeling\n%%{{host}}%%\n \taccDescr: Hidden\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: prefix",
    input:
      "```mermaid\n\n---\ntitle: Ignored host event\n---\neventmodeling tf 77evt Prefix\n```\n",
    output:
      "```mermaid\n\n---\ntitle: Ignored host event\n---\neventmodeling\ntf 77 evt Prefix\n```\n",
    payloadInput:
      "\n---\ntitle: Ignored host event\n---\neventmodeling tf 77evt Prefix",
    payloadOutput:
      "\n---\ntitle: Ignored host event\n---\neventmodeling\ntf 77 evt Prefix\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: frontmatter",
    input:
      "```mermaid\n---\ntitle:   Host YAML\n---\neventmodeling tf 76evt Yaml\n```\n",
    output:
      "```mermaid\n---\ntitle: Host YAML\n---\neventmodeling\ntf 76 evt Yaml\n```\n",
    payloadInput: "---\ntitle:   Host YAML\n---\neventmodeling tf 76evt Yaml",
    payloadOutput:
      "---\ntitle: Host YAML\n---\neventmodeling\ntf 76 evt Yaml\n",
    options: {},
  },
  {
    name: "eventmodeling Markdown: final-hidden-padding",
    input: "```mermaid\neventmodeling\n%%{{final host}}%% \t\n```\n",
    output: "```mermaid\neventmodeling\n%%{{final host}}%%\n```\n",
    payloadInput: "eventmodeling\n%%{{final host}}%% \t",
    payloadOutput: "eventmodeling\n%%{{final host}}%%\n",
    options: {},
    hostTrims: true,
  },
  {
    name: "eventmodeling Markdown: rejected",
    input: "```mermaid\neventmodeling  \ntf 75evt\n```\n",
    output: "```mermaid\neventmodeling\ntf 75evt\n```\n",
    payloadInput: "eventmodeling  \ntf 75evt",
    payloadOutput: "eventmodeling\ntf 75evt\n",
    options: {},
    rejected: true,
  },
]

describe("eventmodeling in Markdown", () => {
  it.each(cases)("$name", async (fixture) => {
    const options = {
      ...fixture.options,
      parser: "markdown",
      plugins: [plugin],
    }
    const output = await prettier.format(fixture.input, options)
    expect(output).toBe(fixture.output)
    const twice = await prettier.format(output, options)
    expect(twice).toBe(output)
    expect(await prettier.format(twice, options)).toBe(twice)
    if (fixture.rejected) {
      expect(output).toBe(await formatMarkdownWithoutPlugin(fixture.input))
      return
    }
    const standalone = await prettier.format(fixture.payloadInput, {
      ...fixture.options,
      filepath: "eventmodeling.mmd",
      plugins: [plugin],
    })
    expect(fixture.payloadOutput).toBe(
      fixture.hostTrims ? `${standalone.trimEnd()}\n` : standalone,
    )
    const embedded = defaultEmbedded()
    expect(
      await describeFrontmatterChange(
        fixture.payloadInput,
        fixture.payloadOutput,
        fixture.options,
      ),
    ).toBeNull()
    const dbBefore = dbOfText(fixture.payloadInput, embedded)
    expect(
      eventmodelingDescriptionDbForFormattingComparison(
        dbBefore,
        eventmodelingDbForFormattingComparison(
          dbBefore,
          dbOfText(fixture.payloadOutput, embedded),
        ),
      ),
    ).toEqual(dbBefore)
    const writtenBefore = writtenEmbeddedTexts(fixture.payloadInput)
    expect(
      eventmodelingEmbeddedForFormattingComparison(
        writtenBefore,
        writtenEmbeddedTexts(fixture.payloadOutput),
      ),
    ).toEqual(writtenBefore)
  })
})
