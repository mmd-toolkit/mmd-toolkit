/** Escaped cases retain authored Unicode, control characters and endings. */
import type { Options } from "prettier"

interface TreeviewCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly options: Options
}

export const treeviewCases: readonly TreeviewCase[] = [
  {
    name: "treeview/semicolons/rows-kept-with-a-separator-after-an-ignored-semicolon",
    input: 'treeView-beta\n"style:#x;\u2028a" "b"\n',
    output: 'treeView-beta\n"style:#x;\u2028a" "b"\n',
    options: {},
  },
  {
    name: "treeview/title/directive-end-two-spaces",
    input: "treeView-beta\ntitle T  %%{x}%%  \nR\n",
    output: "treeView-beta\n  title T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-tab",
    input: "treeView-beta\ntitle T  %%{x}%%\u0009\nR\n",
    output: "treeView-beta\n  title T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-comment",
    input: "treeView-beta\ntitle T  %%{x}%%  %% c\nR\n",
    output: "treeView-beta\n  title T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-two-directives",
    input: "treeView-beta\ntitle T  %%{x}%%  %%{y}%%  \nR\n",
    output: "treeView-beta\n  title T %%{x}%% %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u00a0",
    input: "treeView-beta\ntitle T  %%{x}%%\u00a0\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u00a0\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u3000",
    input: "treeView-beta\ntitle T  %%{x}%%\u3000\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u3000\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u2003",
    input: "treeView-beta\ntitle T  %%{x}%%\u2003\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u2003\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u2028",
    input: "treeView-beta\ntitle T  %%{x}%%\u2028\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u2028\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u2029",
    input: "treeView-beta\ntitle T  %%{x}%%\u2029\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u2029\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-u0085",
    input: "treeView-beta\ntitle T  %%{x}%%\u0085\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%\u0085\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-semicolon",
    input: "treeView-beta\ntitle T  %%{x}%%;\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%;\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-text-touching",
    input: "treeView-beta\ntitle T  %%{x}%%B\nR\n",
    output: "treeView-beta\n  title T  %%{x}%%B\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-text-after-space",
    input: "treeView-beta\ntitle T  %%{x}%% B\nR\n",
    output: "treeView-beta\n  title T  %%{x}%% B\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-only-two-spaces-kept",
    input: "treeView-beta\ntitle %%{x}%%  \nR\n",
    output: "treeView-beta\n  title %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-only-tab-kept",
    input: "treeView-beta\ntitle %%{x}%%\u0009\nR\n",
    output: "treeView-beta\n  title %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-two-spaces",
    input: "treeView-beta\naccTitle: T  %%{x}%%  \nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-comment",
    input: "treeView-beta\naccTitle: T  %%{x}%%  %% c\nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u00a0",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u00a0\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u00a0\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-text-after-space",
    input: "treeView-beta\naccTitle: T  %%{x}%% B\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%% B\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-only-two-spaces-kept",
    input: "treeView-beta\naccTitle: %%{x}%%  \nR\n",
    output: "treeView-beta\n  accTitle: %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-two-spaces",
    input: "treeView-beta\naccDescr: T  %%{x}%%  \nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-comment",
    input: "treeView-beta\naccDescr: T  %%{x}%%  %% c\nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u00a0",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u00a0\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u00a0\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-text-after-space",
    input: "treeView-beta\naccDescr: T  %%{x}%% B\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%% B\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-only-two-spaces-kept",
    input: "treeView-beta\naccDescr: %%{x}%%  \nR\n",
    output: "treeView-beta\n  accDescr: %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-no-break-space",
    input: 'treeView-beta\n"R"%%{unfinished\u00a0',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u3000",
    input: 'treeView-beta\n"R"%%{unfinished\u3000',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-bom",
    input: 'treeView-beta\n"R"%%{unfinished\ufeff',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-vertical-tab",
    input: 'treeView-beta\n"R"%%{unfinished\u000b',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-form-feed",
    input: 'treeView-beta\n"R"%%{unfinished\u000c',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u1680",
    input: 'treeView-beta\n"R"%%{unfinished\u1680',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u2000",
    input: 'treeView-beta\n"R"%%{unfinished\u2000',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u200a",
    input: 'treeView-beta\n"R"%%{unfinished\u200a',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u202f",
    input: 'treeView-beta\n"R"%%{unfinished\u202f',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u205f",
    input: 'treeView-beta\n"R"%%{unfinished\u205f',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-bare-node-two-spaces",
    input: "treeView-beta\nR%%{unfinished  ",
    output: "treeView-beta\n  R %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/title/directives-u3000-between-kept",
    input: "treeView-beta\ntitle t %%{x}%%\u3000%%{y}%%  \nR\n",
    output: "treeView-beta\n  title t %%{x}%%\u3000%%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-u3000-trailing-spaces-kept",
    input: "treeView-beta\ntitle t %%{x}%%\u3000  \nR\n",
    output: "treeView-beta\n  title t %%{x}%%\u3000\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-then-text-gap-kept",
    input: "treeView-beta\ntitle   t  %%{x}%% u  v %%{y}%%  \nR\n",
    output: "treeView-beta\n  title   t  %%{x}%% u  v %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-u3000-kept",
    input: "treeView-beta\naccTitle:   t  v  %%{x}%%\u3000  \nR\n",
    output: "treeView-beta\n  accTitle:   t  v  %%{x}%%\u3000\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-then-text-kept",
    input: "treeView-beta\naccDescr:   t  v  %%{x}%% u  \nR\n",
    output: "treeView-beta\n  accDescr:   t  v  %%{x}%% u\n  R\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u1680",
    input: 'treeView-beta\n"R"\n%%{unfinished\u1680',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u2000",
    input: 'treeView-beta\n"R"\n%%{unfinished\u2000',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u200a",
    input: 'treeView-beta\n"R"\n%%{unfinished\u200a',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u202f",
    input: 'treeView-beta\n"R"\n%%{unfinished\u202f',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u205f",
    input: 'treeView-beta\n"R"\n%%{unfinished\u205f',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u2029",
    input: 'treeView-beta\n"R"%%{unfinished\u2029',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u0085",
    input: 'treeView-beta\n"R"%%{unfinished\u0085',
    output: 'treeView-beta\n  "R"%%{unfinished\u0085\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u180e",
    input: 'treeView-beta\n"R"%%{unfinished\u180e',
    output: 'treeView-beta\n  "R"%%{unfinished\u180e\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u2003",
    input: 'treeView-beta\n"R"%%{unfinished\u2003',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-title-two-spaces",
    input: "treeView-beta\ntitle T%%{unfinished  ",
    output: "treeView-beta\n  title T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-title-u2029",
    input: "treeView-beta\ntitle T%%{unfinished\u2029",
    output: "treeView-beta\n  title T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-acctitle-two-spaces",
    input: "treeView-beta\naccTitle: T%%{unfinished  ",
    output: "treeView-beta\n  accTitle: T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-acctitle-u2029",
    input: "treeView-beta\naccTitle: T%%{unfinished\u2029",
    output: "treeView-beta\n  accTitle: T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-accdescr-two-spaces",
    input: "treeView-beta\naccDescr: T%%{unfinished  ",
    output: "treeView-beta\n  accDescr: T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-accdescr-u2029",
    input: "treeView-beta\naccDescr: T%%{unfinished\u2029",
    output: "treeView-beta\n  accDescr: T %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-class-two-spaces",
    input: "treeView-beta\nR :::x%%{unfinished  ",
    output: "treeView-beta\n  R :::x%%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-class-u2029",
    input: "treeView-beta\nR :::x%%{unfinished\u2029",
    output: "treeView-beta\n  R :::x%%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u180e",
    input: 'treeView-beta\n"R"\n%%{unfinished\u180e',
    output: 'treeView-beta\n  "R"\n%%{unfinished\u180e\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u2003",
    input: 'treeView-beta\n"R"\n%%{unfinished\u2003',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-nothing-after",
    input: 'treeView-beta\n"R"%%{unfinished',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-two-spaces",
    input: 'treeView-beta\n"R"%%{unfinished  ',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-tab",
    input: 'treeView-beta\n"R"%%{unfinished\u0009',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-u2028",
    input: 'treeView-beta\n"R"%%{unfinished\u2028',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-node-line-break-spaces",
    input: 'treeView-beta\n"R"%%{unfinished\n  ',
    output: 'treeView-beta\n  "R"%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-nothing-after",
    input: 'treeView-beta\n"R"\n%%{unfinished',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-two-spaces",
    input: 'treeView-beta\n"R"\n%%{unfinished  ',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-tab",
    input: 'treeView-beta\n"R"\n%%{unfinished\u0009',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-no-break-space",
    input: 'treeView-beta\n"R"\n%%{unfinished\u00a0',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u3000",
    input: 'treeView-beta\n"R"\n%%{unfinished\u3000',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-bom",
    input: 'treeView-beta\n"R"\n%%{unfinished\ufeff',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-vertical-tab",
    input: 'treeView-beta\n"R"\n%%{unfinished\u000b',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-form-feed",
    input: 'treeView-beta\n"R"\n%%{unfinished\u000c',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-line-break",
    input: 'treeView-beta\n"R"\n%%{unfinished\n',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-crlf",
    input: 'treeView-beta\n"R"\n%%{unfinished\u000d\n',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-spaces-line-break",
    input: 'treeView-beta\n"R"\n%%{unfinished  \n',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-empty-lines",
    input: 'treeView-beta\n"R"\n%%{unfinished\n\n',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-line-break-spaces",
    input: 'treeView-beta\n"R"\n%%{unfinished\n  ',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u2028",
    input: 'treeView-beta\n"R"\n%%{unfinished\u2028',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u2029",
    input: 'treeView-beta\n"R"\n%%{unfinished\u2029',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-space-u2028",
    input: 'treeView-beta\n"R"\n%%{unfinished \u2028',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-u2028-space",
    input: 'treeView-beta\n"R"\n%%{unfinished\u2028 ',
    output: 'treeView-beta\n  "R"\n%%{unfinished\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-nel",
    input: 'treeView-beta\n"R"\n%%{unfinished\u0085',
    output: 'treeView-beta\n  "R"\n%%{unfinished\u0085\n',
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-zero-width-space",
    input: 'treeView-beta\n"R"\n%%{unfinished\u200b',
    output: 'treeView-beta\n  "R"\n%%{unfinished\u200b\n',
    options: {},
  },
  {
    name: "treeview/comments/standalone-ls",
    input:
      "treeView-beta\nSeparatorRoot\n%% note\u2028still comment\n SeparatorChild\n",
    output:
      "treeView-beta\n  SeparatorRoot\n    %% note\u2028still comment\n    SeparatorChild\n",
    options: {},
  },
  {
    name: "treeview/comments/standalone-ps",
    input:
      "treeView-beta\nParagraphRoot\n%% note\u2029still comment\n ParagraphChild\n",
    output:
      "treeView-beta\n  ParagraphRoot\n    %% note\u2029still comment\n    ParagraphChild\n",
    options: {},
  },
  {
    name: "treeview/directives/unclosed-final-whitespace-ls",
    input: "treeView-beta\nroot\n├── child\n%%{wrap\u2028\n",
    output: "treeView-beta\nroot\n\u2514\u2500\u2500 child\n%%{wrap\n",
    options: {},
  },
  {
    name: "treeview/directives/unclosed-final-whitespace-ps",
    input: "treeView-beta\nroot\n├── child\n%%{wrap\u2029\n",
    output: "treeView-beta\nroot\n\u2514\u2500\u2500 child\n%%{wrap\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/uppercase-entity-and-tab-column",
    input: "treeView-beta\nroot\n│ #AMP;\t├── child\n",
    output: "treeView-beta\nroot\n│ #AMP;\t├── child\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/empty-description-after-unrelated-region-ls",
    input: "treeView-beta\nroot\u2028%% join\npart\n├── ##\n└── child\n",
    output: "treeView-beta\nroot\u2028%% join\npart ##\n└── child\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/empty-description-after-unrelated-region-ps",
    input: "treeView-beta\nroot\u2029%% join\npart\n├── ##\n└── child\n",
    output: "treeView-beta\nroot\u2029%% join\npart ##\n└── child\n",
    options: {},
  },
  {
    name: "treeview/multiline-values/ls-value",
    input: 'treeView-beta\n"first\u2028last"\n',
    output: 'treeView-beta\n  "first\u2028last"\n',
    options: {},
  },
  {
    name: "treeview/multiline-values/ps-value",
    input: "treeView-beta\n'first\u2029last'\n",
    output: "treeView-beta\n  'first\u2029last'\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acc-unicode-edge",
    input:
      "treeView-beta\naccTitle:\u00a0Access\u3000\naccDescr:\u2028Detail\u2029\nR\n",
    output: "treeView-beta\n  accTitle: Access\n  accDescr: Detail\n  R\n",
    options: {},
  },
  {
    name: "treeview/description-blocks/block-unicode-empty",
    input: "treeView-beta\naccDescr{\u00a0\u2028\u2029}\nR\n",
    output: "treeView-beta\n  accDescr {}\n  R\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/eol-cr-structure",
    input: "treeView-beta\rR\r C\r",
    output: "treeView-beta\n  R\n    C\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/eol-crlf-quote",
    input: 'treeView-beta\r\n"A\r\n B"\r\n',
    output: 'treeView-beta\n  "A\n B"\n',
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/eol-output-crlf",
    input: "treeView-beta\nR\n C\n",
    output: "treeView-beta\r\n  R\r\n    C\r\n",
    options: { endOfLine: "crlf" },
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-not-indent",
    input: "treeView-beta\nR\n\u00a0C\n",
    output: "treeView-beta\n  R\n  \u00a0C\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-space-start-u3000",
    input: "treeView-beta\nR\n\u3000C\n",
    output: "treeView-beta\n  R\n  \u3000C\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-space-inside-nbsp",
    input: "treeView-beta\nR\n  a\u00a0b\n",
    output: "treeView-beta\n  R\n    a\u00a0b\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-space-inside-u3000",
    input: "treeView-beta\nR\n  a\u3000b\n",
    output: "treeView-beta\n  R\n    a\u3000b\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-space-end-nbsp",
    input: "treeView-beta\nR\n  a\u00a0\n",
    output: "treeView-beta\n  R\n    a\u00a0\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/unicode-space-end-u3000",
    input: "treeView-beta\nR\n  a\u3000\n",
    output: "treeView-beta\n  R\n    a\u3000\n",
    options: {},
  },
  {
    name: "treeview/trailing-whitespace/box-unprefixed-name-no-break-space-kept",
    input: "treeView-beta\n├── a\nb\u00a0\n",
    output: "treeView-beta\n├── a\nb\u00a0\n",
    options: {},
  },
  {
    name: "treeview/trailing-whitespace/box-unprefixed-name-ideographic-space-kept",
    input: "treeView-beta\n├── a\nb\u3000\n",
    output: "treeView-beta\n├── a\nb\u3000\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/eol-block-and-directive",
    input: "treeView-beta\r\naccDescr{A\r\n B}\r\nR%%{init: {\r\n}}%%\r\n",
    output:
      "treeView-beta\n  accDescr {\n    A\n    B\n  }\n  R %%{init: {\n}}%%\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/eol-output-cr",
    input: "treeView-beta\nR\n C\n",
    output: "treeView-beta\r  R\r    C\r",
    options: { endOfLine: "cr" },
  },
  {
    name: "treeview/branch-prefixes/box-redraw-comment-region-in-prefix",
    input: "treeView-beta\nroot\n│\u2028%% note\n   └── a\n",
    output: "treeView-beta\nroot\n│\u2028%% note\n   └── a\n",
    options: {},
  },
  {
    name: "treeview/multiline-values/box-redraw-quote-value-ls-keep",
    input: 'treeView-beta\n"a\n│\u2028b"\n├── x\n',
    output: 'treeView-beta\n"a\n│\u2028b"\n└── x\n',
    options: {},
  },
  {
    name: "treeview/multiline-values/box-redraw-quote-value-ps-keep",
    input: 'treeView-beta\n"a\n│\u2029b"\n├── x\n',
    output: 'treeView-beta\n"a\n│\u2029b"\n└── x\n',
    options: {},
  },
  {
    name: "treeview/tabs/box-redraw-use-tabs-fixed4",
    input: "treeView-beta\nroot\n├── a\n│   ├── b\n",
    output: "treeView-beta\nroot\n└── a\n    └── b\n",
    options: { useTabs: true, tabWidth: 8 },
  },
  {
    name: "treeview/tabs/box-redraw-tabwidth-zero-fixed4",
    input: "treeView-beta\nroot\n├── a\n│   ├── b\n",
    output: "treeView-beta\nroot\n└── a\n    └── b\n",
    options: { tabWidth: 0 },
  },
  {
    name: "treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4",
    input: "treeView-beta\nroot\n├── a\n│   ├── b\n",
    output: "treeView-beta\nroot\n└── a\n    └── b\n",
    options: { useTabs: true, tabWidth: 0 },
  },
  {
    name: "treeview/decorations/box-redraw-decoration-comment-region",
    input: "treeView-beta\nr\n├─ a\n│\u2028%% note\n┃\n└─ b\n",
    output: "treeView-beta\nr\n├─ a\n│\u2028%% note\n┃\n└─ b\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/box-redraw-join-description-ls",
    input: "treeView-beta\n├─ node\n└─ ## left\u2028right\n",
    output: "treeView-beta\n└── node ## left\u2028right\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/box-redraw-join-description-ps",
    input: "treeView-beta\n├─ node\n└─ ## left\u2029right\n",
    output: "treeView-beta\n└── node ## left\u2029right\n",
    options: {},
  },
  {
    name: "treeview/tabs/box-redraw-combined-zero-tabs",
    input: "treeView-beta\nzero\n├─ child\n│   ├─ grandchild\n",
    output: "treeView-beta\nzero\n└── child\n    └── grandchild\n",
    options: { useTabs: true, tabWidth: 0 },
  },
  {
    name: "treeview/decorations/box-redraw-annotation-blank-ls",
    input: 'treeView-beta\n"r─"\n│\n└─ ## a\u2028b\n"next"\n',
    output: 'treeView-beta\n"r─" ## a\u2028b\n\n"next"\n',
    options: {},
  },
  {
    name: "treeview/decorations/box-redraw-annotation-blank-ps",
    input: 'treeView-beta\n"r─"\n│\n└─ ## a\u2029b\n"next"\n',
    output: 'treeView-beta\n"r─" ## a\u2029b\n\n"next"\n',
    options: {},
  },
  {
    name: "treeview/annotation-lines/box-redraw-comment-region-prefix-ls",
    input: "treeView-beta\n├─ alpha\n│\u2028%% between\n└─ :::later\n",
    output: "treeView-beta\n├─ alpha\n│\u2028%% between\n└─ :::later\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/box-redraw-comment-region-prefix-ps",
    input: "treeView-beta\n├─ alpha\n│\u2029%% between\n└─ :::later\n",
    output: "treeView-beta\n├─ alpha\n│\u2029%% between\n└─ :::later\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/box-redraw-comment-region-in-prefix-ps",
    input: "treeView-beta\nroot\n│\u2029%% note\n   └── a\n",
    output: "treeView-beta\nroot\n│\u2029%% note\n   └── a\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n└── z\n",
    output: "treeView-beta\nroot\n└── a\u2028%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-paragraph-separator-comment",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n└── z\n",
    output: "treeView-beta\nroot\n└── a\u2029%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-semicolon-line-separator-comment",
    input: "treeView-beta\nroot\n├── a;\u2028%% c\n└── z\n",
    output: "treeView-beta\nroot\n└── a;\u2028%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-nested-line-separator-comment",
    input:
      "treeView-beta\nroot\n├── a\n│   ├── b\u2028%% c\n│   └── y\n└── z\n",
    output:
      "treeView-beta\nroot\n├── a\n│   └── b\u2028%% c\n│   └── y\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-middle-line-separator-comment",
    input: "treeView-beta\nroot\n├── a\n├── b\u2028%% c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\n└── b\u2028%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment-sibling-follows",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n├── b\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n├── b\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-directive-without-comment",
    input: "treeView-beta\nroot\n├── a\u2028%%{x}%%\n└── z\n",
    output: "treeView-beta\nroot\n├── a %%{x}%%\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment-blank-row",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n\n└── z\n",
    output: "treeView-beta\nroot\n├── a\n%% c\n\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment-at-end",
    input: "treeView-beta\nroot\n├── a\n└── z\u2028%% c\n",
    output: "treeView-beta\nroot\n├── a\n└── z\n%% c\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-directive-comment",
    input: "treeView-beta\nroot\n├── a\u2028%%{x}%%%% c\n└── z\n",
    output: "treeView-beta\nroot\n└── a\u2028%%{x}%%%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment-crlf",
    input: "treeView-beta\r\nroot\r\n├── a\u2028%% c\r\n└── z\r\n",
    output: "treeView-beta\nroot\n└── a\u2028%% c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-crlf",
    input:
      'treeView-beta\r\nroot\r\n├── "one\r\n│\r\ntwo" %%{wrap}%%\r\nZ\r\n│\r\n└── tail\r\n',
    output:
      'treeView-beta\nroot\n├── "one\n│\ntwo"%%{wrap}%%\n└── Z\n    │\n    └── tail\n',
    options: {},
  },
  {
    name: "treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-free-text-line-separator",
    input:
      'treeView-beta\nroot\n├── "one\n│\ntwo" %%{init: {\u2028\nZ\n│\n└── tail\n',
    output:
      'treeView-beta\nroot\n├── "one\n│\ntwo" %%{init: {\u2028\nZ\n│\n└── tail\n',
    options: {},
  },
  {
    name: "treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-line-separator",
    input:
      'treeView-beta\nroot\n├── "one\n│\ntwo" %%{wrap\u2028Z\n│\n└── tail\n',
    output:
      'treeView-beta\nroot\n├── "one\n│\ntwo" %%{wrap\u2028Z\n│\n└── tail\n',
    options: {},
  },
  {
    name: "treeview/branch-prefixes/continued-name-line-separator-comment-line-follows",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n%% d\n└── z\n",
    output: "treeView-beta\nroot\n└── a\u2028%% c\n%% d\n└── z\n",
    options: {},
  },
  {
    name: "treeview/decorations/box-redraw-decoration-comment-region-ps",
    input: "treeView-beta\nr\n├─ a\n│\u2029%% note\n┃\n└─ b\n",
    output: "treeView-beta\nr\n├─ a\n│\u2029%% note\n┃\n└─ b\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ls-four",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n    :::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ps-four",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n    :::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ls-one",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n :::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ps-one",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n :::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ls-tab",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n\t:::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-class-ps-tab",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n\t:::c\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ls-four",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n    icon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ps-four",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n    icon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ls-one",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n icon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ps-one",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n icon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ls-tab",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n\ticon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-icon-ps-tab",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n\ticon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ls-four",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n    ## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ps-four",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n    ## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ls-one",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n ## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ps-one",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n ## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ls-tab",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n\t## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-description-ps-tab",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n\t## detail\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-unbranched-root-class-ls",
    input: "treeView-beta\nroot\u2028%% c\n :::c\n└── z\n",
    output: "treeView-beta\nroot\u2028%% c\n :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-unbranched-root-icon-ps",
    input: "treeView-beta\nroot\u2029%% c\n\ticon(fa:file)\n└── z\n",
    output: "treeView-beta\nroot\u2029%% c\n icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-unbranched-root-description-ls",
    input: "treeView-beta\nroot\u2028%% c\n    ## detail\n└── z\n",
    output: "treeView-beta\nroot\u2028%% c\n ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-forest-class-ps",
    input: "treeView-beta\n├── a\u2029%% c\n :::c\n└── z\n",
    output: "treeView-beta\n├── a\u2029%% c\n    :::c\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-forest-icon-ls",
    input: "treeView-beta\n├── a\u2028%% c\n\ticon(fa:file)\n└── z\n",
    output: "treeView-beta\n├── a\u2028%% c\n    icon(fa:file)\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-forest-description-ps",
    input: "treeView-beta\n├── a\u2029%% c\n    ## detail\n└── z\n",
    output: "treeView-beta\n├── a\u2029%% c\n    ## detail\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-quoted-class-ls",
    input: 'treeView-beta\nroot\n├── "a"\u2028%% c\n :::c\n└── z\n',
    output: 'treeView-beta\nroot\n├── "a"\u2028%% c\n :::c\n└── z\n',
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-quoted-icon-ps",
    input: 'treeView-beta\nroot\n├── "a"\u2029%% c\n\ticon(fa:file)\n└── z\n',
    output: 'treeView-beta\nroot\n├── "a"\u2029%% c\n\ticon(fa:file)\n└── z\n',
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-quoted-description-ls",
    input: 'treeView-beta\nroot\n├── "a"\u2028%% c\n    ## detail\n└── z\n',
    output: 'treeView-beta\nroot\n├── "a"\u2028%% c\n    ## detail\n└── z\n',
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-repeated-classes-ps",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n :::first :::last\n└── z\n",
    output:
      "treeView-beta\nroot\n├── a\u2029%% c\n    :::first :::last\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-directive-inline",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n  %%{x}%% :::later\n└── z\n",
    output:
      "treeView-beta\nroot\n├── a\u2028%% c\n    %%{x}%% :::later\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-protected-semicolon",
    input: "treeView-beta\nroot\n├── a\u2029%% c\n :::later;\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2029%% c\n :::later;\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-unselected-semicolon",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n :::later; x\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n :::later; x\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-empty-block",
    input:
      "treeView-beta\naccDescr{}\nroot\n├── a\u2029%% c\n :::later\n└── z\n",
    output:
      "treeView-beta\naccDescr {}\nroot\n├── a\u2029%% c\n    :::later\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-value-prefix-and-protected-row",
    input:
      'treeView-beta\nroot\n├── a\u2028%% c\n :::later;\n"one\n    └── two"\n',
    output:
      'treeView-beta\nroot\n├── a\u2028%% c\n :::later;\n"one\n    └── two"\n',
    options: {},
  },
  {
    name: "treeview/directives/review159-box-tail-joined-icon",
    input: "treeView-beta\nroot\n├── a\n└── icon(fa:x)\t%%{x}%%\n└── b\n",
    output: "treeView-beta\nroot\n├── a icon(fa:x) %%{x}%%\n└── b\n",
    options: {},
  },
  {
    name: "treeview/title/bare-title-directive-space-and-line-separator",
    input: 'treeView-beta\ntitle \u2028%%{init: {}}%%\n"A"\n',
    output: 'treeView-beta\n  title %%{init: {}}%%\n  "A"\n',
    options: {},
  },
  {
    name: "treeview/title/bare-title-directive-space-and-paragraph-separator",
    input: 'treeView-beta\ntitle \u2029%%{init: {}}%%\n"A"\n',
    output: 'treeView-beta\n  title %%{init: {}}%%\n  "A"\n',
    options: {},
  },
  {
    name: "treeview/title/bare-title-directive-spaces-and-line-separator",
    input: 'treeView-beta\ntitle  \u2028%%{init: {}}%%\n"A"\n',
    output: 'treeView-beta\n  title %%{init: {}}%%\n  "A"\n',
    options: {},
  },
  {
    name: "treeview/title/bare-title-comment-after-line-separator-kept",
    input: 'treeView-beta\ntitle  \u2028%% c\n"A"\n',
    output: 'treeView-beta\n  title  \u2028%% c\n"A"\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/separator-node-before-comment-ls",
    input: 'treeView-beta\n"a"\u2028%% c\n',
    output: 'treeView-beta\n"a"\u2028%% c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/separator-node-before-comment-ps",
    input: 'treeView-beta\n"a"\u2029%% c\n',
    output: 'treeView-beta\n"a"\u2029%% c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/whitespace-node-before-comment-no-break-space",
    input: 'treeView-beta\n"a"\u00a0%% c\n',
    output: 'treeView-beta\n"a"\u00a0%% c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/whitespace-node-before-comment-ideographic-space",
    input: 'treeView-beta\n"a"\u3000%% c\n',
    output: 'treeView-beta\n"a"\u3000%% c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/whitespace-node-at-line-end-before-comment-line",
    input: 'treeView-beta\n"a"\u00a0\n%% c\n',
    output: 'treeView-beta\n"a"\u00a0\n%% c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/whitespace-node-at-line-end-before-separator-comment-line",
    input: 'treeView-beta\n"a"\u00a0\n\u2028%% c\n\n',
    output: 'treeView-beta\n"a"\u00a0\n\u2028%% c\n\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/whitespace-node-at-line-end-before-directive-line",
    input: 'treeView-beta\n"a"\u00a0\n%%{init: {}}%%\n',
    output: 'treeView-beta\n  "a"\n  \u00a0\n%%{init: {}}%%\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/separator-node-at-line-end",
    input: 'treeView-beta\n"a"\u2028\n  "b"\n',
    output: 'treeView-beta\n  "a"\n  \u2028\n    "b"\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-box-quoted-ls",
    input: 'treeView-beta\nroot\n├── "a"\u2028 "b"\n└── c\n',
    output: 'treeView-beta\nroot\n├── "a"\u2028 "b"\n└── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-box-quoted-ps",
    input: 'treeView-beta\nroot\n├── "a"\u2029 "b"\n└── c\n',
    output: 'treeView-beta\nroot\n├── "a"\u2029 "b"\n└── c\n',
    options: {},
  },
  {
    name: "treeview/tabs/review159-box-multiple-value-tab-retained",
    input: 'treeView-beta\n"root" "child\tvalue"\n─\n',
    output: 'treeView-beta\n"root" "child\tvalue"\n─\n',
    options: {},
  },
  {
    name: "treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained",
    input: 'treeView-beta\n"root" bare\u2028\n─\n',
    output: 'treeView-beta\n"root" bare\u2028\n─\n',
    options: {},
  },
  {
    name: "treeview/decorations/review159-sole-opener-selector-ls",
    input: "treeView-beta\naccDescr\n─\u2028\n{z}\n   title   T\nroot\n",
    output: "treeView-beta\n  accDescr: z\n  title T\n  root\n",
    options: {},
  },
  {
    name: "treeview/decorations/review159-sole-opener-selector-ps",
    input: "treeView-beta\naccDescr\n─\u2029\n{z}\n   title   T\nroot\n",
    output: "treeView-beta\n  accDescr: z\n  title T\n  root\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-line-rule-semicolon",
    input: "treeView-beta\nroot\n├── a\u2028%% c\n ## style:#x;\n└── z\n",
    output: "treeView-beta\nroot\n├── a\u2028%% c\n    ## style:#x;\n└── z\n",
    options: {},
  },
  {
    name: "treeview/annotation-lines/review159-region-unprefixed-quoted-ls",
    input: 'treeView-beta\n"a"\u2028%% c\n :::c\n─\n',
    output: 'treeView-beta\n"a"\u2028%% c\n :::c\n─\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-box-quoted-unprefixed-leading-ps",
    input: 'treeView-beta\n"a"\u2029 "b"\n─\n',
    output: 'treeView-beta\n"a"\u2029 "b"\n─\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directive-region-ls",
    input:
      'treeView-beta\nroot\n├── "a" %%{x}%%\u2028%% between\n "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%\n└── \u2028%% between\n "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directive-region-ps",
    input:
      'treeView-beta\nroot\n├── "a" %%{x}%%\u2029%% between\n "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%\n└── \u2029%% between\n "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directive-ls",
    input: 'treeView-beta\nroot\n├── "a"%%{x}%%\u2028 "b"\n└── c\n',
    output: 'treeView-beta\nroot\n├── "a"%%{x}%%\u2028 "b"\n└── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directive-ps",
    input: 'treeView-beta\nroot\n├── "a"%%{x}%%\u2029 "b"\n└── c\n',
    output: 'treeView-beta\nroot\n├── "a"%%{x}%%\u2029 "b"\n└── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directives-tab",
    input: 'treeView-beta\nroot\n├── "a" %%{x}%%\t%%{y}%% "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%%%{y}%%\n│   └── "b"\n└── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directives-region-ls",
    input:
      'treeView-beta\nroot\n├── "a" %%{x}%%  %%{y}%%\u2028%% between\n "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%%%{y}%%\n└── \u2028%% between\n "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directives-region-ps",
    input:
      'treeView-beta\nroot\n├── "a" %%{x}%%  %%{y}%%\u2029%% between\n "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%%%{y}%%\n└── \u2029%% between\n "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directives-ls",
    input: 'treeView-beta\nroot\n├── "a" %%{x}%%  %%{y}%%\u2028 "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%%%{y}%%\n└── \u2028 "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/statements-one-per-line/review159-split-directives-ps",
    input: 'treeView-beta\nroot\n├── "a" %%{x}%%  %%{y}%%\u2029 "b"\n└── c\n',
    output:
      'treeView-beta\nroot\n├── "a"\n%%{x}%%%%{y}%%\n└── \u2029 "b"\n    └── c\n',
    options: {},
  },
  {
    name: "treeview/comments/comment-ls-semicolon-before",
    input: 'treeView-beta\nRoot\n "A"%% c;\u2028 "B"\n Other\n',
    output: 'treeView-beta\n  Root\n    "A"%% c;\u2028 "B"\n    Other\n',
    options: {},
  },
  {
    name: "treeview/comments/comment-ps-semicolon-after",
    input: 'treeView-beta\nRoot\n "A"%% c\u2029 "B;y"\n Other\n',
    output: 'treeView-beta\n  Root\n    "A"%% c\u2029 "B;y"\n    Other\n',
    options: {},
  },
  {
    name: "treeview/comments/comment-ls-semicolon-both",
    input: 'treeView-beta\nRoot\n "A"%% c;\u2028 "B;y"\n Other\n',
    output: 'treeView-beta\n  Root\n    "A"%% c;\u2028 "B;y"\n    Other\n',
    options: {},
  },
  {
    name: "treeview/trailing-whitespace/spaces-after-trailing-line-separator",
    input: "treeView-beta\nR  \u2028  \n",
    output: "treeView-beta\n  R  \u2028\n",
    options: {},
  },
  {
    name: "treeview/trailing-whitespace/description-spaces-after-trailing-line-separator",
    input: "treeView-beta\nR ## d  \u2029  \n",
    output: "treeView-beta\n  R ## d  \u2029\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-comment",
    input: "treeView-beta\n├── a\nb \u2028 %%{x}%%  %% c  \n\n└── c\n",
    output: "treeView-beta\n├── a\nb \u2028 %%{x}%%  %% c  \n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment",
    input: "treeView-beta\n├── a\nb \u2028 %% c\n\n└── c\n",
    output: "treeView-beta\n├── a\nb \u2028 %% c\n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-touching",
    input: "treeView-beta\n├── a\nb\u2028 %% c\n\n└── c\n",
    output: "treeView-beta\n├── a\nb\u2028 %% c\n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-comment",
    input: "treeView-beta\n├── a\nb \u2029 %% c\n\n└── c\n",
    output: "treeView-beta\n├── a\nb \u2029 %% c\n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-class-line-separator-directive-comment",
    input:
      'treeView-beta\n├── a\n"parent" :::X   \u2028 %%{x}%%  %% c  \n\n└── c\n',
    output:
      'treeView-beta\n├── a\n"parent" :::X   \u2028 %%{x}%%  %% c  \n\n└── c\n',
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-at-end",
    input: "treeView-beta\n├── a\nb \u2028 %% c  ",
    output: "treeView-beta\n├── a\nb \u2028 %% c  ",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/prefixed-name-line-separator-directive-comment-own-line",
    input: "treeView-beta\n├── a\n├── b \u2028 %%{x}%%  %% c  \n\n└── c\n",
    output: "treeView-beta\n├── a\n├── b\n%%{x}%% %% c\n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/no-branch-added-name-line-separator-comment",
    input: "treeView-beta\na\nb \u2028 %% c\n\n└── c\n",
    output: "treeView-beta\na\nb \u2028 %% c\n\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-row-follows",
    input: "treeView-beta\n├── a\nb \u2028 %% c\n└── c\n",
    output: "treeView-beta\n├── a\nb \u2028 %% c\n└── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-without-line-separator-redrawn",
    input: "treeView-beta\n├── a\nb\n└── c\n",
    output: "treeView-beta\n├── a\n└── b\n    └── c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-at-end",
    input: "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%\n",
    output: "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-directive",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2029%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2029%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-spaces-directive",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028   %%{x}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028   %%{x}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-spaces-line-separator-directive",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb   \u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb   \u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-two-directives",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%%%{y}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%%%{y}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-description-line-separator-comment",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb ## d\u2028%% c\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb ## d\u2028%% c\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-description-line-separator-directive",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb ## d\u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb ## d\u2028%%{x}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-directive-line-follows",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%% c\n%%{y}%%\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%% c\n%%{y}%%\n\n\u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-semicolon",
    input:
      "treeView-beta\n\u251c\u2500\u2500 a\nb\u2028%%{x}%%;\n\n\u2514\u2500\u2500 c\n",
    output:
      "treeView-beta\n\u251c\u2500\u2500 a\n\u2514\u2500\u2500 b\u2028%%{x}%%;\n\n    \u2514\u2500\u2500 c\n",
    options: {},
  },
  {
    name: "treeview/title/directive-end-comment-touching",
    input: "treeView-beta\ntitle T  %%{x}%%%% c\nR\n",
    output: "treeView-beta\n  title T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-leading-then-text-spaces",
    input: "treeView-beta\ntitle %%{x}%%  T  \nR\n",
    output: "treeView-beta\n  title %%{x}%% T\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-leading-then-text-space",
    input: "treeView-beta\ntitle %%{x}%% T\nR\n",
    output: "treeView-beta\n  title %%{x}%% T\n  R\n",
    options: {},
  },
  {
    name: "treeview/title/directive-text-between-directives-kept",
    input: "treeView-beta\ntitle T %%{x}%%  U  %%{y}%%  \nR\n",
    output: "treeView-beta\n  title T %%{x}%%  U  %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-tab",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u0009\nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-two-directives",
    input: "treeView-beta\naccTitle: T  %%{x}%%  %%{y}%%  \nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%% %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u3000",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u3000\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u3000\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u2003",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u2003\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u2003\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u0085",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u0085\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u0085\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u2028",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u2028\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u2028\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-u2029",
    input: "treeView-beta\naccTitle: T  %%{x}%%\u2029\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%\u2029\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-semicolon",
    input: "treeView-beta\naccTitle: T  %%{x}%%;\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%;\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-text-touching",
    input: "treeView-beta\naccTitle: T  %%{x}%%B\nR\n",
    output: "treeView-beta\n  accTitle: T  %%{x}%%B\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-end-comment-touching",
    input: "treeView-beta\naccTitle: T  %%{x}%%%% c\nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-leading-then-text-space-added",
    input: "treeView-beta\naccTitle: %%{x}%%  T  \nR\n",
    output: "treeView-beta\n  accTitle: %%{x}%% T\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/acctitle-directive-text-between-directives-kept",
    input: "treeView-beta\naccTitle: T %%{x}%%  U  %%{y}%%  \nR\n",
    output: "treeView-beta\n  accTitle: T %%{x}%%  U  %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-tab",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u0009\nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-two-directives",
    input: "treeView-beta\naccDescr: T  %%{x}%%  %%{y}%%  \nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%% %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u3000",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u3000\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u3000\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u2003",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u2003\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u2003\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u0085",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u0085\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u0085\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u2028",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u2028\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u2028\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-u2029",
    input: "treeView-beta\naccDescr: T  %%{x}%%\u2029\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%\u2029\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-semicolon",
    input: "treeView-beta\naccDescr: T  %%{x}%%;\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%;\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-text-touching",
    input: "treeView-beta\naccDescr: T  %%{x}%%B\nR\n",
    output: "treeView-beta\n  accDescr: T  %%{x}%%B\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-end-comment-touching",
    input: "treeView-beta\naccDescr: T  %%{x}%%%% c\nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%% %% c\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-leading-then-text-space-added",
    input: "treeView-beta\naccDescr: %%{x}%%  T  \nR\n",
    output: "treeView-beta\n  accDescr: %%{x}%% T\n  R\n",
    options: {},
  },
  {
    name: "treeview/accessibility-lines/accdescr-directive-text-between-directives-kept",
    input: "treeView-beta\naccDescr: T %%{x}%%  U  %%{y}%%  \nR\n",
    output: "treeView-beta\n  accDescr: T %%{x}%%  U  %%{y}%%\n  R\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-description-two-spaces",
    input: "treeView-beta\nR ## d %%{unfinished  ",
    output: "treeView-beta\n  R ## d %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-icon-two-spaces",
    input: "treeView-beta\nR ::icon(book) %%{unfinished  ",
    output: "treeView-beta\n  R ::icon(book) %%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-description-block-two-spaces",
    input: "treeView-beta\naccDescr {d}\n%%{unfinished  ",
    output: "treeView-beta\n  accDescr: d\n%%{unfinished\n",
    options: {},
  },
  {
    name: "treeview/final-newline/open-directive-after-box-node-two-spaces",
    input:
      "treeView-beta\n\u251c\u2500\u2500 R\n\u2514\u2500\u2500 A %%{unfinished  ",
    output:
      "treeView-beta\n\u251c\u2500\u2500 R\n\u2514\u2500\u2500 A %%{unfinished\n",
    options: {},
  },
]
