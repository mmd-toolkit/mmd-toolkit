import type {
  RailroadAccDescrBlockStatement,
  RailroadBodyItem,
  RailroadDiagram,
  RailroadRule,
} from "@mmd-toolkit/ast"
import { doc } from "prettier"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import {
  findRereadRanges,
  lineStartOf,
  neededKeeps,
  printedBodyReadsAsWritten,
} from "./kept-lines.ts"
import {
  layoutRailroadHeader,
  layoutRailroadStatement,
} from "./railroad-layout.ts"
import { findFirstIndex } from "./source.ts"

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
 * Print the diagram, read the printed lines with the line rule, and print the
 * rules and description opening gaps on a line that it reads otherwise than
 * as written as they are written. Keeping a unit can change what a neighboring
 * line reads, so the lines are read again until no more units are kept. Then
 * each kept unit, in order, is printed again where the text still reads as
 * written (docs/railroad.md, Semicolons and Description blocks).
 */
export const railroadPrinter: FlatHiddenPrinter = {
  keepsPrefix: ordinary.keepsPrefix,
  print(path, options, print, source) {
    let candidate = ordinary.print(path, options, print, source)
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
    const start = lineStartOf(source, units[0].range[0])
    const asWritten = new Set<KeptUnit>()

    /** The text of the document `printed`. */
    function format(printed: typeof candidate): string {
      return printDocToString(printed, {
        printWidth: options.printWidth,
        tabWidth: options.tabWidth,
        useTabs: options.useTabs,
      }).formatted
    }

    for (;;) {
      const formatted = format(candidate)
      const kept = asWritten.size
      for (const [from, to] of findRereadRanges(source, start, formatted)) {
        for (
          let index = findFirstIndex(units, (unit) => unit.range[1] > from);
          index < units.length && units[index].range[0] < to;
          index++
        )
          asWritten.add(units[index])
      }
      if (asWritten.size === kept) break
      candidate = printerWith(asWritten).print(path, options, print, source)
    }
    if (asWritten.size === 0) return candidate

    /** The diagram with the rules and opening gaps of `kept` as written. */
    function printKeeping(kept: ReadonlySet<KeptUnit>) {
      return printerWith(kept).print(path, options, print, source)
    }

    const needed = neededKeeps(
      units.filter((unit) => asWritten.has(unit)),
      (kept) => printedBodyReadsAsWritten(source, format(printKeeping(kept))),
    )
    return needed.size === asWritten.size ? candidate : printKeeping(needed)
  },
}
