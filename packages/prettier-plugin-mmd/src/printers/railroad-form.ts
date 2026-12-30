import type { Node, RailroadExpression, Range } from "@mmd-toolkit/ast"
import { omittedEbnfColonsOf } from "./kept-lines.ts"
import { childrenOf } from "./layout.ts"
import type { Source } from "./source.ts"
import { findStructuralToken } from "./source.ts"

/** The text to put in place of what stands from an offset to `end`. */
export interface RailroadEdit {
  readonly end: number
  readonly text: string
}

/** The characters beside which a mark that is left out leaves no space. */
const separating = " \t\r\n([{|=,;)]}"

/** The expressions that are one term, whatever stands around them. */
const primaryTypes: ReadonlySet<Node["type"]> = new Set([
  "Identifier",
  "StringLiteral",
  "RailroadSpecialSequence",
  "RailroadNumericValue",
  "RailroadAnyExpression",
  "RailroadGroupExpression",
  "RailroadOptionalGroupExpression",
  "RailroadRepetitionGroupExpression",
])

/** The expressions that are one term with a mark before or after it. */
const markedTypes: ReadonlySet<Node["type"]> = new Set([
  "RailroadPostfixExpression",
  "RailroadPredicateExpression",
  "RailroadRepeatExpression",
])

/** The expressions whose operand is one term. */
const operatorTypes: ReadonlySet<Node["type"]> = new Set([
  ...markedTypes,
  "RailroadExceptionExpression",
])

/**
 * The edits that give the forms of an expression that draw the same their one
 * form (docs/railroad.md, Groups, Postfixes, Ebnf sequences and Calls), by
 * the offset where each starts: a group around one term, the commas of an EBNF
 * sequence, the EBNF `x?` and `{x}`, and an IR `sequence` or `choice` of one
 * argument. With `compact`, the whitespace between a mark that goes and what it
 * holds goes with it; without it an edit changes marks alone and every line
 * break stays. A form with a comment, a directive or a hidden form between a
 * mark that would go and what it holds stays.
 */
export function findRailroadEdits(
  source: Source,
  compact: boolean,
): ReadonlyMap<number, RailroadEdit> {
  const found = new Map<number, RailroadEdit>()
  const ebnf = source.root.diagramType === "railroadEbnf"
  /** The groups that an EBNF `?` prints as its brackets. */
  const bracketed = new Set<Node>()

  /** Whether only whitespace stands between two offsets. */
  function isBlank(start: number, end: number): boolean {
    return source.text.slice(start, end).trim() === ""
  }

  /** Whether only whitespace stands inside the delimiters of a node. */
  function hasBareEdges(node: Node, element: Node): boolean {
    return (
      isBlank(node.range[0] + 1, element.range[0]) &&
      isBlank(element.range[1], node.range[1] - 1)
    )
  }

  /** Put `text` in place of the stretch. */
  function replace(start: number, end: number, text: string): void {
    found.set(start, { end, text })
  }

  /** The `[` that an `x?` has put before what starts at `start`. */
  function bracketsAt(start: number): string {
    const text = found.get(start)?.text ?? ""
    let count = 0
    while (text[count] === "[") count++
    return text.slice(0, count)
  }

  /** Leave out the mark, or the keyword of a call, from `start` to `end`. */
  function remove(start: number, end: number): void {
    replace(start, end, bracketsAt(start))
  }

  /** The text that stands for the stretch so far. */
  function printedText(start: number, end: number): string {
    return found.get(start)?.text ?? source.text.slice(start, end)
  }

  /** Whether the printer writes `node` as `[x]` in place of `x?`. */
  function isBracketedForm(node: Node): boolean {
    return (
      ebnf &&
      node.type === "RailroadPostfixExpression" &&
      node.operator === "?" &&
      isBlank(node.element.range[1], node.range[1] - 1) &&
      (node.element.type !== "RailroadGroupExpression" ||
        hasBareEdges(node.element, node.element.element))
    )
  }

  /**
   * Whether `element` is one term where `context`, the nearest node around it
   * that is no group, holds it, in the form that the printer writes it in.
   */
  function standsAlone(element: Node, context: Node): boolean {
    if (isBracketedForm(element)) return true
    // `{x}` is written `x*`, a term with a mark.
    const marked =
      element.type === "RailroadRepetitionGroupExpression"
        ? hasBareEdges(element, element.element)
        : markedTypes.has(element.type)
    return marked
      ? !operatorTypes.has(context.type)
      : primaryTypes.has(element.type)
  }

  /**
   * Record the edits of a node and of what it holds. `context` is the nearest
   * node around it that is no group.
   */
  function visit(node: Node, context: Node, parent: Node): void {
    switch (node.type) {
      case "RailroadGroupExpression": {
        const { element } = node
        if (
          !bracketed.has(node) &&
          hasBareEdges(node, element) &&
          standsAlone(element, context)
        ) {
          remove(node.range[0], compact ? element.range[0] : node.range[0] + 1)
          remove(compact ? element.range[1] : node.range[1] - 1, node.range[1])
        }
        break
      }
      case "RailroadPostfixExpression":
        if (isBracketedForm(node)) printInBrackets(node, node.element)
        break
      case "RailroadRepetitionGroupExpression":
        printAsRepetition(node, node.element, parent)
        break
      case "RailroadSequenceExpression":
        if (ebnf)
          leaveOutCommas(node.elements.map(({ expression }) => expression))
        break
      case "RailroadSequenceCall":
      case "RailroadChoiceCall":
        if (node.arguments.length === 1)
          leaveOutCall(node, node.arguments[0].expression)
        break
      default:
        break
    }
    // The brackets that a group is printed as are around what it holds.
    const around =
      node.type === "RailroadGroupExpression" && !bracketed.has(node)
        ? context
        : node
    for (const child of childrenOf(node)) visit(child, around, node)
  }

  /** `x?` is `[x]`, and `(a b)?` is `[a b]`. */
  function printInBrackets(node: Node, element: RailroadExpression): void {
    const mark = node.range[1] - 1
    if (element.type === "RailroadGroupExpression") {
      const [start, end] = element.range
      bracketed.add(element)
      replace(start, start + 1, `${bracketsAt(start)}[`)
      replace(end - 1, end, "]")
      remove(compact ? end : mark, mark + 1)
      return
    }
    // The `[` stands before the first value or delimiter of the operand.
    let first: RailroadExpression = element
    for (;;) {
      if (first.type === "RailroadPostfixExpression") first = first.element
      else if (first.type === "RailroadExceptionExpression") first = first.left
      else break
    }
    const [start, end] = first.range
    const delimited =
      first.type === "RailroadGroupExpression" ||
      first.type === "RailroadOptionalGroupExpression" ||
      first.type === "RailroadRepetitionGroupExpression"
    const firstEnd = delimited ? start + 1 : end
    replace(start, firstEnd, `[${printedText(start, firstEnd)}`)
    replace(mark, mark + 1, "]")
  }

  /** `{x}` is `x*`, and `{a b}` is `(a b)*`. */
  function printAsRepetition(
    node: Node,
    element: RailroadExpression,
    parent: Node,
  ): void {
    if (!hasBareEdges(node, element)) return
    const grouped =
      !primaryTypes.has(element.type) && !markedTypes.has(element.type)
    const [start, end] = node.range
    // The right side of an exception holds one term, which `x*` is not.
    const enclosed =
      parent.type === "RailroadExceptionExpression" &&
      parent.right.range[0] === start
    const before = printedText(start, start + 1).slice(0, -1)
    replace(
      start,
      start + 1,
      `${before}${enclosed ? "(" : ""}${grouped ? "(" : ""}`,
    )
    const after = printedText(end - 1, end).slice(1)
    replace(
      end - 1,
      end,
      `${grouped ? ")" : ""}*${enclosed ? ")" : ""}${after}`,
    )
  }

  /** The commas of a sequence, which a space stands for. */
  function leaveOutCommas(elements: readonly Node[]): void {
    for (let index = 1; index < elements.length; index++) {
      const previous = elements[index - 1]
      const next = elements[index]
      const comma = findStructuralToken(source, previous.range[1])
      if (
        comma?.value !== "," ||
        !isBlank(previous.range[1], comma.range[0]) ||
        !isBlank(comma.range[1], next.range[0])
      )
        continue
      if (compact) replace(previous.range[1], next.range[0], " ")
      else remove(comma.range[0], comma.range[1])
    }
  }

  /** `sequence(x)` and `choice(x)` are `x`. */
  function leaveOutCall(node: Node, argument: Node): void {
    const [start, end] = node.range
    const keyword = node.type === "RailroadSequenceCall" ? "sequence" : "choice"
    const keywordEnd = start + keyword.length
    const opening = source.text.indexOf("(", keywordEnd)
    if (
      !isBlank(keywordEnd, opening) ||
      !isBlank(opening + 1, argument.range[0]) ||
      !isBlank(argument.range[1], end - 1)
    )
      return
    if (compact) {
      remove(start, argument.range[0])
      remove(argument.range[1], end)
      return
    }
    remove(start, keywordEnd)
    remove(opening, opening + 1)
    remove(end - 1, end)
  }

  const { body } = source.root
  visit(body, body, body)
  // The colons of `::=` that the printer leaves out are read without them.
  if (found.size > 0)
    for (const colon of omittedEbnfColonsOf(source))
      replace(colon, colon + 1, "")
  return found
}

/**
 * The source in the range with the edits applied. Where a mark that is left out stood
 * between two characters that would be read as one, a space keeps them apart,
 * and so does one between a `=` and a quote where the mark starts at an offset
 * of `assigned`, as the printer spaces the `=` of that line. A line that held
 * only marks that are left out goes with them.
 */
export function applyRailroadEdits(
  source: Source,
  edits: ReadonlyMap<number, RailroadEdit>,
  [start, end]: Range,
  assigned: ReadonlySet<number>,
): string {
  let text = ""
  let at = start
  let leftOut = false
  let spacesAssignment = false

  /** Add the next piece of the text. */
  function add(piece: string): void {
    if (piece === "") return
    if (leftOut && endsLine(piece)) text = withoutBlankLine(text)
    if (
      leftOut &&
      (needsSpace(text, piece) ||
        (spacesAssignment && text.endsWith("=") && piece.startsWith('"')))
    )
      text += " "
    text += piece
    leftOut = false
    spacesAssignment = false
  }

  for (const [from, edit] of [...edits].sort(([a], [b]) => a - b)) {
    add(source.text.slice(at, from))
    if (edit.text === "") {
      leftOut = true
      spacesAssignment ||= assigned.has(from)
    } else add(edit.text)
    at = edit.end
  }
  add(source.text.slice(at, end))
  return text
}

/** Whether only spaces and tabs stand before the line break of `text`. */
function endsLine(text: string): boolean {
  const lineBreak = text.indexOf("\n")
  return lineBreak >= 0 && text.slice(0, lineBreak).trim() === ""
}

/** The text without its last line, and the break before it, if it is blank. */
function withoutBlankLine(text: string): string {
  const lineBreak = text.lastIndexOf("\n")
  return lineBreak >= 0 && text.slice(lineBreak).trim() === ""
    ? text.slice(0, lineBreak)
    : text
}

/** Whether `next` would be read with what `text` ends in without a space. */
function needsSpace(text: string, next: string): boolean {
  const before = text.at(-1)
  if (before === undefined) return false
  // A comment that would touch what stands before it keeps a space.
  if (next.startsWith("(*") || next.startsWith("%%"))
    return !" \t\r\n".includes(before)
  return !separating.includes(before) && !separating.includes(next[0])
}
