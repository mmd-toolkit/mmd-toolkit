/**
 * Which texts that formatting collapses a `classDef` or a `style` statement
 * can make mermaid.js draw with their runs (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). The statements that give
 * styles to CSS reach a text in one of two ways, drawn in every version and
 * layout that counts:
 *
 * - the style is written into the `style` attribute of the element that has
 *   the class or the id: mermaid.js takes the key of the style, the text before
 *   its first `:` without the whitespace that `trim` takes off, and only
 *   `white-space` in lowercase is the property;
 * - the `classDef` is a rule of the style sheet, which CSS reads: a CSS escape,
 *   a comment, the case of the name, and `white-space-collapse` count. The rule
 *   reaches an element that has the class, whether the diagram writes the class
 *   for it or mermaid.js gives it.
 *
 * `style` statements are written into the attribute only. A `classDef` of a
 * block diagram, an agentflow diagram, and a treemap is a rule too; a `classDef`
 * of an ER diagram is not. The elements that a diagram type writes the class
 * to are in `styleReadings` and `StyledTarget`.
 */
import type {
  AgentflowName,
  BlockClassDefStatement,
  ErIdentifier,
  FlowchartLabel,
  Node,
  Range,
  StringLiteral,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import {
  decodeEntities,
  findWhiteSpaceDeclarations,
  withoutFirstSemicolon,
} from "./css-reading.ts"
import type { Source } from "./source.ts"
import { isSpaceOrTab, textRead } from "./source.ts"

/**
 * What a statement that adds a rule to the style sheet does to a style before
 * CSS reads it as the declarations of the rule. Every one of them replaces an
 * entity by its character first.
 */
interface RuleReading {
  /**
   * Whether the whitespace of JavaScript at the ends of the text that holds the
   * styles is taken off, which takes a no-break space off too, though CSS does
   * not know it. A style is a part of that text between two `,`, so only the
   * first and the last part lose it, unless each part stands alone.
   */
  readonly trims: boolean
  /** Whether the first `;` of the style is taken out of it before CSS reads it. */
  readonly dropsFirstSemicolon: boolean
  /**
   * Whether a comment inside the name of a property joins its letters, as
   * 11.7.0 and 11.8.1 read it (see `CssReading`).
   */
  readonly joinsComments: boolean
}

/** What a kind of statement that gives styles to CSS does with its styles. */
interface StyleReading {
  /** How the statement is read as a rule of the style sheet; absent where it adds none. */
  readonly rule?: RuleReading
}

/**
 * The statements of the tree that give styles to CSS and whose styles reach a
 * text that formatting collapses, with how each is read as a rule. The others
 * reach none (`tests/style-statements.test.ts`).
 */
const styleReadings = {
  BlockClassDefStatement: {
    rule: { trims: true, dropsFirstSemicolon: true, joinsComments: true },
  },
  BlockStyleStatement: {},
  AgentflowClassDefStatement: {
    rule: { trims: false, dropsFirstSemicolon: false, joinsComments: false },
  },
  AgentflowStyleStatement: {},
  ErClassDefStatement: {},
  ErStyleStatement: {},
  TreemapClassDefStatement: {
    rule: { trims: true, dropsFirstSemicolon: false, joinsComments: true },
  },
} as const satisfies Readonly<Record<string, StyleReading>>

/**
 * The classes that mermaid.js gives to the elements that hold the texts of a
 * block shape, and of a flow, a section, and a leaf of a treemap: a `classDef`
 * of one of them is a rule that reaches the text with no class written for it
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). A class is among them when some version that counts gives it (the
 * `nodeLabel` of a block shape from 11.17.2 only), since the text keeps its
 * runs where one version draws them. A class of an element that the rule
 * cannot reach the text through is not among them (`treemapContainer`, which
 * holds the section and the leaf groups, and the classes of the text elements
 * themselves).
 */
const blockShapeClasses = ["default", "node", "label", "block", "nodeLabel"]
const agentflowFlowClasses = [
  "cluster",
  "clusters",
  "cluster-label",
  "nodeLabel",
  "nodes",
  "root",
]
const treemapSectionClasses = ["treemapSection"]
const treemapLeafClasses = ["treemapNode", "treemapLeafGroup"]

/** A node that has texts which a style can reach, and what reaches them. */
interface StyledTarget {
  /** The id that `class` and `style` statements name it by; null where none can. */
  readonly id: string | null
  /** The classes that it names itself, as the `:::` of a treemap and the `default` of an entity do. */
  readonly classes: readonly string[]
  /**
   * Whether a class that the diagram writes for it also gives it the rule of
   * that `classDef`, because its element has the class: a shape and a flow do,
   * and the leaf of a treemap does not, which takes the style into its
   * attribute only.
   */
  readonly writtenInRule: boolean
  /** The classes that mermaid.js gives to the elements that hold its texts. */
  readonly ownClasses: readonly string[]
  /** Whether it is a leaf of a treemap, which mermaid.js numbers (`leaf1x`, or `leaf1` with a class that `:::` writes). */
  readonly isLeaf: boolean
  /** The ranges of its texts that formatting collapses. */
  readonly texts: readonly Range[]
}

/** What the styles of one statement name, as the two ways of reaching a text read them. */
interface StyleNaming {
  /** Whether a style names the property in the attribute of an element. */
  readonly attribute: boolean
  /** Whether a style names the property as a declaration of a rule. */
  readonly rule: boolean
  /**
   * Whether a style closes the rule with a `}` and names the property after
   * it, as 11.7.0 reads a block diagram and 11.8.1 a treemap: the declaration
   * is in a rule of the style sheet with a selector of its own, which the
   * formatter does not read, so it reaches every text.
   */
  readonly closesRule: boolean
}

/** The statements that decide which targets the styles reach. */
interface StyleFacts {
  /** The names of the classes whose `classDef` names the property in an attribute. */
  readonly attributeClasses: Set<string>
  /** The names of the classes whose `classDef` names it in a rule. */
  readonly ruleClasses: Set<string>
  /** The classes that statements give to an id (`class A k`, `A:::k`). */
  readonly classesById: Map<string, Set<string>>
  /** The ids that a `style` naming the property is written for. */
  readonly styledIds: Set<string>
  readonly targets: StyledTarget[]
  /** Whether a style declares the property in a rule that reaches every text. */
  everywhere: boolean
}

/** The texts that the statements of a diagram reach. */
export interface StyledTexts {
  /** The ranges of the texts, in source order. */
  readonly texts: readonly Range[]
  /** Whether a statement declares the property for every text of the diagram. */
  readonly everywhere: boolean
}

const styledTextsBySource = new WeakMap<Source, StyledTexts>()

/**
 * The texts that formatting collapses and that a statement reaches with a style
 * that names `white-space` or `white-space-collapse` (docs/compatibility.md,
 * Runs of whitespace in a text that are drawn the same):
 *
 * - the label of a shape of a block diagram, by a `classDef` of its class, of
 *   `default`, or of a class that mermaid.js gives, and by a `style` of its id;
 * - the title of a flow of an agentflow diagram, by a `classDef` of its class,
 *   written with `class` or with `:::` after the id, or of a class that
 *   mermaid.js gives, and by a `style` of its id;
 * - the type of an attribute of an entity of an ER diagram, by a `classDef` of
 *   its class or of `default`, and by a `style` of its id;
 * - the name of a section and of a leaf of a treemap, by a `classDef` of the
 *   class that `:::` writes, and by a `classDef` of a class that mermaid.js
 *   gives.
 *
 * No other statement of the diagram types that have them reaches a text that
 * formatting collapses.
 */
export function findStyledTexts(source: Source): StyledTexts {
  let found = styledTextsBySource.get(source)
  if (found === undefined) {
    const facts: StyleFacts = {
      attributeClasses: new Set(),
      ruleClasses: new Set(),
      classesById: new Map(),
      styledIds: new Set(),
      targets: [],
      everywhere: false,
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
    found = {
      texts: facts.targets
        .filter((target) => isReachedByStyles(target, facts))
        .flatMap((target) => target.texts)
        .sort((a, b) => a[0] - b[0]),
      everywhere: facts.everywhere,
    }
    styledTextsBySource.set(source, found)
  }
  return found
}

/** Whether a `classDef` or a `style` of a target gives it the property. */
function isReachedByStyles(target: StyledTarget, facts: StyleFacts): boolean {
  const written = [
    ...target.classes,
    ...(target.id === null
      ? []
      : [...(facts.classesById.get(target.id) ?? [])]),
  ]
  return (
    written.some(
      (name) =>
        facts.attributeClasses.has(name) ||
        (target.writtenInRule && facts.ruleClasses.has(name)),
    ) ||
    target.ownClasses.some((name) => facts.ruleClasses.has(name)) ||
    (target.isLeaf && isReachedThroughLeafNumber(target, facts)) ||
    (target.id !== null && facts.styledIds.has(target.id))
  )
}

/**
 * Whether a rule of a `classDef` reaches the name of a leaf of a treemap
 * through the classes that mermaid.js gives its element by the place of its
 * value in the order of the values. The formatter does not read the values,
 * so a number of any value stands for the number of the leaf. The element of a
 * leaf with no `:::` has the class `leaf<n>x`, and the element of a leaf with
 * `:::k` has the classes `leaf<n>` and `kx`; the other of each pair, `leaf<n>`
 * for the first and `leaf<n>x` for the second, is a class that the element does
 * not have (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same).
 */
function isReachedThroughLeafNumber(
  target: StyledTarget,
  facts: StyleFacts,
): boolean {
  const names = [...facts.ruleClasses]
  if (target.classes.length === 0) {
    return names.some((name) => isClassOfLeafNumber(name, "x"))
  }
  return (
    names.some((name) => isClassOfLeafNumber(name, "")) ||
    target.classes.some((name) => facts.ruleClasses.has(`${name}x`))
  )
}

/** Whether the name is `leaf`, the digits of a number, and the suffix. */
function isClassOfLeafNumber(name: string, suffix: "" | "x"): boolean {
  if (!name.startsWith("leaf") || !name.endsWith(suffix)) return false
  const digits = name.slice("leaf".length, name.length - suffix.length)
  if (digits === "") return false
  for (const digit of digits) if (digit < "0" || digit > "9") return false
  return true
}

/** Records that the statements give the class to the id. */
function giveClass(facts: StyleFacts, id: string, name: string): void {
  const names = facts.classesById.get(id) ?? new Set<string>()
  names.add(name)
  facts.classesById.set(id, names)
}

/** Records what the `classDef` of the class names in its styles. */
function noteClass(facts: StyleFacts, name: string, naming: StyleNaming): void {
  if (naming.attribute) facts.attributeClasses.add(name)
  if (naming.rule) facts.ruleClasses.add(name)
  if (naming.closesRule) facts.everywhere = true
}

/**
 * What the styles of the statement name, in the two ways that a text is
 * reached (see `styleReadings`). The styles are the parts of the rest of the
 * line that mermaid.js reads one by one.
 */
function readStyles(
  source: Source,
  statement: keyof typeof styleReadings,
  styles: readonly (Node | null)[],
): StyleNaming {
  const attribute = styles.some(
    (style) =>
      style !== null &&
      splitAtCommas(textRead(source, ...style.range)).some(
        namesPropertyInAttribute,
      ),
  )
  const { rule }: StyleReading = styleReadings[statement]
  if (rule === undefined) return { attribute, rule: false, closesRule: false }
  const found = findWhiteSpaceDeclarations(readAsRule(source, styles, rule), {
    startsIn: "rule",
    joinsComments: rule.joinsComments,
  })
  return {
    attribute,
    rule: found.anywhere,
    closesRule: found.afterRuleCloses,
  }
}

/**
 * The styles of a `classDef` of a block diagram as the declarations of the rule
 * that mermaid.js adds to the style sheet (see `readAsRule`).
 */
export function readBlockClassDef(
  source: Source,
  statement: BlockClassDefStatement,
): string {
  return readAsRule(
    source,
    statement.styles,
    styleReadings[statement.type].rule,
  )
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
 * Whether the style names the property in the attribute of an element: the
 * text before its first `:`, without the whitespace around it that `trim`
 * takes off (a no-break space is one), is `white-space` in lowercase. The word
 * in a value, or in a declaration after a `;`, is no name.
 */
function namesPropertyInAttribute(style: string): boolean {
  const colon = style.indexOf(":")
  return colon !== -1 && style.slice(0, colon).trim() === "white-space"
}

/**
 * The styles of a statement as the declarations of a rule of the style sheet,
 * which CSS reads (see `css-reading.ts`). In each style, the first `;` is taken
 * out where the statement does it (an entity does not count, see
 * `withoutFirstSemicolon`), and each entity is replaced by its character. A
 * second `;` stays, and ends a declaration: in a block diagram
 * `fill:red;;white-space:pre` declares `white-space`, and
 * `fill:red;white-space:pre` declares `fill` with the value
 * `redwhite-space:pre`.
 *
 * The styles stand in one rule, each ended by a `;`, so a `}` in one of them
 * closes the rule for those after it. mermaid.js writes ` !important` before
 * that `;`: the space stands for it, and a `\` at the end of a style escapes the
 * space and not the `;`.
 */
function readAsRule(
  source: Source,
  styles: readonly (Node | null)[],
  { trims, dropsFirstSemicolon }: RuleReading,
): string {
  return styles
    .filter((style) => style !== null)
    .map((style) => textRead(source, ...style.range))
    .flatMap((text) => splitAtCommas(trims ? text.trim() : text))
    .map((style) =>
      decodeEntities(
        dropsFirstSemicolon ? withoutFirstSemicolon(style) : style,
      ),
    )
    .join(" ;")
}

/** Records the statements and the shapes of a block diagram. */
function collectBlockStyles(
  source: Source,
  node: Node,
  facts: StyleFacts,
): void {
  switch (node.type) {
    case "BlockClassDefStatement":
      noteClass(
        facts,
        textRead(source, ...node.name.range),
        readStyles(source, node.type, node.styles),
      )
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
      if (readStyles(source, node.type, node.styles).attribute) {
        facts.styledIds.add(trimBlanksAtEnd(textRead(source, ...node.id.range)))
      }
      break
    case "BlockNode":
      if (node.shape?.type === "BlockShape") {
        facts.targets.push({
          id: trimBlanksAtEnd(textRead(source, ...node.id.range)),
          classes: [],
          writtenInRule: true,
          ownClasses: blockShapeClasses,
          isLeaf: false,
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
    case "AgentflowClassDefStatement": {
      const naming = readStyles(source, node.type, node.styles)
      for (const name of node.cssClasses) {
        if (name !== null)
          noteClass(facts, textRead(source, ...name.range), naming)
      }
      break
    }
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
    case "AgentflowVertex":
      if (node.cssClass !== null) {
        giveClass(
          facts,
          trimBlanksAtEnd(textRead(source, ...node.id.range)),
          textRead(source, ...node.cssClass.range),
        )
      }
      break
    case "AgentflowStyleStatement":
      if (readStyles(source, node.type, node.styles).attribute) {
        facts.styledIds.add(textRead(source, ...node.id.range))
      }
      break
    case "AgentflowFlowStatement":
      if (node.name !== null && node.title !== null) {
        facts.targets.push({
          id: subgraphId(source, node.name),
          classes: [],
          writtenInRule: true,
          ownClasses: agentflowFlowClasses,
          isLeaf: false,
          texts: [node.title.range],
        })
      }
      break
    default:
      break
  }
}

/**
 * The id that mermaid.js reads from the name of a subgraph or of a flow: the
 * name without the whitespace at its ends, and the text between the quotes
 * where the name is a string or a markdown string (`"S"`, `" S "`, and
 * `"`S`"` are the id `S`).
 */
export function subgraphId(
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
    case "ErClassDefStatement": {
      const naming = readStyles(source, node.type, node.styles)
      for (const name of node.cssClasses) {
        noteClass(facts, textRead(source, ...name.range), naming)
      }
      break
    }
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
      if (readStyles(source, node.type, node.styles).attribute) {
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
          classes: ["default"],
          writtenInRule: false,
          ownClasses: [],
          isLeaf: false,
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
      if (node.style !== null) {
        noteClass(
          facts,
          textRead(source, ...node.name.range),
          readStyles(source, node.type, [node.style]),
        )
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
        writtenInRule: false,
        ownClasses:
          node.type === "TreemapSection"
            ? treemapSectionClasses
            : treemapLeafClasses,
        isLeaf: node.type === "TreemapLeaf",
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
