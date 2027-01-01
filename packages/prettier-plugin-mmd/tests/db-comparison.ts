import { settingsDrawByHand } from "../src/printers/settings.ts"
import { createSource } from "../src/printers/source.ts"
import {
  arrowLengthDbForFormattingComparison,
  arrowLengthDiagramTypes,
} from "./arrow-length-differences.ts"
import { quadrantNumberDbForFormattingComparison } from "./quadrant-number-differences.ts"
import { isDeepStrictEqual } from "node:util"
import type { DbSummary } from "@mmd-toolkit/tests"
import type { MermaidOutcome } from "@mmd-toolkit/tests/mermaid"
import { parse } from "@mmd-toolkit/parser"
import {
  clickCallDbForFormattingComparison,
  clickCallDiagramTypes,
} from "./click-call-margins.ts"
import {
  colorCaseDbForFormattingComparison,
  colorFormDiagramTypes,
} from "./color-case-differences.ts"
import { cutDirectiveDbForFormattingComparison } from "./cut-directive-margins.ts"
import { descriptionLineEndDbForFormattingComparison } from "./description-line-end-margins.ts"
import {
  descriptionMemberDbForFormattingComparison,
  semicolonMemberDbForFormattingComparison,
} from "./description-members.ts"
import {
  directionStatementDbForFormattingComparison,
  directionStatementDiagramTypes,
} from "./direction-statement-differences.ts"
import { eventmodelingDbForFormattingComparison } from "./eventmodeling-data-margins.ts"
import { eventmodelingDescriptionDbForFormattingComparison } from "./eventmodeling-description-spaces.ts"
import { eventmodelingSpellingDbForFormattingComparison } from "./eventmodeling-spelling-differences.ts"
import {
  labelTypeDbForFormattingComparison,
  labelTypeDiagramTypes,
} from "./label-type-differences.ts"
import {
  lineEndDirectiveDbForFormattingComparison,
  lineEndDirectiveDiagramTypes,
} from "./line-end-directive-margins.ts"
import {
  keywordTextDbForFormattingComparison,
  keywordTextDiagramTypes,
  lastTextSeparatorDbForFormattingComparison,
} from "./keyword-text-margins.ts"
import {
  kanbanDbForFormattingComparison,
  kanbanTextDiagramTypes,
} from "./kanban-text-margins.ts"
import {
  mindmapDbForFormattingComparison,
  mindmapLeafLevelDbForFormattingComparison,
  mindmapTextDiagramTypes,
} from "./mindmap-text-margins.ts"
import {
  spacedDirectiveDbForFormattingComparison,
  spacedValuePaths,
} from "./spaced-directive-margins.ts"
import {
  stateDbForFormattingComparison,
  stateNotePositionDbForFormattingComparison,
} from "./state-note-margins.ts"
import {
  styleDbForFormattingComparison,
  styleDiagramTypes,
  styleEndSeparatorDbForFormattingComparison,
} from "./style-margins.ts"
import {
  textRunDbForFormattingComparison,
  textRunDiagramTypes,
} from "./text-run-margins.ts"

/**
 * The Db of a formatted text with the differences restored that the formatter
 * is permitted to make, so that it can be compared with the Db of the written
 * text. The permitted differences are listed in docs/printed-form.md; each has
 * its own function, and a text is compared by the ones of its diagram type.
 */
export function dbForFormattingComparison(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
  afterSource: string,
): DbSummary | null {
  return restoreDifferences(before, after, beforeSource, afterSource, undefined)
}

/** The Db of a formatted text with its differences restored, and the kinds of the differences. */
export interface ComparedDb {
  readonly db: DbSummary | null
  /**
   * The kinds of exception whose restoring changed the Db, in the order in
   * which they are applied, each as the section of `docs/` that defines it
   * (`compatibility.md#styles-that-are-drawn-the-same`).
   */
  readonly kinds: readonly string[]
}

/**
 * {@link dbForFormattingComparison}, also naming the kinds of exception that
 * it restored.
 */
export function comparedDbForFormatting(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
  afterSource: string,
): ComparedDb {
  const kinds: string[] = []
  const db = restoreDifferences(before, after, beforeSource, afterSource, kinds)
  return { db, kinds }
}

/** How mermaid.js read the two texts of a formatting pair, when it read them differently. */
export type ReadingDifference =
  | { readonly kind: "explained"; readonly kinds: readonly string[] }
  | { readonly kind: "only the output is accepted" }
  | { readonly kind: "only the input is accepted" }
  | { readonly kind: "another diagram type" }
  | { readonly kind: "no Db summary" }
  | { readonly kind: "not explained by a kind of exception" }
  | { readonly kind: "the comparison failed"; readonly message: string }

/**
 * How mermaid.js read the written and the printed text, or null when it read
 * both alike: both rejected, or both accepted with the same Db. A Db that
 * differs is explained when the kinds of exception make it the same.
 */
export function compareReadings(
  written: MermaidOutcome,
  printed: MermaidOutcome,
  writtenSource: string,
  printedSource: string,
): ReadingDifference | null {
  if (!written.accepted && !printed.accepted) return null
  if (!written.accepted) return { kind: "only the output is accepted" }
  if (!printed.accepted) return { kind: "only the input is accepted" }
  if (written.diagramType !== printed.diagramType)
    return { kind: "another diagram type" }
  if (written.db === null || printed.db === null)
    return { kind: "no Db summary" }
  if (isDeepStrictEqual(written.db, printed.db)) return null
  try {
    const { db, kinds } = comparedDbForFormatting(
      written.db,
      printed.db,
      writtenSource,
      printedSource,
    )
    return isDeepStrictEqual(db, written.db)
      ? { kind: "explained", kinds }
      : { kind: "not explained by a kind of exception" }
  } catch (error) {
    return {
      kind: "the comparison failed",
      message: error instanceof Error ? error.message : String(error),
    }
  }
}

/**
 * Restores the differences of a formatted text. The runs before a directive
 * that a U+2028 or a U+2029 cuts come first and are taken out of the written
 * Db, so that the other functions compare a text that also differs in another
 * way. When `kinds` is given, each kind that explains a difference is added to
 * it.
 */
function restoreDifferences(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
  afterSource: string,
  kinds: string[] | undefined,
): DbSummary | null {
  const written = cutDirectiveDbForFormattingComparison(
    before,
    after,
    beforeSource,
  )
  const compared = restoreByDiagramType(
    written,
    after,
    beforeSource,
    afterSource,
    kinds,
  )
  if (
    isDeepStrictEqual(written, before) ||
    !isDeepStrictEqual(compared, written)
  )
    return compared
  kinds?.push(
    "compatibility.md#directives-that-hold-a-line-break-or-a-semicolon",
  )
  return before
}

/**
 * Applies the functions of the kinds of exception that the diagram type of the
 * text has, in the order that they must be applied. When `kinds` is given, a
 * kind whose function changed the Db is added to it.
 */
function restoreByDiagramType(
  before: DbSummary | null,
  after: DbSummary | null,
  beforeSource: string,
  afterSource: string,
  kinds: string[] | undefined,
): DbSummary | null {
  const root = parse(beforeSource)
  const type = root.diagramType
  let compared = after

  /** Takes the Db that the function of `kind` restored. */
  function restored(kind: string, db: DbSummary | null): void {
    if (kinds !== undefined && !isDeepStrictEqual(db, compared))
      kinds.push(kind)
    compared = db
  }

  if (type === "eventmodeling") {
    restored(
      "eventmodeling.md#data-blocks",
      eventmodelingDbForFormattingComparison(before, after),
    )
    restored(
      "compatibility.md#texts-after-a-keyword-that-are-drawn-the-same",
      keywordTextDbForFormattingComparison(
        before,
        compared,
        type,
        beforeSource,
      ),
    )
    restored(
      "eventmodeling.md#description-blocks",
      eventmodelingDescriptionDbForFormattingComparison(before, compared),
    )
    restored(
      "eventmodeling.md#authored-spellings",
      eventmodelingSpellingDbForFormattingComparison(before, compared),
    )
    return compared
  }
  if (type === "stateDiagram")
    restored(
      "state.md#notes",
      stateDbForFormattingComparison(
        before,
        compared,
        beforeSource,
        afterSource,
      ),
    )
  if (type === "stateDiagram")
    restored(
      "state.md#keyword-case",
      stateNotePositionDbForFormattingComparison(before, compared),
    )
  // The space before a directive comes first: the other functions compare the
  // text without it.
  if (lineEndDirectiveDiagramTypes.has(type))
    restored(
      "compatibility.md#directives-at-the-end-of-a-line",
      lineEndDirectiveDbForFormattingComparison(before, compared, beforeSource),
    )
  const spacedPaths = spacedValuePaths.get(type)
  if (spacedPaths !== undefined)
    restored(
      "compatibility.md#directives-that-touch-each-other",
      spacedDirectiveDbForFormattingComparison(
        spacedPaths,
        before,
        compared,
        beforeSource,
      ),
    )
  if (["FlowchartDiagram", "AgentflowDiagram"].includes(root.body.type))
    restored(
      "compatibility.md#semicolons-inside-a-subgraph-or-a-flow",
      semicolonMemberDbForFormattingComparison(before, compared),
    )
  restored(
    "compatibility.md#description-blocks-inside-a-subgraph-or-a-flow",
    descriptionMemberDbForFormattingComparison(
      before,
      compared,
      beforeSource,
      afterSource,
    ),
  )
  // The line ends come before the runs: a description that lost both is
  // restored to the written text by this function.
  restored(
    "compatibility.md#whitespace-at-the-end-of-a-line-of-a-description-block",
    descriptionLineEndDbForFormattingComparison(before, compared),
  )
  // The runs come first: a text that lost its ends and its runs is restored
  // to the written runs, and then to the written ends.
  if (textRunDiagramTypes.has(type))
    restored(
      "compatibility.md#runs-of-whitespace-in-a-text-that-are-drawn-the-same",
      textRunDbForFormattingComparison(
        before,
        compared,
        type,
        root.tokens.some((token) => token.type === "IgnoredSemicolon"),
      ),
    )
  if (keywordTextDiagramTypes.has(type))
    restored(
      "compatibility.md#texts-after-a-keyword-that-are-drawn-the-same",
      keywordTextDbForFormattingComparison(
        before,
        compared,
        type,
        beforeSource,
      ),
    )
  if (type === "gantt" || type === "journey")
    restored(
      "compatibility.md#a-comment-line-after-u2028-or-u2029",
      lastTextSeparatorDbForFormattingComparison(before, compared, root),
    )
  // The colors come before the whitespace: a style that has both differences
  // takes the written case of its colors, and then the written whitespace.
  if (colorFormDiagramTypes.has(type))
    restored(
      "compatibility.md#colors-that-are-drawn-the-same",
      colorCaseDbForFormattingComparison(before, compared, type),
    )
  if (styleDiagramTypes.has(type))
    restored(
      "compatibility.md#styles-that-are-drawn-the-same",
      styleDbForFormattingComparison(
        before,
        compared,
        type,
        settingsDrawByHand(createSource(beforeSource, root)),
      ),
    )
  if (type === "er")
    restored(
      "compatibility.md#styles-that-are-drawn-the-same",
      styleEndSeparatorDbForFormattingComparison(before, compared),
    )
  if (arrowLengthDiagramTypes.has(type))
    restored(
      "compatibility.md#the-length-of-an-arrow",
      arrowLengthDbForFormattingComparison(
        before,
        compared,
        type,
        beforeSource,
      ),
    )
  if (directionStatementDiagramTypes.has(type))
    restored(
      "compatibility.md#the-direction-of-a-header-or-a-direction-statement",
      directionStatementDbForFormattingComparison(before, compared),
    )
  if (clickCallDiagramTypes.has(type))
    restored(
      "compatibility.md#call-arguments-that-are-drawn-the-same",
      clickCallDbForFormattingComparison(before, compared),
    )
  if (mindmapTextDiagramTypes.has(type))
    restored(
      "compatibility.md#mindmap-texts-that-are-drawn-the-same",
      mindmapDbForFormattingComparison(before, compared),
    )
  if (mindmapTextDiagramTypes.has(type))
    restored(
      "mindmap.md#indentation",
      mindmapLeafLevelDbForFormattingComparison(before, compared),
    )
  if (kanbanTextDiagramTypes.has(type))
    restored(
      "compatibility.md#mindmap-texts-that-are-drawn-the-same",
      kanbanDbForFormattingComparison(before, compared),
    )
  if (type === "quadrantChart")
    restored(
      "compatibility.md#numbers-in-the-shortest-form",
      quadrantNumberDbForFormattingComparison(before, compared),
    )
  if (labelTypeDiagramTypes.has(type))
    restored(
      "compatibility.md#labels-that-are-drawn-the-same",
      labelTypeDbForFormattingComparison(before, compared),
    )
  return compared
}
