/** Fixed escaped cases distinguish host line endings from native value text. */
import type { Options } from "prettier"

interface RailroadCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly options: Options
}

export const railroadCases: readonly RailroadCase[] = [
  {
    name: "railroad/description-blocks/ir-separated-style-description-ps",
    input:
      'railroad-beta\naccDescr {style} accDescr {\u2029x:#y%%} r=terminal("a");\n',
    output:
      'railroad-beta\n  accDescr: style\n  accDescr { x:#y%% }\n  r = terminal("a");\n',
    options: {},
  },
  {
    name: "railroad/description-blocks/ir-separated-style-description",
    input:
      'railroad-beta\naccDescr {style} accDescr {\u2028x:#y%%} r=terminal("a");\n',
    output:
      'railroad-beta\n  accDescr: style\n  accDescr { x:#y%% }\n  r = terminal("a");\n',
    options: {},
  },
  {
    name: "railroad/description-blocks/abnf-opening-gap-ls",
    input: 'railroad-abnf-beta\n%%{!style}%% accDescr\u2028{x} b=":#" ;;\n;\n',
    output:
      'railroad-abnf-beta\n  %%{!style}%% accDescr\u2028{ x } b=":#" ;;\n  ;\n',
    options: {},
  },
  {
    name: "railroad/description-blocks/ebnf-opening-gap-ls",
    input:
      'railroad-ebnf-beta\n%%{!style}%% accDescr\u2028{x} a=":#"; b="x"? (*;?*)\n;\n',
    output:
      'railroad-ebnf-beta\n  %%{!style}%% accDescr\u2028{ x } a = ":#"; b="x"? (*;?*)\n  ;\n',
    options: {},
  },
  {
    name: "railroad/comments/ir-call-constructor-break-tabs",
    input:
      'railroad-beta\nr=sequence%% constructor  \n(terminal("a"),terminal("b"));\n',
    output:
      'railroad-beta\n\tr = sequence %% constructor\n\t\t(\n\t\t\tterminal("a"),\n\t\t\tterminal("b")\n\t\t);\n',
    options: { useTabs: true, tabWidth: 0, printWidth: 30 },
  },
  {
    name: "railroad/comments/ir-call-constructor-break-zero",
    input:
      'railroad-beta\nr=sequence%% constructor  \n(terminal("a"),terminal("b"));\n',
    output:
      'railroad-beta\nr = sequence %% constructor\n(\nterminal("a"),\nterminal("b")\n);\n',
    options: { tabWidth: 0, printWidth: 30 },
  },
  {
    name: "railroad/comments/ir-call-comment-tail-tabs",
    input:
      'railroad-beta\nr=sequence( %% opening  \nterminal("a"), %% next\t\nterminal("b") %% close  \n);\n',
    output:
      'railroad-beta\n\tr = sequence( %% opening\n\t\tterminal("a"), %% next\n\t\tterminal("b") %% close\n\t);\n',
    options: { useTabs: true, tabWidth: 0, printWidth: 30 },
  },
  {
    name: "railroad/comments/ir-call-comment-tail-zero",
    input:
      'railroad-beta\nr=sequence( %% opening  \nterminal("a"), %% next\t\nterminal("b") %% close  \n);\n',
    output:
      'railroad-beta\nr = sequence( %% opening\nterminal("a"), %% next\nterminal("b") %% close\n);\n',
    options: { tabWidth: 0, printWidth: 30 },
  },
  {
    name: "railroad/semicolons/ir-style-comment-before-ls",
    input: 'railroad-beta\n   r=terminal("left\u2028%% before\n     style" );',
    output:
      'railroad-beta\n  r = terminal("left\u2028%% before\n     style");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-style-comment-after-ls",
    input: 'railroad-beta\n   r=terminal("style\u2028%% after\n     right" );',
    output:
      'railroad-beta\n  r = terminal("style\u2028%% after\n     right");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-style-comment-both-ls",
    input:
      'railroad-beta\n   r=terminal("left\u2028%% before\n     style\u2028%% after\n       right" );',
    output:
      'railroad-beta\n  r = terminal("left\u2028%% before\n     style\u2028%% after\n       right");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-classdef-comment-before-ps",
    input:
      'railroad-beta\n   r=terminal("left\u2029%% before\n     classDef" );',
    output:
      'railroad-beta\n  r = terminal("left\u2029%% before\n     classDef");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-classdef-comment-after-ps",
    input:
      'railroad-beta\n   r=terminal("classDef\u2029%% after\n     right" );',
    output:
      'railroad-beta\n  r = terminal("classDef\u2029%% after\n     right");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-classdef-comment-both-ps",
    input:
      'railroad-beta\n   r=terminal("left\u2029%% before\n     classDef\u2029%% after\n       right" );',
    output:
      'railroad-beta\n  r = terminal("left\u2029%% before\n     classDef\u2029%% after\n       right");\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-style-comment-before-ls",
    input: 'railroad-ebnf-beta\n   r=("left\u2028%% before\n     style" );',
    output: 'railroad-ebnf-beta\n  r = "left\u2028%% before\n     style";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-style-comment-after-ls",
    input: 'railroad-ebnf-beta\n   r=("style\u2028%% after\n     right" );',
    output: 'railroad-ebnf-beta\n  r = "style\u2028%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-style-comment-both-ls",
    input:
      'railroad-ebnf-beta\n   r=("left\u2028%% before\n     style\u2028%% after\n       right" );',
    output:
      'railroad-ebnf-beta\n  r = "left\u2028%% before\n     style\u2028%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-classdef-comment-before-ps",
    input: 'railroad-ebnf-beta\n   r=("left\u2029%% before\n     classDef" );',
    output: 'railroad-ebnf-beta\n  r = "left\u2029%% before\n     classDef";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-classdef-comment-after-ps",
    input: 'railroad-ebnf-beta\n   r=("classDef\u2029%% after\n     right" );',
    output: 'railroad-ebnf-beta\n  r = "classDef\u2029%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ebnf-classdef-comment-both-ps",
    input:
      'railroad-ebnf-beta\n   r=("left\u2029%% before\n     classDef\u2029%% after\n       right" );',
    output:
      'railroad-ebnf-beta\n  r = "left\u2029%% before\n     classDef\u2029%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-style-comment-before-ls",
    input: 'railroad-abnf-beta\n   r=("left\u2028%% before\n     style" );',
    output: 'railroad-abnf-beta\n  r = "left\u2028%% before\n     style";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-style-comment-after-ls",
    input: 'railroad-abnf-beta\n   r=("style\u2028%% after\n     right" );',
    output: 'railroad-abnf-beta\n  r = "style\u2028%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-style-comment-both-ls",
    input:
      'railroad-abnf-beta\n   r=("left\u2028%% before\n     style\u2028%% after\n       right" );',
    output:
      'railroad-abnf-beta\n  r = "left\u2028%% before\n     style\u2028%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-classdef-comment-before-ps",
    input: 'railroad-abnf-beta\n   r=("left\u2029%% before\n     classDef" );',
    output: 'railroad-abnf-beta\n  r = "left\u2029%% before\n     classDef";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-classdef-comment-after-ps",
    input: 'railroad-abnf-beta\n   r=("classDef\u2029%% after\n     right" );',
    output: 'railroad-abnf-beta\n  r = "classDef\u2029%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/abnf-classdef-comment-both-ps",
    input:
      'railroad-abnf-beta\n   r=("left\u2029%% before\n     classDef\u2029%% after\n       right" );',
    output:
      'railroad-abnf-beta\n  r = "left\u2029%% before\n     classDef\u2029%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-style-comment-before-ls",
    input: 'railroad-peg-beta\n   r<-("left\u2028%% before\n     style" );',
    output: 'railroad-peg-beta\n  r <- "left\u2028%% before\n     style";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-style-comment-after-ls",
    input: 'railroad-peg-beta\n   r<-("style\u2028%% after\n     right" );',
    output: 'railroad-peg-beta\n  r <- "style\u2028%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-style-comment-both-ls",
    input:
      'railroad-peg-beta\n   r<-("left\u2028%% before\n     style\u2028%% after\n       right" );',
    output:
      'railroad-peg-beta\n  r <- "left\u2028%% before\n     style\u2028%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-classdef-comment-before-ps",
    input: 'railroad-peg-beta\n   r<-("left\u2029%% before\n     classDef" );',
    output: 'railroad-peg-beta\n  r <- "left\u2029%% before\n     classDef";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-classdef-comment-after-ps",
    input: 'railroad-peg-beta\n   r<-("classDef\u2029%% after\n     right" );',
    output: 'railroad-peg-beta\n  r <- "classDef\u2029%% after\n     right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/peg-classdef-comment-both-ps",
    input:
      'railroad-peg-beta\n   r<-("left\u2029%% before\n     classDef\u2029%% after\n       right" );',
    output:
      'railroad-peg-beta\n  r <- "left\u2029%% before\n     classDef\u2029%% after\n       right";\n',
    options: {},
  },
  {
    name: "railroad/semicolons/ir-style-tab",
    input: 'railroad-beta\nstyle=terminal(":"\t)/*#*/;',
    output: 'railroad-beta\n  style = terminal(":" )/*#*/;\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ir-cr",
    input: 'railroad-beta\rr=terminal("cr\r\n continuation");\r',
    output: 'railroad-beta\n  r = terminal("cr\n continuation");\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ebnf-crlf",
    input: "railroad-ebnf-beta\r\nr=? cr\r\n continuation ?;\r\n",
    output: "railroad-ebnf-beta\n  r = ? cr\n continuation ?;\n",
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/abnf-crlf",
    input: 'railroad-abnf-beta\r\nr="cr\r continuation";\r\n',
    output: 'railroad-abnf-beta\n  r = "cr\n continuation";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/peg-cr",
    input: 'railroad-peg-beta\rr<-"cr\r\n continuation";\r',
    output: 'railroad-peg-beta\n  r <- "cr\n continuation";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ir-content",
    input:
      'railroad-beta\nr=terminal("a\u2028b\u2029c\u00a0d\ufeff");%%tail\u2028owned',
    output:
      'railroad-beta\n  r = terminal("a\u2028b\u2029c\u00a0d\ufeff"); %%tail\u2028owned\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ebnf-content",
    input: "railroad-ebnf-beta\nr=?a\u2028b\u2029c\u00a0d\ufeff?;",
    output: "railroad-ebnf-beta\n  r = ?a\u2028b\u2029c\u00a0d\ufeff?;\n",
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/abnf-content",
    input: 'railroad-abnf-beta\nr="a\u2028b\u2029c";\n;tail\u2028owned',
    output:
      'railroad-abnf-beta\n  r = "a\u2028b\u2029c";\n  ;tail\u2028owned\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/peg-content",
    input: 'railroad-peg-beta\nr<-"a\u2028b\u2029c";#tail\u2029owned',
    output: 'railroad-peg-beta\n  r <- "a\u2028b\u2029c"; #tail\u2029owned\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ir-output-crlf",
    input: 'railroad-beta\nr=terminal("output CRLF");',
    output: 'railroad-beta\r\n  r = terminal("output CRLF");\r\n',
    options: { endOfLine: "crlf" },
  },
  {
    name: "railroad/line-terminators-and-unicode/ebnf-output-cr",
    input: 'railroad-ebnf-beta\nr="output CR";',
    output: 'railroad-ebnf-beta\r  r = "output CR";\r',
    options: { endOfLine: "cr" },
  },
  {
    name: "railroad/line-terminators-and-unicode/abnf-output-crlf",
    input: 'railroad-abnf-beta\nr="output CRLF";',
    output: 'railroad-abnf-beta\r\n  r = "output CRLF";\r\n',
    options: { endOfLine: "crlf" },
  },
  {
    name: "railroad/line-terminators-and-unicode/peg-output-cr",
    input: 'railroad-peg-beta\nr<-"output CR";',
    output: 'railroad-peg-beta\r  r <- "output CR";\r',
    options: { endOfLine: "cr" },
  },
  {
    name: "railroad/line-terminators-and-unicode/ir-leading-bom",
    input: '\ufeffrailroad-beta\nr=terminal("bom");',
    output: '\ufeffrailroad-beta\n  r = terminal("bom");\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ebnf-leading-bom",
    input: '\ufeffrailroad-ebnf-beta\nr="bom";',
    output: '\ufeffrailroad-ebnf-beta\n  r = "bom";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/abnf-leading-bom",
    input: '\ufeffrailroad-abnf-beta\nr="bom";',
    output: '\ufeffrailroad-abnf-beta\n  r = "bom";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/peg-leading-bom",
    input: '\ufeffrailroad-peg-beta\nr<-"bom";',
    output: '\ufeffrailroad-peg-beta\n  r <- "bom";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ir-common-edges",
    input:
      'railroad-beta\ntitle \u00a0Topic\u3000\naccTitle: \u2028Access\u2029\naccDescr\u2028{ \u00a0}\nr=terminal("unicode edges");',
    output:
      'railroad-beta\n  title Topic\n  accTitle: Access\n  accDescr {}\n  r = terminal("unicode edges");\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/ebnf-common-edges",
    input:
      'railroad-ebnf-beta\ntitle \u00a0Topic\u3000\naccTitle: \u2028Access\u2029\naccDescr\u2028{ \u00a0}\nr="unicode edges";',
    output:
      'railroad-ebnf-beta\n  title Topic\n  accTitle: Access\n  accDescr {}\n  r = "unicode edges";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/abnf-common-edges",
    input:
      'railroad-abnf-beta\ntitle \u00a0Topic\u3000\naccTitle: \u2028Access\u2029\naccDescr\u2028{ \u00a0}\nr="unicode edges";',
    output:
      'railroad-abnf-beta\n  title Topic\n  accTitle: Access\n  accDescr {}\n  r = "unicode edges";\n',
    options: {},
  },
  {
    name: "railroad/line-terminators-and-unicode/peg-common-edges",
    input:
      'railroad-peg-beta\ntitle \u00a0Topic\u3000\naccTitle: \u2028Access\u2029\naccDescr\u2028{ \u00a0}\nr<-"unicode edges";',
    output:
      'railroad-peg-beta\n  title Topic\n  accTitle: Access\n  accDescr {}\n  r <- "unicode edges";\n',
    options: {},
  },
  {
    name: "railroad/specified-readings/ir-bare-trivia",
    input: '%%\n\u2028railroad-beta\nr=terminal("passed trivia");',
    output: '%%\nrailroad-beta\n  r = terminal("passed trivia");\n',
    options: {},
  },
  {
    name: "railroad/specified-readings/ebnf-bare-trivia",
    input: '%%\n\u2028railroad-ebnf-beta\nr="passed trivia";',
    output: '%%\nrailroad-ebnf-beta\n  r = "passed trivia";\n',
    options: {},
  },
  {
    name: "railroad/specified-readings/abnf-bare-trivia",
    input: '%%\n\u2028railroad-abnf-beta\nr="passed trivia";',
    output: '%%\nrailroad-abnf-beta\n  r = "passed trivia";\n',
    options: {},
  },
  {
    name: "railroad/specified-readings/peg-bare-trivia",
    input: '%%\n\u2028railroad-peg-beta\nr<-"passed trivia";',
    output: '%%\nrailroad-peg-beta\n  r <- "passed trivia";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-comment-bl-ls",
    input: 'railroad-abnf-beta\n;\u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dircomment-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%%{x}%%  %% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %%{x}%% %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp2-comment-bl-ls",
    input: 'railroad-abnf-beta\n;  \u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;  \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tab-comment-bl-ls",
    input: 'railroad-abnf-beta\n;\t\u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;\t\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-eot-ls",
    input: "railroad-abnf-beta\n; \u2028%% c",
    output: "railroad-abnf-beta\n  ; \n  %% c\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-comment-eot-ls",
    input: "railroad-abnf-beta\n;\u2028%% c",
    output: "railroad-abnf-beta\n  ; \n  %% c\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-rule-dircomment-bl-ls",
    input: 'railroad-abnf-beta\nr=("x");\n; \u2028%%{x}%%  %% c\n\nq=("y");',
    output:
      'railroad-abnf-beta\n  r = "x";\n  ; \n  %%{x}%% %% c\n\n  q = "y";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-nobl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2028%% c\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dir-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%%{x}%%\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2028%%{x}%%\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-text-comment-bl-ls",
    input: 'railroad-abnf-beta\n; t\u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; t\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-comment-bl-ps",
    input: 'railroad-abnf-beta\n;\u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dircomment-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%%{x}%%  %% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %%{x}%% %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp2-comment-bl-ps",
    input: 'railroad-abnf-beta\n;  \u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;  \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tab-comment-bl-ps",
    input: 'railroad-abnf-beta\n;\t\u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;\t\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-eot-ps",
    input: "railroad-abnf-beta\n; \u2029%% c",
    output: "railroad-abnf-beta\n  ; \n  %% c\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-comment-eot-ps",
    input: "railroad-abnf-beta\n;\u2029%% c",
    output: "railroad-abnf-beta\n  ; \n  %% c\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-rule-dircomment-bl-ps",
    input: 'railroad-abnf-beta\nr=("x");\n; \u2029%%{x}%%  %% c\n\nq=("y");',
    output:
      'railroad-abnf-beta\n  r = "x";\n  ; \n  %%{x}%% %% c\n\n  q = "y";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-nobl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2029%% c\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dir-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%%{x}%%\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2029%%{x}%%\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-text-comment-bl-ps",
    input: 'railroad-abnf-beta\n; t\u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; t\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-style-bl-ls",
    input: 'railroad-abnf-beta\n;\u2028%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tight-style-bl-ps",
    input: 'railroad-abnf-beta\n;\u2029%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tab-style-bl-ls",
    input: 'railroad-abnf-beta\n;\t\u2028%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;\t\n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-tab-style-bl-ps",
    input: 'railroad-abnf-beta\n;\t\u2029%% style:#x;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ;\t\n  %% style:#x;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-eot-ls",
    input: "railroad-abnf-beta\n; \u2028%% style:#x;",
    output: "railroad-abnf-beta\n  ; \n  %% style:#x;\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-eot-ps",
    input: "railroad-abnf-beta\n; \u2029%% style:#x;",
    output: "railroad-abnf-beta\n  ; \n  %% style:#x;\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-rule-style-bl-ls",
    input: 'railroad-abnf-beta\nr=("x");\n; \u2028%% style:#x;\n\nq=("y");',
    output:
      'railroad-abnf-beta\n  r = "x";\n  ; \n  %% style:#x;\n\n  q = "y";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-rule-style-bl-ps",
    input: 'railroad-abnf-beta\nr=("x");\n; \u2029%% style:#x;\n\nq=("y");',
    output:
      'railroad-abnf-beta\n  r = "x";\n  ; \n  %% style:#x;\n\n  q = "y";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-two-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% style:#x;;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-two-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% style:#x;;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x;;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-spaced-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% style:#x; ;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x; ;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-style-spaced-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% style:#x; ;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% style:#x; ;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-classdef-in-rule-bl",
    input: 'railroad-abnf-beta\nr=("x" ;  %% classDef\n\n "y");',
    output: 'railroad-abnf-beta\n  r = ("x" ;  %% classDef\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-classdef-in-rule-bl-ls",
    input: 'railroad-abnf-beta\nr=("x" ; \u2028%% classDef\n\n"y");',
    output: 'railroad-abnf-beta\n  r = ("x" ; \n    %% classDef\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-endsemi-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-endsemi-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dir-endsemi-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%%{x}%%  %% c;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %%{x}%% %% c;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-dir-endsemi-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%%{x}%%  %% c;\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %%{x}%% %% c;\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-unclosed-dir-ls",
    input: 'railroad-abnf-beta\n; \u2028%%{x\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2028%%{x\n\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-unclosed-dir-ps",
    input: 'railroad-abnf-beta\n; \u2029%%{x\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2029%%{x\n\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-comment-bl-ls",
    input: 'railroad-abnf-beta\nr=("x" ; \u2028%% c\n\n "y");',
    output: 'railroad-abnf-beta\n  r = ("x" ; \n    %% c\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-comment-bl-ps",
    input: 'railroad-abnf-beta\nr=("x" ; \u2029%% c\n\n "y");',
    output: 'railroad-abnf-beta\n  r = ("x" ; \n    %% c\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-line-comment-bl-ls",
    input: 'railroad-abnf-beta\nr=("x"\n; \u2028%% c\n\n "y");',
    output: 'railroad-abnf-beta\n  r = ("x"\n    ; \n    %% c\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-line-comment-bl-ps",
    input: 'railroad-abnf-beta\nr=("x"\n; \u2029%% c\n\n "y");',
    output: 'railroad-abnf-beta\n  r = ("x"\n    ; \n    %% c\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-two-comments-bl-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n%% d\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n  %% d\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-two-comments-bl-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n%% d\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n  %% d\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-two-comments-rule-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n%% d\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2028%% c\n%% d\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-two-comments-rule-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n%% d\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2029%% c\n%% d\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-directive-line-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n%%{y}%%\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n  %%{y}%%\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-directive-line-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n%%{y}%%\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n  %%{y}%%\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-semicolon-line-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n;\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2028%% c\n;\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-semicolon-line-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n;\nr=("x");',
    output: 'railroad-abnf-beta\n  ; \u2029%% c\n;\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-whitespace-line-ls",
    input: 'railroad-abnf-beta\n; \u2028%% c\n   \nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-sp-comment-whitespace-line-ps",
    input: 'railroad-abnf-beta\n; \u2029%% c\n   \nr=("x");',
    output: 'railroad-abnf-beta\n  ; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-style-line-ls",
    input: 'railroad-abnf-beta\nr=("x" ; \u2028%% style:#x;\n\n "y");',
    output: 'railroad-abnf-beta\n  r=("x" ; \n    %% style:#x;\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-style-line-ps",
    input: 'railroad-abnf-beta\nr=("x" ; \u2029%% style:#x;\n\n "y");',
    output: 'railroad-abnf-beta\n  r=("x" ; \n    %% style:#x;\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-semicolon-line-ls",
    input: 'railroad-abnf-beta\nr=("x" ; \u2028%% c;\n\n "y");',
    output: 'railroad-abnf-beta\n  r=("x" ; \n    %% c;\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-in-rule-semicolon-line-ps",
    input: 'railroad-abnf-beta\nr=("x" ; \u2029%% c;\n\n "y");',
    output: 'railroad-abnf-beta\n  r=("x" ; \n    %% c;\n\n    "y");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-marker-eot-ls",
    input: "railroad-abnf-beta\n;\u2028",
    output: "railroad-abnf-beta\n  ;\u2028\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-marker-eot-ps",
    input: "railroad-abnf-beta\n;\u2029",
    output: "railroad-abnf-beta\n  ;\u2029\n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-closed-directive-before-separator-ls",
    input: 'railroad-abnf-beta\n; %%{x}%%\u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; %%{x}%%\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-closed-directive-before-separator-ps",
    input: 'railroad-abnf-beta\n; %%{x}%%\u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; %%{x}%%\n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-unclosed-directive-before-separator-ls",
    input: 'railroad-abnf-beta\n; %%{x\u2028%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; %%{x\u2028%% c\n\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-unclosed-directive-before-separator-ps",
    input: 'railroad-abnf-beta\n; %%{x\u2029%% c\n\nr=("x");',
    output: 'railroad-abnf-beta\n  ; %%{x\u2029%% c\n\nr=("x");\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-ignored-semicolon-ls",
    input: 'railroad-abnf-beta\naccDescr{style:#x};; \u2028%% c\n\nr=("x");',
    output:
      'railroad-abnf-beta\n  accDescr {style:#x} ;; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-after-ignored-semicolon-ps",
    input: 'railroad-abnf-beta\naccDescr{style:#x};; \u2029%% c\n\nr=("x");',
    output:
      'railroad-abnf-beta\n  accDescr {style:#x} ;; \n  %% c\n\n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-pair-on-a-style-line",
    input: 'railroad-abnf-beta\naccDescr{style:#x};; \nr=("x");\n',
    output: 'railroad-abnf-beta\n  accDescr {style:#x} ;; \n  r = "x";\n',
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-pair-on-a-style-line-eot",
    input: "railroad-abnf-beta\naccDescr{style:#x};; ",
    output: "railroad-abnf-beta\n  accDescr {style:#x} ;; \n",
    options: {},
  },
  {
    name: "railroad/comments/abnf-semicolon-pair-and-a-tab-on-a-style-line",
    input: "railroad-abnf-beta\naccDescr{style:#x};;\t\n",
    output: "railroad-abnf-beta\n  accDescr {style:#x} ;;\t\n",
    options: {},
  },
]
