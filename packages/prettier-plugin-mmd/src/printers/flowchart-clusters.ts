import type {
  AgentflowDiagram,
  AgentflowFlowStatement,
  AgentflowGlobalStatement,
  AgentflowName,
  AgentflowStatement,
  FlowchartDiagram,
  FlowchartStatement,
  FlowchartSubgraphStatement,
  FlowchartVertexGroup,
} from "@mmd-toolkit/ast"
import { appendItems, findNodes } from "./collections.ts"
import { hasSpaceAroundBlocks } from "./flowchart-kept-lines.ts"
import type { Source } from "./source.ts"
import { findStructuralToken, isWhitespace, textRead } from "./source.ts"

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
  const known = new Set([...facts.vertices, ...kept.map((item) => item.id)])
  return kept.map((item) => ({
    ...item,
    members: item.members.filter((member) => known.has(member)),
  }))
}

/** The facts of each diagram, found once per source. */
const factsBySource = new WeakMap<Source, Facts>()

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
): Facts {
  const cached = factsBySource.get(source)
  if (cached !== undefined) return cached
  const facts = emptyFacts()
  if (diagram.type === "FlowchartDiagram") {
    collectMembers(source, diagram.body, false, facts)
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
    const id = name.value.trim()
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
 * The members that statements of a subgraph give it, in the order of the
 * specification, without the blank ones (diagrams/flowchart.md, Subgraph
 * members).
 */
export function findSubgraphMembers(
  source: Source,
  statements: readonly FlowchartStatement[],
): string[] {
  const members = collectMembers(source, statements, true, emptyFacts())
  return members.filter((member) => member.trim() !== "")
}

/**
 * The members that statements of a flow give it, without the blank ones
 * (diagrams/agentflow.md, Rejections outside the grammar).
 * `collectFlowMembers` lists those that the decisions on the figure read; the
 * accessibility values and `;` are added here.
 */
export function findFlowMembers(
  statements: readonly AgentflowStatement[],
): string[] {
  const facts = emptyFacts()
  const members = statements.flatMap((statement) => {
    switch (statement.type) {
      case "AgentflowAccTitleStatement":
      case "AgentflowAccDescrStatement":
      case "AgentflowAccDescrBlockStatement":
        return statement.value === null ? [] : [statement.value.value]
      case "AgentflowEmptyStatement":
        return [";"]
      default:
        return collectFlowMembers([statement], facts, new Set())
    }
  })
  return members.filter((member) => member.trim() !== "")
}

const claimsBySource = new WeakMap<Source, ReadonlyMap<string, number>>()

/**
 * For each member, the offset from which it is taken: where the first subgraph
 * or flow that has it closes, or 0 for a member of a `global` block. A subgraph
 * or a flow does not have its own id as a member, so it takes that from no
 * other. For a flow only the `;` is to be asked for: the generated id of a flow
 * without a name is not the one that mermaid.js gives.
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
    for (const { id, members, end } of factsOf(source, body).clusters) {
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
    ) as (AgentflowFlowStatement | AgentflowGlobalStatement)[]
    for (const container of containers) {
      const members = findFlowMembers(container.body)
      if (container.type === "AgentflowGlobalStatement") claim(members, 0)
      else {
        claim(
          members.filter((member) => !isNameOfFlow(container, member)),
          container.range[1],
        )
      }
    }
  }
  claimsBySource.set(source, claims)
  return claims
}

/**
 * Whether mermaid.js leaves `member` out of a subgraph or a flow, whatever its
 * own statements give: a subgraph or a flow that closes before it has the
 * member, a `global` block has it, or it is the id of the subgraph or the flow
 * (db-from-tree/flowchart.md and db-from-tree/agentflow.md, Building the
 * summary from the tree). The id `;` of a subgraph does not count.
 */
export function isMemberLeftOut(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
  member: string,
): boolean {
  if ((claimsOf(source).get(member) ?? Infinity) < container.range[1])
    return true
  if (container.type === "AgentflowFlowStatement")
    return isNameOfFlow(container, member)
  // Before 12.3.0, a subgraph with the id `;` takes a `;` that is added to its
  // body for itself, and mermaid.js rejects the diagram (docs/flowchart.md,
  // Statements one per line).
  if (member === ";") return false
  const { body } = source.root
  return (
    body.type === "FlowchartDiagram" &&
    factsOf(source, body).clusters.some(
      (cluster) => cluster.end === container.range[1] && cluster.id === member,
    )
  )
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
): string[] {
  const members: string[] = []
  for (const statement of statements) {
    switch (statement.type) {
      case "FlowchartVertexStatement": {
        for (const link of statement.links) {
          if (link.id !== null) facts.otherIds.add(link.id.name)
        }
        const groups = [
          statement.first,
          ...statement.links.map((link) => link.target),
        ].map((group) => collectVertexGroup(group, facts))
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
          if (id !== null) facts.vertices.add(id.name)
        }
        break
      case "FlowchartClickCallbackStatement":
      case "FlowchartClickUrlStatement":
        for (const id of statement.ids) {
          if (id !== null) facts.otherIds.add(id.name)
        }
        break
      case "FlowchartAccTitleStatement":
      case "FlowchartAccDescrStatement":
      case "FlowchartAccDescrBlockStatement":
        if (statement.value !== null) {
          const value = statement.value.value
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
  group: FlowchartVertexGroup,
  facts: Facts,
): string[] {
  const ids: string[] = []
  for (const vertex of group.vertices) {
    const id = vertex.id.name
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
    end: statement.range[1],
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

/** Whether `member` is the id that the name of the flow gives it. */
function isNameOfFlow(flow: AgentflowFlowStatement, member: string): boolean {
  return flow.name !== null && nameText(flow.name) === member
}

/** Records a subgraph after its body, and returns its id. */
function collectSubgraph(
  source: Source,
  statement: FlowchartSubgraphStatement,
  facts: Facts,
): string {
  const members = collectMembers(source, statement.body, true, facts)
  const id = subgraphId(source, statement, facts.clusters.length)
  const name = statement.name.value.trim()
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
 * no title and the name text holds whitespace, also at its ends, or whitespace
 * stands before a name of one word (see `hasSpaceBeforeOneWordName`).
 */
function subgraphId(
  source: Source,
  statement: FlowchartSubgraphStatement,
  closed: number,
): string {
  const text = statement.name.value
  return statement.title === null &&
    ([...text].some(isWhitespace) ||
      hasSpaceBeforeOneWordName(source, statement) ||
      hasSpaceAroundBlocks(source, statement))
    ? `subGraph${closed}`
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
