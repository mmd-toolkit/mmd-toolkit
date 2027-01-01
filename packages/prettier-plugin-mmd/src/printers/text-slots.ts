import type {
  C4BoundaryKeyword,
  C4ElementKeyword,
  C4RelationshipKeyword,
  C4UpdateKeyword,
} from "@mmd-toolkit/ast"
import type { TextSlots } from "./text-runs.ts"

/**
 * The fields that hold a text whose runs of spaces and tabs the formatter
 * prints as one space, by the type of the node that has the field
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same). The names that other statements refer to are left out: two names that
 * differ by a run are two things. So is an `accTitle` that the browser shows as
 * a tooltip with its runs, and a text whose runs some version draws once it
 * wraps (see `endTextSlots` and `keptTextSlots`). The accessibility texts are
 * in `accessibilityTextSlots`. A type belongs to one diagram type.
 */
export const textSlots: TextSlots = {
  // class
  ClassNamespaceStatement: ["label"],
  // state
  StateClassStatement: ["cssClass"],
  // er
  ErAttribute: ["dataType"],
  // gitGraph
  GitgraphTagOption: ["value"],
  // cynefin
  CynefinTransitionStatement: ["label"],
  // sequence
  SequenceBoxStatement: ["text"],
  SequenceText: ["value"],
  SequenceTitleStatement: ["value"],
  // gantt
  GanttTitleStatement: ["value"],
  // journey
  JourneyTitleStatement: ["value"],
  // pie
  PieTitleStatement: ["value"],
  // quadrant
  QuadrantAxisStatement: ["start", "end"],
  QuadrantPointStatement: ["name"],
  QuadrantQuadrantStatement: ["text"],
  QuadrantTitleStatement: ["value"],
  // xychart
  XychartTitleStatement: ["value"],
  // sankey
  SankeyLinkStatement: ["value"],
  // venn
  VennSubsetStatement: ["label"],
  VennTextStatement: ["label"],
  VennTitleStatement: ["value"],
  // block
  BlockClassStatement: ["cssClass"],
  BlockShape: ["label"],
  BlockArrowShape: ["label"],
  // architecture
  ArchitectureGroupStatement: ["title"],
  ArchitectureServiceStatement: ["icon", "title"],
  // ishikawa
  IshikawaNode: ["text"],
  // packet
  PacketRangeBlockStatement: ["label"],
  PacketRelativeBlockStatement: ["label"],
  PacketSingleBlockStatement: ["label"],
  // radar
  RadarAxis: ["label"],
  RadarCurve: ["label"],
  // railroad
  RailroadExpressionMember: ["expression"],
  RailroadRule: ["definition"],
  RailroadTerminalCall: ["value"],
  // treemap
  TreemapLeaf: ["name"],
  TreemapSection: ["name"],
  // wardley
  WardleyArrow: ["label"],
  WardleyLinkStatement: ["label"],
  // cynefin
  CynefinDomainItem: ["label"],
  // the titles of the other diagram types
  // C4 draws the accessibility title as a text of the figure, not only as the
  // title of the SVG.
  C4AccTitleStatement: ["value"],
  C4TitleStatement: ["value"],
  TimelineTitleStatement: ["value"],
}

/**
 * The fields of the accessibility statements (`accDescr`) that hold a text
 * whose runs of spaces and tabs the formatter prints as one space, like those of
 * `textSlots`. mermaid.js draws no element for such a text: the browser computes
 * the accessible description of the figure from it, and drops the whitespace at
 * its ends and collapses its runs whatever style or setting a diagram has, so
 * that a style that keeps the runs of a label, and a setting that does, reach
 * none of them (docs/compatibility.md, Runs of whitespace in a text that are
 * drawn the same).
 */
export const accessibilityTextSlots: TextSlots = {
  AgentflowAccDescrBlockStatement: ["value"],
  AgentflowAccDescrStatement: ["value"],
  ArchitectureAccDescrBlockStatement: ["value"],
  ArchitectureAccDescrStatement: ["value"],
  ArchitectureAccTitleStatement: ["value"],
  C4AccDescrBlockStatement: ["value"],
  C4AccDescrStatement: ["value"],
  C4AccDescriptionStatement: ["value"],
  ClassAccDescrBlockStatement: ["value"],
  ClassAccDescrStatement: ["value"],
  CynefinAccDescrBlockStatement: ["value"],
  CynefinAccDescrStatement: ["value"],
  CynefinAccTitleStatement: ["value"],
  ErAccDescrBlockStatement: ["value"],
  ErAccDescrStatement: ["value"],
  FlowchartAccDescrBlockStatement: ["value"],
  FlowchartAccDescrStatement: ["value"],
  GanttAccDescrBlockStatement: ["value"],
  GanttAccDescrStatement: ["value"],
  GitgraphAccDescrBlockStatement: ["value"],
  GitgraphAccDescrStatement: ["value"],
  InfoAccDescrBlockStatement: ["value"],
  InfoAccDescrStatement: ["value"],
  InfoAccTitleStatement: ["value"],
  JourneyAccDescrBlockStatement: ["value"],
  JourneyAccDescrStatement: ["value"],
  PacketAccDescrBlockStatement: ["value"],
  PacketAccDescrStatement: ["value"],
  PacketAccTitleStatement: ["value"],
  PieAccDescrBlockStatement: ["value"],
  PieAccDescrStatement: ["value"],
  QuadrantAccDescrBlockStatement: ["value"],
  QuadrantAccDescrStatement: ["value"],
  RadarAccDescrBlockStatement: ["value"],
  RadarAccDescrStatement: ["value"],
  RadarAccTitleStatement: ["value"],
  RailroadAccDescrBlockStatement: ["value"],
  RailroadAccDescrStatement: ["value"],
  RailroadAccTitleStatement: ["value"],
  RequirementAccDescrBlockStatement: ["value"],
  RequirementAccDescrStatement: ["value"],
  SequenceAccDescrBlockStatement: ["value"],
  SequenceAccDescrStatement: ["value"],
  StateAccDescrBlockStatement: ["value"],
  StateAccDescrStatement: ["value"],
  TimelineAccDescrBlockStatement: ["value"],
  TimelineAccDescrStatement: ["value"],
  TimelineAccTitleStatement: ["value"],
  TreemapAccDescrBlockStatement: ["value"],
  TreemapAccDescrStatement: ["value"],
  TreemapAccTitleStatement: ["value"],
  TreeviewAccDescrBlockStatement: ["value"],
  TreeviewAccDescrStatement: ["value"],
  TreeviewAccTitleStatement: ["value"],
  UsecaseAccDescrBlockStatement: ["value"],
  UsecaseAccDescrStatement: ["value"],
  WardleyAccDescrBlockStatement: ["value"],
  WardleyAccDescrStatement: ["value"],
  WardleyAccTitleStatement: ["value"],
  XychartAccDescrBlockStatement: ["value"],
  XychartAccDescrStatement: ["value"],
}

/**
 * The fields, beside those of `textSlots` and `accessibilityTextSlots`, of the
 * texts in which one space is printed for the spaces and tabs before a directive
 * that a U+2028 or a U+2029 cuts (docs/compatibility.md, Directives that hold a
 * line break or a semicolon): the titles whose runs their own layout prints, and
 * the texts whose other runs stay as written.
 */
export const cutDirectiveTextSlots: TextSlots = {
  ArchitectureTitleStatement: ["value"],
  CynefinTitleStatement: ["value"],
  GanttAxisFormatStatement: ["value"],
  GitgraphTitleStatement: ["value"],
  InfoTitleStatement: ["value"],
  PacketTitleStatement: ["value"],
  RadarTitleStatement: ["value"],
  RailroadTitleStatement: ["value"],
  StateAliasDefinitionStatement: ["secondDescription"],
  TimelineEventStatement: ["events"],
  TimelinePeriodStatement: ["period", "events"],
  TreemapTitleStatement: ["value"],
  TreeviewTitleStatement: ["value"],
  WardleyTitleStatement: ["value"],
}

/**
 * The fields of the texts that no declared `white-space` reaches, since a run
 * in them is drawn the same as one space, and whose runs of spaces and tabs the
 * formatter prints as one space whatever the settings declare (docs/
 * compatibility.md, Runs of whitespace in a text that are drawn the same). The
 * title of a radar chart, a packet diagram, a treemap, a Wardley map, a cynefin
 * diagram, and a gitGraph is read with each run as one space, so that the Db
 * holds one space. The title of an architecture diagram, a treeView, an info
 * diagram, and a railroad diagram is not in the Db, and nothing draws it. The
 * label of a link and the label of a flow arrow of a Wardley map are drawn the
 * same with a run and with one space. The renderer of a Wardley map removes the
 * style that holds the declarations, so the names of its accelerators,
 * deaccelerators, and evolution stages are not reached either. So are the label
 * of a group and of a service of an architecture diagram, which mermaid.js
 * draws word by word, the label of a `set` and of a `union` of a Venn diagram,
 * and the class name of a block diagram and of a `class` statement of a state
 * diagram, which mermaid.js only writes into the
 * `class` attribute of an element. So are the texts of the blocks of a sequence
 * diagram (`loop`, `opt`, `break`, `alt` and `else`, `par` and `and`,
 * `critical` and `option`), but for a run of tabs alone between two characters,
 * which the printer keeps because the text wraps (see `wrappedTextSlots`), and
 * the color of a `rect`, which mermaid.js writes into the `fill` attribute of
 * its rectangle, while its messages, notes, boxes, and aliases are not, and the
 * text of its `link` and `links` statements is not either, since mermaid.js
 * writes it into the `href` of a link. The value of a link of a sankey diagram
 * is not either, since mermaid.js draws the number that it reads in the value.
 * The title of a pie chart is no such text, since 10.9.8 draws its runs. A
 * field that `textSlots` lists keeps the collapse of its runs, and a field that
 * it does not list has no other effect.
 */
export const unreachedTextSlots: TextSlots = {
  ArchitectureGroupStatement: ["title"],
  ArchitectureServiceStatement: ["title"],
  ArchitectureTitleStatement: ["value"],
  BlockClassStatement: ["cssClass"],
  CynefinTitleStatement: ["value"],
  GitgraphTitleStatement: ["value"],
  InfoTitleStatement: ["value"],
  PacketTitleStatement: ["value"],
  RadarTitleStatement: ["value"],
  RailroadTitleStatement: ["value"],
  SankeyLinkStatement: ["value"],
  SequenceBreakStatement: ["text"],
  SequenceLoopStatement: ["text"],
  SequenceOptStatement: ["text"],
  SequenceRectStatement: ["color"],
  SequenceSection: ["text"],
  StateClassStatement: ["cssClass"],
  TreemapTitleStatement: ["value"],
  TreeviewTitleStatement: ["value"],
  VennSubsetStatement: ["label"],
  WardleyAcceleratorStatement: ["name"],
  WardleyArrow: ["label"],
  WardleyDeacceleratorStatement: ["name"],
  WardleyEvolutionStage: ["name", "secondName"],
  WardleyLinkStatement: ["label"],
  WardleyTitleStatement: ["value"],
}

/**
 * The tags of a text that keep its runs: a tag of one of `names`, and, with
 * `whiteSpace`, a tag that declares `white-space`. `html` tells that
 * mermaid.js draws the text as HTML, so that an attribute value of a tag can be
 * the target of a link or the text of a tooltip.
 */
export interface KeepingTags {
  readonly names: readonly string[]
  readonly styleAttribute: boolean
  readonly html: boolean
}

/** The tags that keep the runs of a label that is drawn as HTML. */
const labelTags: KeepingTags = {
  names: ["pre", "textarea"],
  styleAttribute: true,
  html: true,
}

/**
 * The tags that keep the runs of a text icon and of a text with a formula,
 * where some version that counts keeps the other tags of preformatted text too.
 */
export const preformattedTags: KeepingTags = {
  names: ["pre", "textarea", "listing", "xmp", "plaintext"],
  styleAttribute: true,
  html: true,
}

/**
 * The tag that keeps the runs beside it in a text that mermaid.js draws as SVG
 * text and breaks at `<br>`.
 */
const lineBreakTags: KeepingTags = {
  names: ["br"],
  styleAttribute: false,
  html: false,
}

type TagSlots = Readonly<Record<string, Readonly<Record<string, KeepingTags>>>>

/**
 * The fields, by the type of the node that has the field, whose texts some tag
 * keeps runs in, with those tags (docs/compatibility.md, Runs of whitespace in
 * a text that are drawn the same). The titles of a subgraph of a flowchart and
 * of a flow of an agentflow diagram are such labels too (see
 * `collectSubgraphTexts`).
 */
export const tagTextSlots: TagSlots = {
  ArchitectureGroupStatement: { title: lineBreakTags },
  ArchitectureServiceStatement: {
    icon: preformattedTags,
    title: lineBreakTags,
  },
  BlockArrowShape: { label: labelTags },
  BlockShape: { label: labelTags },
  ClassNamespaceStatement: { label: labelTags },
}

/**
 * The fields whose texts mermaid.js draws as HTML where they hold a `$$…$$`
 * formula, with the tags that keep runs then: the text of a message and of a
 * note of a sequence diagram, and the name after `as`.
 */
export const formulaTextSlots: TagSlots = {
  SequenceMessageStatement: { text: preformattedTags },
  SequenceNoteStatement: { text: preformattedTags },
  SequenceParticipantStatement: { alias: preformattedTags },
}

/** The tags that keep the runs of the title of a subgraph or of a flow. */
export const subgraphTitleTags: KeepingTags = labelTags

/**
 * The diagram types whose texts all are reached by a declaration of
 * `white-space` that stands directly in the rule of the figure, as
 * `"fontFamily": "arial; white-space: pre"` writes it: a text inherits the
 * property unless mermaid.js gives it one of its own. Some version that counts
 * draws a run in a text of these types, and every version draws a run in the
 * text of the other types as one space, but for the texts of
 * `inheritingTextSlots` (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same).
 */
export const inheritingDiagrams: ReadonlySet<string> = new Set([
  "gantt",
  "ishikawa",
  "pie",
])

/**
 * The fields of a diagram type that `inheritingDiagrams` does not list whose
 * text a declaration of `white-space` directly in the rule of the figure
 * reaches: the text icon of an architecture service, whose labels are drawn word
 * by word with no run in them, and the title of a Venn diagram, into whose rule
 * mermaid.js writes `fontFamily`.
 */
export const inheritingTextSlots: TextSlots = {
  ArchitectureServiceStatement: ["icon"],
  VennTitleStatement: ["value"],
}

/**
 * The fields of a text whose runs between words stay, since some version of
 * mermaid.js draws them once the text wraps, and whose runs at the ends are
 * printed as one space, since none draws them (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same). The title of a subgraph of a
 * flowchart is such a text too (see `collectSubgraphTexts`). The runs at the
 * ends of the name of a class attribute stay where a declared `white-space`
 * reaches it, since 10.9.8 draws the gap after the visibility mark then.
 */
export const endTextSlots: TextSlots = {
  // class
  ClassAttribute: ["name"],
  ClassMethod: ["name"],
}

/**
 * The fields of a text whose runs stay as written, those at its ends too, since
 * some version of mermaid.js draws them once the text wraps, and which
 * mermaid.js draws the same with and without quotes (docs/requirement.md,
 * Fields): a decision about its quotes reads each run as one space.
 */
export const keptTextSlots: TextSlots = {
  // requirement
  RequirementElementField: ["value"],
  RequirementValueField: ["value"],
}

/**
 * The fields of the statements of a sequence diagram whose text mermaid.js
 * always wraps: the text of a block and of each of its sections, whatever a
 * `wrap:` or a `nowrap:` and the settings say. mermaid.js breaks a text that
 * wraps at the spaces and reads a run of tabs alone as part of a word, so that
 * the tabs decide where a long word is cut: the runs of tabs alone stay as
 * written, and every other run is printed as one space (docs/compatibility.md,
 * Runs of whitespace in a text that are drawn the same).
 */
export const wrappedTextSlots: TextSlots = {
  SequenceBreakStatement: ["text"],
  SequenceLoopStatement: ["text"],
  SequenceOptStatement: ["text"],
  SequenceSection: ["text"],
}

/**
 * The fields of the statements of a sequence diagram whose text mermaid.js
 * wraps where it starts with `wrap:`, and where it starts with neither prefix
 * and the settings make it wrap (see `settingsEnableWrap`): the text of a
 * message and of a note, and the description after `as`. The text of a `box`
 * is read from its own node (see `canWrapText`). The runs of tabs alone in a
 * text that can wrap stay, as in `wrappedTextSlots`.
 */
export const wrappableTextSlots: TextSlots = {
  SequenceMessageStatement: ["text"],
  SequenceNoteStatement: ["text"],
  SequenceParticipantStatement: ["alias"],
}

/**
 * The fields of the texts of `accessibilityTextSlots` in which a tab that
 * stands alone stays: mermaid.js reads each run of two or more spaces and tabs
 * as one space, but keeps a single tab, and these diagram types write the
 * accessibility title into the `title` element of the SVG, which the browser
 * shows as a tooltip.
 */
export const singleTabTextSlots: TextSlots = {
  ArchitectureAccTitleStatement: ["value"],
  CynefinAccTitleStatement: ["value"],
  PacketAccTitleStatement: ["value"],
  RadarAccTitleStatement: ["value"],
  RailroadAccTitleStatement: ["value"],
  TreemapAccTitleStatement: ["value"],
  TreeviewAccTitleStatement: ["value"],
  WardleyAccTitleStatement: ["value"],
}

/**
 * The fields of `textSlots` whose words mermaid.js separates at spaces alone:
 * the class names of a `class` statement of a state diagram, which 11.7.0 and
 * later split at each space to find their `classDef`.
 */
export const spaceSplitTextSlots: TextSlots = {
  StateClassStatement: ["cssClass"],
}

/**
 * The fields of the statements of a sequence diagram whose text mermaid.js
 * reads as a link: the name of the link and its URL, which it keeps with the
 * whitespace inside them (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same). The runs outside the name and the URL are printed
 * as one space.
 */
export const linkTextSlots: TextSlots = {
  SequenceLinkStatement: ["text"],
}

/**
 * The fields of the statements of a sequence diagram whose text mermaid.js
 * reads as JSON: the strings of the JSON are the keys and the values of the
 * links, and the keys and the values of the properties, which it keeps with the
 * whitespace inside them (docs/compatibility.md, Runs of whitespace in a text
 * that are drawn the same). Every closed string of the text stays as written,
 * a key as well as a value. The runs outside the strings are printed as one
 * space.
 */
export const jsonTextSlots: TextSlots = {
  SequenceLinksStatement: ["text"],
  SequencePropertiesStatement: ["text"],
}

/**
 * The fields of the statements of a sequence diagram whose text mermaid.js
 * reads as the `id` of an element of the page, which the browser compares as
 * written: the text of a `details` statement. Every run inside it stays as
 * written (docs/compatibility.md, Runs of whitespace in a text that are drawn
 * the same).
 */
export const elementIdTextSlots: TextSlots = {
  SequenceDetailsStatement: ["text"],
}

/**
 * The fields where a text of spaces and tabs only is printed as one space: the
 * grammar rejects the empty text there, and mermaid.js reads the same empty
 * text for any number of them (docs/compatibility.md, Runs of whitespace in a
 * text that are drawn the same).
 */
export const blankTextSlots: TextSlots = {
  KanbanClassStatement: ["cssClass"],
  KanbanIconStatement: ["icon"],
  MindmapClassStatement: ["cssClass"],
  MindmapIconStatement: ["icon"],
  MindmapShape: ["label"],
}

/**
 * The fields of `textSlots` and `blankTextSlots` whose text mermaid.js writes
 * whole into the `class` attribute of an element (the icon of a mindmap node
 * in 10.9.8 and 11.7.0 only). Where the CSS of the diagram can read that
 * attribute (`canReadClassAttribute`), the whitespace inside the text stays as
 * written. The class and the icon of a kanban card are left out: neither
 * appears in the SVG (docs/compatibility.md, Class texts that CSS can read).
 */
export const classAttributeSlots: TextSlots = {
  BlockClassStatement: ["cssClass"],
  MindmapClassStatement: ["cssClass"],
  MindmapIconStatement: ["icon"],
  StateClassStatement: ["cssClass"],
}

const c4PersonOrSystem = ["alias", "label", "descr"]
const c4Container = ["alias", "label", "techn", "descr"]
const c4Boundary = ["alias", "label", "type"]
// mermaid.js puts the type of these three boundaries in before the third
// argument, so the third argument that is written is the tags.
const c4FixedBoundary = ["alias", "label", "tags"]
const c4Node = ["alias", "label", "type", "descr"]
const c4Relationship = ["from", "to", "label", "techn", "descr"]

/**
 * What each argument of a C4 statement is, by keyword and in the order of the
 * arguments: mermaid.js reads an argument by its place, whichever of the
 * arguments before it are named (docs/c4.md, Argument forms). Of an update
 * statement only the names it refers to are listed, since the other arguments
 * set a style.
 */
export const c4ArgumentFields: Readonly<
  Record<
    | C4BoundaryKeyword
    | C4ElementKeyword
    | C4RelationshipKeyword
    | C4UpdateKeyword,
    readonly string[]
  >
> = {
  Person: c4PersonOrSystem,
  Person_Ext: c4PersonOrSystem,
  System: c4PersonOrSystem,
  SystemDb: c4PersonOrSystem,
  SystemQueue: c4PersonOrSystem,
  System_Ext: c4PersonOrSystem,
  SystemDb_Ext: c4PersonOrSystem,
  SystemQueue_Ext: c4PersonOrSystem,
  Container: c4Container,
  ContainerDb: c4Container,
  ContainerQueue: c4Container,
  Container_Ext: c4Container,
  ContainerDb_Ext: c4Container,
  ContainerQueue_Ext: c4Container,
  Component: c4Container,
  ComponentDb: c4Container,
  ComponentQueue: c4Container,
  Component_Ext: c4Container,
  ComponentDb_Ext: c4Container,
  ComponentQueue_Ext: c4Container,
  Boundary: c4Boundary,
  Enterprise_Boundary: c4FixedBoundary,
  System_Boundary: c4FixedBoundary,
  Container_Boundary: c4FixedBoundary,
  Deployment_Node: c4Node,
  Node: c4Node,
  Node_L: c4Node,
  Node_R: c4Node,
  Rel: c4Relationship,
  BiRel: c4Relationship,
  Rel_U: c4Relationship,
  Rel_Up: c4Relationship,
  Rel_D: c4Relationship,
  Rel_Down: c4Relationship,
  Rel_L: c4Relationship,
  Rel_Left: c4Relationship,
  Rel_R: c4Relationship,
  Rel_Right: c4Relationship,
  Rel_Back: c4Relationship,
  RelIndex: ["index", "from", "to", "label", "techn", "descr"],
  UpdateElementStyle: ["alias"],
  UpdateRelStyle: ["from", "to"],
  UpdateLayoutConfig: [],
}

/**
 * The arguments of a C4 statement that are names, which other statements refer
 * to: the alias of an element or a boundary, and the two ends of a
 * relationship.
 */
export const c4NameFields: ReadonlySet<string> = new Set([
  "alias",
  "from",
  "to",
])

/**
 * The arguments of a C4 statement that are texts, written as a string or
 * bare.
 */
export const c4TextFields: ReadonlySet<string> = new Set([
  "label",
  "techn",
  "type",
  "descr",
])

/**
 * The arguments of a C4 statement that are texts that no declared
 * `white-space` reaches, by the type of the statement: the description of a
 * relationship, which mermaid.js does not draw (docs/compatibility.md, Runs of
 * whitespace in a text that are drawn the same).
 */
export const c4UnreachedTextFields: Readonly<
  Record<string, readonly string[]>
> = {
  C4RelationshipStatement: ["descr"],
}
