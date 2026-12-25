import type {
  RailroadBodyItem,
  RailroadDiagram,
  RailroadRule,
} from "@mmd-toolkit/ast"
import { doc } from "prettier"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import { changedSemicolonLines, lineStartOf } from "./kept-lines.ts"
import {
  layoutRailroadHeader,
  layoutRailroadStatement,
} from "./railroad-layout.ts"
import { findFirstIndex } from "./source.ts"

const { printDocToString } = doc.printer

/** Keep the block's placement of comments, directives and neighboring rules. */
function printerWith(
  lines: ReadonlyMap<RailroadBodyItem, "joined" | "kept">,
): FlatHiddenPrinter {
  return createFlatHiddenDiagramPrinter<RailroadDiagram, RailroadBodyItem>({
    type: "RailroadDiagram",
    ignoredType: "RailroadIgnoredText",
    header: layoutRailroadHeader,
    statement: (source, item) =>
      layoutRailroadStatement(source, item, lines.get(item) ?? "calls"),
    needsNoLineEnd: () => true,
  })
}

const ordinary = printerWith(new Map())

/**
 * What is tried in turn where a printed line takes a different `;`: first only
 * the first rule of the changed text, whose line breaks can part the line by
 * themselves, then every rule of that text. The ordinary gaps can still join
 * where the gaps of an IR call cannot.
 */
const relayouts = [
  { next: "joined", firstOnly: true },
  { next: "kept", firstOnly: true },
  { next: "kept", firstOnly: false },
] as const

/**
 * Read the lines of the whole candidate once per layout, since a terminator
 * and a hidden form can keep another rule on the line (docs/railroad.md,
 * Semicolons). Only the rules on a changed line need another layout, and the
 * number of layouts does not grow with the diagram.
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
    const lines = new Map<RailroadRule, "joined" | "kept">()
    for (const { next, firstOnly } of relayouts) {
      if (next === "joined" && source.root.diagramType !== "railroad") continue
      const { formatted } = printDocToString(candidate, {
        printWidth: options.printWidth,
        tabWidth: options.tabWidth,
        useTabs: options.useTabs,
      })
      const changed = changedSemicolonLines(source, start, formatted)
      if (changed.length === 0) break
      for (const [from, to] of changed) {
        const first = findFirstIndex(rules, (rule) => rule.range[1] > from)
        for (let index = first; index < rules.length; index++) {
          const rule = rules[index]
          if (rule.range[0] >= to || (firstOnly && index > first)) break
          if (lines.get(rule) !== "kept") lines.set(rule, next)
        }
      }
      candidate = printerWith(lines).print(path, options, print, source)
    }
    return candidate
  },
}
