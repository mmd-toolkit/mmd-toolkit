/** Fixed escaped cases distinguish physical line endings from value content. */
import type { Options } from "prettier"

interface ArchitectureCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly options: Options
}

export const architectureCases: readonly ArchitectureCase[] = [
  {
    name: "architecture/label-content/title-style-rule-ends-at-u2028",
    input: "architecture-beta\nservice style(logos:aws)[ #y \u2028x; ]\n",
    output: "architecture-beta\n  service style(logos:aws)[#y \u2028x;]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-style-rule-ends-at-u2029",
    input: "architecture-beta\nservice style(logos:aws)[ #y \u2029x; ]\n",
    output: "architecture-beta\n  service style(logos:aws)[#y \u2029x;]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-with-semicolon-u2028",
    input: "architecture-beta\ngroup g(cloud)[ a;b \u2028]\n",
    output: "architecture-beta\n  group g(cloud)[a;b \u2028]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-with-semicolon-u2029",
    input: "architecture-beta\ngroup g(cloud)[ a;b \u2029]\n",
    output: "architecture-beta\n  group g(cloud)[a;b \u2029]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-u2028-after-padding",
    input: "architecture-beta\ngroup g[ \u2028T]\n",
    output: "architecture-beta\n  group g[\u2028T]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-u2029-after-padding",
    input: "architecture-beta\ngroup g[ \u2029T]\n",
    output: "architecture-beta\n  group g[\u2029T]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-padding-with-a-comment",
    input: "architecture-beta\ngroup g(cloud)[ a\u2028%% c\n b ]\n",
    output: "architecture-beta\n  group g(cloud)[a\u2028%% c\n b]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-of-a-comment-alone",
    input: "architecture-beta\ngroup g(cloud)[ \u2028%% c\n ]\n",
    output: "architecture-beta\n  group g(cloud)[\u2028%% c\n]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-of-u2028-alone",
    input: "architecture-beta\ngroup g(cloud)[ \u2028 ]\n",
    output: "architecture-beta\n  group g(cloud)[\u2028]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-of-u3000-alone",
    input: "architecture-beta\ngroup g(cloud)[ \u3000 ]\n",
    output: "architecture-beta\n  group g(cloud)[\u3000]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-u2028",
    input: "architecture-beta\ngroup g(cloud)[ T\u2028]\n",
    output: "architecture-beta\n  group g(cloud)[T\u2028]\n",
    options: {},
  },
  {
    name: "architecture/label-content/title-u2029",
    input: "architecture-beta\ngroup g(cloud)[ T\u2029]\n",
    output: "architecture-beta\n  group g(cloud)[T\u2029]\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/unicode-empty",
    input: "architecture-beta\naccDescr{ \t\n\u2028\u00a0}\n",
    output: "architecture-beta\n  accDescr {}\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/unicode-opener",
    input: "architecture-beta\naccDescr\n\n\u2028{ Detail }\n",
    output: "architecture-beta\n  accDescr: Detail\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-before-comment",
    input: "architecture-beta\naccDescr\u2028%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2029-before-comment",
    input: "architecture-beta\naccDescr\u2029%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-before-directive",
    input: "architecture-beta\naccDescr\u2028%%{x}%%\n{ D }\n",
    output: "architecture-beta\n  accDescr %%{x}%%: D\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2029-before-directive",
    input: "architecture-beta\naccDescr\u2029%%{x}%%\n{ D }\n",
    output: "architecture-beta\n  accDescr %%{x}%%: D\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2028-before-comment",
    input: "architecture-beta\naccDescr \u2028%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2029-before-comment",
    input: "architecture-beta\naccDescr \u2029%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2028-before-directive",
    input: "architecture-beta\naccDescr \u2028%%{x}%%\n{ D }\n",
    output: "architecture-beta\n  accDescr %%{x}%%: D\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2029-before-directive",
    input: "architecture-beta\naccDescr \u2029%%{x}%%\n{ D }\n",
    output: "architecture-beta\n  accDescr %%{x}%%: D\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-directive-then-brace-on-line",
    input: "architecture-beta\naccDescr\u2028%%{x}%% { D }\n",
    output: "architecture-beta\n  accDescr\u2028%%{x}%% { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2029-directive-then-brace-on-line",
    input: "architecture-beta\naccDescr\u2029%%{x}%% { D }\n",
    output: "architecture-beta\n  accDescr\u2029%%{x}%% { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2028-directive-then-brace-on-line",
    input: "architecture-beta\naccDescr \u2028%%{x}%% { D }\n",
    output: "architecture-beta\n  accDescr \u2028%%{x}%% { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-directive-touching-brace-on-line",
    input: "architecture-beta\naccDescr\u2028%%{x}%%{ D }\n",
    output: "architecture-beta\n  accDescr\u2028%%{x}%%{ D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-directive-then-spaces-and-brace-on-line",
    input: "architecture-beta\naccDescr\u2028%%{x}%%  { D }\n",
    output: "architecture-beta\n  accDescr\u2028%%{x}%%  { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-before-directive-touching-comment",
    input: "architecture-beta\naccDescr\u2028%%{x}%%%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2029-before-directive-touching-comment",
    input: "architecture-beta\naccDescr\u2029%%{x}%%%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2028-before-directive-and-comment",
    input: "architecture-beta\naccDescr\u2028%%{x}%%  %% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-u2029-before-directive-and-comment",
    input: "architecture-beta\naccDescr\u2029%%{x}%%  %% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2028-before-directive-touching-comment",
    input: "architecture-beta\naccDescr \u2028%%{x}%%%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2029-before-directive-touching-comment",
    input: "architecture-beta\naccDescr \u2029%%{x}%%%% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2028-before-directive-and-comment",
    input: "architecture-beta\naccDescr \u2028%%{x}%%  %% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/description-blocks/keyword-space-u2029-before-directive-and-comment",
    input: "architecture-beta\naccDescr \u2029%%{x}%%  %% c\n{ D }\n",
    output: "architecture-beta\n  accDescr\n    %%{x}%% %% c\n    { D }\n",
    options: {},
  },
  {
    name: "architecture/comments/ls-ps-content",
    input:
      "architecture-beta\n%%! X\u2028service swallowed\u2029Y\nservice visible\n",
    output:
      "architecture-beta\n  %%! X\u2028service swallowed\u2029Y\n  service visible\n",
    options: {},
  },
  {
    name: "architecture/semicolons/unicode-segment",
    input: "architecture-beta\nservice segment [style:#x\u2028A;B]\n",
    output: "architecture-beta\n  service segment[style:#x\u2028A;B]\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/cr-structure",
    input: "architecture-beta\rservice cr_node\r",
    output: "architecture-beta\n  service cr_node\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/crlf-values-hidden",
    input:
      'architecture-beta\r\nservice crlf_node "A\r\nB" ["C\r\nD"]%%{}%%\r\n\r\nservice following\r\n',
    output:
      'architecture-beta\n  service crlf_node "A\nB" ["C\nD"]%%{}%%\n\n  service following\n',
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/cr-yaml-block",
    input:
      "---\ntitle: Physical\n---\rarchitecture-beta\raccDescr {\r First\r Second\r}\rservice cr_hidden---\rx\r--- \r",
    output:
      "---\ntitle: Physical\n---\narchitecture-beta\n  accDescr {\n    First\n    Second\n  }\n  service cr_hidden---\nx\n---\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/output-crlf",
    input: "architecture-beta\nservice output_crlf\n",
    output: "architecture-beta\r\n  service output_crlf\r\n",
    options: { endOfLine: "crlf" },
  },
  {
    name: "architecture/line-terminators-and-unicode/output-cr",
    input: "architecture-beta\nservice output_cr\n",
    output: "architecture-beta\r  service output_cr\r",
    options: { endOfLine: "cr" },
  },
  {
    name: "architecture/line-terminators-and-unicode/value-content",
    input:
      'architecture-beta\nservice unicode "A\u2028B\u2029C\u00a0D\ufeffE" [F\u2028G\u2029H]\n',
    output:
      'architecture-beta\n  service unicode "A\u2028B\u2029C\u00a0D\ufeffE" [F\u2028G\u2029H]\n',
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/common-edge-trim",
    input:
      "architecture-beta\ntitle \u2028\u00a0Topic\ufeff\naccTitle: \u2029Access\u3000\naccDescr: \u00a0Detail\u2028\n",
    output:
      "architecture-beta\n  title Topic\n  accTitle: Access\n  accDescr: Detail\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/bom-header",
    input: "\ufeffarchitecture-beta\nservice bom_node\n",
    output: "\ufeffarchitecture-beta\n  service bom_node\n",
    options: {},
  },
  {
    name: "architecture/specified-readings/bare-unicode",
    input: "%%\n\u2028architecture-beta\nservice bare_node\n",
    output: "%%\narchitecture-beta\n  service bare_node\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/hidden-content",
    input:
      "architecture-beta\n---\nA\u2028B\u2029C\n---\nservice hidden_unicode%%{!A\u2028B\u2029C}%% \nservice next_unicode\n",
    output:
      "architecture-beta\n  ---\nA\u2028B\u2029C\n---\n  service hidden_unicode %%{!A\u2028B\u2029C}%% \n  service next_unicode\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/description-content",
    input: "architecture-beta\naccDescr{\u00a0A\u2028B\u2029C\ufeff}\n",
    output: "architecture-beta\n  accDescr { A\u2028B\u2029C }\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/frontmatter-crlf",
    input:
      "---\r\ntitle:   Physical architecture\r\n---\r\narchitecture-beta\r\nservice frontmatter_crlf\r\n",
    output:
      "---\ntitle: Physical architecture\n---\narchitecture-beta\n  service frontmatter_crlf\n",
    options: {},
  },
  {
    name: "architecture/line-terminators-and-unicode/frontmatter-bom",
    input:
      "\ufeff---\ntitle:   Host BOM\n---\narchitecture-beta\nservice frontmatter_bom\n",
    output:
      "\ufeff---\ntitle: Host BOM\n---\narchitecture-beta\n  service frontmatter_bom\n",
    options: {},
  },
  {
    name: "architecture/arrow-labels/edge-label-padding-with-a-comment",
    input:
      "architecture-beta\nservice a\nservice b\na:R -[ x\u2028%% c\n y ]- L:b\n",
    output:
      "architecture-beta\n  service a\n  service b\n  a:R -[x\u2028%% c\n y]- L:b\n",
    options: {},
  },
  {
    name: "architecture/arrow-labels/edge-label-padding-u2028",
    input: "architecture-beta\nservice a\nservice b\na:R -[\u2028Label]- L:b\n",
    output:
      "architecture-beta\n  service a\n  service b\n  a:R -[\u2028Label]- L:b\n",
    options: {},
  },
  {
    name: "architecture/arrow-labels/edge-label-padding-u2029",
    input:
      "architecture-beta\nservice a\nservice b\na:R -[Label \u2029]- L:b\n",
    output:
      "architecture-beta\n  service a\n  service b\n  a:R -[Label \u2029]- L:b\n",
    options: {},
  },
  {
    name: "other whitespace at the ends of a group title is dropped",
    input: "architecture-beta\ngroup g[\ufeffG\u3000]\n",
    output: "architecture-beta\n  group g[G]\n",
    options: {},
  },
  {
    name: "other whitespace at the ends of an arrow label is dropped",
    input:
      "architecture-beta\nservice a\nservice b\na:R -[\u2003E\u000c]- L:b\n",
    output: "architecture-beta\n  service a\n  service b\n  a:R -[E]- L:b\n",
    options: {},
  },
  {
    name: "other whitespace after a quoted service title is dropped with its quotes",
    input: 'architecture-beta\nservice s(server)["x"\u3000]\n',
    output: "architecture-beta\n  service s(server)[x]\n",
    options: {},
  },
  {
    name: "other whitespace after a quoted arrow label is dropped",
    input: 'architecture-beta\nservice a\nservice b\na:R -["x"\u3000]- L:b\n',
    output: 'architecture-beta\n  service a\n  service b\n  a:R -["x"]- L:b\n',
    options: {},
  },
  {
    name: "other whitespace before a quote without a partner stays",
    input: 'architecture-beta\nservice s[\u3000"open ]\nservice db[x"]\n',
    output: 'architecture-beta\n  service s[\u3000"open]\n  service db[x"]\n',
    options: {},
  },
  {
    name: "a quote in a directive that is not closed is no partner",
    input:
      'architecture-beta\nservice a[ "open%%{init: {"theme":"dark"}\u2028 ]\nservice b[end"]\n',
    output:
      'architecture-beta\n  service a[ "open%%{init: {"theme":"dark"}\u2028]\n  service b[end"]\n',
    options: {},
  },
  {
    name: "quotes in a directive of a padded quoted label are not the label's",
    input: 'architecture-beta\nservice s[ "x%%{init: {"theme":"dark"}}%%y" ]\n',
    output: 'architecture-beta\n  service s[x%%{init: {"theme":"dark"}}%%y]\n',
    options: {},
  },
]
