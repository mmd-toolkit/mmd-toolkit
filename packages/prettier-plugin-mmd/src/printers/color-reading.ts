import { isSpaceOrTab } from "./source.ts"

/**
 * The number of arguments of each color function that is printed with a space
 * after each comma: the functions in the form that every browser reads, with
 * the commas of the older syntax (`rgb(1, 2, 3)`, `hsl(10, 40%, 90%)`).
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
 * an `hsl` are percentages. Only such a function is a color in every browser:
 * when it is not, mermaid.js takes the whole text of a `box` for its title.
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
 * - A color function in the form that every browser reads (see
 *   `findColorFunctionCommas`) is a color. A function in another form may be a
 *   color in some browsers and none in others, since they read some forms of
 *   its arguments from different versions on, so the answer depends on the
 *   browser.
 * - A word is a color when it is one of `colorWords` and depends on the
 *   browser when it is one of `browserDependentWords`, in any ASCII case, as
 *   the browser reads a keyword. Any other word is no keyword that CSS defines
 *   for a color, so it is no color in any browser.
 */
export function answerAboutColor(candidate: string): ColorAnswer {
  if (candidate.includes("(")) {
    return findColorFunctionCommas(candidate) === null
      ? "depends on the browser"
      : "color"
  }
  const word = candidate.toLowerCase()
  if (colorWords.has(word)) return "color"
  return browserDependentWords.has(word)
    ? "depends on the browser"
    : "not a color"
}
