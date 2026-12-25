import type { AstPath, Doc, Options, ParserOptions, Printer } from "prettier"
import { printer } from "prettier/doc"
import { visitorKeys } from "@mmd-toolkit/parser"
import type { FormattedDocument, MermaidAst } from "./parser.ts"
import { breakGroups } from "./printers/directive-interior.ts"
import { formatFrontmatterYaml } from "./printers/frontmatter-yaml.ts"
import { isPathOfType } from "./printers/paths.ts"
import { printAsWritten } from "./printers/lines.ts"
import { printRoot } from "./printers/root.ts"
import { tagPairs } from "./printers/tag-attributes.ts"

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
      return node.keptQuotes === undefined ? ["root"] : ["root", "keptQuotes"]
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
  if (document.textRules?.printsAsWritten) return null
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
  print(path, options, print): Doc {
    const document = documentOf(path)
    if (isPathOfType(path, "FormattedDocument")) {
      const normal = print("root")
      if (document.keptQuotes === undefined) return normal

      /** Compare the complete layouts, including lines printed as written. */
      function render(doc: Doc): string {
        return printer.printDocToString(breakGroups(doc), {
          printWidth: options.printWidth,
          tabWidth: options.tabWidth,
          useTabs: options.useTabs,
        }).formatted
      }

      const printed = render(normal)
      // A line printed as written skips a removal that the decision for an
      // added `"` counted on, so the printed text can hold the only `="`.
      if (!document.source.text.includes('="') && !printed.includes('="'))
        return normal
      const kept = print("keptQuotes")
      const pairs = tagPairs(printed)
      const keptPairs = tagPairs(render(kept))
      return pairs.length === keptPairs.length &&
        pairs.every((pair, index) => pair === keptPairs[index])
        ? normal
        : kept
    }
    // What stands before the diagram body is the same for every diagram
    // type; the body and the nodes below it go to the diagram printer.
    if (isPathOfType(path, "Root")) {
      // Of a text that is printed as written, what stands before the body is
      // kept too.
      if (document.textRules?.printsAsWritten === true) {
        return [
          printAsWritten(document.source, 0, path.node.body.range[0]),
          path.call(print, "body"),
        ]
      }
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
    return document.printDiagram(path, options, print, document.source)
  },
}
