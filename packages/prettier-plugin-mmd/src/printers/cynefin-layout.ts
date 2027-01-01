import type {
  Node,
  CynefinDiagram,
  CynefinBodyItem,
  CynefinDomainItem,
  CynefinIgnoredText,
} from "@mmd-toolkit/ast"
import type { AtomLayout, GapRule } from "./atoms.ts"
import type { HiddenOpenBlockLayout } from "./flat-hidden-diagram.ts"
import { layoutCommonDescription, layoutCommonLine } from "./common-layout.ts"
import { printAbsentItems, readGap } from "./gap.ts"
import { protectHiddenGaps } from "./hidden-forms.ts"
import {
  collectAtoms,
  collectValueNodes,
  expectToken,
  headerColonRules,
  keptAsWritten,
  protectSemicolonPrefixes,
} from "./layout.ts"
import type { Source } from "./source.ts"
import { findStructuralToken, isWhitespace, previousRead } from "./source.ts"

/** Strings, common values and native forms retain their authored spelling. */
export const cynefinValueNodeTypes: ReadonlySet<Node["type"]> = new Set([
  "StringLiteral",
  "CynefinLiteral",
  "CynefinIgnoredText",
])

type CynefinStatement = CynefinBodyItem | CynefinDomainItem

/** The spaces between statements and between items of a domain on one line. */
export function cynefinInlineGapBefore(item: Node): GapRule | undefined {
  if (item.type === "CynefinDomainItem")
    return item.textBefore.length === 0 ? "space" : undefined
  return item.type.endsWith("Statement") ? "space" : undefined
}

/**
 * Whether printing the gap inserts whitespace that the line rule reads.
 * A directive between touching items can keep them touching even where the
 * ordinary rule calls for a space (docs/compatibility.md, A description
 * block on one line).
 */
export function addsCynefinSpaceBefore(source: Source, item: Node): boolean {
  const rule = cynefinInlineGapBefore(item)
  if (rule !== "space") return false
  const end = item.range[0]
  const before = previousRead(source, end)
  if (before < 0 || isWhitespace(source.text[before])) return false
  const start = before + 1
  if (start === end) return true
  const gap = readGap(source, start, end, true)
  const run = gap.leading ?? gap.trailing
  return (
    !gap.breaksLine &&
    run !== null &&
    printAbsentItems(source, start, end, run, rule)?.spaced === true
  )
}

/** Keep the optional authored header colon (docs/cynefin.md, Header). */
export function layoutCynefinHeader(
  source: Source,
  diagram: CynefinDiagram,
): AtomLayout {
  const keyword = expectToken(
    findStructuralToken(
      source,
      diagram.textBeforeHeader.at(-1)?.range[1] ?? diagram.range[0],
    ),
    "the cynefin header",
  )
  const next = findStructuralToken(source, keyword.range[1])
  const end = next?.value === ":" ? next.range[1] : keyword.range[1]
  const atoms = collectAtoms(source, keyword.range[0], end, [], [])
  return {
    atoms: protectSemicolonPrefixes(source, keyword.range[0], end, atoms),
    rules: headerColonRules(next),
    outdented: new Set(),
    lineBreaks: "kept",
  }
}

/**
 * Domains need no closer or EOL; their item sequence uses the shared body path
 * (diagrams/cynefin.md, Grammar; docs/cynefin.md, Domains and items).
 * Other components separate by one space, with shared common/hidden layouts.
 */
export function layoutCynefinStatement(
  source: Source,
  statement: CynefinStatement,
): AtomLayout | HiddenOpenBlockLayout<CynefinStatement> {
  const [start, end] = statement.range
  if (statement.type === "CynefinDomainStatement") {
    const atoms = protectSemicolonPrefixes(
      source,
      start,
      end,
      collectAtoms(
        source,
        start,
        end,
        collectValueNodes(statement, cynefinValueNodeTypes),
        [],
      ),
    )
    const headerEnd = atoms[0].end
    return {
      header: keptAsWritten(start, headerEnd),
      body: [...statement.textAfterName, ...statement.items],
      end,
    }
  }
  if (statement.type === "CynefinIgnoredText") return keptAsWritten(start, end)
  const values = collectValueNodes(statement, cynefinValueNodeTypes)
  const hidden = values.filter(
    (node): node is CynefinIgnoredText => node.type === "CynefinIgnoredText",
  )
  let layout: AtomLayout
  switch (statement.type) {
    case "CynefinTitleStatement":
    case "CynefinAccTitleStatement":
    case "CynefinAccDescrStatement":
      layout = layoutCommonLine(
        source,
        statement,
        statement.type === "CynefinTitleStatement",
      )
      break
    case "CynefinAccDescrBlockStatement":
      layout = layoutCommonDescription(source, statement, cynefinValueNodeTypes)
      break
    case "CynefinTransitionStatement":
    case "CynefinDomainItem": {
      const atoms = collectAtoms(source, start, end, values, [])
      const rules = new Map<number, GapRule>()
      for (const atom of atoms.slice(1)) rules.set(atom.start, "space")
      layout = {
        atoms,
        rules,
        outdented: new Set(),
        alignedGapsBefore: new Set(
          statement.type === "CynefinDomainItem"
            ? [
                ...statement.textBefore.map((item) => item.range[0]),
                statement.label.range[0],
              ]
            : [],
        ),
        lineBreaks: "kept",
      }
      break
    }
    default:
      throw new Error(
        `prettier-plugin-mmd: unknown cynefin item ${JSON.stringify(statement satisfies never)}`,
      )
  }
  const protectedLayout = protectHiddenGaps(
    source,
    {
      ...layout,
      atoms: protectSemicolonPrefixes(source, start, end, layout.atoms),
    },
    hidden,
  )
  if (statement.type !== "CynefinTransitionStatement") return protectedLayout
  // A hidden form of a transition has one space before it, as a closed
  // directive there does (docs/cynefin.md, Arrow spacing and Label colon).
  const rules = new Map(protectedLayout.rules)
  for (const item of hidden) rules.set(item.range[0], "space")
  return { ...protectedLayout, rules }
}
