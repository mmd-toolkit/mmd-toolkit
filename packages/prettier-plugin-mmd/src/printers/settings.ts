/**
 * The settings that the frontmatter and the directives of a diagram give to
 * mermaid.js, as far as they decide how the formatter prints a run of
 * whitespace (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same). They are read as mermaid.js reads them: the frontmatter as YAML
 * (`config`), a directive of `init` or `initialize` as JSON, the directives
 * merged as `assignWithDepth` merges them, and over the frontmatter, with their
 * keys and values. The parser keeps both as written (common.md,
 * `embedded-data-opaque`), so the formatter reads them for itself, where the
 * printed form depends on them.
 */
import type { Directive, Range } from "@mmd-toolkit/ast"
import { CORE_SCHEMA, load } from "js-yaml"
import {
  type CssStart,
  findWhiteSpaceDeclarations,
  hasBalancedBraces,
  isDirectlyInRuleOfText,
} from "./css-reading.ts"
import type { Source } from "./source.ts"
import { isWordCharacter, readArgument } from "./source.ts"
import { findTags, readAttributeQuotes } from "./tag-attributes.ts"

/** A mapping of the configuration: the keys and values that a setting writes. */
type Mapping = Readonly<Record<string, unknown>>

/** Whether the value is a mapping: an object that is not a list or `null`. */
function isMapping(value: unknown): value is Mapping {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** The text with each line break written as `\n`, as mermaid.js reads it first. */
function withLineFeeds(text: string): string {
  return text.split("\r\n").join("\n").split("\r").join("\n")
}

/**
 * The text with the `="…"` of each HTML tag written `='…'`, as `cleanupText` of
 * mermaid.js does before it reads the frontmatter, so that
 * `title: "<b class="x">"` is a string of YAML.
 */
function withSingleQuotedAttributes(text: string): string {
  const characters = text.split("")
  for (const tag of findTags(text, 0)) {
    readAttributeQuotes(text, tag, (opening, closing) => {
      characters[opening] = "'"
      characters[closing] = "'"
    })
  }
  return characters.join("")
}

/**
 * The body of the frontmatter as mermaid.js reads it: with each line break
 * written `\n`, without the indent of the opening line, which a line that holds
 * it loses, and with the attributes of its tags in single quotes
 * (`extractFrontMatter`).
 */
function readFrontmatterBody(
  source: Source,
  value: string,
  from: number,
): string {
  const indent = source.text.slice(0, from)
  const lines = withLineFeeds(value).split("\n")
  const dedented =
    indent === ""
      ? lines
      : lines.map((line) =>
          line.startsWith(indent) ? line.slice(indent.length) : line,
        )
  return withSingleQuotedAttributes(dedented.join("\n"))
}

/**
 * The frontmatter read as YAML, or undefined where the diagram has none. It
 * throws where the YAML cannot be loaded.
 */
function loadFrontmatter(source: Source): unknown {
  const { frontmatter } = source.root
  if (frontmatter === null) return undefined
  return load(
    readFrontmatterBody(source, frontmatter.value, frontmatter.range[0]),
    // Like Mermaid's js-yaml v4 JSON_SCHEMA, read `0x0` as a number.
    { schema: CORE_SCHEMA },
  )
}

/**
 * The `config` that the frontmatter writes, read as YAML as mermaid.js reads
 * it. A frontmatter that cannot be loaded, or whose YAML has no `config`
 * mapping, writes no setting here (see `mayMisreadSettings`).
 */
function readFrontmatterConfig(source: Source): unknown {
  try {
    const loaded = loadFrontmatter(source)
    return isMapping(loaded) ? loaded.config : undefined
  } catch {
    return undefined
  }
}

/**
 * Whether mermaid.js reads the directive as the one that configures the diagram:
 * its name ends with `init` or with `initialize`, in lower case.
 */
function isInitDirective(directive: Directive): boolean {
  return (
    directive.name.endsWith("init") || directive.name.endsWith("initialize")
  )
}

/** Whether the character ends the line that a `.` of a regular expression reads. */
function isLineTerminator(character: string): boolean {
  return (
    character === "\n" ||
    character === "\r" ||
    character === "\u2028" ||
    character === "\u2029"
  )
}

/**
 * The ranges of the text that mermaid.js removes before it looks for the
 * directives of `init` and `initialize` (`detectDirective`): each `%%}%%` and
 * the rest of its line, with the line feed that ends it, where a line feed
 * stands before the end of the text without its trailing whitespace and no
 * U+2028 or U+2029 stands between. A directive that starts there is not read.
 */
function findRemovedRanges(text: string): readonly Range[] {
  const ranges: Range[] = []
  const textEnd = text.trimEnd().length
  let index = 0
  for (;;) {
    const start = text.indexOf("%%}%%", index)
    if (start === -1) return ranges
    let end = start + "%%}%%".length
    while (end < text.length && !isLineTerminator(text.charAt(end))) end++
    const character = text.charAt(end)
    if ((character === "\n" || character === "\r") && end < textEnd) {
      end += text.startsWith("\r\n", end) ? 2 : 1
      ranges.push([start, end])
      index = end
    } else {
      index = start + 1
    }
  }
}

/**
 * The directives that mermaid.js reads, in source order: those that start
 * outside the ranges that it removes first (see `findRemovedRanges`).
 */
function findDirectivesRead(source: Source): readonly Directive[] {
  const removed = findRemovedRanges(source.text)
  return source.root.directives.filter(
    ({ range: [start] }) =>
      !removed.some(([from, to]) => start >= from && start < to),
  )
}

/**
 * The arguments of the `init` and `initialize` directives that mermaid.js
 * reads, in source order, each read as it reads it: a word is a string, and
 * anything else is JSON, whose `'` mermaid.js writes as `"` first. When one of
 * them is no JSON, mermaid.js reads none of them, and the result is empty.
 */
function readDirectiveArguments(source: Source): readonly unknown[] {
  const values: unknown[] = []
  for (const directive of findDirectivesRead(source)) {
    if (!isInitDirective(directive)) continue
    const argument = readArgument(directive)
    if (argument === "" || isWordCharacter(argument.charAt(0))) {
      values.push(argument === "" ? null : argument)
      continue
    }
    try {
      values.push(JSON.parse(argument.split("'").join('"')))
    } catch {
      return []
    }
  }
  return values
}

/**
 * Whether mermaid.js drops an entry of the configuration with the key: a key
 * that starts with `__` or holds `proto` or `constr`.
 */
function isUnsafeKey(key: string): boolean {
  return key.startsWith("__") || key.includes("proto") || key.includes("constr")
}

/** The mapping without the entries whose value is null, and without unsafe keys. */
function filtered(mapping: Mapping): Mapping {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(mapping)) {
    if (value === null || isUnsafeKey(key)) continue
    result[key] = isMapping(value) ? filtered(value) : value
  }
  return result
}

/**
 * Merges the entries of the mapping into the target, as the merge of
 * mermaid.js does: a mapping into a mapping entry by entry, and any other
 * value replaces the entry that is there.
 */
function mergeInto(target: Record<string, unknown>, source: unknown): void {
  if (!isMapping(source)) return
  for (const [key, value] of Object.entries(source)) {
    if (isUnsafeKey(key)) continue
    if (isMapping(value)) {
      const entry: Record<string, unknown> = {}
      mergeInto(entry, target[key])
      mergeInto(entry, value)
      target[key] = entry
    } else {
      target[key] = value
    }
  }
}

/** The value of the own entry of the mapping, or undefined where it has none. */
function entryOf(mapping: Mapping, key: string): unknown {
  return Object.hasOwn(mapping, key) ? mapping[key] : undefined
}

/**
 * Merges the source into the destination as `assignWithDepth` of mermaid.js
 * does, which it uses to put the init directives of a diagram together: a
 * mapping is merged into a mapping, down to the entries of the third level
 * (`depth` 0), whose mappings are copied over the entries that are there; a value
 * replaces a value only, and never a mapping, and a mapping never replaces a
 * value; a list is merged into a list element by element, and into a mapping,
 * each element on its own, without a list that holds it.
 */
function assignWithDepth(
  destination: unknown,
  source: unknown,
  depth: number,
): unknown {
  if (Array.isArray(source)) {
    if (!Array.isArray(destination)) {
      for (const item of source) assignWithDepth(destination, item, depth)
      return destination
    }
    for (const item of source) {
      if (!destination.includes(item)) destination.push(item)
    }
    return destination
  }
  if (destination === undefined || destination === null || depth <= 0) {
    return isMapping(destination) && isMapping(source)
      ? Object.assign(destination, source)
      : source
  }
  if (!isMapping(destination) || !isMapping(source)) return destination
  const target = destination as Record<string, unknown>
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === "object") {
      if (value === null) continue
      const present = entryOf(target, key)
      if (present === undefined) {
        target[key] = Array.isArray(value) ? [] : {}
      }
      if (typeof target[key] === "object") {
        target[key] = assignWithDepth(target[key], value, depth - 1)
      }
    } else if (typeof entryOf(target, key) !== "object") {
      target[key] = value
    }
  }
  return destination
}

/**
 * What the init directives of the diagram give together, as `detectInit` of
 * mermaid.js reads them: with one directive, its argument as it is; with two or
 * more, each argument filtered (which drops `config`, a key that no setting
 * has, with the entries whose value is null and the unsafe keys) and put
 * together with `assignWithDepth`. A `config` that is left moves under the key
 * of the type of the diagram, `agentflow` for an agentflow diagram.
 */
function readDirectiveSettings(source: Source): unknown {
  const directives = readDirectiveArguments(source)
  if (directives.length === 0) return undefined
  let results: unknown = directives[0]
  if (directives.length > 1) {
    const arguments_ = directives.map((directive) =>
      (Array.isArray(directive) ? directive : [directive]).map((item) =>
        isMapping(item) ? filtered(withoutKey(item, "config")) : item,
      ),
    )
    results = assignWithDepth({}, arguments_.flat(), 2)
  }
  if (isMapping(results) && results.config !== undefined) {
    const { config, ...others } = results
    // mermaid.js puts the settings under `config` under the name of the
    // diagram type that it detects without settings, and those of a flowchart
    // under `flowchart`. For the header `stateDiagram` some of the versions that
    // count detect `state`, which the tree does not tell from
    // `stateDiagram-v2`: see `settingsKeepHeaderName`.
    const { diagramType } = source.root
    const key = diagramType === "flowchart-v2" ? "flowchart" : diagramType
    return { ...others, [key]: config }
  }
  return results
}

/** The mapping without the entry with the key. */
function withoutKey(mapping: Mapping, key: string): Mapping {
  const { [key]: _removed, ...others } = mapping
  return others
}

/**
 * The configuration that the diagram writes: the frontmatter, then what the init
 * directives give together over it, a mapping merged key by key and any other
 * value replacing the one that is there.
 */
function readConfiguration(source: Source): Mapping {
  const configuration: Record<string, unknown> = {}
  mergeInto(configuration, readFrontmatterConfig(source))
  mergeInto(configuration, readDirectiveSettings(source))
  return filtered(configuration)
}

const configurationsBySource = new WeakMap<Source, Mapping>()

/** The configuration of the diagram, read once for each source. */
function findConfiguration(source: Source): Mapping {
  let configuration = configurationsBySource.get(source)
  if (configuration === undefined) {
    configuration = readConfiguration(source)
    configurationsBySource.set(source, configuration)
  }
  return configuration
}

/**
 * Whether a style sheet of the configuration reaches the figure: mermaid.js
 * replaces one whose braces are unbalanced (`hasBalancedBraces`), and removes
 * one that holds `<`, `>`, or `url(data:`.
 */
function isKeptByMermaid(css: string): boolean {
  return (
    hasBalancedBraces(css) &&
    !css.includes("<") &&
    !css.includes(">") &&
    !css.includes("url(data:")
  )
}

/** A text of CSS that the configuration gives to the diagram. */
export interface StyleSheet {
  readonly css: string
  /** Where CSS stands when it reads the text. */
  readonly startsIn: CssStart
}

/**
 * The style sheets that the configuration gives to the diagram: the values of
 * `themeCSS` and of `fontFamily` at the top level, which mermaid.js writes into
 * the style sheet of the figure, the second one as the value of the property
 * `font-family`. A Wardley map has no `fontFamily` there.
 */
export function readStyleSheets(source: Source): readonly StyleSheet[] {
  const { themeCSS, fontFamily } = findConfiguration(source)
  const sheets: StyleSheet[] = []
  if (typeof themeCSS === "string" && isKeptByMermaid(themeCSS)) {
    sheets.push({ css: themeCSS, startsIn: "sheet" })
  }
  if (
    source.root.diagramType !== "wardley" &&
    typeof fontFamily === "string" &&
    isKeptByMermaid(fontFamily)
  ) {
    sheets.push({ css: fontFamily, startsIn: "value" })
  }
  return sheets
}

/**
 * Where the style sheets of the settings declare `white-space`:
 *
 * - `everywhere`: in a rule that is not the rule of the figure itself, whose
 *   selector the formatter does not read, so that it reaches every text;
 * - `figure`: directly in the rule of the figure, as the `fontFamily`
 *   `arial; white-space: pre` writes it, which only the texts that inherit it
 *   take (see `inheritingDiagrams`);
 * - `none`: nowhere.
 */
export type DeclaredWhiteSpace = "none" | "figure" | "everywhere"

const declarationsBySource = new WeakMap<Source, DeclaredWhiteSpace>()

/**
 * Where a style sheet of the settings declares `white-space` or
 * `white-space-collapse`, with a value that can keep the runs of a text (see
 * `findWhiteSpaceDeclarations`). The styles of a statement reach some texts only
 * (see `findStyledTexts`), and no accessibility statement reaches a text that
 * is drawn (see `accessibilityTextSlots`) (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same).
 */
export function settingsDeclareWhiteSpace(source: Source): DeclaredWhiteSpace {
  let declared = declarationsBySource.get(source)
  if (declared === undefined) {
    const places = readStyleSheets(source).flatMap(({ css, startsIn }) =>
      findWhiteSpaceDeclarations(css, { startsIn, readsStylisComments: true }),
    )
    if (places.some((place) => !isDirectlyInRuleOfText(place))) {
      declared = "everywhere"
    } else if (places.length > 0) {
      declared = "figure"
    } else {
      declared = "none"
    }
    declarationsBySource.set(source, declared)
  }
  return declared
}

/**
 * Whether a value of `htmlLabels` is false as the diagrams of mermaid.js read
 * it: `false`, or a value whose string, in lower case and without the
 * whitespace at its ends, is `false`, `null`, or `0`.
 */
function isFalseHtmlLabels(value: unknown): boolean {
  return (
    value === false ||
    ["false", "null", "0"].includes(String(value).trim().toLowerCase())
  )
}

const htmlLabelsBySource = new WeakMap<Source, boolean>()

/**
 * Whether the settings set `flowchart.htmlLabels` to false, the one key that
 * the diagrams that print differently for it read (docs/compatibility.md, Runs
 * of whitespace in a text that are drawn the same).
 */
export function settingsDisableHtmlLabels(source: Source): boolean {
  let disabled = htmlLabelsBySource.get(source)
  if (disabled === undefined) {
    const { flowchart } = findConfiguration(source)
    disabled = isMapping(flowchart) && isFalseHtmlLabels(flowchart.htmlLabels)
    htmlLabelsBySource.set(source, disabled)
  }
  return disabled
}

/**
 * Whether an init directive leaves a `config` for mermaid.js to move under the
 * name of the diagram type: only a directive that stands alone does (see
 * `readDirectiveSettings`).
 */
function leavesDirectiveConfig(source: Source): boolean {
  const [first, ...others] = readDirectiveArguments(source)
  return others.length === 0 && isMapping(first) && first.config !== undefined
}

/**
 * Whether the settings under `key` are written as a list, whose entries
 * mermaid.js merges into its own.
 */
function writesList(config: unknown, key: string): boolean {
  return isMapping(config) && Array.isArray(config[key])
}

/**
 * Whether mermaid.js can read settings that are not read here: the frontmatter
 * cannot be loaded here, where some versions of mermaid.js load a key such as
 * `[flowchart]`, or the text holds `%%}%%`, which mermaid.js removes with the
 * rest of its line, where text follows that line, before it reads the arguments
 * of the directives. Whether text follows is not looked at: the printer can
 * drop it, such as a `;`, and a second formatting would then answer otherwise.
 */
function mayMisreadSettings(source: Source): boolean {
  if (source.text.includes("%%}%%")) return true
  try {
    loadFrontmatter(source)
    return false
  } catch {
    return true
  }
}

/**
 * Whether the two names of the header of a flowchart or a state diagram can be
 * drawn differently with the settings, so that the header keeps the name it has
 * (docs/compatibility.md, The names of a header): where the diagrams under `key`
 * have a `defaultRenderer` other than `dagre-wrapper`, the default of 10.9.8
 * and of the versions 11 that count, where their settings are a list, where a
 * state diagram has a lone init directive with `config`, which some versions
 * read for the one name under `state` and for the other elsewhere, or where
 * settings may be missed (see `mayMisreadSettings`).
 */
export function settingsKeepHeaderName(
  source: Source,
  key: "flowchart" | "state",
): boolean {
  if (mayMisreadSettings(source)) return true
  if (key === "state" && leavesDirectiveConfig(source)) return true
  const written = [readFrontmatterConfig(source), readDirectiveSettings(source)]
  if (written.some((config) => writesList(config, key))) return true
  const settings = findConfiguration(source)[key]
  if (!isMapping(settings)) return false
  const { defaultRenderer } = settings
  return defaultRenderer !== undefined && defaultRenderer !== "dagre-wrapper"
}

/** The layouts that place a link without reading its length. */
const lengthlessLayouts: ReadonlySet<unknown> = new Set([
  "swimlane",
  "elk",
  "elk.stress",
  "elk.force",
  "elk.mrtree",
  "elk.box",
  "elk.rectpacking",
])

/**
 * The `layout` under `key` of the settings where it has one, and the `layout`
 * at the top level otherwise.
 */
function findLayout(
  source: Source,
  key: "agentflow" | "usecase" | "flowchart" | "swimlane",
): unknown {
  const configuration = findConfiguration(source)
  const settings = configuration[key]
  return isMapping(settings)
    ? (settings.layout ?? configuration.layout)
    : configuration.layout
}

/**
 * Whether the settings select a layout that reads the length of a link: the
 * `layout` under `key` where it has one, and the `layout` at the top level
 * otherwise, is dagre, `elk.sporeOverlap`, or a name that mermaid.js does not
 * register and draws with dagre, or where settings may be missed (see
 * `mayMisreadSettings`) (docs/compatibility.md, The length of an arrow).
 */
export function settingsSelectArrowLengths(
  source: Source,
  key: "agentflow" | "usecase" | "flowchart" | "swimlane",
): boolean {
  if (mayMisreadSettings(source)) return true
  const layout = findLayout(source, key)
  return layout !== undefined && !lengthlessLayouts.has(layout)
}

/**
 * Whether the settings select dagre for the diagrams under `key`: the `layout`
 * under `key` where it has one, and the `layout` at the top level otherwise, is
 * `dagre` or a name that mermaid.js does not register and draws with dagre, or
 * whether settings may be missed (see `mayMisreadSettings`)
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function settingsSelectDagre(
  source: Source,
  key: "agentflow" | "flowchart" | "swimlane",
): boolean {
  return (
    mayMisreadSettings(source) ||
    (settingsSelectArrowLengths(source, key) &&
      findLayout(source, key) !== "elk.sporeOverlap")
  )
}

/**
 * The key of the settings under which mermaid.js reads the settings of a
 * diagram type that has a look of its own.
 */
const lookKeys: Readonly<Partial<Record<string, string>>> = {
  AgentflowDiagram: "agentflow",
  BlockDiagram: "block",
  ClassDiagram: "class",
  ErDiagram: "er",
  FlowchartDiagram: "flowchart",
  RequirementDiagram: "requirement",
  StateDiagram: "state",
  UsecaseDiagram: "usecase",
  VennDiagram: "venn",
}

/**
 * The key of the section of the settings that mermaid.js reads for the diagram.
 * A swimlane diagram, whose tree is that of a flowchart, has its own.
 */
function findSectionKey(source: Source): string | undefined {
  const { diagramType, body } = source.root
  return diagramType === "swimlane" ? diagramType : lookKeys[body.type]
}

/**
 * Whether the settings set the look to `handDrawn`, at the top level or under
 * the key of the diagram type, which 12.0.0 and later read first, or whether
 * settings may be missed (see `mayMisreadSettings`)
 * (docs/compatibility.md, Colors that are drawn the same).
 */
export function settingsDrawByHand(source: Source): boolean {
  if (mayMisreadSettings(source)) return true
  const configuration = findConfiguration(source)
  const section = configuration[findSectionKey(source) ?? ""]
  return (
    configuration.look === "handDrawn" ||
    (isMapping(section) && section.look === "handDrawn")
  )
}

const swimlaneBySource = new WeakMap<Source, boolean>()

/**
 * Whether the settings give an agentflow diagram the layout `swimlane`, which
 * draws its flows as lanes: the `layout` under the key `agentflow` where it has
 * one, and the `layout` at the top level otherwise, in lower case only
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the same).
 */
export function agentflowDrawsSwimlanes(source: Source): boolean {
  let draws = swimlaneBySource.get(source)
  if (draws === undefined) {
    const { agentflow, layout } = findConfiguration(source)
    draws =
      (isMapping(agentflow) ? (agentflow.layout ?? layout) : layout) ===
      "swimlane"
    swimlaneBySource.set(source, draws)
  }
  return draws
}

/**
 * Whether a directive makes mermaid.js wrap the texts of a sequence diagram: one
 * whose name is `wrap`, whatever follows it (`%%{wrap}%%`, `%%{wrap: false}%%`).
 * A name that holds `wrap` (`wrapper`) and a name in other case (`Wrap`) do not.
 * Of two directives named `wrap`, 10.9.8 wraps for neither (docs/compatibility.md,
 * Runs of whitespace in a text that are drawn the same).
 */
function declaresWrapDirective(source: Source): boolean {
  return findDirectivesRead(source).some(({ name }) => name === "wrap")
}

const wrapBySource = new WeakMap<Source, boolean>()

/**
 * Whether the settings can make mermaid.js wrap the text of a message, a note,
 * a box, and a description after `as` of a sequence diagram, where the text has
 * no `wrap:` or `nowrap:` of its own: a `wrap` at the top level or a
 * `sequence.wrap` that JavaScript reads as true (`"false"` is true, `0` is not),
 * or a directive that makes mermaid.js wrap (see `declaresWrapDirective`). One
 * of the two keys can be true where the other is false, and a version that
 * counts wraps then, so each of them is enough (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same).
 */
export function settingsEnableWrap(source: Source): boolean {
  let enabled = wrapBySource.get(source)
  if (enabled === undefined) {
    const { wrap, sequence } = findConfiguration(source)
    enabled =
      Boolean(wrap) ||
      (isMapping(sequence) && Boolean(sequence.wrap)) ||
      declaresWrapDirective(source)
    wrapBySource.set(source, enabled)
  }
  return enabled
}
