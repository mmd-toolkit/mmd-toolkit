import type {
  AgentflowDiagram,
  AgentflowFlowStatement,
  AgentflowName,
  AgentflowStatement,
  FlowchartDiagram,
  FlowchartStatement,
  FlowchartSubgraphStatement,
} from "@mmd-toolkit/ast"
import { appendItems } from "./collections.ts"
import type { Source } from "./source.ts"
import { findStructuralToken, isWhitespace, textRead } from "./source.ts"

/** A subgraph or a flow as the dagre layout meets it: its id and its members. */
interface Cluster {
  readonly id: string
  readonly members: string[]
  /** The offsets at which its own direction statements start. */
  readonly directions: number[]
}

/** What the statements of a diagram say about its subgraphs and its links. */
interface Facts {
  /** The subgraphs, in the order in which their `end` closes them. */
  readonly clusters: Cluster[]
  /** The two vertices of each link, a link of groups once for each pair. */
  readonly links: [string, string][]
  /** The ids that make a vertex somewhere: in a vertex statement or a style. */
  readonly vertices: Set<string>
  /** The offset of the last class statement of each id, which makes a vertex of an id that no subgraph has. */
  readonly classed: Map<string, number>
  /** The offset of the last click statement of each id, which makes no vertex and sets its action on a subgraph that has the id. */
  readonly clicked: Map<string, number>
  /** The id that each subgraph gets when its name holds whitespace. */
  readonly generated: Map<FlowchartSubgraphStatement, string>
  /** How many subgraphs have each name text, by the text without the whitespace at its ends. */
  readonly names: Map<string, number>
}

/**
 * Whether the flowchart has a subgraph that the dagre layout of some versions
 * that count draws in the opposite direction of the figure: a subgraph without
 * a direction of its own, with a member, and without a link that joins a vertex
 * or a subgraph inside it to one outside it. That layout takes such a subgraph
 * out of the figure and lays it out alone, in `LR` where the figure is `TB` and
 * in `TB` where it is not, so the figure drawn with `TB` and with `TD` differs
 * there (docs/flowchart.md, Direction; docs/compatibility.md, Forms kept for
 * versions of mermaid.js that count). A link to the id of the subgraph does not
 * join the subgraph to the outside, and a link from a vertex inside it to its
 * id is counted as no link to the outside, as the layout of the first of those
 * versions counts it.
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
  const clusters = figureClusters(facts)
  const children = new Map(clusters.map((item) => [item.id, item.members]))
  return clusters.some((cluster) => {
    if (cluster.members.length === 0 || cluster.directions.length > 0)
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

/**
 * The offsets of the direction statements of the subgraphs and the flows whose
 * `TD` is drawn otherwise than `TB` by some versions that count: those of a
 * subgraph that no link joins to the outside and that holds, at any depth, one
 * without a direction of its own, with a member, and that no link joins to the
 * outside either. Here a link between the id of a subgraph and a member of it
 * joins it to the outside (docs/flowchart.md, Direction).
 */
export function directionsKeptAsTD(source: Source): ReadonlySet<number> {
  const { body } = source.root
  const found = new Set<number>()
  if (body.type !== "FlowchartDiagram" && body.type !== "AgentflowDiagram")
    return found
  const facts = factsOf(source, body)
  const clusters = figureClusters(facts)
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
          item.directions.length === 0 &&
          isUnlinked(item.id),
      )
      .map((item) => item.id),
  )
  for (const cluster of clusters) {
    const inside = [...(insides.get(cluster.id) ?? [])]
    if (!inside.some((id) => laidOutAlone.has(id))) continue
    if (!isUnlinked(cluster.id)) continue
    for (const offset of cluster.directions) found.add(offset)
  }
  return found
}

/**
 * The subgraphs with the members that are nodes of the figure: a member that is
 * no vertex and no subgraph, such as the value of an accessibility statement or
 * a `;`, is left out.
 */
function figureClusters(facts: Facts): Cluster[] {
  const kept = withMembersLeftOut(facts.clusters)
  const known = new Set([
    ...facts.vertices,
    ...facts.classed.keys(),
    ...kept.map((item) => item.id),
  ])
  return kept.map((item) => ({
    ...item,
    members: item.members.filter((member) => known.has(member)),
  }))
}

/** The facts of each diagram, found once per source. */
const factsBySource = new WeakMap<Source, Facts>()

/** The facts of a diagram, which its statements give. */
function factsOf(
  source: Source,
  diagram: FlowchartDiagram | AgentflowDiagram,
): Facts {
  const cached = factsBySource.get(source)
  if (cached !== undefined) return cached
  const facts: Facts = {
    clusters: [],
    links: [],
    vertices: new Set(),
    classed: new Map(),
    clicked: new Map(),
    generated: new Map(),
    names: new Map(),
  }
  if (diagram.type === "FlowchartDiagram") {
    collectMembers(source, diagram.body, facts)
  } else {
    const global = new Set<string>()
    collectFlowMembers(diagram.body, facts, global)
    // mermaid.js takes the members of a `global` block out of every flow.
    for (const [index, cluster] of facts.clusters.entries()) {
      facts.clusters[index] = {
        ...cluster,
        members: cluster.members.filter((member) => !global.has(member)),
      }
    }
  }
  factsBySource.set(source, facts)
  return facts
}

/**
 * Whether some other statement names the id that the subgraph has when its
 * name is one word: a vertex, a style, a class, or a click with that id, or
 * another subgraph with the same name. A statement that names an id which no
 * subgraph has makes a vertex of it, or, for a click, finds none and sets
 * nothing; a click that names the id of a subgraph sets it on the subgraph.
 * So where the id of the subgraph differs from the name, such a statement
 * reads a vertex, or nothing, and not the subgraph.
 */
export function isSubgraphIdNamedElsewhere(
  source: Source,
  diagram: FlowchartDiagram,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const facts = factsOf(source, diagram)
  const id = subgraph.name.value.trim()
  return (
    facts.vertices.has(id) ||
    facts.classed.has(id) ||
    facts.clicked.has(id) ||
    (facts.names.get(id) ?? 0) > 1
  )
}

/**
 * Whether whitespace that ends the line of the header, after its empty
 * description blocks, changes what 10.9.8 draws: it reads that whitespace as
 * part of a name of one word, which then gets the generated id, and something
 * else names one of the two ids. That is a vertex, a style, or another
 * subgraph, or, where the dagre layout sets their classes on a subgraph, a
 * class or a click after its `end` (docs/flowchart.md, Subgraph header).
 */
export function changesIdByBlanksAfterBlocks(
  source: Source,
  subgraph: FlowchartSubgraphStatement,
): boolean {
  const { body, diagramType } = source.root
  const name = subgraph.name.value
  if (
    body.type !== "FlowchartDiagram" ||
    diagramType === "swimlane" ||
    [...name].some(isWhitespace) ||
    hasSpaceBeforeOneWordName(source, subgraph)
  )
    return false
  const facts = factsOf(source, body)
  const generated = facts.generated.get(subgraph)
  if (generated === undefined || generated === name) return false

  /** Whether something other than this subgraph names the id. */
  function isNamed(id: string): boolean {
    return (
      facts.vertices.has(id) ||
      (facts.names.get(id) ?? 0) > (id === name ? 1 : 0) ||
      (diagramType === "flowchart-v2" &&
        [facts.classed, facts.clicked].some(
          (offsets) => (offsets.get(id) ?? -1) >= subgraph.range[1],
        ))
    )
  }

  return isNamed(name) || isNamed(generated)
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
  facts: Facts,
): string[] {
  const members: string[] = []
  for (const statement of statements) {
    switch (statement.type) {
      case "FlowchartVertexStatement": {
        const groups = [
          statement.first,
          ...statement.links.map((link) => link.target),
        ].map((group) => group.vertices.map((vertex) => vertex.id.name))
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
      case "FlowchartSubgraphStatement":
        members.push(collectSubgraph(source, statement, facts))
        break
      case "FlowchartStyleStatement":
        facts.vertices.add(statement.id.name)
        break
      case "FlowchartClassStatement":
        for (const id of statement.ids) {
          if (id !== null) facts.classed.set(id.name, statement.range[0])
        }
        break
      case "FlowchartClickCallbackStatement":
      case "FlowchartClickUrlStatement":
        for (const id of statement.ids) {
          if (id !== null) facts.clicked.set(id.name, statement.range[0])
        }
        break
      case "FlowchartAccTitleStatement":
      case "FlowchartAccDescrStatement":
      case "FlowchartAccDescrBlockStatement":
        if (statement.value !== null) members.push(statement.value.value)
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
 * Walks the statements of an agentflow diagram as `collectMembers` walks those
 * of a flowchart: a flow is a cluster, and the members of a `global` block go
 * to `global`.
 */
function collectFlowMembers(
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
        ].map((group) => group.vertices.map((vertex) => vertex.id.name))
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
        members.push(collectFlow(statement, facts, global))
        break
      case "AgentflowConnectorStatement": {
        const id = nameText(statement.name)
        facts.vertices.add(id)
        members.push(id)
        break
      }
      case "AgentflowGlobalStatement":
        for (const id of collectFlowMembers(statement.body, facts, global))
          global.add(id)
        break
      case "AgentflowStyleStatement":
        facts.vertices.add(statement.id.name)
        break
      default:
        break
    }
  }
  return members
}

/** Records a flow after its body, and returns its id. */
function collectFlow(
  statement: AgentflowFlowStatement,
  facts: Facts,
  global: Set<string>,
): string {
  const members = collectFlowMembers(statement.body, facts, global)
  const id =
    statement.name === null
      ? `subGraph${facts.clusters.length}`
      : nameText(statement.name)
  facts.clusters.push({
    id,
    members,
    directions: statement.body
      .filter((item) => item.type === "AgentflowDirectionStatement")
      .map((item) => item.range[0]),
  })
  return id
}

/** The text of the name of a flow or a connector, without the whitespace at its ends. */
function nameText(name: AgentflowName): string {
  return name.parts
    .map((part) => (part.type === "AgentflowLabel" ? part.value : ""))
    .join("")
    .trim()
}

/** Records a subgraph after its body, and returns its id. */
function collectSubgraph(
  source: Source,
  statement: FlowchartSubgraphStatement,
  facts: Facts,
): string {
  const members = collectMembers(source, statement.body, facts)
  const generated = `subGraph${facts.clusters.length}`
  facts.generated.set(statement, generated)
  const id = subgraphId(source, statement, generated)
  const name = statement.name.value.trim()
  facts.names.set(name, (facts.names.get(name) ?? 0) + 1)
  facts.clusters.push({
    id,
    members,
    directions: statement.body
      .filter((item) => item.type === "FlowchartDirectionStatement")
      .map((item) => item.range[0]),
  })
  return id
}

/**
 * The id of a subgraph: its name text without the whitespace at its ends, or
 * `subGraph` and the number of the subgraphs closed before it where there is
 * no title and the name text holds whitespace, also at its ends, or whitespace
 * stands before a name of one word (see `hasSpaceBeforeOneWordName`).
 */
function subgraphId(
  source: Source,
  statement: FlowchartSubgraphStatement,
  generated: string,
): string {
  const text = statement.name.value
  return statement.title === null &&
    ([...text].some(isWhitespace) ||
      hasSpaceBeforeOneWordName(source, statement))
    ? generated
    : text.trim()
}

/**
 * The subgraphs with the members that mermaid.js keeps: the empty and the
 * repeated members are left out, and so are the id of the subgraph itself and
 * the members that a subgraph closed before it has. A subgraph whose id an
 * earlier one has adds its members to that one, which keeps its direction.
 */
function withMembersLeftOut(clusters: readonly Cluster[]): Cluster[] {
  const kept = new Map<string, Cluster>()
  const taken = new Set<string>()
  for (const cluster of clusters) {
    const members = [...new Set(cluster.members)].filter(
      (member) =>
        member.trim() !== "" && member !== cluster.id && !taken.has(member),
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
