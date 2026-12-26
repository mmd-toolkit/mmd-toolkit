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
import { holdsStatements } from "./graph-kept-lines.ts"
import type { Source } from "./source.ts"
import { findStructuralToken, isWhitespace, textRead } from "./source.ts"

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
    collectFlowMembers(diagram.body, facts, global)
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
 * `collectFlowMembers` lists those that the decisions on the figure read; the
 * accessibility values and `;` are added here.
 */
function findFlowMembers(
  source: Source,
  statements: readonly AgentflowStatement[],
): string[] {
  const [first] = statements
  if (first === undefined) return []
  const facts = factsBefore(source, first.range[0])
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
 * Whether mermaid.js leaves `member` out of a subgraph or a flow, whatever its
 * own statements give: a subgraph or a flow that closes before it has the
 * member, a `global` block has it, or it is the id of the subgraph or the flow
 * (db-from-tree/flowchart.md and db-from-tree/agentflow.md, Building the
 * summary from the tree). The id `;` of a subgraph does not count.
 */
function isMemberLeftOut(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
  member: string,
): boolean {
  if ((claimsOf(source).get(member) ?? Infinity) < container.range[1])
    return true
  if (container.type === "AgentflowFlowStatement")
    return isIdOfFlow(source, container, member)
  // Before 12.3.0, a subgraph with the id `;` takes a `;` that is added to its
  // body for itself, and mermaid.js rejects the diagram (docs/flowchart.md,
  // Statements one per line).
  if (member === ";") return false
  const { body } = source.root
  return (
    body.type === "FlowchartDiagram" &&
    factsOf(source, body, "name").clusters.some(
      (cluster) => cluster.end === container.range[1] && cluster.id === member,
    )
  )
}

/** A statement block that can hold a `;` statement. */
type Block =
  FlowchartSubgraphStatement | AgentflowFlowStatement | AgentflowGlobalStatement

/**
 * The `;` on the lines that stay together, since mermaid.js would list other
 * members in the subgraphs or the flows without them (docs/flowchart.md,
 * Semicolons). `lines` holds the `;` that moving the closings of each line
 * would leave to the line rule. The lines are lost one by one where the members
 * are still those of the source, so that losing all of them at once leaves
 * those too. The later come before the earlier, so that the first that gives a
 * member stays. Those with a `;` of a `global` come last: where the flows lose
 * theirs, which the `global` takes from them, its own can go too.
 */
export function findMemberSemicolons(
  source: Source,
  diagram: FlowchartDiagram | AgentflowDiagram,
  lines: readonly (readonly number[])[],
): ReadonlySet<number> {
  const blocks = findNodes(diagram, holdsStatements)
  const semicolons = new Set<number>()
  const inGlobal = new Set<number>()
  for (const block of blocks) {
    for (const { type, range } of block.body) {
      if (
        type !== "FlowchartEmptyStatement" &&
        type !== "AgentflowEmptyStatement"
      )
        continue
      semicolons.add(range[0])
      if (block.type === "AgentflowGlobalStatement") inGlobal.add(range[0])
    }
  }

  /** Whether the line holds a `;` of a `global`. */
  function isOfGlobal(line: readonly number[]): boolean {
    return line.some((offset) => inGlobal.has(offset))
  }

  const needed = new Set<number>()
  const lost = new Set<number>()
  const written = writeMemberLists(source, diagram, blocks, lost)
  const losing = lines
    .filter((line) => line.some((offset) => semicolons.has(offset)))
    .toSorted(
      (a, b) => Number(isOfGlobal(a)) - Number(isOfGlobal(b)) || b[0] - a[0],
    )
  for (const line of losing) {
    for (const offset of line) lost.add(offset)
    if (writeMemberLists(source, diagram, blocks, lost) === written) continue
    for (const offset of line) {
      lost.delete(offset)
      needed.add(offset)
    }
  }
  return needed
}

/**
 * The members that mermaid.js lists in each subgraph or flow, written out as
 * one text, as they are without the statements that start at the offsets in
 * `lost`.
 */
function writeMemberLists(
  source: Source,
  diagram: FlowchartDiagram | AgentflowDiagram,
  blocks: readonly Block[],
  lost: ReadonlySet<number>,
): string {
  /** Whether the statement is still there. */
  function isLeft(statement: FlowchartStatement | AgentflowStatement): boolean {
    return !lost.has(statement.range[0])
  }

  /** The members that the statements of a block give it. */
  function membersOf(block: Block): string[] {
    return block.type === "FlowchartSubgraphStatement"
      ? findSubgraphMembers(source, block.body.filter(isLeft))
      : findFlowMembers(source, block.body.filter(isLeft))
  }

  const global = new Set(
    blocks
      .filter((block) => block.type === "AgentflowGlobalStatement")
      .flatMap(membersOf),
  )
  const blocksByEnd = new Map(blocks.map((block) => [block.range[1], block]))
  const clusters = factsOf(source, diagram, "name").clusters.map((cluster) => ({
    ...cluster,
    members: membersOf(blocksByEnd.get(cluster.end)!).filter(
      (member) => !global.has(member),
    ),
  }))
  return JSON.stringify(
    withMembersLeftOut(clusters).map(({ id, members }) => [id, members]),
  )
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

const flowMembersBySource = new WeakMap<
  Source,
  ReadonlyMap<number, readonly string[]>
>()

/**
 * The members that the statements of each flow give it, by the offset at which
 * its `end` closes it, found once per source.
 */
function flowMembersByEnd(
  source: Source,
): ReadonlyMap<number, readonly string[]> {
  const cached = flowMembersBySource.get(source)
  if (cached !== undefined) return cached
  const flows = findNodes(
    source.root.body,
    (node) => node.type === "AgentflowFlowStatement",
  ) as AgentflowFlowStatement[]
  const members = new Map(
    flows.map((flow) => [flow.range[1], findFlowMembers(source, flow.body)]),
  )
  flowMembersBySource.set(source, members)
  return members
}

/**
 * The first member that a later statement of the id of `container` adds to the
 * subgraph or the flow, or `undefined` where none adds a member.
 */
function firstLaterMember(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
): string | undefined {
  const later = clustersOfId(source, container).filter(
    (item) => item.end > container.range[1],
  )
  if (later.length === 0) return undefined
  const flowMembers = flowMembersByEnd(source)
  const claims = claimsOf(source)
  for (const { id, end, members } of later) {
    // The members of a flow in `clusters` hold no `;`.
    const added = (flowMembers.get(end) ?? members).find(
      (member) =>
        member.trim() !== "" &&
        member !== id &&
        (claims.get(member) ?? Infinity) >= end,
    )
    if (added !== undefined) return added
  }
  return undefined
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
 * Whether a `;` at `offset` in a subgraph or a flow leaves its members as they
 * are: what mermaid.js keeps of the list with that `;` after the statements
 * that end before it is what it keeps of the list without it, or that list and
 * then the `;`, where the `;` is also the first member that a later statement
 * of the same id adds. It leaves them too in a subgraph with the id `;` that
 * already has one (`hasOwnSemicolon`). Not where one of the statements before it
 * may give `hasOwnProperty`, which no member may follow. The ids are those of
 * the pinned version, which reads a name after spaces as the id
 * (`SpacedNameId`).
 */
export function holdsSemicolonMember(
  source: Source,
  container: FlowchartSubgraphStatement | AgentflowFlowStatement,
  offset: number,
): boolean {
  /** Whether the statement ends before the `;` at `offset`. */
  function isBefore(
    statement: FlowchartStatement | AgentflowStatement,
  ): boolean {
    return statement.range[1] <= offset
  }

  /** The members that the statements give, before any is left out. */
  const members =
    container.type === "FlowchartSubgraphStatement"
      ? findSubgraphMembers(source, container.body)
      : findFlowMembers(source, container.body)
  const count =
    container.type === "FlowchartSubgraphStatement"
      ? findSubgraphMembers(source, container.body.filter(isBefore)).length
      : findFlowMembers(source, container.body.filter(isBefore)).length
  const before = members.slice(0, count)
  // agentflow adds no member twice from a later statement of an id, not even
  // `__proto__`.
  const repeatsProto =
    container.type === "FlowchartSubgraphStatement" ||
    clustersOfId(source, container)[0]?.end === container.range[1]

  /**
   * What mermaid.js adds of a list: the first of equal members, but every
   * `__proto__` where it repeats, and none that it leaves out of the container.
   */
  function keep(list: readonly string[]): string[] {
    return list.filter(
      (member, index) =>
        ((repeatsProto && member === "__proto__") ||
          list.indexOf(member) === index) &&
        !isMemberLeftOut(source, container, member),
    )
  }

  /** Whether two lists of members are the same. */
  function isSame(one: readonly string[], other: readonly string[]): boolean {
    return (
      one.length === other.length &&
      one.every((member, index) => member === other[index])
    )
  }

  const kept = keep(members)
  const withSemicolon = keep([...before, ";", ...members.slice(count)])
  return (
    (isSame(kept, withSemicolon) ||
      (isSame([...kept, ";"], withSemicolon) &&
        firstLaterMember(source, container) === ";") ||
      hasOwnSemicolon(source, container)) &&
    !before.some((member) => member.trim() === "hasOwnProperty")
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
  spacedNameId: SpacedNameId,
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
        members.push(collectSubgraph(source, statement, facts, spacedNameId))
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
