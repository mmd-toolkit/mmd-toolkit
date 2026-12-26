import type {
  RailroadAccDescrBlockStatement,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadRule,
} from "@mmd-toolkit/ast"
import { doc } from "prettier"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import { neededKeeps, printedBodyReadsAsWritten } from "./kept-lines.ts"
import {
  layoutRailroadHeader,
  layoutRailroadStatement,
} from "./railroad-layout.ts"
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
  })
}

const ordinary = printerWith(new Set())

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
    if (
      body.type !== "RailroadDiagram" ||
      !source.text.includes(":") ||
      !source.text.includes("#")
    )
      return candidate
    const units = body.body.filter(
      (item): item is KeptUnit =>
        item.type === "RailroadRule" ||
        item.type === "RailroadAccDescrBlockStatement",
    )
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

    if (printedBodyReadsAsWritten(source, format(candidate))) return candidate

    /** The diagram with the rules and opening gaps of `kept` as written. */
    function printKeeping(kept: ReadonlySet<KeptUnit>) {
      return printerWith(kept).print(path, options, print, source)
    }

    const needed = neededKeeps(units, (kept) =>
      printedBodyReadsAsWritten(source, format(printKeeping(kept))),
    )
    return printKeeping(needed)
  },
}
