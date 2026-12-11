/**
 * Keeps the documents in step with the formatting fixtures: each rule of a
 * rules document, `docs/<diagram>.md`, is a fixture folder, and each example
 * in the rules documents and the READMEs is a copy of the fixture file it
 * links to. It keeps the table of the forms kept for versions of mermaid.js
 * that count in step with the table of those versions, and that table in step
 * with the pinned version of mermaid.js, in `docs/compatibility.md`. It checks
 * that a sentence about the versions that count is in a section that a row of
 * the table of the forms kept, or of the records of drawings, links to.
 */
import { readdir, readFile, stat } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { mermaidVersion } from "@mmd-toolkit/tests/mermaid"
import { marked, type Token, type Tokens } from "marked"
import { describe, expect, it } from "vitest"
import { readRuleNames } from "./fixtures.ts"

const packageRoot = new URL("../", import.meta.url)

const RULE_HEADING = "### "
const FIXTURE_FILE_LINK = ".mmd)"
const EXAMPLE_LINK_END = ".mmd)):"

/**
 * The rules documents, each with the rules whose examples are not shown in
 * it, because what they are about cannot be seen in it: whitespace at the
 * ends of lines.
 */
const ruleDocuments: readonly {
  readonly diagram: string
  readonly rulesWithoutExamples: readonly string[]
  /**
   * The rules whose examples are in test code, with no fixture folder,
   * because they hold characters that no file of this package may hold:
   * U+2028 and U+2029.
   */
  readonly rulesInTestCode: readonly string[]
}[] = [
  {
    diagram: "eventmodeling",
    rulesWithoutExamples: [
      "default-size-branches",
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "cynefin",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "wardley",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "railroad",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "treeview",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "treemap",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "radar",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "architecture",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "packet",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "info",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "gitgraph",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "pie",
    rulesWithoutExamples: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
    rulesInTestCode: [
      "line-terminators-and-unicode",
      "specified-readings",
      "markdown-fences",
    ],
  },
  {
    diagram: "usecase",
    rulesWithoutExamples: ["line-terminators"],
    rulesInTestCode: ["line-terminators"],
  },
  {
    diagram: "agentflow",
    rulesWithoutExamples: ["default-size-branches", "line-terminators"],
    rulesInTestCode: ["line-terminators"],
  },
  {
    diagram: "ishikawa",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators",
      "line-separators",
    ],
    rulesInTestCode: ["line-terminators"],
  },
  {
    diagram: "flowchart",
    rulesWithoutExamples: ["style-trailing-whitespace"],
    rulesInTestCode: [],
  },
  {
    diagram: "sequence",
    rulesWithoutExamples: ["line-separators", "multi-line-statements"],
    rulesInTestCode: ["line-separators"],
  },
  {
    diagram: "class",
    rulesWithoutExamples: ["unclosed-backquoted-names"],
    rulesInTestCode: [],
  },
  {
    diagram: "state",
    rulesWithoutExamples: ["line-separators"],
    rulesInTestCode: ["line-separators"],
  },
  {
    diagram: "er",
    rulesWithoutExamples: ["line-separators"],
    rulesInTestCode: ["line-separators"],
  },
  {
    diagram: "gantt",
    rulesWithoutExamples: ["line-separators", "whitespace-characters"],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "journey",
    rulesWithoutExamples: ["line-separators", "whitespace-characters"],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "requirement",
    rulesWithoutExamples: ["line-separators", "whitespace-characters"],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "mindmap",
    rulesWithoutExamples: ["line-separators", "whitespace-characters"],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "sankey",
    rulesWithoutExamples: ["whitespace-characters"],
    rulesInTestCode: ["whitespace-characters"],
  },
  {
    diagram: "timeline",
    rulesWithoutExamples: ["line-separators", "whitespace-characters"],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "quadrant",
    rulesWithoutExamples: [
      "multi-line-statements",
      "line-separators",
      "whitespace-characters",
    ],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "kanban",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators",
      "whitespace-characters",
    ],
    rulesInTestCode: ["line-terminators", "whitespace-characters"],
  },
  {
    diagram: "venn",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators",
      "whitespace-characters",
    ],
    rulesInTestCode: [],
  },
  {
    diagram: "c4",
    rulesWithoutExamples: [
      "trailing-whitespace",
      "line-terminators",
      "whitespace-characters",
    ],
    rulesInTestCode: ["line-terminators", "whitespace-characters"],
  },
  {
    diagram: "block",
    rulesWithoutExamples: [
      "multi-line-statements",
      "line-separators",
      "whitespace-characters",
    ],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
  {
    diagram: "xychart",
    rulesWithoutExamples: [
      "multi-line-statements",
      "line-separators",
      "whitespace-characters",
    ],
    rulesInTestCode: ["line-separators", "whitespace-characters"],
  },
]
const EXAMPLE_OPENING = "```mmd"
const EXAMPLE_CLOSING = "```"

/** An example in a document: the fixture file it links to, and its text. */
interface Example {
  /** The heading of the rule the example is under, or null before any. */
  readonly heading: string | null
  /** The fixture file, resolved against the document. */
  readonly file: URL
  readonly text: string
}

/** A rule of a rules document: its heading and its examples. */
interface Rule {
  readonly heading: string
  readonly examples: readonly Example[]
}

/** The rule headings and the examples of a document. */
interface DocumentContents {
  readonly headings: readonly string[]
  readonly examples: readonly Example[]
}

/**
 * Reads a document, relative to the package. An example is a line that
 * ends with a link to a fixture file and `:`, followed by an empty line and
 * an `mmd` code block. Throws when such a line is not followed by its block,
 * and when a line links to a fixture file without being an example.
 */
async function readDocument(document: string): Promise<DocumentContents> {
  const url = new URL(document, packageRoot)
  const lines = (await readFile(url, "utf8")).split("\n")
  const headings: string[] = []
  const examples: Example[] = []
  let heading: string | null = null
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    if (line.startsWith(RULE_HEADING)) {
      heading = line.slice(RULE_HEADING.length)
      headings.push(heading)
      continue
    }
    if (!line.includes(FIXTURE_FILE_LINK)) continue
    if (!line.endsWith(EXAMPLE_LINK_END)) {
      throw new Error(
        `${document}: a link to a fixture file on a line that is not an example: ${line}`,
      )
    }
    const link = line.slice(line.lastIndexOf("](") + 2, -3)
    const closing = lines.indexOf(EXAMPLE_CLOSING, index + 3)
    if (
      lines[index + 1] !== "" ||
      lines[index + 2] !== EXAMPLE_OPENING ||
      closing === -1
    ) {
      throw new Error(`${document}: no \`text\` block after ${link}`)
    }
    examples.push({
      heading,
      file: new URL(link, url),
      text: `${lines.slice(index + 3, closing).join("\n")}\n`,
    })
    index = closing
  }
  return { headings, examples }
}

/**
 * Reads the rules of a rules document: its `###` headings, each with the
 * examples under it. Throws on an example before the first rule.
 */
async function readRules(document: string): Promise<Rule[]> {
  const { headings, examples } = await readDocument(document)
  if (examples.some((example) => example.heading === null)) {
    throw new Error(`${document}: an example comes before the first rule`)
  }
  return headings.map((heading) => ({
    heading,
    examples: examples.filter((example) => example.heading === heading),
  }))
}

/** The folder name of a rule heading: `Arrow spacing` is `arrow-spacing`. */
function folderOf(heading: string): string {
  return heading.toLowerCase().replaceAll(" ", "-")
}

/** The fixture file of an example, relative to the package. */
function relativeFile(example: Example): string {
  return example.file.href.slice(packageRoot.href.length)
}

/** The rules of a rules document, in English and in Japanese. */
const rulesByDiagram = new Map(
  await Promise.all(
    ruleDocuments.map(
      async ({ diagram }) =>
        [
          diagram,
          {
            english: await readRules(`docs/${diagram}.md`),
            japanese: await readRules(`docs/${diagram}.ja.md`),
          },
        ] as const,
    ),
  ),
)
const englishReadme = (await readDocument("README.md")).examples
const japaneseReadme = (await readDocument("README.ja.md")).examples

describe.each(ruleDocuments)(
  "the $diagram rules document",
  ({ diagram, rulesWithoutExamples, rulesInTestCode }) => {
    const { english, japanese } = rulesByDiagram.get(diagram) ?? {
      english: [],
      japanese: [],
    }

    it("has one rule for each fixture folder", async () => {
      expect(
        english
          .map((rule) => folderOf(rule.heading))
          .filter((folder) => !rulesInTestCode.includes(folder))
          .sort(),
      ).toEqual(await readRuleNames(diagram))
    })

    it("shows examples of every rule except the listed ones", () => {
      expect(
        english
          .filter((rule) => rule.examples.length === 0)
          .map((rule) => folderOf(rule.heading)),
      ).toEqual(rulesWithoutExamples)
    })

    it("links each example to a file of its rule's folder", () => {
      for (const rule of english) {
        const folder = `tests/fixtures/${diagram}/${folderOf(rule.heading)}/`
        for (const example of rule.examples) {
          expect(relativeFile(example).slice(0, folder.length)).toBe(folder)
        }
      }
    })

    it("has the same rules and examples in Japanese", () => {
      expect(japanese.map((rule) => rule.examples.map(relativeFile))).toEqual(
        english.map((rule) => rule.examples.map(relativeFile)),
      )
    })
  },
)

describe("the README", () => {
  it("has an example", () => {
    expect(englishReadme.length).toBeGreaterThan(0)
  })

  it("has the same examples in Japanese", () => {
    expect(japaneseReadme.map(relativeFile)).toEqual(
      englishReadme.map(relativeFile),
    )
  })
})

describe("the examples in the documents", () => {
  const examples = [
    ...[...rulesByDiagram.values()].flatMap(({ english, japanese }) => [
      ...english,
      ...japanese,
    ]),
    { examples: englishReadme },
    { examples: japaneseReadme },
  ].flatMap((document) => document.examples)

  it.each(examples.map((example) => [relativeFile(example), example] as const))(
    "show %s as it is",
    async (_file, example) => {
      expect(example.text).toBe(
        await readFile(fileURLToPath(example.file), "utf8"),
      )
    },
  )
})

/**
 * The titles of the cases of the test files that hold examples as test code,
 * which the documents cite as `[test: <title>]`: the title of an example, with
 * `%s` for a diagram type where a test is made for each of them.
 */
async function readCitedTestTitles(): Promise<string[]> {
  const titles: string[] = []
  const testsRoot = new URL("tests/", packageRoot)
  const files = (await readdir(testsRoot))
    .filter((file) => file.endsWith(".ts"))
    .sort()
  for (const file of files) {
    const text = await readFile(new URL(file, testsRoot), "utf8")
    for (const line of text.split("\n")) {
      const trimmed = line.trim()
      const literal = trimmed.startsWith('it("')
        ? trimmed.slice(3)
        : trimmed.startsWith("[")
          ? trimmed.slice(1).trimStart()
          : trimmed.startsWith("name: ")
            ? trimmed.slice("name: ".length)
            : trimmed
      if (!literal.startsWith('"')) continue
      let end = 1
      while (end < literal.length) {
        if (literal[end] === "\\") end += 2
        else if (literal[end] === '"') break
        else end++
      }
      if (literal[end + 1] !== ",") continue
      const title = JSON.parse(literal.slice(0, end + 1)) as string
      if (title.includes("%s")) {
        for (const { diagram } of ruleDocuments) {
          titles.push(title.replaceAll("%s", diagram))
        }
      } else {
        titles.push(title)
      }
    }
  }
  return titles
}

/** Reads bracket citations across wrapped lines, including indented lists. */
async function readCitations(
  document: string,
  kind: "corpus fixture" | "fixture" | "test",
): Promise<string[]> {
  const text = await readFile(new URL(document, packageRoot), "utf8")
  const oneLine = text
    .split("\n")
    .map((line) => line.trim())
    .join(" ")
  const marker = `[${kind}:`
  const citations: string[] = []
  let index = oneLine.indexOf(marker)
  while (index !== -1) {
    const end = oneLine.indexOf("]", index)
    expect(end, `${document}: unclosed ${kind} citation`).toBeGreaterThan(index)
    citations.push(oneLine.slice(index + marker.length, end).trim())
    index = oneLine.indexOf(marker, end + 1)
  }
  return citations
}

/** The English documents of the package, which each have a Japanese pair. */
async function readDocumentNames(): Promise<string[]> {
  return (await readdir(new URL("docs/", packageRoot)))
    .filter((name) => name.endsWith(".md") && !name.endsWith(".ja.md"))
    .toSorted()
    .map((name) => `docs/${name}`)
}

/** Whether a file of the package exists. */
async function exists(path: string): Promise<boolean> {
  const found = await stat(new URL(path, packageRoot)).catch(() => undefined)
  return found?.isFile() ?? false
}

describe("the citations in the documents", async () => {
  const titles = await readCitedTestTitles()
  const diagramFolders = await readdir(new URL("tests/fixtures/", packageRoot))
  const citations: string[] = []
  for (const document of await readDocumentNames()) {
    const diagram = document.slice("docs/".length, -".md".length)
    it.each([document, `${document.slice(0, -3)}.ja.md`])(
      "cites existing corpus fixtures in %s",
      async (corpusDocument) => {
        for (const citation of await readCitations(
          corpusDocument,
          "corpus fixture",
        )) {
          expect
            .soft(
              await exists(`../tests/fixtures/${citation}/input.mmd`),
              `${corpusDocument}: corpus fixture ${citation}/input.mmd does not exist`,
            )
            .toBe(true)
        }
      },
    )

    // A fixture is cited by its path in the folder of the diagram of the
    // document, or by its path from the folder of the fixtures.
    // compatibility.md cites the fixtures of every diagram, and the check looks
    // for the fixture in the folder of each of them.
    it.each([document, `${document.slice(0, -3)}.ja.md`])(
      "cites existing fixtures in %s",
      async (fixtureDocument) => {
        const folders = diagram === "compatibility" ? diagramFolders : [diagram]
        for (const citation of await readCitations(
          fixtureDocument,
          "fixture",
        )) {
          if (citation.includes("<")) continue
          const found = await Promise.all(
            [...folders.map((folder) => `${folder}/`), ""].map((folder) =>
              exists(`tests/fixtures/${folder}${citation}-input.mmd`),
            ),
          )
          expect
            .soft(
              found.includes(true),
              `${fixtureDocument}: fixture ${citation} does not exist`,
            )
            .toBe(true)
        }
      },
    )

    citations.push(...(await readCitations(document, "test")))
  }

  /** The title with its line breaks, which a document wraps at, as spaces. */
  function flat(title: string): string {
    return title.split(" ").filter(Boolean).join(" ")
  }

  const flatTitles = new Set(titles.map(flat))

  it.each([...new Set(citations)].map((citation) => [citation] as const))(
    "cites a case that exists: %s",
    (citation) => {
      expect(flatTitles.has(flat(citation))).toBe(true)
    },
  )
})

/** The headings of the two tables of `docs/compatibility.md` that name versions. */
const versionTables = [
  {
    document: "docs/compatibility.md",
    counted: "## Versions of mermaid.js that count",
    kept: "## Forms kept for versions of mermaid.js that count",
    every: "every version that counts",
    everyDiagram: "every diagram type",
    drawnIn:
      "The rows of every diagram type were drawn in these diagram types:",
  },
  {
    document: "docs/compatibility.ja.md",
    counted: "## 対象にする mermaid.js の版",
    kept: "## 対象にする版の mermaid.js のために残す形",
    every: "対象の全版",
    everyDiagram: "すべての図種",
    drawnIn: "「すべての図種」の行は、次の図種で描きました:",
  },
]

/** The columns of the table of the forms kept, and the one that names versions. */
const KEPT_COLUMNS = 6
const NEEDED_BY_COLUMN = 4

/** The headings of the records of drawings in `docs/compatibility.md`. */
const recordTables = [
  {
    document: "docs/compatibility.md",
    heading: "## Records of drawings by the versions that count",
  },
  {
    document: "docs/compatibility.ja.md",
    heading: "## 対象にする版で描いた記録",
  },
]

/** The columns of the records, and those that name versions. */
const RECORD_COLUMNS = 5
const DRAWN_IN_COLUMN = 3
const RESULT_COLUMN = 4

/** The versions that count for each group of diagram types. */
const countedVersionGroups = [
  {
    diagrams: [
      "flowchart",
      "sequence",
      "class",
      "state",
      "ER",
      "gantt",
      "pie",
      "gitGraph",
      "user journey",
      "mindmap",
      "timeline",
      "requirement",
      "C4",
      "sankey",
      "xychart",
      "quadrant",
      "block",
      "info",
    ],
    versions: ["10.9.8", "11.7.0", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["packet", "architecture", "kanban", "radar"],
    versions: ["11.7.0", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["treemap"],
    versions: ["11.8.1", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["ishikawa", "Venn"],
    versions: ["11.13.0", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["Wardley", "treeView"],
    versions: ["11.14.0", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["eventmodeling"],
    versions: ["11.15.0", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["cynefin", "railroad", "swimlane"],
    versions: ["11.16.1", "11.17.2", "12.0.0", "12.3.0"],
  },
  {
    diagrams: ["agentflow", "use case"],
    versions: ["12.0.0", "12.3.0"],
  },
]

/** The comma-separated diagram names used in the English and Japanese tables. */
function diagramNamesIn(text: string): string[] {
  return text
    .replaceAll("、", ",")
    .split(",")
    .map((name) => name.trim())
}

/** The diagram types that count in some version. */
function everyCountedDiagram(): string[] {
  return countedVersionGroups.flatMap((group) => group.diagrams)
}

/**
 * The diagram types of the first column of a row of forms kept: the names in
 * the link text, or every diagram type that counts for a form that every one of
 * them keeps.
 */
function keptDiagramsIn(text: string): string[] {
  return text === "every diagram type" || text === "すべての図種"
    ? everyCountedDiagram()
    : diagramNamesIn(text)
}

/** Expands the inclusive descriptions in the table's Diagram types column. */
function countedDiagramsIn(text: string): string[] {
  switch (text) {
    case "every diagram type that 10.9.8 has":
    case "10.9.8 が持つすべての図種":
      return countedVersionGroups[0].diagrams
    case "every diagram type that 11.7.0 has":
    case "11.7.0 が持つすべての図種":
      return countedVersionGroups.slice(0, 2).flatMap((group) => group.diagrams)
    case "every diagram type except agentflow and use case":
    case "agentflow と use case を除くすべての図種":
      return countedVersionGroups
        .slice(0, -1)
        .flatMap((group) => group.diagrams)
    case "every diagram type":
    case "すべての図種":
      return everyCountedDiagram()
    default:
      return diagramNamesIn(text)
  }
}

/**
 * The parts of a cell of the versions of a row of forms kept, which `;`
 * separates, each with the diagram types that it is about: the one that it
 * names before a `:`, or those of the row.
 */
function neededParts(
  needed: string,
  diagrams: readonly string[],
): { text: string; scoped: string | undefined; diagrams: readonly string[] }[] {
  return needed.split(";").map((text) => {
    const scoped = everyCountedDiagram().find((diagram) =>
      text.trimStart().startsWith(`${diagram}:`),
    )
    return {
      text,
      scoped,
      diagrams: scoped === undefined ? diagrams : [scoped],
    }
  })
}

/** The rows of the table in the section that starts at the heading. */
function tableRowsOf(lines: readonly string[], heading: string): string[][] {
  const start = lines.indexOf(heading)
  expect(start, `no section ${heading}`).not.toBe(-1)
  const end = lines.findIndex(
    (line, index) => index > start && line.startsWith("## "),
  )
  return (
    lines
      .slice(start + 1, end === -1 ? lines.length : end)
      .filter((line) => line.startsWith("| "))
      // The first two lines of the table are its head and its rule.
      .slice(2)
      .map((line) =>
        line
          .slice(1, -1)
          .split(" | ")
          .map((cell) => cell.trim()),
      )
  )
}

/** Whether a character is an ASCII digit. */
function isDigit(character: string | undefined): boolean {
  return character !== undefined && character >= "0" && character <= "9"
}

/** The versions written as three numbers with dots, such as `11.7.0`, in a text. */
function versionsIn(text: string): string[] {
  const versions: string[] = []
  let index = 0
  while (index < text.length) {
    if (
      !isDigit(text[index]) ||
      isDigit(text[index - 1]) ||
      text[index - 1] === "."
    ) {
      index++
      continue
    }
    let end = index
    while (
      isDigit(text[end]) ||
      (text[end] === "." && isDigit(text[end + 1]))
    ) {
      end++
    }
    const version = text.slice(index, end)
    if (version.split(".").length === 3) versions.push(version)
    index = end
  }
  return versions
}

describe("the table of forms kept for versions of mermaid.js that count", () => {
  it.each(versionTables)(
    "ends with the pinned version, in $document",
    async ({ document, counted }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const lines = text.split("\n")
      const versions = tableRowsOf(lines, counted).map((cells) => cells[0])
      const start = lines.indexOf(counted)
      const table = lines.findIndex(
        (line, index) => index > start && line.startsWith("| "),
      )
      const prose = lines.slice(start + 1, table).join(" ")
      const message = `${document}: the pinned version is ${mermaidVersion}: update the versions that count and the forms kept for them (.claude/skills/prettier-plugin/references/updating-mermaid.md)`
      expect(versions.at(-1), message).toBe(mermaidVersion)
      expect(versionsIn(prose), message).toEqual([mermaidVersion])
    },
  )

  it.each(versionTables)(
    "names the diagram types that each version counts for, in $document",
    async ({ document, counted }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const rows = tableRowsOf(text.split("\n"), counted)
      const versions = [
        ...new Set(countedVersionGroups.flatMap((group) => group.versions)),
      ]
      expect(rows.map((cells) => cells[0]).toSorted()).toEqual(
        versions.toSorted(),
      )
      for (const cells of rows) {
        const version = cells[0]
        const message = `${document}: diagram types for ${version}`
        expect.soft(cells.length, message).toBe(4)
        expect
          .soft(countedDiagramsIn(cells[3] ?? "").toSorted(), message)
          .toEqual(
            countedVersionGroups
              .filter((group) => group.versions.includes(version))
              .flatMap((group) => group.diagrams)
              .toSorted(),
          )
      }
    },
  )

  it.each(versionTables)(
    "names only versions that count, in $document",
    async ({ document, kept, everyDiagram }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const lines = text.split("\n")
      const rows = tableRowsOf(lines, kept)
      expect(rows.length, `${document}: no row of forms kept`).toBeGreaterThan(
        0,
      )
      for (const [index, cells] of rows.entries()) {
        const row = `row ${index + 1} (${cells[0]}: ${cells[1]})`
        expect
          .soft(
            cells.length,
            `${document}: the row ${row} has the wrong columns`,
          )
          .toBe(KEPT_COLUMNS)
        const link = cells[0] ?? ""
        expect.soft(link.startsWith("["), `${document}: ${row}`).toBe(true)
        const end = link.indexOf("](")
        expect
          .soft(end, `${document}: ${row} has no diagram link`)
          .toBeGreaterThan(1)
        const diagrams = keptDiagramsIn(link.slice(1, end))
        for (const diagram of diagrams) {
          expect
            .soft(
              countedVersionGroups.some((group) =>
                group.diagrams.includes(diagram),
              ),
              `${document}: ${row} names unknown diagram type ${diagram}`,
            )
            .toBe(true)
        }
        const needed = cells[NEEDED_BY_COLUMN] ?? ""
        const named = versionsIn(needed)
        expect
          .soft(named.length, `${document}: the row ${row} names no version`)
          .toBeGreaterThan(0)
        for (const part of neededParts(needed, diagrams)) {
          if (part.scoped !== undefined) {
            expect.soft(diagrams, `${document}: ${row}`).toContain(part.scoped)
          }
          // A version counts for every diagram type that a row lists; the rows
          // of every diagram type name the versions of all of them.
          const all = link.startsWith(`[${everyDiagram}]`)
          for (const version of versionsIn(part.text)) {
            const counted = all
              ? part.diagrams.some((diagram) =>
                  countedVersionsOf(diagram).includes(version),
                )
              : part.diagrams.every((diagram) =>
                  countedVersionsOf(diagram).includes(version),
                )
            expect
              .soft(
                counted,
                `${document}: ${row} names ${version}, which does not count for each of ${part.diagrams.join(", ")}: give diagram types that count different versions a row each; delete the name if the row names another version that counts; otherwise draw the two forms of the row in every version that counts before the rule is taken out, and change the reason in the section that the row links to (.claude/skills/prettier-plugin/references/updating-mermaid.md)`,
              )
              .toBe(true)
          }
        }
      }
    },
  )

  it.each(versionTables)(
    "names every version that counts where a row says so, in $document",
    async ({ document, kept, every }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const rows = tableRowsOf(text.split("\n"), kept)
      expect(
        rows.some((cells) => cells[NEEDED_BY_COLUMN]?.includes(every)),
        `${document}: no row says ${every}`,
      ).toBe(true)
      for (const [index, cells] of rows.entries()) {
        const row = `row ${index + 1} (${cells[0]}: ${cells[1]})`
        const link = cells[0] ?? ""
        const diagrams = keptDiagramsIn(link.slice(1, link.indexOf("](")))
        const parts = neededParts(cells[NEEDED_BY_COLUMN] ?? "", diagrams)
        for (const diagram of diagrams) {
          const about = parts.filter((part) => part.diagrams.includes(diagram))
          if (!about.some((part) => part.text.includes(every))) continue
          const named = about.flatMap((part) => versionsIn(part.text))
          expect
            .soft(
              countedVersionsOf(diagram).filter(
                (version) => !named.includes(version),
              ),
              `${document}: ${row} says ${every} and does not name each one for ${diagram}: take the words out of the row and let the reason of the section that the row links to claim some of the versions that count, or draw the two forms of the row in the missing version and add its name where it needs the form (.claude/skills/prettier-plugin/references/updating-mermaid.md)`,
            )
            .toEqual([])
        }
      }
    },
  )

  it.each(versionTables)(
    "lists each diagram type in which the rows of all of them were drawn, in $document",
    async ({ document, kept, drawnIn }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const section = text.slice(text.indexOf(`\n${kept}\n`))
      // Lines are joined as they read: Japanese without spaces.
      const separator = document.endsWith(".ja.md") ? "" : " "
      const paragraph = section
        .split("\n\n")
        .map((part) => part.split("\n").join(separator))
        .find((part) => part.startsWith(drawnIn))
      expect(paragraph, `${document}: no paragraph "${drawnIn}"`).toBeDefined()
      // The names, without the `.` or `。` that ends the sentence.
      const list = (paragraph ?? "").slice(drawnIn.length).trim().slice(0, -1)
      expect(
        diagramNamesIn(list).toSorted(),
        `${document}: draw the forms of the rows of every diagram type in the diagram type that is missing, in the versions that count for it, and add its name`,
      ).toEqual(everyCountedDiagram().toSorted())
    },
  )
})

/** The versions that count for a diagram type. */
function countedVersionsOf(diagram: string): string[] {
  return countedVersionGroups
    .filter((group) => group.diagrams.includes(diagram))
    .flatMap((group) => group.versions)
}

describe("the records of drawings by the versions that count", () => {
  it.each(recordTables)(
    "name one diagram type and every version that counts for it, in $document",
    async ({ document, heading }) => {
      const text = await readFile(new URL(document, packageRoot), "utf8")
      const rows = tableRowsOf(text.split("\n"), heading)
      expect(rows.length, `${document}: no record`).toBeGreaterThan(0)
      for (const [index, cells] of rows.entries()) {
        const row = `row ${index + 1} (${cells[0]}: ${cells[1]})`
        expect
          .soft(cells.length, `${document}: ${row} has the wrong columns`)
          .toBe(RECORD_COLUMNS)
        const link = cells[0] ?? ""
        const end = link.indexOf("](")
        expect
          .soft(end, `${document}: ${row} has no diagram link`)
          .toBeGreaterThan(1)
        const diagrams = diagramNamesIn(link.slice(1, end))
        expect
          .soft(diagrams, `${document}: ${row} must name one diagram type`)
          .toHaveLength(1)
        const diagram = diagrams[0] ?? ""
        const counted = countedVersionsOf(diagram)
        expect
          .soft(
            counted.length,
            `${document}: ${row} names unknown diagram type ${diagram}`,
          )
          .toBeGreaterThan(0)
        expect
          .soft(
            versionsIn(cells[DRAWN_IN_COLUMN] ?? "").toSorted(),
            `${document}: ${row} must be drawn in the versions that count for ${diagram}: draw the text in the new version and change the names (.claude/skills/prettier-plugin/references/updating-mermaid.md)`,
          )
          .toEqual(counted.toSorted())
        for (const version of versionsIn(cells[RESULT_COLUMN] ?? "")) {
          expect
            .soft(counted, `${document}: ${row} names ${version} in its result`)
            .toContain(version)
        }
      }
    },
  )
})

/** A sentence of prose, or of a cell of a table, on one line. */
interface Sentence {
  /** What it says, with its code spans and the text of its links. */
  text: string
  /** The same without the code spans and the text of links: what is read. */
  prose: string
}

/** The characters that the anchor of a heading leaves out. */
const ANCHOR_LEAVES_OUT = new Set([
  ..."\"'`.,:;!?()[]{}<>/\\@#$%^&*+=|~",
  ..."—–、。「」『』（）［］【】〈〉《》・：；！？…“”‘’",
])

/** The text of a code span, without the backticks that mark it. */
function codeOf(raw: string): string {
  let ticks = 0
  while (raw[ticks] === "`") ticks++
  return raw.slice(ticks, raw.length - ticks)
}

/** The text of inline tokens as a reader sees it: no code marks, no targets. */
function plainText(tokens: readonly Token[]): string {
  let text = ""
  for (const token of tokens) {
    if (token.type === "codespan") {
      text += codeOf(token.raw)
    } else if (token.type === "escape") {
      text += (token as Tokens.Escape).text
    } else if ("tokens" in token && token.tokens !== undefined) {
      text += plainText(token.tokens)
    } else {
      text += token.raw
    }
  }
  return text
}

/** The anchor of a heading as GitHub makes it, before a number is added. */
function anchorOf(title: string): string {
  let anchor = ""
  for (const character of title.toLowerCase()) {
    if (character === " ") anchor += "-"
    else if (!ANCHOR_LEAVES_OUT.has(character)) anchor += character
  }
  return anchor
}

/** The lines of a text joined as they read: Japanese without spaces. */
function joinLines(text: string, japanese: boolean): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .join(japanese ? "" : " ")
}

/**
 * The sentences of a run of inline tokens. A sentence ends at a `。`, or at a
 * `.` that no letter or digit follows, outside parentheses, code spans, and
 * links.
 */
function sentencesIn(tokens: readonly Token[], japanese: boolean): Sentence[] {
  const sentences: Sentence[] = [{ text: "", prose: "" }]
  let depth = 0

  /** Adds tokens to the last sentence, starting one after each end. */
  function read(inline: readonly Token[]): void {
    for (const token of inline) {
      const sentence = sentences[sentences.length - 1]
      if (token.type === "link" || token.type === "codespan") {
        sentence.text += token.raw
      } else if ("tokens" in token && token.tokens !== undefined) {
        read(token.tokens)
      } else {
        for (let index = 0; index < token.raw.length; index++) {
          const character = token.raw[index]
          sentences[sentences.length - 1].text += character
          sentences[sentences.length - 1].prose += character
          if (character === "(" || character === "（") depth++
          if (character === ")" || character === "）") depth--
          const ends =
            character === "。" ||
            (character === "." && !isLetterOrDigit(token.raw[index + 1]))
          if (ends && depth === 0) sentences.push({ text: "", prose: "" })
        }
      }
    }
  }

  read(tokens)
  return sentences
    .map(({ text, prose }) => ({
      text: joinLines(text, japanese),
      prose: joinLines(prose, japanese),
    }))
    .filter((sentence) => sentence.text !== "")
}

/** Whether a character is an ASCII letter or digit. */
function isLetterOrDigit(character: string | undefined): boolean {
  if (character === undefined) return false
  const lower = character.toLowerCase()
  return (lower >= "a" && lower <= "z") || isDigit(character)
}

/**
 * The sentences of a block of Markdown: those of paragraphs, of list items,
 * and of quotes, and those of the cells of a table. Headings and code blocks
 * hold none.
 */
function sentencesOf(block: Token, japanese: boolean): Sentence[] {
  switch (block.type) {
    case "paragraph":
    case "text":
      return sentencesIn(block.tokens ?? [], japanese)
    case "list":
      return (block as Tokens.List).items.flatMap((item) =>
        item.tokens.flatMap((inner) => sentencesOf(inner, japanese)),
      )
    case "blockquote":
      return (block as Tokens.Blockquote).tokens.flatMap((inner) =>
        sentencesOf(inner, japanese),
      )
    case "table": {
      const table = block as Tokens.Table
      return [table.header, ...table.rows]
        .flat()
        .flatMap((cell) => sentencesIn(cell.tokens, japanese))
    }
    default:
      return []
  }
}

/** The words that a text is read by: lower case, without the marks around them. */
function wordsOf(text: string): string[] {
  const marks = new Set([..."(),.;:\"'“”‘’"])
  return text
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      let start = 0
      let end = word.length
      while (start < end && marks.has(word[start])) start++
      while (end > start && marks.has(word[end - 1])) end--
      return word.slice(start, end)
    })
}

/**
 * Whether a sentence says something about the versions that count: it names a
 * version (`11.7.0`), or it has the noun for the versions that count, which is
 * "version" or "versions", with "of mermaid.js" after it or without, and
 * "that count" or "that counts" after that, in English, and 「版」 with
 * 「対象にする」, 「対象の」, or 「数える」 in Japanese.
 */
function aboutVersions(sentence: Sentence, japanese: boolean): boolean {
  if (versionsIn(sentence.prose).length > 0) return true
  if (japanese) {
    return (
      sentence.prose.includes("版") &&
      ["対象にする", "対象の", "数える"].some((word) =>
        sentence.prose.includes(word),
      )
    )
  }
  const words = wordsOf(sentence.prose)
  return words.some((word, index) => {
    if (word !== "version" && word !== "versions") return false
    let next = index + 1
    if (words[next] === "of") next += words[next + 1] === "mermaid.js" ? 2 : 1
    return (
      words[next] === "that" &&
      (words[next + 1] === "count" || words[next + 1] === "counts")
    )
  })
}

/**
 * The sections that the rows of the table of forms kept and of the records of
 * drawings link to, as `file#anchor`, for the documents of one language.
 */
async function readRowTargets(japanese: boolean): Promise<Set<string>> {
  const targets = new Set<string>()
  const tables = versionTables.filter(
    (table) => table.document.endsWith(".ja.md") === japanese,
  )
  for (const { document, kept } of tables) {
    const text = await readFile(new URL(document, packageRoot), "utf8")
    const lines = text.split("\n")
    const heading = recordTables.find((table) => table.document === document)
    for (const cells of [
      ...tableRowsOf(lines, kept),
      ...tableRowsOf(lines, heading?.heading ?? kept),
    ]) {
      const link = cells[0] ?? ""
      const target = link.slice(link.indexOf("](") + 2, link.lastIndexOf(")"))
      targets.add(target.startsWith("./") ? target.slice(2) : target)
    }
  }
  return targets
}

// A change of the versions that count is seen in the rows of the two tables.
// A sentence about the versions in a section that no row links to would stay
// unchecked.
describe("the sentences about the versions that count", async () => {
  const documents = (await readDocumentNames())
    .filter(
      (document) =>
        document !== "docs/printed-form.md" &&
        document !== "docs/development.md",
    )
    .flatMap((document) => [document, `${document.slice(0, -3)}.ja.md`])
  const excludedHeadings = new Set([
    ...versionTables.flatMap(({ counted, kept }) => [counted, kept]),
    ...recordTables.map(({ heading }) => heading),
  ])
  const targets = {
    english: await readRowTargets(false),
    japanese: await readRowTargets(true),
  }

  /** The sentences about the versions, each with its section and whether a row links to it. */
  async function readSentences(document: string): Promise<
    {
      section: string
      anchor: string
      sentence: string
      linked: boolean
    }[]
  > {
    const japanese = document.endsWith(".ja.md")
    const file = document.slice("docs/".length)
    const linkedTo = japanese ? targets.japanese : targets.english
    const text = await readFile(new URL(document, packageRoot), "utf8")
    const seen = new Map<string, number>()
    let section = ""
    let anchor = ""
    let excluded = false
    const found = []
    for (const block of marked.lexer(text)) {
      if (block.type === "heading") {
        const heading = block as Tokens.Heading
        section = plainText(heading.tokens)
        const slug = anchorOf(section)
        const before = seen.get(slug) ?? 0
        seen.set(slug, before + 1)
        anchor = before === 0 ? slug : `${slug}-${before}`
        // The sections of the two tables are the sections that the rows are in.
        if (heading.depth <= 2) {
          excluded = excludedHeadings.has(block.raw.trim())
        }
      } else if (!excluded) {
        for (const sentence of sentencesOf(block, japanese)) {
          if (!aboutVersions(sentence, japanese)) continue
          found.push({
            section,
            anchor,
            sentence: sentence.text,
            linked: linkedTo.has(`${file}#${anchor}`),
          })
        }
      }
    }
    return found
  }

  it.each(documents)(
    "are in a section that a row of a table links to, in %s",
    async (document) => {
      const unlinked = (await readSentences(document))
        .filter(({ linked }) => !linked)
        .map(
          ({ section, anchor, sentence }) =>
            `${section} (#${anchor}): ${sentence}`,
        )
      expect(
        unlinked,
        `${document}: a sentence about the versions that count is in a section that no row of the table of forms kept for them or of the records of drawings links to: give the sentence a row or a record whose first column links to its section, or write it about the pinned version alone (How the printed form is decided, The versions of mermaid.js that count):\n${unlinked.join("\n")}`,
      ).toEqual([])
    },
  )

  it.each(["docs/compatibility.md", "docs/compatibility.ja.md"])(
    "are read in %s",
    async (document) => {
      expect((await readSentences(document)).length).toBeGreaterThan(0)
    },
  )
})
