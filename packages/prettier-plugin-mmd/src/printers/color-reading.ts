import { isSpaceOrTab } from "./source.ts"

/**
 * The color functions of the older syntax, by name in lower case: whether the
 * function is an `rgb` or an `hsl`, and whether its name (`rgba`, `hsla`) says
 * that it has an alpha value as its fourth argument.
 */
const colorFunctions: ReadonlyMap<
  string,
  { readonly rgb: boolean; readonly withAlpha: boolean }
> = new Map([
  ["rgb", { rgb: true, withAlpha: false }],
  ["rgba", { rgb: true, withAlpha: true }],
  ["hsl", { rgb: false, withAlpha: false }],
  ["hsla", { rgb: false, withAlpha: true }],
])

const angleUnits: ReadonlySet<string> = new Set(["deg", "grad", "rad", "turn"])

/** A character that CSS reads as whitespace between the tokens of a function. */
function isCssWhitespace(character: string): boolean {
  return (
    character === " " ||
    character === "\t" ||
    character === "\n" ||
    character === "\f" ||
    character === "\r"
  )
}

/** Whether a character is one of the ASCII digits; false past the end. */
function isDigit(character: string | undefined): boolean {
  return character !== undefined && character >= "0" && character <= "9"
}

/**
 * Whether a character can start a CSS identifier: a letter, `_`, or a
 * character outside ASCII; false past the end.
 */
function isIdentStart(character: string | undefined): boolean {
  return (
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      character === "_" ||
      character.charCodeAt(0) >= 0x80)
  )
}

/** The run of the characters of a CSS identifier from an offset. */
function readIdent(text: string, from: number): string {
  let end = from
  while (
    end < text.length &&
    (isIdentStart(text[end]) || isDigit(text[end]) || text[end] === "-")
  )
    end++
  return text.slice(from, end)
}

/** Whether a CSS identifier starts at an offset (a `-` is followed by `-` or a start). */
function startsIdent(text: string, from: number): boolean {
  return text[from] === "-"
    ? isIdentStart(text[from + 1]) || text[from + 1] === "-"
    : isIdentStart(text[from])
}

/** Whether a CSS number starts at an offset: digits, or a sign or a dot before them. */
function startsNumber(text: string, from: number): boolean {
  const character = text[from]
  if (isDigit(character)) return true
  if (character === ".") return isDigit(text[from + 1])
  if (character !== "+" && character !== "-") return false
  return (
    isDigit(text[from + 1]) ||
    (text[from + 1] === "." && isDigit(text[from + 2]))
  )
}

/** One argument of a color function: a number, a percentage, an angle, or `none`. */
interface ColorArgument {
  readonly kind: "number" | "percentage" | "angle" | "none"
  /** A `+` or a `-` starts the number. */
  readonly signed: boolean
  /** The number has an exponent (`1e2`). */
  readonly exponent: boolean
  /** The number has a `.` and digits after it (`1.5`, `.5`). */
  readonly fraction: boolean
  /**
   * The number has a `.` and no digit after it (`5.`). CSS reads the dot as a
   * character of its own, so no browser reads the argument. The printer reads
   * it as one argument all the same, since the respelling of the commas of a
   * color function has always taken the form for a number.
   */
  readonly trailingDot: boolean
}

/** What stands between the parentheses of a color function. */
type ColorToken =
  | { readonly type: "argument"; readonly argument: ColorArgument }
  | { readonly type: "comma"; readonly offset: number }
  | { readonly type: "slash" }

/**
 * Reads one argument that starts at an offset, in the way that CSS splits the
 * characters into tokens: a number (a sign, digits with a fraction or without
 * one, an exponent) that ends where the next character cannot go on with it,
 * so that `1+2` and `10%20%` are two arguments, with `%` or the unit of an
 * angle right after it, or the keyword `none`. A number may end in a dot
 * (`5.`), which CSS reads as a character of its own, not as a part of the
 * number: the argument is marked as `trailingDot` and read as one argument.
 * Null for any other token.
 */
function readColorArgument(
  text: string,
  from: number,
): { readonly argument: ColorArgument; readonly end: number } | null {
  if (!startsNumber(text, from)) {
    const word = readIdent(text, from)
    return word.toLowerCase() === "none"
      ? {
          argument: {
            kind: "none",
            signed: false,
            exponent: false,
            fraction: false,
            trailingDot: false,
          },
          end: from + word.length,
        }
      : null
  }
  const signed = text[from] === "+" || text[from] === "-"
  let index = signed ? from + 1 : from
  while (isDigit(text[index])) index++
  let fraction = false
  let trailingDot = false
  if (text[index] === ".") {
    if (isDigit(text[index + 1])) {
      index++
      while (isDigit(text[index])) index++
      fraction = true
    } else {
      // Digits stand before the dot: `startsNumber` lets a dot start a number
      // only with a digit after it, and that case is the branch above.
      index++
      trailingDot = true
    }
  }
  let exponent = false
  if (!trailingDot && (text[index] === "e" || text[index] === "E")) {
    let end = index + 1
    if (text[end] === "+" || text[end] === "-") end++
    if (isDigit(text[end])) {
      while (isDigit(text[end])) end++
      exponent = true
      index = end
    }
  }
  const flags = { signed, exponent, fraction, trailingDot }
  if (text[index] === "%")
    return { argument: { kind: "percentage", ...flags }, end: index + 1 }
  if (!startsIdent(text, index))
    return { argument: { kind: "number", ...flags }, end: index }
  const unit = readIdent(text, index)
  return angleUnits.has(unit.toLowerCase())
    ? {
        argument: { kind: "angle", ...flags },
        end: index + unit.length,
      }
    : null
}

/**
 * The arguments, commas, and slashes between the parentheses of a color
 * function, in order, with the offset in the whole text of each comma; null
 * where a token is none of them. `offset` is where `inner` starts in the text.
 */
function readColorTokens(inner: string, offset: number): ColorToken[] | null {
  const tokens: ColorToken[] = []
  let index = 0
  while (index < inner.length) {
    const character = inner[index]
    if (isCssWhitespace(character)) {
      index++
    } else if (character === ",") {
      tokens.push({ type: "comma", offset: offset + index })
      index++
    } else if (character === "/") {
      tokens.push({ type: "slash" })
      index++
    } else {
      const read = readColorArgument(inner, index)
      if (read === null) return null
      tokens.push({ type: "argument", argument: read.argument })
      index = read.end
    }
  }
  return tokens
}

/**
 * What the printer reads of a text that is a color function of the older
 * syntax by its name (`readColorFunction`):
 *
 * - `rejected`: the text is no color function that a browser reads: it is not
 *   one of the four names in lower case up to a last `)`, its parentheses do
 *   not match (a `(` with no `)`, or a `)` that closes an `rgb` or an `rgba`
 *   before the end of the text), or its arguments, commas, and slashes stand in
 *   no arrangement that CSS takes: three or four arguments with commas between
 *   them (`legacy`), or three arguments with no comma, and a fourth after a `/`
 *   or none. In the second arrangement whitespace need not stand between the
 *   arguments, since a sign, a `%`, or a second dot ends an argument
 *   (`rgb(1+2+3)`);
 * - `unevaluated`: the printer does not evaluate it, since it has a comment, an
 *   escape (which can spell `none` or a unit), another function or a
 *   parenthesis, or starts with `from` and whitespace (a relative color). A
 *   comment or an escape is no reason to reject the text, also where the
 *   parentheses do not match, since the printer reads neither of them;
 * - `followed`: a `)` closes an `hsl` or an `hsla` before the end of the text,
 *   and more text follows (`hsl(1,40%,90%) a)`). Chromium and Firefox reject
 *   the text. WebKit accepts it for most of the functions that it reads by
 *   themselves, and rejects it for some of them (`hsl(none 40% 90%) a)`,
 *   `hsl(1,+40%,90%) a)`) and where the function is no color by itself
 *   (`hsl(1,40%) a)`). `function` is the text up to that `)`;
 * - `read`: the arguments, and the offsets in the text of the commas between
 *   them.
 */
type ColorFunctionReading =
  | { readonly state: "rejected" }
  | { readonly state: "unevaluated" }
  | { readonly state: "followed"; readonly function: string }
  | {
      readonly state: "read"
      readonly rgb: boolean
      readonly withAlpha: boolean
      readonly legacy: boolean
      readonly arguments: readonly ColorArgument[]
      readonly commas: readonly number[]
    }

/**
 * How the parentheses of a text stand: `"matched"` where each `(` has a `)`
 * after it and each `)` a `(` before it, the offset of the first `)` that has
 * no `(` before it to close, or `"unclosed"` where a `(` has no `)` after it.
 */
function readParentheses(text: string): "matched" | "unclosed" | number {
  let depth = 0
  for (let index = 0; index < text.length; index++) {
    if (text[index] === "(") depth++
    else if (text[index] === ")" && --depth < 0) return index
  }
  return depth === 0 ? "matched" : "unclosed"
}

/** Whether a text starts with `from` and CSS whitespace, after the whitespace at its start. */
function startsRelativeColor(text: string): boolean {
  let start = 0
  while (start < text.length && isCssWhitespace(text[start])) start++
  return (
    text.slice(start, start + 4).toLowerCase() === "from" &&
    isCssWhitespace(text.charAt(start + 4))
  )
}

/**
 * The single reading of the arguments of a color function, which both the
 * respelling of its commas (`findColorFunctionCommas`) and the answer about it
 * (`answerAboutColor`) use.
 */
function readColorFunction(text: string): ColorFunctionReading {
  const open = text.indexOf("(")
  const kind = open === -1 ? undefined : colorFunctions.get(text.slice(0, open))
  if (kind === undefined || !text.endsWith(")")) return { state: "rejected" }
  const inner = text.slice(open + 1, -1)
  if (inner.includes("/*") || inner.includes("\\"))
    return { state: "unevaluated" }
  const parentheses = readParentheses(inner)
  if (parentheses !== "matched") {
    return typeof parentheses === "number" && !kind.rgb
      ? { state: "followed", function: text.slice(0, open + parentheses + 2) }
      : { state: "rejected" }
  }
  if (inner.includes("(") || startsRelativeColor(inner))
    return { state: "unevaluated" }
  const tokens = readColorTokens(inner, open + 1)
  if (tokens === null) return { state: "rejected" }
  const pattern = tokens
    .map((token) =>
      token.type === "argument" ? "a" : token.type === "comma" ? "," : "/",
    )
    .join("")
  const legacy = pattern.includes(",")
  if (!(legacy ? ["a,a,a", "a,a,a,a"] : ["aaa", "aaa/a"]).includes(pattern))
    return { state: "rejected" }
  return {
    state: "read",
    ...kind,
    legacy,
    arguments: tokens.flatMap((token) =>
      token.type === "argument" ? [token.argument] : [],
    ),
    commas: tokens.flatMap((token) =>
      token.type === "comma" ? [token.offset] : [],
    ),
  }
}

/**
 * Whether an argument is a number or a percentage, with no sign and no
 * exponent: the arguments of the older syntax.
 */
function isPlainArgument(argument: ColorArgument): boolean {
  return (
    !argument.signed &&
    !argument.exponent &&
    (argument.kind === "number" || argument.kind === "percentage")
  )
}

/**
 * Whether the arguments fit the places of a color function. With commas, the
 * first three of an `rgb` are all numbers or all percentages, the first of an
 * `hsl` is a number or an angle, and its other two are percentages. With
 * whitespace, numbers and percentages mix, and `none` fits every place. An
 * angle fits only the first place of an `hsl`, and the alpha value is a number
 * or a percentage, or `none` with whitespace.
 */
function fitsColorFunction(
  rgb: boolean,
  legacy: boolean,
  channels: readonly ColorArgument[],
  alpha: ColorArgument | null,
): boolean {
  const none: readonly ColorArgument["kind"][] = legacy ? [] : ["none"]
  if (alpha !== null && ![...none, "number", "percentage"].includes(alpha.kind))
    return false
  const [first, second, third] = channels.map((channel) => channel.kind)
  if (rgb) {
    const accepted = [first, second, third].every((kind) =>
      [...none, "number", "percentage"].includes(kind),
    )
    return accepted && (!legacy || (first === second && second === third))
  }
  const others = legacy ? ["percentage"] : [...none, "number", "percentage"]
  return (
    [...none, "number", "angle"].includes(first) &&
    others.includes(second) &&
    others.includes(third)
  )
}

/**
 * The offsets, in a text that is one color function in the form of the older
 * syntax, of the commas between its arguments; null when the text is anything
 * else. The name is in lower case; there are as many arguments as the name has
 * (three for `rgb` and `hsl`, four for `rgba` and `hsla`), separated by commas
 * with spaces and tabs around them and no other whitespace; each is a number or
 * a percentage, with no sign and no exponent, which may end in a dot; the first
 * three of an `rgb` are all numbers or all percentages, the first of an `hsl`
 * is a number, and its second and third are percentages.
 */
export function findColorFunctionCommas(text: string): number[] | null {
  const reading = readColorFunction(text)
  if (reading.state !== "read" || !reading.legacy) return null
  const { arguments: components, rgb, withAlpha, commas } = reading
  if (components.length !== (withAlpha ? 4 : 3)) return null
  if (!components.every(isPlainArgument)) return null
  const alpha = withAlpha ? components[3] : null
  if (!fitsColorFunction(rgb, true, components.slice(0, 3), alpha)) return null
  for (const character of text)
    if (isCssWhitespace(character) && !isSpaceOrTab(character)) return null
  return [...commas]
}

/**
 * The answer about a color candidate that is a color function (docs/
 * compatibility.md, Runs of whitespace in a text that are drawn the same). The
 * pattern of mermaid.js takes the name of the function in lower case only, so
 * the candidate `rgb(1,2,3)` has one, and `RGB(1,2,3)` has the candidate `RGB`,
 * a word:
 *
 * - "not a color": the text is not one of the four functions whose parentheses
 *   match (an `rgb` or an `rgba` that a `)` closes before the end of the text,
 *   a `(` with no `)`; a text that has a comment or an escape is judged by
 *   neither, see the last item), or its arguments are in no form that any
 *   browser reads (the wrong number of them, an argument that is no number, a
 *   percentage, an angle, or `none` where its place takes none, two numbers in
 *   one place of the form with commas, a number that ends in a dot);
 * - "color": the forms that every browser reads, those of CSS Color Module
 *   Level 3: with commas, without a sign, an exponent, an angle, or `none`, an
 *   alpha value that is a number and present for `rgba` and `hsla` only, and no
 *   fraction in a numeric channel of an `rgb`;
 * - "depends on the browser": every other function that some browser reads. Of
 *   these, the forms that browser-compat-data records with a first version are
 *   an alpha value for `rgb` and `hsl`, whitespace in place of commas, a
 *   fraction in a numeric channel of an `rgb`, an exponent, numbers and
 *   percentages mixed, a `calc()` as an argument (for Firefox only), and a
 *   relative color (`from`). The printer reads the forms with a sign, an angle,
 *   `none`, a percentage as the alpha value, or `rgba` and `hsla` without one,
 *   but no first version is recorded for them. It splits the arguments as CSS
 *   does, so that a sign, a `%`, or a second dot ends an argument where
 *   whitespace does not (`rgb(1+2+3)`, `rgb(10%20%30%)`, `rgb(1.5.5.5)`). It
 *   does not evaluate a function, a comment, or an escape inside, or a relative
 *   color, so it answers that the browser decides, also where no browser reads
 *   the function (`rgb(foo(1),2,3)`), and also where the parentheses do not
 *   match (`rgb(1,2,3) /* a)`). An `hsl` or an `hsla` that a `)` closes before
 *   the end of the text (`hsl(1,40%,90%) a)`) is read by WebKit alone, which
 *   accepts the text after the `)` for most of the functions that it reads by
 *   themselves. The answer is "not a color" where the function up to that `)`
 *   is none in any browser, and "depends on the browser" otherwise, also for a
 *   form that WebKit rejects with the text after the `)` although it reads the
 *   function by itself (`hsl(none 40% 90%) a)`, `hsl(1,+40%,90%) a)`), as for
 *   any function that the printer does not evaluate.
 */
function answerAboutColorFunction(text: string): ColorAnswer {
  const reading = readColorFunction(text)
  if (reading.state === "rejected") return "not a color"
  if (reading.state === "unevaluated") return "depends on the browser"
  if (reading.state === "followed") {
    return answerAboutColorFunction(reading.function) === "not a color"
      ? "not a color"
      : "depends on the browser"
  }
  const { arguments: components, rgb, withAlpha, legacy } = reading
  if (components.some((component) => component.trailingDot))
    return "not a color"
  const channels = components.slice(0, 3)
  const alpha = components.length === 4 ? components[3] : null
  if (!fitsColorFunction(rgb, legacy, channels, alpha)) return "not a color"
  const everywhere =
    legacy &&
    withAlpha === (alpha !== null) &&
    alpha?.kind !== "percentage" &&
    components.every(isPlainArgument) &&
    !(
      rgb &&
      channels.some((channel) => channel.kind === "number" && channel.fraction)
    )
  return everywhere ? "color" : "depends on the browser"
}

/**
 * The words that are a color in every browser: the named colors of CSS Color
 * Module Level 4 except `rebeccapurple`, the system colors and the deprecated
 * system colors except the five of `browserDependentWords`, `transparent`,
 * `currentcolor`, `inherit`, and `initial`, in lower case. The browsers have
 * each of them from Chrome 28, Firefox 22, and Safari 9, the first versions
 * that have `CSS.supports`, which mermaid.js asks about the candidate
 * (https://github.com/mdn/browser-compat-data, api/CSS.json; and
 * https://www.w3.org/TR/css-color-4/#named-colors,
 * https://www.w3.org/TR/css-color-4/#css-system-colors, and, for the versions,
 * https://github.com/mdn/browser-compat-data, css/types/color.json and
 * css/types/global_keywords.json). `CSS.supports("color", word)` answers true
 * for each of them in Chromium 153, Firefox 155, and the WebKit 26.6 of
 * Playwright 1.63.0.
 *
 * To update this list and `browserDependentWords`: take the keywords of the
 * three sections of CSS Color Module Level 4 above and the common keywords of
 * https://www.w3.org/TR/css-values-4/#common-keywords, take the first versions
 * from the two files of browser-compat-data at the commit that
 * docs/compatibility.md links, and ask `CSS.supports("color", word)` in the
 * newest Chrome, Firefox, and Safari. tests/color-reading.test.ts holds a
 * second copy of the lists, which a change of either copy alone fails.
 */
export const colorWords: ReadonlySet<string> = new Set([
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen",
  "activetext",
  "buttonface",
  "buttontext",
  "canvas",
  "canvastext",
  "field",
  "fieldtext",
  "graytext",
  "highlight",
  "highlighttext",
  "linktext",
  "selecteditem",
  "selecteditemtext",
  "visitedtext",
  "activeborder",
  "activecaption",
  "appworkspace",
  "background",
  "buttonhighlight",
  "buttonshadow",
  "captiontext",
  "inactiveborder",
  "inactivecaption",
  "inactivecaptiontext",
  "infobackground",
  "infotext",
  "menu",
  "menutext",
  "scrollbar",
  "threeddarkshadow",
  "threedface",
  "threedhighlight",
  "threedlightshadow",
  "threedshadow",
  "window",
  "windowframe",
  "windowtext",
  "transparent",
  "currentcolor",
  "inherit",
  "initial",
])

/**
 * The words that a browser has only from a version after the first ones that
 * can answer the question, in lower case: `rebeccapurple` (Chrome 38, Firefox
 * 33, Safari 9), `AccentColor` and `AccentColorText` (Chrome 149, Firefox 103,
 * Safari 16.5), `ButtonBorder` (Chrome 101, Firefox 109), `Mark` and `MarkText`
 * (Chrome 102, Firefox 109), `unset` (Chrome 41, Firefox 27, Safari 9.1), and
 * `revert` (Chrome 84, Firefox 67, Safari 9.1)
 * (https://github.com/mdn/browser-compat-data, css/types/color.json and
 * css/types/global_keywords.json). Where a browser lacks the word, it is no
 * color there. A word with a hyphen, such as `revert-layer`, is never the
 * candidate, which is a run of word characters.
 */
export const browserDependentWords: ReadonlySet<string> = new Set([
  "rebeccapurple",
  "accentcolor",
  "accentcolortext",
  "buttonborder",
  "mark",
  "marktext",
  "unset",
  "revert",
])

/**
 * What the printer knows of the question that mermaid.js asks the browser about
 * the first word of the text of a `box` (`parseBoxData`): that it is a color
 * in every browser, that it is none in any browser, or that the answer depends
 * on the browser. The third answer is also what the printer gives for a form
 * that it does not evaluate: a function that has a comment, an escape, or
 * another function inside, or that starts with `from` and whitespace, also
 * where no browser reads it (`rgb(from foo r g b)`).
 */
export type ColorAnswer = "color" | "not a color" | "depends on the browser"

/**
 * The answer about the color candidate of a `box`, which is a color function
 * up to the last `)`, or a run of word characters (docs/compatibility.md, Runs
 * of whitespace in a text that are drawn the same).
 *
 * - A color function is answered by `answerAboutColorFunction`.
 * - A word is a color when it is one of `colorWords` and depends on the
 *   browser when it is one of `browserDependentWords`, in any ASCII case, as
 *   the browser reads a keyword. Any other word is no keyword that CSS defines
 *   for a color, so it is no color in any browser.
 */
export function answerAboutColor(candidate: string): ColorAnswer {
  if (candidate.includes("(")) return answerAboutColorFunction(candidate)
  const word = candidate.toLowerCase()
  if (colorWords.has(word)) return "color"
  return browserDependentWords.has(word)
    ? "depends on the browser"
    : "not a color"
}
