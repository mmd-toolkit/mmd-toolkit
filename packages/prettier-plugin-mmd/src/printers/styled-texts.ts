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
 *   `white-space` in lowercase is the property. In a block diagram, a style
 *   that starts with `color:` or `text-align:` is written whole into the
 *   attribute of the label, which CSS reads (see `declaresInLabelStyle`);
 * - the `classDef` is a rule of the style sheet, which CSS reads: a CSS escape,
 *   a comment, the case of the name, and `white-space-collapse` count. The rule
 *   reaches an element that has the class, whether the diagram writes the class
 *   for it or mermaid.js gives it.
 *
 * `style` statements are written into the attribute only. A `classDef` of a
 * block diagram, an agentflow diagram, and a treemap is a rule too; a `classDef`
 * of an ER diagram is not. The elements that a diagram type writes the class
 * to are in `styleReadings` and `StyledTarget`. A `classDef` of a class or a
 * state diagram reaches the runs that formatting collapses only through a rule
 * other than that of its class (see `declaresOutsideItsClass`); the ends of the
 * second description of a state, which formatting leaves out, any `classDef` or
 * `style` of a state diagram can reach (see `declaresWhiteSpaceInStateStyles`).
 */
import type {
  AgentflowName,
  BlockClassDefStatement,
  ClassClassDefStatement,
  ErIdentifier,
  FlowchartLabel,
  Node,
  Range,
  StringLiteral,
  StateClassDefStatement,
} from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"
import {
  declaresInOneRule,
  decodeEntities,
  findWhiteSpaceDeclarations,
  isDirectlyInRuleOfText,
  withoutFirstSemicolon,
} from "./css-reading.ts"
import type { Source } from "./source.ts"
import { settingsSelectDagre } from "./settings.ts"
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
   * Whether a version that counts writes the rules of every statement as one
   * text and compiles it with stylis, as 11.7.0 and 11.8.1 do (see
   * `CssReading`). The others insert each rule into a style sheet on its own,
   * and every statement is read on its own in them.
   */
  readonly compilesOneSheet: boolean
}

/** What a kind of statement that gives styles to CSS does with its styles. */
interface StyleReading {
  /** How the statement is read as a rule of the style sheet; absent where it adds none. */
  readonly rule?: RuleReading
}

/**
 * The statements whose styles are followed to the texts of the class or the id
 * that they name, with how each is read as a rule.
 * `tests/style-statements.test.ts` places every statement that gives styles.
 */
const styleReadings = {
  BlockClassDefStatement: {
    rule: { trims: true, dropsFirstSemicolon: true, compilesOneSheet: true },
  },
  BlockStyleStatement: {},
  AgentflowClassDefStatement: {
    rule: {
      trims: false,
      dropsFirstSemicolon: false,
      compilesOneSheet: false,
    },
  },
  AgentflowStyleStatement: {},
  ErClassDefStatement: {},
  ErStyleStatement: {},
  TreemapClassDefStatement: {
    rule: {
      trims: true,
      dropsFirstSemicolon: false,
      compilesOneSheet: true,
    },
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
  "root",
]
// The elements that hold a flow have the class `nodes` only where the diagram
// is drawn with dagre.
const agentflowDagreFlowClasses = [...agentflowFlowClasses, "nodes"]
const treemapSectionClasses = ["treemapSection"]
const treemapLeafClasses = ["treemapNode", "treemapLeafGroup"]

/** A node that has texts which a style can reach, and what reaches them. */
interface StyledTarget {
  /** The id that `class` and `style` statements name it by; null where none can. */
  readonly id: string | null
  /**
   * Whether the styles that a `style` of its id writes on its element reach its
   * texts: not those of a block arrow, which are on the arrow, not on the label.
   */
  readonly isReachedByElementStyles: boolean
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

/** A statement that adds a rule to the style sheet. */
interface RuleStatement {
  /** The classes that the rule is written for. */
  readonly classes: readonly string[]
  /** Its styles as the declarations of the rule (see `readAsRule`). */
  readonly declarations: string
}

/** The statements that decide which targets the styles reach. */
interface StyleFacts {
  /** The names of the classes whose `classDef` names the property in an attribute. */
  readonly attributeClasses: Set<string>
  /**
   * The statements that add a rule to the style sheet, in the order that they
   * are written, by how they are read.
   */
  readonly ruleStatements: Map<RuleReading, RuleStatement[]>
  /** The classes that statements give to an id (`class A k`, `A:::k`). */
  readonly classesById: Map<string, Set<string>>
  /** The ids that a `style` naming the property is written for. */
  readonly styledIds: Set<string>
  /** The ids of a block diagram that a `style` declaring it for the label is written for. */
  readonly labelStyledIds: Set<string>
  readonly targets: StyledTarget[]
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
 *   `default`, or of a class that mermaid.js gives, and by a `style` of its id:
 *   a style of the label (`color:…`, `text-align:…`) that declares it, or, but
 *   for a block arrow, a style that names the property;
 * - the title of a flow of an agentflow diagram, by a `classDef` of its class,
 *   written with `class` or with `:::` after the id, or of a class that
 *   mermaid.js gives, and by a `style` of its id;
 * - the type of an attribute of an entity of an ER diagram, by a `classDef` of
 *   its class or of `default`, and by a `style` of its id;
 * - the name of a section and of a leaf of a treemap, by a `classDef` of the
 *   class that `:::` writes, and by a `classDef` of a class that mermaid.js
 *   gives.
 *
 * A `classDef` of a block, class, or state diagram or of a treemap that
 * declares the property in a rule other than that of its class reaches every
 * text (see `declaresOutsideItsClass`). No other statement of the diagram types
 * that have them reaches a text that formatting collapses; the ends of the
 * second description of a state are decided by
 * `declaresWhiteSpaceInStateStyles`.
 */
export function findStyledTexts(source: Source): StyledTexts {
  let found = styledTextsBySource.get(source)
  if (found === undefined) {
    const facts: StyleFacts = {
      attributeClasses: new Set(),
      ruleStatements: new Map(),
      classesById: new Map(),
      styledIds: new Set(),
      labelStyledIds: new Set(),
      targets: [],
    }
    let outside = false
    traverseNodes(source.root, {
      enterNode(node) {
        outside ||= declaresOutsideItsClass(source, node)
        collectBlockStyles(source, node, facts)
        collectAgentflowStyles(source, node, facts)
        collectErStyles(source, node, facts)
        collectTreemapStyles(source, node, facts)
      },
      leaveNode() {
        // The statements are read on the way down.
      },
    })
    const rules = readRules(facts.ruleStatements)
    found = {
      texts: facts.targets
        .filter((target) => isReachedByStyles(target, facts, rules))
        .flatMap((target) => target.texts)
        .sort((a, b) => a[0] - b[0]),
      everywhere: outside || rules.everywhere,
    }
    styledTextsBySource.set(source, found)
  }
  return found
}

/**
 * Whether the node is a `classDef` that declares the property in a rule other
 * than that of its class: one nested in it, or after a `}` that closes it
 * (which some of the versions that count accept), whose selector can select
 * elements that the class does not name, as `:is(& , p)` selects every `p`.
 * Where the selector reaches is not read (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). mermaid.js rejects the `{` of
 * such a rule in a `classDef` of a flowchart, an agentflow diagram, and an ER
 * diagram.
 */
function declaresOutsideItsClass(source: Source, node: Node): boolean {
  let declarations: string
  switch (node.type) {
    case "BlockClassDefStatement":
    case "ClassClassDefStatement":
    case "StateClassDefStatement":
      declarations = readClassDef(source, node)
      break
    case "TreemapClassDefStatement":
      declarations = readAsRule(
        source,
        [node.style],
        styleReadings.TreemapClassDefStatement.rule,
      )
      break
    default:
      return false
  }
  return findWhiteSpaceDeclarations(`${declarations} ;`, {
    startsIn: "rule",
    readsStylisComments: true,
  }).some((place) => !isDirectlyInRuleOfText(place))
}

/** Whether a `classDef` or a `style` of a target gives it the property. */
function isReachedByStyles(
  target: StyledTarget,
  facts: StyleFacts,
  rules: ReadRules,
): boolean {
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
        (target.writtenInRule && rules.classes.has(name)),
    ) ||
    target.ownClasses.some((name) => rules.classes.has(name)) ||
    (target.isLeaf && isReachedThroughLeafNumber(target, rules)) ||
    (target.id !== null &&
      (facts.labelStyledIds.has(target.id) ||
        (target.isReachedByElementStyles && facts.styledIds.has(target.id))))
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
  rules: ReadRules,
): boolean {
  const names = [...rules.classes]
  if (target.classes.length === 0) {
    return names.some((name) => isClassOfLeafNumber(name, "x"))
  }
  return (
    names.some((name) => isClassOfLeafNumber(name, "")) ||
    target.classes.some((name) => rules.classes.has(`${name}x`))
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

const stateWhiteSpaceBySource = new WeakMap<Source, boolean>()

/**
 * Whether a `classDef` or a `style` statement of a state diagram holds a style
 * that names `white-space` in lowercase, whatever its value, or that declares
 * `white-space` or `white-space-collapse` with a value that can keep the runs
 * (see `keepsRuns` of `css-reading.ts`). Which states it reaches is not read:
 * mermaid.js gives the elements of a state classes of its own, which a
 * `classDef` can name (docs/state.md, Aliases).
 */
export function declaresWhiteSpaceInStateStyles(source: Source): boolean {
  let found = stateWhiteSpaceBySource.get(source)
  if (found === undefined) {
    let declares = false
    traverseNodes(source.root, {
      enterNode(node) {
        if (
          node.type === "StateClassDefStatement" ||
          node.type === "StateStyleStatement"
        ) {
          declares ||=
            namesPropertyInAttributeOf(source, node.styles) ||
            declaresInOneRule(
              readAsRule(source, node.styles, {
                trims: false,
                dropsFirstSemicolon: false,
                compilesOneSheet: false,
              }),
            )
        }
      },
      leaveNode() {
        // The statements are read on the way down.
      },
    })
    found = declares
    stateWhiteSpaceBySource.set(source, found)
  }
  return found
}

/** Records that the statements give the class to the id. */
function giveClass(facts: StyleFacts, id: string, name: string): void {
  const names = facts.classesById.get(id) ?? new Set<string>()
  names.add(name)
  facts.classesById.set(id, names)
}

/**
 * Records what the styles of a `classDef` name for its classes, in the two ways
 * that a text is reached (see `styleReadings`). The styles are the parts of the
 * rest of the line that mermaid.js reads one by one.
 */
function noteClasses(
  facts: StyleFacts,
  source: Source,
  statement: keyof typeof styleReadings,
  classes: readonly string[],
  styles: readonly (Node | null)[],
): void {
  if (namesPropertyInAttributeOf(source, styles)) {
    for (const name of classes) facts.attributeClasses.add(name)
  }
  const { rule }: StyleReading = styleReadings[statement]
  if (rule !== undefined) {
    const statements = facts.ruleStatements.get(rule) ?? []
    statements.push({ classes, declarations: readAsRule(source, styles, rule) })
    facts.ruleStatements.set(rule, statements)
  }
}

/** What the rules of the statements declare. */
interface ReadRules {
  /** The classes whose rule declares the property. */
  readonly classes: ReadonlySet<string>
  /**
   * Whether a rule that no statement writes for a class declares it: the rule
   * that a `}` in a style starts after it has closed its own. Its selector is
   * not read, so it reaches every text.
   */
  readonly everywhere: boolean
}

/**
 * Where the rules of the statements declare the property. mermaid.js writes
 * two rules for each statement, in the order that the statements are written,
 * with the same styles in both: one for the elements that have the class
 * (`.k>*`) and one for the `span` in them (`.k span`). The versions that count
 * write them in two ways (`RuleReading.compilesOneSheet`), and a declaration
 * stands for the class where either way finds it:
 *
 * - As one style sheet, which stylis compiles. A comment, a string, or a
 *   parenthesis that a style leaves open takes what follows it up to where it
 *   closes, the second rule and the statements after it included, so the rules
 *   are read as that style sheet. A declaration that stands in the rule of the
 *   elements only, as the ones that follow a string that a style opens and that
 *   the second rule closes, was drawn the same with a run and with one space
 *   (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 *   same), and does not count. One in the rule of the `span`s declares the
 *   property for the class, and one in a rule that a `}` in a style starts,
 *   with a selector of its own that is not read, for every text.
 * - One rule at a time, each inserted into a style sheet on its own. What a
 *   style leaves open ends with its rule, so the declarations before it stand
 *   and the statements after it are read as written (`declaresInOneRule`).
 *   Both rules hold the same declarations, so the one in the rule of the
 *   `span`s declares the property for the class.
 */
function readRules(
  ruleStatements: ReadonlyMap<RuleReading, readonly RuleStatement[]>,
): ReadRules {
  const classes = new Set<string>()
  let everywhere = false
  for (const [reading, statements] of ruleStatements) {
    for (const statement of statements) {
      if (declaresInOneRule(statement.declarations)) {
        for (const name of statement.classes) classes.add(name)
      }
    }
    if (!reading.compilesOneSheet) continue
    let sheet = ""
    // Where each block of a statement opens; null for the rule of the elements.
    const blocks = new Map<number, RuleStatement | null>()
    for (const statement of statements) {
      for (const owner of [null, statement]) {
        blocks.set(sheet.length, owner)
        sheet += `{${statement.declarations} ;}`
      }
    }
    for (const place of findWhiteSpaceDeclarations(sheet, {
      startsIn: "sheet",
      readsStylisComments: true,
    })) {
      const opening = place.findLast((offset) => blocks.has(offset))
      if (opening === undefined) {
        everywhere = true
      } else {
        for (const name of blocks.get(opening)?.classes ?? []) classes.add(name)
      }
    }
  }
  return { classes, everywhere }
}

/** Whether a style of the statement names the property in the attribute of an element. */
function namesPropertyInAttributeOf(
  source: Source,
  styles: readonly (Node | null)[],
): boolean {
  return styles.some(
    (style) =>
      style !== null &&
      splitAtCommas(textRead(source, ...style.range)).some(
        namesPropertyInAttribute,
      ),
  )
}

/**
 * Whether the styles of the statement that mermaid.js puts in the style of the
 * label of a block, those that start with `color:` or `text-align:`, declare
 * `white-space`. It joins them with `;` into one attribute that CSS reads, so
 * `color:red;white-space:pre` declares it, though the key of that style is
 * `color`.
 */
function declaresInLabelStyle(
  source: Source,
  styles: readonly (Node | null)[],
): boolean {
  const labelStyle = styles
    .filter((style) => style !== null)
    .flatMap((style) => splitAtCommas(textRead(source, ...style.range)))
    .filter(
      (style) => style.startsWith("color:") || style.startsWith("text-align:"),
    )
    .join(";")
  return (
    findWhiteSpaceDeclarations(decodeEntities(labelStyle), {
      startsIn: "rule",
      readsStylisComments: false,
    }).length > 0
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

/**
 * The styles of a `classDef` of a block, class, or state diagram as the
 * declarations of the rule that mermaid.js adds to the style sheet (see
 * `readAsRule`). A block and a state diagram trim each style and drop its first
 * `;`; a class diagram rejects a `;` there.
 */
export function readClassDef(
  source: Source,
  statement:
    BlockClassDefStatement | ClassClassDefStatement | StateClassDefStatement,
): string {
  return readAsRule(
    source,
    statement.styles,
    styleReadings.BlockClassDefStatement.rule,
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
      noteClasses(
        facts,
        source,
        node.type,
        [textRead(source, ...node.name.range)],
        node.styles,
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
    case "BlockStyleStatement": {
      const id = trimBlanksAtEnd(textRead(source, ...node.id.range))
      if (namesPropertyInAttributeOf(source, node.styles)) {
        facts.styledIds.add(id)
      }
      if (declaresInLabelStyle(source, node.styles)) {
        facts.labelStyledIds.add(id)
      }
      break
    }
    case "BlockNode":
      if (
        node.shape?.type === "BlockShape" ||
        node.shape?.type === "BlockArrowShape"
      ) {
        facts.targets.push({
          id: trimBlanksAtEnd(textRead(source, ...node.id.range)),
          classes: [],
          writtenInRule: true,
          ownClasses: blockShapeClasses,
          isReachedByElementStyles: node.shape.type === "BlockShape",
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
    case "AgentflowClassDefStatement":
      noteClasses(
        facts,
        source,
        node.type,
        node.cssClasses.flatMap((name) =>
          name === null ? [] : [textRead(source, ...name.range)],
        ),
        node.styles,
      )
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
      if (namesPropertyInAttributeOf(source, node.styles)) {
        facts.styledIds.add(textRead(source, ...node.id.range))
      }
      break
    case "AgentflowFlowStatement":
      if (node.name !== null && node.title !== null) {
        facts.targets.push({
          id: subgraphId(source, node.name),
          classes: [],
          writtenInRule: true,
          ownClasses: settingsSelectDagre(source, "agentflow")
            ? agentflowDagreFlowClasses
            : agentflowFlowClasses,
          isReachedByElementStyles: true,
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
    case "ErClassDefStatement":
      noteClasses(
        facts,
        source,
        node.type,
        node.cssClasses.map((name) => textRead(source, ...name.range)),
        node.styles,
      )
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
      if (namesPropertyInAttributeOf(source, node.styles)) {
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
          isReachedByElementStyles: true,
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
        noteClasses(
          facts,
          source,
          node.type,
          [textRead(source, ...node.name.range)],
          [node.style],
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
        isReachedByElementStyles: false,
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
