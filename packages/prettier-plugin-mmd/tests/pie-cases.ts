/** Fixed escaped pie cases; physical and Unicode whitespace have distinct roles. */
import type { Options } from "prettier"

interface PieCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly options: Options
}

export const pieCases: readonly PieCase[] = [
  {
    name: "pie/comments/comment-region-join",
    input: 'pie\n"a\u2028%% removed\n b":3',
    output: 'pie\n  "a\u2028%% removed\n b": 3\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/eol-cr",
    input: 'pie\r"A\r B":2\raccDescr {\rfirst\r second\r}\r',
    output: 'pie\n  "A\n B": 2\n  accDescr {\n    first\n    second\n  }\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/eol-crlf-hidden",
    input: 'pie\r\n"CRLF":%%{}%%\r\n2',
    output: 'pie\n  "CRLF": %%{}%%\n    2\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/eol-output-cr",
    input: 'pie\n"CR":2',
    output: 'pie\r  "CR": 2\r',
    options: {
      endOfLine: "cr",
    },
  },
  {
    name: "pie/line-terminators-and-unicode/eol-output-crlf",
    input: 'pie\n"CRLF":2',
    output: 'pie\r\n  "CRLF": 2\r\n',
    options: {
      endOfLine: "crlf",
    },
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-values",
    input:
      'pie\n"x\u2028y\u2029z":2\ntitle x\u2028y\naccTitle: x\u2029y\naccDescr {x\u2028y}',
    output:
      'pie\n  "x\u2028y\u2029z": 2\n  title x\u2028y\n  accTitle: x\u2029y\n  accDescr {x\u2028y}\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-comments",
    input: 'pie\n"Before":1%% c\u2028hidden\u2029tail\n"After":2',
    output: 'pie\n  "Before": 1 %% c\u2028hidden\u2029tail\n  "After": 2\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-comment-split-kept",
    input: 'pie\n"Before":1%% c\u2028"Hidden":3\n"After":2',
    output: 'pie\n  "Before": 1 %% c\u2028"Hidden":3\n  "After": 2\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-opener",
    input: 'pie\naccDescr\u2028\u2029{a}\n"Data":2',
    output: 'pie\n  accDescr: a\n  "Data": 2\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-block-empty",
    input: 'pie\naccDescr{\u00a0\u2028\u2029}\n"Data":2',
    output: 'pie\n  accDescr {}\n  "Data": 2\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-line-trim",
    input: "pie\naccTitle: \u00a0Title\u2028\naccDescr:\ufeffDescription\u2029",
    output: "pie\n  accTitle: Title\n  accDescr: Description\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/bom-header",
    input: '\ufeffpie\n"BOM":2',
    output: '\ufeffpie\n  "BOM": 2\n',
    options: {},
  },
  {
    name: "pie/labels/div-bare-unicode",
    input: '%%\n\u2028\npie\n"Leading":2',
    output: '%%\n\npie\n  "Leading": 2\n',
    options: {},
  },
  {
    name: "pie/labels/div-retained-bare-unicode",
    input: '%% before\n---\nignored: x\n---\n%%\n\u2028pie\n"Leading":2',
    output: '%% before\n---\nignored: x\n---\n%%\n\u2028pie\n  "Leading": 2\n',
    options: {},
  },
  {
    name: "pie/directives-and-semicolons/selected-ls-segments",
    input: 'pie\n"style:#a;b\u2028c;d":2\naccDescr {classDef:#e;f\u2029g;h}',
    output:
      'pie\n  "style:#a;b\u2028c;d":2\n  accDescr {classDef:#e;f\u2029g;h}\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-label-boundaries",
    input: 'pie\n"\u00a0\ufeff\u2028\u2029 label \u00a0":4',
    output: 'pie\n  "\u00a0\ufeff\u2028\u2029 label \u00a0": 4\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-ignored-bodies",
    input:
      'pie\n---\nfirst\u2028second\u2029third\n---\n"Ignored unicode":%%{!x\u2028y\u2029z}%%\n5',
    output:
      'pie\n  ---\nfirst\u2028second\u2029third\n---\n  "Ignored unicode": %%{!x\u2028y\u2029z}%%\n    5\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-block-value-edges",
    input:
      'pie\naccDescr{\u00a0  first\u2028middle\u2029last  \ufeff}\n"Block edges":4',
    output:
      'pie\n  accDescr { first\u2028middle\u2029last }\n  "Block edges": 4\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-line-edges-and-internal",
    input:
      "pie\ntitle \u00a0A\tB\u2028\naccTitle:\ufeffC\tD\u2029\naccDescr: \u00a0E\tF\ufeff",
    output: "pie\n  title A B\n  accTitle: C\tD\n  accDescr: E F\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/eol-yaml-cr",
    input: 'pie\r"Yaml CR"---\rhidden: x\r---\r:4',
    output: 'pie\n  "Yaml CR"---\nhidden: x\n---\n    : 4\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/eol-block-crlf",
    input: 'pie\r\naccDescr {\r\nfirst\r\n  second\r\n}\r\n"Block CRLF":8',
    output:
      'pie\n  accDescr {\n    first\n    second\n  }\n  "Block CRLF": 8\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-preheader-comment",
    input: '%% unicode before\n\u2028pie\n"Leading unicode":3',
    output: '%% unicode before\npie\n  "Leading unicode": 3\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/unicode-comment-region-common",
    input:
      "pie\naccTitle: a\u2028%% removed\n b\naccDescr {c\u2029%% removed\n d}",
    output:
      "pie\n  accTitle: a\u2028%% removed\n b\n  accDescr {c\u2029%% removed\n d}\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/div-unicode-preheader-nbsp-hidden",
    input:
      '%% skipped prefix\n---\nignored: x\n---\n%%\n\u00a0pie\n"Kept nbsp":3',
    output:
      '%% skipped prefix\n---\nignored: x\n---\n%%\n\u00a0pie\n  "Kept nbsp": 3\n',
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/title-leading-ls",
    input: "pie\ntitle \u2028x",
    output: "pie\n  title x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/title-leading-ps",
    input: "pie\ntitle  \u2029x",
    output: "pie\n  title x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/acctitle-leading-ls",
    input: "pie\naccTitle:\u2028x",
    output: "pie\n  accTitle: x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/acctitle-leading-ps",
    input: "pie\naccTitle:  \u2029x",
    output: "pie\n  accTitle: x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/accdescr-leading-ls",
    input: "pie\naccDescr:  \u2028x",
    output: "pie\n  accDescr: x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/accdescr-leading-ps",
    input: "pie\naccDescr:\u2029x",
    output: "pie\n  accDescr: x\n",
    options: {},
  },
  {
    name: "pie/line-terminators-and-unicode/line-values-only-unicode",
    input:
      "pie\ntitle \u2028\u2029\naccTitle: \u2029\u2028\naccDescr:\u2028\u2029",
    output: "pie\n  title\n  accTitle:\n  accDescr:\u2028\u2029\n",
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-then-percent-line-kept",
    input: 'pie\ntitle \u2028%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  title \u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-percent-line-kept",
    input: 'pie\ntitle T \u2028%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  title T \u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ps-comment-then-percent-line-kept",
    input: 'pie\ntitle \u2029%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  title \u2029%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ls-spaced-comment-then-percent-line-kept",
    input: 'pie\ntitle \u2028 %%{x}%%  %% c\n%%\n"A": 1\n',
    output: 'pie\n  title \u2028 %%{x}%%  %% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-only-then-percent-line-kept",
    input: 'pie\ntitle \u2028%% c\n%%\n"A": 1\n',
    output: 'pie\n  title \u2028%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-then-percent-line-at-end-kept",
    input: "pie\ntitle \u2028%%{x}%%%% c\n%%\n",
    output: "pie\n  title \u2028%%{x}%%%% c\n%%\n",
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-then-blank-line-moved",
    input: 'pie\ntitle \u2028%%{x}%%%% c\n\n"A": 1\n',
    output: 'pie\n  title\n  %%{x}%% %% c\n\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-then-directive-line-moved",
    input: 'pie\ntitle \u2028%%{x}%%%% c\n%%{y}%%\n"A": 1\n',
    output: 'pie\n  title\n  %%{x}%% %% c\n  %%{y}%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-ls-comment-then-comment-line-kept",
    input: 'pie\ntitle \u2028%%{x}%%%% c\n%% z\n"A": 1\n',
    output: 'pie\n  title \u2028%%{x}%%%% c\n%% z\n"A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-comment-then-percent-line-without-separator",
    input: 'pie\ntitle %%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  title %%{x}%% %% c\n  %%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-percent-line-kept",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  accTitle: T\u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ps-comment-then-percent-line-kept",
    input: 'pie\naccTitle: T\u2029%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  accTitle: T\u2029%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-percent-line-at-end-kept",
    input: "pie\naccTitle: T\u2028%%{x}%%%% c\n%%\n",
    output: "pie\n  accTitle: T\u2028%%{x}%%%% c\n%%\n",
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-comment-lines-then-percent-line-kept",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n"A": 1\n',
    output: 'pie\n  accTitle: T\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-two-percent-lines-kept",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n%%\n%%\n"A": 1\n',
    output: 'pie\n  accTitle: T\u2028%%{x}%%%% c\n%%\n  %%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-percent-line-crlf-kept",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n%%\r\n"A": 1\n',
    output: 'pie\n  accTitle: T\u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-blank-line-moved",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n\n"A": 1\n',
    output: 'pie\n  accTitle: T\n  %%{x}%% %% c\n\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/acctitle-ls-comment-then-unclosed-directive-line-moved",
    input: 'pie\naccTitle: T\u2028%%{x}%%%% c\n%%{y\n"A": 1\n',
    output: 'pie\n  accTitle: T\n  %%{x}%% %% c\n  %%{y\n"A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-percent-line-kept",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  accDescr: D\u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ps-comment-then-percent-line-kept",
    input: 'pie\naccDescr: D\u2029%%{x}%%%% c\n%%\n"A": 1\n',
    output: 'pie\n  accDescr: D\u2029%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-percent-line-at-end-kept",
    input: "pie\naccDescr: D\u2028%%{x}%%%% c\n%%\n",
    output: "pie\n  accDescr: D\u2028%%{x}%%%% c\n%%\n",
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-comment-lines-then-percent-line-kept",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n"A": 1\n',
    output: 'pie\n  accDescr: D\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-two-percent-lines-kept",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n%%\n%%\n"A": 1\n',
    output: 'pie\n  accDescr: D\u2028%%{x}%%%% c\n%%\n  %%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-percent-line-crlf-kept",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n%%\r\n"A": 1\n',
    output: 'pie\n  accDescr: D\u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-blank-line-moved",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n\n"A": 1\n',
    output: 'pie\n  accDescr: D\n  %%{x}%% %% c\n\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ls-comment-then-unclosed-directive-line-moved",
    input: 'pie\naccDescr: D\u2028%%{x}%%%% c\n%%{y\n"A": 1\n',
    output: 'pie\n  accDescr: D\n  %%{x}%% %% c\n  %%{y\n"A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-comment-lines-then-percent-line-kept",
    input: 'pie\ntitle T\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n"A": 1\n',
    output: 'pie\n  title T\u2028%%{x}%%%% c\n%% z\n%% w\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-two-percent-lines-kept",
    input: 'pie\ntitle T\u2028%%{x}%%%% c\n%%\n%%\n"A": 1\n',
    output: 'pie\n  title T\u2028%%{x}%%%% c\n%%\n  %%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-percent-line-crlf-kept",
    input: 'pie\ntitle T\u2028%%{x}%%%% c\n%%\r\n"A": 1\n',
    output: 'pie\n  title T\u2028%%{x}%%%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-unclosed-directive-line-moved",
    input: 'pie\ntitle T\u2028%%{x}%%%% c\n%%{y\n"A": 1\n',
    output: 'pie\n  title T\n  %%{x}%% %% c\n  %%{y\n"A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-then-whitespace-line-kept",
    input: 'pie\ntitle T\u2028%% c\n \t\n"A":1\n',
    output: 'pie\n  title T\u2028%% c\n \t\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-text-ls-comment-at-end-moved",
    input: "pie\ntitle T\u2028%% c",
    output: "pie\n  title T\n  %% c\n",
    options: {},
  },
  {
    name: "pie/title/title-ignored-semicolon-ls-comment-then-percent-line-kept",
    input: 'pie\ntitle style:#x;\u2028%% c\n%%\n"A":1\n',
    output: 'pie\n  title style:#x;\u2028%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/title/title-two-ignored-semicolons-ls-comment-then-percent-line-kept",
    input: 'pie\ntitle style classDef:#x;;\u2028%% c\n%%\n"A":1\n',
    output: 'pie\n  title style classDef:#x;;\u2028%% c\n%%\n  "A": 1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/accdescr-ps-directive-comment-at-end-moved",
    input: "pie\naccDescr: D\u2029%%{x}%%%% c",
    output: "pie\n  accDescr: D\n  %%{x}%% %% c\n",
    options: {},
  },
  {
    name: "pie: a row after a nested directive whose remainder does not parse",
    input: 'pie\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\naccDescr:\n"a":1\n',
    output: 'pie\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\naccDescr:\n"a":1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-p5-kept",
    input:
      'pie\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n%%{%%{x}%%y}%% accDescr:\n%% \n"a":1\n',
    output:
      'pie\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n%%{%%{x}%%y}%% accDescr:\n%% \n"a":1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-p6-kept",
    input:
      'pie\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\naccDescr:\n"a%%{%%{x}%%y\n}%%":1\n',
    output:
      'pie\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\naccDescr:\n"a%%{%%{x}%%y\n}%%":1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-whitespace-kept",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n \t%% note  \n \t\n \t"a" :  1 \t\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n \t%% note  \n \t\n \t"a" :  1 \t\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-nonempty-spaced",
    input: 'pie\naccTitle: T\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\n',
    output: 'pie\n  accTitle: T\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-next-line-row-kept",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y: !\n"a":1 %% \u2028\n"b":2\n"c":3\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y: !\n"a":1 %% \u2028\n"b":2\n"c":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-partly-taken-row",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y: !\n"a\u2028b": 1\n"c":2\n"d":3\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y: !\n"a\u2028b": 1\n"c":2\n"d":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-removed-row-kept",
    input:
      'pie\naccTitle:\n%%{%%{x}%%y z %% c}%% "a":1\n"b":2\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n',
    output:
      'pie\n  accTitle:\n%%{%%{x}%%y z %% c}%% "a":1\n"b":2\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-consecutive-empty-kept",
    input:
      'pie\naccTitle:\n%%{%%{x}%%y z %% c}%% accDescr:\n"a":1\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n',
    output:
      'pie\n  accTitle:\n%%{%%{x}%%y z %% c}%% accDescr:\n"a":1\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-percent-lines-at-end-kept",
    input: 'pie\n"a":1\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n%%  \n',
    output: 'pie\n  "a": 1\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n%%  \n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-later-rows-kept",
    input: 'pie\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\n"b":2\n"c" :  3\n',
    output:
      'pie\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\n"b":2\n"c" :  3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-later-title-kept",
    input: 'pie\naccTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\ntitle   T\n',
    output: 'pie\n  accTitle:\n%%{%%{x}%%y: !\u2028Z}%%\n"a":1\ntitle   T\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-comment-line-takes-row",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y}%% %% c %%{%%{x}%%z w\n"a":1\n"b":2\n"c":3\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n%%{%%{x}%%y}%% %% c %%{%%{x}%%z w\n"a":1\n"b":2\n"c":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-range-from-mid-row",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n"a%%{%%{x}%%y: !":1 %% \u2028\n"b":2\n"c":3\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n"a%%{%%{x}%%y: !":1 %% \u2028\n"b":2\n"c":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/unparsed-removal-label-makes-empty-line",
    input:
      'pie\naccDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n"opening\naccTitle:\n%%{%%{x}%%y: !\n":1 %% \u2028\n"b":2\n"c":3\n',
    output:
      'pie\n  accDescr:\n%%{%%{x}%%y: !\u2028Z}%%\naccTitle:\n"opening\naccTitle:\n%%{%%{x}%%y: !\n":1 %% \u2028\n"b":2\n"c":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/left-directive-joins-a-label",
    input:
      'pie\n"first%%{%%{x}%%y: !":1 %% c\u2028\naccTitle    :\n" :2 %%":3\n',
    output:
      'pie\n"first%%{%%{x}%%y: !":1 %% c\u2028\naccTitle    :\n" :2 %%":3\n',
    options: {},
  },
  {
    name: "pie/accessibility-lines/left-directive-before-a-later-title",
    input:
      'pie\n"first%%{%%{x}%%y: !":1 %% c\u2028\naccTitle    :\n" :2 %%\nACCTITLE: x":3\n',
    output:
      'pie\n"first%%{%%{x}%%y: !":1 %% c\u2028\naccTitle    :\n" :2 %%\nACCTITLE: x":3\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-before-percents-and-nbsp",
    input: 'pie\n"a":1%%{!x}%% \n%%\u00a0\n"b":2',
    output: 'pie\n  "a": 1 %%{!x}%% \n  %%\u00a0\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-percents-and-nbsp",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%%\u00a0\n"b":2',
    output: 'pie\n  "a": 1%%{! style:#x}%%; \n  %%\u00a0\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-percents-nbsp-and-space",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%%\u00a0 \n"b":2',
    output: 'pie\n  "a": 1%%{! style:#x}%%; \n  %%\u00a0\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-final-nbsp-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%% c\n\u00a0%% c',
    output: 'pie\n  "a": 1%%{! style:#x}%%;\n  %% c\n  %% c\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-final-ideographic-space-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%% c\n\u3000%% c',
    output: 'pie\n  "a": 1%%{! style:#x}%%;\n  %% c\n  %% c\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-after-nbsp-comment",
    input: 'pie\n"a":1\n\u00a0%% c\n%%{! style:#x}%%; \n"b":2',
    output: 'pie\n  "a": 1\n  %% c\n  %%{! style:#x}%%;\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-final-line-separator-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%% c\n\u2028%% c',
    output: 'pie\n  "a": 1%%{! style:#x}%%;\n  %% c\n  %% c\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-before-final-paragraph-separator-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n%% c\n\u2029%% c',
    output: 'pie\n  "a": 1%%{! style:#x}%%;\n  %% c\n  %% c\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-after-line-separator-comment",
    input: 'pie\n"a":1\n\u2028%% c\n%%{! style:#x}%%; \n"b":2',
    output: 'pie\n  "a": 1\n  %% c\n  %%{! style:#x}%%;\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-and-space-before-nbsp-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n\u00a0%% c\n"b":2',
    output: 'pie\n  "a": 1%%{! style:#x}%%; \n  %% c\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-and-space-before-line-separator-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n\u2028%% c\n"b":2',
    output: 'pie\n  "a": 1%%{! style:#x}%%; \n  %% c\n  "b": 2\n',
    options: {},
  },
  {
    name: "pie/blank-lines/hidden-semicolon-and-space-before-paragraph-separator-comment",
    input: 'pie\n"a":1%%{! style:#x}%%; \n\u2029%% c\n"b":2',
    output: 'pie\n  "a": 1%%{! style:#x}%%; \n  %% c\n  "b": 2\n',
    options: {},
  },
]
