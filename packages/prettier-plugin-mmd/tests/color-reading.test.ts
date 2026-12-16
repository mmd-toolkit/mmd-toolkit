import { describe, expect, it } from "vitest"
import { cssSupportsColor } from "@mmd-toolkit/tests"
import {
  answerAboutColor,
  browserDependentWords,
  colorWords,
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

  it.each(colorsOfEveryBrowser)("%s is a color in every browser", (word) => {
    expect(answerAboutColor(word)).toBe("color")
    expect(cssSupportsColor(word)).toBe(true)
  })

  it.each(["PURPLE", "Purple", "CurrentColor", "TRANSPARENT", "Canvas"])(
    "%s is a color in any case",
    (word) => {
      expect(answerAboutColor(word)).toBe("color")
      expect(cssSupportsColor(word)).toBe(true)
    },
  )

  it.each(laterWords)("%s is a color in some browsers only", (word) => {
    expect(answerAboutColor(word)).toBe("depends on the browser")
  })

  it.each([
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
  ])("%s is no color in any browser", (word) => {
    expect(answerAboutColor(word)).toBe("not a color")
    expect(cssSupportsColor(word)).toBe(false)
  })

  it.each([
    "rgb(1,2,3)",
    "rgb(1, 2, 3)",
    "rgba(1,2,3,0.5)",
    "rgba(1,2,3,.5)",
    "hsl(10,40%,90%)",
    "hsl(120.5,50%,50%)",
    "hsla(10, 40%, 90%, 0.5)",
    "rgb(10%,20%,30%)",
  ])("%s is a color function that every browser reads", (candidate) => {
    expect(answerAboutColor(candidate)).toBe("color")
    expect(cssSupportsColor(candidate)).toBe(true)
  })

  it.each([
    // browser-compat-data records a first version for each of these forms
    "rgb(1,2,3,0.5)",
    "hsl(1,2%,3%,0.5)",
    "rgb(1 2 3)",
    "rgb(1 2 3 / 0.5)",
    "hsl(120 50% 50%)",
    "rgb(1.5,2,3)",
    "rgb(1e2,2,3)",
    "rgb(10% 20 30)",
    "hsl(120 50 50)",
    "rgb(calc(1 + 2),2,3)",
    "rgb(from red r g b)",
    "hsl(from red h s l)",
    // no first version is recorded for these forms
    "rgb(+1,2,3)",
    "hsl(120deg,50%,50%)",
    "rgb(none 2 3)",
    "rgba(1,2,3,50%)",
    "rgba(1,2,3)",
    "hsla(1,2%,3%)",
    "rgb(1,2,3 /* c */)",
    "rgb(var(--x))",
  ])("%s is a color function that some browsers read", (candidate) => {
    expect(answerAboutColor(candidate)).toBe("depends on the browser")
    expect(cssSupportsColor(candidate)).toBe(true)
  })

  it.each([
    "rgb (1,2,3)",
    "rgb(1,2,3) a)",
    "rgb(1,2,3(",
    "rgb(1,2,3))",
    "rgb()",
    "rgb(foo)",
    "rgb(1)",
    "rgb(1,2)",
    "rgb(1,2,3,)",
    "rgb(1,2,3,4,5)",
    "rgb(1,2,3.5.5)",
    "rgb(10%,20,30)",
    "hsl(120,100,50)",
    "hsla(1,2%)",
    "rgba(1,2%,3%,0.5)",
    "rgb(1 2 3 4)",
    "rgb(1 2 3 /)",
    "rgb(1,2,3 / 0.5)",
    "rgb(none,2,3)",
    "rgba(1,2,3,none)",
    "rgb(120deg 2 3)",
    "hsl(120% 50% 50%)",
    "hsl(120px,50%,50%)",
    "rgb(inherit)",
    "rgb(from)",
  ])("%s is a color function that no browser reads", (candidate) => {
    expect(answerAboutColor(candidate)).toBe("not a color")
    expect(cssSupportsColor(candidate)).toBe(false)
  })

  it.each([
    "rgb(from foo r g b)",
    "rgb(calc(1px),2,3)",
    "rgb(foo(1),2,3)",
    "rgb(rgb(1,2,3))",
  ])(
    "%s is a color function that the printer does not evaluate",
    (candidate) => {
      expect(answerAboutColor(candidate)).toBe("depends on the browser")
    },
  )

  it("holds the words of the lists above and no other", () => {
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
