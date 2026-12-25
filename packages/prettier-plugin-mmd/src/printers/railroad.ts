import type {
  RailroadBodyItem,
  RailroadDiagram,
  RailroadRule,
} from "@mmd-toolkit/ast"
import { doc } from "prettier"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import { lineStartOf, readPrintedRuleLines } from "./kept-lines.ts"
import {
  breaksCallArguments,
  canWrapCalls,
  layoutRailroadHeader,
  layoutRailroadStatement,
} from "./railroad-layout.ts"
import { findFirstIndex } from "./source.ts"

const { printDocToString } = doc.printer

/** Keep the block's placement of comments, directives and neighboring rules. */
function printerWith(
  onOneLine: ReadonlySet<RailroadBodyItem>,
  keepingBreaks: ReadonlySet<RailroadBodyItem>,
): FlatHiddenPrinter {
  return createFlatHiddenDiagramPrinter<RailroadDiagram, RailroadBodyItem>({
    type: "RailroadDiagram",
    ignoredType: "RailroadIgnoredText",
    header: layoutRailroadHeader,
    statement: (source, item) =>
      layoutRailroadStatement(
        source,
        item,
        onOneLine.has(item),
        keepingBreaks.has(item),
      ),
    needsNoLineEnd: () => true,
  })
}

const ordinary = printerWith(new Set(), new Set())

/**
 * Read the lines of the whole candidate, since a terminator and a hidden form
 * can keep another rule on the line, and read each new candidate again until
 * it asks for nothing more (docs/railroad.md, Semicolons). On a line that
 * takes a different `;`, the rules first get their calls on one line, and then
 * the line gets back the line breaks of the input that part it. Both sets only
 * grow, so this ends.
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
    const onOneLine = new Set<RailroadRule>()
    const keepingBreaks = new Set<RailroadRule>()

    /** The rules that hold a part of the source from `from` to `to`. */
    function rulesIn(from: number, to: number): RailroadRule[] {
      const found: RailroadRule[] = []
      for (
        let index = findFirstIndex(rules, (rule) => rule.range[1] > from);
        index < rules.length && rules[index].range[0] < to;
        index++
      )
        found.push(rules[index])
      return found
    }

    /** Whether the calls of the rule may still go to argument lines. */
    function mayWrap(rule: RailroadRule): boolean {
      return !onOneLine.has(rule) && canWrapCalls(source, rule)
    }

    for (;;) {
      const { formatted } = printDocToString(candidate, {
        printWidth: options.printWidth,
        tabWidth: options.tabWidth,
        useTabs: options.useTabs,
      })
      const { changed, stretches } = readPrintedRuleLines(
        source,
        start,
        formatted,
      )
      // A join can bring a stretch onto a line of a rule whose call is broken
      // into argument lines. A second formatting would read the stretch there
      // and keep the call on one line, so it stays on one line now.
      const joining = new Set(
        stretches
          .flatMap(([from, to]) => rulesIn(from, to + 1))
          .filter((rule) => mayWrap(rule) && breaksCallArguments(source, rule)),
      )
      let parted = false
      for (const line of changed) {
        // Argument lines and the gaps of a call go first: with its calls on
        // one line a rule has the gaps that the line breaks are decided on.
        const wrapping = rulesIn(...line.range).filter(mayWrap)
        for (const rule of wrapping) joining.add(rule)
        if (wrapping.length > 0) continue
        // A rule that holds a break which parts the line keeps all of its
        // line breaks, as written.
        for (const rule of line.breaks.flatMap((at) => rulesIn(at, at + 1))) {
          parted ||= !keepingBreaks.has(rule)
          keepingBreaks.add(rule)
        }
      }
      if (!parted && joining.size === 0) return candidate
      for (const rule of joining) onOneLine.add(rule)
      candidate = printerWith(onOneLine, keepingBreaks).print(
        path,
        options,
        print,
        source,
      )
    }
  },
}
