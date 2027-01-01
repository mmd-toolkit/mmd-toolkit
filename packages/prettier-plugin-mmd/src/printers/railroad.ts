import type {
  RailroadAccDescrBlockStatement,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadRule,
} from "@mmd-toolkit/ast"
import { doc } from "prettier"
import { appendItems } from "./collections.ts"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import {
  canIgnoreSemicolon,
  lineEndOf,
  lineStartOf,
  neededKeeps,
  printedBodyReadsAsWritten,
} from "./kept-lines.ts"
import {
  layoutRailroadHeader,
  layoutRailroadStatement,
} from "./railroad-layout.ts"
import type { Source } from "./source.ts"
import { removeQuoteMarks } from "./tag-attributes.ts"

const { printDocToString } = doc.printer

/** A rule or description opening gap that can keep its written form. */
type KeptUnit = RailroadRule | RailroadAccDescrBlockStatement

/** The four dialects share one flat body and its hidden-form boundaries. */
function printerWith(
  asWritten: ReadonlySet<RailroadBodyItem>,
): FlatHiddenPrinter {
  return createFlatHiddenDiagramPrinter<RailroadDiagram, RailroadBodyItem>({
    type: "RailroadDiagram",
    ignoredType: "RailroadIgnoredText",
    header: layoutRailroadHeader,
    statement: (source, item) =>
      layoutRailroadStatement(source, item, asWritten.has(item)),
    needsNoLineEnd: () => true,
    // A block comment before a statement on its line has one space after it,
    // as Prettier prints it (docs/railroad.md, Comments).
    spacesLeadingComment: true,
    // The arguments of a call of a rule of `railroad-beta` go to lines of
    // their own, also where the rule is written on one line (docs/railroad.md,
    // Long lines).
    breaksOwnLines: (source, item) =>
      source.root.diagramType === "railroad" && item.type === "RailroadRule",
  })
}

const ordinary = printerWith(new Set())

/**
 * The rules and description opening gaps whose print can change which `;` the
 * line rule ignores. The units that share a written line are judged together,
 * with the whole of their lines.
 */
function findKeptCandidates(source: Source, body: RailroadDiagram): KeptUnit[] {
  if (!canIgnoreSemicolon(source, body.range[0], source.text.length)) return []
  const units = body.body.filter(
    (item): item is KeptUnit =>
      item.type === "RailroadRule" ||
      item.type === "RailroadAccDescrBlockStatement",
  )
  const candidates: KeptUnit[] = []
  for (let index = 0; index < units.length;) {
    const first = index
    const start = lineStartOf(source, units[first].range[0])
    let end: number
    do {
      end = lineEndOf(source, units[index].range[1])
      index++
    } while (index < units.length && units[index].range[0] < end)
    if (canIgnoreSemicolon(source, start, end))
      appendItems(candidates, units.slice(first, index))
  }
  return candidates
}

/**
 * Print the diagram where it reads as written. Otherwise keep its rules and
 * description opening gaps, and use their tree order to give up each keep
 * that the same reading allows (docs/railroad.md, Semicolons and Description
 * blocks). No printed character positions have to match source positions.
 */
export const railroadPrinter: FlatHiddenPrinter = {
  keepsPrefix: ordinary.keepsPrefix,
  print(path, options, print, source) {
    const candidate = ordinary.print(path, options, print, source)
    const { body } = source.root
    if (body.type !== "RailroadDiagram") return candidate
    const units = findKeptCandidates(source, body)
    if (units.length === 0) return candidate

    /**
     * The text of the document `printed`, without the marks of its quotes,
     * which are no characters of the diagram.
     */
    function format(printed: typeof candidate): string {
      const { formatted } = printDocToString(printed, {
        printWidth: options.printWidth,
        tabWidth: options.tabWidth,
        useTabs: options.useTabs,
      })
      return removeQuoteMarks(formatted, source.quoteMarks)
    }

    /** The diagram with the rules and opening gaps of `kept` as written. */
    function printKeeping(kept: ReadonlySet<KeptUnit>) {
      return kept.size === 0
        ? candidate
        : printerWith(kept).print(path, options, print, source)
    }

    const needed = neededKeeps(units, (kept) =>
      printedBodyReadsAsWritten(source, format(printKeeping(kept))),
    )
    return printKeeping(needed)
  },
}
