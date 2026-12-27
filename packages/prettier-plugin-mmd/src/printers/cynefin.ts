import type {
  CynefinDiagram,
  CynefinBodyItem,
  CynefinDomainItem,
} from "@mmd-toolkit/ast"
import type { FlatHiddenPrinter } from "./flat-hidden-diagram.ts"
import { createFlatHiddenDiagramPrinter } from "./flat-hidden-diagram.ts"
import {
  cynefinInlineGapBefore,
  layoutCynefinHeader,
  layoutCynefinStatement,
} from "./cynefin-layout.ts"

/** Domains and their items share the diagram's hidden-body printing path. */
export const cynefinPrinter: FlatHiddenPrinter = createFlatHiddenDiagramPrinter<
  CynefinDiagram,
  CynefinBodyItem | CynefinDomainItem
>({
  type: "CynefinDiagram",
  ignoredType: "CynefinIgnoredText",
  header: layoutCynefinHeader,
  statement: layoutCynefinStatement,
  inlineGapBefore: cynefinInlineGapBefore,
  headerSuffixes: (item) =>
    item.type === "CynefinDomainStatement" ? item.textAfterName : [],
  needsNoLineEnd: (item) =>
    item.type === "CynefinDomainStatement" || item.type === "CynefinDomainItem",
  suffixes: (item) =>
    item.type === "CynefinDomainStatement"
      ? (item.items.at(-1)?.textAfter ?? item.textAfterName)
      : "textAfter" in item
        ? item.textAfter
        : [],
})
