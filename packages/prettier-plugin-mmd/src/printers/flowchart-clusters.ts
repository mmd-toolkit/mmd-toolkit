import type {
  AgentflowDiagram,
  AgentflowDirectionStatement,
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  AgentflowName,
  AgentflowStatement,
  FlowchartDiagram,
  FlowchartDirectionStatement,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  FlowchartVertexGroup,
  Node,
} from "@mmd-toolkit/ast"
import { appendItems, findNodes } from "./collections.ts"
import { hasSpaceAroundBlocks } from "./flowchart-kept-lines.ts"
import { startsWithPercents } from "./kept-lines.ts"
import type { Source } from "./source.ts"
import { asPlaceholders } from "./member-descriptions.ts"
import { settingsSelectDagre } from "./settings.ts"
import {
  findFirstIndex,
  findStructuralToken,
  findTriviaAt,
  isWhitespace,
  textRead,
} from "./source.ts"
import { findQuotesReadAsSingle } from "./tag-attributes.ts"

/**
 * The id that a version that counts gives a subgraph whose one-word name,
 * written without a title, stands after more than one whitespace character:
 * through 11.17.2 a generated one, in 12.x the name (docs/flowchart.md,
 * Subgraph header).
 */
type SpacedNameId = "generated" | "name"

/** A subgraph or a flow as the dagre layout meets it: its id and its members. */
interface Cluster {
  readonly id: string
  readonly members: string[]
  /** The offset at which its `end` closes it. */
  readonly end: number
  /** The offsets at which its own direction statements start. */
  readonly directions: number[]
}

/** What the statements of a diagram say about its subgraphs and its links. */
interface Facts {
  /** The subgraphs, in the order in which their `end` closes them. */
  readonly clusters: Cluster[]
  /** The two vertices of each link, a link of groups once for each pair. */
  readonly links: [string, string][]
  /** The ids counted as vertices by `figureClusters`, including those named by `class`. */
  readonly vertices: Set<string>
  /** Other ids named by statements, including accessibility values in subgraphs. */
  readonly otherIds: Set<string>
  /** How many subgraphs have each name text, by the text without the whitespace at its ends. */
  readonly names: Map<string, number>
}

/**
 * Whether the flowchart has a subgraph that the dagre layout of some versions
 * that count draws in the opposite direction of the figure: a subgraph without
 * a direction of its own (`idsWithoutDirection`), with a member, and without a
 * link that joins a vertex or a subgraph inside it to one outside it. That
 * layout takes such a subgraph out of the figure and lays it out alone, in `LR`
 * where the figure is `TB` and in `TB` where it is not, so the figure drawn with
 * `TB` and with `TD` differs there (docs/flowchart.md, Direction;
 * docs/compatibility.md, Forms kept for versions of mermaid.js that count). A
 * link to the id of the subgraph does not join the subgraph to the outside.
 *
 * False where some subgraph holds its own id (`idsHoldingThemselves`), whatever
 * the others are: every version that counts rejects such a figure or draws it
 * the same with `TB` and with `TD`.
 *
 * The members of a subgraph and its id follow the specification (diagrams/
 * flowchart.md, Subgraph members), except that the list of the specification
 * also holds the value of an accessibility statement and a `;`, which are no
 * node of the figure: a subgraph that holds only them is empty here. Where the
 * specification gives an id that this function does not, it errs towards
 * reporting a subgraph.
 */
export function hasSubgraphWithoutOuterLink(
  source: Source,
  diagram: FlowchartDiagram,
): boolean {
  const facts = factsOf(source, diagram)
  if (idsHoldingThemselves(facts.clusters).size > 0) return false
  const clusters = figureClusters(facts)
  const children = new Map(clusters.map((item) => [item.id, item.members]))
  const undirected = idsWithoutDirection(facts.clusters, diagram.type)
  return clusters.some((cluster) => {
    if (cluster.members.length === 0 || !undirected.has(cluster.id))
      return false
    const inside = descendantsOf(cluster.id, children)
    return !facts.links.some(
      ([from, to]) =>
        from !== cluster.id &&
        to !== cluster.id &&
        inside.has(from) !== inside.has(to),
    )
  })
}

const keptDirectionsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the direction statements of the subgraphs and the flows whose
 * `TD` is drawn otherwise than `TB` by some versions that count: those of a
 * subgraph that no link joins to the outside and that holds, at any depth, one
 * without a direction of its own (`idsWithoutDirection`), with a member, and
 * that no link joins to the outside either. Here a link between the id of a
 * subgraph and a member of it joins it to the outside. Of each such subgraph it
 * is the statement that gives its direction, and, where that one starts with
 * `%%`, also the one that gives it once the line is split and the `%%` starts a
 * comment (docs/flowchart.md, Direction).
 */
export function directionsKeptAsTD(source: Source): ReadonlySet<number> {
  const cached = keptDirectionsBySource.get(source)
  if (cached !== undefined) return cached
  const { body } = source.root
  const found = new Set<number>()
  keptDirectionsBySource.set(source, found)
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return found
  const percentLines = new Set(
    findNodes(
      body,
      (node): node is FlowchartDirectionStatement =>
        node.type === "FlowchartDirectionStatement",
    )
      .filter((statement) => startsWithPercents(source, statement))
      .map((statement) => statement.range[0]),
  )
  // Only dagre draws an agentflow diagram otherwise with `TD`, and only a text
  // that selects it draws so in every version of 12.x. A swimlane diagram, whose
  // tree is that of a flowchart, has settings of its own.
  const flowchartKey =
    source.root.diagramType === "swimlane" ? "swimlane" : "flowchart"
  const selectsDagre = settingsSelectDagre(
    source,
    body.type === "FlowchartDiagram" ? flowchartKey : "agentflow",
  )
  if (body.type === "AgentflowDiagram" && !selectsDagre) return found
  // 12.x reads a name after spaces as the id, and the other versions a
  // generated one. 12.x draws with dagre only where the text selects it.
  const readings: readonly SpacedNameId[] = selectsDagre
    ? ["generated", "name"]
    : ["generated"]
  const holdingThemselves = selectsDagre
    ? () => new Set<string>()
    : idsHoldingThemselves
  for (const spacedNameId of readings) {
    const facts = factsOf(source, body, spacedNameId)
    addDirectionsKeptAsTD(
      facts,
      body.type,
      percentLines,
      holdingThemselves(facts.clusters),
      found,
    )
  }
  return found
}

/**
 * Whether the `TD` of the direction statement `statement` is printed as `TB`
 * (docs/flowchart.md, Direction).
 */
export function isDirectionRespelledAsTB(
  source: Source,
  statement: FlowchartDirectionStatement | AgentflowDirectionStatement,
): boolean {
  return (
    statement.direction === "TD" &&
    !directionsKeptAsTD(source).has(statement.range[0])
  )
}

/**
 * For each id, the offset of the direction statement that gives its direction,
 * or none. In a flowchart and a swimlane diagram, the last one of the first
 * subgraph with the id, since the pinned mermaid.js takes the direction of the
 * first one (db-from-tree/flowchart.md, Subgraphs); with `passesOverUndirected`,
 * that of the first one with a direction statement, as 10.9.8 draws it. In an
 * agentflow diagram, the last one of all the flows with the id
 * (db-from-tree/agentflow.md, Names and flows). `clusters` are in the order in
 * which their `end` closes them.
 */
function directionsById(
  clusters: readonly Cluster[],
  diagramType: (FlowchartDiagram | AgentflowDiagram)["type"],
  passesOverUndirected = false,
): ReadonlyMap<string, number | undefined> {
  const found = new Map<string, number | undefined>()
  for (const { id, directions } of clusters) {
    const last = directions.at(-1)
    if (diagramType === "AgentflowDiagram") {
      found.set(id, last ?? found.get(id))
    } else if (
      !found.has(id) &&
      (last !== undefined || !passesOverUndirected)
    ) {
      found.set(id, last)
    }
  }
  return found
}

/**
 * The ids of the subgraphs and the flows to which some version that counts
 * gives no direction: those for which `directionsById` has no statement.
 */
function idsWithoutDirection(
  clusters: readonly Cluster[],
  diagramType: (FlowchartDiagram | AgentflowDiagram)["type"],
): ReadonlySet<string> {
  return new Set(
    [...directionsById(clusters, diagramType)]
      .filter(([, offset]) => offset === undefined)
      .map(([id]) => id),
  )
}

/**
 * The ids of the subgraphs that hold their own id at any depth, as any member
 * that the specification counts (a nested subgraph, a vertex, the value of an
 * accessibility statement), unless an earlier subgraph has it.
 */
function idsHoldingThemselves(
  clusters: readonly Cluster[],
): ReadonlySet<string> {
  const merged = withMembersLeftOut(clusters, true)
  const children = new Map(merged.map((item) => [item.id, item.members]))
  return new Set(
    merged
      .map(({ id }) => id)
      .filter((id) => descendantsOf(id, children).has(id)),
  )
}

/** Adds the offsets that `directionsKeptAsTD` finds with the ids of `facts`. */
function addDirectionsKeptAsTD(
  facts: Facts,
  diagramType: (FlowchartDiagram | AgentflowDiagram)["type"],
  percentLines: ReadonlySet<number>,
  exempt: ReadonlySet<string>,
  found: Set<number>,
): void {
  const clusters = figureClusters(facts)
  const given = directionsById(facts.clusters, diagramType)
  const givenWithoutPercentLines = directionsById(
    facts.clusters.map((item) => ({
      ...item,
      directions: item.directions.filter((offset) => !percentLines.has(offset)),
    })),
    diagramType,
  )
  const undirected = idsWithoutDirection(facts.clusters, diagramType)
  const children = new Map(clusters.map((item) => [item.id, item.members]))
  const insides = new Map(
    clusters.map((item) => [item.id, descendantsOf(item.id, children)]),
  )

  /** Whether no link joins a subgraph, or something in it, to the outside. */
  function isUnlinked(id: string): boolean {
    const inside = insides.get(id) ?? new Set()
    return !facts.links.some(
      ([from, to]) => inside.has(from) !== inside.has(to),
    )
  }

  const laidOutAlone = new Set(
    clusters
      .filter(
        (item) =>
          item.members.length > 0 &&
          undirected.has(item.id) &&
          !exempt.has(item.id) &&
          isUnlinked(item.id),
      )
      .map((item) => item.id),
  )
  for (const cluster of clusters) {
    const inside = [...(insides.get(cluster.id) ?? [])]
    if (!inside.some((id) => laidOutAlone.has(id))) continue
    if (!isUnlinked(cluster.id)) continue
    for (const offsets of [given, givenWithoutPercentLines]) {
      const offset = offsets.get(cluster.id)
      if (offset !== undefined) found.add(offset)
    }
  }
}

const takenDirectionsBySource = new WeakMap<Source, ReadonlySet<number>>()

/**
 * The offsets of the direction statements of the subgraphs and the flows whose
 * value a version that counts takes (`directionsById`): in a flowchart, as
 * 10.9.8 takes it, save in a swimlane diagram, for which 10.9.8 does not count.
 * A statement is listed where either reading of a name after spaces
 * (`SpacedNameId`) gives it, as the versions that count differ there.
 */
export function directionsTaken(source: Source): ReadonlySet<number> {
  const cached = takenDirectionsBySource.get(source)
  if (cached !== undefined) return cached
  const { body } = source.root
  const found = new Set<number>()
  if (body.type === "FlowchartDiagram" || body.type === "AgentflowDiagram") {
    const isSwimlane = source.root.diagramType === "swimlane"
    for (const spacedNameId of ["generated", "name"] as const) {
      const { clusters } = factsOf(source, body, spacedNameId)
      // Where the pinned mermaid.js takes a statement, 10.9.8 takes it too.
      const given = directionsById(clusters, body.type, !isSwimlane)
      for (const offset of given.values()) {
        if (offset !== undefined) found.add(offset)
      }
    }
  }
  takenDirectionsBySource.set(source, found)
  return found
}

/**
 * An id or a member as mermaid.js compares it: the value of `node` with each
 * entity as its placeholder (member-descriptions.ts, asPlaceholders), and each
 * `"` that mermaid.js reads as `'` in an HTML tag as `'`. The tag can start
 * and end outside the node (common.md of the specification, HTML attribute
 * quotes).
 */
function asComparedId(source: Source, node: Node, value: string): string {
  return asPlaceholders(asQuotesAreRead(source, node, value))
}

/**
 * The value of `node` with the quotes as mermaid.js reads them. The `"` of
 * the value are those of the node outside its comments and directives, in
 * order, without the delimiters of the string that the node starts with. A
 * `"` in that string that mermaid.js reads as `"` delimits it or a string
 * inside it, and one that it reads as `'` is content.
 */
function asQuotesAreRead(source: Source, node: Node, value: string): string {
  if (!value.includes('"')) return value
  const written: number[] = []
  const [start, end] = node.range
  for (let offset = start; offset < end; offset++) {
    if (
      source.text[offset] === '"' &&
      findTriviaAt(source, offset) === undefined
    )
      written.push(offset)
  }
  const single = findQuotesReadAsSingle(source)
  const stringEnd = findStringEnd(source, node)
  const inValue = written.filter(
    (offset) => single.has(offset) || offset >= stringEnd,
  )
  return value
    .split('"')
    .reduce(
      (read, part, index) =>
        `${read}${single.has(inValue[index - 1]) ? "'" : '"'}${part}`,
    )
}

/**
 * The end of the string that `node` starts with. A directive, a comment line
 * or an ignored `;` in the string cuts it into several tokens, so it ends where
 * the last token of a string in the node ends.
 */
function findStringEnd(source: Source, node: Node): number {
  const [start, end] = node.range
  const { tokens } = source.root
  let stringEnd = start
  for (
    let index = findFirstIndex(tokens, (token) => token.range[0] >= start);
    index < tokens.length && tokens[index].range[0] < end;
    index++
  ) {
    const { type, range } = tokens[index]
    if (type === "String" || type === "StringFragment") stringEnd = range[1]
  }
  return stringEnd
}

/**
 * The subgraphs with the members that are nodes of the figure: a member that is
 * no vertex and no subgraph, such as the value of an accessibility statement or
 * a `;`, is left out.
 */
function figureClusters(facts: Facts): Cluster[] {
  const kept = withMembersLeftOut(facts.clusters)
  const known = new Set([...facts.vertices, ...kept.map((item) => item.id)])
  return kept.map((item) => ({
    ...item,
    members: item.members.filter((member) => known.has(member)),
  }))
}

/** The facts of each diagram with either id, found once per source. */
const factsBySource: Record<SpacedNameId, WeakMap<Source, Facts>> = {
  generated: new WeakMap(),
  name: new WeakMap(),
}

/** The facts before any statement is recorded. */
function emptyFacts(): Facts {
  return {
    clusters: [],
    links: [],
    vertices: new Set(),
    otherIds: new Set(),
    names: new Map(),
  }
}

/** The facts of a diagram, which its statements give. */
function factsOf(
  source: Source,
  diagram: FlowchartDiagram | AgentflowDiagram,
  spacedNameId: SpacedNameId = "generated",
): Facts {
  const cached = factsBySource[spacedNameId].get(source)
  if (cached !== undefined) return cached
  const facts = emptyFacts()
  if (diagram.type === "FlowchartDiagram") {
    collectMembers(source, diagram.body, false, facts, spacedNameId)
  } else {
    const global = new Set<string>()
    collectFlowMembers(source, diagram.body, facts, global)
    // mermaid.js takes the members of a `global` block out of every flow.
    for (const [index, cluster] of facts.clusters.entries()) {
      facts.clusters[index] = {
        ...cluster,
        members: cluster.members.filter((member) => !global.has(member)),
      }
    }
  }
  factsBySource[spacedNameId].set(source, facts)
  return facts
}

/** Whether the id has the form of a generated subgraph id, such as `subGraph0`. */
export function isGeneratedSubgraphId(id: string): boolean {
  const digits = id.slice("subGraph".length)
  return (
    id.startsWith("subGraph") &&
    digits.length > 0 &&
    [...digits].every((character) => character >= "0" && character <= "9")
  )
}

/**
 * Whether the diagram names an id that formatting a subgraph header can
 * change (docs/flowchart.md, Subgraph header). Any written `subGraph` followed
 * by digits alone counts, including a subgraph's own name. For other names the
 * subgraph itself does not count.
 */
export function namesSubgraphId(
  source: Source,
  diagram: FlowchartDiagram,
  headers: Iterable<FlowchartSubgraphStatement>,
): boolean {
  const { vertices, otherIds, names } = factsOf(source, diagram)
  for (const ids of [vertices, otherIds, names.keys()]) {
    for (const id of ids) {
      if (isGeneratedSubgraphId(id)) return true
    }
  }
  for (const { name } of headers) {
    const id = asComparedId(source, name, name.value).trim()
    if (vertices.has(id) || otherIds.has(id) || (names.get(id) ?? 0) > 1)
      return true
  }
  return false
}

/**
 * Whether more than one whitespace character stands between `subgraph` and a
 * name of one word without a title, with the directives left out. The versions
 * that read the first of them as the separator after the keyword read the rest
 * as the start of the name text, so the name text holds whitespace and the
 * subgraph gets a generated id instead of the name (docs/flowchart.md,
 * Subgraph header).
 */
export function hasSpaceBeforeOneWordName(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const { name } = subgraph
  if (
    subgraph.title !== null ||
    name.kind !== "text" ||
    [...name.value].some(isWhitespace)
  )
    return false
  const keyword = findStructuralToken(source, subgraph.range[0])
  if (keyword === undefined) return false
  const gap = textRead(source, keyword.range[1], name.range[0])
  return [...gap].filter(isWhitespace).length > 1
}

/**
 * Whether a header of a flowchart has for its name a property that every
 * JavaScript object has, such as `constructor`. Where that name becomes the
 * id, some versions that count draw no diagram. The versions that draw a
 * swimlane diagram draw it the same with that id (docs/flowchart.md, Subgraph
 * header).
 */
export function namesObjectProperty(
  source: Source,
  headers: Iterable<FlowchartSubgraphStatement>,
): boolean {
  if (source.root.diagramType === "swimlane") return false
  for (const { name } of headers) {
    if (Object.hasOwn(Object.prototype, name.value.trim())) return true
  }
  return false
}

/**
 * Facts that hold the subgraphs and the flows closed before `offset`, so that
 * `collectMembers` and `collectFlowMembers` number the generated ids of the
 * statements from there as mermaid.js numbers them in the diagram.
 */
function factsBefore(source: Source, offset: number): Facts {
  const facts = emptyFacts()
  const { body } = source.root
  if (body.type === "FlowchartDiagram" || body.type === "AgentflowDiagram") {
    appendItems(
      facts.clusters,
      factsOf(source, body, "name").clusters.filter(
        (cluster) => cluster.end <= offset,
      ),
    )
  }
  return facts
}

/**
 * The members that statements of a subgraph give it, in the order of the
 * specification, without the blank ones (diagrams/flowchart.md, Subgraph
 * members).
 */
function findSubgraphMembers(
  source: Source,
  statements: readonly FlowchartStatement[],
): string[] {
  const [first] = statements
  if (first === undefined) return []
  const facts = factsBefore(source, first.range[0])
  const members = collectMembers(source, statements, true, facts, "name")
  return members.filter((member) => member.trim() !== "")
}

/**
 * The members that statements of a flow give it, without the blank ones
 * (diagrams/agentflow.md, Rejections outside the grammar).
 */
function findFlowMembers(
  source: Source,
  statements: readonly AgentflowStatement[],
): string[] {
  const [first] = statements
  if (first === undefined) return []
  const facts = factsBefore(source, first.range[0])
  const members = collectFlowMembers(source, statements, facts, new Set())
  return members.filter((member) => member.trim() !== "")
}

const claimsBySource = new WeakMap<Source, ReadonlyMap<string, number>>()

/**
 * For each member, the offset from which it is taken: where the first subgraph
 * or flow that has it closes, or 0 for a member of a `global` block. A subgraph
 * or a flow does not have its own id as a member, so it takes that from no
 * other.
 */
function claimsOf(source: Source): ReadonlyMap<string, number> {
  const cached = claimsBySource.get(source)
  if (cached !== undefined) return cached
  const claims = new Map<string, number>()

  /** Keeps the smallest offset from which each member is taken. */
  function claim(members: readonly string[], offset: number): void {
    for (const member of members) {
      if (offset < (claims.get(member) ?? Infinity)) claims.set(member, offset)
    }
  }

  const { body } = source.root
  if (body.type === "FlowchartDiagram") {
    const { clusters } = factsOf(source, body, "name")
    for (const { id, members, end } of clusters) {
      claim(
        members.filter((member) => member !== id),
        end,
      )
    }
  } else {
    const containers = findNodes(
      body,
      (node) =>
        node.type === "AgentflowFlowStatement" ||
        node.type === "AgentflowGlobalStatement",
    )
    for (const container of containers) {
      const members = findFlowMembers(source, container.body)
      if (container.type === "AgentflowGlobalStatement") claim(members, 0)
      else {
        claim(
          members.filter((member) => !isIdOfFlow(source, container, member)),
          container.range[1],
        )
      }
    }
  }
  claimsBySource.set(source, claims)
  return claims
}

/**
 * The subgraphs or the flows that the statements with the id of `container`
 * give, in the order in which they close: mermaid.js gives the members of all
 * of them to one subgraph or flow.
 */
function clustersOfId(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
): readonly Cluster[] {
  const { body } = source.root
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return []
  const { clusters } = factsOf(source, body, "name")
  const id = clusters.find((item) => item.end === container.range[1])?.id
  return clusters.filter((item) => item.id === id)
}

/**
 * Whether `container` is a subgraph with the id `;` to which one of the
 * statements of that id gives a `;`. The versions before 12.3.0 reject such a
 * diagram, and 12.3.0 leaves the `;` out, so one more changes nothing.
 */
function hasOwnSemicolon(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
): boolean {
  if (container.type !== "FlowchartSubgraphStatement") return false
  const taken = claimsOf(source).get(";") ?? Infinity
  return clustersOfId(source, container).some(
    ({ id, members, end }) =>
      id === ";" && members.includes(";") && taken >= end,
  )
}

/**
 * Whether the `;` of an empty statement in a block can show in the figure.
 * mermaid.js lists it among the members of a subgraph or a flow, and draws
 * something for it only where a subgraph, a flow, or a node has the id `;`, as
 * the node of an agentflow `connector` can (docs/flowchart.md, Semicolons, and
 * docs/agentflow.md, Semicolons).
 */
export function drawsSemicolonMembers(source: Source): boolean {
  const { body } = source.root
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return true
  const { clusters, vertices } = factsOf(source, body, "name")
  return vertices.has(";") || clusters.some(({ id }) => id === ";")
}

/**
 * Whether 10.9.8 draws a diagram by which `subgraph` statement of an id gives
 * its `;` member. It does where a subgraph has the id `;`; without one, 10.9.8
 * rejects a diagram with such a member. 10.9.8 has no swimlane.
 */
function drawsSemicolonByStatement(source: Source): boolean {
  const { body, diagramType } = source.root
  return (
    body.type === "FlowchartDiagram" &&
    diagramType !== "swimlane" &&
    factsOf(source, body, "name").clusters.some(({ id }) => id === ";")
  )
}

/** The statements whose statements give members to a subgraph or a flow. */
type MemberBlock =
  FlowchartSubgraphStatement | AgentflowFlowStatement | AgentflowGlobalStatement

/**
 * The `;` that printing a line takes from the members or adds to them: the
 * offsets of the empty statements that it loses, and those of the `;` that the
 * line rule ignores as written and that it reads as empty statements.
 */
export interface MemberEffect {
  readonly lost: readonly number[]
  readonly gained: readonly number[]
}

/** The members that a statement gives to the block that holds it. */
interface GivenMembers {
  readonly start: number
  readonly members: readonly string[]
}

/** The members of the subgraphs or the flows, as they are compared. */
interface MemberLists {
  /**
   * Each list with its id as one text, without the `;` where no `;` member
   * draws, in the order of the clusters, and then the statements that give a
   * `;` member (see `drawsSemicolonByStatement`), or only `rejected`.
   */
  readonly compared: readonly string[]
  /** Whether a subgraph or a flow lists a `;` member. */
  readonly listsSemicolon: boolean
  /** Whether a subgraph, a flow, or a global is given a `;` member. */
  readonly givesSemicolon: boolean
}

/** The members of a diagram as it is written. */
interface WrittenMembers {
  /**
   * What the statements of each block give it. The blocks come before the ones
   * that they hold.
   */
  readonly given: ReadonlyMap<MemberBlock, readonly GivenMembers[]>
  /** The innermost block around each offset that was looked up. */
  readonly blocksByOffset: Map<number, MemberBlock | undefined>
  /**
   * The lists that `writeMemberLists` writes with each effect that lines were
   * compared with. The one that changes nothing gives the lists as written.
   */
  readonly lists: Map<MemberEffect, MemberLists>
}

const writtenMembersBySource = new WeakMap<Source, WrittenMembers>()

/**
 * The members as they are written, found once per source: many lines are
 * compared with them.
 */
function writtenMembersOf(source: Source): WrittenMembers {
  const cached = writtenMembersBySource.get(source)
  if (cached !== undefined) return cached
  const blocks: MemberBlock[] = findNodes(
    source.root.body,
    (node) =>
      node.type === "FlowchartSubgraphStatement" ||
      node.type === "AgentflowFlowStatement" ||
      node.type === "AgentflowGlobalStatement",
  )
  const given = new Map(
    blocks.map((block) => [
      block,
      block.type === "FlowchartSubgraphStatement"
        ? block.body.map((statement) => ({
            start: statement.range[0],
            members: findSubgraphMembers(source, [statement]),
          }))
        : block.body.map((statement) => ({
            start: statement.range[0],
            members: findFlowMembers(source, [statement]),
          })),
    ]),
  )
  const written: WrittenMembers = {
    given,
    blocksByOffset: new Map(),
    lists: new Map(),
  }
  writtenMembersBySource.set(source, written)
  return written
}

/** The effect of a line that changes no member. */
const noEffect: MemberEffect = { lost: [], gained: [] }

/**
 * Whether the subgraphs or the flows are drawn with other members once the `;`
 * of all `effects` are lost and gained together: mermaid.js lists other members
 * in them, or, where 10.9.8 draws by it, another statement gives a `;` member
 * (docs/flowchart.md, Semicolons, and docs/agentflow.md, Kept lines). Where no
 * `;` member draws (`drawsSemicolonMembers`), which lists have a `;` does not
 * matter in a diagram with a `;` member, as it is written or before its lines
 * were split (`Source.writesSemicolonMember`), and a diagram without one gets
 * none. One `;` can hide or show another, as a `;` of a `global` takes the `;`
 * from every flow, so they are compared at once. `unavoidable` is what the
 * printed text changes whatever is decided: the lists with it alone are then
 * what is compared with, so that a second formatting, which reads it as
 * written, decides alike.
 */
export function changesMemberLists(
  source: Source,
  effects: readonly MemberEffect[],
  unavoidable: MemberEffect = noEffect,
): boolean {
  if (effects.every(({ lost, gained }) => lost.length + gained.length === 0))
    return false
  // Many lines are compared with the same lists.
  const { lists } = writtenMembersOf(source)
  let expected = lists.get(unavoidable)
  if (expected === undefined) {
    expected = writeMemberLists(source, [unavoidable])
    lists.set(unavoidable, expected)
  }
  const changed = writeMemberLists(source, [unavoidable, ...effects])
  return (
    changed.compared.length !== expected.compared.length ||
    changed.compared.some((list, index) => list !== expected.compared[index]) ||
    (changed.listsSemicolon &&
      !expected.givesSemicolon &&
      source.writesSemicolonMember !== true)
  )
}

/**
 * Whether a subgraph, a flow, or a global has a `;` member, which a text read
 * again from this one is told (`Source.writesSemicolonMember`).
 */
export function writesSemicolonMember(source: Source): boolean {
  return writeMemberLists(source, []).givesSemicolon
}

/**
 * The members that mermaid.js lists in each subgraph or flow, as they are
 * without the statements that the `effects` lose and with an empty statement for
 * each `;` that they gain. It takes the members of a
 * `global` block out of every flow, a subgraph or a flow does not list its own
 * id or a member that one closed before it has, and the statements of one id
 * give their members to one subgraph or flow (db-from-tree/flowchart.md and
 * db-from-tree/agentflow.md, Building the summary from the tree). It rejects a
 * diagram with a member after `hasOwnProperty`, which the text says in place of
 * the members. Where 10.9.8 draws by it (`drawsSemicolonByStatement`), the text
 * also says which statements give a `;` member. The ids are those of the pinned
 * version, which reads a name after spaces as the id (`SpacedNameId`).
 */
function writeMemberLists(
  source: Source,
  effects: readonly MemberEffect[],
): MemberLists {
  const { body } = source.root
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return { compared: [], listsSemicolon: false, givesSemicolon: false }
  const lost = new Set(effects.flatMap((effect) => effect.lost))
  const gained = new Set(effects.flatMap((effect) => effect.gained))
  const { given, blocksByOffset } = writtenMembersOf(source)
  const blocks = [...given.keys()]
  const gainedByBlock = new Map<MemberBlock | undefined, GivenMembers[]>()
  for (const start of gained) {
    if (!blocksByOffset.has(start))
      blocksByOffset.set(
        start,
        blocks.findLast(({ range }) => range[0] <= start && start < range[1]),
      )
    const block = blocksByOffset.get(start)
    const added = { start, members: [";"] }
    const others = gainedByBlock.get(block)
    if (others === undefined) gainedByBlock.set(block, [added])
    else others.push(added)
  }
  let rejected = false
  let givesSemicolon = false

  /** The members that the statements of a block give it. */
  function membersOf(block: MemberBlock): string[] {
    const written = given.get(block)!
    const added = gainedByBlock.get(block)
    const items =
      added === undefined
        ? written
        : [...written, ...added].toSorted((a, b) => a.start - b.start)
    const members: string[] = []
    let isClosed = false
    for (const item of items) {
      if (lost.has(item.start)) continue
      // `addGlobal` puts a string in a set and refuses nothing.
      rejected ||=
        block.type !== "AgentflowGlobalStatement" &&
        isClosed &&
        gained.has(item.start)
      isClosed ||= item.members.some(
        (member) => member.trim() === "hasOwnProperty",
      )
      appendItems(members, item.members)
    }
    givesSemicolon ||= members.includes(";")
    return members
  }

  const blocksByEnd = new Map(blocks.map((block) => [block.range[1], block]))
  const taken = new Set(
    blocks
      .filter((block) => block.type === "AgentflowGlobalStatement")
      .flatMap(membersOf),
  )
  const lists = new Map<string, string[]>()
  const isDrawnByStatement = drawsSemicolonByStatement(source)
  const semicolonStatements: number[] = []
  for (const { id, end } of factsOf(source, body, "name").clusters) {
    const block = blocksByEnd.get(end)!
    const members = membersOf(block)
    // agentflow adds no member twice from a later statement of an id, not even
    // `__proto__`.
    const repeatsProto = body.type === "FlowchartDiagram" || !lists.has(id)
    // Before 12.3.0, a subgraph with the id `;` takes a `;` that is added to
    // its body for itself, so its id leaves no `;` out (docs/flowchart.md,
    // Statements one per line).
    const own = body.type === "FlowchartDiagram" && id === ";" ? undefined : id
    const leavesSemicolon =
      id === ";" &&
      block.type === "FlowchartSubgraphStatement" &&
      hasOwnSemicolon(source, block)
    const listed = new Set<string>()
    const kept = members.filter((member) => {
      const isRepeated =
        listed.has(member) && !(repeatsProto && member === "__proto__")
      listed.add(member)
      return (
        !isRepeated &&
        member !== own &&
        !taken.has(member) &&
        !(leavesSemicolon && member === ";")
      )
    })
    for (const member of kept) if (member !== id) taken.add(member)
    if (isDrawnByStatement && kept.includes(";")) semicolonStatements.push(end)
    const earlier = lists.get(id)
    if (earlier === undefined) lists.set(id, kept)
    else appendItems(earlier, kept)
  }
  if (rejected)
    return { compared: ["rejected"], listsSemicolon: false, givesSemicolon }
  const draws = drawsSemicolonMembers(source)
  const compared = [...lists].map(([id, members]) =>
    JSON.stringify([
      id,
      draws ? members : members.filter((member) => member !== ";"),
    ]),
  )
  return {
    compared: [...compared, JSON.stringify(semicolonStatements)],
    listsSemicolon: [...lists.values()].some((members) =>
      members.includes(";"),
    ),
    givesSemicolon,
  }
}

/**
 * Records the links and the subgraphs of the statements and returns their
 * members, in the order of the specification: for a vertex statement, the
 * vertices of its last group, then those of the group before it, back to the
 * first; for a subgraph, its id; for an accessibility statement with a value,
 * the value; and `;` for an empty statement. The last two are no vertex, and
 * `hasSubgraphWithoutOuterLink` leaves them out.
 */
function collectMembers(
  source: Source,
  statements: readonly FlowchartStatement[],
  inSubgraph: boolean,
  facts: Facts,
  spacedNameId: SpacedNameId,
): string[] {
  const members: string[] = []
  for (const statement of statements) {
    switch (statement.type) {
      case "FlowchartVertexStatement": {
        for (const link of statement.links) {
          if (link.id !== null)
            facts.otherIds.add(asComparedId(source, link.id, link.id.name))
        }
        const groups = [
          statement.first,
          ...statement.links.map((link) => link.target),
        ].map((group) => collectVertexGroup(source, group, facts))
        for (const [index, group] of groups.entries()) {
          const next = groups[index + 1]
          if (next === undefined) continue
          for (const from of group) {
            for (const to of next) facts.links.push([from, to])
          }
        }
        for (const group of groups.reverse()) appendItems(members, group)
        break
      }
      case "FlowchartSubgraphStatement":
        members.push(collectSubgraph(source, statement, facts, spacedNameId))
        break
      case "FlowchartStyleStatement":
        facts.vertices.add(
          asComparedId(source, statement.id, statement.id.name),
        )
        break
      case "FlowchartClassStatement":
        for (const id of statement.ids) {
          if (id !== null) facts.vertices.add(asComparedId(source, id, id.name))
        }
        break
      case "FlowchartClickCallbackStatement":
      case "FlowchartClickUrlStatement":
        for (const id of statement.ids) {
          if (id !== null) facts.otherIds.add(asComparedId(source, id, id.name))
        }
        break
      case "FlowchartAccTitleStatement":
      case "FlowchartAccDescrStatement":
      case "FlowchartAccDescrBlockStatement":
        if (statement.value !== null) {
          const value = asComparedId(
            source,
            statement.value,
            statement.value.value,
          )
          members.push(value)
          // Only a subgraph takes the value as a member. It can name a
          // subgraph without naming a vertex (docs/flowchart.md, Subgraph header).
          if (inSubgraph) facts.otherIds.add(value)
        }
        break
      case "FlowchartEmptyStatement":
        members.push(";")
        break
      default:
        break
    }
  }
  return members
}

/**
 * Record the vertices of a group and return their ids. `A,B:::c` names one
 * vertex `A,B`, but the class applies to A and B separately (db-from-tree/
 * flowchart.md, Vertex statements).
 */
function collectVertexGroup(
  source: Source,
  group: FlowchartVertexGroup,
  facts: Facts,
): string[] {
  const ids: string[] = []
  for (const vertex of group.vertices) {
    const id = asComparedId(source, vertex.id, vertex.id.name)
    ids.push(id)
    facts.vertices.add(id)
    if (vertex.cssClass !== null && id.includes(",")) {
      for (const part of id.split(",")) facts.otherIds.add(part)
    }
  }
  return ids
}

/**
 * Walks the statements of an agentflow diagram as `collectMembers` walks those
 * of a flowchart: a flow is a cluster, the value of an accessibility statement
 * and the `;` of an empty statement are members as there, and the members of a
 * `global` block go to `global`.
 */
function collectFlowMembers(
  source: Source,
  statements: readonly AgentflowStatement[],
  facts: Facts,
  global: Set<string>,
): string[] {
  const members: string[] = []
  for (const statement of statements) {
    switch (statement.type) {
      case "AgentflowVertexStatement": {
        const groups = [
          statement.first,
          ...statement.links.map((link) => link.target),
        ].map((group) =>
          group.vertices.map((vertex) =>
            asComparedId(source, vertex.id, vertex.id.name),
          ),
        )
        for (const group of groups) {
          for (const id of group) facts.vertices.add(id)
        }
        for (const [index, group] of groups.entries()) {
          const next = groups[index + 1]
          if (next === undefined) continue
          for (const from of group) {
            for (const to of next) facts.links.push([from, to])
          }
        }
        for (const group of groups.reverse()) appendItems(members, group)
        break
      }
      case "AgentflowFlowStatement":
        members.push(collectFlow(source, statement, facts, global))
        break
      case "AgentflowConnectorStatement": {
        const id = nameText(source, statement.name)
        facts.vertices.add(id)
        members.push(id)
        break
      }
      case "AgentflowGlobalStatement":
        for (const id of collectFlowMembers(
          source,
          statement.body,
          facts,
          global,
        ))
          global.add(id)
        break
      case "AgentflowStyleStatement":
        facts.vertices.add(
          asComparedId(source, statement.id, statement.id.name),
        )
        break
      case "AgentflowAccTitleStatement":
      case "AgentflowAccDescrStatement":
      case "AgentflowAccDescrBlockStatement":
        if (statement.value !== null)
          members.push(
            asComparedId(source, statement.value, statement.value.value),
          )
        break
      case "AgentflowEmptyStatement":
        members.push(";")
        break
      default:
        break
    }
  }
  return members
}

/** Records a flow after its body, and returns its id. */
function collectFlow(
  source: Source,
  statement: AgentflowFlowStatement,
  facts: Facts,
  global: Set<string>,
): string {
  const members = collectFlowMembers(source, statement.body, facts, global)
  const id =
    statement.name === null
      ? `subGraph${facts.clusters.length}`
      : nameText(source, statement.name)
  facts.clusters.push({
    id,
    members,
    end: statement.range[1],
    directions: statement.body
      .filter((item) => item.type === "AgentflowDirectionStatement")
      .map((item) => item.range[0]),
  })
  return id
}

/** The text of the name of a flow or a connector, without the whitespace at its ends. */
function nameText(source: Source, name: AgentflowName): string {
  const text = name.parts
    .map((part) =>
      part.type === "AgentflowLabel"
        ? asQuotesAreRead(source, part, part.value)
        : "",
    )
    .join("")
    .trim()
  return asPlaceholders(text)
}

/** Whether `member` is the id of the flow, from its name or generated. */
function isIdOfFlow(
  source: Source,
  flow: AgentflowFlowStatement,
  member: string,
): boolean {
  const { body } = source.root
  return (
    body.type === "AgentflowDiagram" &&
    factsOf(source, body).clusters.some(
      (cluster) => cluster.end === flow.range[1] && cluster.id === member,
    )
  )
}

/** Records a subgraph after its body, and returns its id. */
function collectSubgraph(
  source: Source,
  statement: FlowchartSubgraphStatement,
  facts: Facts,
  spacedNameId: SpacedNameId,
): string {
  const members = collectMembers(
    source,
    statement.body,
    true,
    facts,
    spacedNameId,
  )
  const id = subgraphId(source, statement, facts.clusters.length, spacedNameId)
  const name = asComparedId(source, statement.name, statement.name.value).trim()
  facts.names.set(name, (facts.names.get(name) ?? 0) + 1)
  facts.clusters.push({
    id,
    members,
    end: statement.range[1],
    directions: statement.body
      .filter((item) => item.type === "FlowchartDirectionStatement")
      .map((item) => item.range[0]),
  })
  return id
}

/**
 * The id of a subgraph: its name text without the whitespace at its ends, or
 * `subGraph` and the number of the subgraphs closed before it where there is
 * no title and the name text holds whitespace, also at its ends. Whitespace
 * before a name of one word (see `hasSpaceBeforeOneWordName`) is part of that
 * text where `spacedNameId` is `generated`.
 */
function subgraphId(
  source: Source,
  statement: FlowchartSubgraphStatement,
  closed: number,
  spacedNameId: SpacedNameId,
): string {
  const text = statement.name.value
  return statement.title === null &&
    ([...text].some(isWhitespace) ||
      (spacedNameId === "generated" &&
        hasSpaceBeforeOneWordName(source, statement)) ||
      hasSpaceAroundBlocks(source, statement))
    ? `subGraph${closed}`
    : asComparedId(source, statement.name, text).trim()
}

/**
 * The subgraphs with the members that mermaid.js keeps: the empty and the
 * repeated members are left out, and so are the id of the subgraph itself and
 * the members that a subgraph closed before it has. A subgraph whose id an
 * earlier one has adds its members to that one, which keeps its direction. With
 * `keepsOwnId`, the id of the subgraph itself stays.
 */
function withMembersLeftOut(
  clusters: readonly Cluster[],
  keepsOwnId = false,
): Cluster[] {
  const kept = new Map<string, Cluster>()
  const taken = new Set<string>()
  for (const cluster of clusters) {
    const members = [...new Set(cluster.members)].filter(
      (member) =>
        member.trim() !== "" &&
        (keepsOwnId || member !== cluster.id) &&
        !taken.has(member),
    )
    for (const member of members) taken.add(member)
    const earlier = kept.get(cluster.id)
    if (earlier === undefined) {
      kept.set(cluster.id, {
        ...cluster,
        members,
        directions: [...cluster.directions],
      })
    } else {
      appendItems(earlier.members, members)
      appendItems(earlier.directions, cluster.directions)
    }
  }
  return [...kept.values()]
}

/** The members of a subgraph, and theirs if they are subgraphs too. */
function descendantsOf(
  id: string,
  children: ReadonlyMap<string, readonly string[]>,
): Set<string> {
  const found = new Set<string>()
  const pending = [...(children.get(id) ?? [])]
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (found.has(next)) continue
    found.add(next)
    appendItems(pending, children.get(next) ?? [])
  }
  return found
}
