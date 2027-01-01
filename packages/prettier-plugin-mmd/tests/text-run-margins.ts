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
  [
    "classDiagram",
    new Set(["accDescr", "classes.annotations", "namespaces.label"]),
  ],
  [
    "cynefin",
    new Set(["accDescr", "domains.items.label", "title", "transitions.label"]),
  ],
  ["er", new Set(["accDescr", "entities.attributes.type"])],
  ["flowchart-v2", new Set(["accDescr"])],
  ["gantt", new Set(["accDescr", "title"])],
  ["ishikawa", new Set(["root.children.text", "root.text", "title"])],
  ["journey", new Set(["accDescr", "tasks.task", "title"])],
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
  ["stateDiagram", new Set(["accDescr", "states.classes"])],
  ["swimlane", new Set(["accDescr"])],
  ["timeline", new Set(["accDescr", "accTitle", "title"])],
  [
    "treemap",
    new Set(["accDescr", "nodes.children.name", "nodes.name", "title"]),
  ],
  ["treeView", new Set(["accDescr", "title"])],
  ["usecase", new Set(["accDescr"])],
  ["venn", new Set(["subsets.label", "texts.label", "title"])],
  [
    "wardley",
    new Set([
      "accDescr",
      "accelerators.name",
      "axes.stages",
      "deaccelerators.name",
      "links.label",
      "title",
    ]),
  ],
  ["xychart", new Set(["accDescr", "title"])],
])

/**
 * The places of the Db of a timeline that hold the text of a period or of an
 * event, whose runs are printed as one space and whose blanks at the start of
 * an event are left out (docs/compatibility.md, Timeline lines that the
 * whitespace decides).
 */
const timelineLabelPaths: ReadonlySet<string> = new Set([
  "tasks.task",
  "tasks.events",
])

/** The names of a Wardley map that lose the whitespace at their ends. */
const endsDrawnWithout: ReadonlySet<string> = new Set([
  "accelerators.name",
  "deaccelerators.name",
])

/**
 * The places of the Db of a Gantt chart that hold the `after` of a start and
 * the `until` of an end of a task, whose runs are printed as one space
 * (docs/compatibility.md, Gantt lines that the whitespace decides).
 */
const ganttDependencyKeywords: ReadonlyMap<string, string> = new Map([
  ["tasks.raw.startTime.startData", "after"],
  ["tasks.raw.endTime.data", "until"],
])

/**
 * Whether a dependency of a task differs from the written one only by shorter
 * runs: the run after its keyword as spaces, and each run between its ids with
 * the tabs that it had. A run that holds a tab parts no ids, and a keyword that
 * no id follows makes no dependency, so nothing may change there.
 */
function onlyShortensDependencyRuns(
  keyword: string,
  written: string,
  printed: string,
): boolean {
  const before = written.match(/[\t ]+/gu) ?? []
  const after = printed.match(/[\t ]+/gu) ?? []
  return (
    new RegExp(`^${keyword}[\\t ]+[\\w-]`, "u").test(written) &&
    withoutRuns(written) === withoutRuns(printed) &&
    after.every(
      (run, index) =>
        run.length <= (before[index]?.length ?? 0) &&
        countTabs(run) === (index === 0 ? 0 : countTabs(before[index] ?? "")),
    )
  )
}

/** The number of tabs in a run of spaces and tabs. */
function countTabs(run: string): number {
  return run.split("\t").length - 1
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

/** A state of the Db of a state diagram, with the texts of its descriptions. */
type DescribedState = {
  readonly label?: string
  readonly description?: readonly string[]
}

/** The states of a Db of a state diagram. */
interface DescribedStates {
  readonly states?: readonly DescribedState[]
}

/**
 * The descriptions of the states of the fixtures whose runs are printed as one
 * space, as written. Which those are is written out here, not found by the
 * function that is checked: a run that has to stay and is printed as one space
 * stays a difference.
 */
const collapsedStateDescriptions: ReadonlySet<string> = new Set([
  "one  space",
  "first  text",
  "second  text",
  // The Db keeps the space after the `:` of a second description.
  " inner  run",
  "joined  words",
  "other  words",
  "a < b = c <b>x  y</b>",
])

/** `written` where `printed` is it with the runs of a listed text collapsed. */
function withWrittenRuns(
  written: string | undefined,
  printed: string | undefined,
): string | undefined {
  return written !== undefined &&
    printed !== undefined &&
    collapsedStateDescriptions.has(written) &&
    withoutRuns(written) === printed
    ? written
    : printed
}

/**
 * `after` with the written runs of the listed descriptions of each state: the
 * first description of a state is its label, and the others are its
 * `description`.
 */
function withStateDescriptionRuns(
  before: DbSummary,
  after: DbSummary,
): DbSummary {
  const writtenStates = (before as DescribedStates).states
  const printedStates = (after as DescribedStates).states
  if (writtenStates === undefined || printedStates === undefined) return after
  const states = printedStates.map((printed, index) => {
    const written = writtenStates[index]
    if (written === undefined) return printed
    const restored = {
      ...printed,
      label: withWrittenRuns(written.label, printed.label),
    }
    return printed.description === undefined
      ? restored
      : {
          ...restored,
          description: printed.description.map(
            (text, position) =>
              withWrittenRuns(written.description?.[position], text) ?? text,
          ),
        }
  })
  return { ...after, states }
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
 * Whether mermaid.js draws the text at `path` of the Db as HTML: the label of a
 * block, the icon text of an architecture service, and the text of a message, a
 * note, or a description of a sequence diagram that holds a formula.
 */
function isDrawnAsHtml(
  diagramType: string,
  path: string,
  text: string,
): boolean {
  return (
    (diagramType === "block" && path === "root.children.label") ||
    (diagramType === "architecture" && path === "nodes.iconText") ||
    (diagramType === "sequence" &&
      (path === "messages.message" || path === "actors.description") &&
      text.includes("$$"))
  )
}

/**
 * How the texts of the fixtures that are drawn as HTML and hold a `<` and a
 * quote are printed, by the text as the Db holds it as written. The runs in an
 * attribute value of a tag stay, and which runs those can be is written out
 * here, not found by the function that is checked.
 */
const printedHtmlTexts: ReadonlyMap<string, string> = new Map([
  ["<a href='/a   b'>c   d</a>", "<a href='/a   b'>c d</a>"],
  [
    "a   b <a href='/c   d'>long   text</a>",
    "a b <a href='/c   d'>long text</a>",
  ],
  [
    "<a href='/a   b'   title='c   d'>e   f</a>   g",
    "<a href='/a   b'   title='c   d'>e f</a> g",
  ],
  ["x='a   b' <a rel=y   z>c   d</a>", "x='a b' <a rel=y z>c d</a>"],
  ["<\u212a ='a   b'>c   d", "<\u212a ='a b'>c d"],
  ["style:#x <a href='a   b'>t</a>   u", "style:#x <a href='a   b'>t</a> u"],
  ["<b>x</b>   y <a href='z   w", "<b>x</b> y <a href='z   w"],
  ["<a href='/a   b'>c   d</a>   $$x$$", "<a href='/a   b'>c d</a> $$x$$"],
  [
    "$$x$$   <a href= \"p='q'   z\">t   u</a>",
    "$$x$$ <a href= \"p='q'   z\">t u</a>",
  ],
  [
    "$$x$$   <a x='='' href='p\"   q  y='z'>t   u</a>",
    "$$x$$ <a x='='' href='p\"   q  y='z'>t u</a>",
  ],
])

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

/** The places of the Db that hold a title or an accessibility line. */
const textLineKeys: ReadonlySet<string> = new Set([
  "accDescr",
  "accTitle",
  "title",
])

/**
 * Whether a title or an accessibility line of `source` holds a directive, beside
 * which the formatter prints one space on each side (docs/compatibility.md,
 * Blanks beside directives in titles and accessibility lines).
 */
export function holdsTextLineDirective(source: string): boolean {
  return source.split("\n").some((line, index, lines) => {
    const written = line.trim().toLowerCase()
    // After a keyword or a `:` that ends its line, the text stands on the next.
    const textLine = ["title", "acctitle:", "accdescr:"].includes(written)
      ? (lines[index + 1] ?? "")
      : line
    return (
      textLine.includes("%%{") &&
      (written.startsWith("title") || written.startsWith("acc"))
    )
  })
}

/**
 * The Db of a formatted C4 diagram with the written names of the values of
 * named attributes whose keys differ by their whitespace alone: the formatter
 * prints a run of whitespace in a key as one space, or as a line break with the
 * indentation of the call (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
function restoreC4KeyNames(before: DbSummary, after: DbSummary): DbSummary {
  const restored: Record<string, unknown> = { ...after }
  for (const kind of ["shapes", "boundaries", "rels"]) {
    const written = before[kind] as Record<string, unknown>[] | undefined
    const printed = after[kind] as Record<string, unknown>[] | undefined
    if (written === undefined || printed === undefined) continue
    restored[kind] = printed.map((entry, index) => {
      const names = Object.keys(written[index] ?? {}).filter(
        (name) => !Object.hasOwn(entry, name),
      )
      return Object.fromEntries(
        Object.entries(entry).map(([name, value]) => [
          names.find((other) => oneSpaced(other) === oneSpaced(name)) ?? name,
          value,
        ]),
      )
    })
  }
  return restored as DbSummary
}

/** The name with each run of spaces, tabs, and line breaks as one space. */
function oneSpaced(name: string): string {
  return name
    .replaceAll("\t", " ")
    .replaceAll("\n", " ")
    .replaceAll("\r", " ")
    .split(" ")
    .filter((word) => word !== "")
    .join(" ")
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
  hasTextLineDirective = false,
): DbSummary | null {
  const paths = textRunPaths.get(diagramType)
  if (before === null || after === null || paths === undefined) return after
  let named = after
  if (diagramType === "c4") named = restoreC4KeyNames(before, after)
  else if (diagramType === "stateDiagram")
    named = withStateDescriptionRuns(before, after)
  return restoreStrings(before, named, (written, printed, path) => {
    if (
      diagramType === "timeline" &&
      timelineLabelPaths.has(withoutRepeats(path)) &&
      // The blanks at the end of a period can put its colon in a column.
      withoutRuns(withoutBlanks(printed)) === withoutBlanks(printed) &&
      withoutBlanks(printed) !== "" &&
      withoutBlanks(withoutRuns(written)) === withoutBlanks(printed)
    )
      return written
    const keyword =
      diagramType === "gantt"
        ? ganttDependencyKeywords.get(withoutRepeats(path))
        : undefined
    if (
      keyword !== undefined &&
      onlyShortensDependencyRuns(keyword, written, printed)
    )
      return written
    if (!paths.has(withoutRepeats(path))) return printed
    // Such a text is checked as a whole, since the other exceptions would take
    // a shorter run in an attribute value too.
    if (
      isDrawnAsHtml(diagramType, withoutRepeats(path), written) &&
      written.includes("<") &&
      (written.includes("'") || written.includes('"'))
    )
      return printedHtmlTexts.get(written) === printed ? written : printed
    // The name of an accelerator and of a deaccelerator of a Wardley map is
    // drawn without the whitespace at its ends, which the formatter leaves out.
    // One space stays at the end after a `\` or a `=`, and in a name of
    // whitespace only. The Db holds no `\`, so it does not tell where.
    if (
      diagramType === "wardley" &&
      endsDrawnWithout.has(withoutRepeats(path))
    ) {
      const drawn = withoutRuns(withoutBlanks(written))
      const endsInBlank = [" ", "\t"].includes(written.slice(-1))
      return (drawn !== "" && printed === drawn) ||
        (endsInBlank && printed === `${drawn} `)
        ? written
        : printed
    }
    // All the runs, or those at the ends alone, as in a block label of a
    // diagram that names `htmlLabels`.
    if (withoutRuns(written) === printed) return written
    // The runs on both sides of a directive that mermaid.js removes are one run
    // in the Db, so the printed text keeps one space on each side of it.
    if (
      (diagramType === "ishikawa" ||
        (hasTextLineDirective && textLineKeys.has(withoutRepeats(path)))) &&
      // A tab that stands alone beside a directive is printed as a space of
      // the same length.
      printed.length <= written.length &&
      withoutRuns(withoutBlanks(written)) ===
        withoutRuns(withoutBlanks(printed))
    )
      // Where the whitespace at the ends went too, it is left to the exception
      // for the ends (keyword-text-margins.ts).
      return withoutBlanks(printed) === printed
        ? withoutBlanks(written)
        : written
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
