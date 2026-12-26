import type { PieDiagram, PieBodyItem } from "@mmd-toolkit/ast"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import { findKeptTailStart } from "./acc-value-join.ts"
import {
  keepsPieHeaderLine,
  layoutPieHeader,
  layoutPieStatement,
} from "./pie-layout.ts"

/** The flat pie body uses shared hidden-form and prefix preservation. */
export const piePrinter: FlatHiddenPrinter = createFlatHiddenDiagramPrinter<
  PieDiagram,
  PieBodyItem
>({
  type: "PieDiagram",
  ignoredType: "PieIgnoredText",
  header: layoutPieHeader,
  keepsHeaderLine: keepsPieHeaderLine,
  keptTailStart: findKeptTailStart,
  statement: layoutPieStatement,
})
