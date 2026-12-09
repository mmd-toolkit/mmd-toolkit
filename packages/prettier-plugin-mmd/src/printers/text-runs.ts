import type {
  AgentflowFlowStatement,
  AgentflowName,
  C4BoundaryStatement,
  C4ElementStatement,
  C4RelationshipStatement,
  ErIdentifier,
  FlowchartLabel,
  FlowchartSubgraphStatement,
  Node,
  Range,
  StringLiteral,
} from "@mmd-toolkit/ast"
import type { Doc } from "prettier"
import { traverseNodes, visitorKeys } from "@mmd-toolkit/parser"
import type { Atom } from "./atoms.ts"
import { canReadClassAttribute } from "./class-attribute.ts"
import type { TextEdit } from "./layout.ts"
import type { Source } from "./source.ts"
import {
  findCoveringRange,
  findTriviaBetween,
  holdsRemoved,
  isSpaceOrTab,
  textRead,
} from "./source.ts"
import { writtenWithRespellings } from "./spelling.ts"
import {
  accessibilityTextSlots,
  blankTextSlots,
  c4ArgumentFields,
  c4NamedTextFields,
  c4TextFields,
  classAttributeSlots,
  endTextSlots,
  keptTextSlots,
  textSlots,
} from "./text-slots.ts"

/** The number of hexadecimal digits after the letter of an escape of a string. */
const hexDigitsOfStringEscapes: Readonly<Record<string, number | undefined>> = {
  x: 2,
  u: 4,
  U: 8,
}

/**
 * The character that the letter after a `\` writes in a JSON or YAML string:
 * the escapes of the two formats together.
 */
const charactersOfStringEscapes: Readonly<Record<string, string | undefined>> =
  {
    "0": "\0",
    a: "\u0007",
    b: "\b",
    t: "\t",
    "\t": "\t",
    n: "\n",
    v: "\v",
    f: "\f",
    r: "\r",
    e: "\u001b",
    " ": " ",
    '"': '"',
    "'": "'",
    "/": "/",
    "\\": "\\",
    N: "\u0085",
    _: "\u00a0",
    L: "\u2028",
    P: "\u2029",
  }

/**
 * The text with each escape of a JSON or YAML string replaced by the character
 * it writes: `\n`, `\t`, `\"`, `\\`, and the others of the two formats, and
 * `\x`, `\u`, and `\U` with their hexadecimal digits. A `\` before a line break
 * is dropped with the break and the whitespace after it, as in a YAML string. A
 * `\` that writes nothing in either format stays as written, for the reading of
 * CSS to take (see `settingsDeclareWhiteSpace`).
 */
function decodeStringEscapes(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    const next = text.charAt(index + 1)
    if (text[index] !== "\\" || next === "") {
      decoded += text[index]
      index++
      continue
    }
    const digits = hexDigitsOfStringEscapes[next]
    if (digits !== undefined) {
      const code = text.slice(index + 2, index + 2 + digits)
      if (code.length === digits && [...code].every(isHexDigit)) {
        decoded += String.fromCodePoint(
          Math.min(Number.parseInt(code, 16), 0x10ffff),
        )
        index += 2 + digits
        continue
      }
    }
    if (next === "\n" || next === "\r") {
      index += next === "\r" && text.charAt(index + 2) === "\n" ? 3 : 2
      while (isSpaceOrTab(text.charAt(index))) index++
      continue
    }
    decoded += charactersOfStringEscapes[next] ?? `\\${next}`
    index += 2
  }
  return decoded
}

/** The text of the frontmatter and of each directive, as written. */
function writtenSettings(source: Source): readonly string[] {
  const { frontmatter, directives } = source.root
  return [
    ...(frontmatter === null ? [] : [frontmatter.value]),
    ...directives.map((directive) => directive.value),
  ]
}

const settingsBySource = new WeakMap<Source, string>()

/**
 * The text of the frontmatter and of the directives of the diagram with the
 * escapes of its strings replaced by the characters they write, as mermaid.js
 * reads a key or a value in a double-quoted string (`"html\u004cabels"` is
 * `htmlLabels`). The parser does not read YAML and JSON (common.md,
 * `embedded-data-opaque`), so a setting that the text of the diagram does not
 * spell can be read only here, and the formatter does not read which kind of
 * scalar a string of the frontmatter is: it replaces the escapes wherever they
 * stand, also in a plain, a single-quoted, or a block scalar, where YAML has
 * none (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function readSettings(source: Source): string {
  let settings = settingsBySource.get(source)
  if (settings === undefined) {
    settings = writtenSettings(source).map(decodeStringEscapes).join("\n")
    settingsBySource.set(source, settings)
  }
  return settings
}

const htmlLabelsBySource = new WeakMap<Source, boolean>()

/**
 * Whether mermaid.js can read `htmlLabels`, a key that it reads in this case
 * only, from the diagram.
 */
export function canNameHtmlLabels(source: Source): boolean {
  let can = htmlLabelsBySource.get(source)
  if (can === undefined) {
    can =
      source.text.includes("htmlLabels") ||
      readSettings(source).includes("htmlLabels")
    htmlLabelsBySource.set(source, can)
  }
  return can
}

const settingsDeclarationBySource = new WeakMap<Source, boolean>()

/**
 * Whether the frontmatter or a directive declares `white-space`: a string of a
 * setting holds the property as a declaration of a style sheet (see
 * `declaresWhiteSpaceProperty`), however it is spelled. The theme CSS that a
 * setting holds is a style sheet, which reads the escapes of a JSON or YAML
 * string first (`readSettings`) and then its own (`decodeCssEscapes`). A
 * directive is JSON, whose strings have escapes; the frontmatter is YAML, where
 * only a double-quoted scalar has them and a plain, a single-quoted, or a block
 * scalar keeps each `\` for CSS, so its text as written is read with the
 * escapes of CSS only as well. The formatter does not read which key holds a
 * string, nor which kind of scalar it is, nor whether mermaid.js reads the
 * directive that holds it: a value of any setting can reach the style sheet
 * (`themeCSS`, a value of `themeVariables`), so a string that declares the
 * property counts wherever it stands, and the word without a `:` after it, such
 * as the value of a `title` or the name of a key, does not
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). The declaration reaches every text that the diagram draws; the styles
 * of a statement reach some texts only (see `findStyledTexts`), and no
 * accessibility statement reaches a text that is drawn (see
 * `accessibilityTextSlots`).
 */
export function settingsDeclareWhiteSpace(source: Source): boolean {
  let declares = settingsDeclarationBySource.get(source)
  if (declares === undefined) {
    declares = settingsAsStyleSheets(source).some((text) =>
      declaresWhiteSpaceProperty(decodeCssEscapes(text)),
    )
    settingsDeclarationBySource.set(source, declares)
  }
  return declares
}

/**
 * The texts that a style sheet of the settings can be read from: the settings
 * with the escapes of JSON and YAML strings replaced (`readSettings`), and the
 * frontmatter as written, whose plain, single-quoted, and block scalars keep
 * each `\` for the escapes of CSS (see `settingsDeclareWhiteSpace`).
 */
export function settingsAsStyleSheets(source: Source): readonly string[] {
  const { frontmatter } = source.root
  return [
    readSettings(source),
    ...(frontmatter === null ? [] : [frontmatter.value]),
  ]
}

/** The properties of CSS that keep the runs of a text. */
const propertiesOfWhiteSpace: ReadonlySet<string> = new Set([
  "white-space",
  "white-space-collapse",
])

/**
 * What a kind of statement that gives styles to CSS reads of its styles, as
 * mermaid.js reads them (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
interface StyleReading {
  /**
   * `"any"` where the property named with an escape or an entity reaches the
   * text as the plain word does, `"plain"` where only the word written plainly
   * does.
   */
  readonly spelling: "any" | "plain"
  /** Whether the name is read in any case, or only as `white-space`. */
  readonly anyCase: boolean
  /** Whether `white-space-collapse` counts as `white-space` does. */
  readonly collapse: boolean
}

/**
 * The statements of the tree that give styles to CSS and whose styles reach a
 * text that formatting collapses, with what each reads. The others reach none
 * (`tests/style-statements.test.ts`).
 */
const styleReadings = {
  BlockClassDefStatement: { spelling: "any", anyCase: true, collapse: true },
  BlockStyleStatement: { spelling: "plain", anyCase: false, collapse: false },
  AgentflowClassDefStatement: {
    spelling: "plain",
    anyCase: true,
    collapse: true,
  },
  AgentflowStyleStatement: {
    spelling: "plain",
    anyCase: false,
    collapse: false,
  },
  ErClassDefStatement: { spelling: "plain", anyCase: false, collapse: false },
  ErStyleStatement: { spelling: "plain", anyCase: false, collapse: false },
  TreemapClassDefStatement: {
    spelling: "plain",
    anyCase: false,
    collapse: false,
  },
} as const satisfies Readonly<Record<string, StyleReading>>

/** A node that has texts which a style can reach, and what reaches them. */
interface StyledTarget {
  /** The id that `class` and `style` statements name it by; null where none can. */
  readonly id: string | null
  /** The classes that it names itself, as the `:::` of a treemap does. */
  readonly classes: readonly string[]
  /** Whether the class `default` reaches it. */
  readonly takesDefault: boolean
  /** The ranges of its texts that formatting collapses. */
  readonly texts: readonly Range[]
}

/** The statements that decide which targets the styles reach. */
interface StyleFacts {
  /** The names of the classes whose `classDef` names the property. */
  readonly classes: Set<string>
  /** The classes that statements give to an id (`class A k`, `A:::k`). */
  readonly classesById: Map<string, Set<string>>
  /** The ids that a `style` naming the property is written for. */
  readonly styledIds: Set<string>
  readonly targets: StyledTarget[]
}

const styledTextsBySource = new WeakMap<Source, readonly Range[]>()

/**
 * The ranges of the texts that formatting collapses and that a statement
 * reaches with a style that names `white-space` or `white-space-collapse`, in
 * source order (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same):
 *
 * - the label of a shape of a block diagram, by a `classDef` of its class or of
 *   `default`, and by a `style` of its id;
 * - the title of a flow of an agentflow diagram, by a `classDef` of its class
 *   and by a `style` of its id;
 * - the type of an attribute of an entity of an ER diagram, by a `classDef` of
 *   its class or of `default`, and by a `style` of its id;
 * - the name of a section and of a leaf of a treemap, by a `classDef` of its
 *   class.
 *
 * No other statement of the diagram types that have them reaches a text that
 * formatting collapses.
 */
function findStyledTexts(source: Source): readonly Range[] {
  let texts = styledTextsBySource.get(source)
  if (texts === undefined) {
    const facts: StyleFacts = {
      classes: new Set(),
      classesById: new Map(),
      styledIds: new Set(),
      targets: [],
    }
    traverseNodes(source.root, {
      enterNode(node) {
        collectBlockStyles(source, node, facts)
        collectAgentflowStyles(source, node, facts)
        collectErStyles(source, node, facts)
        collectTreemapStyles(source, node, facts)
      },
      leaveNode() {
        // The statements are read on the way down.
      },
    })
    texts = facts.targets
      .filter((target) => isReachedByStyles(target, facts))
      .flatMap((target) => target.texts)
      .sort((a, b) => a[0] - b[0])
    styledTextsBySource.set(source, texts)
  }
  return texts
}

/** Whether a `classDef` or a `style` of a target gives it the property. */
function isReachedByStyles(target: StyledTarget, facts: StyleFacts): boolean {
  const classes = [
    ...target.classes,
    ...(target.id === null
      ? []
      : [...(facts.classesById.get(target.id) ?? [])]),
    ...(target.takesDefault ? ["default"] : []),
  ]
  return (
    classes.some((name) => facts.classes.has(name)) ||
    (target.id !== null && facts.styledIds.has(target.id))
  )
}

/** Records that the statements give the class to the id. */
function giveClass(facts: StyleFacts, id: string, name: string): void {
  const names = facts.classesById.get(id) ?? new Set<string>()
  names.add(name)
  facts.classesById.set(id, names)
}

/**
 * Whether one of the styles of the statement names `white-space`, in the way
 * that the statement reads (see `styleReadings`). The styles are the parts of
 * the rest of the line that mermaid.js reads one by one.
 */
function namesWhiteSpace(
  source: Source,
  statement: keyof typeof styleReadings,
  styles: readonly (Node | null)[],
): boolean {
  const reading: StyleReading = styleReadings[statement]
  return styles.some((style) => {
    if (style === null) return false
    const text = textRead(source, ...style.range)
    return (
      splitAtCommas(text).some((part) => namesPlainWhiteSpace(part, reading)) ||
      (reading.spelling === "any" &&
        namesWhiteSpaceProperty(decodeEntities(text)))
    )
  })
}

/**
 * The parts of a text between the `,` that no `\` escapes. A treemap holds the
 * whole style of a `classDef` as one literal, and reads each part as a style.
 */
function splitAtCommas(text: string): readonly string[] {
  const parts: string[] = []
  let part = ""
  for (let index = 0; index < text.length; index++) {
    if (text[index] === "," && text[index - 1] !== "\\") {
      parts.push(part)
      part = ""
    } else {
      part += text[index]
    }
  }
  parts.push(part)
  return parts
}

/**
 * Whether the style names a property of `propertiesOfWhiteSpace` as the plain
 * word does: the text before the first `:`, without the whitespace around it
 * that `trim` takes off (a no-break space is one), is the name of the property.
 * The word in a value, or in a declaration after a `;`, is no name.
 */
function namesPlainWhiteSpace(styles: string, reading: StyleReading): boolean {
  const colon = styles.indexOf(":")
  if (colon === -1) return false
  const name = styles.slice(0, colon).trim()
  const property = reading.anyCase ? name.toLowerCase() : name
  return (
    property === "white-space" ||
    (reading.collapse && property === "white-space-collapse")
  )
}

/** Records the statements and the shapes of a block diagram. */
function collectBlockStyles(
  source: Source,
  node: Node,
  facts: StyleFacts,
): void {
  switch (node.type) {
    case "BlockClassDefStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        facts.classes.add(textRead(source, ...node.name.range))
      }
      break
    case "BlockClassStatement":
      if (node.cssClass !== null) {
        for (const id of node.ids) {
          for (const name of wordsOf(
            textRead(source, ...node.cssClass.range),
          )) {
            giveClass(
              facts,
              trimBlanksAtEnd(textRead(source, ...id.range)),
              name,
            )
          }
        }
      }
      break
    case "BlockStyleStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        facts.styledIds.add(trimBlanksAtEnd(textRead(source, ...node.id.range)))
      }
      break
    case "BlockNode":
      if (node.shape?.type === "BlockShape") {
        facts.targets.push({
          id: trimBlanksAtEnd(textRead(source, ...node.id.range)),
          classes: [],
          takesDefault: true,
          texts: [node.shape.label.range],
        })
      }
      break
    default:
      break
  }
}

/** Records the statements and the flows of an agentflow diagram. */
function collectAgentflowStyles(
  source: Source,
  node: Node,
  facts: StyleFacts,
): void {
  switch (node.type) {
    case "AgentflowClassDefStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        for (const name of node.cssClasses) {
          if (name !== null) facts.classes.add(textRead(source, ...name.range))
        }
      }
      break
    case "AgentflowClassStatement":
      for (const id of node.ids) {
        if (id !== null) {
          giveClass(
            facts,
            trimBlanksAtEnd(textRead(source, ...id.range)),
            textRead(source, ...node.cssClass.range),
          )
        }
      }
      break
    case "AgentflowStyleStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        facts.styledIds.add(textRead(source, ...node.id.range))
      }
      break
    case "AgentflowFlowStatement":
      if (node.name !== null && node.title !== null) {
        facts.targets.push({
          id: subgraphId(source, node.name),
          classes: [],
          takesDefault: false,
          texts: [node.title.range],
        })
      }
      break
    default:
      break
  }
}

/**
 * The name of an entity of an ER diagram as mermaid.js compares it: the text
 * of a name, and the content of a name in quotes.
 */
function entityId(source: Source, name: ErIdentifier | StringLiteral): string {
  return name.type === "StringLiteral"
    ? name.value
    : textRead(source, ...name.range)
}

/** Records the statements and the entities of an ER diagram. */
function collectErStyles(source: Source, node: Node, facts: StyleFacts): void {
  switch (node.type) {
    case "ErClassDefStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        for (const name of node.cssClasses) {
          facts.classes.add(textRead(source, ...name.range))
        }
      }
      break
    case "ErClassStatement":
      for (const entity of node.entities) {
        for (const name of node.cssClasses) {
          giveClass(
            facts,
            textRead(source, ...entity.range),
            textRead(source, ...name.range),
          )
        }
      }
      break
    case "ErStyleStatement":
      if (namesWhiteSpace(source, node.type, node.styles)) {
        for (const entity of node.entities) {
          facts.styledIds.add(textRead(source, ...entity.range))
        }
      }
      break
    case "ErEntityStatement":
    case "ErEntityReference": {
      const id = entityId(source, node.name)
      for (const name of node.cssClasses) {
        giveClass(facts, id, textRead(source, ...name.range))
      }
      if (node.type === "ErEntityStatement" && node.attributes !== null) {
        facts.targets.push({
          id,
          classes: [],
          takesDefault: true,
          texts: node.attributes.flatMap((attribute) =>
            attribute.type === "ErAttribute" ? [attribute.dataType.range] : [],
          ),
        })
      }
      break
    }
    default:
      break
  }
}

/** Records the statements, the sections, and the leaves of a treemap. */
function collectTreemapStyles(
  source: Source,
  node: Node,
  facts: StyleFacts,
): void {
  switch (node.type) {
    case "TreemapClassDefStatement":
      if (
        node.style !== null &&
        namesWhiteSpace(source, node.type, [node.style])
      ) {
        facts.classes.add(textRead(source, ...node.name.range))
      }
      break
    case "TreemapSection":
    case "TreemapLeaf":
      facts.targets.push({
        id: null,
        classes:
          node.classSelector === null
            ? []
            : [textRead(source, ...node.classSelector.range)],
        takesDefault: false,
        texts: [node.name.range],
      })
      break
    default:
      break
  }
}

/** The words of the text, which spaces and tabs separate. */
function wordsOf(text: string): readonly string[] {
  const words: string[] = []
  let word = ""
  for (const character of text) {
    if (isSpaceOrTab(character)) {
      if (word !== "") words.push(word)
      word = ""
    } else {
      word += character
    }
  }
  if (word !== "") words.push(word)
  return words
}

/** The text without the spaces and tabs at its end. */
function trimBlanksAtEnd(text: string): string {
  let end = text.length
  while (end > 0 && isSpaceOrTab(text[end - 1])) end--
  return text.slice(0, end)
}

/**
 * Whether the text of a style sheet declares a property of
 * `propertiesOfWhiteSpace` first: the name of the property stands before the
 * first `:` that is no escape, with each escape of CSS replaced by the
 * character it writes and the comments left out, without the whitespace around
 * it, in any case. The word in a value, or in a declaration after a `;`, which
 * a block diagram does not read as a style of its own, names no property
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function namesWhiteSpaceProperty(styles: string): boolean {
  let name = ""
  let index = 0
  while (index < styles.length && styles[index] !== ":") {
    if (styles.startsWith("/*", index)) {
      const close = styles.indexOf("*/", index + 2)
      index = close === -1 ? styles.length : close + 2
    } else if (styles[index] === "\\") {
      const [character, end] = readCssEscape(styles, index)
      name += character
      index = end
    } else {
      name += styles[index]
      index++
    }
  }
  return (
    index < styles.length &&
    propertiesOfWhiteSpace.has(trimWhitespaceOfCss(name).toLowerCase())
  )
}

/**
 * Whether the text of a style sheet declares a property of
 * `propertiesOfWhiteSpace`: its name, in any case, does not follow a character
 * of a name, and a `:` follows it, with the whitespace between, once the
 * comments are left out. A longer name (`white-space-x`) and the word in a value
 * (`font-family: white-space`) declare none. A comment between the letters of
 * the name counts too: 11.7.0 reads the property without it, and the other
 * versions that count read no property there.
 */
function declaresWhiteSpaceProperty(css: string): boolean {
  const lower = withoutCssComments(css).toLowerCase()
  for (const property of propertiesOfWhiteSpace) {
    let from = 0
    for (;;) {
      const at = lower.indexOf(property, from)
      if (at === -1) break
      from = at + 1
      let colon = at + property.length
      while (isWhitespaceOfCss(lower.charAt(colon))) colon++
      if (
        !isCharacterOfCssName(lower.charAt(at - 1)) &&
        lower.charAt(colon) === ":"
      ) {
        return true
      }
    }
  }
  return false
}

/**
 * The text of a style sheet with each of its comments taken out, or replaced by
 * `instead`; an unclosed one runs to the end.
 */
export function withoutCssComments(css: string, instead = ""): string {
  let text = ""
  let index = 0
  while (index < css.length) {
    if (css.startsWith("/*", index)) {
      const close = css.indexOf("*/", index + 2)
      index = close === -1 ? css.length : close + 2
      text += instead
    } else {
      text += css[index]
      index++
    }
  }
  return text
}

/** Whether the character can be part of the name of a property of CSS. */
function isCharacterOfCssName(character: string): boolean {
  return (
    character !== "" &&
    ((character >= "0" && character <= "9") ||
      (character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      character === "-" ||
      character === "_" ||
      character >= "\u0080")
  )
}

/**
 * The text with each entity replaced by its character: `#`, the decimal digits
 * of a character or `bsol`, and `;`. An entity of another name stays as
 * written. A hexadecimal color that ends a style (`fill:#333;`) is read as the
 * character of that number, which is no character of the word.
 */
function decodeEntities(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] === "#") {
      let end = index + 1
      while (isCharacterOfEntityName(text.charAt(end))) end++
      const character =
        text.charAt(end) === ";"
          ? characterOfEntity(text.slice(index + 1, end))
          : undefined
      if (character !== undefined) {
        decoded += character
        index = end + 1
        continue
      }
    }
    decoded += text[index]
    index++
  }
  return decoded
}

/** Whether the character is a letter, a digit, or `_`, as the name of an entity is. */
function isCharacterOfEntityName(character: string): boolean {
  return (
    (character >= "0" && character <= "9") ||
    (character >= "a" && character <= "z") ||
    (character >= "A" && character <= "Z") ||
    character === "_"
  )
}

/**
 * The character that the name of an entity writes, or undefined where it
 * writes none that the formatter knows: `bsol` is the `\`, and decimal digits
 * are the code of the character.
 */
function characterOfEntity(name: string): string | undefined {
  if (name === "bsol") return "\\"
  if (name === "") return undefined
  for (const digit of name) if (digit < "0" || digit > "9") return undefined
  const code = Number(name)
  return code <= 0x10ffff ? String.fromCodePoint(code) : undefined
}

/**
 * The character that the escape of CSS at `index` writes, and where the escape
 * ends: one to six hexadecimal digits and one whitespace after them are the
 * code of a character, and any other character after a `\` is itself. A `\`
 * before a line break, or at the end of the text, writes nothing and stays.
 */
export function readCssEscape(
  text: string,
  index: number,
): readonly [character: string, end: number] {
  let digitsEnd = index + 1
  while (digitsEnd < index + 7 && isHexDigit(text.charAt(digitsEnd)))
    digitsEnd++
  if (digitsEnd > index + 1) {
    const code = Number.parseInt(text.slice(index + 1, digitsEnd), 16)
    const character =
      code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
        ? "�"
        : String.fromCodePoint(code)
    if (text.startsWith("\r\n", digitsEnd)) return [character, digitsEnd + 2]
    return [
      character,
      isWhitespaceOfCss(text.charAt(digitsEnd)) ? digitsEnd + 1 : digitsEnd,
    ]
  }
  const next = text.charAt(index + 1)
  return next === "" || next === "\n" || next === "\r" || next === "\f"
    ? ["\\", index + 1]
    : [next, index + 2]
}

/** The text with each escape of CSS replaced by the character it writes. */
function decodeCssEscapes(text: string): string {
  let decoded = ""
  let index = 0
  while (index < text.length) {
    if (text[index] !== "\\") {
      decoded += text[index]
      index++
      continue
    }
    const [character, end] = readCssEscape(text, index)
    decoded += character
    index = end
  }
  return decoded
}

/** Whether the character is a hexadecimal digit. */
function isHexDigit(character: string): boolean {
  return character !== "" && "0123456789abcdefABCDEF".includes(character)
}

/** Whether the character is whitespace in CSS, a line break included. */
function isWhitespaceOfCss(character: string): boolean {
  return character !== "" && " \t\n\r\f".includes(character)
}

/** The text without the whitespace of CSS at its ends. */
function trimWhitespaceOfCss(text: string): string {
  let start = 0
  let end = text.length
  while (start < end && isWhitespaceOfCss(text[start])) start++
  while (end > start && isWhitespaceOfCss(text[end - 1])) end--
  return text.slice(start, end)
}

/**
 * Whether a run of spaces and tabs that stands between two words of a label
 * that mermaid.js splits at single spaces is drawn as one space: it holds a
 * space and no tab stands between two of its spaces. A run of tabs alone is
 * part of a word, and a tab between two spaces is a word of its own
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function isDrawnAsOneSpace(run: string): boolean {
  const parts = run.split(" ")
  return parts.length > 1 && parts.slice(1, -1).every((part) => part === "")
}

/**
 * Where the words of a label of an architecture diagram are in its characters,
 * as `[from, to)`: the part that mermaid.js draws, which it reads as
 * `ARCH_TITLE` is converted (`valueConverter.ts`): it takes the brackets off,
 * trims, takes one pair of outer quotes off where the text starts and ends with
 * the same quote, and trims again. A quote inside the text is a character of a
 * word, whatever stands beside it. `bracketed` tells that the characters hold
 * the brackets of the label (`[A B]`, `["A B"]`); otherwise they are the text
 * between them, which the string of a label in quotes holds.
 */
function findWords(
  characters: readonly string[],
  bracketed: boolean,
): readonly [number, number] {
  const opening = bracketed && characters[0] === "[" ? 1 : 0
  const closing =
    bracketed && characters[characters.length - 1] === "]"
      ? characters.length - 1
      : characters.length
  const [from, to] = trimmed(characters, opening, Math.max(opening, closing))
  if (
    from < to &&
    (characters[from] === '"' || characters[from] === "'") &&
    characters[to - 1] === characters[from]
  ) {
    return trimmed(characters, from + 1, Math.max(from + 1, to - 1))
  }
  return [from, to]
}

/**
 * The range `[from, to)` of the characters without the characters at its ends
 * that `String#trim` takes off.
 */
function trimmed(
  characters: readonly string[],
  from: number,
  to: number,
): readonly [number, number] {
  let start = from
  let end = to
  while (start < end && characters[start].trim() === "") start++
  while (end > start && characters[end - 1].trim() === "") end--
  return [start, end]
}

/**
 * The characters with each run of spaces and tabs replaced by one space, except
 * the runs that `keeps` tells to leave as written, given the start and the end
 * of the run.
 */
function replaceRuns(
  characters: readonly string[],
  keeps: (start: number, end: number) => boolean,
): string {
  let replaced = ""
  let index = 0
  while (index < characters.length) {
    if (!isSpaceOrTab(characters[index])) {
      replaced += characters[index]
      index++
      continue
    }
    let end = index
    while (end < characters.length && isSpaceOrTab(characters[end])) end++
    replaced += keeps(index, end) ? characters.slice(index, end).join("") : " "
    index = end
  }
  return replaced
}

/**
 * The text with each run of spaces and tabs replaced by one space. mermaid.js
 * keeps the runs of a text in the Db and draws the text without them
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
export function collapseRuns(text: string): string {
  return replaceRuns([...text], () => false)
}

/**
 * The label of a group, a service, or an edge of an architecture diagram with
 * each run of spaces and tabs replaced by one space, except a run between two
 * words that is not drawn as one space. mermaid.js draws a label word by word,
 * split at single spaces (see `isDrawnAsOneSpace`), and the words are what
 * stands between the brackets and the outer quotes (see `findWords`):
 * `bracketed` tells that the label is given with them.
 */
export function collapseLabelRuns(label: string, bracketed: boolean): string {
  const characters = [...label]
  const [from, to] = findWords(characters, bracketed)
  return replaceRuns(
    characters,
    (start, end) =>
      start > from &&
      end < to &&
      !isDrawnAsOneSpace(characters.slice(start, end).join("")),
  )
}

/**
 * The text with each run of spaces and tabs at its ends, inside its outer
 * quotes if it has them, replaced by one space. The runs between its words stay:
 * mermaid.js draws them, at least when the text wraps, but not the ones at the
 * ends of these texts (docs/compatibility.md, Runs of whitespace in a text that
 * are drawn the same).
 */
function collapseEndRuns(text: string): string {
  const characters = [...text]
  const [from, to] = findWords(characters, false)
  return replaceRuns(characters, (start, end) => start > from && end < to)
}

/**
 * The atom of a text with its runs of spaces and tabs printed as one space,
 * or the atom itself where it has none, or where the text is nothing but
 * spaces and tabs, or where the text stays as written (see
 * `staysAsWritten`), which a style that keeps the runs of a label can need
 * for a text that `white-space` can reach. An atom that has a
 * planned layout keeps it, with the runs of its text printed as one space.
 * `label` tells that the atom is the label of a group, a service, or an edge of
 * an architecture diagram, with its brackets, whose words are drawn one by one
 * (see `collapseLabelRuns`). `ends` tells that only the runs at the ends of the
 * text are printed as one space (see `collapseEndRuns`).
 */
export function collapsedRunsAtom(
  source: Source,
  atom: Atom,
  options: {
    readonly printsBlankAsOne?: boolean
    readonly label?: boolean
    readonly ends?: boolean
  } = {},
): Atom {
  const text = writtenWithRespellings(source, atom.start, atom.end)
  if (collapseRuns(text) === " ") {
    return options.printsBlankAsOne === true &&
      text !== " " &&
      atom.doc === undefined
      ? { ...atom, doc: " " }
      : atom
  }
  if (staysAsWritten(source, atom.start, atom.end)) return atom
  const collapse = options.ends === true ? collapseEndRuns : collapseRuns
  const doc = collapseDoc(
    atom.doc ?? text,
    options.label === true ? (part) => collapseLabelRuns(part, true) : collapse,
  )
  return doc === (atom.doc ?? text) ? atom : { ...atom, doc }
}

/**
 * Whether the text at `[start, end)` stays as written: it holds a comment, a
 * directive, or a `;` that the line rule ignores, a line break, or a U+2028 or
 * U+2029, which are characters of the text and mark where a rule of mermaid.js
 * reads the line, or a `<`, which may start an HTML tag that keeps the
 * whitespace (`<pre>`), or a setting or a style declares `white-space` for it
 * (see `isReachedByWhiteSpace`).
 */
export function staysAsWritten(
  source: Source,
  start: number,
  end: number,
): boolean {
  const text = source.text.slice(start, end)
  return (
    text.includes("<") ||
    isReachedByWhiteSpace(source, start, end) ||
    holdsRemoved(source, start, end) ||
    [...text].some(
      (character) =>
        character === "\n" ||
        character === "\r" ||
        character === "\u2028" ||
        character === "\u2029",
    ) ||
    findTriviaBetween(source, start, end).length > 0
  )
}

/**
 * Whether `white-space` can reach the text at `[start, end)`: the frontmatter or
 * a directive declares it (see `settingsDeclareWhiteSpace`), which reaches
 * every text that mermaid.js draws, or a statement that names it reaches the
 * text (see `findStyledTexts`). A text of an accessibility statement is drawn
 * by none of them (see `accessibilityTextSlots`).
 */
function isReachedByWhiteSpace(
  source: Source,
  start: number,
  end: number,
): boolean {
  const declared = settingsDeclareWhiteSpace(source)
  const styledTexts = findStyledTexts(source)
  if (!declared && styledTexts.length === 0) return false
  const { ranges, accessibility } = findTexts(source)
  const text = findCoveringRange(ranges, start, end)
  if (text !== undefined && accessibility.has(text[0])) return false
  return declared || findCoveringRange(styledTexts, start, end) !== undefined
}

/**
 * The edits that print each run of spaces and tabs at `[start, end)` as one
 * space, or none where the text stays as written (see `collapsedRunsAtom`). A
 * layout that makes its own edits to a text uses them for the part of the text
 * that the atom-wide collapse cannot reach: a text that a directive ends.
 */
export function collapseRunEdits(
  source: Source,
  start: number,
  end: number,
): TextEdit[] {
  if (staysAsWritten(source, start, end)) return []
  const edits: TextEdit[] = []
  let position = start
  while (position < end) {
    if (!isSpaceOrTab(source.text[position])) {
      position++
      continue
    }
    let runEnd = position
    while (runEnd < end && isSpaceOrTab(source.text[runEnd])) runEnd++
    edits.push({ range: [position, runEnd], replacement: " " })
    position = runEnd
  }
  return edits
}

/**
 * The doc with the runs of spaces and tabs in its strings printed as one. It
 * reaches the strings and the arrays of the doc only, and not the contents of
 * its commands, which `utils.mapDoc` of `prettier/doc` would also reach: a
 * layout puts text that stays as written inside a command, such as the text
 * that a railroad-beta call ignores: `r = terminal(%%{!  }%% "a");` keeps both
 * spaces of `%%{!  }%%`, which `mapDoc` would print as one.
 */
function collapseDoc(doc: Doc, collapse: (text: string) => string): Doc {
  if (typeof doc === "string") {
    const collapsed = collapse(doc)
    return collapsed === doc ? doc : collapsed
  }
  if (Array.isArray(doc)) {
    const parts = doc.map((part) => collapseDoc(part, collapse))
    return parts.every((part, index) => part === doc[index]) ? doc : parts
  }
  return doc
}

/**
 * The fields of the nodes of a diagram that hold a text whose runs of spaces
 * and tabs are printed as one space, by the type of the node that has the
 * field (see `textSlots`).
 */
export type TextSlots = Readonly<Record<string, readonly string[]>>

/** A text found in the tree: its range, and what decides how it is collapsed. */
interface FoundText {
  readonly range: Range
  /** Whether a text of spaces and tabs only is one space. */
  readonly blank: boolean
  /**
   * Whether the text is the label of an architecture diagram, which mermaid.js
   * draws word by word.
   */
  readonly label?: boolean
  /**
   * Whether the text is one of an accessibility statement, which no style and
   * no setting reaches (see `accessibilityTextSlots`).
   */
  readonly accessibility?: boolean
  /**
   * Which of its runs stay although the text is not written as it is: those
   * between its words, so that only the runs at the ends are printed as one
   * space (`"between words"`), or all of them (`"all"`). Without it, each run
   * is printed as one space.
   */
  readonly keeps?: "between words" | "all"
}

interface Texts {
  /** The ranges of the texts, in source order and disjoint. */
  readonly ranges: readonly Range[]
  /**
   * The starts of the ranges where a text of spaces and tabs only is one
   * space.
   */
  readonly blanks: ReadonlySet<number>
  /**
   * The starts of the ranges of the labels of an architecture diagram, whose
   * runs of spaces and tabs between words may stay (see `collapseLabelRuns`).
   */
  readonly labels: ReadonlySet<number>
  /** The starts of the ranges of the texts of the accessibility statements. */
  readonly accessibility: ReadonlySet<number>
  /** The `keeps` of the texts that keep runs, by the starts of their ranges. */
  readonly keeps: ReadonlyMap<number, "between words" | "all">
}

const textsOfSource = new WeakMap<Source, Texts>()

/**
 * The texts of the tree that `textSlots`, `accessibilityTextSlots`,
 * `blankTextSlots`, `endTextSlots`, and `keptTextSlots` list: of two nested
 * texts, the outer one, and none over several lines, whose lines keep their
 * columns.
 */
function findTexts(source: Source): Texts {
  let texts = textsOfSource.get(source)
  if (texts === undefined) {
    const found: FoundText[] = []
    collectTexts(source, source.root, found)
    found.sort((a, b) => a.range[0] - b.range[0] || b.range[1] - a.range[1])
    const ranges: Range[] = []
    const blanks = new Set<number>()
    const labels = new Set<number>()
    const accessibility = new Set<number>()
    const keeps = new Map<number, "between words" | "all">()
    for (const {
      range,
      blank,
      label,
      accessibility: isAccessibility,
      keeps: kept,
    } of found) {
      if (
        (ranges.length === 0 || range[0] >= ranges[ranges.length - 1][1]) &&
        !source.text.slice(range[0], range[1]).includes("\n")
      ) {
        ranges.push(range)
        if (blank) blanks.add(range[0])
        if (label === true) labels.add(range[0])
        if (isAccessibility === true) accessibility.add(range[0])
        if (kept !== undefined) keeps.set(range[0], kept)
      }
    }
    texts = { ranges, blanks, labels, accessibility, keeps }
    textsOfSource.set(source, texts)
  }
  return texts
}

/**
 * Records the ranges of the texts among the arguments of a C4 statement: a
 * string or a bare literal at the place of a text, and a named attribute of a
 * text at its own place (see `c4ArgumentFields`).
 */
function collectC4Texts(
  node: C4BoundaryStatement | C4ElementStatement | C4RelationshipStatement,
  found: FoundText[],
): void {
  const fields = c4ArgumentFields[node.keyword]
  node.arguments.forEach((argument, index) => {
    const field = fields[index]
    if (argument === null || field === undefined) return
    if (
      (argument.type === "StringLiteral" || argument.type === "C4Literal") &&
      c4TextFields.has(field)
    ) {
      found.push({ range: argument.range, blank: false })
    } else if (
      argument.type === "C4NamedAttribute" &&
      c4NamedTextFields.has(field) &&
      argument.key?.value === field
    ) {
      found.push({ range: argument.value.range, blank: false })
    }
  })
}

interface SubgraphFacts {
  /** The ids that a data block (`S@{ … }`) is written for. */
  readonly dataIds: ReadonlySet<string>
  /** Whether a data block is written for an id that mermaid.js generates. */
  readonly generatedId: boolean
  /** Whether the diagram can draw the lanes of a swimlane diagram. */
  readonly swimlane: boolean
}

const subgraphFactsOfSource = new WeakMap<Source, SubgraphFacts>()

/**
 * What decides how mermaid.js draws the titles of the subgraphs of a diagram
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same): a data block written for the id of a subgraph (`S@{ view: collapsed }`
 * draws it as a collapsed group, and mermaid.js names a subgraph whose name
 * holds whitespace `subGraph0`, `subGraph1`, and so on), and a diagram that
 * names `swimlane`, which is the header of a swimlane diagram and the value of
 * the `layout` setting that draws the lanes of any flowchart; a setting can be
 * written in the frontmatter and in a directive, and its value with an escape
 * (see `readSettings`).
 */
function findSubgraphFacts(source: Source): SubgraphFacts {
  let facts = subgraphFactsOfSource.get(source)
  if (facts === undefined) {
    const dataIds = new Set<string>()
    collectDataIds(source, source.root, dataIds)
    facts = {
      dataIds,
      generatedId: [...dataIds].some(isGeneratedSubgraphId),
      swimlane:
        source.text.toLowerCase().includes("swimlane") ||
        readSettings(source).toLowerCase().includes("swimlane"),
    }
    subgraphFactsOfSource.set(source, facts)
  }
  return facts
}

/** Whether the id is one that mermaid.js generates for a subgraph: `subGraph0`. */
function isGeneratedSubgraphId(id: string): boolean {
  const digits = id.slice("subGraph".length)
  return (
    id.startsWith("subGraph") &&
    digits.length > 0 &&
    [...digits].every((character) => character >= "0" && character <= "9")
  )
}

/** Records the ids of the vertices that carry a data block. */
function collectDataIds(source: Source, node: Node, ids: Set<string>): void {
  traverseNodes(node, {
    enterNode(item) {
      if (item.type === "FlowchartVertex" || item.type === "AgentflowVertex") {
        const data = (item as { readonly data?: unknown }).data
        if (Array.isArray(data) ? data.length > 0 : data != null) {
          ids.add(source.text.slice(...item.id.range))
        }
      }
    },
    leaveNode() {
      // The ids are collected on the way down.
    },
  })
}

/**
 * Records the range of the title of a subgraph, or of a flow of an agentflow
 * diagram, where mermaid.js draws it without a width: a title that is not a
 * markdown string, of a subgraph with no data block, in a diagram that does not
 * name `swimlane`. The three others, a markdown title, a collapsed group, and a
 * lane, pass the width of the subgraph to `createText`, which wraps the title
 * and draws its runs there. The title of a subgraph of a flowchart keeps the
 * runs between its words in every case: some versions that count draw them once
 * the title wraps.
 */
function collectSubgraphTexts(
  source: Source,
  node: AgentflowFlowStatement | FlowchartSubgraphStatement,
  found: FoundText[],
): void {
  const facts = findSubgraphFacts(source)
  if (facts.swimlane || facts.generatedId) return
  const title =
    node.type === "FlowchartSubgraphStatement"
      ? (node.title ?? node.name)
      : node.title
  if (title === null || title.kind === "markdown") return
  if (node.type === "AgentflowFlowStatement" && node.data.length > 0) return
  if (node.name !== null && facts.dataIds.has(subgraphId(source, node.name))) {
    return
  }
  found.push({
    range: title.range,
    blank: false,
    keeps:
      node.type === "FlowchartSubgraphStatement" ? "between words" : undefined,
  })
}

/**
 * The id that mermaid.js reads from the name of a subgraph or of a flow: the
 * name without the whitespace at its ends, and the text between the quotes
 * where the name is a string or a markdown string (`"S"`, `" S "`, and
 * `"`S`"` are the id `S`).
 */
function subgraphId(
  source: Source,
  name: FlowchartLabel | AgentflowName,
): string {
  const label =
    name.type === "AgentflowName"
      ? name.parts.length === 1
        ? name.parts[0]
        : undefined
      : name
  return label !== undefined && label.kind !== "text"
    ? label.value.trim()
    : textRead(source, ...name.range).trim()
}

/**
 * The fields of `node` whose runs are all printed as one space, and those of
 * which only the runs at the ends are. A diagram that can name `htmlLabels` can
 * make mermaid.js draw the runs between the words of a block label and the
 * whitespace after the visibility mark of a class attribute
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
function findSlots(
  source: Source,
  node: Node,
): { all: readonly string[]; ends: readonly string[] } {
  const all = textSlots[node.type] ?? []
  const ends = endTextSlots[node.type] ?? []
  if (!canNameHtmlLabels(source)) return { all, ends }
  if (node.type === "BlockShape") return { all: [], ends: all }
  if (node.type === "ClassAttribute") return { all, ends: [] }
  return { all, ends }
}

/** Records the ranges of the texts below `node` in the fields of the slots. */
function collectTexts(source: Source, node: Node, found: FoundText[]): void {
  if (
    node.type === "FlowchartSubgraphStatement" ||
    node.type === "AgentflowFlowStatement"
  ) {
    collectSubgraphTexts(source, node, found)
  }
  if (
    node.type === "C4BoundaryStatement" ||
    node.type === "C4ElementStatement" ||
    node.type === "C4RelationshipStatement"
  ) {
    collectC4Texts(node, found)
  }
  const { all, ends } = findSlots(source, node)
  const keptFields = keptTextSlots[node.type] ?? []
  const blankFields = blankTextSlots[node.type] ?? []
  const accessibilityFields = accessibilityTextSlots[node.type] ?? []
  const classFields = classAttributeSlots[node.type] ?? []
  for (const key of visitorKeys[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key]
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined) continue
      const item = child as Node
      // A class text that the CSS of the diagram can read is no text of the
      // slots: it stays as written.
      const read = classFields.includes(key) && canReadClassAttribute(source)
      if (!read && all.includes(key))
        found.push({
          range: item.range,
          blank: false,
          label: item.type === "ArchitectureLabel",
        })
      else if (accessibilityFields.includes(key))
        found.push({ range: item.range, blank: false, accessibility: true })
      else if (ends.includes(key))
        found.push({
          range: item.range,
          blank: false,
          keeps: "between words",
        })
      else if (keptFields.includes(key))
        found.push({ range: item.range, blank: false, keeps: "all" })
      else if (!read && blankFields.includes(key))
        found.push({ range: item.range, blank: true })
      collectTexts(source, item, found)
    }
  }
}

/**
 * What a decision about the text at `[start, end)` reads, such as whether it is
 * read the same without quotes, and what is then printed of its runs of spaces
 * and tabs:
 *
 * - `"collapsed"`: the text lies in a text of `textSlots`, or of the C4 and
 *   agentflow texts, so each run is read and printed as one space.
 * - `"kept"`: it lies in a text that keeps runs (`FoundText.keeps`), so each run
 *   is read as one space, as mermaid.js reads the text the same with and without
 *   quotes whatever its runs are, and is printed as it is written.
 * - `"written"`: any other text, one of `blankTextSlots`, and one that stays as
 *   written (see `staysAsWritten`) are read as written.
 */
export function findRunsForm(
  source: Source,
  start: number,
  end: number,
): "collapsed" | "kept" | "written" {
  const { ranges, blanks, keeps } = findTexts(source)
  const text = findCoveringRange(ranges, start, end)
  if (
    text === undefined ||
    blanks.has(text[0]) ||
    staysAsWritten(source, start, end)
  ) {
    return "written"
  }
  return keeps.has(text[0]) ? "kept" : "collapsed"
}

/**
 * The atoms with the runs of spaces and tabs of the texts printed as one
 * space, for the atoms that lie in a text of the slots: the atom of a text
 * may be the text without the whitespace that its range takes.
 */
export function collapseTextAtoms(
  source: Source,
  atoms: readonly Atom[],
): readonly Atom[] {
  const { ranges, blanks, labels, keeps } = findTexts(source)
  if (ranges.length === 0) return atoms
  return atoms.map((atom) => {
    const text = findCoveringRange(ranges, atom.start, atom.end)
    return text === undefined || keeps.get(text[0]) === "all"
      ? atom
      : collapsedRunsAtom(source, atom, {
          printsBlankAsOne: blanks.has(text[0]),
          label: labels.has(text[0]),
          ends: keeps.get(text[0]) === "between words",
        })
  })
}
