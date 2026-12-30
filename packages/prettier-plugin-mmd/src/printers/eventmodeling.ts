import type { EventmodelingDiagram } from "@mmd-toolkit/ast"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import {
  classifyEventmodelingStatement,
  layoutEventmodelingHeader,
  layoutEventmodelingStatement,
} from "./eventmodeling-layout.ts"
import type { EventmodelingStatement } from "./eventmodeling-layout.ts"

/** Common terminals retain their source boundary; GWT uses two open bodies. */
export const eventmodelingPrinter: FlatHiddenPrinter =
  createFlatHiddenDiagramPrinter<EventmodelingDiagram, EventmodelingStatement>({
    type: "EventmodelingDiagram",
    ignoredType: "EventmodelingIgnoredText",
    bodyDepth: 0,
    header: layoutEventmodelingHeader,
    statement: layoutEventmodelingStatement,
    writtenGapBefore: (source, item) =>
      classifyEventmodelingStatement(item).kind === "common" ||
      source.joiningRegions.some(
        (region) =>
          region.end <= item.range[0] &&
          source.text.slice(region.end, item.range[0]).trim() === "",
      ),
    needsNoLineEnd: (item) =>
      item.type === "EventmodelingTimeFrameStatement" ||
      item.type === "EventmodelingResetFrameStatement" ||
      item.type === "EventmodelingModelEntityStatement" ||
      item.type === "EventmodelingGwtStatement" ||
      item.type === "EventmodelingAccDescrBlockStatement",
    acceptsNoLineEnd: (item) => {
      const { kind } = classifyEventmodelingStatement(item)
      return kind === "common" || kind === "data"
    },
    prefixes: (item) => ("textBefore" in item ? item.textBefore : []),
    splitsHeaderLineBeforeForms: true,
    splitsHiddenLines: (item) =>
      classifyEventmodelingStatement(item).kind === "gwt",
    inlineGapBefore: (item) =>
      item.type === "EventmodelingIgnoredText" ? undefined : "space",
  })
