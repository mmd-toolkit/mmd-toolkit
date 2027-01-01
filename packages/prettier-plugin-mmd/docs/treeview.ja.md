# Treeview formatting rules

英語版: [treeview.md](./treeview.md)

`treeView-beta` の整形規則です。
[構文](../../spec/docs/diagrams/treeview.ja.md)と
[原文の木](../../spec/docs/ast/treeview.ja.md)が読みを定義します。
印字処理は共有のブロック、単位、隙間、共通の配置と最上位の経路を使い、
入れ子の木から親子の列を計画し、原文からモードを読みます。
パーサーが拒否する入力は、単独ファイルでは構文エラーを報告し、
Markdown のコードブロックでは Markdown 側に任せます。
[互換性](./compatibility.ja.md)も参照してください。

## Rules

### Header

`treeView-beta` を第 1 列に置き、普通の本文は次の行へ移します。
第 1 列の見出しは、字下げした見出しより見つけやすくなります。
見出しを独立させ、末尾の空白、同じ行の名前や拒否される綴りは修復しません。
[flowchart](./flowchart.ja.md#1-行に-1-文) も、文をそれぞれ自分の行に置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
treeView の本文にも同じ配置を与えます。
空の本文は空のままとし、接するディレクティブの境界を保ちます。
見出しに接したディレクティブは、対象にする版がどれもその前の空白を拒否するので、
接したままにします。
詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: directives/header-touching-kept]
[fixture: directives/header-only-touching-kept]

[fixture: treeview/header/header-leading]

[corpus fixture: treeview/spec-tree-view-test-ts-f255ab70]

[corpus fixture: treeview/header-directive-newline-boundary]

[corpus fixture: treeview/header-nbsp-custom-boundary]

入力（エスケープ表記）: `"\n  treeView-beta\nRoot"`

出力
([header/header-leading-output.mmd](../tests/fixtures/treeview/header/header-leading-output.mmd)):

```mmd
treeView-beta
  Root
```

### Keyword case

注釈の `icon(` は小文字でだけ読まれます。
`ICON(logos:react)` は書かれたままにします。
`icon` に変えた形は拒否されるからです。
詳しくは
[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)
を参照してください。

[fixture: keyword-case/icon-kept]

入力（エスケープ表記）: `"treeView-beta\n'plain'\nICON(logos:react)"`.

出力
([keyword-case/icon-kept-output.mmd](../tests/fixtures/treeview/keyword-case/icon-kept-output.mmd)):

```mmd
treeView-beta
  "plain"
  ICON(logos:react)
```

### Modes

字下げと罫線のモードを保ちます。
ただし、[装飾](#decorations)だけが文章を罫線の図にしているときは別です。
罫線文字は各行で、次の兄弟があるか、ノードが最後の子か、
上の段の兄弟が続くかを示します。
字下げでは、これらは下の行の列だけで示されます。
mermaid.js のドキュメントの木の図 13 件のうち、10 件は字下げで、
3 件は罫線で書かれています。
[規則 3](./printed-form.ja.md#3-綴り)が字下げの形を与え、
字下げで書かれた入力は字下げモードのままです。
これらの入力には、罫線の形がないものがあります。
罫線のモードで書くと、複数行の引用名の 2 行目や別の行の注釈のように、
枝の前置部分を持たずに続く字下げされた行は拒否されます。
第 1 列にある注釈も拒否されます。
第 1 列にある引用名の 2 行目は名前の一部で、
`│` で始まる 2 行目も名前の一部です。
注釈の前に `│` を付けると `│` という名前のノードが増えます。
モードは見出し後の論理 LF 行で判定し、値の内部も調べます。
空白だけ、コメント形、メタデータ形、縦線だけの行を除きます。
前置部分の有無だけでは判定しません。
罫線モードの普通の外側の構造は AST の森から描き直し、
字下げモードの入力を罫線の図へは変えません。
描き直すことで、`├`、`└`、`│` が mermaid.js の読む木を表します。
元の文字の列だけを移すと、最後の子の `├` や、
次の兄弟がない所の `│` が残ってしまいます。
枝の前置部分の本文保持の条件によって、モードと値内の罫線の読みを保ちます。
共通文の前置部分は外し、罫線の図では普通の共通文を第 1 列に置き、
子のように見せません。

コメント行内の罫線文字は罫線モードを選ばず、
字下げモードのコメントは次の文にそろえます。

[fixture: treeview/modes/comment-excluded]
[fixture: treeview/modes/box-quoted-name-column-one-continuation]
[fixture: treeview/modes/box-quoted-name-bar-continuation]
[fixture: treeview/annotation-lines/box-redraw-vertical-is-a-node]
[test: treeview/modes/box-annotation-column-one-rejected]
[test: treeview/modes/box-annotation-indented-rejected]
[corpus fixture: treeview/box-written-tree]
[corpus fixture: treeview/box-entity-mixed-indent]
[corpus fixture: treeview/box-quoted-indent-error]
[corpus fixture: treeview/box-multiline-quoted]
[corpus fixture: treeview/box-decoration-annotation-gap]
[corpus fixture: treeview/box-decoration-only]

[corpus fixture: treeview/box-heavy]

[corpus fixture: treeview/box-quoted-dash]

[corpus fixture: treeview/box-mode-vertical-with-text]

[corpus fixture: treeview/box-metadata-inside-string-active]

[corpus fixture: treeview/box-entity-not-branch]

[corpus fixture: treeview/box-global-directive-inline]

[fixture: treeview/modes/box-common-line-shared]

[fixture: treeview/modes/box-common-block-zero-column]

[fixture: treeview/modes/box-common-block-empty]

[fixture: treeview/modes/box-common-bare-title-zero-column]

[fixture: treeview/modes/box-common-prefix-layout]

[fixture: treeview/modes/quoted-box-without-prefix]

[fixture: treeview/modes/metadata-excluded]

[fixture: treeview/modes/comment-excluded]

[fixture: treeview/modes/directive-excluded]

[fixture: treeview/modes/vertical-inactive]

[fixture: treeview/modes/block-interior-active]

[fixture: treeview/modes/prefixed-node-layout]

[fixture: treeview/modes/ordinary-block]

[fixture: treeview/modes/ordinary-empty-block]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[corpus fixture: treeview/box-title-bare-not-metadata]

[corpus fixture: treeview/box-comment-only]

[corpus fixture: treeview/box-metadata-only]

入力（エスケープ表記）: `"treeView-beta\naccDescr {\nx\u2500\n}\n"`

出力
([modes/block-interior-active-output.mmd](../tests/fixtures/treeview/modes/block-interior-active-output.mmd)):

```mmd
treeView-beta
accDescr {
x─
}
```

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[corpus fixture: treeview/box-decoration-only]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture:
treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture:
treeview/description-blocks/box-redraw-opener-prefix-with-directive-gap]

[fixture: treeview/description-blocks/box-redraw-opener-prefix-with-comment-gap]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-common]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

### Branch prefixes

親子は AST の `children` から読み、ファイルも親として扱い、
原文の深さの飛びを詰めます。
次の兄弟があるノードは `├── `、最後の兄弟は `└── ` で描きます。
枝は treeView の [規則 3](./printed-form.ja.md#3-綴り) の例外に従い、
mermaid.js が読む木から描き直します。
`├` は次の兄弟があることを示し、`└` は最後の兄弟を示します。
次の兄弟がある祖先の段は `│   `、それ以外は空白 4 つです。
共通文、注釈、コメントと装飾は兄弟に数えません。
根に前置部分が無い図は、根と第 1 世代の枝を第 1 列、
孫の枝を 0 起算の列 4 に置きます。
どれかの根に元の前置部分があれば、混在する根もすべて第 1 列の枝に揃えます。
この森の形で親子と罫線モードを保ちます。
細い罫線、ダッシュ 2 個、固定の 4 列の部品を選びます。
元の深さや兄弟の印、太さの混在を残さず、読む木を一貫して描くためです。
枝と案内線は新しく描くので、元の文字は元の場所には残りません。
太さだけを保つと、一つの図に二つの描き方が混ざるため、太さもそろえます。
名前の中の罫線文字は書かれたまま残します。

[fixture: treeview/statements-one-per-line/review159-box-quoted-two]

[fixture: treeview/statements-one-per-line/review159-box-quoted-three]

[fixture: treeview/statements-one-per-line/review159-box-quoted-wide-gap]

[fixture: treeview/statements-one-per-line/review159-box-quoted-class]

[fixture: treeview/statements-one-per-line/review159-box-quoted-forest]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unbranched-root]

[fixture: treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-box-quoted-directive-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unselected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-comment-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-line]

[test: treeview/statements-one-per-line/review159-box-quoted-ls]

[test: treeview/statements-one-per-line/review159-box-quoted-unprefixed-leading-ps]

[test: treeview/statements-one-per-line/review159-box-quoted-ps]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-block]

[test: treeview/tabs/review159-box-multiple-value-tab-retained]

[test: treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained]

[fixture: treeview/branch-prefixes/box-redraw-nested-guides]

[fixture: treeview/branch-prefixes/box-redraw-nested-uneven-columns]

[fixture: treeview/branch-prefixes/box-redraw-nested-mixed-weights]

名前が `;` だけの枝もノードです。
前置部分の後に何も続かず、前置部分はほかと同じように描きます。
枝の前置部分の後の `;` は、treeview の仕様ではノードの裸名です。
唯一の前置部分を除くと、ノードが最上位へ移り、図が変わるので、
前置部分を残します。

[fixture: treeview/branch-prefixes/branch-semicolon-name]

U+2028 か U+2029 の後ろにコメント領域があると、
コメント領域がその行の残りを LF でも CRLF でも改行ごと取り除くので、
名前は間にあるコメント行を越えて次の行へ続きます
([コメントと部品の境目](../../spec/docs/diagrams/treeview.ja.md#コメントと部品の境目))。
その文字とコメントの間にディレクティブがあっても、続きます。
その行の前置部分は枝ではなく名前の文字なので、その行に自分のノードはありません。
この名前のノードは、後ろに兄弟がなければ `├── ` で書かれていても `└── `、
兄弟があれば `├── ` を取ります。
兄弟の先頭、途中、最後のどれでも、どの深さでも同じです。
`├── a`、その文字、`%% c`、`└── z` は、1 つのノードのまま `└── a`、その文字、
`%% c`、`└── z` と印字します。
コメントと `└── z` の間に `├── b` の行があれば、`└── z` が後ろにあるので、
そのノードは `├── ` のままです。
treeView の [規則 3](./printed-form.ja.md#3-綴り) の例外に従い、
枝を mermaid.js が読む木から描き直すので、
続く名前の中の前置部分は兄弟に数えません。
コメントのないディレクティブ、コメントの後ろの空行、
テキストの終わりは名前を次の行へ続けないので、
ノードは兄弟が与える枝をそのまま保ちます。

[test: treeview/branch-prefixes/continued-name-line-separator-comment]
[test: treeview/branch-prefixes/continued-name-paragraph-separator-comment]
[test: treeview/branch-prefixes/continued-name-semicolon-line-separator-comment]
[test: treeview/branch-prefixes/continued-name-nested-line-separator-comment]
[test: treeview/branch-prefixes/continued-name-middle-line-separator-comment]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-sibling-follows]
[test: treeview/branch-prefixes/continued-name-line-separator-directive-without-comment]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-blank-row]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-at-end]
[test: treeview/branch-prefixes/continued-name-line-separator-directive-comment]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-crlf]
[test: treeview/branch-prefixes/continued-name-line-separator-comment-line-follows]

描く前に、本文を保つかを一度に判断します。
外側の前置部分と区切りが任意文字、ディレクティブ、選ばれるセミコロン、
コメント領域と交わる図や、
装飾の行が共有の付随要素（コメントやディレクティブなど）と交わる図は、
本文を保ちます。
描き直すと捨ててしまう文字を残すためです。
固定された原文の行の境界、安全に寄せられない注釈、モードの喪失、
値内の前置部分の有効な字下げの変化も本文保持の理由です。
枝の追加や除去で値のタブや末尾の読みが変わる図も本文を保ちます。
既存の `##` の説明の後へ注釈を寄せると、説明のテキストとして読まれます。
間にあるコメントも、その位置を保つ必要があります。
罫線モードの論理行を分けることで、
名前の先頭の Unicode 空白が新しい枝なしの行に露出する場合も本文を保ちます。
U+2028 か U+2029 で終わり、コメント領域かディレクティブが続くノードに、
分岐が付く場合も本文を保ちます。
詳しくは [Line terminators and unicode](#line-terminators-and-unicode)
を参照してください。
条件は同じ図で重ねて適用します。
一つの保護行の最初の正の枝列が、ほかの全行の幅を決めうるためです。
本文を保った図には見た目の一致を約束しません。
名前、値、前置部分の任意文字と共有の付随要素は捨てません。

[test: treeview/branch-prefixes/uppercase-entity-and-tab-column]

[fixture: treeview/branch-prefixes/retained-unprefixed-annotation-decoration]

閉じていないディレクティブは、名前の後ろの空白（改行を含む）、引数、
引数の後ろの空白までを取ります（仕様の
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置)）。
引数が U+2028 か U+2029 の前で止まる自由テキストのときは、
その文字も後ろの空白に入ります。
mermaid.js はそのとき、ディレクティブより前の文字と、
取られた所より後ろの文字を 1 行として読みます。
ディレクティブの前で終わるノードと、取られた所の後ろのノードは、
同じ行に並びます。
その行の境界は、`;` が残る行の境界と同じく固定されます。
本文は、そこにある枝の文字も含めて、書かれたままです。
ただし、語の引数の後の行末の空白は落とします。
`├── "one`、`│`、`two" %%{wrap`、`Z`、`│`、`└── tail` をそれぞれ別の行に書くと、
ディレクティブは `wrap` と `Z` を取ります。
ノード `one` とノード `│` は同じ行になり、テキストはそのまま残ります。

[fixture: treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines]
[fixture: treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-touching]
[fixture: treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-sibling]
[fixture: treeview/branch-prefixes/retained-unclosed-directive-joins-name-on-one-line]
[test: treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-line-separator]
[test: treeview/branch-prefixes/retained-unclosed-directive-joins-name-over-lines-free-text-line-separator]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ls]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ps]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix-ps]

[test: treeview/decorations/box-redraw-decoration-comment-region-ps]

[corpus fixture: treeview/box-infer-first-column]

[corpus fixture: treeview/box-round-below]

[corpus fixture: treeview/box-round-above]

[corpus fixture: treeview/box-first-width-from-name]

[corpus fixture: treeview/box-prefix-arbitrary]

[corpus fixture: treeview/box-column-nonbmp-discriminating]

[corpus fixture: treeview/box-branch-no-dash]

[corpus fixture: treeview/box-prefix-directive-column]

[fixture: treeview/branch-prefixes/first-positive]

[fixture: treeview/branch-prefixes/rounding-below]

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/dash-content]

[corpus fixture: treeview/box-branch-directive-parts]

[corpus fixture: treeview/box-dash-directive-inside]

[corpus fixture: treeview/box-branch-selected-semicolon]

[corpus fixture: treeview/box-dash-selected-semicolon]

[corpus fixture: treeview/box-branch-unselected-semicolon]

[corpus fixture: treeview/box-dash-unselected-semicolon]

[corpus fixture: treeview/box-prefix-nonbmp-column]

[corpus fixture: treeview/box-branch-leading-ls]

[corpus fixture: treeview/box-branch-leading-ps]

[corpus fixture: treeview/box-branch-leading-nbsp]

[corpus fixture: treeview/box-skip-space-before-dash]

入力（エスケープ表記）: `"treeView-beta\na\n    ├─ b\n  └─ c\n"`

出力
([branch-prefixes/rounding-half-output.mmd](../tests/fixtures/treeview/branch-prefixes/rounding-half-output.mmd)):

```mmd
treeView-beta
a
├── b
└── c
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-heavy-to-light]

[fixture: treeview/branch-prefixes/box-redraw-one-dash-to-two]

[corpus fixture: treeview/box-first-branch-leading-text]

[fixture: treeview/branch-prefixes/box-redraw-opening-quote-in-prefix]

[corpus fixture: treeview/box-description-branch]

[fixture: treeview/branch-prefixes/box-redraw-directive-in-prefix-keep]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-non-init-directive-keep]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[fixture: treeview/branch-prefixes/box-redraw-branch-no-dashes]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[fixture: treeview/branch-prefixes/box-redraw-mixed-roots]

[fixture: treeview/branch-prefixes/box-redraw-siblings-after-subtree]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-name]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-common]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-annotation]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[fixture:
treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/semicolons/protected-row-body]

[fixture: treeview/decorations/opener-owner]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

### Decorations

普通の外側の装飾は、次のノードへ続く木の案内線として 1 回描き直します。
続く木が無ければ空行にし、空行と末尾の改行に従って整理します。
縦線だけの装飾は、その位置から下へ続く枝を表します。
続く枝が無ければ、描く案内線も無いためです。
本文、名前待ち、注釈、開始記号の隙間の各所有位置で適用します。
移した空行は、後続の隙間の最初の付随要素の前も含めて、
空行が最大 1 個になる共有の配置へまとめます。
枝付き注釈を同じ行へ寄せたときは、その装飾をノードの行の後、
続く木の前に残しますが、
これは [規則 3](./printed-form.ja.md#3-綴り)の罫線の木に対する訂正が、
mermaid.js が読む木のその文字の位置に罫線の文字を描き直す形を与えるためであり、
注釈は子ノードを加えないので、その枝は木に無い子を示すことになります。
古い縦線、太い線やダッシュだけの形を、読む木の続きに置き換えるためです。
印字する文章の罫線の文字が装飾の中にしか無く、
装飾だけが文章を罫線の図に保つことになるときは、図に描く枝が無いので、
装飾をすべて消して字下げの形で印字し、文はヘッダーより 1 段下げます。
[規則 3](./printed-form.ja.md#3-綴り)が字下げの形を与えるためです。
ノード `R` と `S` の間の行の `─` は、消した装飾の空行を 2 つの間に残します。
印字で失われる罫線の文字は数えません。
`title`、`accTitle`、`accDescr` の行の前に書いた枝は外し、
そうしてこれらの語で始まる行を mermaid.js はモードの判定から除くので、
`title a─b` の `─` も罫線モードを選びません。
対象にする版のうち、受け付ける版はどれも、
書かれた形と印字する形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
そのような文章で、引用符付きの名前か `accDescr` の block が、`│`、`┃`、
空白だけの行を持つときは、最初の装飾 1 つを残し、ほかは消します。
`accDescr` の開始記号の前の隙間に残る装飾は、その隙間全体を保ちます。
block の残りと本文は普通に整形するので、書いたまま保つのはその隙間だけです。
mermaid.js は、値のそのような行を字下げモードでは描き、
罫線モードでは描きません。
そのため、そのような行を持つ文章の唯一の選び手を消すと、
対象にする版のいくつかは、別の名前か説明を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
引用符付きの名前か `accDescr` の block のほかの行が罫線の文字を持つときは、
その行が文章を罫線の図に保つので、そのための装飾は要りません。
値が持つ装飾の区間は変えません。
装飾の行に共有のコメントなどがあるときは、削除せず本文を保ちます。

[fixture: treeview/decorations/sole-selectors-removed]
[fixture: treeview/decorations/value-box-line-keeps-box-mode]
[fixture: treeview/decorations/value-bar-line-one-selector-kept]
[fixture: treeview/decorations/value-heavy-bar-line-one-selector-kept]
[fixture: treeview/decorations/prefixed-title-value-bar-line-one-selector-kept]
[fixture: treeview/decorations/block-box-line-keeps-box-mode]
[fixture: treeview/decorations/prefixed-title-selectors-removed]
[fixture: treeview/decorations/prefixed-accessibility-selectors-removed]
[fixture: treeview/decorations/prefixed-annotation-selectors-removed]
[fixture: treeview/decorations/prefixed-annotation-box-character-keeps-box-mode]
[fixture: treeview/decorations/explicit-empty-description-trivia]
[fixture: treeview/decorations/pending-name-before-first-root]
[fixture: treeview/decorations/review159-sole-opener-selector-line-rule-semicolon]

[fixture: treeview/decorations/review159-sole-opener-selector]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-block]

[fixture: treeview/decorations/review159-sole-opener-selector-inline-directive]

[fixture: treeview/decorations/review159-sole-opener-selector-directive-line]

[fixture: treeview/decorations/review159-sole-opener-selector-comment]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-line]

[test: treeview/decorations/review159-sole-opener-selector-ls]

[test: treeview/decorations/review159-sole-opener-selector-ps]

[fixture: treeview/decorations/review159-sole-opener-selector-value-prefix]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/decorations/value-owner-bar-whitespace]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture: treeview/decorations/acc-descr-bar-line-sole-selector-opener-gap]

[fixture: treeview/decorations/acc-descr-bar-whitespace-sole-selector-after-block]

[test: treeview/decorations/box-redraw-decoration-comment-region-ps]

[corpus fixture: treeview/box-decoration-trailing-body]

[corpus fixture: treeview/box-decoration-pending-name-gap]

[corpus fixture: treeview/box-decoration-before-annotation]

[corpus fixture: treeview/box-decoration-before-block-open]

[corpus fixture: treeview/box-quoted-decoration]

[corpus fixture: treeview/box-block-decoration]

[corpus fixture: treeview/box-decoration-only]

[corpus fixture: treeview/box-mode-dash-only]

[fixture: treeview/decorations/body-owner]

[fixture: treeview/decorations/pending-owner]

[fixture: treeview/decorations/annotation-owner]

[fixture: treeview/decorations/opener-owner]

[fixture: treeview/decorations/value-owner]

[corpus fixture: treeview/ast-decoration-internal-and-body]

[corpus fixture: treeview/box-decoration-preamble-body]

[corpus fixture: treeview/box-decoration-annotation-gap]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-unicode-decoration]

入力（エスケープ表記）: `"treeView-beta\na\n\u2502\n\u2514\u2500 :::x\n"`

出力
([decorations/annotation-owner-output.mmd](../tests/fixtures/treeview/decorations/annotation-owner-output.mmd)):

```mmd
treeView-beta
a
│
└─ :::x
```

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/decorations/value-owner]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]

[fixture: treeview/decorations/box-redraw-decoration-directive-line]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

### Indentation

字下げのモードでは AST の `children` から親子を読み、
ファイルも親として扱います。
根は設定の 1 段、子は親より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
根を見出しより設定の 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。
子は、字下げが親子を決めるので、それより深く立ちます。
Prettier は YAML の入れ子のマッピングの行を、そのキーより 1 段深く印字します。
この形に従い、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
子を親より 1 段深く置きます。
空白の 1 段は `max(1, tabWidth)`、`useTabs` は 1 タブです。

[fixture: treeview/indentation/indent-irregular]

[fixture: treeview/indentation/indent-file-parent]

[fixture: treeview/indentation/indent-pop]

[fixture: treeview/indentation/indent-first-deep]

[fixture: treeview/indentation/indent-multiple-roots]

[fixture: treeview/indentation/indent-duplicate-empty]

[fixture: treeview/indentation/indent-config-four]

[fixture: treeview/indentation/indent-config-zero]

[corpus fixture: treeview/nested-child-directive-line]

[corpus fixture: treeview/nested-child-directive-unindented]

[corpus fixture: treeview/nested-child-selected-semicolon]

[corpus fixture: treeview/nested-child-comment-line]

[corpus fixture: treeview/nested-child-empty-line]

[corpus fixture: treeview/nested-child-ls]

[corpus fixture: treeview/nested-child-ps]

[corpus fixture: treeview/nested-child-empty-block]

入力（エスケープ表記）: `"treeView-beta\nR\n A\n  B\n"`

設定: `{"tabWidth":4}`

出力
([indentation/indent-config-four-output.mmd](../tests/fixtures/treeview/indentation/indent-config-four-output.mmd)):

```mmd
treeView-beta
    R
        A
            B
```

### Carried indentation

引用名、class、icon の後や空白だけの行の連なりは、
割り当て済みの字下げを反映した AST の親子に従い、
次のノードの予定位置へ 1 回だけ移します。
コメント、ディレクティブ、空行や装飾を越す場合も同じです。
罫線モードでは枝の位置に反映して元の隙間の連なりを消し、
字下げモードでは設定の段を使います。
語彙の読みで除外された枝行の末尾は持ち越しません。
ただし、引用名が複数行にわたるとき、その 2 行目以降は枝行ではないので、
閉じる引用符の後の連なりは持ち越します。
次のノードに枝を与えるときは、その連なりの後ろのディレクティブやコメントが、
引用符に接します。
名前と次のノードの間に空行、コメント行、ディレクティブの行があっても、
ディレクティブが 2 つ続いても、`│` の行のない 2 行の名前でも、
深い所のノードでも、同じです。
1 行の名前は、子を持つときも、終わる行に枝があるので、
その後ろのディレクティブの前の連なりは残ります。
字下げの連なりを重ねず親子を保つためです。
固定された境界や値の境界は枝の前置部分に従います。

行の規則が無視する `;` が引用名や class の後ろに残るときも、
持ち越しは止まりません。
`;` の前、`;` の後ろ、`;` に続くコメントやディレクティブの前の連なりを、
同じように移します。
間にコメント行、空行、ディレクティブの行があっても同じです。
mermaid.js は改行を隠すので、引用名や class の後ろの連なりの後で、
間に行の規則が無視する `;` があるときも、
次の行にもう 1 つ連なりがあると拒否します
([字下げと行](../../spec/docs/diagrams/treeview.ja.md#字下げと行))。

[corpus fixture: treeview/gram-quoted-tail-space-next-indent]
[corpus fixture: treeview/gram-class-tail-space-next-indent]
[corpus fixture: treeview/gram-quoted-ignored-semicolon-tail-space-next-indent]

移した後は、`;`、コメント、ディレクティブ、ノードが互いに接します。

[fixture: treeview/carried-indentation/carry-quote-semicolon-comment]
[fixture: treeview/carried-indentation/carry-quote-semicolon-directive]
[fixture: treeview/carried-indentation/carry-quote-run-before-semicolon]
[fixture: treeview/carried-indentation/carry-class-semicolon]
[fixture: treeview/carried-indentation/carry-quote-semicolon-lines]
[fixture: treeview/carried-indentation/carry-quote-semicolon-directive-line]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-directive]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-class-directive]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-comment]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-blank-line]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-comment-line]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-directive-line]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-two-directives]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-two-lines]
[fixture: treeview/carried-indentation/box-redraw-carry-name-over-lines-nested]
[fixture: treeview/carried-indentation/box-redraw-name-on-one-line-with-children-directive-run-kept]
[test: treeview/carried-indentation/box-redraw-carry-name-over-lines-directive-crlf]
[fixture: treeview/carried-indentation/carry-quote]

[fixture: treeview/carried-indentation/carry-class]

[fixture: treeview/carried-indentation/carry-icon]

[fixture: treeview/carried-indentation/carry-space-line]

[fixture: treeview/carried-indentation/carry-tab-line]

[fixture: treeview/carried-indentation/carry-comment]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[corpus fixture: treeview/box-tail-trim-directive-inline]

[corpus fixture: treeview/box-tail-trim-directive-line]

[corpus fixture: treeview/box-tail-trim-selected-semicolon]

[corpus fixture: treeview/box-tail-trim-unselected-semicolon]

[corpus fixture: treeview/box-tail-trim-comment-line]

[corpus fixture: treeview/box-tail-trim-empty-line]

[corpus fixture: treeview/box-tail-trim-ls]

[corpus fixture: treeview/box-tail-trim-ps]

[corpus fixture: treeview/box-tail-trim-empty-block]

[corpus fixture: treeview/box-tail-decoration-directive-inline]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-unselected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

入力（エスケープ表記）: `"treeView-beta\nR :::hot   \nC\n"`

出力
([carried-indentation/carry-class-output.mmd](../tests/fixtures/treeview/carried-indentation/carry-class-output.mmd)):

```mmd
treeView-beta
  R :::hot
    C
```

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

box モードでは、コメントの前、
または枝のない行のディレクティブの前にある連なりは、
次のノードに枝が付くとき消え、コメントやディレクティブは、
前にあるものに接します。
コメントの前に空白を加えた形は、対象にする版の一部が拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`"a" %% c`、`─`、`"b"` は `"a"%% c`、`│`、`└── "b"` と印字し、`├── "a" %% c`、
`│`、`"b"` は `├── "a"%% c`、`│`、`└── "b"` と印字します。
クラスやアイコンの後、コメントの前のタブや空白 2 つ、
ディレクティブとコメントが並ぶ形、間に空行、1 つ以上のコメント行、
字下げしたコメント行、ディレクティブの行がある形も同じです。
`─` の行にコメントが続くと、その行は元の場所に残り、
枝の `└──` が `"b"` ではなく `─` の前に付きます。
`"a" %% c`、`─ %% n`、`"b"` は `"a"%% c`、`└── ─ %% n`、`"b"` と印字します。
枝は treeView の [規則 3](./printed-form.ja.md#3-綴り) の例外に従い、
mermaid.js が読む木から、印を付けるノードの行に描き直します。
枝のある行のディレクティブの前の空白は、
その行にコメントが続かないときは残ります。
`├── "a" %%{x}%%`、`─`、`"b"` は `├── "a" %%{x}%%`、`│`、
`└── "b"` と印字します。
ディレクティブの前の空白とタブに与える空白は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier が `x = 1;  /* c */` を `x = 1; /* c */` と印字するのと同じです。
コメントが続くときは、ディレクティブの前と間の空白も消えます。
mermaid.js はディレクティブを除くので、その空白は引用符の後の連なりに合わさり、
空白を残す形は拒否されるためです。
`├── "a" %%{x}%% %% c`、`─`、`"b"` は `├── "a"%%{x}%%%% c`、`│`、
`└── "b"` と印字し、
ディレクティブが 2 つあるときは `├── "a"%%{x}%%%%{y}%%%% c` と印字します。
テキストを終えるノード、`End` という名前のノード、`}` という名前のノードにも、
同じように枝を付けます。
`"a" ## style:#x; %% c` のように、行の規則が無視する `;` を含む行は、
書かれたまま残します。
`;` の後ろの空白を除くと、mermaid.js の描く図が変わるためです。
行に枝がないときは、続く `─` の行も書かれたまま残します。
ディレクティブとコメントでテキストが終わり、その後にノードがない行も残します。
`├── "a" %%{x}%%` と `%% c` は `└── "a" %%{x}%%` と `%% c` と印字します。
コメントを行に連ねた `└── "a" %%{x}%%%% c` は、mermaid.js が拒否するので、
コメントは別の行に残します。
ノードは最後の子なので、`├` は `└` に描き直します。
[規則 3](./printed-form.ja.md#3-綴り)の treeView の例外のとおりです。

[fixture: treeview/carried-indentation/box-redraw-run-before-comment-and-decoration]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-on-branch-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-without-decoration]
[fixture: treeview/carried-indentation/box-redraw-run-before-directive-and-decoration]
[fixture: treeview/carried-indentation/box-redraw-run-before-directive-and-comment]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-after-class]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-tab]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-blank-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-comment-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-directive-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-nested-branches]
[fixture: treeview/carried-indentation/box-redraw-run-before-directive-on-branch-line-kept]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-icon]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-two-spaces]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-indented-comment-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-decoration-node-named-comment-mark]
[fixture: treeview/carried-indentation/box-redraw-run-before-directive-comment-comment-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-directives-comment-on-branch-line]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-two-comment-lines]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-end-of-text]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-node-named-end]
[fixture: treeview/carried-indentation/box-redraw-run-before-comment-node-named-brace]
[fixture: treeview/carried-indentation/box-redraw-run-before-ignored-semicolon-comment-mark-kept]
[fixture: treeview/carried-indentation/box-redraw-run-before-two-ignored-semicolons-comment-mark-kept]
[fixture: treeview/carried-indentation/box-redraw-run-before-directive-comment-line-at-end-kept]
[test: treeview: a quote in box mode, U+2028, and a comment before the next line of the box]
[test: treeview: a quote in box mode, U+2029, and a directive before the next line of the box]

### Tabs

普通の字下げは空白とタブを各 1 と数え、設定の正の段を使います。
罫線の構造は `useTabs` と `tabWidth` によらず、常に 4 列の空白の部品で描きます。
幅 0 でも同じです。
値のタブは原文のまま保ち、元から枝がある行のタブの読みを変えません。
枝の無かった値の行への枝の追加や、共通文や注釈の前置部分の除去で、
タブや末尾の空白の読みが変わる図は本文を保ちます。
構造の描画と値の綴りを分けるためです。

[fixture: treeview/tabs/tabs-mixed]

[fixture: treeview/tabs/tabs-output]

[fixture: treeview/tabs/tabs-equal-count]

[corpus fixture: treeview/box-tab-quoted]

[corpus fixture: treeview/box-tab-name]

[corpus fixture: treeview/box-branchless-tab-preserved]

[fixture: treeview/tabs/value-tab]

[fixture: treeview/tabs/branch-tab]

[corpus fixture: treeview/box-only-branch-content-tab]

[corpus fixture: treeview/space-indent-nbsp]

入力（エスケープ表記）: `"treeView-beta\na\n\t\u2514\u2500 b\tc\n"`

出力
([tabs/branch-tab-output.mmd](../tests/fixtures/treeview/tabs/branch-tab-output.mmd)):

```mmd
treeView-beta
a
└── b	c
```

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[corpus fixture: treeview/box-tab-quoted]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/modes/box-redraw-indent-kept-mode]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Statements one per line

どちらのモードでも普通のノードは原順で行を分け、
AST の `children` から親子を読みます。
字下げモードで引用符付きの 2 つの根ノードを入れ替えると、図が変わります。
罫線モードで同じ物理行にある引用符付きの 2 つの兄弟ノードを入れ替えると、
図が変わります。
罫線モードでは、同じ物理行の複数の引用ノードもその森から枝を描き直します。
誤解を招く同じ行の配置を保たず、見た目の親子を読みと一致させるためです。
裸名の中の引用らしい文字は名前に残します。
固定された原文の行の境界や、値のタブ、末尾、
新しく露出する先頭の Unicode 空白が安全な行分けを妨げる図は、
枝の前置部分に従って本文を保ちます。

行が自分の `;` を持ち、ノードだけを持つときは、
ノードごとに行を分けても行の規則が同じ `;` を無視するなら、
ほかの行と同じように分けます。
2 つのノードの間で、閉じたディレクティブの後にある、行の規則が無視する `;` は、
それが行でただ 1 つの `;` なら省き、ノードを行に分けます。
mermaid.js はその `;` を落とし、
ディレクティブの後にそれを残した分けた形は違って描かれるためです。
複数のノードがある行の最後のノードに接する `;` は、それ自身がノードで、
接しているノードの行に残ります。
`"a" "b";` は `"a"` と `"b";` に分けます。
`;` だけのノードがほかの場所にある行と、
ディレクティブを除くと名前が `;` と空白かタブで始まる行は、分けません。
単独の `;` は自分の行のノードになるためです。
mermaid.js が無視する `;` の後に U+2028 か U+2029 がある行も分けません。
分岐の罫線文字がない木では、`;` の後に、同じ行か後の行で、
字下げのないノードが続くときも、`"a" "b";` の行を分けません。
mermaid.js は `;` を字下げのないノードとして読むため、そのようなノードは、
字下げを付けて印字すると `;` の子になります。

[fixture: treeview/statements-one-per-line/review159-box-quoted-line-rule-semicolon]
[fixture: treeview/semicolons/box-rows-split]
[fixture: treeview/semicolons/box-rows-split-after-a-directive-line]
[fixture: treeview/semicolons/box-rows-split-with-a-directive-in-a-name]
[fixture: treeview/semicolons/box-rows-split-before-a-name-that-starts-with-a-semicolon]
[fixture: treeview/semicolons/rows-split-at-an-ignored-semicolon-after-a-directive]
[fixture: treeview/semicolons/rows-split-before-a-semicolon-node]
[fixture: treeview/semicolons/indented-rows-split-before-a-semicolon-node]
[fixture: treeview/semicolons/indented-rows-kept-before-an-unindented-node]
[corpus fixture: treeview/tail-class-semicolon]
[fixture: treeview/semicolons/rows-kept-with-a-semicolon-node-apart]
[fixture: treeview/semicolons/rows-split-with-a-directive-between]
[fixture: treeview/semicolons/rows-kept-before-a-semicolon-name-with-a-directive]
[test: treeview/semicolons/rows-kept-with-a-separator-after-an-ignored-semicolon]
[fixture: treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

分岐の罫線文字がある木では、前のノードの行に残る `;` には分岐を付けず、
ほかのノードの分岐は、その `;` がないものとして描きます。
`└─ "a" "b";` は `├── "a"` と `└── "b";` に印字します。
mermaid.js がその `;` の子として読むノードは、その行の 1 段下に置きます。

[fixture: treeview/semicolons/box-rows-split-without-a-root]
[fixture: treeview/semicolons/box-rows-split-with-children-of-a-semicolon]

1 行で書いた説明ブロックの後ろに続くノードで、ブロックの後ろに罫線の文字（`─`、
`━`、`│`、`┃`、`└`、`┗`、`├`、`┣`）があるものは、その行に残し、
ブロックは波括弧のままにします。
mermaid.js はブロックの行ではこれらの文字を見ず、
別の行に移すと枝として読むためです。
`accDescr {d}"a├── b"` の名前 `a├── b` は `b"` になります。

[fixture: treeview/statements-one-per-line/box-character-after-description-block-kept]
[fixture:
treeview/statements-one-per-line/box-character-after-description-block-in-box-drawing-kept]
[fixture:
treeview/statements-one-per-line/box-character-after-description-block-semicolon-kept]

[fixture: treeview/statements-one-per-line/review159-box-quoted-two]

[fixture: treeview/statements-one-per-line/review159-box-quoted-three]

[fixture: treeview/statements-one-per-line/review159-box-quoted-wide-gap]

[fixture: treeview/statements-one-per-line/review159-box-quoted-class]

[fixture: treeview/statements-one-per-line/review159-box-quoted-forest]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unbranched-root]

[fixture: treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-box-quoted-directive-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unselected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-comment-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-line]

[test: treeview/statements-one-per-line/review159-box-quoted-ls]

[test: treeview/statements-one-per-line/review159-box-quoted-ps]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-block]

[test: treeview/tabs/review159-box-multiple-value-tab-retained]

[test: treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained]

[fixture: treeview/statements-one-per-line/adjacent-quoted]

[fixture: treeview/statements-one-per-line/spaced-quoted]

[fixture: treeview/statements-one-per-line/quoted-bare]

[fixture: treeview/statements-one-per-line/icon-suffix-node]

[fixture: treeview/statements-one-per-line/bare-own-quotes]

[fixture: treeview/statements-one-per-line/class-suffix-quoted-node]

[fixture: treeview/statements-one-per-line/class-suffix-punctuation-node]

[corpus fixture: treeview/gram-inline-bare]

[corpus fixture: treeview/annotation-icon-suffix]

[corpus fixture: treeview/annotation-class-punctuation]

[corpus fixture: treeview/gram-inline-quoted]

罫線モードで同じ行のノードを分けるとき、間のディレクティブは、
次のノードの行の直前に、ディレクティブだけの行として第 1 列に置きます。
次のノードが裸名や枝のない根の場合も、3 つ以上のノードを分ける各箇所も同じです。
ディレクティブを枝の外に置き、見た目のずれを防いで、
後の整形でも木を描き直せるようにします。

[fixture: treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-split-directive-quoted-bare]

[fixture: treeview/statements-one-per-line/review159-split-directive-bare-quoted]

[fixture: treeview/statements-one-per-line/review159-split-directive-three-nodes]

[fixture: treeview/statements-one-per-line/review159-split-directive-deep]

[fixture: treeview/statements-one-per-line/review159-split-directive-redraw-again]

[test: treeview split directives remain redrawable]

入力（エスケープ表記）:
`"treeView-beta\nroot\n├── \"a\" %%{x}%% \"b\"\n└── c\n"`

出力
([statements-one-per-line/review159-box-quoted-inline-directive-output.mmd](../tests/fixtures/treeview/statements-one-per-line/review159-box-quoted-inline-directive-output.mmd)):

```mmd
treeView-beta
root
├── "a"
%%{x}%%
└── "b"
    └── c
```

複数のディレクティブは原順を保ちます。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、
SVG が変わります。
並びの両側の空白の有無によらず同じ配置にし、
ディレクティブの内部の改行は内部に残します。
この行分けで作るディレクティブだけの行では、
ディレクティブ間の空白とタブを消します。
ディレクティブの間に空白を置いた形は、対象にする版の一部が拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ディレクティブが両側の単位に接しているときは、mermaid.js は、
ディレクティブの後の単位を最上位に置きます（`root`、`├── "a"%%{x}%%"b"`、
`└── c` では、ノード `b` は最上位のノードで、子 `c` を持ちます）。
そのため、ディレクティブの後の単位は前置部分なしで置きます。
前置部分を付けると `b` が `root` の下に入り、Db も図も変わります。

[fixture: treeview/statements-one-per-line/review159-split-directives-touching]

[fixture: treeview/statements-one-per-line/touching-directives-between-rows-stay-touching]

[fixture: treeview/statements-one-per-line/review159-split-directives-spaced]

[fixture: treeview/statements-one-per-line/review159-split-directives-three]

[test: treeview/statements-one-per-line/review159-split-directives-tab]

[fixture: treeview/statements-one-per-line/review159-split-directive-touching]

[fixture: treeview/statements-one-per-line/review159-split-directive-left-space]

[fixture: treeview/statements-one-per-line/review159-split-directive-right-space]

[fixture: treeview/statements-one-per-line/review159-split-directive-multiline]

既にあるディレクティブだけの行、コメント行と空行は、
分けた箇所の隙間の配置を保ちます。
共通の前置の文に空の説明ブロックがあっても、
このディレクティブの配置は変わりません。

[fixture: treeview/statements-one-per-line/review159-split-directive-own-line]

[fixture: treeview/statements-one-per-line/review159-split-directive-comment-line]

[fixture: treeview/statements-one-per-line/review159-split-directives-comment-line]

[fixture: treeview/statements-one-per-line/review159-split-directive-empty-line]

[fixture: treeview/statements-one-per-line/review159-split-directives-empty-line]

[fixture: treeview/statements-one-per-line/review159-split-directive-empty-block]

[fixture: treeview/statements-one-per-line/review159-split-directives-empty-block]

選ばれる、または選ばれないセミコロンと、
安全に分けられない LS・PS で始まる値には、既存の本文保持の条件を適用します。
値が持つコメント領域はその値に保ち、
その前でノードの間から移すディレクティブは独立した行に置きます。
字下げモードでは、前置のディレクティブをノードとともに置く既存の配置を保ちます。
整形が分ける単位の隙間にある閉じたディレクティブは、どちらのモードでも、
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
のとおり、第 1 列の単独の行に置きます。
次の単位の前置部分には接しては置きません。
罫線モードでは、前置部分がディレクティブをまたぐと、
[Branch prefixes](#branch-prefixes) により本文全体が書かれたまま残り、
以後の整形で木が描き直されなくなるからです。
ディレクティブと前置部分の間に空白を置くと、mermaid.js は別の図を描きます。
その隙間の後ろに閉じていないディレクティブがあると、
それは続くテキストを取り込みます。
字下げモードでは、ディレクティブを次の単位の行の始まりに、その深さで印字します。
罫線モードでは、ディレクティブだけの行に接して並べます。
間の空白が次の単位の枝を字下げするためです。

[fixture: treeview/statements-one-per-line/directive-before-an-unclosed-one-moves-with-the-node]

[fixture: treeview/statements-one-per-line/box-directive-before-an-unclosed-one-touches]
[fixture: treeview/statements-one-per-line/box-directive-before-an-unclosed-one-and-a-carried-run]
[fixture: treeview/statements-one-per-line/touching-directives-before-an-unclosed-one-stay-touching]
[fixture: treeview/statements-one-per-line/box-touching-directives-before-an-unclosed-one-stay-touching]

[fixture: treeview/statements-one-per-line/review159-split-directive-selected-semicolon]

[fixture: treeview/statements-one-per-line/review159-split-directives-selected-semicolon]

[fixture: treeview/statements-one-per-line/review159-split-directive-unselected-semicolon]

[fixture: treeview/statements-one-per-line/review159-split-directives-unselected-semicolon]

[test: treeview/statements-one-per-line/review159-split-directive-ls]

[test: treeview/statements-one-per-line/review159-split-directives-ls]

[test: treeview/statements-one-per-line/review159-split-directive-ps]

[test: treeview/statements-one-per-line/review159-split-directives-ps]

[test: treeview/statements-one-per-line/review159-split-directive-region-ls]

[test: treeview/statements-one-per-line/review159-split-directives-region-ls]

[test: treeview/statements-one-per-line/review159-split-directive-region-ps]

[test: treeview/statements-one-per-line/review159-split-directives-region-ps]

[fixture: treeview/statements-one-per-line/review159-split-directive-indent-control]
[fixture: treeview/statements-one-per-line/directive-split-indent-right-space]
[fixture: treeview/statements-one-per-line/directive-split-indent-left-space]

入力（エスケープ表記）: `"treeView-beta\n\"A\"\"B\"'C'\n"`

出力
([statements-one-per-line/adjacent-quoted-output.mmd](../tests/fixtures/treeview/statements-one-per-line/adjacent-quoted-output.mmd)):

```mmd
treeView-beta
  "A"
  "B"
  "C"
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[corpus fixture: treeview/box-tail-collision-unselected-semicolon]

[fixture: treeview/semicolons/protected-row-body]

罫線の文字がないとき、空白とタブ以外の空白文字（U+2028、U+2029、
ノーブレークスペースなど、
`String.prototype.trim` が取り除く文字）で始まるノードは、
同じ行のほかのノードの後にあり、その空白の後に、空白、改行、
ディレクティブだけを挟んでコメントが続くとき、その行に残します。
そのとき、本文は書かれたまま印字します。
mermaid.js は、その空白か、その空白と後ろの `%%` を名前にするノードを、
そこに描きます。
その空白だけを 1 行に置くと、空白はコメント行のものになり、
ノードは描かれません。
コメント行は、`%%` の前の空白と改行を一緒に取るからです。
行の末尾にあって次がディレクティブのときと、後ろにコメントがないときは、
ほかのノードと同じく、前のノードから分けます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
それぞれのノードを独立した行に置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文)が、
文をそれぞれ自分の行に置くのと同じです。

[test: treeview/statements-one-per-line/separator-node-before-comment-ls]

[test: treeview/statements-one-per-line/separator-node-before-comment-ps]

[test: treeview/statements-one-per-line/separator-node-at-line-end]

[test: treeview/statements-one-per-line/whitespace-node-before-comment-no-break-space]

[test: treeview/statements-one-per-line/whitespace-node-before-comment-ideographic-space]

[test: treeview/statements-one-per-line/whitespace-node-at-line-end-before-comment-line]

[test: treeview/statements-one-per-line/whitespace-node-at-line-end-before-separator-comment-line]

[test: treeview/statements-one-per-line/whitespace-node-at-line-end-before-directive-line]

### Annotation gaps

普通の同じ行の注釈の前は ASCII の空白 1 個にします。
正の前置の隙間が注釈と名前の文字を区別します。
名前の中の空白は保ちます。
付随要素の横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
コメントや隠れた形の横では、普通の隙間の規則を適用せず、
両側が接しているか離れているかを保ちます。
引用符のない名前の中の空白が残るのは、対象にする版の一部が、
これを除くと別の図を描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: treeview/annotation-gaps/annotation-outer]
[fixture: treeview/annotation-gaps/directive-beside-annotation]

[fixture: treeview/annotation-gaps/annotation-quoted]

[fixture: treeview/annotation-gaps/annotation-bare-owned-gap]

[corpus fixture: treeview/directive-icon-parts-parts]

[corpus fixture: treeview/directive-description-start]

[corpus fixture: treeview/directive-class-value-parts]

入力（エスケープ表記）: `"treeView-beta\nR   text   :::hot\n"`

出力
([annotation-gaps/annotation-bare-owned-gap-output.mmd](../tests/fixtures/treeview/annotation-gaps/annotation-bare-owned-gap-output.mmd)):

```mmd
treeView-beta
  R   text :::hot
```

### Repeated annotations

class、icon、description は、上書きと空の代入も含めて全出現を原順に保ちます。
後の class、icon、description の注釈を description の中へ移すと、
図が変わります。

[fixture: treeview/repeated-annotations/repeat-class]

[fixture: treeview/repeated-annotations/repeat-icon]

[fixture: treeview/repeated-annotations/repeat-mixed]

[fixture: treeview/repeated-annotations/repeat-desc]

[fixture: treeview/repeated-annotations/repeat-desc-empty]

[corpus fixture: treeview/annotation-description-repeat-lines]

[corpus fixture: treeview/annotation-description-repeat-empty]

[corpus fixture: treeview/db-repeat-class]

[corpus fixture: treeview/db-repeat-icon]

入力（エスケープ表記）: `"treeView-beta\nR :::first :::last\n"`

出力
([repeated-annotations/repeat-class-output.mmd](../tests/fixtures/treeview/repeated-annotations/repeat-class-output.mmd)):

```mmd
treeView-beta
  R :::first :::last
```

### Annotation lines

字下げモードの別行の注釈は、前にあるのが空白だけで、
それより前に description がなく、
ノードの名前から注釈までを 1 行にしても mermaid.js が無視する `;`
が変わらないときは、空白 1 個を挟んで所有ノードの行へ寄せます。
`root` の次の行の `:::c` は `root :::c` と印字します。
罫線モードがノードと注釈を印字する形です。
それ以外の別行の注釈は、その行を保ち、正の前置空白を残して所有ノードに揃えます。
その後の注釈は、同じ条件で、その行へ寄せます。
`;` の条件は、ここでもノードの名前から読みます。
そのため、ノード `"style"` では、`:::a` の後の `## x:#y;` は自分の行に残ります。
別行にある根の注釈は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
持ち主の根と同じく見出しより 1 段深く置きます。
Prettier がブロックの中の行を同じ段に印字する形です。

[fixture: treeview/annotation-lines/later-annotations-joined]
[fixture: treeview/annotation-lines/later-class-after-a-comment-kept]
[fixture: treeview/annotation-lines/later-annotation-kept-under-the-line-rule]
[fixture: treeview/annotation-lines/later-annotations-joined-after-a-kept-one]
[fixture: treeview/annotation-lines/later-annotation-after-a-kept-one-under-the-line-rule]

罫線モードの枝付き注釈は、所有ノードの行へ、原順で空白 1 個を挟んで寄せます。
ただし、前に description が無く、間にコメント、ディレクティブ、
選ばれるセミコロンやコメント領域が無い場合だけです。
それ以外の場合は、本文全体を保ちます。
寄せることで値の枝が露出する、値のタブの読みが変わる、
モードを選ぶ装飾の無い文章で罫線モードが失われる場合も含みます。
既存の `##` の説明の後へ注釈を寄せると、説明のテキストとして読まれます。
注釈とノードの間のコメントも、その位置を保つ必要があります。
コメント領域や除かれたディレクティブの後の物理行から始まる注釈は、
前置の空白を所有ノードの名前の列に揃え、最低でも空白 1 つを残します。
物理 LF が論理行から消えても、class、icon、
description の印を名前の続きではなく注釈として読むために、正の幅が必要です。
罫線の図で、実際に別の論理行にある字下げだけの注釈は拒否されます。
結合すると、存在しない子を示す枝がなくなります。
罫線の図で注釈を別行に置くには枝が必要ですが、注釈は子ノードを増やしません。
枝を縦の案内線に置き換えると、縦線が別ノードになります。
class、icon と description の反復はすべて残します。
同じノードの枝付きの 2 つの class 注釈を入れ替えると、SVG が変わります。
同じノードの枝付きの 2 つの description 注釈を入れ替えると、図が変わります。

[test: treeview/annotation-lines/empty-description-after-unrelated-region-ls]

[test: treeview/annotation-lines/empty-description-after-unrelated-region-ps]

[test: treeview/annotation-lines/review159-region-line-rule-semicolon]

[test: treeview/annotation-lines/review159-region-class-ls-four]

[test: treeview/annotation-lines/review159-region-class-ps-four]

[test: treeview/annotation-lines/review159-region-class-ls-one]

[test: treeview/annotation-lines/review159-region-class-ps-one]

[test: treeview/annotation-lines/review159-region-class-ls-tab]

[test: treeview/annotation-lines/review159-region-class-ps-tab]

[test: treeview/annotation-lines/review159-region-icon-ls-four]

[test: treeview/annotation-lines/review159-region-icon-ps-four]

[test: treeview/annotation-lines/review159-region-icon-ls-one]

[test: treeview/annotation-lines/review159-region-icon-ps-one]

[test: treeview/annotation-lines/review159-region-icon-ls-tab]

[test: treeview/annotation-lines/review159-region-icon-ps-tab]

[test: treeview/annotation-lines/review159-region-description-ls-four]

[test: treeview/annotation-lines/review159-region-description-ps-four]

[test: treeview/annotation-lines/review159-region-description-ls-one]

[test: treeview/annotation-lines/review159-region-description-ps-one]

[test: treeview/annotation-lines/review159-region-description-ls-tab]

[test: treeview/annotation-lines/review159-region-description-ps-tab]

[test: treeview/annotation-lines/review159-region-unbranched-root-class-ls]

[test: treeview/annotation-lines/review159-region-unbranched-root-icon-ps]

[test: treeview/annotation-lines/review159-region-unbranched-root-description-ls]

[test: treeview/annotation-lines/review159-region-forest-class-ps]

[test: treeview/annotation-lines/review159-region-forest-icon-ls]

[test: treeview/annotation-lines/review159-region-forest-description-ps]

[test: treeview/annotation-lines/review159-region-unprefixed-quoted-ls]

[test: treeview/annotation-lines/review159-region-quoted-class-ls]

[test: treeview/annotation-lines/review159-region-quoted-icon-ps]

[test: treeview/annotation-lines/review159-region-quoted-description-ls]

[test: treeview/annotation-lines/review159-region-repeated-classes-ps]

[test: treeview/annotation-lines/review159-region-directive-inline]

[test: treeview/annotation-lines/review159-region-protected-semicolon]

[test: treeview/annotation-lines/review159-region-unselected-semicolon]

[test: treeview/annotation-lines/review159-region-empty-block]

[test: treeview/annotation-lines/review159-region-value-prefix-and-protected-row]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ls]

[test: treeview/annotation-lines/box-redraw-comment-region-prefix-ps]

[fixture: treeview/annotation-lines/later-class-keep]

[fixture: treeview/annotation-lines/later-icon-keep]

[fixture: treeview/annotation-lines/later-description-keep]

[corpus fixture: treeview/ast-annotation-prefixes]

[corpus fixture: treeview/annotation-comment-gap]

[fixture: treeview/annotation-lines/later-class-align-to-owner]

[fixture: treeview/annotation-lines/later-class-after-multiline]

[fixture: treeview/annotation-lines/annotation-comment-gap-aligned]

[fixture: treeview/annotation-lines/after-multiline]

[fixture: treeview/annotation-lines/comment-boundary]

[corpus fixture: treeview/box-annotation-prefix]

入力（エスケープ表記）: `"treeView-beta\n\"head\n tail\"\n    :::X\n"`

出力
([annotation-lines/after-multiline-output.mmd](../tests/fixtures/treeview/annotation-lines/after-multiline-output.mmd)):

```mmd
treeView-beta
  "head
 tail" :::X
```

[fixture: treeview/annotation-lines/box-redraw-repeat-prefixed-annotations-kept]

[fixture: treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[corpus fixture: treeview/box-annotation-prefix]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[test: treeview/annotation-lines/box-redraw-join-description-ls]

[test: treeview/annotation-lines/box-redraw-join-description-ps]

[fixture: treeview/annotation-lines/box-redraw-joining-would-expose-value-branch]

[fixture: treeview/annotation-lines/box-redraw-joining-would-drop-mode]

[fixture: treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture: treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/box-decoration-annotation-gap]

[fixture: treeview/annotation-lines/box-redraw-vertical-is-a-node]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

### Annotation components

普通の class の部品は `:::Name`、icon は `icon(reference)` に詰めます。
`icon()` と `icon(:file)` も同様で、名前の綴りは保ちます。
`:::` は隣の 1 つの名前を修飾するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおり、間に空白を置きません。
印後を詰めると class がまとまり、icon の内側の空白は文法にありません。
名前と部品の間、または 2 つの部品の間のディレクティブは、
[Directives](#directives) のとおりに置きます。

[fixture: treeview/annotation-components/class-post-marker]

[fixture: treeview/annotation-components/class-one-char]

[fixture: treeview/annotation-components/class-hyphen-case]

[fixture: treeview/annotation-components/icon-empty]

[fixture: treeview/annotation-components/icon-leading-colon]

[corpus fixture: treeview/directive-class-value-parts]

[corpus fixture: treeview/directive-icon-parts-parts]

[fixture: treeview/annotation-components/icon-marker-directive]

[fixture: treeview/annotation-components/class-directive]

[fixture: treeview/annotation-components/icon-directive]

[fixture: treeview/annotation-components/directive-between-components]

[corpus fixture: treeview/icon-word-open-semicolon]

[corpus fixture: treeview/icon-name-close-semicolon]

[corpus fixture: treeview/icon-name-close-directive]

入力（エスケープ表記）: `"treeView-beta\nentry :::%%{wrap}%%  X\n"`

出力
([annotation-components/class-directive-output.mmd](../tests/fixtures/treeview/annotation-components/class-directive-output.mmd)):

```mmd
treeView-beta
  entry :::%%{wrap}%%X
```

### Descriptions

`##` と description のテキストの間には、元の空白とタブがいくつあっても、
なくても、空白 1 つを置きます。
mermaid.js が description からそれらを取り除いて同じ図を描くので、
`##   text` と `##text` は `## text` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
2 つのものの間の記号の前後に空白 1 つを与え、
ここでは `##` がノードと description の間の記号です。
description の末尾の空白とタブも同じ理由で除きます。
（[行末の空白](#trailing-whitespace)を参照）。
description の残りの原文は、LS・PS、
`%` の文字と注釈らしい文字を含めて丸ごと保ちます。
mermaid.js は description の末尾の空白とタブを除いても、同じ図を描くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行末からそれらを除く形を与えます。
`##` の後の `%` の文字と注釈らしい文字は、
別のコメントや注釈として扱うと図が変わるため、description に残します。
`null` は `null` のままです。
内部の空白の変更は description を変ええます。
`##` の前の隙間は注釈の隙間に従います。

[corpus fixture: treeview/tail-description-comment]
[corpus fixture: treeview/db-description-absorbs-annotations]

[fixture: treeview/descriptions/description-padding]
[fixture: treeview/descriptions/description-touches-marker]

[fixture: treeview/descriptions/description-empty]

[fixture: treeview/descriptions/description-space-only]

[fixture: treeview/descriptions/description-marker-text]

[corpus fixture: treeview/text-description-ls]

[corpus fixture: treeview/config-security-level-other]

[corpus fixture: treeview/text-description-ps]

[corpus fixture: treeview/tail-description-comment]

[corpus fixture: treeview/directive-description-middle]

入力（エスケープ表記）: `"treeView-beta\nR ##\n"`

出力
([descriptions/description-empty-output.mmd](../tests/fixtures/treeview/descriptions/description-empty-output.mmd)):

```mmd
treeView-beta
  R ##
```

### Names

裸名と `StringLiteral` の原文の範囲を丸ごと保ちます。
空名、バックスラッシュ、内部の空白、引用符の中の空白、HTML と文字参照の綴り、
ディレクトリのスラッシュを含みます。
空の引用名、バックスラッシュ、HTML と文字参照の綴りは、
除いたり書き換えたりすると図が変わるので、名前に残します。
引用符の中の空白は、書かれたまま残します。
数える版の一部が、空白をそろえた形を違うように描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を見てください。
裸名の末尾のスラッシュはディレクトリを選ぶので、除くとファイルに変わります。
裸名の行末の空白とタブは、mermaid.js がすでに取り除いて同じ図を描くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、それらを除く形を与えます。
行末にある裸名の末尾の空白とタブだけを除きます。
（[行末の空白](#trailing-whitespace)を参照）。
裸名では、`A B` ではなく `A   B` を保ちます。
対象にする版のうち一部が、
両方を異なる図に描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`'` で囲んだ文字列は `"` で囲んで印字しますが、内容に `'`、`"`、改行、U+2028、
U+2029、バッククォート、`#`、`<` が含まれる場合は書かれたままにします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
余白のある裸のディレクトリを引用すると名前と種類が変わりえます。
引用符で囲んだ名前は、引用符を残します。
対象にする版に、引用符で囲んだ名前だけを読むものがあるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: treeview/db-empty-names]
[corpus fixture: treeview/db-quote-conversion]
[corpus fixture: treeview/db-quoted-space]
[corpus fixture: treeview/html-double] [corpus fixture: treeview/entity-double]
[corpus fixture: treeview/db-directory-trailing-space]

[fixture: treeview/names/quoted-name-kept]
[fixture: treeview/names/single-quote-sensitive-kept]
[fixture: treeview/names/name-quote-tail]
[fixture: treeview/names/name-bare-tail]
[fixture: treeview/names/name-bare-internal]

[fixture: treeview/names/name-quote-tail]

[fixture: treeview/names/name-single]

[fixture: treeview/names/name-escape]

[fixture: treeview/names/name-empty]

[corpus fixture: treeview/html-double]

[corpus fixture: treeview/entity-double]

[corpus fixture: treeview/entity-bare]

[corpus fixture: treeview/html-bare]

[corpus fixture: treeview/db-directory-trailing-space]

入力（エスケープ表記）: `"treeView-beta\nA   B\n"`

出力
([names/name-bare-internal-output.mmd](../tests/fixtures/treeview/names/name-bare-internal-output.mmd)):

```mmd
treeView-beta
  A   B
```

### Multiline values

引用名の継続列、内部の空行、LS・PS と内包する罫線の綴りを保ちます。
ノードの最初の行だけに予定した描画を加えます。
新しい外側の枝と、保った値内の前置部分を原順に見て、最初の正の枝列を求めます。
値内の `4 * (round(column / width) + 1)` が変わる図は本文を保ちます。
外側の枝の幅を空白 6 つから 4 つに変えると、対象にする版の一部で図が変わります。
原文の範囲を固定するだけでは、その字下げを外側の幅の変化から守れません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: treeview/multiline-values/multiline-keep]

[fixture: treeview/multiline-values/multiline-blank]

[test: treeview/multiline-values/ls-value]

[test: treeview/multiline-values/ps-value]

[corpus fixture: treeview/box-multiline-quoted]

[corpus fixture: treeview/box-multiline-name-tail-trim]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[corpus fixture: treeview/box-trim-string-closing-quote]

入力（エスケープ表記）: `"treeView-beta\n'first\n\n last'\n"`

出力
([multiline-values/multiline-blank-output.mmd](../tests/fixtures/treeview/multiline-values/multiline-blank-output.mmd)):

```mmd
treeView-beta
  'first

 last'
```

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture: treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

### Title

共通文は最初のノードの前で原順に保ちます。
最初のノードの前で 2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシブルなテキストが変わります。
共有の `title value` を使い、外側の共通の空白だけを除きます。
`null` と空白だけの値は引用符なしの `title` とします。
テキストの中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
テキストの後にディレクティブだけが続くときは、
空白かタブが前にあるディレクティブごとに空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`title T  %%{x}%%  ` は `title T %%{x}%%` と、
`title T  %%{x}%%  %%{y}%%  ` は `title T %%{x}%% %%{y}%%` と印字します。
最後のディレクティブの後のコメントは、
間に空白かタブがあれば空白 1 つの後に置きます。
`title T  %%{x}%%  %% c` は `title T %%{x}%% %% c` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
最後のディレクティブに接するコメントの前にも、この空白を置きます。
`title T  %%{x}%%%% c` は `title T %%{x}%% %% c` と印字します。
間にある空白は、
後の 2 番目の表のとおりに印字します（改行しない空白があるときは、
行は書かれたまま残ります。`T %%{x}%%\u00a0%% c`）。
ディレクティブのある title のほかの形と、
`accTitle:` と `accDescr:`
の行の形（[Accessibility lines](#accessibility-lines)を参照）は、
次の表のとおりに印字します。
`%%{x}%%` と `%%{y}%%` はディレクティブ、`\u00a0` は改行しない空白で、
そのほかの `\u` の形はその番号の文字です。

| キーワードの後に書かれた形 | `title `                | `accTitle: `            | `accDescr: `            |
| -------------------------- | ----------------------- | ----------------------- | ----------------------- |
| `T  %%{x}%%  `             | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T  %%{x}%%  %%{y}%%  `    | `T %%{x}%% %%{y}%%`     | `T %%{x}%% %%{y}%%`     | `T %%{x}%% %%{y}%%`     |
| `T  %%{x}%%  %% c`         | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T  %%{x}%%%% c`           | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T %%{x}%%  U  %%{y}%%  `  | `T %%{x}%%  U  %%{y}%%` | `T %%{x}%%  U  %%{y}%%` | `T %%{x}%%  U  %%{y}%%` |
| `T %%{x}%% U  `            | `T %%{x}%% U`           | `T %%{x}%% U`           | `T %%{x}%% U`           |
| `T %%{x}%%\u00a0`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u3000`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u2003`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u0085`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u2028`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u2029`          | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%;`               | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\t`              | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u00a0%%{x}%%`           | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2028%%{x}%%`           | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2028%%{x}%%  `         | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2029%%{x}%%  `         | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u0085%%{x}%%  `         | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       |
| `T\u3000%%{x}%%`           | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2003%%{x}%%`           | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u2029%%{x}%%`           | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\u0085%%{x}%%`           | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       | `T\u0085 %%{x}%%`       |
| `T %%{x}%%\u00a0%% c`      | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\u3000%% c`      | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `T %%{x}%%\t%% c`          | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T %%{x}%%  %% c`          | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        | `T %%{x}%% %% c`        |
| `T\t%%{x}%%`               | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `T\t%%{x}%%\t`             | `T %%{x}%%`             | `T %%{x}%%`             | `T %%{x}%%`             |
| `%%{x}%%  T  `             | `%%{x}%% T`             | `%%{x}%% T`             | `%%{x}%% T`             |
| `%%{x}%% T`                | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `%%{x}%%\tT`               | `%%{x}%% T`             | `%%{x}%% T`             | `%%{x}%% T`             |
| `%%{x}%%\u00a0T`           | `%%{x}%% T`             | 書かれたまま            | 書かれたまま            |
| `%%{x}%%\u3000T`           | `%%{x}%% T`             | 書かれたまま            | 書かれたまま            |
| `%%{x}%%\u2003T`           | `%%{x}%% T`             | 書かれたまま            | 書かれたまま            |
| `%%{x}%%  T\u00a0`         | `%%{x}%% T`             | `%%{x}%% T\u00a0`       | `%%{x}%% T\u00a0`       |
| `%%{x}%%\u2028T`           | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `%%{x}%%\u2029T`           | 書かれたまま            | 書かれたまま            | 書かれたまま            |
| `%%{x}%%\u0085T`           | `%%{x}%% \u0085T`       | `%%{x}%% \u0085T`       | `%%{x}%% \u0085T`       |
| `%%{x}%%  T\u2028`         | `%%{x}%% T`             | `%%{x}%% T\u2028`       | `%%{x}%% T\u2028`       |
| `%%{x}%%  T\u0085`         | `%%{x}%% T\u0085`       | `%%{x}%% T\u0085`       | `%%{x}%% T\u0085`       |
| `%%{x}%%  %%{y}%%  T  `    | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  %%{y}%%  T`      | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%%%{y}%%  T  `      | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  %%{y}%%T  `      | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%% %%{y}%%T`         | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%%%{y}%%T`          | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     | `%%{x}%% %%{y}%% T`     |
| `%%{x}%%  `                | `%%{x}%%`               | `%%{x}%%`               | `%%{x}%%`               |
| `%%{x}%%\t`                | `%%{x}%%`               | `%%{x}%%`               | `%%{x}%%`               |
| `%%{x}%%  %%{y}%%  `       | `%%{x}%%  %%{y}%%`      | `%%{x}%%  %%{y}%%`      | `%%{x}%%  %%{y}%%`      |

テキストの後では、最後のディレクティブの後のタブは空白と同じように除き、U+00A0、
U+3000、U+2003、U+0085、U+2028、U+2029、`;`、
テキストは残します（`T %%{x}%%\u00a0` は書かれたままです。
テキストの後のディレクティブの後にテキストが続く `T %%{x}%%  U  %%{y}%%  ` は、
末尾の空白だけを除きます）。
最後のディレクティブの前の空白は、後の 2 番目の表のとおりに印字します。
ディレクティブで始まり、その後にテキストが続く title は、
ディレクティブの後を空白 1 つで印字し、末尾の空白文字を除きます。
ただし、ディレクティブの後の U+2028 と U+2029 と、末尾の U+0085 は残り、
ディレクティブの後の U+0085 は、その前に空白 1 つを置きます。
`accTitle:` と `accDescr:` の行も、
そこではディレクティブの後を空白 1 つにします。
ただし、ディレクティブの後のノーブレークスペース、U+3000、U+2003 は、
書かれたままにします。
行末のスペースとタブは除き、末尾のほかの文字は、ノーブレークスペース、U+3000、
U+2028、U+0085 のどれも残します。
ディレクティブ 2 つで始まり、その後にテキストが続く title とこれらの行は、
2 つの間と 2 つ目の後ろに空白を 1 つずつ置き、2 つが接していてもいなくても、
行末のスペースとタブを除きます（`title %%{x}%%%%{y}%%  T  ` は
`title %%{x}%% %%{y}%% T` と印字します）。
ディレクティブは、キーワードとテキストの間のブロックコメントで、Prettier は、
2 つのものの間のブロックコメントの両側に空白を 1 つずつ印字します。
詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください。
ディレクティブと空白かタブだけの title は、
ディレクティブの間の空白を書かれたままにし、末尾の空白を除きます。

[fixture: title/title-directives-end-blanks-dropped]
[test: treeview/title/directive-end-two-spaces]
[test: treeview/title/directive-end-tab]
[test: treeview/title/directive-end-comment]
[test: treeview/title/directive-end-two-directives]
[test: treeview/title/directive-end-u00a0]
[test: treeview/title/directive-end-u3000]
[test: treeview/title/directive-end-u2003]
[test: treeview/title/directive-end-u2028]
[test: treeview/title/directive-end-u2029]
[test: treeview/title/directive-end-u0085]
[test: treeview/title/directive-end-semicolon]
[test: treeview/title/directive-end-text-touching]
[test: treeview/title/directive-end-text-after-space]
[test: treeview/title/directive-only-two-spaces-kept]
[test: treeview/title/directive-only-tab-kept]
[test: treeview/title/directives-u3000-between-kept]
[test: treeview/title/directive-u3000-trailing-spaces-kept]
[test: treeview/title/directive-then-text-gap-kept]
[test: treeview/title/directive-end-comment-touching]
[test: treeview/title/directive-leading-then-text-spaces]
[test: treeview/title/directive-leading-then-text-space]
[test: treeview/title/directive-text-between-directives-kept]
[test: treeview: the whitespace beside a directive in a title]
[test: treeview: the whitespace beside a directive in an accTitle line]
[test: treeview: the whitespace beside a directive in an accDescr line]
[test: treeview: each whitespace character before the last directive of a title and of an accessibility line]

title、`accTitle:`、`accDescr:` の行で、最後のディレクティブの前の空白は、
ディレクティブの後ろに何が続くかによって、同じように次の表のとおりに印字します。
`{w}` は、テキスト `T` と最後のディレクティブの間に書かれた空白で、
最後の行ではディレクティブとコメントの間に書かれた空白です。
列はその空白の文字で、タブ、
空白でもタブでも行区切りでもない空白文字（改行しない空白、U+000B、U+000C、
U+1680、U+2000〜U+200A、U+202F、U+205F、U+3000、U+FEFF）、U+2028 と U+2029、
仕様の空白ではない U+0085 です。

| キーワードの後に書かれた形 | タブ                | 改行しない空白など | U+2028、U+2029     | U+0085                    |
| -------------------------- | ------------------- | ------------------ | ------------------ | ------------------------- |
| `T{w}%%{x}%%`              | `T %%{x}%%`         | `T %%{x}%%`        | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%  `            | `T %%{x}%%`         | `T %%{x}%%`        | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%\t`            | `T %%{x}%%`         | `T %%{x}%%`        | `T %%{x}%%`        | `T\u0085 %%{x}%%`         |
| `T{w}%%{x}%%%% c`          | `T %%{x}%% %% c`    | `T %%{x}%% %% c`   | 書かれたまま       | `T\u0085%%{x}%% %% c`     |
| `T{w}%%{x}%% %% c`         | `T %%{x}%% %% c`    | 書かれたまま       | 書かれたまま       | 書かれたまま              |
| `T{w}%%{x}%%%%{y}%%`       | `T %%{x}%%%%{y}%%`  | `T %%{x}%%%%{y}%%` | `T %%{x}%%%%{y}%%` | `T\u0085 %%{x}%%%%{y}%%`  |
| `T{w}%%{x}%% %%{y}%%`      | `T %%{x}%% %%{y}%%` | 書かれたまま       | 書かれたまま       | `T\u0085 %%{x}%% %%{y}%%` |
| `T{w}%%{x}%%;`             | 書かれたまま        | 書かれたまま       | 書かれたまま       | 書かれたまま              |
| `T{w}%%{x}%% U`            | 書かれたまま        | 書かれたまま       | 書かれたまま       | 書かれたまま              |
| `T %%{x}%%{w}%% c`         | `T %%{x}%% %% c`    | 書かれたまま       | 書かれたまま       | 書かれたまま              |

最後のディレクティブの前か、それとコメントの間の U+2028 か U+2029 は、
コメントが続くとき、title に続くものの行を終わらせます。
コメント行のすぐ後の行に、ノードのように文字があるときは、
コメントがその行を取り込むので title の後の行は字下げされず、
title は書かれたまま残ります（`title T\u2028%%{x}%%%% c` と、
その下のノードではない `R` の行は、そのまま印字し、`R` は 1 桁目です）。
その行に文字がないとき、つまり空行、空白だけの行、ディレクティブの行、
テキストの終わりのときは、title はその文字の前で終わり、文字の隣の空白は落とし、
文字の後のものは自分の行に印字します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
`title T\u2028%%{x}%%%% c` は `title T` と、次の行の `%%{x}%%%% c` に、
`title T %%{x}%%\u2028%% c` は `title T %%{x}%%` と `%% c` に印字します。
ディレクティブとコメントの間に 2 つ目の U+2028 か U+2029 があれば、
コメントをディレクティブの次の行に置きます（`title T`、U+2028、`%%{x}%%`、
U+2029、`%% c` は、`title T`、`%%{x}%%`、`%% c` の 3 行に印字します）。
その文字の前の U+0085 は空白ではなく、title の行の終わりに残ります。
最初の U+2028 か U+2029 の後ろ、
ディレクティブの外でコメントまでの間の U+0085 は、テキストの文字なので、
U+2028 か U+2029 はテキストの中にあります。
テキストの中の、空白でもタブでもない空白文字は残ります。
詳しくは [木が丸ごと持つテキスト](./printed-form.ja.md#木が丸ごと持つテキスト)
を参照してください。
そのため行は書かれたまま印字します。
ただし、ディレクティブに接するコメントの前には空白 1 つが入ります。
行の後に何もないときは、ディレクティブとコメントの間の連なりを、
連なりの段落のとおりに印字します。
コメント行の後に、間に空白のある 2 つのディレクティブの行があるときは、
その後に文がなければ title を書かれたまま残します。
罫線の形では、文が続くときも残します。
treeView はその行を、自分の行に置くと拒否するためです。

最後のディレクティブが改行か `;` を含むとき（`%%{init: {`、改行、`}}%%`、
または `%%{init: {a;b}}%%`）、表のとおりに印字するのは、
ディレクティブの後ろに何も続かない形と、
コメントか 2 つ目のディレクティブが接する形です。
後ろに空白かタブが続く形と、
空白をはさんでコメントか 2 つ目のディレクティブが続く形は、
ディレクティブの前に何があっても書かれたまま残ります。

最後のディレクティブの前の空白の連なりは、
その中の空白でもタブでもない文字の列に従い、
空白とタブだけの連なりは最初の列に従います。
ただし、
空白でもタブでもない文字がすべて同じ列のものである連なりに限ります（`T`、空白、
改行しない空白、`%%{x}%%%% c` は `T %%{x}%% %% c` と、`T`、空白、U+2028、
`%%{x}%%` は `T %%{x}%%` と印字します）。
空白の後に 2 つ目のディレクティブがある行では、
U+2028 か U+2029 を含む連なりの中の、最初のディレクティブの直前のタブは、
2 つのディレクティブの間の空白と同じく空白 1 つに印字し、
U+2028 と U+2029 は残ります（`T`、U+2028、タブ、`%%{x}%% %%{y}%%` は、`T`、
U+2028、空白、`%%{x}%% %%{y}%%` と印字します）。

タブと、
改行しない空白の列（U+3000 を含む）か U+0085 の列の文字からなる連なりは、
title と `accDescr:` の行では、連なりの中の空白とタブの連なりを、
タブ 1 つが空白 1 つになる所では空白 1 つにして印字します（`T`、タブ、
改行しない空白、`%%{x}%% %% c` は、`T`、空白、改行しない空白、
`%%{x}%% %% c` と印字します）。
`accTitle:` の行では、2 つ以上の空白とタブの連なりと、
ディレクティブの直前の連なりを空白 1 つにします（`T`、タブ、改行しない空白、
`%%{x}%% %% c` は書かれたままで、`T`、改行しない空白、タブ、
`%%{x}%% %% c` は `T`、改行しない空白、空白、`%%{x}%% %% c` と印字します）。
3 つの行のどれでも、ほかの文字の列が空白 1 つを印字する所では、
上の段落が 1 つの列の連なりについて示すとおり連なり全体を空白 1 つにし、
`;` の前とテキストの前では書かれたまま残します。
`accTitle:` の行では、U+0085 の前のタブは残り、後ろのタブは空白 1 つになります。
`accDescr:` の行でタブが U+0085 の前にあるものは、
title と同じに印字します（`accDescr: T`、タブ、U+0085 は `accDescr: T`、空白、
U+0085 と印字します）。
Db にはタブがあり、印字した行には空白がありますが、mermaid.js は同じに描きます。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

最後のディレクティブとコメントの間の、
ディレクティブの前に U+2028 も U+2029 もなく、行の直後に文があるときの、
空白とタブだけの連なりは空白 1 つにして印字し、ほかの空白文字を含む連なりは、
タブがあっても書かれたまま残します（`T`、`%%{x}%%`、タブ、改行しない空白、
`%% c` は変えません）。
後ろに文字のある行が続かないときは、そのような連なりのうち、
U+0085 が後ろにない最初の U+2028 か U+2029 で行が終わります。
その文字は、前の空白とタブと、後ろの空白とともに落とし、
コメントは自分の行に置きます（`title T %%{x}%%`、U+2028、空白 2 つ、`%% c` は、
`title T %%{x}%%` と `%% c` に印字します）。
文字の後に U+0085 があれば、連なりは書かれたまま残します。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[test: treeview: the whitespace before the last directive, with nothing after it]
[test: treeview: the whitespace before the last directive, with spaces after it]
[test: treeview: the whitespace before the last directive, with a tab after it]
[test: treeview: the whitespace before the last directive, with a comment that touches it]
[test: treeview: the whitespace before the last directive, with a comment after a space]
[test: treeview: the whitespace before the last directive, with a second directive that touches it]
[test: treeview: the whitespace before the last directive, with a second directive after a space]
[test: treeview: the whitespace before the last directive, with a semicolon after it]
[test: treeview: the whitespace before the last directive, with text after a space]
[test: treeview: the whitespace between the last directive and a comment]
[test: treeview: a run between the last directive and a comment]
[test: treeview: a run between the last directive and a comment where the line is the last statement of the text]
[test: treeview: a U+2028 or U+2029 before the last directive of a title, with nothing or an empty line after it]
[test: treeview: a U+2028 or U+2029 before the last directive of a title, with a comment line after it]
[test: treeview: a U+2028 or U+2029 before the last directive of a title, with a statement after it, directly or after a comment line]
[test: treeview: a U+2028 or U+2029 before the last directive of a title, with a line of spaces after it, or a line of a directive alone or after a space]
[test: treeview: a U+2028 or U+2029 and a U+0085 around the last directive of a title, with the text ending]
[test: treeview: the whitespace between the last directive and a comment, with a U+2028 or U+2029 before the directive and a statement right after the line]
[test: treeview: the whitespace before the last directive where the line is the last statement of the text]
[test: treeview: a run of whitespace before the last directive follows the column of its characters]
[test: treeview: a run of whitespace before the last directive follows the column of its characters where the line is the last statement of the text]
[test: treeview: a run that holds a tab and other whitespace before the last directive]
[test: treeview: a run that holds a tab and other whitespace before the last directive where the line is the last statement of the text]
[test: treeview: the whitespace around a last directive that holds a line break or a semicolon, with nothing or a mark that touches it after it]
[test: treeview: the whitespace around a last directive that holds a line break or a semicolon, with spaces or a tab after it, or a mark after a space]

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`title` と空でない値の間の空白とタブに、空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
`titlex` と `title"node"` は AST の境界に従います。
mermaid.js はそれらを、空の title と、
その後のノード `x` または `node` として読みます。
ノードの前に空白を置くと、そのノードは title のテキストになり、木から消えます。
要約に出ない title も残します。
値の最初の文字より前にある、行の規則が無視する `;` は、
その前の空白が 1 文字でもそれ以上でも、隙間の項目です。
`title  ;T` と `title ;T` は同じように印字します。

[fixture: treeview/semicolons/ignored-semicolon-title-value-second-space]
[fixture: treeview/title/title-prefix]
[fixture: treeview/title/title-quoted-next]

テキストのない `title` は、
同じ行のディレクティブかコメントの前に空白が書かれていれば、
その最初のものの前に空白 1 つを置いて印字します。
空白が 1 文字でもそれ以上でも、タブでも同じです。
ディレクティブの前では、
空白と U+2028 か U+2029 の組でも同じです（空白だけの title は、
値のない `title` です）。
キーワードとディレクティブの間に何も書かれていなければ、空白は置きません。
`title`、空白 1 つ、`%%{init: {}}%%` はそのまま印字し、`title`、空白 3 つ、
`%%{init: {}}%%` も同じ形に印字します。
次の行と合わせて読まれるコメントの前に U+2028 か U+2029 がある形（`title`、
空白 2 つ、その文字、`%% c` の後に行が続く形）は、行を書かれたまま残します。
U+2028 を ASCII の空白に置き換えると、図が変わるためです。
キーワードの後の 1 文字の空白は、mermaid.js にとってキーワードの一部なので、
テキストのない title はキーワードで終わります。
その 1 文字は、テキストのある title の後の空白と同じく、行の隙間です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: title/bare-title-directive-one-space]
[fixture: title/bare-title-directive-spaces]
[fixture: title/bare-title-directive-tab]
[fixture: title/bare-title-directive-touching]
[fixture: title/bare-title-comment-spaces]
[fixture: title/bare-title-unclosed-directive-spaces]
[test: treeview/title/bare-title-directive-space-and-line-separator]
[test: treeview/title/bare-title-directive-space-and-paragraph-separator]
[test: treeview/title/bare-title-directive-spaces-and-line-separator]
[test: treeview/title/bare-title-comment-after-line-separator-kept]
[fixture: treeview/title/title-shared]

[fixture: treeview/title/title-bare]

[fixture: treeview/title/title-empty-separator]

[fixture: treeview/title/title-prefix]

[fixture: treeview/title/title-quoted-next]

[fixture: treeview/title/title-quote-owned]

[fixture: treeview/title/title-repeated]

[corpus fixture: treeview/box-common-prefix]

[fixture: treeview/title/common-order-all-four]

[fixture: treeview/title/common-bare-title-separator-tab]

[fixture: treeview/title/title-percent-boundary]

[corpus fixture: treeview/common-title-comment-gap]

[corpus fixture: treeview/common-title-directive-gap]

[corpus fixture: treeview/common-title-empty-gap]

[corpus fixture: treeview/directive-title-parts]

[corpus fixture: treeview/directive-title-space-parts]

[corpus fixture: treeview/semicolon-title-parts]

[corpus fixture: treeview/text-title-ls]

[corpus fixture: treeview/text-title-ps]

[corpus fixture: treeview/common-repeat-empty]

[corpus fixture: treeview/common-title-percent-boundary]

入力（エスケープ表記）: `"treeView-beta\ntitle\t\nR\n"`

出力
([title/common-bare-title-separator-tab-output.mmd](../tests/fixtures/treeview/title/common-bare-title-separator-tab-output.mmd)):

```mmd
treeView-beta
  title
  R
```

### Accessibility lines

共有の `accTitle: value` と `accDescr: value` を使います。
コロンはキーワードに付け、両端の空白を除いた非空値の前は空白 1 個、
空ならコロンまでです。
コロンは図に 1 つの title か description を与え、
キーワードに付けて非空値の前に空白 1 つを置きます。
空値は行末の空白を残さず、コロンで終えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンの前後の空白とタブと、行末にこの形を与えます。
`accDescr` と `accTitle` の値の中の空白とタブの連なりは、
空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
ただし、`accTitle` の単独のタブはツールチップに出るので残します。

[fixture: treeview/accessibility-lines/acc-title-single-tab-kept]

波括弧らしい行値と付随要素の境界を保ちます。
共通の変換処理が許す同等の外側の隙間を選びます。
`accDescr:` の後の波括弧は、block の区切りとして読むと、
アクセシブルなテキストが変わるため、値の文字として残します。
次の行の文字を値に取りません。
テキストの後にディレクティブだけが続く `accTitle:` と `accDescr:` の行は、
title の場合と同じに印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`accTitle: T  %%{x}%%  ` は `accTitle: T %%{x}%%` と、
`accDescr: T  %%{x}%%  %% c` は `accDescr: T %%{x}%% %% c` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
最後のディレクティブに接するコメントの前にも、この空白を置きます。
`accDescr: T  %%{x}%%%% c` は `accDescr: T %%{x}%% %% c` と印字します。
`accTitle:` と `accDescr:` の普通の行で、最後にディレクティブがあるときは、
その後の空白とタブは行末の空白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、それらを除く形を与えます。
これらの行のほかの形は、[Title](#title)の表にあります。
title と同じに印字しますが、
`accTitle:` か `accDescr:` の値がディレクティブで始まり、
その後にテキストが続くときは、行は title が除く空白文字の一部を、
その表のとおりに残します（`accTitle: %%{x}%%  T\u00a0` は
`accTitle: %%{x}%% T\u00a0` と印字します）。

[corpus fixture: treeview/space-acctitle-tab]
[corpus fixture: treeview/common-colon-block-priority]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[test: treeview/accessibility-lines/acctitle-directive-end-two-spaces]
[test: treeview/accessibility-lines/acctitle-directive-end-comment]
[test: treeview/accessibility-lines/acctitle-directive-end-u00a0]
[test: treeview/accessibility-lines/acctitle-directive-end-text-after-space]
[test: treeview/accessibility-lines/acctitle-directive-only-two-spaces-kept]
[test: treeview/accessibility-lines/accdescr-directive-end-two-spaces]
[test: treeview/accessibility-lines/accdescr-directive-end-comment]
[test: treeview/accessibility-lines/accdescr-directive-end-u00a0]
[test: treeview/accessibility-lines/accdescr-directive-end-text-after-space]
[test: treeview/accessibility-lines/accdescr-directive-only-two-spaces-kept]
[test: treeview/accessibility-lines/acctitle-directive-u3000-kept]
[test: treeview/accessibility-lines/accdescr-directive-then-text-kept]
[test: treeview/accessibility-lines/acctitle-directive-end-tab]
[test: treeview/accessibility-lines/acctitle-directive-end-two-directives]
[test: treeview/accessibility-lines/acctitle-directive-end-u3000]
[test: treeview/accessibility-lines/acctitle-directive-end-u2003]
[test: treeview/accessibility-lines/acctitle-directive-end-u0085]
[test: treeview/accessibility-lines/acctitle-directive-end-u2028]
[test: treeview/accessibility-lines/acctitle-directive-end-u2029]
[test: treeview/accessibility-lines/acctitle-directive-end-semicolon]
[test: treeview/accessibility-lines/acctitle-directive-end-text-touching]
[test: treeview/accessibility-lines/acctitle-directive-end-comment-touching]
[test: treeview/accessibility-lines/acctitle-directive-leading-then-text-space-added]
[test: treeview/accessibility-lines/acctitle-directive-text-between-directives-kept]
[test: treeview/accessibility-lines/accdescr-directive-end-tab]
[test: treeview/accessibility-lines/accdescr-directive-end-two-directives]
[test: treeview/accessibility-lines/accdescr-directive-end-u3000]
[test: treeview/accessibility-lines/accdescr-directive-end-u2003]
[test: treeview/accessibility-lines/accdescr-directive-end-u0085]
[test: treeview/accessibility-lines/accdescr-directive-end-u2028]
[test: treeview/accessibility-lines/accdescr-directive-end-u2029]
[test: treeview/accessibility-lines/accdescr-directive-end-semicolon]
[test: treeview/accessibility-lines/accdescr-directive-end-text-touching]
[test: treeview/accessibility-lines/accdescr-directive-end-comment-touching]
[test: treeview/accessibility-lines/accdescr-directive-leading-then-text-space-added]
[test: treeview/accessibility-lines/accdescr-directive-text-between-directives-kept]
[fixture: treeview/accessibility-lines/acctitle-padding]

[fixture: treeview/accessibility-lines/accdescr-padding]

[fixture: treeview/accessibility-lines/acctitle-empty]

[fixture: treeview/accessibility-lines/accdescr-empty]

[fixture: treeview/accessibility-lines/accdescr-braces]

[test: treeview/accessibility-lines/acc-unicode-edge]

[fixture: treeview/accessibility-lines/acc-next-line]

[fixture: treeview/accessibility-lines/acc-inline-percent]

[fixture: treeview/accessibility-lines/acc-title-directive-value]

[fixture: treeview/accessibility-lines/acc-empty-next-directive]

[corpus fixture: treeview/common-acctitle-comment-gap]

[corpus fixture: treeview/common-acctitle-directive-gap]

[corpus fixture: treeview/common-acctitle-empty-gap]

[corpus fixture: treeview/common-accline-comment-gap]

[corpus fixture: treeview/common-accline-directive-gap]

[corpus fixture: treeview/common-accline-empty-gap]

[corpus fixture: treeview/directive-acctitle-parts]

[corpus fixture: treeview/semicolon-acctitle-parts]

[corpus fixture: treeview/text-acctitle-ls]

[corpus fixture: treeview/text-accline-ps]

入力（エスケープ表記）: `"treeView-beta\naccDescr:\n%%{init: {}}%%\nR\n"`

出力
([accessibility-lines/acc-empty-next-directive-output.mmd](../tests/fixtures/treeview/accessibility-lines/acc-empty-next-directive-output.mmd)):

```mmd
treeView-beta
  accDescr:
%%{init: {}}%%
  R
```

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

### Description blocks

1 行の説明ブロックは、罫線モードでも、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
その場合、キーワードの前と、キーワードと `{` の間にある罫線の文字は、
印字せずに描き直します。
本文が罫線の文字を含むブロックと、罫線モードで開始記号の隙間を保つブロックは、
ブロックのままにします。

[fixture: treeview/modes/ordinary-block]
[fixture: treeview/modes/box-common-block-zero-column]
[fixture: treeview/modes/block-interior-active]
[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]
[fixture: treeview/description-blocks/block-after-directive]

罫線の文字の判定は、ディレクティブを取り除いたテキストで行うので、
ディレクティブ内の罫線の文字を理由に波括弧を残すことはありません。

[fixture: description-blocks/block-hidden-box-glyph]

普通の空白だけの内部は `{}` です。
空白とタブの内部については、
Prettier が `x = { }` を `x = {}` と印字するのと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
行の規則が無視する `;` もテキストではありません。
書かれた `;` があるために縮められないときは、
`;` を残して空のブロックの配置にします。
同じ行の手前にある説明のブロックは、その行に残します。
2 つのブロックを別の行にすると `;` が説明の文字になり、
対象にするどの版でも図のアクセシビリティの説明が変わります。

[fixture: description-blocks/block-empty]
[fixture: description-blocks/block-ignored-semicolon-interior]

波括弧を残すブロックは、`accDescr` と `{` の間を、元が接していても、
キーワードと本文の開始を見分けやすくするために空白 1 つにします。
`accDescr%%{init: {}}%%{│}` は `accDescr %%{init: {}}%% {│}` と印字します。
`accDescr` と `{` の間の普通の空白は、
Prettier がブロックの開始波括弧の前に置く、空白 1 つに寄せます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
この形を与えます。
普通の開始記号の前の空白は寄せ、本文行を`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
付随要素の内容は保ちます。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` が置かれた後の行です。
後の行がディレクティブで始まるときは、独立した行のディレクティブと同じく、
文より 1 段内側に置きます。
`{` の前に、コメントかディレクティブが独立した行にあるときは、
`{` の行をそのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
ただし罫線モードでは、`{` と `}` を文と同じ段に置きます。
Mermaid は説明から LF 後の字下げを除きます。
本文も設定の字下げを使い、タブと幅 0 の正の最小段幅も同じです。
[装飾](#decorations)だけが罫線の図にしていた文章では、
block は字下げモードと同じ形で置きます。
罫線モードではキーワードと開始記号の普通の前置部分を外し、
共通文を第 1 列に置きます。
本文のテキスト行は、最初の行も含めて、列を原文どおり保ちます。
普通の物理行を字下げすると、罫線構文として拒否される場合があるためです。
コメント行とディレクティブ行は、
罫線モードの外と同じく `{` のある行より 1 段内側に置きます。
値内に罫線がある場合は、引き続き波括弧の範囲を丸ごと保ちます。
最初の有効な `}` が閉じ記号のままです。
共通値のタブなど、安全に外せない形は枝の前置部分の本文保持に従います。
開始記号の隙間に残すモードの選び手は、装飾に従って隙間だけを保ちます。
`}` の前の空白はテキストではありません。
コメント行の後でも、毎回の整形で `}` を `{` のある行と同じ段にそろえます。

[fixture: treeview/description-blocks/brace-on-a-later-line-comment-only]
[fixture: treeview/description-blocks/brace-on-a-later-line]
[fixture: treeview/description-blocks/directive-starts-brace-line]

[fixture: treeview/description-blocks/box-body-first-line-kept]
[fixture: treeview/description-blocks/box-body-empty-line-first-dropped]
[fixture: treeview/description-blocks/box-body-comment-line-before-text]
[fixture: treeview/description-blocks/box-body-directive-line-before-text]
[fixture: treeview/description-blocks/box-body-directive-line-between-text]
[fixture: treeview/description-blocks/box-body-opener-after-comment]

[fixture: treeview/description-blocks/block-comment-line-after-the-text]

1 行の本文を独立した行に置くブロックも、
本文に空白とタブの連なりがある場合を含め、1 行の説明ブロックの規則に従います。
（[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)）。

[fixture: treeview/description-blocks/block-text-on-its-own-line-runs-collapsed]
[fixture: treeview/description-blocks/geometry-with-opener-directive]

[fixture: treeview/decorations/review159-sole-opener-selector]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-block]

[fixture: treeview/decorations/review159-sole-opener-selector-inline-directive]

[fixture: treeview/decorations/review159-sole-opener-selector-directive-line]

[fixture: treeview/decorations/review159-sole-opener-selector-comment]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-line]

[test: treeview/decorations/review159-sole-opener-selector-ls]

[test: treeview/decorations/review159-sole-opener-selector-ps]

[fixture: treeview/decorations/review159-sole-opener-selector-value-prefix]

[fixture: treeview/description-blocks/block-empty]

[test: treeview/description-blocks/block-unicode-empty]

[fixture: treeview/description-blocks/block-touch]

[fixture: treeview/description-blocks/block-spaced]

[fixture: treeview/description-blocks/block-left-touch]

[fixture: treeview/description-blocks/block-right-touch]

[fixture: treeview/description-blocks/block-opener-newline]

[fixture: treeview/description-blocks/block-continuation]

[fixture: treeview/description-blocks/body-zero-width]

[fixture: treeview/description-blocks/block-directive-only]

[corpus fixture: treeview/common-block-comments]

[corpus fixture: treeview/common-block-first-close]

[corpus fixture: treeview/box-block-decoration]

[corpus fixture: treeview/box-block-tail-decoration-ascii-dash-control]

[fixture: treeview/description-blocks/block-native-percent-text]

[fixture: treeview/description-blocks/opener-directive]

[fixture: treeview/description-blocks/opener-comment]

[fixture: treeview/description-blocks/comment-only]

[fixture: treeview/description-blocks/empty-inline-directive]

[corpus fixture: treeview/block-physical-comment-line]

[corpus fixture: treeview/block-physical-empty-line]

[corpus fixture: treeview/block-physical-selected-semicolon]

[corpus fixture: treeview/block-physical-ls]

[corpus fixture: treeview/block-physical-ps]

[corpus fixture: treeview/block-physical-empty-description]

[corpus fixture: treeview/common-block-whitespace-raw]

[corpus fixture: treeview/common-block-quoted-close]

[corpus fixture: treeview/common-block-escaped-close]

[corpus fixture: treeview/common-block-directives]

[corpus fixture: treeview/semicolon-block-parts]

入力（エスケープ表記）:
`"treeView-beta\naccDescr {\n  first\n\n    second\n}\nR\n"`

出力
([description-blocks/block-continuation-output.mmd](../tests/fixtures/treeview/description-blocks/block-continuation-output.mmd)):

```mmd
treeView-beta
  accDescr {
    first

    second
  }
  R
```

ブロックの中のコメントの行の末尾の空白とタブは落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)はコメントの後の空白を落とし、
mermaid.js はテキストを読む前にその行を取り除くからです。

[fixture: treeview/description-blocks/box-comment-line-spaces]

[fixture: treeview/description-blocks/box-directive-is-not-geometry]

[fixture: treeview/description-blocks/box-two-directives-line-aligned] [fixture:
treeview/description-blocks/box-directive-and-comment-line-aligned]

[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]

[fixture: treeview/description-blocks/box-redraw-opener-prefix-with-directive-gap]

[fixture: treeview/description-blocks/box-redraw-opener-prefix-with-comment-gap]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-opener]

[fixture: treeview/decorations/opener-owner]

説明ブロック（`accDescr { … }`）のテキストの行は、空白で終わることがあります。
テキストの行の行末の空白文字は、U+2028 と U+2029 のほかは落とします。
空白とタブを落とすのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の「行の終わり」の行が、
与える形です。
フォームフィードや no-break space のような文字は、
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
が述べるとおり、そこの空白と同じに印字します。
数える版の図は、それらがなくても変わりません。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
固定した版の Db が行末のそれらを持つ図種では、
この変更は
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が定める種類の例外です。
閉じたディレクティブの後ろに、
同じ行ではほかのディレクティブかブロックの `}` しか続かないとき、その前の、
上で落とす空白文字の連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の何かの後ろのコメントの前に空白 1 つを置くのと同じです。
U+2028 と U+2029 はテキストの行を終わらせないので、本文の途中にあるものは、
同じ行でその前にある本文との間の空白とタブとともに、書かれたまま残ります。
U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
行末の空白文字を残します。
ただし、独立した行の `}` まで空白しか続かないところは除きます。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
テキストの先頭や末尾のものを落とす場合は、
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が述べます。
行の規則が無視する `;` の前の空白とタブは、
テキストのほかの連なりと同じに印字します。
ただし、テキストの末尾については、後で述べる例外があります。
コロンの形で印字しないブロックでは、テキストの末尾に例外があります。
コロンの形になるブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)で定めます。
独立した行の `}` まで空白しか続かないところでは、
U+2028 や U+2029 を横の空白とともに落とします。
行の規則が無視する `;` が `accDescr` と `{` のある行にあるときは、
同じ行でその後に U+2028 か U+2029 があるか、
空白とディレクティブだけを挟んで前にもう 1 つの `;` があれば、
ブロックを書かれたまま残します。
行の規則が無視する `;` の行の `}` まで、
空白とディレクティブしか続かないところでは、`;` の前の空白を印字しません。
ただし、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときと、
その `;` の後に U+2028 か U+2029 があるときと、
`;` とその後のディレクティブの間に空白とタブ以外の空白文字があるときは、
ブロックを書かれたまま残します。
また、`}` の行に、行の規則が無視する `;` があり、
その前に空白とディレクティブだけを挟んでもう 1 つの `;` があるときも、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さず、`}` の前の空白に U+2028 も U+2029 もないとき、
`}` の前には、ソースで `}` の前に空白があれば空白を 1 つ入れ、
なければ入れません。

[test: accessibility blocks: treeview runs before an ignored semicolon that text follows]
[test: accessibility blocks: treeview runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: treeview runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: treeview no-break space before a comment line is left out]
[test: accessibility blocks: treeview no-break space before a directive line after text is left out]
[test: accessibility blocks: treeview no-break space in a block printed with the colon is left out]
[test: accessibility blocks: treeview no-break space on the line of the brace before a comment line]
[fixture: description-blocks/block-run-before-ignored-semicolon]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: treeview no-break-space-at-line-ends]
[test: accessibility blocks: treeview line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: treeview line-separator-after-the-opening-brace]
[test: accessibility blocks: treeview no-break-space-before-brace-one-space]
[test: accessibility blocks: treeview whitespace-before-line-separators-kept]
[test: accessibility blocks: treeview whitespace-at-the-end-of-the-text]
[test: accessibility blocks: treeview ignored-semicolon-on-the-brace-line-then-U+2028-kept]
[test: accessibility blocks: treeview ignored-semicolon-after-another-on-the-brace-line-kept]
[test: accessibility blocks: treeview ignored-semicolon-after-another-with-the-brace-on-its-own-line]
[test: accessibility blocks: treeview no-break-space-between-an-ignored-semicolon-and-a-directive-converted]
[test: accessibility blocks: treeview line joined by a comment line keeps its spaces]
[test: accessibility blocks: treeview line joined by a comment line before the brace]

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。

[fixture: description-blocks/blank-line-run-collapsed]
[fixture: description-blocks/blank-lines-at-the-start-dropped]
[fixture: description-blocks/blank-lines-at-the-end-dropped]

### Comments

字下げモードの独立したコメント行は次の文の桁にそろえ、
末尾では最後の文の桁にそろえます。
どの文に関係するかを示すためです。
字下げが浅くなる行の前も含め、コメントを深くも浅くも移します。
連続するコメントは、空行を挟んでも同じ桁にそろえます。
これは [規則 1](./printed-form.ja.md#1-記号の横の空白)の、
「ブロックの中の行」の欄に従います。
Prettier は `if (a) { … }` の中で、空行を挟んでも、
コメントと文に同じ字下げを与えます。

[fixture: treeview/comments/comment-standalone-aligned]
[fixture: treeview/comments/aligned-depths]
[fixture: treeview/comments/aligned-final]
[fixture: treeview/comments/aligned-blank-lines]

`%% text`、`%%!`、`%%!x`、`%%%`、`%% {x}` は、そろえるコメント行です。
`%%` の後が空白とタブだけの行は、後に何もない `%%` と同じく 1 列目に印字します。

[fixture: treeview/comments/aligned-forms]
[fixture: treeview/comments/comment-mark-spliced-directive]

文と同じ設定の字下げを使い、タブと `tabWidth` 0 での正の最小幅にも従います。
コメントは [規則 1](./printed-form.ja.md#1-記号の横の空白)の文の字下げに従い、
Prettier が `if (a) { … }` の中の `// before child` と `b();` を、
同じに字下げするのと同じです。
正の最小幅は、子を親より下の段に保ちます。
`R` と `C` を字下げせずに書くと 2 つの根になり、は、
`R` の子に `C` がある木とは別の図になります。

[fixture: treeview/comments/aligned-tabs]
[fixture: treeview/comments/aligned-zero]

見出しの前のコメントと、文のない本文のコメントは第 1 列に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: treeview/comments/before-header]
[fixture: treeview/comments/only-comments]

罫線モードの普通の構造行は、枝や縦線の前の第 1 列から始まります。
コメント行もノード名の桁ではなく、その桁から始めます。
mermaid.js は字下げしたコメント行も受理しますが、
字下げすると前後の行の始まりとずれるためです。

[fixture: treeview/comments/box-standalone]

文の間では、`%%` だけの行、ディレクティブではない `%%{` 始まりの行、
独立したディレクティブを第 1 列に置きます。
字下げモードでは、前の 2 つを字下げすると mermaid.js が拒否するためです。
独立したディレクティブがその行に一つだけあり、次の行がコメント行でないときは、
それを字下げすると、対象の版はどれも、空行を挟んでも、
次のノードを前のノードの子として読むか、後にノードがなければ拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ディレクティブの行に mermaid.js が取り除くコメントがあるか、
次の行がそのようなコメントの行のときは、ディレクティブを字下げしてもしなくても、
次のノードは前のノードと並びます。
このような行は、周りのコメントと同じ字下げにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックの中の行を同じ段に置くからです。
テキストの末尾でも同じです。
ディレクティブの後の `%%` に続くのが空白とタブだけのときは、
その空白とタブを残します。
mermaid.js は、改行が続く `%%` を取り除かないためです。
ディレクティブだけではない次の行が、後に何もない `%%` を持つときは、
後にコメント行が続いても、ディレクティブの行は第 1 列のままにします。
字下げすると、mermaid.js はその字下げを単独の行として残し、
テキストを拒否するためです。

[fixture: treeview/comments/directive-line-before-a-bare-mark]
[fixture: treeview/comments/mark-with-spaces-after-a-directive]

ディレクティブを除くと、後に何もないか `{` が続く `%%` を、
mermaid.js は取り除きません。
ディレクティブの後のそのような `%%` は、接したままにし、
その行は第 1 列に置きます。
その行を字下げするか、`%%` の前に空白を置くと、
mermaid.js は次のノードを前のノードの子として読み、
ノードが続かないときはテキストを拒否するためです。

[fixture: treeview/comments/bare-mark-after-a-directive-kept]
[fixture: treeview/comments/brace-after-a-mark-after-a-directive-kept]

ノードの行のコメントは、後にディレクティブとコメントの行が続くときも、
接して印字します。

[fixture: treeview/comments/line-comment-before-a-directive-comment-line]

[fixture: treeview/comments/after-a-directive-on-its-line]
[fixture: treeview/comments/directive-lines-before-a-comment-line]
[fixture: treeview/comments/directive-comment-at-the-end-without-a-line-feed]
[fixture: treeview/comments/directive-line-before-a-directive-comment-line]

[fixture: treeview/comments/standalone-directive-empty-line-after]
[fixture: treeview/comments/standalone-directive-comment-on-its-line]
[fixture: treeview/comments/standalone-directive-comment-line-after]

[fixture: treeview/comments/comment-bare-native]
[fixture: treeview/comments/native-nonword]
[fixture: treeview/comments/unclosed-directive]
[fixture: treeview/comments/mixed-directives]
[fixture: treeview/comments/native-final]
[fixture: treeview/comments/standalone-directive-column-one]

空の説明ブロックやセミコロンで保護された title の前後でも、
コメント行は次の文にそろえます。
これらのコメントは、[規則 1](./printed-form.ja.md#1-記号の横の空白)の、
「ブロックの中の行」の欄に従います。
Prettier が `if (a) { … }` の中の `// before child` と `b();` のように、
コメントとその横の文を同じに字下げするのと同じです。

[fixture: treeview/comments/aligned-empty-description]
[fixture: treeview/comments/aligned-protected-title]

`title`、`accTitle:`、`accDescr:` の行のテキストに接するコメントの前にも、
空白 1 つを置きます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字する形です。
`:` の行に印字する説明ブロックに接するコメントにも、
同じように置きます（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。
ほかの場所の接するコメントは接したまま残します。
mermaid.js がそこの空白をインデントとして読むためです。
そのため、波かっこのまま残る説明ブロックの `}` の後のコメントは、
書かれたテキストに空白があっても、`}` に接して印字します。

[fixture: treeview/comments/kept-empty-block-comment-at-end-kept]
[fixture: treeview/comments/kept-empty-block-comment-before-node-kept]
[fixture: treeview/comments/kept-lines-block-comment-at-end-kept]
[fixture: treeview/comments/kept-lines-block-comment-before-node-kept]
[fixture: treeview/comments/kept-commented-block-comment-at-end-kept]
[fixture: treeview/comments/kept-commented-block-comment-before-node-kept]
[fixture: treeview/comments/kept-block-spaced-comment-joined]
[fixture: treeview/comments/semicolon-block-line-comment-spaced]

行内のコメントは同じ行に置きます。
印、内容と図種固有のコメントの LS・PS を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。

[test: treeview/comments/standalone-ls] [test: treeview/comments/standalone-ps]

名前の閉じる引用符に接したコメントは、接したままにします。
対象にする mermaid.js の版はどれも、引用符と `%%` の間の空白を、空行を挟んでも、
次のノードの字下げとして読み、そのノードを名前の子にします。
後にノードがないとき、また次のノードが字下げされているときは、入力を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: treeview/comments/comment-quoted-inline]
[fixture: treeview/comments/comment-quoted-inline-final]
[fixture: treeview/comments/comment-quoted-inline-blank-line]
[fixture: treeview/comments/comment-inline-carried]
[corpus fixture: treeview/tail-quoted-space-comment]
[fixture: treeview/comments/comment-quoted-inline-indented-next]
[corpus fixture: treeview/gram-quoted-tail-space-comment-end-of-text]
[corpus fixture: treeview/gram-quoted-tail-space-comment-next-indent]

有意な字下げ連なりは割り当て済みのノードへ 1 回だけ移します。
描き直せる罫線の図では、図種固有のコメントの構造の前置部分を外し、
その枝をノードの名前の行へ 1 回だけ描きます。
コメントは木の子として扱いません。
名前、description と block の `%` は値に残し、
共通の結合領域や危険な前置部分の交差は本文保持に従います。

[fixture: treeview/comments/comment-standalone-aligned]

[fixture: treeview/comments/comment-bare-native]

[fixture: treeview/comments/comment-quoted-inline]

[fixture: treeview/comments/comment-inline-carried]

[fixture: treeview/comments/comment-native-carry]

[fixture: treeview/comments/comment-bare-is-value]

[fixture: treeview/comments/comment-description-is-value]

[corpus fixture: treeview/native-comment-ls]

[corpus fixture: treeview/comment-line-in-quotes]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/comments/comment-mark-spliced-directive]

[corpus fixture: treeview/comment-native-mark-directive]

[corpus fixture: treeview/native-comment-ps]

[corpus fixture: treeview/native-comment-closer-greedy]

[corpus fixture: treeview/comment-in-quotes]

[corpus fixture: treeview/common-title-percent-boundary]

入力（エスケープ表記）: `"treeView-beta\nR %% literal\n"`

出力
([comments/comment-bare-is-value-output.mmd](../tests/fixtures/treeview/comments/comment-bare-is-value-output.mmd)):

```mmd
treeView-beta
  R %% literal
```

[fixture: treeview/comments/box-standalone]

[fixture: treeview/comments/box-carried-padded-comment]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[corpus fixture: treeview/box-comment-indent-carry]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

### Directives

ディレクティブの原文と順序を保ちます。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、
SVG が変わります。
mermaid.js はディレクティブを除き、両側のテキストをつなげて読むので、
名前に接するディレクティブは接したまま残します。
`A%%{init: {}}%%B` は名前 `AB`、`A%%{init: {}}%% B` は名前 `A B` です。
詳しくは
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
を参照してください。
行を終えるディレクティブは、引用符のない名前に接していても前に空白 1 つを置き、
引用符で囲んだ名前、クラス、
アイコンには接したままにします（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
同じ印字行では、title、アクセシビリティの文、`:::` の後のクラスの隙間と、名前、
クラス、アイコン、説明の `##` のうちの 2 つの間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
それ以外の隙間では、両側の接触と分離を保ちます。
ただし、
[1 行に 1 文](#statements-one-per-line)
に従って新しく作るディレクティブだけの行へ移すディレクティブの間は例外です。
独立したディレクティブは第 1 列です。
ただし、[Comments](#comments) が字下げするものは除きます。
行頭の字下げ単位では、閉じたディレクティブの後ろに、
後ろのものに接していたときも、字下げの 1 文字を置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックコメントの横に空白 1 つを与えるのと同じです。
スペースでもタブでもない空白は名前の始まりなので、
それに接するディレクティブは接したままです。
字下げに収まらないときは、最後の隙間から順に短くし、
残りの字下げを最初のディレクティブの前に置きます。
前の行の連なりを重ねず、割り当て済みの字下げを保つためです。
複数行の内部、値の中の形と EOF の未完のディレクティブは原文のままです。

[fixture: treeview/directives/name-directive-touching-text-kept]
[fixture: treeview/directives/name-directive-then-space-text-kept]
[fixture: treeview/directives/name-space-then-directive-touching-text-kept]
[fixture: treeview/directives/directive-leading-semicolon-name]

`useTabs` のときは、行頭の字下げ単位の補う字下げをタブで印字し、
ディレクティブの後ろの空白 1 文字は、コメントの横と同じく空白にします。
その単位の各文字は種類を問わず一つと数えるので（[タブ](#tabs) を参照）、
深さは変わりません。

[fixture: treeview/directives/directive-leading-use-tabs]
[fixture: treeview/directives/before-unprefixed-box-root]

[test: treeview/directives/unclosed-final-whitespace-ls]

[test: treeview/directives/unclosed-final-whitespace-ps]

[fixture: treeview/directives/review159-box-tail-directive-gap]

[fixture: treeview/directives/review159-box-tail-directive-repeat]

[fixture: treeview/directives/review159-box-tail-quoted]

[fixture: treeview/directives/review159-box-tail-class]

[fixture: treeview/directives/review159-box-tail-icon]

[fixture: treeview/directives/review159-box-tail-joined-class]

[test: treeview/directives/review159-box-tail-joined-icon]

[fixture: treeview/directives/review159-box-tail-joined-description]

[fixture: treeview/directives/review159-box-tail-common]

[fixture: treeview/directives/review159-box-tail-forest]

[fixture: treeview/directives/review159-box-tail-comment]

[fixture: treeview/directives/review159-box-tail-decoration]

[fixture: treeview/directives/review159-box-tail-empty-line]

[fixture: treeview/directives/review159-box-tail-child]

[fixture: treeview/directives/directive-split]

[fixture: treeview/directives/directive-split-right-space]

[fixture: treeview/directives/directive-leading]

[fixture: treeview/directives/directive-leading-wide]

[fixture: treeview/directives/directive-in-value]

[fixture: treeview/directives/directive-in-bare]

[corpus fixture: treeview/nested-child-directive-line]

[corpus fixture: treeview/tail-accline-open-directive]

[corpus fixture: treeview/box-dash-directive-inside]

[fixture: treeview/directives/directive-standalone-column-one]

[fixture: treeview/directives/directive-multiline-leading]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/directive-title-middle]

[corpus fixture: treeview/directive-icon-parts-parts]

罫線で描く treeView 図の 2 行目以降では、
行の始まりのディレクティブの後ろに空白を足しません。
`%%{init: {}}%%└── "b"` は接したままです。
そこに空白を置くと行が字下げされ、mermaid.js は別の図を描きます。
`%%{init: {}}%%root` のように枝の記号がない 1 行目も接したままです。
その前の空白を mermaid.js は拒否します。
枝の記号がある 1 行目の前には、図の読みが変わらない所で、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行を始めるディレクティブの横に与えるとおり、空白 1 つを置きます。
0 でない最初の枝の列は、すべての列を割る段の幅です。
仕様の
[列と prefix の字下げ](../../spec/docs/diagrams/treeview.ja.md#列と-prefix-の字下げ)
を参照してください。
そのため、それより前にそうした列の行がなければ、
空白を置くと 1 行目の列が段の幅になります。
幅 4 の 4 列目と 5 列目のように、元の幅で同じ段に丸まっていた列は、
別の段になります。
それで行が別の行の下に移ることがあり、
値の中の枝のある行は字下げが変わることがあります。
そのような図では、行を書かれたまま残します。
接したディレクティブ同士は接したままです。
詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)
を参照してください。
書かれたまま残す行に空白を置くときは、
2 つの間の空白の連なりも空白 1 つにします。
枝を描き直す図では、1 行目の前のディレクティブは接して並び、
足すのは枝の記号の前の空白だけです。
ノーブレークスペースのように規則 1 が形を与えない空白は、書かれたままです。
同じ行でディレクティブの前にコメントがある場合も、書かれたままです。

[fixture: treeview/directives/at-the-start-of-a-box-row-kept]
[fixture: treeview/directives/before-unprefixed-box-root]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-spaced]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-run-collapsed]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-pair-touching]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-pair-runs-collapsed]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-after-other-lines]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-multiline]
[fixture: treeview/directives/at-the-start-of-an-indented-first-box-row]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-uneven-columns-kept]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-uneven-run-kept]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-before-a-value-line-kept]
[fixture: treeview/directives/at-the-start-of-a-redrawn-first-box-row-spaced]
[fixture: treeview/directives/at-the-start-of-a-redrawn-first-box-row-pair]
[fixture: treeview/directives/at-the-start-of-a-redrawn-first-box-row-before-a-value-line]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-before-a-shallower-unprefixed-row-kept]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-before-a-deeper-unprefixed-row]
[fixture: treeview/directives/at-the-start-of-the-first-box-row-after-a-value-with-a-branch]
[test: a no-break space after a directive at the start of the first row of a box drawing]
[test: a directive after a comment on the line of the first row of a box drawing]

入力（エスケープ表記）: `"treeView-beta\nA%%{init: {}}%%B\n"`

出力
([directives/directive-in-bare-output.mmd](../tests/fixtures/treeview/directives/directive-in-bare-output.mmd)):

```mmd
treeView-beta
  A%%{init: {}}%%B
```

[fixture: treeview/directives/directive-star-interior-moved]

### Semicolons

すべてのセミコロンを残します。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形します。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]
[fixture: semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

treeview に文法上のセミコロンはなく、
style・classDef の語だけでは行を固定しません。
保護された内容の外側の安全な罫線は描き直し、内部と値の列は原文のまま保ちます。
引用符で囲んだ名前の継続行の列は、名前の一部です。
中に囲まれた枝の列を動かすと、
Db の名前が変わり（`one\n            style:#x` と `one\n        style:#x`
は別の名前です）、図も変わります。
保護行の境界が親子を制約する場合や、枝の前置部分のほかの条件に当たる場合は、
本文をまとめて保ちます。
同じ行や同じ図の値内の前置部分の保持とも重ねて適用します。
セミコロンを捨てたり、危険な本文を部分的に描き直したりする許可ではありません。

[corpus fixture: treeview/semicolon-selected]

[corpus fixture: treeview/semicolon-description-inside]

[corpus fixture: treeview/semicolon-class-value-inside]

[corpus fixture: treeview/box-branch-selected-semicolon]

[corpus fixture: treeview/box-dash-unselected-semicolon]

[fixture: treeview/semicolons/semicolon-value-preserve]

[fixture: treeview/semicolons/semicolon-alone-preserve]

[fixture: treeview/semicolons/semicolon-quoted-next-root]

[fixture: treeview/semicolons/box-redraw-protected-name]

[fixture: treeview/semicolons/semicolon-word-no-trigger]

[fixture: treeview/semicolons/semicolon-selected-keep]

[fixture: treeview/semicolons/semicolon-split-same-line-indent-plan]

[fixture: treeview/semicolons/semicolon-safe-first-baseline]

[fixture: treeview/semicolons/semicolon-style-word-only-format]

[fixture: treeview/semicolons/semicolon-row-fallback]

[fixture: treeview/semicolons/protected-row-body]

[fixture: treeview/semicolons/first-line-baseline]

[corpus fixture: treeview/tail-quoted-semicolon]

[corpus fixture: treeview/tail-acctitle-double-semicolon]

[corpus fixture: treeview/tail-acctitle-space-semicolon]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/semicolon-block-parts]

入力（エスケープ表記）: `"treeView-beta\n   \"style:#z;\"\n"`

出力
([semicolons/first-line-baseline-output.mmd](../tests/fixtures/treeview/semicolons/first-line-baseline-output.mmd)):

```mmd
treeView-beta
  "style:#z;"
```

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture: treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/annotation-lines/box-redraw-keep-description-and-semicolon]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[corpus fixture: treeview/box-tail-collision-unselected-semicolon]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

### Blank lines

有意な字下げ連なりを移し、外側の装飾を置き換えてから、
普通の ASCII 空行を項目間に最大 1 個とし、端の空行を除きます。
親子を保ちながら区切りを一定にするためです。
Prettier は項目間の普通の空行を最大 1 個にし、端の空行を除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
有意な字下げ連なりを移した後の空行にも同じ形を与えます。
値、ディレクティブとコメント領域の内部は保ち、
Unicode だけの名前を空行扱いしません。
本文を保つ図は原文の境界を保ちます。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: treeview/blank-lines/blank-collapse]

[fixture: treeview/blank-lines/blank-between-comments]

[fixture: treeview/blank-lines/blank-space-carry]

[fixture: treeview/blank-lines/blank-quote-preserve]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/space-line-nbsp]

入力（エスケープ表記）: `"treeView-beta\nR\n%% note\n\n\n C\n"`

出力
([blank-lines/blank-between-comments-output.mmd](../tests/fixtures/treeview/blank-lines/blank-between-comments-output.mmd)):

```mmd
treeView-beta
  R
    %% note

    C
```

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/decorations/value-owner]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[corpus fixture: treeview/box-tail-decoration-carry]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/decorations/box-redraw-decoration-directive-line]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[test: treeview/decorations/box-redraw-decoration-comment-region]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Trailing whitespace

裸名か description で終わる行では、末尾の空白とタブを除きます。
mermaid.js は節点の名前と description の両端の空白を除くので、
除いても Db と図は同じです。
そのため、行を終える空白とタブだけの description は除き、`##` だけを印字します。
引用符で囲む名前の中の空白と、それ以外の空白文字は書かれたまま保ち、
独立した comment のテキストは [Comments](#comments) に従います。
名前や description の後に続くディレクティブの前の隙間は、
字下げの形でも罫線の形でも空白 1 つにします。
mermaid.js は値を読む前にディレクティブを取り除き、
値の末尾の空白とタブを落とすので、この隙間は Db にも図にもありません。
`R   %%{x}%%` は title と同じ形の `R %%{x}%%` と印字します。
ディレクティブの前の、空白とタブだけの description もこの隙間で、
`R ##   %%{x}%%` は `R ## %%{x}%%` と印字します。
複数のディレクティブも title の末尾と同じように印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`R   %%{x}%%   %%{y}%%  ` は `R %%{x}%% %%{y}%%` と印字します。

[fixture: trailing-whitespace/directives-end-blanks-dropped]

改行か `;` を含むディレクティブも、ほかのディレクティブと同じに、
名前か description を終えます。
最後に置いても、後ろのディレクティブに接していても同じで、
最後のディレクティブの後に空白とタブが続いても同じです。
`R  %%{init: {a;b}}%%` の後に空白とタブが続くときは、
続かないときと同じ `R %%{init: {a;b}}%%` と印字します。
mermaid.js が値を読む前にディレクティブを除くためで、
罫線の形も同じに印字します。
ディレクティブの前の隙間と、その後の空白とタブの削除は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier が `x = 1;  /* c */` の後に空白とタブを続けた形を、
`x = 1; /* c */` と印字するのと同じです。
空白かタブでそのディレクティブから隔てた後ろのディレクティブがあるときは、
そのディレクティブは名前か description の一部になり、
その空白とタブを書かれたままにします。
`R  %%{init: {`、改行、`}}%%`、空白、`%%{x}%%` は、空白 2 つを残し、
最後のディレクティブの後の空白とタブを除いて印字します。
そのようなディレクティブの後のノーブレークスペースと行区切りは、
テキストの文字なので、書かれたままにします。
U+2028 か U+2029 が切るディレクティブは改行を含まないので、
行の末尾の空白とタブを除くほかは、書かれたままにします。
U+2028 か U+2029 を含み、`}%%` が閉じるディレクティブは、丸ごと取り除かれます。
行は、持たないものと同じに印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。

[fixture: trailing-whitespace/directive-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/directive-unclosed-end-runs-collapsed]
[fixture: trailing-whitespace/directive-lines-end-comment-mark-at-end-of-text-kept]
[fixture: trailing-whitespace/directive-lines-end-comment-line-at-end-of-text]
[fixture: trailing-whitespace/node-named-end-directive-lines-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-nested-end-blanks-dropped]
[fixture: trailing-whitespace/description-directive-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/description-directive-lines-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-touching-end-blanks-dropped]
[fixture: trailing-whitespace/directives-lines-touching-end-blanks-dropped]
[fixture: trailing-whitespace/directive-then-directive-semicolon-end-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-before-directive-gap-one-space]
[fixture: trailing-whitespace/box-directive-lines-end-blanks-dropped]
[test: treeview: spaces and tabs after a directive over lines with a CRLF]
[test: treeview: U+00A0 after a directive over lines stays]
[test: treeview: U+00A0 after a directive with a `;` stays]
[test: treeview: U+00A0 after a directive over lines stays after a description]
[test: treeview: U+2028 after a directive over lines stays]
[test: treeview: a directive that holds U+2028 is no directive over lines]
[test: treeview: a directive that holds U+2029 is no directive over lines]
[test: treeView node: two spaces before a closed directive that holds a U+2028, two spaces after it]

名前や description の末尾の U+2028 と U+2029 は、
空白やタブではなくテキストの文字なので、その後の空白は除き、
その前の空白は残します。
名前の末尾の U+2028 と U+2029 と、その前の空白は、除くと図が変わるため、
残します。
行末では区切り文字の後の空白とタブだけを除く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[corpus fixture: treeview/boundary-bare-ls]
[corpus fixture: treeview/boundary-bare-ps]
[corpus fixture: treeview/db-bare-internal-space]

[test: treeview/trailing-whitespace/spaces-after-trailing-line-separator]
[test: treeview/trailing-whitespace/description-spaces-after-trailing-line-separator]

構造の持ち越し連なりは 1 回だけ移し、
共通の行値は共有の外端の空白除去に従います。
枝行で値から除外された末尾は削り、持ち越しません。
枝行の末尾の空白は、値にも次のノードへ持ち越す字下げにも含まれないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その空白とタブを行末の空白として除きます。
行に枝を付ける場合も、空白とタブは除きます。
枝の追加で、値が持つほかの空白文字が新たに除かれる図は本文を保ちます。
名前の終わりにあるノーブレークスペースや U+3000 は名前の一部なので、
枝を付けると図が変わります。
対象にする版の一部では、`├── a` の次の、ノーブレークスペースの付いた `b` と、
`├── a` の次の、ノーブレークスペースの付いた `└── b` は、異なって描かれます。
U+3000 でも同じです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
値と構造の余白を混同しないためです。
有意な fixture の末尾はコードブロックには示しません。

[fixture: treeview/trailing-whitespace/box-spaces-and-tabs-dropped]
[fixture: treeview/trailing-whitespace/box-quoted-interior-space-kept]

[fixture: treeview/trailing-whitespace/trailing-bare-dropped]

[fixture: treeview/trailing-whitespace/trailing-description-dropped]

[fixture: treeview/trailing-whitespace/trailing-description-blank-dropped]

[fixture: treeview/trailing-whitespace/trailing-directive-gap-one-space]

[fixture: treeview/trailing-whitespace/blank-description-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-carried-run-directive-gap]

[fixture: treeview/comments/box-redraw-comment-prefix-directive-gap]

[fixture: treeview/trailing-whitespace/trailing-quoted-interior]

[fixture: treeview/trailing-whitespace/trailing-comment-kept]

[corpus fixture: treeview/box-trim-unicode-tail]

[corpus fixture: treeview/box-tail-branch-no-carry]

[fixture: treeview/tabs/box-redraw-description-tail-dropped]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[corpus fixture: treeview/box-tab-quoted]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/tabs/box-redraw-branch-excluded-tail-trim]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/description-blocks/box-redraw-common-prefix-tab-kept]

[fixture: treeview/carried-indentation/box-redraw-comment-empty-gap]

[fixture: treeview/carried-indentation/box-redraw-directive-gap]

[fixture: treeview/carried-indentation/box-redraw-blank-space-carry]

[fixture: treeview/carried-indentation/box-redraw-carried-run-move-once]

[fixture: treeview/comments/box-redraw-move-comment-prefix-once]

[fixture: treeview/carried-indentation/box-redraw-carry-class-in-box]

[fixture: treeview/carried-indentation/box-redraw-carry-icon-in-box]

[corpus fixture: treeview/box-tail-decoration-directive-line]

[corpus fixture: treeview/box-tail-decoration-selected-semicolon]

[corpus fixture: treeview/box-tail-decoration-comment-line]

[corpus fixture: treeview/box-tail-decoration-empty-line]

[corpus fixture: treeview/box-tail-decoration-ls]

[corpus fixture: treeview/box-tail-decoration-ps]

[corpus fixture: treeview/box-tail-decoration-empty-block]

[corpus fixture: treeview/box-common-prefix]

### Long lines

`printWidth` で折り返しません。
ノード、注釈、description と共通値は書かれた改行を保ちます。
ただし、[Annotation lines](#annotation-lines) で寄せる注釈は除きます。
引用符で囲んだ名前の中の改行は、書かれたまま残します。
数える版の一部は、改行を名前が保つ空白として描き、
空白 1 つを置いた名前より広く描くからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を見てください。
裸名を 2 行に分けると、図が変わります。

[fixture: treeview/long-lines/long-bare-kept]

[fixture: treeview/long-lines/long-annotations-kept]

入力（エスケープ表記）:
`"treeView-beta\nR :::long-class-name icon(long-pack:long-icon-name) ## long description with words\n"`

設定: `{"printWidth":20}`

出力
([long-lines/long-annotations-kept-output.mmd](../tests/fixtures/treeview/long-lines/long-annotations-kept-output.mmd)):

```mmd
treeView-beta
  R :::long-class-name icon(long-pack:long-icon-name) ## long description with words
```

### Frontmatter yaml

安全な実効フロントマターだけを共有の保護条件付き YAML の整形処理で整えます。
`---` の行の間の YAML は、
Prettier が YAML をどこでも印字するのと同じに印字します。
キーのコロンは `key: value` です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおりです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
[flowchart](./flowchart.ja.md#フロントマターの-yaml)と同じです。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正な YAML、HTML の引用符の危険と囲みの区切りを作る本文は保ちます。
入れ子とスカラー値は `tabWidth` 0 でも最低でも空白 1 つです。
理由は[フロントマター](./compatibility.ja.md#フロントマター)と同じです。
ブロックスカラーのテキストの行に字下げがない形は拒否されます。
たとえば、`---`、`title: |`、`First`、`Second`、`---`、`treeView-beta` を、
各行に置いた形です。
普通の見出し前の付随要素は最上位の配置に従い、
2 回目の走査の `Comment` と内部の大域的なディレクティブは各 1 回印字します。
本文の `---` は名前のまま、拒否される保持 YAML は昇格も修復もしません。

[fixture: treeview/frontmatter-yaml/frontmatter-safe]
[fixture: treeview/frontmatter-yaml/frontmatter-colon-spacing]

[fixture: treeview/frontmatter-yaml/frontmatter-zero-scalar]

[fixture: treeview/frontmatter-yaml/prefix-comment]

[fixture: treeview/frontmatter-yaml/body-yaml-is-name]

[corpus fixture: treeview/div-frontmatter-invalid]

[corpus fixture: treeview/div-html-frontmatter-value]

[corpus fixture: treeview/detect-secondscan-singleline]

[corpus fixture: treeview/bare-line-space]

[corpus fixture: treeview/detect-block-after-directive]

[fixture: treeview/frontmatter-yaml/frontmatter-indented]

[fixture: treeview/frontmatter-yaml/frontmatter-closing-padding]

[fixture: treeview/frontmatter-yaml/frontmatter-html-guard]

[fixture: treeview/frontmatter-yaml/frontmatter-delimiter-guard]

入力（エスケープ表記）: `"treeView-beta\n---\nkey: value\n---\n"`

出力
([frontmatter-yaml/body-yaml-is-name-output.mmd](../tests/fixtures/treeview/frontmatter-yaml/body-yaml-is-name-output.mmd)):

```mmd
treeView-beta
  ---
  key: value
  ---
```

### Line terminators and unicode

共有の呼び出し側の EOL 処理を使います。
CR と CRLF は LF として印字処理に届き、引用、
block とディレクティブの中も出力は `endOfLine` に従います。
LS・PS は値と図種固有のコメントの文字として保ち、
Unicode の空白は ASCII の字下げへ変えません。
裸名にある Unicode の空白は、書かれたまま残します。
ASCII の空白に置き換えると、図が変わるためです。
名前の先頭では、ASCII の空白は字下げなので、名前と親が変わります。
名前の中でも、絵が変わります。
ただし、ノーブレークスペースは、絵が同じで、SVG の文字が変わります。
名前の末尾では、node の文字と図の幅（`viewBox` と `max-width`）が変わり、
U+1680 では絵も変わります。
先頭の BOM は呼び出し側が除去・復元し、共有のフロントマターの制限に従います。

[corpus fixture: treeview/space-indent-nbsp]

[test: treeview/line-terminators-and-unicode/eol-cr-structure]

[test: treeview/line-terminators-and-unicode/eol-crlf-quote]

[test: treeview/line-terminators-and-unicode/eol-output-crlf]

[test: treeview/line-terminators-and-unicode/unicode-not-indent]

[test: treeview/line-terminators-and-unicode/unicode-space-start-u3000]

[test: treeview/line-terminators-and-unicode/unicode-space-inside-nbsp]

[test: treeview/line-terminators-and-unicode/unicode-space-inside-u3000]

[test: treeview/line-terminators-and-unicode/unicode-space-end-nbsp]

[test: treeview/line-terminators-and-unicode/unicode-space-end-u3000]

[corpus fixture: treeview/line-crlf]

[corpus fixture: treeview/native-comment-ps]

[test: treeview/line-terminators-and-unicode/eol-block-and-directive]

[corpus fixture: treeview/text-double-crlf]

[corpus fixture: treeview/text-single-ls]

[corpus fixture: treeview/text-double-ps]

[corpus fixture: treeview/text-block-ls]

[test: treeview/line-terminators-and-unicode/eol-output-cr]

分岐を描くと、テキストが U+2028 か U+2029 で終わり、
空白だけを挟んでコメントかディレクティブが続くノードに分岐が付く場合は、
本体を書かれたままにします。
ノードの名前か説明、クラス、アイコンが対象です。
分岐のないノードは、その文字をテキストの最後の文字として読みます。
分岐のあるノードは、その文字をコメントかディレクティブの前の空白として読み、
独立した行に置くか、テキストの終わりでは落とすので、
2 回目の整形が 1 回目と違う読み方をし、描画も変わるからです。
`├── a`、`b`、その文字、`%%{x}%%`、空行、`└── c` は、そのまま残します。
すでに分岐があるノード、分岐が付かない本体、その文字で終わらないノード、
ディレクティブの後に `;` が続くノード、コメントの次の行に行が続くノードは、
これまでどおりに整形します。

[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-comment]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-touching]
[test: treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-comment]
[test: treeview/line-terminators-and-unicode/branch-added-class-line-separator-directive-comment]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-at-end]
[test: treeview/line-terminators-and-unicode/prefixed-name-line-separator-directive-comment-own-line]
[test: treeview/line-terminators-and-unicode/no-branch-added-name-line-separator-comment]
[test: treeview/line-terminators-and-unicode/branch-added-without-line-separator-redrawn]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-row-follows]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-at-end]
[test: treeview/line-terminators-and-unicode/branch-added-name-paragraph-separator-directive]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-spaces-directive]
[test: treeview/line-terminators-and-unicode/branch-added-name-spaces-line-separator-directive]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-two-directives]
[test: treeview/line-terminators-and-unicode/branch-added-description-line-separator-comment]
[test: treeview/line-terminators-and-unicode/branch-added-description-line-separator-directive]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-comment-directive-line-follows]
[test: treeview/line-terminators-and-unicode/branch-added-name-line-separator-directive-semicolon]

### Source order

ノード、名前、注釈、共通の代入と共有の付随要素は、重複、
空値と上書きも含めて全出現を原順に保ち、独立したディレクティブは、
[Comments](#comments) が字下げするものを除き、第 1 列に置きます。
`treeView-beta`、コメント行、`%%{x}%%`、`R` が順に並ぶ入力では、
コメントとノードに合わせてディレクティブを空白 2 つで字下げすると、
書かれた形を受理する版がどれも拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
第 1 列に置く規則は [Comments](#comments) を参照してください。
重複する名前も原順に残し、重複を残します。
兄弟の 2 つの名前を入れ替えると図が変わり、重複を除くと図が変わるためです。
名前の後に書いた注釈は順を保ち、
`accTitle` と `title` のような共通の行も順を保ちます。
入れ替えても、同じに描かれますが、先にあるものは、書き手が、
先に見せたいものでありえます。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
空値の最後の共通代入は、前の値の反映を抑えるので、空値でも残します。
`│` だけの行は罫線モードを選ばず、
mermaid.js は字下げモードのノードとして読みます。
その行を除くと図が変わるため、残します。
上の規則で許された構造の罫線だけを描き直し、
条件を満たす枝付き注釈とその装飾を移します。
前置部分の任意文字と値内の罫線の綴りは保ちます。
構造の太さ、ダッシュの数、兄弟の印と普通の外側の装飾は、
読む森を示すために選び直します。

[corpus fixture: treeview/db-duplicate-names]
[corpus fixture: treeview/common-repeat-empty]
[fixture: treeview/repeated-annotations/repeat-mixed]
[fixture: treeview/title/common-order-all-four]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/source-order/source-duplicate]

[fixture: treeview/source-order/comment-before-standalone-directive]

[fixture: treeview/source-order/source-unused-title]

[fixture: treeview/source-order/source-empty-common]

入力（エスケープ表記）: `"treeView-beta\nR\n X\n X\nR\n"`

出力
([source-order/source-duplicate-output.mmd](../tests/fixtures/treeview/source-order/source-duplicate-output.mmd)):

```mmd
treeView-beta
  R
    X
    X
  R
```

[fixture: treeview/branch-prefixes/rounding-half]

[fixture: treeview/branch-prefixes/box-redraw-redraw-ancestor-guide]

[fixture: treeview/branch-prefixes/box-redraw-deep-jump]

[fixture: treeview/branch-prefixes/box-redraw-file-parent]

[fixture: treeview/branch-prefixes/box-redraw-multi-root-redraw]

[fixture: treeview/branch-prefixes/box-redraw-flat-forest-branches]

[fixture: treeview/branch-prefixes/box-redraw-heavy-to-light]

[fixture: treeview/branch-prefixes/box-redraw-one-dash-to-two]

[corpus fixture: treeview/box-first-branch-leading-text]

[fixture: treeview/branch-prefixes/box-redraw-opening-quote-in-prefix]

[corpus fixture: treeview/box-description-branch]

[fixture: treeview/branch-prefixes/box-redraw-directive-in-prefix-keep]

[fixture: treeview/branch-prefixes/box-redraw-selected-semicolon-keep]

[fixture: treeview/branch-prefixes/box-redraw-non-init-directive-keep]

[test: treeview/branch-prefixes/box-redraw-comment-region-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-multiline-directive-in-prefix]

[fixture: treeview/branch-prefixes/box-redraw-mixed-root-redraw-all-branches]

[fixture: treeview/branch-prefixes/box-redraw-explicit-multiple-roots]

[fixture: treeview/branch-prefixes/box-redraw-branch-no-dashes]

[fixture: treeview/branch-prefixes/box-redraw-unselected-semicolon-content]

[test: treeview/multiline-values/box-redraw-quote-value-ls-keep]

[test: treeview/multiline-values/box-redraw-quote-value-ps-keep]

[fixture: treeview/annotation-lines/box-redraw-repeat-prefixed-annotations-kept]

[fixture: treeview/decorations/box-redraw-decorations-guides]

[fixture: treeview/decorations/box-redraw-decoration-directive-preserved]

[fixture: treeview/decorations/box-redraw-decoration-end]

[corpus fixture: treeview/box-decoration-only]

[fixture: treeview/multiline-values/box-redraw-value-quote-keep]

[fixture: treeview/multiline-values/box-redraw-value-block-keep]

[fixture: treeview/multiline-values/box-redraw-value-prefix-width-preserved]

[fixture: treeview/accessibility-lines/box-redraw-common-tab-prefix-preserved]

[fixture: treeview/annotation-lines/box-redraw-sole-common-mode-selector-preserved]

[fixture: treeview/decorations/value-owner]

[corpus fixture: treeview/box-annotation-prefix]

[corpus fixture: treeview/box-common-prefix]

[corpus fixture: treeview/box-prefix-common-block-two-prefixes]

[corpus fixture: treeview/box-comment-indent-carry]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-icon]

[fixture: treeview/annotation-lines/box-redraw-join-prefixed-description]

[fixture: treeview/annotation-lines/box-redraw-join-overwritten-in-order]

[fixture: treeview/annotation-lines/box-redraw-keep-after-description]

[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-child]

[fixture:
treeview/annotation-lines/box-redraw-annotation-decoration-before-sibling]

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]

[fixture: treeview/multiline-values/box-redraw-value-width-changes]

[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]

[fixture: treeview/multiline-values/box-redraw-value-entity-width]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/semicolons/box-redraw-protected-line-and-enclosed-prefix]

[fixture:
treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

[fixture: treeview/tabs/box-redraw-tab-prefix]

[test: treeview/tabs/box-redraw-use-tabs-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-fixed4]

[test: treeview/tabs/box-redraw-tabwidth-zero-tabs-fixed4]

[fixture: treeview/branch-prefixes/box-redraw-siblings-after-subtree]

[test: treeview/tabs/box-redraw-combined-zero-tabs]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

### Final newline

普通の受理入力は、空本文、ノード、共通文、閉じた block と comment を含め、
設定の改行 1 個で終えます。
値の末尾は保ち、保護・原文保持の終端は共有の例外に従います。
Prettier は、行の終わりの空白とタブを、JavaScript、CSS、YAML、
Markdown で取り除き、ほかの空白文字は YAML が残します。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
閉じていないディレクティブの最後の文字の後の空白とタブを取り除く形を与えます。
treeView は、閉じていないディレクティブを、空白でない最後の文字まで読みます。
単独の行にあるときと、ブロックの後の行にあるときのほか、
ノード（引用名と裸の名前）、説明（`## d`）、アイコン、title、
`accTitle:` と `accDescr:` の行、`:::` の後ろのクラス、
罫線モードのノードの行にあるときもそうです。
引用名の後ろとクラスの後ろでは、ディレクティブをそれに接して書き、
空白を挟んで書くと拒否されます。
ここでは U+2028、U+2029、U+0085、U+180E、U+200B を空白でない文字に数えます。
その文字の後ろの空白は落とします。
落とすのは U+0009 から U+000D（タブ、LF、垂直タブ、改ページ、CR）、U+0020、
U+00A0、U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF で、
これらと一緒に空行も落ちます。
改行 1 つでテキストを終えます。
テキストがその文字の直後で終わるときも同じです。
Prettier はファイルを改行 1 つで終えるので、
未完ディレクティブの末尾の空白を除いた後の最後の改行 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
`%%{unfinished` と空白 2 つは `%%{unfinished` と改行を、
`"R"%%{unfinished` と空白 2 つは `"R"%%{unfinished` と改行を印字します。
Prettier はファイルを改行 1 つで終えるので、
引用名に接する未完ディレクティブの後の、最後の改行 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ディレクティブの名前の後ろの U+2028 と U+2029 は、
mermaid.js がディレクティブと一緒に取り除くので、ほかの空白と同じく落とします。
`%%{unfinished` と U+2028 は `%%{unfinished` と改行を印字します。
拒否される未使用の字下げの連なりは、両端の空白を除いて受理させません。

[fixture: treeview/final-newline/eof-node]
[fixture: treeview/final-newline/eof-open-directive]
[fixture: treeview/final-newline/eof-open-directive-trailing-blanks]
[test: treeview/final-newline/open-directive-nothing-after]
[test: treeview/final-newline/open-directive-two-spaces]
[test: treeview/final-newline/open-directive-tab]
[test: treeview/final-newline/open-directive-no-break-space]
[test: treeview/final-newline/open-directive-u3000]
[test: treeview/final-newline/open-directive-bom]
[test: treeview/final-newline/open-directive-vertical-tab]
[test: treeview/final-newline/open-directive-form-feed]
[test: treeview/final-newline/open-directive-line-break]
[test: treeview/final-newline/open-directive-crlf]
[test: treeview/final-newline/open-directive-spaces-line-break]
[test: treeview/final-newline/open-directive-empty-lines]
[test: treeview/final-newline/open-directive-line-break-spaces]
[test: treeview/final-newline/open-directive-u2028]
[test: treeview/final-newline/open-directive-u2029]
[test: treeview/final-newline/open-directive-space-u2028]
[test: treeview/final-newline/open-directive-u2028-space]
[test: treeview/final-newline/open-directive-nel]
[test: treeview/final-newline/open-directive-zero-width-space]
[test: treeview/final-newline/open-directive-u1680]
[test: treeview/final-newline/open-directive-u2000]
[test: treeview/final-newline/open-directive-u200a]
[test: treeview/final-newline/open-directive-u202f]
[test: treeview/final-newline/open-directive-u205f]
[test: treeview/final-newline/open-directive-after-node-u2029]
[test: treeview/final-newline/open-directive-after-node-u0085]
[test: treeview/final-newline/open-directive-after-node-u180e]
[test: treeview/final-newline/open-directive-after-node-u2003]
[test: treeview/final-newline/open-directive-after-title-two-spaces]
[test: treeview/final-newline/open-directive-after-title-u2029]
[test: treeview/final-newline/open-directive-after-acctitle-two-spaces]
[test: treeview/final-newline/open-directive-after-acctitle-u2029]
[test: treeview/final-newline/open-directive-after-accdescr-two-spaces]
[test: treeview/final-newline/open-directive-after-accdescr-u2029]
[test: treeview/final-newline/open-directive-after-class-two-spaces]
[test: treeview/final-newline/open-directive-after-description-two-spaces]
[test: treeview/final-newline/open-directive-after-icon-two-spaces]
[test: treeview/final-newline/open-directive-after-description-block-two-spaces]
[test: treeview/final-newline/open-directive-after-box-node-two-spaces]
[test: treeview/final-newline/open-directive-after-class-u2029]
[test: treeview/final-newline/open-directive-after-quoted-name-space-rejected]
[test: treeview/final-newline/open-directive-after-class-space-rejected]
[test: treeview/final-newline/open-directive-after-node-no-break-space]
[test: treeview/final-newline/open-directive-after-node-u3000]
[test: treeview/final-newline/open-directive-after-node-bom]
[test: treeview/final-newline/open-directive-after-node-vertical-tab]
[test: treeview/final-newline/open-directive-after-node-form-feed]
[test: treeview/final-newline/open-directive-after-node-u1680]
[test: treeview/final-newline/open-directive-after-node-u2000]
[test: treeview/final-newline/open-directive-after-node-u200a]
[test: treeview/final-newline/open-directive-after-node-u202f]
[test: treeview/final-newline/open-directive-after-node-u205f]
[test: treeview/final-newline/open-directive-after-bare-node-two-spaces]
[test: treeview/final-newline/open-directive-u180e]
[test: treeview/final-newline/open-directive-u2003]
[test: treeview/final-newline/open-directive-after-node-nothing-after]
[test: treeview/final-newline/open-directive-after-node-two-spaces]
[test: treeview/final-newline/open-directive-after-node-tab]
[test: treeview/final-newline/open-directive-after-node-u2028]
[test: treeview/final-newline/open-directive-after-node-line-break-spaces]

[fixture: treeview/final-newline/eof-comment]

[fixture: treeview/final-newline/eof-block]

[fixture: treeview/final-newline/eof-bare-tail]

[fixture: treeview/final-newline/eof-extra-blanks]

[corpus fixture: treeview/tail-quoted-open-directive]

[fixture: treeview/final-newline/eof-native-comment-space]

[corpus fixture: treeview/header-only]

[corpus fixture: treeview/common-title-eof]

[corpus fixture: treeview/gram-quoted-tail-space-next-indent]

入力（エスケープ表記）: `"treeView-beta\naccDescr {}"`

出力
([final-newline/eof-block-output.mmd](../tests/fixtures/treeview/final-newline/eof-block-output.mmd)):

```mmd
treeView-beta
  accDescr {}
```

### Specified readings

既存の六つの差異を使います。
directive-as-token-boundary、ignored-semicolon-as-token-boundary、
html-tag-in-frontmatter、embedded-data-opaque、bare-percent-line-before-header、
c4-keyword-anywhere です。
空の引用名と `icon()` は受理される構文です。
拒否される文法は修復しません。
受理されたコーパスの入力を、記録があれば仕様の Db と比較します。
素の mermaid.js が拒否した場合、素の Db はなく、
treeview 固有の内容を解釈しない受理設定はありません。

[corpus fixture: treeview/directive-header-inside]

[corpus fixture: treeview/semicolon-class-inside]

[corpus fixture: treeview/div-html-frontmatter-accept]

[corpus fixture: treeview/div-html-frontmatter-reject]

[corpus fixture: treeview/div-frontmatter-invalid]

[corpus fixture: treeview/bare-line-nbsp]

[corpus fixture: treeview/c4-container-bare]

[corpus fixture: treeview/box-mixed-reject]

[corpus fixture: treeview/box-empty-branch-after-decoration]

[corpus fixture: treeview/gram-invalid-icon]

### Markdown fences

外側の字下げを除いた本文へ同じ規則を適用し、囲みの区切り、
リストと引用の列は Markdown 側に任せます。
値の継続列へ呼び出し側の列を足しません。
引用符で囲んだ名前の継続行の列は、Db の名前の一部で、図も変わります。
`"first\n last"` と `"first\n   last"` は別の名前なので、
呼び出し側の列を足すと名前が変わります。
呼び出し側の出力と冪等性は本文の Db とは別に検査します。
呼び出し側は最後のコード行の余白を落としうるため、
原文のバイト保持に制限があります。
引用内の余白は引用内に残します。
拒否されるコードブロックは呼び出し側の経路に従い、
その経路も原文の余白を落としえます。

[test: treeview Markdown: top-level]

[test: treeview Markdown: list]

[test: treeview Markdown: quote]

[test: treeview Markdown: zero]

[test: treeview Markdown: tabs]

[test: treeview Markdown: carried-indent]

[test: treeview Markdown: box]

[test: treeview Markdown: description]

[test: treeview Markdown: frontmatter]

[test: treeview Markdown: final-bare-padding]

[test: treeview Markdown: quoted-interior]

[test: treeview Markdown: rejected]
