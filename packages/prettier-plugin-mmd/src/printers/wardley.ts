import type {
  WardleyDiagram,
  WardleyBodyItem,
  WardleyPipelineBodyItem,
} from "@mmd-toolkit/ast"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import {
  layoutWardleyHeader,
  layoutWardleyStatement,
  wardleySuffixes,
} from "./wardley-layout.ts"

/** Top-level statements and pipeline members share one hidden-body printer. */
export const wardleyPrinter: FlatHiddenPrinter = createFlatHiddenDiagramPrinter<
  WardleyDiagram,
  WardleyBodyItem | WardleyPipelineBodyItem
>({
  type: "WardleyDiagram",
  ignoredType: "WardleyIgnoredText",
  header: layoutWardleyHeader,
  statement: layoutWardleyStatement,
  suffixes: wardleySuffixes,
})
