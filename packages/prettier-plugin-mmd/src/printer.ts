import type { AstPath, Doc, Options, ParserOptions, Printer } from "prettier"
import { printer, utils } from "prettier/doc"
import { visitorKeys } from "@mmd-toolkit/parser"
import { readPrintedOpenYaml } from "./parser.ts"
import type { FormattedDocument, MermaidAst } from "./parser.ts"
import { breakGroups } from "./printers/directive-interior.ts"
import { formatFrontmatterYaml } from "./printers/frontmatter-yaml.ts"
import { printKeepingIgnoredSemicolons } from "./printers/kept-lines.ts"
import { isPathOfType } from "./printers/paths.ts"
import { printRoot } from "./printers/root.ts"
import { formattingExceedsSizeLimit } from "./printers/default-size.ts"
import {
  keepsQuoteReading,
  removeQuoteMarks,
} from "./printers/tag-attributes.ts"
import type { QuoteMarks } from "./printers/tag-attributes.ts"
import type { Source } from "./printers/source.ts"

/** The document of the current layout, which can itself be a child. */
function documentOf(path: AstPath<MermaidAst>): FormattedDocument {
  if (path.node.type === "FormattedDocument") return path.node
  const document = path.ancestors.find(
    (node) => node.type === "FormattedDocument",
  )
  if (document === undefined)
    throw new Error("prettier-plugin-mmd: no document on the path")
  return document
}

/**
 * Returns the fields of a node that hold child nodes. Prettier walks the tree
 * with them, for example to find the node at the cursor; without them it
 * would also walk plain objects such as `loc`.
 *
 * The parser's `visitorKeys` give the fields of its nodes. The documents that
 * wrap the parser's tree add theirs so that Prettier formats the frontmatter
 * in both layouts.
 */
function getVisitorKeys(node: MermaidAst): string[] {
  switch (node.type) {
    case "FormattedDocument":
      return [
        "root",
        ...(node.keptQuotes === undefined ? [] : ["keptQuotes"]),
        ...(node.keptOpenYaml === undefined ? [] : ["keptOpenYaml"]),
      ]
    default:
      return [...visitorKeys[node.type]]
  }
}

/**
 * Prints a root that has frontmatter, with its body formatted as YAML where
 * that is safe (see `formatFrontmatterYaml`).
 */
function embed(
  path: AstPath<MermaidAst>,
  options: Options,
): EmbedPrinter | null {
  const node = path.node
  if (node.type !== "Root" || node.frontmatter === null) return null
  const document = documentOf(path)
  const { frontmatter } = node
  return async (textToDoc, print) =>
    printRoot(
      node,
      () => print("body"),
      document.source,
      // Prettier passes `embed` the resolved options, as it passes `print`;
      // its types name them `Options`, with optional widths.
      options as ParserOptions<MermaidAst>,
      await formatFrontmatterYaml(
        document.source,
        frontmatter,
        textToDoc,
        options as ParserOptions<MermaidAst>,
      ),
      document.textRules?.plan?.(
        document.source,
        options as ParserOptions<MermaidAst>,
      ),
      document.textRules?.keepsPrefix?.(document.source),
    )
}

/** What `embed` returns: a function that prints a node with other languages. */
type EmbedPrinter = (
  textToDoc: (text: string, options: Options) => Promise<Doc>,
  print: (selector?: string) => Doc,
) => Promise<Doc>

export const mermaidPrinter: Printer<MermaidAst> = {
  getVisitorKeys,
  embed,
  print(path, options, print, args): Doc {
    const document = documentOf(path)
    if (isPathOfType(path, "FormattedDocument")) {
      const { source } = document
      const { quoteMarks } = source

      /** The text of `layout` with the options of this document. */
      function formattedText(layout: Doc): string {
        return printer.printDocToString(breakGroups(layout), {
          printWidth: options.printWidth,
          tabWidth: options.tabWidth,
          useTabs: options.useTabs,
        }).formatted
      }

      /**
       * The layout without its marks, where mermaid.js reads its `"` as in
       * the written text. The complete layout is compared, including lines
       * printed as written.
       */
      function acceptLayout(layout: Doc, marks: QuoteMarks): Doc | undefined {
        return keepsQuoteReading(source, formattedText(layout), marks)
          ? utils.mapDoc(layout, (part) =>
              typeof part === "string" ? removeQuoteMarks(part, marks) : part,
            )
          : undefined
      }

      // The layout with the written quotes is printed from a child document.
      // Of the others, the first of the normal layout, the one that keeps the
      // written quotes, and the written text is taken (docs/compatibility.md,
      // Strings between `"`).
      const layout =
        quoteMarks === undefined || path.key === "keptQuotes"
          ? print("root")
          : (acceptLayout(print("root"), quoteMarks) ??
            (document.keptQuotes === undefined
              ? undefined
              : acceptLayout(print("keptQuotes"), quoteMarks)) ??
            utils.replaceEndOfLine(options.originalText))
      // The layout that keeps what a hidden yaml block leaves open is taken
      // where 10.9.8 reads that in another way in the normal one.
      const chosen =
        document.openYaml === undefined ||
        readPrintedOpenYaml(formattedText(layout)) === document.openYaml
          ? layout
          : print("keptOpenYaml")
      // The size is that of the text as it was given, not as it was rewritten
      // for a layout (docs/compatibility.md, The default size limit), so only
      // the document of the text is measured, not the child of a layout.
      return path.parent === null &&
        formattingExceedsSizeLimit(options.originalText, () =>
          removeQuoteMarks(formattedText(chosen), quoteMarks),
        )
        ? utils.replaceEndOfLine(options.originalText)
        : chosen
    }
    // What stands before the diagram body is the same for every diagram
    // type; the body and the nodes below it go to the diagram printer.
    if (isPathOfType(path, "Root")) {
      return printRoot(
        path.node,
        () => path.call(print, "body"),
        document.source,
        options,
        undefined,
        document.textRules?.plan?.(document.source, options),
        document.textRules?.keepsPrefix?.(document.source),
      )
    }
    // A diagram printer asks for some of its nodes with `print`, which hands
    // the source with the lines to keep on to them.

    /** The document of the node, printed with `source`. */
    function printNode(source: Source): Doc {
      return document.printDiagram(
        path,
        options,
        (selector) => print(selector, source),
        source,
      )
    }

    if (args !== undefined) return printNode(args as Source)
    const { source } = document
    if (path.parent?.type !== "Root") return printNode(source)
    return printKeepingIgnoredSemicolons(source, printNode, (body) =>
      removeQuoteMarks(
        printer.printDocToString(breakGroups(body), {
          printWidth: options.printWidth,
          tabWidth: options.tabWidth,
          useTabs: options.useTabs,
        }).formatted,
        source.quoteMarks,
      ),
    )
  },
}
