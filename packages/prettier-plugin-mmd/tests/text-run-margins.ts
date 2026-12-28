import type { DbSummary } from "@mmd-toolkit/tests"
import { restoreStrings } from "./db-restore.ts"
import { withoutBlanks } from "./db-values.ts"

/**
 * The places of the Db that hold a text whose runs of spaces and tabs the
 * formatter prints as one space, for each diagram type, as the names of the
 * keys down to the text without indices (`vertices.text` is the text of every
 * vertex). The name of a thing that another statement refers to is not one:
 * two names that differ by a run are two things, and are one once the run is
 * gone (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
/**
 * The places of the Db of a railroad diagram that hold a string: the `value` of
 * a terminal, the `text` of a special sequence, and the `name` of a
 * nonterminal, in the definition of a rule, or in an expression inside the
 * alternatives, the elements, or the element of another one. A rule name holds
 * no whitespace (`RR_ID` of the grammar of mermaid.js), so the name of a
 * nonterminal that holds a run refers to no rule, and is a text like the other
 * two.
 */
const railroadStringPaths: readonly string[] = [
  "",
  "alternatives.",
  "elements.",
  "element.",
  "alternatives.elements.",
  "alternatives.element.",
  "elements.element.",
  "alternatives.elements.element.",
].flatMap((inside) =>
  ["value", "text", "name"].map((leaf) => `rules.definition.${inside}${leaf}`),
)

/**
 * The places of the Db of a C4 diagram that hold a named attribute of a text
 * that is written away from the place of its name: the value alone under its
 * name, or inside the text of the place that it stands at (`label.text.descr`).
 */
const c4NamedTextPaths: readonly string[] = [
  "shapes",
  "boundaries",
  "rels",
].flatMap((kind) =>
  ["label", "techn", "type", "descr"].flatMap((name) => [
    `${kind}.${name}`,
    `${kind}.${name}.text`,
    ...["label", "techn", "type", "descr"].map(
      (place) => `${kind}.${place}.text.${name}`,
    ),
  ]),
)

const textRunPaths: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["agentflow", new Set(["accDescr", "subgraphs.title"])],
  [
    "architecture",
    new Set(["accDescr", "groups.title", "nodes.iconText", "nodes.title"]),
  ],
  ["block", new Set(["root.children.classes", "root.children.label"])],
  ["ishikawa", new Set(["title", "root.text", "root.children.text"])],
  ["c4", new Set(["accDescr", "accTitle", ...c4NamedTextPaths, "title"])],
  ["classDiagram", new Set(["accDescr"])],
  [
    "cynefin",
    new Set(["accDescr", "domains.items.label", "title", "transitions.label"]),
  ],
  ["er", new Set(["accDescr", "entities.attributes.type"])],
  ["flowchart-v2", new Set(["accDescr"])],
  ["gantt", new Set(["accDescr", "title"])],
  ["ishikawa", new Set(["root.children.text", "root.text", "title"])],
  ["journey", new Set(["accDescr", "title"])],
  ["packet", new Set(["accDescr", "packet.label", "title"])],
  ["info", new Set(["accDescr", "title"])],
  ["gitGraph", new Set(["accDescr", "commits.tags", "title"])],
  ["pie", new Set(["accDescr", "title"])],
  [
    "quadrantChart",
    new Set([
      "accDescr",
      "points.text",
      "quadrants",
      "title",
      "xAxis.left",
      "xAxis.right",
      "yAxis.bottom",
      "yAxis.top",
    ]),
  ],
  ["radar", new Set(["accDescr", "axes.label", "curves.label", "title"])],
  ...["railroad", "railroadAbnf", "railroadEbnf", "railroadPeg"].map(
    (type): [string, ReadonlySet<string>] => [
      type,
      new Set(["accDescr", ...railroadStringPaths, "title"]),
    ],
  ),
  ["requirement", new Set(["accDescr"])],
  [
    "sequence",
    new Set([
      "accDescr",
      "actors.description",
      "boxes.fill",
      "boxes.name",
      "messages.message",
      "title",
    ]),
  ],
  ["stateDiagram", new Set(["accDescr"])],
  ["swimlane", new Set(["accDescr"])],
  ["timeline", new Set(["accDescr", "accTitle", "title"])],
  [
    "treemap",
    new Set(["accDescr", "nodes.children.name", "nodes.name", "title"]),
  ],
  ["treeView", new Set(["accDescr", "title"])],
  ["usecase", new Set(["accDescr"])],
  ["venn", new Set(["subsets.label", "title"])],
  ["wardley", new Set(["accDescr", "links.label", "title"])],
  ["xychart", new Set(["accDescr", "title"])],
])

/**
 * The place of the Db of a diagram type that holds a text whose runs stay as
 * written but the one before a directive that a U+2028 or a U+2029 cuts, what
 * is left of which ends the text (docs/compatibility.md, Directives that hold a
 * line break or a semicolon). The places of `textRunPaths` may differ by that
 * run alone too.
 */
const cutDirectiveRunPaths: ReadonlyMap<string, string> = new Map([
  ["gantt", "axisFormat"],
  ["stateDiagram", "states.description"],
  ["timeline", "tasks.events"],
])

/** Where the spaces and tabs that end the text before `end` start. */
function startOfBlanksBefore(text: string, end: number): number {
  let start = end
  while (start > 0 && (text[start - 1] === " " || text[start - 1] === "\t"))
    start--
  return start
}

/**
 * The text to compare in place of `printed` where it is `written` with the
 * spaces and tabs before the `}}` or `}}%%` that ends it, the rest of a cut
 * directive, as one space: `written`, or, where the printed text also lost the
 * spaces and tabs at its end, `written` without them, whose loss is another
 * exception (keyword-text-margins.ts). Undefined for any other difference.
 */
function restoreRunBeforeCutRest(
  written: string,
  printed: string,
): string | undefined {
  const text = written.slice(0, startOfBlanksBefore(written, written.length))
  const rest = ["}}%%", "}}"].find((end) => text.endsWith(end))
  if (rest === undefined) return undefined
  const end = text.length - rest.length
  const start = startOfBlanksBefore(text, end)
  if (start === end) return undefined
  const collapsed = `${text.slice(0, start)} ${rest}`
  if (printed === collapsed) return text
  return printed === collapsed + written.slice(text.length)
    ? written
    : undefined
}

/** The diagram types whose texts the formatter prints without runs. */
export const textRunDiagramTypes: ReadonlySet<string> = new Set(
  textRunPaths.keys(),
)

/**
 * The path as a string, with the keys of a tree that repeat once: the name of a
 * node at any depth is `nodes.children.name`.
 */
function withoutRepeats(path: readonly string[]): string {
  return path.filter((key, index) => key !== path[index - 1]).join(".")
}

/** The text with each run of spaces and tabs replaced by one space. */
export function withoutRuns(text: string): string {
  let collapsed = ""
  let inRun = false
  for (const character of text) {
    if (character === " " || character === "\t") {
      if (!inRun) collapsed += " "
      inRun = true
    } else {
      collapsed += character
      inRun = false
    }
  }
  return collapsed
}

/**
 * The text with the whitespace at each end of it replaced as `withoutRuns`
 * replaces it, and the runs between its words as written.
 */
function withoutEndRuns(text: string): string {
  const core = withoutBlanks(text)
  if (core === "") return text
  const start = text.indexOf(core)
  const end = start + core.length
  return withoutRuns(text.slice(0, start)) + core + withoutRuns(text.slice(end))
}

/**
 * Whether `printed` is `written` with no run of spaces and tabs longer than it
 * was there, and the same characters otherwise, where `written` has no
 * whitespace at its ends. The ends are another exception
 * (keyword-text-margins.ts).
 */
function onlyShortensRuns(written: string, printed: string): boolean {
  const before = written.match(/[\t ]+/gu) ?? []
  const after = printed.match(/[\t ]+/gu) ?? []
  return (
    written === withoutBlanks(written) &&
    withoutRuns(written) === withoutRuns(printed) &&
    before.length === after.length &&
    after.every((run, index) => run.length <= (before[index]?.length ?? 0))
  )
}

/**
 * Checks the texts of a formatted diagram even though their runs of spaces and
 * tabs became one space. mermaid.js keeps the runs in the Db and draws the text
 * without them (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same). A text that differs from the written one only by the runs
 * is restored from the written Db. Every other difference stays.
 */
export function textRunDbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  diagramType: string,
  holdsIgnoredSemicolon = false,
): DbSummary | null {
  const paths = textRunPaths.get(diagramType)
  if (before === null || after === null || paths === undefined) return after
  return restoreStrings(before, after, (written, printed, path) => {
    const place = withoutRepeats(path)
    const holdsRuns = paths.has(place)
    if (holdsRuns || cutDirectiveRunPaths.get(diagramType) === place) {
      const restored = restoreRunBeforeCutRest(written, printed)
      if (restored !== undefined) return restored
    }
    if (!holdsRuns) return printed
    // All the runs, or those at the ends alone, as in a block label of a
    // diagram that names `htmlLabels`.
    if (withoutRuns(written) === printed) return written
    // The runs on both sides of a directive that mermaid.js removes are one run
    // in the Db, so the printed text keeps one space on each side of it.
    if (
      diagramType === "ishikawa" &&
      printed.length < written.length &&
      withoutRuns(written) === withoutRuns(printed)
    )
      return written
    if (withoutEndRuns(written) === printed) return written
    // The text that mermaid.js reads once it has removed an ignored `;` joins
    // the runs on both sides of it, each of which is printed shorter.
    if (holdsIgnoredSemicolon && onlyShortensRuns(written, printed))
      return written
    // A text that also lost the whitespace at its ends, or kept one space at an
    // end where it had a run, gets its runs back: mermaid.js draws a text
    // without the whitespace at its ends and without the runs in it. The ends
    // are another exception (keyword-text-margins.ts), which accepts or rejects
    // the restored text against the written one.
    const core = withoutBlanks(written)
    // A text with runs that also gained whitespace at an end keeps the written
    // text between the ends that it has now.
    const printedCore = withoutBlanks(printed)
    if (
      core === written &&
      withoutRuns(written) !== written &&
      withoutRuns(written) === printedCore &&
      printedCore !== printed
    )
      return (
        printed.slice(0, printed.indexOf(printedCore)) +
        written +
        printed.slice(printed.indexOf(printedCore) + printedCore.length)
      )
    return printed !== written &&
      core !== written &&
      core !== "" &&
      withoutRuns(core) === withoutBlanks(printed)
      ? core
      : printed
  }) as DbSummary
}
