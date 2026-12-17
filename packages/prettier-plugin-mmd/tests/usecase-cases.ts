/** Fixed escaped source cases; each answers a usecase rule sentence. */
import type { Options } from "prettier"

interface UsecaseCase {
  readonly name: string
  readonly id: string
  readonly input: string
  readonly output: string
  readonly options: Options
}

export const usecaseCases: readonly UsecaseCase[] = [
  {
    name: "usecase: U+2028 alone in the parentheses of an actor label, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-actor",
    input: "usecase-beta\nactor A(\u2028%% c\n)\n",
    output: "usecase-beta\n  actor A(\u2028%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone in the parentheses of an entity label, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-entity",
    input: "usecase-beta\nA(\u2028%% c\n)\n",
    output: "usecase-beta\n  A(\u2028%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2029 alone in the parentheses of an entity label, before a comment",
    id: "usecase/line-terminators/label-u2029-before-comment-entity",
    input: "usecase-beta\nA(\u2029%% c\n)\n",
    output: "usecase-beta\n  A(\u2029%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028 after a letter in the parentheses of an entity label, before a comment",
    id: "usecase/line-terminators/label-text-then-u2028-before-comment",
    input: "usecase-beta\nA(x\u2028%% c\n)\n",
    output: "usecase-beta\n  A(x\u2028%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone as a note text, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-note",
    input: "usecase-beta\nA\nnote for A \u2028%% c\n\n",
    output: "usecase-beta\n  A\n  note for A \u2028%% c\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone as an edge label, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-edge",
    input: "usecase-beta\nA -- \u2028%% c\n --> B\n",
    output: "usecase-beta\n  A -- \u2028%% c\n --> B\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone in the parentheses of a boundary title, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-boundary-parentheses",
    input: "usecase-beta\nsystemBoundary S(\u2028%% c\n)\nA\nend\n",
    output: "usecase-beta\n  systemBoundary S(\u2028%% c\n)\n    A\n  end\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone in the brackets of a boundary title, before a comment",
    id: "usecase/line-terminators/label-u2028-before-comment-boundary-brackets",
    input: "usecase-beta\nsystemBoundary S[\u2028%% c\n]\nA\nend\n",
    output: "usecase-beta\n  systemBoundary S[\u2028%% c\n]\n    A\n  end\n",
    options: {},
  },
  {
    name: "usecase: U+2028 alone in the parentheses of an entity label, at the end of its line",
    id: "usecase/line-terminators/label-u2028-alone-quoted",
    input: "usecase-beta\nA(\u2028)\n",
    output: 'usecase-beta\n  A("\u2028")\n',
    options: {},
  },
  {
    name: "usecase: U+2028, a space, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2028-space-comment",
    input: "usecase-beta\nA(x\u2028 %% c\n)\n",
    output: "usecase-beta\n  A(x\u2028 %% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a tab, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2028-tab-comment",
    input: "usecase-beta\nA(x\u2028\t%% c\n)\n",
    output: "usecase-beta\n  A(x\u2028\t%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a directive, a space, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2028-directive-space-comment",
    input: "usecase-beta\nA(x\u2028%%{x}%% %% c\n)\n",
    output: "usecase-beta\n  A(x\u2028%%{x}%% %% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a directive, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2028-directive-comment",
    input: "usecase-beta\nA(x\u2028%%{x}%%%% c\n)\n",
    output: "usecase-beta\n  A(x\u2028%%{x}%%%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a line feed, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2028-line-feed-comment",
    input: "usecase-beta\nA(x\u2028\n%% c\n)\n",
    output: "usecase-beta\n  A(x\u2028\n%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2029, a directive, and a comment after a label text",
    id: "usecase/line-terminators/label-text-u2029-directive-comment",
    input: "usecase-beta\nA(x\u2029%%{x}%%%% c\n)\n",
    output: "usecase-beta\n  A(x\u2029%%{x}%%%% c\n)\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a space, and a comment after a note text that holds a percent mark",
    id: "usecase/line-terminators/note-text-percent-u2028-space-comment",
    input: "usecase-beta\nA\nnote for A text %% inline\u2028 %% c\n\n",
    output: "usecase-beta\n  A\n  note for A text %% inline\u2028 %% c\n",
    options: {},
  },
  {
    name: "usecase: U+2028 inside the brackets of a boundary title with a semicolon",
    id: "usecase/line-terminators/boundary-title-semicolon-u2028",
    input: "usecase-beta\nsystemBoundary S[ a;b \u2028]\nTask\nend\n",
    output: "usecase-beta\n  systemBoundary S[a;b \u2028]\n    Task\n  end\n",
    options: {},
  },
  {
    name: "usecase: U+2029 inside the brackets of a boundary title with a semicolon",
    id: "usecase/line-terminators/boundary-title-semicolon-u2029",
    input: "usecase-beta\nsystemBoundary S[ a;b \u2029]\nTask\nend\n",
    output: "usecase-beta\n  systemBoundary S[a;b \u2029]\n    Task\n  end\n",
    options: {},
  },
  {
    name: "usecase: U+2028 inside the brackets of a boundary title",
    id: "usecase/line-terminators/boundary-title-u2028",
    input: "usecase-beta\nsystemBoundary S[ T\u2028]\nTask\nend\n",
    output: 'usecase-beta\n  systemBoundary S["T\u2028"]\n    Task\n  end\n',
    options: {},
  },
  {
    name: "usecase: U+2029 inside the brackets of a boundary title",
    id: "usecase/line-terminators/boundary-title-u2029",
    input: "usecase-beta\nsystemBoundary S[ T\u2029]\nTask\nend\n",
    output: 'usecase-beta\n  systemBoundary S["T\u2029"]\n    Task\n  end\n',
    options: {},
  },
  {
    name: "usecase: terminal-comment-tab",
    id: "usecase/comments/terminal-comment-tab",
    input: "usecase-beta\nTask\n%% tail\t",
    output: "usecase-beta\n  Task\n  %% tail\t\n",
    options: {},
  },
  {
    name: "usecase: terminal-a11y-tab",
    id: "usecase/trailing-whitespace/terminal-a11y-tab",
    input: "usecase-beta\naccTitle:\t",
    output: "usecase-beta\n  accTitle:\n",
    options: {},
  },
  {
    name: "usecase: comment-region-join",
    id: "usecase/comments/comment-region-join",
    input: 'usecase-beta\nA("`first\u2028%% c\n last`")',
    output: 'usecase-beta\n  A("`first\u2028%% c\n last`")\n',
    options: {},
  },
  {
    name: "usecase: eol-cr",
    id: "usecase/line-terminators/eol-cr",
    input: "usecase-beta\rA\rA-->B\r",
    output: "usecase-beta\n  A\n  A --> B\n",
    options: {},
  },
  {
    name: "usecase: eol-crlf",
    id: "usecase/line-terminators/eol-crlf",
    input: 'usecase-beta\r\nA("`first\r\n second`")\r\n',
    output: 'usecase-beta\n  A("`first\n second`")\n',
    options: {},
  },
  {
    name: "usecase: eol-output-cr",
    id: "usecase/line-terminators/eol-output-cr",
    input: "usecase-beta\nA",
    output: "usecase-beta\r  A\r",
    options: { endOfLine: "cr" },
  },
  {
    name: "usecase: eol-output-crlf",
    id: "usecase/line-terminators/eol-output-crlf",
    input: "usecase-beta\nA",
    output: "usecase-beta\r\n  A\r\n",
    options: { endOfLine: "crlf" },
  },
  {
    name: "usecase: unicode-labels",
    id: "usecase/line-terminators/unicode-labels",
    input:
      "usecase-beta\nA('x\u2028y')\nB(\"`x\u2029y`\")\nC(bare\u2028text)\nC -- edge\u2029label --> D",
    output:
      'usecase-beta\n  A(\'x\u2028y\')\n  B("`x\u2029y`")\n  C("bare\u2028text")\n  C -- "edge\u2029label" --> D\n',
    options: {},
  },
  {
    name: "usecase: unicode-stereotype",
    id: "usecase/line-terminators/unicode-stereotype",
    input: "usecase-beta\nA <<x\u2028y\u2029z>>",
    output: "usecase-beta\n  A <<x\u2028y\u2029z>>\n",
    options: {},
  },
  {
    name: "usecase: unicode-native-metadata",
    id: "usecase/line-terminators/unicode-native-metadata",
    input: "usecase-beta\nactor A@{icon:'x\u2028y\u2029z'}",
    output: "usecase-beta\n  actor A@{ icon: 'x\u2028y\u2029z' }\n",
    options: {},
  },
  {
    name: "usecase: unicode-json-string",
    id: "usecase/line-terminators/unicode-json-string",
    input: 'usecase-beta\njson T@{"a":"x\u2028y\u2029z"}',
    output: 'usecase-beta\n  json T @{"a":"x\u2028y\u2029z"}\n',
    options: {},
  },
  {
    name: "usecase: unicode-a11y",
    id: "usecase/line-terminators/unicode-a11y",
    input: "usecase-beta\naccTitle: x\u2028y\naccDescr {x\u2029y}",
    output: "usecase-beta\n  accTitle: x\u2028y\n  accDescr: x\u2029y\n",
    options: {},
  },
  {
    name: "usecase: unicode-comment",
    id: "usecase/line-terminators/unicode-comment",
    input: "usecase-beta\n%%{}%%\u2028hidden\u2029tail\nA",
    output: "usecase-beta\n  %%{}%%\u2028hidden\u2029tail\n  A\n",
    options: {},
  },
  {
    name: "usecase: unicode-comment-to-lf-kept",
    id: "usecase/line-terminators/unicode-comment-to-lf-kept",
    input: "usecase-beta\n%%{}%%\u2028B\nA",
    output: "usecase-beta\n  %%{}%%\u2028B\n  A\n",
    options: {},
  },
  {
    name: "usecase: unicode-metadata-separator-opaque",
    id: "usecase/line-terminators/unicode-metadata-separator-opaque",
    input: 'usecase-beta\njson T@{\u2029"a":1}',
    output: 'usecase-beta\n  json T @{\u2029"a":1}\n',
    options: {},
  },
  {
    name: "usecase: bom-leading",
    id: "usecase/line-terminators/bom-leading",
    input: "\ufeffusecase-beta\nA",
    output: "\ufeffusecase-beta\n  A\n",
    options: {},
  },
  {
    name: "usecase: label-unicode-padding",
    id: "usecase/labels/label-unicode-padding",
    input: "usecase-beta\nA(\u00a0Work\u00a0)\nB[\ufeffPanel\ufeff]",
    output: 'usecase-beta\n  A("\u00a0Work\u00a0")\n  B[\ufeffPanel\ufeff]\n',
    options: {},
  },
  {
    name: "usecase: label-markdown-padding-no-break-space",
    id: "usecase/labels/label-markdown-padding-no-break-space",
    input: 'usecase-beta\nA("`\u00a0x`")\nB("`x\u00a0`")',
    output: 'usecase-beta\n  A("`\u00a0x`")\n  B("`x\u00a0`")\n',
    options: {},
  },
  {
    name: "usecase: css-other-case-segment",
    id: "usecase/classes-and-styles/css-other-case-segment",
    input: "usecase-beta\nA(Style:#abc;x\u2028classDef: #def;y)",
    output: "usecase-beta\n  A(Style:#abc;x\u2028classDef: #def;y)\n",
    options: {},
  },
  {
    name: "usecase: unicode-note",
    id: "usecase/line-terminators/unicode-note",
    input: "usecase-beta\nA\nnote for A 'x\u2028y\u2029z'",
    output: "usecase-beta\n  A\n  note for A 'x\u2028y\u2029z'\n",
    options: {},
  },
  {
    name: "usecase: eol-cr-all-modes",
    id: "usecase/line-terminators/eol-cr-all-modes",
    input:
      "usecase-beta\ractor U@{\rtype:normal\rbusiness:false\r}\rsystemBoundary Box\rA(Work)\rend\rU-->A\rnote for A 'text'\rjson T@{\r \"a\": 1\r}\rclassDef hot fill: red\rclass A hot\rstyle A -- color : blue\raccTitle: title\raccDescr {\rfirst\r second\r}\rdirection TD\r",
    output:
      'usecase-beta\n  actor U@{\n    type: normal\n    business: false\n  }\n  systemBoundary Box\n    A("Work")\n  end\n  U --> A\n  note for A "text"\n  json T @{\n    "a": 1\n  }\n  classDef hot fill: red\n  class A hot\n  style A -- color: blue\n  accTitle: title\n  accDescr {\n    first\n    second\n  }\n  direction TD\n',
    options: {},
  },
  {
    name: "usecase: unicode-css-string",
    id: "usecase/line-terminators/unicode-css-string",
    input: "usecase-beta\nA\nstyle A content:'x\u2028y\u2029z'",
    output: "usecase-beta\n  A\n  style A content:'x\u2028y\u2029z'\n",
    options: {},
  },
  {
    name: "usecase: unicode-joined-native-metadata",
    id: "usecase/line-terminators/unicode-joined-native-metadata",
    input: "usecase-beta\nactor Reader@{icon:'first\u2028%% removed\n last'}",
    output:
      "usecase-beta\n  actor Reader@{icon:'first\u2028%% removed\n last'}\n",
    options: {},
  },
  {
    name: "usecase: unicode-semicolon-segments",
    id: "usecase/line-terminators/unicode-semicolon-segments",
    input:
      "usecase-beta\nTask(Style:#abc;x\u2028classDef: #def;y)\nOther(one\u2029two)",
    output:
      'usecase-beta\n  Task(Style:#abc;x\u2028classDef: #def;y)\n  Other("one\u2029two")\n',
    options: {},
  },
  {
    name: "usecase: crlf-metadata-blank-lines",
    id: "usecase/line-terminators/crlf-metadata-blank-lines",
    input: "usecase-beta\r\nactor Reader@{\r\n\r\n\r\ntype:normal\r\n\r\n}\r\n",
    output: "usecase-beta\n  actor Reader@{\n\n\n    type: normal\n\n  }\n",
    options: {},
  },
  {
    name: "usecase: nbsp-css-string",
    id: "usecase/line-terminators/nbsp-css-string",
    input: "usecase-beta\nTask\nstyle Task content:'one\u00a0two'",
    output: "usecase-beta\n  Task\n  style Task content: 'one\u00a0two'\n",
    options: {},
  },
  {
    name: "usecase: unicode-boundary-title",
    id: "usecase/line-terminators/unicode-boundary-title",
    input:
      "usecase-beta\nsystemBoundary Scope [\u00a0 Display\ufeff ]\nTask\nend",
    output:
      'usecase-beta\n  systemBoundary Scope["\u00a0 Display\ufeff"]\n    Task\n  end\n',
    options: {},
  },
  {
    name: "usecase: crlf-output-values",
    id: "usecase/line-terminators/crlf-output-values",
    input: 'usecase-beta\naccTitle: title  \nTask("`first\n line`")',
    output:
      'usecase-beta\r\n  accTitle: title\r\n  Task("`first\r\n line`")\r\n',
    options: { endOfLine: "crlf" },
  },
  {
    name: "usecase: a11y-unicode-exterior",
    id: "usecase/direction-and-accessibility/a11y-unicode-exterior",
    input:
      "usecase-beta\naccTitle:\u00a0 Readable\u00a0\naccDescr:\u2028 Details\u2029\nAfter",
    output:
      "usecase-beta\n  accTitle: Readable\n  accDescr: Details\n  After\n",
    options: {},
  },
  {
    name: "usecase: stereotype-unicode-exterior-padding",
    id: "usecase/stereotypes/unicode-exterior-padding",
    input:
      "usecase-beta\nactor User <<\u00a0\u2028  service\u00a0\u2028inside\u2029  text  \u2029\u00a0>>",
    output:
      "usecase-beta\n  actor User <<service\u00a0\u2028inside\u2029  text>>\n",
    options: {},
  },
  {
    name: "usecase: stereotype-comment-region-padding-kept",
    id: "usecase/stereotypes/comment-region-padding-kept",
    input: "usecase-beta\nactor Joined <<  before\u2028%% c\n after  >>",
    output: "usecase-beta\n  actor Joined <<  before\u2028%% c\n after  >>\n",
    options: {},
  },
  {
    name: "usecase: stereotype-unicode-gap-sides",
    id: "usecase/stereotypes/unicode-gap-sides",
    input: "usecase-beta\nA <<\u2028\u00a0left>>\nB <<right\u2029\u00a0>>",
    output: "usecase-beta\n  A <<left>>\n  B <<right>>\n",
    options: {},
  },
  {
    name: "usecase: stereotype-opener-tab",
    id: "usecase/stereotypes/opener-tab",
    input: "usecase-beta\nactor Tab\t\t<<kind>>",
    output: "usecase-beta\n  actor Tab <<kind>>\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-empty-line",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a directive, a comment, and an empty line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-directive-comment-empty-line",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %%{x}%%  %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %%{x}%% %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after the text of an accDescr line with a tab before it",
    id: "usecase/line-terminators/accdescr-u2028-comment-empty-line-tab",
    input: "usecase-beta\naccDescr:\t Description   \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accDescr: Description\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after an accTitle line without text",
    id: "usecase/line-terminators/acctitle-empty-u2028-comment-empty-line",
    input: "usecase-beta\naccTitle: \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle:\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2029, a comment, and an empty line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2029-comment-empty-line",
    input: "usecase-beta\naccTitle  :   Title   \u2029 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-directive-line",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%%\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n  %%{y}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after the text of an accDescr line with a tab inside",
    id: "usecase/line-terminators/accdescr-u2028-comment-empty-line-tab-inside",
    input: "usecase-beta\naccDescr: E\tF \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accDescr: E F\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a statement on the next line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-statement-follows",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\nactor B\n",
    output: "usecase-beta\n  accTitle  :   Title   \u2028 %% c\nactor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a line of whitespace after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-whitespace-line",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n   \nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n   \n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028 and a comment at the end of the text after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-at-end",
    input: "usecase-beta\nactor B\naccTitle  :   Title   \u2028 %% c  ",
    output: "usecase-beta\n  actor B\n  accTitle: Title\n  %% c  \n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a line of two touching directives after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-touching-directives-line",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%%%%{z}%%\nactor B\n",
    output:
      "usecase-beta\n  accTitle: Title\n  %% c\n  %%{y}%%%%{z}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive line with a space before it after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-directive-line-space-before-kept",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n %%{y}%%\nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n %%{y}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive line with a space after it after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-directive-line-space-after-kept",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%% \nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n%%{y}%% \n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a line of two directives with a space between them after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-two-directives-space-between-kept",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%% %%{z}%%\nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n%%{y}%% %%{z}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive line with a semicolon after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-directive-semicolon-kept",
    input:
      "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%%;\nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n%%{y}%%;\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive and a statement on the next line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-directive-statement-kept",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y}%% actor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n%%{y}%% actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, two comments that touch, and an empty line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-two-comments-touch-empty-line",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%% d\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n  %% d\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, two comments that touch, and a line of whitespace after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-two-comments-whitespace-line",
    input: "usecase-beta\naccTitle  :   T  \u2028%% c\n%% d\n \nactor B\n",
    output: "usecase-beta\n  accTitle  :   T  \u2028%% c\n%% d\n \n  actor B\n",
    options: {},
  },
  {
    name: "usecase: two U+2028, a comment, and an empty line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-two-u2028-comment-empty-line",
    input: "usecase-beta\naccTitle  :   Title   \u2028\u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2029, a comment, and a directive line after the text of an accDescr line",
    id: "usecase/line-terminators/accdescr-u2029-comment-directive-line",
    input: "usecase-beta\naccDescr: D  \u2029 %% c\n%%{y}%%\nactor B\n",
    output: "usecase-beta\n  accDescr: D\n  %% c\n  %%{y}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2029, a comment, and a directive line with a space before it after the text of an accDescr line",
    id: "usecase/line-terminators/accdescr-u2029-comment-directive-line-space-before-kept",
    input: "usecase-beta\naccDescr: D  \u2029 %% c\n %%{y}%%\nactor B\n",
    output: "usecase-beta\n  accDescr: D  \u2029 %% c\n %%{y}%%\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2029, a comment, and a line of whitespace after the text of an accDescr line",
    id: "usecase/line-terminators/accdescr-u2029-comment-whitespace-line-kept",
    input: "usecase-beta\naccDescr: D  \u2029 %% c\n  \nactor B\n",
    output: "usecase-beta\n  accDescr: D  \u2029 %% c\n  \n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, two comments that touch, and a statement on the next line after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-two-comments-statement",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%% d\nactor B\n",
    output:
      "usecase-beta\n  accTitle  :   Title   \u2028 %% c\n%% d\nactor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028 and two comments that touch at the end of the text after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-two-comments-end-of-text",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%% d",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n  %% d\n",
    options: {},
  },
  {
    name: "usecase: U+2028 and a directive that is not closed after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-unclosed-directive",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %%{x\n\nactor B\n",
    output: "usecase-beta\n  accTitle: Title   \u2028 %%{x\n\nactor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after an accTitle line whose text holds an ignored semicolon",
    id: "usecase/line-terminators/acctitle-u2028-comment-ignored-semicolon",
    input: "usecase-beta\naccTitle: style:#x;; \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: style:#x;;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and a directive that is not closed after the text of an accTitle line",
    id: "usecase/line-terminators/acctitle-u2028-comment-unclosed-directive",
    input: "usecase-beta\naccTitle  :   Title   \u2028 %% c\n%%{y\n",
    output: "usecase-beta\n  accTitle: Title\n  %% c\n  %%{y\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment, and an empty line after an accTitle line of whitespace",
    id: "usecase/line-terminators/acctitle-whitespace-u2028-comment-empty-line",
    input: "usecase-beta\naccTitle:   \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle:\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: U+2028, a comment that ends in a semicolon, and an empty line after an accDescr line whose text holds an ignored semicolon",
    id: "usecase/line-terminators/accdescr-u2028-comment-semicolon-ignored-semicolon",
    input: "usecase-beta\naccDescr: style:#x;\u2028 %% c;\n\nactor B\n",
    output: "usecase-beta\n  accDescr: style:#x;\n  %% c;\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2028, a comment, and an empty line after an accTitle line whose text holds an ignored semicolon",
    id: "usecase/line-terminators/acctitle-spaces-u2028-comment-ignored-semicolon",
    input: "usecase-beta\naccTitle: style:#x;   \u2028 %% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: style:#x;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2029, a comment that touches it, and an empty line after an accDescr line whose text holds another semicolon and an ignored semicolon",
    id: "usecase/line-terminators/accdescr-spaces-u2029-comment-two-semicolons",
    input: "usecase-beta\naccDescr: style:#x;  ;   \u2029%% c\n\nactor B\n",
    output: "usecase-beta\n  accDescr: style:#x;;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2028, a comment, and an empty line after an accDescr line whose text holds runs of spaces and an ignored semicolon",
    id: "usecase/line-terminators/accdescr-spaces-u2028-comment-runs-ignored-semicolon",
    input:
      "usecase-beta\naccDescr: a   b style:#x  ;   \u2028%% c\n\nactor B\n",
    output: "usecase-beta\n  accDescr: a b style:#x;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2028, a comment, and an empty line after an accTitle line whose text holds runs of spaces and an ignored semicolon",
    id: "usecase/line-terminators/acctitle-spaces-u2028-comment-runs-ignored-semicolon",
    input:
      "usecase-beta\naccTitle: a   b style:#x  ;   \u2028%% c\n\nactor B\n",
    output: "usecase-beta\n  accTitle: a   b style:#x;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2029, a comment, and an empty line after an accDescr line whose text holds runs of spaces, another semicolon, and an ignored semicolon",
    id: "usecase/line-terminators/accdescr-spaces-u2029-comment-runs-two-semicolons",
    input:
      "usecase-beta\naccDescr: a   b style:#x  ;  ;   \u2029%% c\n\nactor B\n",
    output: "usecase-beta\n  accDescr: a b style:#x ;;\n  %% c\n\n  actor B\n",
    options: {},
  },
  {
    name: "usecase: spaces, U+2029, a comment, and an empty line after an accTitle line whose text holds runs of spaces, another semicolon, and an ignored semicolon",
    id: "usecase/line-terminators/acctitle-spaces-u2029-comment-runs-two-semicolons",
    input:
      "usecase-beta\naccTitle: a   b style:#x  ;  ;   \u2029%% c\n\nactor B\n",
    output:
      "usecase-beta\n  accTitle: a   b style:#x  ;;\n  %% c\n\n  actor B\n",
    options: {},
  },
]
