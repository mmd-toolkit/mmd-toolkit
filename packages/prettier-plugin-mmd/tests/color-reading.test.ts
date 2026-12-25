import { describe, expect, it } from "vitest"
import { cssSupportsColor } from "@mmd-toolkit/tests"
import {
  answerAboutColor,
  browserDependentWords,
  colorWords,
  type ColorAnswer,
} from "../src/printers/color-reading.ts"

/** The named colors of CSS Color Module Level 4, in lower case. */
const namedColors: readonly string[] = [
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
  "rebeccapurple",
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
]

/** The system colors of CSS Color Module Level 4. */
const systemColors: readonly string[] = [
  "AccentColor",
  "AccentColorText",
  "ActiveText",
  "ButtonBorder",
  "ButtonFace",
  "ButtonText",
  "Canvas",
  "CanvasText",
  "Field",
  "FieldText",
  "GrayText",
  "Highlight",
  "HighlightText",
  "LinkText",
  "Mark",
  "MarkText",
  "SelectedItem",
  "SelectedItemText",
  "VisitedText",
]

/** The deprecated system colors of CSS Color Module Level 4. */
const deprecatedSystemColors: readonly string[] = [
  "ActiveBorder",
  "ActiveCaption",
  "AppWorkspace",
  "Background",
  "ButtonHighlight",
  "ButtonShadow",
  "CaptionText",
  "InactiveBorder",
  "InactiveCaption",
  "InactiveCaptionText",
  "InfoBackground",
  "InfoText",
  "Menu",
  "MenuText",
  "Scrollbar",
  "ThreeDDarkShadow",
  "ThreeDFace",
  "ThreeDHighlight",
  "ThreeDLightShadow",
  "ThreeDShadow",
  "Window",
  "WindowFrame",
  "WindowText",
]

/**
 * The words that a browser has from a later version than the first ones that
 * have `CSS.supports`, which mermaid.js asks about the first word of a `box`
 * (docs/compatibility.md, Runs of whitespace in a text that are drawn the
 * same).
 */
const laterWords: readonly string[] = [
  "rebeccapurple",
  "AccentColor",
  "AccentColorText",
  "ButtonBorder",
  "Mark",
  "MarkText",
  "unset",
  "revert",
]

/** The answer about the color candidate that is a color function. */
interface ColorFunctionCase {
  /** The title of the test, which the rules document cites. */
  readonly name: string
  readonly candidates: readonly string[]
  readonly answer: ColorAnswer
  /**
   * What `CSS.supports("color", …)` answers in Chromium 153, Firefox 155, and
   * WebKit 26.6, for a form that the printer reads. It is left out for a form
   * that the printer does not evaluate, and for a form that the three answer
   * differently.
   */
  readonly cssSupports?: boolean
}

const colorFunctionCases: readonly ColorFunctionCase[] = [
  {
    name: "a color function of CSS Color Module Level 3 is a color in every browser",
    candidates: [
      "rgb(1,2,3)",
      "rgb(1, 2, 3)",
      "rgba(1,2,3,0.5)",
      "rgba(1,2,3,.5)",
      "hsl(10,40%,90%)",
      "hsl(120.5,50%,50%)",
      "hsla(10, 40%, 90%, 0.5)",
      "rgb(10%,20%,30%)",
      "rgb(12.5%,20%,30%)",
    ],
    answer: "color",
    cssSupports: true,
  },
  {
    name: "an alpha value with commas, or whitespace in place of the commas, depends on the browser",
    candidates: [
      "rgb(1,2,3,0.5)",
      "hsl(1,2%,3%,0.5)",
      "rgb(1 2 3)",
      "rgb(1 2 3 / 0.5)",
      "hsl(120 50% 50%)",
    ],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a fraction in a numeric channel of an rgb depends on the browser",
    candidates: ["rgb(1.5,2,3)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "an exponent depends on the browser",
    candidates: ["rgb(1e2,2,3)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "numbers and percentages mixed depend on the browser",
    candidates: ["rgb(10% 20 30)", "hsl(120 50 50)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a calc() as an argument depends on the browser",
    candidates: ["rgb(calc(1 + 2),2,3)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a relative color depends on the browser",
    candidates: ["rgb(from red r g b)", "hsl(from red h s l)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "an argument with a sign depends on the browser",
    candidates: ["rgb(+1,2,3)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "an angle for the hue depends on the browser",
    candidates: ["hsl(120deg,50%,50%)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "none as an argument depends on the browser",
    candidates: ["rgb(none 2 3)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a percentage as the alpha value depends on the browser",
    candidates: ["rgba(1,2,3,50%)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "an rgba or an hsla without an alpha value depends on the browser",
    candidates: ["rgba(1,2,3)", "hsla(1,2%,3%)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a var() or a comment inside a color function depends on the browser",
    candidates: ["rgb(var(--x))", "rgb(1,2,3 /* c */)"],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "arguments that CSS ends at a sign, a percent sign, or a second dot depend on the browser",
    candidates: [
      "rgb(1+2+3)",
      "rgb(1-2-3)",
      "rgb(1+2 3)",
      "rgb(1+2+3/.5)",
      "rgb(1e2+2+3)",
      "hsl(10deg+40% 90%)",
      "rgb(10%20%30%)",
      "rgb(1 2%3)",
      "rgb(1%2%3%/4%)",
      "hsl(10 40%90%)",
      "rgb(1.5.5.5)",
    ],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a color function with an escape depends on the browser",
    candidates: [
      String.raw`rgb(\6eone 2 3)`,
      String.raw`rgb(n\6fne 2 3)`,
      String.raw`hsl(120d\65g,50%,50%)`,
    ],
    answer: "depends on the browser",
    cssSupports: true,
  },
  {
    name: "a color function that the printer does not evaluate depends on the browser",
    candidates: [
      "rgb(from foo r g b)",
      "rgb(calc(1px),2,3)",
      "rgb(foo(1),2,3)",
      "rgb(rgb(1,2,3))",
    ],
    answer: "depends on the browser",
  },
  {
    name: "a color function with an argument that is no number, percentage, angle, or none is no color in any browser",
    candidates: [
      "rgb(foo)",
      "rgb(inherit)",
      "rgb(none-2-3)",
      "rgb(5.,2,3)",
      "rgb(1 2 3.)",
      "rgb(1 2 3none)",
      "hsl(120px,50%,50%)",
    ],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with too few or too many arguments is no color in any browser",
    candidates: [
      "rgb()",
      "rgb(1)",
      "rgb(1,2)",
      "rgb(1,2,3,)",
      "rgb(1,2,3,4,5)",
      "hsla(1,2%)",
      "rgb(1 2 3 4)",
      "rgb(1 2 3 /)",
    ],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with commas and two arguments that no comma separates is no color in any browser",
    candidates: ["rgb(1,2,3.5.5)", "rgb(1,2,3+4)"],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with commas and a slash is no color in any browser",
    candidates: ["rgb(1,2,3 / 0.5)"],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with commas and an argument that its place does not take is no color in any browser",
    candidates: [
      "rgb(10%,20,30)",
      "hsl(120,100,50)",
      "rgb(none,2,3)",
      "rgba(1,2,3,none)",
      "rgba(1,2%,3%,0.5)",
    ],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with an argument that its place does not take is no color in any browser",
    candidates: ["rgb(120deg 2 3)", "hsl(120% 50% 50%)"],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a color function with whitespace between its name and the parenthesis is no color in any browser",
    candidates: ["rgb (1,2,3)"],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "an rgb or an rgba whose parentheses do not match is no color in any browser",
    candidates: [
      "rgb(1,2,3) a)",
      "rgba(1,2,3,.5) a)",
      "rgb(1,2,3))",
      "rgb(1,2,3(",
    ],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "an hsl or an hsla with a parenthesis that no closing parenthesis closes is no color in any browser",
    candidates: ["hsl((1,40%,90%)", "hsl(1,40%,90%("],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "an hsl or an hsla that a closing parenthesis closes before the end depends on the browser",
    // WebKit answers true for these and Chromium and Firefox answer false, so
    // the stand-in of the tests is not asked.
    candidates: [
      "hsl(1,40%,90%) a)",
      "hsla(1,40%,90%,.5))",
      "hsl(1,40%,90%) a) b)",
      "hsl(1 40% 90%) a)",
      "hsl(1,40%,90%) Team (x)",
    ],
    answer: "depends on the browser",
  },
  {
    name: "an hsl or an hsla that a closing parenthesis closes before the end depends on the browser also where WebKit rejects it",
    // WebKit reads the function by itself, and rejects it with the rest;
    // Chromium and Firefox answer false, so the stand-in of the tests is not
    // asked.
    candidates: [
      "hsl(none 40% 90%) a)",
      "hsl(1,+40%,90%) a)",
      "hsl(1,-40%,90%) a)",
      "hsl(1,40%,9e1%) a)",
      "hsl(1turn,40%,90%) a)",
      "hsl( 1 , 40% , 90% ) a)",
      "hsl(1+2%+3%) a)",
      "hsl(1 2%+3%) a)",
      "hsla(1,2%,3%,+.5) a)",
      "hsl(calc(1),40%,90%) a)",
      "hsl(1 40% 90% /*c*/) a)",
      "hsl(from red h s l) a)",
    ],
    answer: "depends on the browser",
  },
  {
    name: "an hsl or an hsla that a closing parenthesis closes before the end is no color where the part up to it is no color",
    candidates: [
      "hsl(1,40%) a)",
      "hsl(1,40,90%) a)",
      "hsl(none,40%,90%) a)",
      "hsl(1,40%,90%,.5,.5) a)",
    ],
    answer: "not a color",
    cssSupports: false,
  },
  {
    name: "a from that no whitespace follows starts no relative color",
    candidates: ["rgb(from)"],
    answer: "not a color",
    cssSupports: false,
  },
]

describe("the answer about the color candidate of a box", () => {
  const colorsOfEveryBrowser = [
    ...namedColors.filter((word) => word !== "rebeccapurple"),
    ...systemColors.filter((word) => !laterWords.includes(word)),
    ...deprecatedSystemColors,
    "transparent",
    "currentcolor",
    "inherit",
    "initial",
  ]

  it("a color word is a color in every browser", () => {
    for (const word of colorsOfEveryBrowser) {
      expect(answerAboutColor(word), word).toBe("color")
      expect(cssSupportsColor(word), word).toBe(true)
    }
  })

  it("a color word is a color in any case", () => {
    for (const word of [
      "PURPLE",
      "Purple",
      "CurrentColor",
      "TRANSPARENT",
      "Canvas",
    ]) {
      expect(answerAboutColor(word), word).toBe("color")
      expect(cssSupportsColor(word), word).toBe(true)
    }
  })

  it("a word that only some browsers read as a color depends on the browser", () => {
    for (const word of laterWords)
      expect(answerAboutColor(word), word).toBe("depends on the browser")
  })

  it("a word that names no color is no color in any browser", () => {
    for (const word of [
      "Group",
      "Team",
      "verifyAuthenticationCredentials",
      "red_team",
      "x1",
      "nowrap",
      "wrap",
      "none",
      "auto",
      "default",
      "rgb",
      "RGB",
      "hsl",
      "color",
      "srgb",
      "xyz",
      "lab",
      "lch",
      "oklab",
      "oklch",
      "hwb",
    ]) {
      expect(answerAboutColor(word), word).toBe("not a color")
      expect(cssSupportsColor(word), word).toBe(false)
    }
  })

  it.each(colorFunctionCases)(
    "$name",
    ({ candidates, answer, cssSupports }) => {
      for (const candidate of candidates) {
        expect(answerAboutColor(candidate), candidate).toBe(answer)
        if (cssSupports !== undefined)
          expect(cssSupportsColor(candidate), candidate).toBe(cssSupports)
      }
    },
  )

  it("the color words of the printer are the words of the lists and no other", () => {
    expect([...colorWords].sort()).toEqual(
      colorsOfEveryBrowser.map((word) => word.toLowerCase()).sort(),
    )
    expect([...browserDependentWords].sort()).toEqual(
      laterWords.map((word) => word.toLowerCase()).sort(),
    )
  })

  it("is no color where the box has no candidate", () => {
    expect(answerAboutColor("")).toBe("not a color")
  })
})
