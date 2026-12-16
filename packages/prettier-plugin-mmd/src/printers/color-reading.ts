import { isSpaceOrTab } from "./source.ts"

/**
 * The number of arguments of each color function that is printed with a space
 * after each comma: the functions with the commas of the older syntax
 * (`rgb(1, 2, 3)`, `hsl(10, 40%, 90%)`).
 */
const colorFunctionArguments: Readonly<Record<string, number>> = {
  rgb: 3,
  rgba: 4,
  hsl: 3,
  hsla: 4,
}

/**
 * Whether a text is a number of digits and at most one dot, with a `%` after
 * it for a percentage, and returns whether it is a percentage, or null.
 */
function readChannel(text: string): { readonly percentage: boolean } | null {
  const percentage = text.endsWith("%")
  const number = percentage ? text.slice(0, -1) : text
  let dots = 0
  let digits = 0
  for (const character of number) {
    if (character === ".") dots++
    else if (character >= "0" && character <= "9") digits++
    else return null
  }
  return digits > 0 && dots <= 1 ? { percentage } : null
}

/**
 * The offsets, in a text that is one color function in the form of
 * `colorFunctionArguments`, of the commas between its arguments; null when the
 * text is anything else. The name is in lower case; the arguments are numbers
 * or percentages with spaces and tabs around them; the first three arguments of
 * an `rgb` are all numbers or all percentages, and the second and the third of
 * an `hsl` are percentages.
 */
export function findColorFunctionCommas(text: string): number[] | null {
  const open = text.indexOf("(")
  if (open === -1 || !text.endsWith(")")) return null
  const name = text.slice(0, open)
  const count = colorFunctionArguments[name]
  if (count === undefined) return null
  const inner = text.slice(open + 1, -1)
  if (inner.includes("(") || inner.includes(")")) return null
  const parts = inner.split(",")
  if (parts.length !== count) return null
  const channels = parts.map((part) => {
    let from = 0
    let to = part.length
    while (from < to && isSpaceOrTab(part[from])) from++
    while (to > from && isSpaceOrTab(part[to - 1])) to--
    return readChannel(part.slice(from, to))
  })
  if (channels.some((channel) => channel === null)) return null
  const percentages = channels.map((channel) => channel!.percentage)
  const valid = name.startsWith("rgb")
    ? percentages[0] === percentages[1] && percentages[1] === percentages[2]
    : !percentages[0] && percentages[1] && percentages[2]
  if (!valid) return null
  const commas: number[] = []
  for (let index = open + 1; index < text.length - 1; index++)
    if (text[index] === ",") commas.push(index)
  return commas
}

const colorFunctionNames: ReadonlySet<string> = new Set([
  "rgb",
  "rgba",
  "hsl",
  "hsla",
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

/** One argument of a color function: a number, a percentage, an angle, or `none`. */
interface ColorComponent {
  readonly kind: "number" | "percentage" | "angle" | "none"
  readonly signed: boolean
  readonly exponent: boolean
  readonly fraction: boolean
}

/**
 * Reads one argument of a color function: a CSS number (a sign, digits with a
 * fraction or without one, an exponent) that stands alone, or has `%` or the
 * unit of an angle after it, or the keyword `none`; null for anything else.
 */
function readColorComponent(text: string): ColorComponent | null {
  if (text.toLowerCase() === "none")
    return { kind: "none", signed: false, exponent: false, fraction: false }
  const signed = text.startsWith("+") || text.startsWith("-")
  let index = signed ? 1 : 0
  const integerFrom = index
  while (isDigit(text[index])) index++
  const integer = index > integerFrom
  let fraction = false
  if (text[index] === ".") {
    index++
    const fractionFrom = index
    while (isDigit(text[index])) index++
    if (index === fractionFrom) return null
    fraction = true
  }
  if (!integer && !fraction) return null
  let exponent = false
  if (text[index] === "e" || text[index] === "E") {
    let end = index + 1
    if (text[end] === "+" || text[end] === "-") end++
    const exponentFrom = end
    while (isDigit(text[end])) end++
    if (end > exponentFrom) {
      exponent = true
      index = end
    }
  }
  const unit = text.slice(index)
  if (unit === "") return { kind: "number", signed, exponent, fraction }
  if (unit === "%") return { kind: "percentage", signed, exponent, fraction }
  return angleUnits.has(unit.toLowerCase())
    ? { kind: "angle", signed, exponent, fraction }
    : null
}

/**
 * The arguments of a color function, in the two ways that the browsers split
 * them: three or four separated by commas (`legacy`), or three separated by
 * whitespace and an alpha value after a `/`. The alpha value is the last
 * component when there are four. Null where no browser splits them so.
 */
function readColorComponents(
  inner: string,
): { readonly legacy: boolean; readonly components: ColorComponent[] } | null {
  const legacy = inner.includes(",")
  let texts: string[]
  if (legacy) {
    if (inner.includes("/")) return null
    texts = inner.split(",").map((part) => {
      let from = 0
      let to = part.length
      while (from < to && isCssWhitespace(part[from])) from++
      while (to > from && isCssWhitespace(part[to - 1])) to--
      return part.slice(from, to)
    })
    if (texts.length !== 3 && texts.length !== 4) return null
  } else {
    const tokens: string[] = []
    let start = -1
    for (let index = 0; index <= inner.length; index++) {
      const character = index < inner.length ? inner[index] : " "
      const separator = isCssWhitespace(character) || character === "/"
      if (start === -1 && !separator) start = index
      if (start !== -1 && separator) {
        tokens.push(inner.slice(start, index))
        start = -1
      }
      if (character === "/") tokens.push("/")
    }
    const hasAlpha = tokens.length === 5 && tokens[3] === "/"
    if (tokens.length !== 3 && !hasAlpha) return null
    texts = hasAlpha ? [tokens[0], tokens[1], tokens[2], tokens[4]] : tokens
  }
  const components: ColorComponent[] = []
  for (const text of texts) {
    const component = readColorComponent(text)
    if (component === null) return null
    components.push(component)
  }
  return { legacy, components }
}

/**
 * Whether the components fit the places of a color function. With commas, the
 * first three of an `rgb` are all numbers or all percentages, the first of an
 * `hsl` is a number or an angle, and its other two are percentages. With
 * whitespace, numbers and percentages mix, and `none` fits every place. An
 * angle fits only the first place of an `hsl`, and the alpha value is a number
 * or a percentage, or `none` with whitespace.
 */
function fitsColorFunction(
  rgb: boolean,
  legacy: boolean,
  channels: readonly ColorComponent[],
  alpha: ColorComponent | null,
): boolean {
  const none: readonly ColorComponent["kind"][] = legacy ? [] : ["none"]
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
 * The answer about a color candidate that is a color function (docs/
 * compatibility.md, Runs of whitespace in a text that are drawn the same). The
 * pattern of mermaid.js takes the name of the function in lower case only, so
 * the candidate `rgb(1,2,3)` has one, and `RGB(1,2,3)` has the candidate `RGB`,
 * a word:
 *
 * - "not a color": the text is not one of the four functions with a balanced
 *   pair of parentheses, or its arguments are in no form that any browser
 *   reads (the wrong number of them, an argument that is no number, a
 *   percentage, an angle, or `none` where its place takes none);
 * - "color": the forms that every browser reads, those of CSS Color Module
 *   Level 3: with commas, without a sign, an exponent, an angle, or `none`, an
 *   alpha value that is a number and present for `rgba` and `hsla` only, and no
 *   fraction in a channel of an `rgb`;
 * - "depends on the browser": every other function that some browser reads.
 *   Of these, the forms that browser-compat-data records with a first version
 *   are an alpha value for `rgb` and `hsl`, whitespace in place of commas, a
 *   fraction in a channel of an `rgb`, an exponent, numbers and percentages
 *   mixed, a `calc()` as an argument (for Firefox only), and a relative color
 *   (`from`). The printer reads the forms with a sign, an angle, `none`, a
 *   percentage as the alpha value, or `rgba` and `hsla` without one, but no
 *   first version is recorded for them. It does not evaluate a function or a
 *   comment inside, or a relative color, so it answers that the browser
 *   decides, also where no browser reads the function (`rgb(foo(1),2,3)`).
 */
function answerAboutColorFunction(text: string): ColorAnswer {
  const open = text.indexOf("(")
  const name = text.slice(0, open)
  if (!colorFunctionNames.has(name) || !text.endsWith(")")) return "not a color"
  const inner = text.slice(open + 1, -1)
  if (inner.includes("/*")) return "depends on the browser"
  let depth = 0
  let nested = false
  for (const character of inner) {
    if (character === "(") {
      depth++
      nested = true
    } else if (character === ")") {
      depth--
      if (depth < 0) return "not a color"
    }
  }
  if (depth !== 0) return "not a color"
  const relative = inner.trimStart()
  if (
    nested ||
    (relative.toLowerCase().startsWith("from") &&
      isCssWhitespace(relative.charAt(4)))
  )
    return "depends on the browser"
  const read = readColorComponents(inner)
  if (read === null) return "not a color"
  const { legacy, components } = read
  const rgb = name.startsWith("rgb")
  const channels = components.slice(0, 3)
  const alpha = components.length === 4 ? components[3] : null
  if (!fitsColorFunction(rgb, legacy, channels, alpha)) return "not a color"
  const named = name === "rgba" || name === "hsla"
  const everywhere =
    legacy &&
    named === (alpha !== null) &&
    alpha?.kind !== "percentage" &&
    components.every(
      (component) =>
        !component.signed &&
        !component.exponent &&
        (component.kind === "number" || component.kind === "percentage"),
    ) &&
    !(rgb && channels.some((channel) => channel.fraction))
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
 * on the browser.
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
