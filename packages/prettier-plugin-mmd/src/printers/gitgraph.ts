import type { GitgraphDiagram, GitgraphBodyItem } from "@mmd-toolkit/ast"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import { findKeptTailStart } from "./acc-value-join.ts"
import {
  layoutGitgraphHeader,
  layoutGitgraphStatement,
} from "./gitgraph-layout.ts"

/** The flat gitgraph body uses shared hidden-form and prefix preservation. */
export const gitgraphPrinter: FlatHiddenPrinter =
  createFlatHiddenDiagramPrinter<GitgraphDiagram, GitgraphBodyItem>({
    type: "GitgraphDiagram",
    ignoredType: "GitgraphIgnoredText",
    header: layoutGitgraphHeader,
    keptTailStart: findKeptTailStart,
    statement: layoutGitgraphStatement,
  })
