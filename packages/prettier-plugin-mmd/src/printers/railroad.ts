import type {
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
 * rules on a line that it reads otherwise than as written as they are written.
 * Keeping a rule can change what a neighboring line reads, so the lines are
 * read again until no more rules are kept. Then each kept rule, in order, is
 * printed again where the text still reads as written (docs/railroad.md,
 * Semicolons).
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
    const rules = body.body.filter(
      (item): item is RailroadRule => item.type === "RailroadRule",
    )
    if (rules.length === 0) return candidate
    const start = lineStartOf(source, rules[0].range[0])
    const asWritten = new Set<RailroadRule>()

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
          let index = findFirstIndex(rules, (rule) => rule.range[1] > from);
          index < rules.length && rules[index].range[0] < to;
          index++
        )
          asWritten.add(rules[index])
      }
      if (asWritten.size === kept) break
      candidate = printerWith(asWritten).print(path, options, print, source)
    }
    if (asWritten.size === 0) return candidate

    /** The diagram with the rules of `kept` as written. */
    function printKeeping(kept: ReadonlySet<RailroadRule>) {
      return printerWith(kept).print(path, options, print, source)
    }

    const needed = neededKeeps(
      rules.filter((rule) => asWritten.has(rule)),
      (kept) => printedBodyReadsAsWritten(source, format(printKeeping(kept))),
    )
    return needed.size === asWritten.size ? candidate : printKeeping(needed)
  },
}
