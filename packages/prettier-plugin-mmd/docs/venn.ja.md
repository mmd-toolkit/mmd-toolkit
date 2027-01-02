# Venn の整形規則

英語版: [venn.md](./venn.md)

`venn-beta` を整形する規則です。
[Venn の構文](../../spec/docs/diagrams/venn.ja.md)と
[木](../../spec/docs/ast/venn.ja.md)に従います。
mermaid.js の読み方を保ち、Db が同じ複数の形から選ぶ場合は理由を示します。

以下の語を使います。

- **宣言**は `set` か `union` の文です。
  **名前の一覧**は宣言の集合か text・style の対象です。
- **明示の text** は対象を書きます（`text A item`）。
  **暗黙の text** は `targets: null`（`  text item`）で、
  **モード**が有効な間は最後の宣言を使います。
  正の字下げは構文を選び、入れ子は表しません。
- **値**は書かれた名前、id、ラベル、サイズ、style の値、title です。
  **外側の空白**は値、コメントとディレクティブの外にあります。
- **ディレクティブ**は `%%{ ... }%%` で、図を読む前に除かれます。
  **単独のコメント**は行を占め、**後続コメント**は同じ行のテキストに続きます。
  **図コメント**は Venn の読み手が扱い、共通コメント領域は先に除かれます。
  **飲み込まれる断片**は直前のコード単位で、`VennIgnoredText` に記録されます。
- **行**は CR・CRLF の正規化後の LF で終わります。
  **行規則の区間**は共通のセミコロンの規則が読む範囲です。
  ディレクティブの外の改行、U+2028、U+2029 で終わり、
  ディレクティブと除去済みの共通コメント領域を除いて読みます。
  図コメント内の区切りも区間を終えます。
  正確な大小文字の `style` か `classDef`、コロン、
  空白を挟まない後のハッシュと後のセミコロンが、
  区間の最後のセミコロンを除去対象にできます。
  [共通の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
  を参照してください。
- **保護する範囲**（**保持部分**）はプリンターが保つ接頭部です。
  最後のセミコロンまでと、端にかかる値、コメント、
  ディレクティブの全体を含みます。
  複数の行規則の区間にまたがることがあります。
  図コメントを Unicode 区切りで切ると、内容が図の構文として現れたり、
  行規則が選ぶセミコロンが変わったりするためです。
  端にかかる値は全体を保ちます。

  [fixture: line-rule-and-kept-lines/crossing-multiline-value]

入出力の例は固定の整形フィクスチャへリンクします。
エスケープ表記の `\n` は LF、`\r` は CR、`\t` はタブ、
`\u2028` と `\u2029` は Unicode 区切りを表します。
図内のバックスラッシュではありません。
[文書と fixture](./development.ja.md#文書と-fixture)を参照してください。

## 規則

### Header

正確な `venn-beta` ヘッダーを1列目に置き、図の始まりを見つけやすくします。
通常のヘッダー行の文は本文の行へ移し、接する断片、ディレクティブ、
保持部分の関係は保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行の中で何かの後に続くコメントの前の空白とタブを、空白 1 つにします。
Prettier は `x = 1;   // c` を `x = 1; // c` と印字します。
ヘッダーの後の `;` に続くコメント（`venn-beta;%% c`）は、
それでも `;` に接したままです。
対象にするどの版も、`venn-beta; %% c` を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: venn/header-before-comment]
[corpus fixture: venn/header-before-directive]
[corpus fixture: venn/header-before-frontmatter-comment]
[corpus fixture: venn/header-statement-tab]
[fixture: venn/header/header-comment-fragment]
[corpus fixture: venn/db-form-set] [fixture: venn/header/header-inline]
[fixture: venn/header/header]
[fixture: venn/header/header-leading-inline-directive]
[corpus fixture: venn/header-only-lf] [corpus fixture: venn/header-only]
[fixture: venn/header/header-semicolon-prefix]
[fixture: venn/header/header-title]
[fixture: venn/header/header-trailing-comment]

入力（エスケープ表記）:

```json
"venn-beta set A"
```

出力
([header/header-inline-output.mmd](../tests/fixtures/venn/header/header-inline-output.mmd)):

```mmd
venn-beta
  set A
```

仕様の
[`c4-keyword-anywhere`](../../spec/docs/known-divergences/c4-keyword-anywhere.ja.md)
の乖離では、名前や値の C4 の語は Venn の振り分けを変えません。
受理するこれらの入力は Venn の整形規則に従います。

[corpus fixture: venn/div-c4-bare-identifier]
[fixture: venn/header/div-c4-detector]

入力（エスケープ表記）:

```json
"venn-beta\nset \"C4Container\""
```

出力
([header/div-c4-detector-output.mmd](../tests/fixtures/venn/header/div-c4-detector-output.mmd)):

```mmd
venn-beta
  set C4Container
```

### Indentation

空白の設定の1段は `tabWidth: 0` でも1文字以上にします。
`useTabs` はタブのままです。
暗黙の text の最後の字下げ文字を除くと、対象にするどの版でも拒否されるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
正の印が必要なのは暗黙の text だけです。
ほかに字下げがないとき、対象にするどの版も、
先行するディレクティブの間の空白を除いた形を拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
ほかの文は `tabWidth` が与える字下げにします（`tabWidth: 0` では字下げなし）。

[fixture: venn/indentation/tab-width-0]
[fixture: venn/indentation/tab-width-0-leading-directive]
[fixture: venn/indentation/tab-width-0-kept]
[fixture: venn/indentation/tab-width-0-kept-leading-directive]
[fixture: venn/indentation/tab-width-0-internal-marker]
[fixture: venn/indentation/tab-width-0-use-tabs]

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、`set`、`union`、`style`、
`title` の文は、ヘッダーより設定の1段だけ深く置きます（`tabWidth`、`useTabs`）。
Prettier がブロックの中の行をそう印字するためです。
暗黙の text は、さらに1段深くします。
対象を書かず、上の `set` や `union` の対象を取る文なので、その文の列に置くと、
どれのものかが見えないためです。
`tabWidth: 0` では、上で述べた理由で、その1段を 1 文字にします。
mermaid.js は `set`、`union`、`style`、`title` の前の字下げを読み飛ばすので、
字下げは読みを変えません。
モードが有効な間は、`text` の前の空白が暗黙の text を選ぶので、
対象つき text（`text A item`）は、モードによらずヘッダーと同じ位置に置きます。
字下げすると読み方が変わることがあり、
モードで形が変わらない1つの形にするためです。
モードが有効な間は正の字下げが暗黙の構文を選びます。
字下げの幅は、mermaid.js にとってそれ以上の意味を持ちません。
宣言がモードを有効にし、後の通常の行頭の文が解除し、次の宣言が再び有効にします。
文の前のコメント行とディレクティブの行は、その文と同じ位置に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、本文の文がすべて `set`、
`union`、`style`、`title` のとき、単独のコメント行とディレクティブ行は、
ヘッダーより 1 段深く置きます。
最初の文の前と最後の文の後も同じです。
Prettier がブロックの中の行をそう印字するためです。

[corpus fixture: venn/db-indent-width]
[fixture: venn/indentation/ordinary-statements-stand-one-step-deep]
[fixture: venn/indentation/explicit-text-stays-at-the-header]
[fixture: venn/indentation/comment-and-directive-lines-follow-the-statement]
[corpus fixture: venn/db-form-indent-id-label]
[corpus fixture: venn/db-form-indent-number]
[corpus fixture: venn/db-form-indent-string]
[corpus fixture: venn/db-form-indent-string-label]
[corpus fixture: venn/db-indent-after-header-set]
[corpus fixture: venn/db-indent-after-indented-set]
[corpus fixture: venn/db-indent-after-indented-union]
[corpus fixture: venn/db-indent-after-union]
[fixture: venn/indentation/explicit-indent-unsafe]
[corpus fixture: venn/db-indent-id-eof] [fixture: venn/indentation/indent-four]
[fixture: venn/indentation/indent-tabs] [fixture: venn/indentation/indent-width]
[fixture: venn/indentation/leading-directives-positive]
[fixture: venn/indentation/leading-directives-zero]
[fixture: venn/indentation/marker-kept-prefix]
[fixture: venn/indentation/mode-end-explicit]
[fixture: venn/indentation/mode-end-style]
[fixture: venn/indentation/mode-end-title]
[corpus fixture: venn/db-form-text-id]
[fixture: venn/indentation/mode-no-current]
[fixture: venn/indentation/mode-reenabled]
[fixture: venn/indentation/union-positive-widths]

入力（エスケープ表記）:

```json
"venn-beta\n    set A\n         text one\n text two"
```

出力
([indentation/indent-width-output.mmd](../tests/fixtures/venn/indentation/indent-width-output.mmd)):

```mmd
venn-beta
  set A
    text one
    text two
```

ただし、ディレクティブだけの行の前の行が、
名前か `style` の値の末尾の `title` (大文字小文字は問いません) と、
それに接するディレクティブ、mermaid.js が無視する `;`、
行末の空白とタブだけで終わる場合は、そのディレクティブの行を 1 桁目に置きます。
接する 2 つのディレクティブは間に空白を置いて印字するので、
こうした行の 1 行目にその 2 つがあれば、
空行の後に字下げして置きます（[空行](#blank-lines) を参照）。
詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)
を参照してください。
その行のディレクティブの前に空白が付く場合（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）は、行はそのようには終わらないので、
後の行はほかの行と同じく字下げします。
mermaid.js はテキストを読む前にディレクティブとコメント行を除くので、
`title` と改行とディレクティブの行の字下げが題として読まれます
([規則 12](../../spec/docs/diagrams/venn.ja.md#単位と文脈))。
mermaid.js はその題を拒否します。
ただし、`title` の前にテキストのある `style` の値の後では、
値から `title` を外し、字下げを図の題として読みます。
空行の後では、ディレクティブの前の空白は読まれないので、その行は字下げします。
mermaid.js は `%%` のコメント行を前の空行と一緒に取り除くので、
ディレクティブまでに `%%` のコメント行が続かない空行だけを数えます。

[fixture: indentation/comment-line-after-set-named-title]
[fixture: indentation/directive-after-set-named-title-with-trailing-space]
[fixture: indentation/directive-after-set-named-uppercase-title]
[fixture: indentation/directive-after-text-named-title]
[fixture: indentation/directive-after-style-value-title]
[fixture: indentation/directive-after-style-value-of-title-alone]
[fixture: indentation/directive-after-title-and-empty-line] [fixture:
indentation/directive-after-title-empty-line-and-directive-comment-line]

`title` の行のディレクティブの前に空白がある場合と、
mermaid.js が次に読む行が空の場合 (テキストの末尾のコメントの後を含みます) は、
ほかの行と同じく字下げします。

[fixture: indentation/touching-directives-after-set-named-title]
[fixture: indentation/directive-after-spaced-directive-after-title]
[fixture: indentation/empty-line-after-set-named-title]
[fixture: indentation/directive-after-set-named-title-before-end-comment]
[fixture: indentation/directive-after-set-named-title]
[fixture: indentation/directive-after-union-ending-with-title]
[fixture: indentation/directive-after-title-with-directive-and-ignored-semicolon]

ヘッダーより前のコメント行と指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/comments-align]
[fixture: indentation/directive-before-the-header-at-the-first-column]

### Statements one per line

通常の完結した文は 1 行ずつにします。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、各文をそれぞれの行に印字します。
宣言と同じ行に続く style、対象つき text、title は同じ行に保ちます。
分けると行頭の文が暗黙モードを解除するためです。
同じ行の宣言の列は分けられます。
各宣言が同じモードを有効にするためです。
保持する組は、
同じ行の後の宣言がモードを更新して分けても害がない場合も分けません。
後ろに字下げした `text item` がある `set A style A fill:red set B` の `set B`
が、その宣言です。
`set B` がないと、`style` を別の行に置いたとき、
mermaid.js はその `text` の行を拒否します。
組は `set B` があってもなくても保つので、後ろに宣言を足しても消しても、
組の印字は変わりません。
title は行の残りを値として取るので、title の後の文に見える語は分けられません。
飲み込まれる断片は書かれた行の隣とともに保ちます。
文字列の中の `;` のように、`;` がある行で文を同じ行に残すのは、
文の間で改行すると、行の規則が無視する `;` が変わる所だけです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。
同じ行に残る文の間に空白があるときは、空白 1 つです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
続くものの間の空白とタブの連なりに、空白 1 つを与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。

[corpus fixture: venn/db-indent-after-same-line-explicit-text]
[fixture: venn/statements-one-per-line/directive-in-declaration-group]
[corpus fixture: venn/db-indent-after-same-line-style]
[corpus fixture: venn/db-indent-after-same-line-title]
[corpus fixture: venn/header-statement-on-line]
[fixture: venn/statements-one-per-line/declaration-runs]
[fixture: venn/statements-one-per-line/header-declaration-group]
[fixture: venn/statements-one-per-line/ordinary-semicolon-repair-control]
[fixture: venn/statements-one-per-line/same-line-declaration-reset]
[fixture: venn/statements-one-per-line/same-line-style-kept]
[fixture: venn/statements-one-per-line/same-line-style-split-unsafe]
[fixture: venn/statements-one-per-line/same-line-text-kept]
[fixture: venn/statements-one-per-line/same-line-text-split-unsafe]
[fixture: venn/statements-one-per-line/same-line-title-kept]
[fixture: venn/statements-one-per-line/same-line-title-split-unsafe]
[fixture: venn/statements-one-per-line/same-line-title-value]
[fixture: venn/statements-one-per-line/split-inline-directive]
[fixture: venn/statements-one-per-line/statements-split-control]
[fixture: venn/statements-one-per-line/statements-split]
[fixture: venn/statements-one-per-line/title-not-two-statements]

[fixture: venn/statements-one-per-line/semicolon-line-split]
[fixture: venn/line-rule-and-kept-lines/line-rule-cross-statement]

入力（エスケープ表記）:

```json
"venn-beta set A   style A fill : red\n text item"
```

出力
([statements-one-per-line/header-declaration-group-output.mmd](../tests/fixtures/venn/statements-one-per-line/header-declaration-group-output.mmd)):

```mmd
venn-beta
  set A style A fill: red
    text item
```

### Blank lines

通常の空行の列は1行にまとめ、本文の両端の空行を除きます。
Prettier は JavaScript、CSS、YAML、Markdown で、
通常の空行を項目の間で最大 1 行にし、ブロックとテキストの両端から除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
Venn 図の空行にもこの形を与えます。
値の空行と保護する図コメントの隙間は保ちます。
字下げのない `%%{ }%%` の前では、
空行と空でない空白・タブだけの行でモードが異なります。
ソース行を結ぶ共通コメント領域の境界も保ちます。

[fixture: venn/blank-lines/blank-before-empty-braces-explicit]
[fixture: venn/blank-lines/blank-before-indented-empty-braces]
[fixture: venn/blank-lines/blank-in-value]
[fixture: venn/blank-lines/blank-runs]
[fixture: venn/blank-lines/comment-groups]
[corpus fixture: venn/db-indent-after-blank]
[corpus fixture: venn/db-indent-blank-line]
[corpus fixture: venn/gram-indent-after-empty-braces-explicit-id]
[corpus fixture: venn/gram-indent-after-empty-braces-explicit-string]
[corpus fixture: venn/gram-indent-after-empty-braces-explicit-target-list]
[corpus fixture: venn/lex-indent-indented-empty-braces-after-blank]
[corpus fixture: venn/lex-indent-set-blank-directive]
[corpus fixture: venn/lex-indent-set-empty-braces-blank]
[corpus fixture: venn/lex-indent-set-two-empty-braces]
[corpus fixture: venn/lex-indent-spaces-before-empty-braces]
[corpus fixture: venn/lex-indent-tab-line-before-empty-braces]
[corpus fixture: venn/lex-indent-union-blank-directive]
[corpus fixture: venn/lex-unindented-blank-followed-comment]
[fixture: venn/blank-lines/directive-groups]
[fixture: venn/blank-lines/fragment-gaps]
[fixture: venn/blank-lines/mode-trivia]
[fixture: venn/blank-lines/whitespace-before-empty-braces]

`title` で終わる行 (大文字小文字は問いません。
名前か `style` の値の末尾です) の後には、
mermaid.js が次の行と合わせて題に読む場合に、空行を印字します。
mermaid.js は `title`、改行を含む空白 1 文字、
`#` か `;` か改行の前までの文字を題に読みます
([規則 12](../../spec/docs/diagrams/venn.ja.md#単位と文脈))。
空行があると、最初の改行の次の文字が改行になります。
行末に空白を残しても同じになりますが、編集ツールが消すことが多く、
消えると図が拒否されるか、題が付きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間) により、
同じ隙間にシーケンス図と要求図が印字する空行を使います。
mermaid.js はコメント行を、その前の空行とディレクティブの行ごと取り除くので、
空行は後に続く最後のコメント行の後に置きます。
`title` で終わる行の後でテキストが終わるなら、空行は要りません。
ディレクティブ 1 つだけの行が続き、その後にコメント行がないときも、
空行までのその行を 1 桁目に置くので ([字下げ](#indentation)を参照)、
空行は要りません。

[fixture: venn/blank-lines/title-as-set-name]
[fixture: venn/blank-lines/uppercase-title-as-set-name]
[fixture: venn/blank-lines/title-as-style-value]
[fixture: venn/blank-lines/title-before-ignored-semicolon-and-space]
[fixture: venn/blank-lines/title-before-percent-line]
[fixture: venn/blank-lines/title-before-comment-after-empty-line]
[fixture: venn/blank-lines/title-before-unclosed-directive]
[fixture: venn/blank-lines/title-before-directive-and-percent-line]
[fixture: venn/blank-lines/title-before-touching-directive-line]
[fixture: venn/blank-lines/title-before-comment-at-end]
[fixture: venn/blank-lines/title-before-ignored-semicolon-and-directive-line]
[fixture: venn/blank-lines/title-before-ignored-semicolon-and-directive-at-end]

入力
([blank-lines/blank-runs-input.mmd](../tests/fixtures/venn/blank-lines/blank-runs-input.mmd)):

```mmd

venn-beta


set A


set B

```

出力
([blank-lines/blank-runs-output.mmd](../tests/fixtures/venn/blank-lines/blank-runs-output.mmd)):

```mmd
venn-beta
  set A

  set B
```

### Comments

単独のコメントは次の文にそろえ、末尾では最後の文にそろえます。
その段の理由は、[Indentation](#indentation) を参照してください。
前のものに接する後続コメントの前にも空白 1 つを置きます。
ただし、行に残る `;` の後は接したまま残します。
`style` 文の末尾の `;` のように整形ツールが落とす `;` は印字されないので、
コメントは値の後に空白 1 つを置きます。
`style A fill:#abc;%% c` は `style A fill: #abc %% c` と印字します。
`title` という語の後のコメントも、大文字小文字を問わず、
間にディレクティブがあっても接したまま残します。
そこに空白を置くと語とコメントが title の行になり、
対象にするすべての版が拒否するためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
そのため `set title%% c` は変えません。
`A-title` のように語で終わる名前は別の語なので、空白を置きます。

[fixture: venn/comments/comment-touching-after-dropped-semicolon]
[fixture: venn/comments/title-word-touching-comment-kept]
[fixture: venn/comments/title-word-upper-case-touching-comment-kept]
[fixture: venn/comments/title-word-as-a-label-touching-comment-kept]
[fixture: venn/comments/title-word-directive-touching-comment-kept]
[fixture: venn/comments/name-ending-with-title-touching-comment-spaced]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
飲み込まれる `VennIgnoredText` の断片はコメントに接したまま保ちます。
飲み込まれる `Q` の断片をコメントから離すと、
対象にするどの版でも入力が拒否されるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
字句解析は直前の断片を位置で飲み込むので、
コメントの前の隙間を足したり除いたりすると、
飲み込まれる断片が変わることがあります。
コメントが飲み込んだ必須の1文字の名前は拒否され、救うために空白は足しません。
LF・末尾までの U+2028・U+2029 を含む内容は保ちますが、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
値内のパーセント対は値のままです。
保護する隙間ではコメントとモードの境界も保ちます。

[test: a venn set with two spaces before a comment and an empty line after the comment]
[fixture: venn/comments/bare-percent-tail]
[fixture: venn/comments/comment-directives]
[fixture: venn/comments/comment-mark-value]
[fixture: venn/comments/comment-spaced] [fixture: venn/comments/comment-touch]
[fixture: venn/comments/comments-align]
[fixture: venn/comments/complete-multiletter]
[corpus fixture: venn/lex-bare-percent-between-set-and-text]
[corpus fixture: venn/lex-comment-line-before-text]
[corpus fixture: venn/lex-comment-multiple-spaces-before-text]
[corpus fixture: venn/lex-eaten-fragment-before-line-break]
[corpus fixture: venn/lex-empty-braces-percent-between-set-and-text]
[corpus fixture: venn/lex-inline-comment-spaced]
[corpus fixture: venn/lex-style-extra-id-eaten]
[fixture: venn/comments/empty-braces-tail]
[fixture: venn/comments/fragment-tail] [fixture: venn/comments/header-comment]
[fixture: venn/comments/header-only-comment]
[fixture: venn/comments/ignored-fragment]
[fixture: venn/comments/ignored-line-preserves-mode]

入力（エスケープ表記）:

```json
"venn-beta\nset A Q%% note\n text item"
```

出力
([comments/ignored-fragment-output.mmd](../tests/fixtures/venn/comments/ignored-fragment-output.mmd)):

```mmd
venn-beta
  set A Q%% note
    text item
```

### Name lists

キーワードと引数は空白1つで区切ります。
名前のコンマは直前の名前に接し、後ろを空白1つにします。
Prettier がコンマを印字する形で、mermaid.js が一覧を同じに読むからです。
これは、空白とタブについて、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は JavaScript の `return  x;` を `return x;`、
`f(a,b)` を `f(a, b);` と印字します。
引用符内の余白は、変えると SVG が変わるため、残します。
空の名前は、除くとmermaid.js は変更後の形を拒否するため、残します。
順序は書かれたまま保ちます。
重複したメンバーは、除くとmermaid.js は変更後の形を拒否するため、残します。
名前は、[Quotes](#quotes)のとおり、引用符つきか引用符なしで印字します。
引用符内の余白は、変えると SVG が変わるため、残します。
対象の順序は書かれたまま保ちます。
重複した union のメンバーは、除くと、mermaid.js は変更後の形を拒否するため、
残します。
Venn は、コンマの隣の空白があってもなくても、
引用符つきの名前を含む一覧を同じに読むので、sankey の一覧と違って、
コンマの後ろの空白は安全です。
名前の一覧の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
無視されるセミコロンは通常の隙間の規則に優先します。

[corpus fixture: venn/db-case-distinct-ids]
[corpus fixture: venn/db-empty-identifiers]
[corpus fixture: venn/db-union-repeated-member]
[corpus fixture: venn/lex-name-list-comma-directive]
[corpus fixture: venn/lex-union-empty-quoted-members]
[corpus fixture: venn/lex-union-matching-quoted-padding]
[fixture: venn/name-lists/empty-quoted-targets]
[fixture: venn/name-lists/name-order-keep]
[fixture: venn/name-lists/name-quoted-padding]
[fixture: venn/name-lists/names-comma] [corpus fixture: venn/db-form-set]
[fixture: venn/name-lists/quoted-keyword]
[fixture: venn/name-lists/directive-in-a-list]

入力（エスケープ表記）:

```json
"venn-beta\nset A\nset \"B\"\nunion A ,\"B\" , A\ntext A , \"B\" item\nstyle A ,\"B\" fill:red"
```

出力
([name-lists/names-comma-output.mmd](../tests/fixtures/venn/name-lists/names-comma-output.mmd)):

```mmd
venn-beta
  set A
  set B
  union A, B, A
text A, B item
  style A, B fill: red
```

### Labels

角括弧ラベルは名前か text の id に接します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブにこの形を与えます。
名前のラベルを開く角括弧は名前に接し、
Prettier は `x [ 0 ];` を `x[0];` と印字します。
内部の全ての文字を保ちますが、mermaid.js が除く、括弧に接する空白、タブ、
改行しない空白は除き、[引用符](#quotes)のとおりに引用符つきで印字します。
ラベルの中の空白とタブの連なりも、下の段落が述べるとおり、
空白 1 つにして印字します。
`set A[ L ]` は `set A["L"]` になります。
ラベルがディレクティブかコメント行を含むときは引用符で囲みませんが、
空白は同じように落とします。
`set A[ %%{x}%% T ]` は `set A[%%{x}%% T]` になります。
空白を除くとラベルが空になる所では、空白を残します。
`set A[ %%{x}%% ]` と、mermaid.js が `;` を無視する `set "style:#x"[ ; ]` は、
書かれたまま残します。
対象にするすべての版は、
`set A[%%{x}%%]` と `set "style:#x"[;]` を拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
引用符で囲まないラベルが、ディレクティブを除くと `%%` で始まるときは、
`[` の後の空白は残します。
`%%` が括弧に接すると、コメントが始まるからです。
`set A[ %%{x}%%%%y]` は書かれたまま残ります。
引用符の中の `%%` はコメントを始めないので、
`set A[ %%y; ]` は `set A["%%y;"]` と印字します。
保つ `;` のある行でも空白は落とします。
ただし、[行の規則と保持する行](#line-rule-and-kept-lines)のとおり、
行の規則が読む範囲は除きます。
その範囲の外の空白を落としても `;` は動かないので、
行の規則は同じ `;` を選びます。
`set A[ a; ]` は `set A["a;"]` に、`set B[ a;b ]` は `set B["a;b"]` になります。
空白が、行の規則が読むかもしれない行の `:` と `#` の間にあるときは、
空白 1 つを残します。
空白があるかどうかが、無視される `;` を決めるからです。
`set "style:"[ #x; ]` は `set "style:"[ #x;]` になり、
`:` の前に `style` がない `set "a:b"[ #x; ]` は `set "a:b"["#x;"]` になります。
行は印字した後の行です。
`set A[style: a ] set B[#x;]` は行を分けるので、`A` の行には後ろに `#` がなく、
`A` は `set A["style: a"]` になります。
ディレクティブの中の `style`、`:`、`#`、`;` は、
規則が読まないので区間を作りません。
`set "style:"[ #x ]%%{init:{"a":";"}}%%` は
`set "style:"["#x"] %%{init:{"a":";"}}%%` になります。

[fixture: labels/bracket-padding-line-rule-chars-in-directive]
[fixture: labels/percent-after-bracket-with-semicolon]

行の途中の `%%` はコメント行ではないので、規則はそのテキストを読みます。
`set "style:b"[ #x ] %% c;` は `set "style:b"[ #x] %% c;` になり、
`set "classDef:#a;style:"[ x ]%%#c;` は変わりません。

[fixture: labels/bracket-padding-line-rule-chars-in-comment]

U+2028 や U+2029 を含む空白は、書かれたまま残します。

[fixture: labels/bracket-padding-with-directive-or-semicolon]
[fixture: labels/bracket-padding-in-style-rule-stretch]
[test: U+2028 inside the brackets of a venn label]
[test: U+2029 inside the brackets of a venn label]
[test: U+2028 inside the brackets of a venn label with a semicolon]
[test: U+2029 inside the brackets of a venn label with a semicolon]
[fixture: labels/bare-label-padding-dropped]
[fixture: labels/comment-line-label-padding-dropped]
[fixture: labels/directive-only-label-padding-kept]
[fixture: labels/ignored-semicolon-only-label-padding-kept]
[fixture: labels/comment-line-only-label-padding-dropped]
[fixture: labels/bracket-padding-on-the-printed-line]

ラベルでは、引用符の中でも、空白とタブの連なりを空白 1 つにして印字します。
ラベルの語と語の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
引用符つきの空白だけのラベルは引用符を保ち、空白は 1 つにして印字します。
`set` のラベルと `union` のラベルの連なりは、
設定が `white-space` を宣言する図でも、空白 1 つにして印字します。
`text` 文のラベルは HTML として描くので、
設定が `white-space` を宣言する図では連なりを残します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: venn/labels/set-label-runs-collapsed]
[fixture: venn/labels/union-label-runs-collapsed]
[fixture: venn/labels/white-space-theme-css-set-label-runs-collapsed]
[fixture: venn/labels/white-space-theme-css-union-label-runs-collapsed]
[fixture: venn/labels/labels-empty-kept]
[fixture: venn/labels/blank-label-run-collapsed]
[fixture: venn/labels/text-bracket-label-runs-collapsed]
[fixture: venn/labels/implicit-text-bracket-label-tabs-collapsed]
[fixture: venn/labels/blank-text-label-run-collapsed]
[fixture: venn/labels/white-space-theme-css-text-label-runs-kept]
[fixture: venn/labels/white-space-theme-css-bare-text-label-runs-kept]

`text` 文の引用符つきの id の中の空白とタブの連なりは、書かれたまま残します。
`style` 文がその id でテキストを指すためです。
`style "x y"` は `text "x   y"` を指しません。
字下げで選ぶ暗黙の形でも同じです。

[fixture: venn/labels/text-label-runs-kept]
[fixture: venn/labels/text-label-tabs-kept]
[fixture: venn/labels/implicit-text-label-runs-kept]
[fixture: venn/labels/implicit-text-label-tabs-kept]

内部の項目はラベル内に保ち、ラベルやサイズの `:` の横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。

[fixture: venn/labels/specified-c4-label-title]
[fixture: venn/labels/all-suffixes]
[corpus fixture: venn/db-form-text-string-label]
[corpus fixture: venn/db-form-union-label]
[corpus fixture: venn/lex-directive-label-delimiter-gap]
[corpus fixture: venn/lex-label-bare-comment-only]
[corpus fixture: venn/lex-label-bare-padding]
[corpus fixture: venn/lex-label-quoted-comment-only]
[corpus fixture: venn/lex-label-quoted-directive-only]
[corpus fixture: venn/lex-label-quoted-ignored-semicolon-only]
[fixture: venn/labels/directive-attachment]
[fixture: venn/labels/labels-empty-form-differs-control]
[fixture: venn/labels/labels-empty-form-differs]
[fixture: venn/labels/labels-empty-kept] [corpus fixture: venn/db-set-label-eof]
[fixture: venn/labels/labels-padding-trim-equal-control]
[fixture: venn/labels/labels-padding-trim-equal]
[fixture: venn/labels/multiline-padding]
[fixture: venn/labels/quoted-delimiter-directive]
[fixture: venn/labels/quoted-label-padding-trim-equal]
[fixture: venn/labels/suffix-spacing]
[fixture: venn/labels/directive-beside-a-label]

入力（エスケープ表記）:

```json
"venn-beta\nset A [ L ] : 002.00\n text item [\" Label \"]"
```

出力
([labels/suffix-spacing-output.mmd](../tests/fixtures/venn/labels/suffix-spacing-output.mmd)):

```mmd
venn-beta
  set A["L"] : 2
    text item[" Label "]
```

### 色

設定のスタイルシートに `stroke` 属性の値を比べるセレクターがあるときは、
どの `style` でも `stroke` と `fill` の値を書かれたまま残します。
テキストで指定できる手描きの外観では、どちらも輪郭の色になり得ます。
セレクターは、`#ABC` と `#abc` を区別でき、色関数の空白も読めます。
CSS は図全体に当たり、整形はセレクターを書かないので、
書かれた形と印字した形で答えは同じです（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。
[引用符](#quotes)と[語の間の空白](#style-properties)の決まりは変わりません。

[fixture: colors/function-kept-where-css-reads-stroke]
[fixture: colors/function-kept-with-an-entity-in-the-name]
[fixture: colors/hex-colors-kept-where-css-reads-stroke]
[fixture: colors/function-spaced-where-css-reads-fill]

上で残す値を除き、
16 進色は mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`stroke` のセレクターは `color` の印字に影響しません。
`style A fill:#F9F` は `style A fill: #f9f` と、
`style A fill: "#ABC"` は `style A fill: #abc` と、最初の整形で印字します。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
色でないテキストは小文字にしません。
その文字はテキストの文字で、
色の綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。
`#` と 5 桁か 7 桁の 16 進数だけのスタイルの値は色ではないので、
その綴りを書かれたまま保ちます。

[corpus fixture: venn/db-style-hex-five]
[corpus fixture: venn/db-style-hex-seven]

[fixture: colors/colors-in-lower-case]
[fixture: colors/quoted-color-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]

同じ例外を除き、引用符のないプロパティの値として単独で立つ色関数は、
小文字の `rgb(`（数 3 個）か `rgba(`（数 4 個）のとき、
コンマごとの後ろに空白を 1 つ置いて印字します。
`style A fill:rgb(1,2,3)` は `style A fill: rgb(1, 2, 3)` と印字します。
コンマの後の空白とタブに与える空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `f(a,b)` を `f(a, b);` と印字します。
詳しくは、
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照してください。
こうした関数の、コンマの前、開き括弧 `(` の直後、
閉じ括弧 `)` の直前にある空白とタブは、取り除きます。
`style A fill:rgb( 1 ,2,3 )` は `style A fill: rgb(1, 2, 3)` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、そこに空白を置きません。
Prettier は `f( a , b )` を `f(a, b);` と印字します。
そこにあるディレクティブは、両側の字句に接し、コンマの後のディレクティブは、
両側に空白を 1 つずつ置きます。
詳しくは
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
を参照してください。
`style A fill:rgb( 1 %%{init: {}}%% ,2,3)` は、
`style A fill: rgb(1%%{init: {}}%%, 2, 3)` と印字し、
`style A fill:rgb(1,%%{init: {}}%%2,3)` は、
`style A fill: rgb(1, %%{init: {}}%% 2, 3)` と印字します。
大文字の関数（`RGB(1,2,3)`）と、複数行にわたる関数は、書かれたままです。
引用符つきの値の中の関数も同じです。
`style A fill:"rgba(0,  0,255,50%)"` は `style A fill: "rgba(0,  0,255,50%)"`
と印字します。

[fixture: colors/functions-spaced] [fixture: colors/function-padding-dropped]
[fixture: colors/function-padding-runs-dropped]
[fixture: venn/directives/color-function-gaps]
[fixture: colors/function-directive-touching-comma]
[fixture: colors/functions-as-written]
[fixture: colors/quoted-color-function-as-written]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/venn/colors/colors-in-lower-case-input.mmd)):

```mmd
venn-beta
set A
set B
union A,B
style A fill:#F9F,color:#ABCDEF
style B fill:#C0FFEE
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/venn/colors/colors-in-lower-case-output.mmd)):

```mmd
venn-beta
  set A
  set B
  union A, B
  style A fill: #f9f, color: #abcdef
  style B fill: #c0ffee
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/venn/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
venn-beta
set A
style A fill:#ABCDE,color:#ABCDEF1
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/venn/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
venn-beta
  set A
  style A fill: #ABCDE, color: #ABCDEF1
```

### Quotes

集合の名前、対象のない text の id、`style` の対象、style のプロパティの値は、
引用符なしで印字し、角括弧ラベルは引用符つきで印字します。
mermaid.js の文書の例がそう書くためです。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`set "A"` は `set A`、`union "A","B"` は `union A, B`、
`style A fill:"red"` は `style A fill: red`、
`set A[Alpha]` は `set A["Alpha"]` になります。
足す `"` を mermaid.js が HTML の属性の一部として読むときは、
テキストを引用符で囲みません。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。

[fixture: quotes/tag-label-trimmed]

名前は ASCII の英字、数字、`_`、`-` からなり、英字か `_` で始まります。
字句解析が別のものとして読む場合は引用符を保ちます。
大文字小文字を問わず `venn-beta`、`set`、`union`、`text`、`style` で始まり、
その語に英字、数字、`_` が続かない名前と、
同じ行にテキストが続くとタイトルを始める `title` が該当します。
`-` はそのような文字なので、`set-a` は `set` で始まります。
そのため、`"a b"`、`"a.b"`、`"1a"`、`"日本語"`、`"set"`、`"Set-a"`、
`"title"` は引用符を保ち、`"xset"`、`"set1"`、`"a-b"` は引用符を外します。
数値である名前は、id `"007"` のように、書かれたまま保ちます。
ただし、ラベルのない `text` 文の id は引用符を外します。
字句解析は、引用符のない数値を同じ id として読むためです。
`text "007"` は `text 007` になります。
引用符のない数値の後ろにはラベルを書けず、`set 007` は拒否されます。
style のプロパティの値は、そのような名前、数値、
`#` と 3 桁から 8 桁の十六進数字からなる色を、空白 1 つで区切ったものです。
mermaid.js が引用符のない値の語を空白 1 つで結ぶためです。
`"red blue"` と `"-1.5"` は引用符を外し、`"1a"`、`"red  blue"`、`" red "`、
`"rgb(1,2,3)"`、`"#abcdefg"`、`"a.b"` は引用符を保ちます。

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/number-text-id] [fixture: quotes/style-values-without-quotes]

ラベルのテキストは、角括弧の間のテキストから、mermaid.js と同じく、
括弧に接する空白、タブ、改行しない空白を除いたものです。
`set A[ Alpha ]` は `set A["Alpha"]` になり、
`set D[" Padded "]` は書かれたままです。
空白だけのラベルは、角括弧の間に空白を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形は `set A[]` ですが、
対象にするすべての版がこの形を拒否するためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
内部にディレクティブかコメント行があるラベルは、引用符で囲みません。
引用符で囲むと、mermaid.js が読まないディレクティブやコメントが、
ラベルのテキストの一部に見えます。
ラベルの範囲は、角括弧がすでに示しています。
どちらも始めない `%%` はテキストの一部です。
`set B[x%%y]` は `set B["x%%y"]` になります。

[fixture: quotes/labels-in-quotes] [fixture: quotes/labels-that-stay-as-written]
[fixture: quotes/percent-label-in-quotes]
[fixture: quotes/percent-that-is-no-directive-in-quotes]
[fixture: quotes/percent-line-alone-in-quotes]
[fixture: labels/labels-empty-form-differs]

対象のある text の対象、id、ラベルは、ほかの文の同じ部分と同じ部分なので、
同じ形で印字します。
`text "A", B "item"[Note]` は `text A, B item["Note"]`
と印字します（[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照）。
名前の後に `%` が続く場合は引用符を保ちます。
ここで後に続く文字とは、名前の後の空白、タブ、
ディレクティブを除いた最初の文字です。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`set "B"%%{init: {}}%%` は `set B %%{init: {}}%%` と印字し、
`set "B" %% c` は引用符を保ちます。
ディレクティブが後ろの文に接していて、
前に別の文がある行の名前とラベルも同じです。
行に `;` があるだけでは、引用符は保ちません。
`set "D"[a;b]` は `set D["a;b"]` と印字します。
行の規則が読むかもしれない余白を持つラベルは、書かれたまま残します。
引用符を付けると、その余白が落ちるためです（[ラベル](#labels) を参照）。
行の規則が空白しか残さないラベルも同じです。
`set "style:classDef:#x"[; ;]` にはラベルがなく、
引用符を付けると空のラベルができます。

[fixture: quotes/explicit-text-as-written]
[fixture: quotes/names-before-a-comment-as-written]
[fixture: quotes/texts-before-a-touching-directive-kept]
[fixture: quotes/texts-on-a-semicolon-line]
[fixture: quotes/label-left-blank-by-the-line-rule]

閉じたディレクティブを含む集合の名前は、ほかの図種の文字列と同じく、
引用符を保ちます（規則 2。
[テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照）。

[fixture: directives/directive-in-value]

入力
([quotes/names-without-quotes-input.mmd](../tests/fixtures/venn/quotes/names-without-quotes-input.mmd)):

```mmd
venn-beta
set "A"
set "B_2"[Beta]
set "c-d":3
set "xset"
set "set1"
union "A","B_2"["Both"]
style "A","c-d" fill:red
set "A1"
  text "item"
  text "item-2"[Note]
```

出力
([quotes/names-without-quotes-output.mmd](../tests/fixtures/venn/quotes/names-without-quotes-output.mmd)):

```mmd
venn-beta
  set A
  set B_2["Beta"]
  set c-d : 3
  set xset
  set set1
  union A, B_2["Both"]
  style A, c-d fill: red
  set A1
    text item
    text item-2["Note"]
```

### Sizes and numbers

サイズのコロンは、`set` でも `union` でも、両側に空白を 1 つずつ置きます。
`set A["Alpha"]:20` は `set A["Alpha"] : 20` になり、
`union A,B["AB"]:3` は `union A, B["AB"] : 3` になります。
このコロンは、宣言とそのサイズの間に立つ記号とも読めるので、コロンの前の空白は、
mermaid.js の文書の例のうち、コロンの後に空白を置いて書いた例が決めます。
詳しくは
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
そのような例はありません。
例のサイズ 6 件（`set A["Alpha"]:20`）は、コロンの両側に空白がなく、
どの印字する形とも違う書き方なので、数えません。
そこでこのコロンは、2 つのものの間に置く記号として、
Prettier がこの種類の記号の両側に印字するとおり、空白を 1 つずつ印字します。
サイズは宣言に付け足すもので、省けます。
サイズは宣言のものであって、コロンの前の名前のものではありません。
`union` では、コロンを名前に接すると名前のサイズに見えます。

[fixture: sizes-and-numbers/colon-of-a-size]
[fixture: sizes-and-numbers/colon-of-a-size-directive]

通常の十進数のサイズは、最短の形で印字します。
`+5` は `5`、`-.5` は `-0.5` にします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
整数部の先頭のゼロは除き、負のゼロは `0` と印字します。
`007` は `7`、`-0` は `0` になります。
mermaid.js は桁あふれした十進数のサイズを、Db に `Infinity` として保存しますが、
サイズを `Infinity` と書くと拒否します。
そのため、桁あふれしたサイズは十進数の綴りを保ちます。
数値の text id も綴りを保ちます。
書き換えると、対象にするどの版でも図が変わるためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`text` 文と `style` 文の数（`text A 1.50`、`opacity:0.50`）も、綴りを保ちます。
サイズの省略と書かれたゼロは別の形として保ちます。
mermaid.js は、サイズのない集合の Db のサイズを 10 とし、
`: 0` のある集合では 0 とします。
サイズの省略と書かれたゼロを入れ替えると、図が変わるため、別の形として保ちます。

[corpus fixture: venn/db-form-set] [corpus fixture: venn/db-size-zero]

[corpus fixture: venn/db-size-overflow]
[corpus fixture: venn/gram-size-infinity]

[fixture: venn/sizes-and-numbers/absent-zero-signs]
[fixture: venn/sizes-and-numbers/text-and-style-numbers-kept]
[corpus fixture: venn/db-set-colon-size-inline-directive]
[corpus fixture: venn/db-set-label-colon-size-inline-directive]
[corpus fixture: venn/db-size-negative-overflow]
[corpus fixture: venn/db-size-negative-zero]
[corpus fixture: venn/db-size-overflow] [corpus fixture: venn/db-size-zero]
[fixture: venn/sizes-and-numbers/size-spaces]
[fixture: venn/sizes-and-numbers/size-spelling-equal-control]
[fixture: venn/sizes-and-numbers/size-spelling-equal]
[fixture: venn/sizes-and-numbers/text-number-forms]
[fixture: venn/sizes-and-numbers/text-number-spelling-differs-control]
[fixture: venn/sizes-and-numbers/text-number-spelling-differs]

入力（エスケープ表記）:

```json
"venn-beta\nset A : +02.50 set B: -.5 union A,B : 007\n text 007"
```

出力
([sizes-and-numbers/size-spaces-output.mmd](../tests/fixtures/venn/sizes-and-numbers/size-spaces-output.mmd)):

```mmd
venn-beta
  set A : 2.5
  set B : -0.5
  union A, B : 7
    text 007
```

### Style properties

色関数のコンマ前後の空白を決めるときは、ディレクティブを越えて読みます。
コンマに続くディレクティブは、そこにあった空白の代わりに、
2 つの空白の間に置きます。
ディレクティブの内容は、中の `)` も含めて書かれたまま残します。
`rgb(1,%%{x}%%  2,3)` は `rgb(1, %%{x}%% 2, 3)` と印字します。
コンマの後の空白とタブに与える空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `f(a,b)` を `f(a, b);` と印字します。

[fixture: style-properties/color-function-directive-with-parenthesis]

プロパティは `key: value` と印字します。
コロンの前に空白はなく、後に空白が 1 つあります。
プロパティの区切りはコンマと空白 1 つです。
`style A fill: #f00, stroke: #000` となります。
mermaid.js の文書は、プロパティの 3 つの例を `fill:#ff6b6b` と書いていますが、
プロパティのコロンはキーのコロンなので（スタイルの `fill: #f00`）、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その後ろの空白とタブに空白 1 つを与えます。
Db はプロパティを対応表として持ち、空白を持ちません。
印字するセミコロンが残る行では、
コロンの後の隙間は書かれたままにします（`style A fill:#f00;%% c`）。
mermaid.js の行の規則は、コロンとハッシュの間に空白があるかどうかで、
`;` を無視するかどうかを決めるからです。
行は印字した行なので、独立した行に印字する後の文の `;` は数えません。
印字で除く `;` は数えません。
同じ行の前の文字列に `;` があっても同じで、
`set A["x;y"] style A fill:#f00;` は `set A["x;y"] style A fill: #f00`
と印字します。
`style A fill:#abc title%%{wrap;` に `%%{y}%%` の行と `set After` が続くと、
タイトルは `;` と一緒に次の行へ移るので、
プロパティは `fill: #abc` と印字します。
同じ行の style の前に `set After` があると、タイトルはその行に残るので、
隙間は書かれたままです。

[fixture: line-rule-and-kept-lines/string-semicolon-before-a-dropped-semicolon]
[fixture: line-rule-and-kept-lines/semicolon-of-statement-on-next-line]
[fixture: line-rule-and-kept-lines/semicolon-of-statement-on-same-line]

裸の値は、書かれた 1 つの `VennLiteral` です。
単位の間の空白とタブの連続は、rgb・rgba の括弧の外では空白 1 つにします。
単位と単位の間に空白があるかどうかは、書かれたまま保ちます。
この 2 つは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
続けて並ぶ値の間と同じで、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字し、
`1red` と `1 red` はそれぞれ書かれたまま印字します。
前者は 1 つの値で、後者は 2 つの値だからです。
括弧の中のコメント行（`style A fill:rgb(1,`、`%% ) x  y` の行、`2,3)`）は、
値を読む前に除かれるので、その文字（`)` も）は値の一部ではなく、
書かれたまま残ります。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
rgb・rgba の括弧の中の空白は、[色](#色)のとおりに印字します。
引用符つきの値は、[Quotes](#quotes)のとおり、引用符なしで印字します。
キーの大小文字は、変えると対象にするどの版でも図が変わるので保ちます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
重複と別々の文は書かれたまま保ちます。
保持部分では句読点の空白を変えません。
コロンとハッシュの隙間がセミコロンの選択を変えないためです。

[corpus fixture: venn/div-c4-bare-style-value]
[corpus fixture: venn/db-style-case-and-order]
[corpus fixture: venn/db-style-colon-value-inline-directive]
[corpus fixture: venn/db-style-property-colon-inline-directive]
[corpus fixture: venn/db-style-prototype-keys]
[corpus fixture: venn/db-style-unknown]
[corpus fixture: venn/lex-directive-style-value-color]
[corpus fixture: venn/lex-style-adjacent-units]
[corpus fixture: venn/lex-style-hex-ignored-semicolon]
[corpus fixture: venn/lex-style-rgb-ignored-semicolon]
[corpus fixture: venn/lex-style-single-number-whole-spelling]
[fixture: venn/style-properties/property-directives]
[fixture: venn/style-properties/prototype-repeat]
[fixture: venn/style-properties/style-atoms-spaced]
[fixture: venn/style-properties/style-words-run-spaced]
[fixture: venn/style-properties/word-run-directive-spaces-kept]
[fixture: venn/style-properties/style-atoms-normalize-equal-control]
[fixture: venn/style-properties/style-color-kept]
[fixture: venn/style-properties/colon-directive-before-hash-kept]
[corpus fixture: venn/db-form-style-rgb]
[fixture: venn/style-properties/style-color-space-differs]
[fixture: venn/style-properties/color-function-directive-with-parenthesis]
[fixture: venn/style-properties/style-parentheses-comment-line-kept]
[fixture: venn/style-properties/style-common-comment]
[fixture: venn/style-properties/style-order-kept]
[fixture: venn/style-properties/style-property-spacing]
[fixture: venn/style-properties/style-quote-differs-control]
[fixture: venn/style-properties/style-quote-differs]
[fixture: venn/style-properties/style-string-empty]

入力（エスケープ表記）:

```json
"venn-beta\nstyle A , B fill : red , opacity : .50 , custom : \" dark blue \""
```

出力
([style-properties/style-property-spacing-output.mmd](../tests/fixtures/venn/style-properties/style-property-spacing-output.mmd)):

```mmd
venn-beta
  style A, B fill: red, opacity: .50, custom: " dark blue "
```

### Semicolons at the end of a style statement

`style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

この `;` を除くと行の規則が印字する行の前の `;` を無視する所では、残します。
`set A["style:#x;y"] style A color:#f00;` は残します。
この `;` がないと、mermaid.js はラベルを `style:#xy` と読むからです。

[fixture: semicolons-at-the-end-of-a-style-statement/earlier-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/earlier-semicolon-kept-before-a-break]

削除する `;` の直前の空白も一緒に削除します。
無視される `;` を除くと、直前の空白とタブは行末の外側の空白になります。
Prettier は行末の外側の空白とタブを除き、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、ここでも同じ形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)による通常の配置に従い、
2 つのものの間の空行は最大 1 つにし、コメント行は周囲の行と同じ深さに置きます。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

行の唯一の `;` の後ろにディレクティブが続く場合は、
その `;` を消してディレクティブを残します。
mermaid.js は、その `;` のない行を読むからです。
`;` に接するディレクティブは、スタイルの後で行を終えることになり、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
`fill:#f00;%%{x}%%` は `fill: #f00 %%{x}%%` と印字します。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

同じ行でコメントが続く場合も、同じようにその `;` を消します。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

名前の後に語が 1 つある閉じていないディレクティブの後で、
`;` が行の終わりにあれば、`style A fill:#f00 %%{wrap foo;` のように除きます。
ディレクティブは改行とその後の空白も取るようになりますが、
対象にするすべての版が、2 つの形を同じに描くためです。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-dropped]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-a-directive-dropped]

改行があるかどうかで後の内容の読み方が変わりうる所では、`;` を残します。

- 字下げと、あればディレクティブに続いて、対象を省いた `text` で始まる行の前。
  この `text` はその字下げだけが目印で、改行がないと拒否されます。
- `color:title %%{wrap foo;` のように、
  ディレクティブの前で `;` の行が名前 `title` で終わる所。
  改行がないと、後に続くものが題の文章として読まれます。
- `set B["c:#1;d"]` のラベルのように、値に `;` がある行の前。
  行の規則がその行を `;` の行と合わせて読み、
  ラベルは `;` のない形で描かれてしまいます。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-kept]

それ以外の閉じていないディレクティブの後の `;` は、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、`%%{wrap;` のように名前の後に語がなく、
空白の後に語の文字が続くときは、次の語の後に続くものが、
ディレクティブの前の文に乗ります。
次の形では、`;` を除いた文章は、対象にするすべての版で拒否されます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red %%{wrap;` と `style A fill:#f00 %%{wrap;`。
  いずれも、`set B` の行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-hex-before-line-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `style A fill:#f00 %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。

[test: style semicolons: venn before U+2028]
[test: style semicolons: venn before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

`%%` だけの行を含む隙間のように、書かれたまま残す隙間でも、その `;` は除き、
横の空白は残します。
その行の前の `style A fill:#abc title; ` では、`title` の後の空白が残ります。
行末の `title` を、mermaid.js は次の行とともにタイトルとして読むためです。

[fixture: semicolons-at-the-end-of-a-style-statement/before-bare-comment-line]
[fixture: semicolons-at-the-end-of-a-style-statement/title-value-before-bare-comment-line]
[fixture: semicolons-at-the-end-of-a-style-statement/before-bare-comment-line-at-end]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/venn/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
venn-beta
  set A
  style A fill: #f00
  style A fill: #0f0, stroke: #00f
```

### Line rule and kept lines

宣言と、それと同じ行の明示のテキストの間にある、保つセミコロンは、
別の宣言の前と同じように残します。
その行では、`;` が宣言の終わりと `text` 文の始まりを示します。
これがないと、2 つの文がつながって見えます。
この `text` 文を独立した行にも置きません。
対象にする版は、どれも、そこに置いた `text A t` を、拒否するためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
そのため、次の整形でもラベルは行の規則の同じ文脈に置かれます。

[fixture: line-rule-and-kept-lines/semicolon-before-explicit-text]

セミコロンは Venn の文を区切りません。
[スタイル文の末尾のセミコロン](#semicolons-at-the-end-of-a-style-statement)
の例外を除き、書かれたまま保ちます。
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

[fixture: semicolons-at-the-end-of-a-style-statement/stretch-kept-rest-formatted]
[fixture: semicolons-at-the-end-of-a-style-statement/no-stretch-formatted]
[fixture: line-rule-and-kept-lines/crossing-multiline-value]

そうした行の文は、改行しても行の規則が無視する `;` が変わらないなら、
`;` のない行と同じく、別の行に分けます。
それ以外では同じ行に残し、空白で区切られた文の間は空白 1 つにします。

[fixture: venn/line-rule-and-kept-lines/line-rule-split-equal-control]
[fixture: venn/line-rule-and-kept-lines/markers-across-statements]

規則が無視する `;` の後ろで行を分ける所では、その `;` は分けた前の行に残り、
書かれた行の末尾にある `;` と同じに扱います。
`set A[style:#x]; set B` は `set A["style:#x"];` と `set B` に印字します。
`style` 文の `;` は削除します。

[fixture: venn/line-rule-and-kept-lines/ignored-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/style-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/semicolon-before-a-break-and-a-comment]
[fixture: venn/line-rule-and-kept-lines/directive-then-semicolon-before-a-break]
[fixture: venn/line-rule-and-kept-lines/semicolon-then-directive-before-a-break]

共通の行規則の区間は図コメントの途中でも終わりますが、
プリンターはそのコメント全体を保護します。
端をまたぐ値は一度だけ出力し、
セミコロンで止まる閉じないディレクティブは停止境界を保ちます。

[fixture: venn/line-rule-and-kept-lines/crossing-adjacent-values]

たとえば入力 `"venn-beta\nset A[style:#x;y]%% c\u2028tail;"` は
`"venn-beta\n  set A[\"style:#x;y\"] %% c\u2028tail;\n"` になり、
Db のラベル `"style:#xy"` を保ちます。
U+2028 を ASCII 空白に置き換えると、図が変わるためです。
U+2029 でも同じラベルです。
区切りを ASCII 空白にした入力 `"venn-beta\nset A[style:#x;y]%% c tail;"` は
`"venn-beta\n  set A[\"style:#x;y\"] %% c tail;\n"` と印字し、
ラベルのエンティティが残ります。
正規化した Db のテキストは `"style:\ufb02\u00b0x\u00b6\u00dfy"` です。
ASCII 空白を U+2028 に置き換えると、図が変わります。
ASCII 空白の形では、コメントの末尾のセミコロンを除くと、図が変わるので、
どちらもコメント全体を残します。

[test: venn: ls-comment-competing-semicolon]
[test: venn: ps-comment-competing-semicolon]
[fixture: venn/comments/comment-competing-semicolon-space]
[fixture: venn/line-rule-and-kept-lines/comment-only-semicolon]
[corpus fixture: venn/lex-after-set-directive-unclosed]
[corpus fixture: venn/lex-identifier-style-rule-other-line]
[corpus fixture: venn/lex-identifier-style-rule-two-semicolons]
[corpus fixture: venn/lex-label-classdef-rule]
[corpus fixture: venn/lex-label-style-rule-other-line]
[corpus fixture: venn/lex-style-style-rule]
[corpus fixture: venn/lex-style-style-rule-other-line]
[corpus fixture: venn/lex-text-style-rule-other-line]
[fixture: venn/line-rule-and-kept-lines/crossing-multiline-value]
[fixture: venn/line-rule-and-kept-lines/directive-crossing-prefix]
[fixture: venn/line-rule-and-kept-lines/directive-semicolon-stop]
[fixture: venn/line-rule-and-kept-lines/dropped-style-terminator-formats-property]
[fixture: venn/line-rule-and-kept-lines/line-rule-comment-keep]
[fixture: venn/line-rule-and-kept-lines/line-rule-comment-move-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-comment-move]
[fixture: venn/line-rule-and-kept-lines/line-rule-cross-statement-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-cross-statement]
[fixture: venn/line-rule-and-kept-lines/line-rule-double-pass]
[fixture: venn/line-rule-and-kept-lines/dropped-style-terminator-formats-whitespace]
[fixture: venn/line-rule-and-kept-lines/line-rule-no-hash-control-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-no-hash-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-nonmatch-value-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-nonmatch-value]
[fixture: venn/line-rule-and-kept-lines/line-rule-other-line-control-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-other-line-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-split-equal-control-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-split-equal-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-suffix-spacing]
[fixture: venn/line-rule-and-kept-lines/line-rule-uppercase-control-control]
[fixture: venn/line-rule-and-kept-lines/line-rule-uppercase-control]
[fixture: venn/line-rule-and-kept-lines/markers-across-statements]
[fixture: venn/line-rule-and-kept-lines/multiple-last-semicolons]
[fixture: venn/line-rule-and-kept-lines/semicolon-removal-shifts]

入力（エスケープ表記）:

```json
"venn-beta\n set A[style:#x;y]   set B : 2   "
```

出力
([line-rule-and-kept-lines/line-rule-suffix-spacing-output.mmd](../tests/fixtures/venn/line-rule-and-kept-lines/line-rule-suffix-spacing-output.mmd)):

```mmd
venn-beta
  set A["style:#x;y"]
  set B : 2
```

### Title

title の最初の区切りを ASCII 空白1つにします。
その後の空白とタブも含めて、ASCII 空白 1 つにします。
タイトルの末尾の空白とタブは、次の場合を除いて除きます。
mermaid.js はそれらを Db に残しますが、それらがなくても同じタイトルを描きます。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図では、それらが描かれるので、
キーワードとテキストの間の空白とタブも、両端の空白とタブも、中の連なりも含めて、
タイトルは書かれたまま残します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`title` とテキストの間の空白とタブに、
空白 1 つを与えます（Prettier は `return  x` を `return x;` と印字する）。
タイトル末尾の空白とタブは行末の空白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、それらを除く形を与えます。
mermaid.js が、前後の空白とタブなしで同じタイトルを描くときに、
タイトルの余白の例外が Db の変更を認めます。
それより後の値の全ての文字は書かれたまま保ちます。
文に見える単語は、独立した行に移すと図が変わるので保ちます。
タイトルの末尾の U+2028 と U+2029 は、空白やタブではなくタイトルの文字なので、
その後の空白は除き、その前の空白は残します。
U+2028 と U+2029 の前の空白は、除くと図が変わるので残します。
Venn 図の `title` の末尾の U+2029 は、書かれたまま残します。
U+2029 を空白に置き換えても、消しても、
対象にするどの版でも描画が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
最後のタイトル文字の後の空白とタブは、除ける末尾の余白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白のない行末を与えます。

[test: venn: title-line-separator-spaces]
[test: venn: title-paragraph-separator-spaces]
[test: Venn: a U+2029 at the end of the title]
[fixture: venn/title/title-white-space-start-blanks-kept]
[fixture: venn/title/title-white-space-end-blanks-kept]
[fixture: venn/title/title-white-space-runs-kept]
[fixture: venn/title/title-white-space-frontmatter-start-blanks-kept]
[fixture: venn/title/title-white-space-frontmatter-end-blanks-kept]
[fixture: venn/title/title-white-space-frontmatter-runs-kept]
[fixture: venn/title/title-tab-separator]
[fixture: venn/title/title-tabs-collapsed]
[fixture: venn/title/title-white-space-tabs-kept]
[fixture: venn/title/title-white-space-frontmatter-tabs-kept]
[fixture: venn/title/text-padding-dropped]
[fixture: venn/title/title-statement-words]

次のソース行の字下げは値の一部なので、
`title` の LF と `  T` は `title T` と印字されます。
フロントマターかディレクティブが `white-space`
をタイトルについて宣言する図では、
字下げが描かれるので除きません（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: venn/title/title-next-line]
[fixture: venn/title/title-white-space-next-line-indent-kept]
[fixture: venn/title/title-white-space-frontmatter-next-line-indent-kept]
[fixture: venn/title/title-white-space-next-line-tab-indent-kept]
[fixture: venn/title/title-white-space-frontmatter-next-line-tab-indent-kept]

ディレクティブが次の行の先頭にある場合は、2 つの行を分けたままにします。
`title` と LF と `  %%{wrap}%% T` は、そのまま残ります。
`title` に接するディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
`title%%{wrap}%%` と LF と `  T` は `title%%{wrap}%% T` になります。
title に `white-space` が宣言されているときは、
次の行の始めの空白とタブは title の一部なので、ディレクティブの後に残します。

[fixture: venn/title/title-directive-before-newline-joined]
[fixture: venn/title/title-directive-before-newline-white-space]
[fixture: venn/title/title-directive-after-newline-kept]

`title` と本文の間にコメント行があるときは、行を分けたままにします。
[コメントやディレクティブの前後の構造の継続行](./compatibility.ja.md#コメントやディレクティブの前後の構造の継続行)
が字下げする title は、コメント行と本文を `title` より 1 段深く印字します。

[fixture: venn/title/title-comment-line-indented]
[fixture: venn/title/title-comment-line-white-space-kept]

半角空白とタブだけのタイトルは、書かれたままにします。
`title` の後に空白 2 個、タブ、空白 1 個が続くタイトルは、
対象にする版の mermaid.js はすべて、`title` だけの行を拒否するため、
そのまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: venn/title/title-blank-kept]

行の規則が無視する `;` が、その空白とタブの中にある場合も、
書かれたままにします。
`style A fill:#abc title ; ` のように、
同じ行の style の後にタイトルが続く形です。
`;` の横にディレクティブがあっても、同じです。

[fixture: venn/title/ignored-semicolon-blank-title-kept]
[fixture: venn/title/ignored-semicolon-blank-title-with-tab-kept]
[fixture: venn/title/ignored-semicolon-blank-title-with-directive-kept]

そのような `;` が `title` と本文の間にある場合、その中の各隙間は、
空白とタブがあるかどうかを保ち、連続は空白 1 つにします。
`title ;x` の `;` の後や、`title; x` の `;` の前に空白を足すと、
その空白はタイトルの始めになります。
mermaid.js が `;` を除いた行を読むためです。
フロントマターかディレクティブが、
タイトルに `white-space` を宣言している図では、その空白が描かれ、
整形のたびに 1 つ増えるので、足しません。
その図では、本文の始めの空白とタブは書かれたままにします。

[fixture: venn/title/ignored-semicolon-touching-text-kept]
[fixture: venn/title/ignored-semicolon-touching-keyword-kept]
[fixture: venn/title/ignored-semicolon-text-blanks-one-space]
[fixture: venn/title/ignored-semicolon-white-space-blanks-kept]
[fixture: venn/title/ignored-semicolon-white-space-declared-in-directive]

そのようなタイトルにディレクティブがあると、
これらの隙間の一部が書かれたまま残ることがあります。
`;` の後にディレクティブがあり、その後に本文がある場合は、
`title ;  %%{x}%%  T  %%{y}%%  ` のように、行の終わりの空白とタブも含めて、
その行の `;` の後ろを変えません。
以下の、タイトルのディレクティブと `%%` のテキストについての段落は、
その部分には当てはまりません。
ディレクティブが `title` に接する場合は、`title%%{x}%%  ;T` のように、
そのディレクティブと `;` の間の隙間を変えません。
ディレクティブが `;` のすぐ前で終わる場合は、`title %%{x}%%;   T` のように、
`;` の後の隙間を変えません。

[fixture: venn/title/ignored-semicolon-directive-before-text-kept]
[fixture: venn/title/ignored-semicolon-directive-touching-keyword-kept]
[fixture: venn/title/ignored-semicolon-directive-touching-semicolon-kept]

フロントマターもディレクティブも `white-space`
をタイトルについて宣言しない図では、
タイトルが 1 つ以上のディレクティブとその後の空白とタブで終わる場合は、
ディレクティブを最後にして印字します。
`title T  %%{x}%%  ` は `title T %%{x}%%` と印字し、
`title T  %%{x}%%  %%{y}%%  ` は `title T %%{x}%% %%{y}%%` と印字します。
その宣言が及ばない対象になるタイトルでは、
mermaid.js が末尾のディレクティブを除き、
残る末尾の空白とタブなしで同じタイトルを描きます。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
行末にある最後の空白とタブの除去を与えます。

[fixture: venn/title/title-trailing-directive-blanks-dropped]
[fixture: venn/title/title-two-directives-trailing-blanks-dropped]
[fixture: venn/title/title-white-space-directive-blanks-kept]
[fixture: venn/title/title-white-space-frontmatter-directive-blanks-kept]
[test: a tab before and after the last directive of a title]
[fixture: venn/title/title-white-space-directive-tab-blanks-kept]
[fixture: venn/title/title-white-space-frontmatter-directive-tab-blanks-kept]

フロントマターもディレクティブも `white-space`
をタイトルについて宣言しない図では、
Venn 図のディレクティブか `%%` のテキストのあるタイトルは、
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
の最初の表の Venn の列のとおりに印字します。
テキストの後にディレクティブだけが続くときは、
最後のディレクティブの後の空白とタブを除きます。
テキストの後では、
ディレクティブを始めない `%%` とその後のテキストはタイトルの一部です。
`%%` の前と `%%` のテキストの中の空白とタブの連続は、テキストの中の連続なので、
空白 1 つで印字します。
詳しくは
[テキスト中の空白の連続](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`%%` のテキストの後の空白とタブは除きます。
`title T  %% c  ` は `title T %% c` に、
`title A  b  %% c   d  ` は `title A b %% c d` と印字します。
対象になるタイトルと `%%` のテキストの行は、
タイトルの余白の例外で末尾の空白とタブを除けるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白のない行末を与えます。
ディレクティブの後の `%%`、U+00A0、U+3000、U+2003、U+2028、U+2029、
最後のディレクティブの後のテキスト、ディレクティブだけのタイトルがあるときは、
タイトルは書かれたまま残ります。
`title T %%{x}%% U` と空白 2 つは変えません。
先頭のディレクティブの後の空白は、空白 1 つで印字します。
`title %%{x}%%  T  ` は `title %%{x}%% T` と印字します。
最初の表の Venn の列のとおりです。
上で述べた、行の規則が無視する `;` の横で書かれたまま残る隙間は例外で、
`title ;%%{x}%%   T` と `title%%{x}%%  ;T` は変えません。
タイトルを始める閉じていないディレクティブは、
改行と次の行の最初の語を引数に取ることがあるので（詳しくは
[ディレクティブ](../../spec/docs/common.ja.md#ディレクティブ)を参照）、
後ろに空白を足さず、タイトルが続く行は元の桁のまま残します。
`title %%{x` の次の行が `set A` なら、ディレクティブは `set` を取り、
タイトルは `A` で、字下げするのはタイトルの行だけです。
U+2028 と U+2029 は、行を終えないのにコメントを始めるので、
その後の `%%`
はコメントです（[コメント行](../../spec/docs/common.ja.md#コメント行) を参照）。
フロントマターかディレクティブが `white-space`
をタイトルについて宣言する図では、
ディレクティブや `%%` の前の空白とタブも書かれたまま残し（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）、`title T  %% c  ` は変えません。
タイトルの先頭のディレクティブがテキストに接していても、
そこにも空白を足しません（`title %%{init: {}}%%T` は変えません）。
足すと、描かれる空白が増えるからです。

[fixture: venn/title/title-white-space-directive-touching-text-kept]
[fixture: venn/title/title-percent-text-runs-collapsed]
[test: runs and spaces around a comment after the text of a title]
[test: a tab before a comment after the text of a title]
[test: a no-break space before a comment after the text of a title]
[test: U+3000 before a comment after the text of a title]
[test: U+2003 before a comment after the text of a title]
[test: a comment and spaces after a directive that ends a title]
[test: a comment and spaces at the end of a title after text that follows a directive]
[test: a comment after U+2028 after the text of a title]
[test: a comment after U+2029 after the text of a title]
[test: a comment after U+2028 after a directive that follows the text of a title]
[test: a comment after U+2029 after a directive that follows the text of a title]
[test: spaces after a directive that starts a title]
[test: a directive and spaces only as a title]
[test: text after a directive and spaces at the end of a title]
[test: a no-break space after a directive and spaces at the end of a title]
[test: U+2028 and spaces after the last directive of a title]
[fixture: venn/title/title-white-space-directive-blanks-kept]
[fixture: venn/title/title-white-space-frontmatter-directive-blanks-kept]
[fixture: venn/title/title-white-space-comment-mark-gap-kept]
[fixture: venn/title/title-white-space-frontmatter-comment-mark-gap-kept]
[test: the title of a Venn diagram with a directive that holds a line break or a semicolon]
[fixture: venn/title/title-comment-mark-tab-gap-collapsed]
[fixture: venn/title/title-white-space-comment-mark-tab-gap-kept]
[fixture: venn/title/title-white-space-frontmatter-comment-mark-tab-gap-kept]
[fixture: venn/title/title-unclosed-directive-then-next-line-kept]

行の規則が無視する `;` の後の行にテキストがあるタイトルは、
`;` とその行の字下げを含めて、書かれたまま残します。
テキストを字下げして印字すると、字句解析器がタイトルを拒否するためです。

[fixture: venn/title/ignored-semicolon-before-text-on-next-line-kept]

LF と title で受理する広い種類の区切りは正規化します。
ただしコメント、結合領域、保持部分の境界は保ち、
`title` の後の空白かタブに続くディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。

[corpus fixture: venn/db-frontmatter-title-overridden]
[corpus fixture: venn/db-title-on-header]
[corpus fixture: venn/db-title-only-whitespace]
[corpus fixture: venn/db-title-padding]
[corpus fixture: venn/db-title-value-next-line]
[corpus fixture: venn/lex-gap-title-comment]
[fixture: venn/title/repeated-title] [fixture: venn/title/title-directive]
[fixture: venn/title/title-inline-percent] [fixture: venn/title/title-next-line]
[fixture: venn/title/title-tab-separator]
[fixture: venn/title/title-ends-dropped-at-end-of-input]
[fixture: venn/title/title-whitespace-only]
[fixture: venn/title/title-directive-touching-text]

入力（エスケープ表記）:

```json
"venn-beta\ntitle\n  T"
```

出力
([title/title-next-line-output.mmd](../tests/fixtures/venn/title/title-next-line-output.mmd)):

```mmd
venn-beta
  title T
```

### Directives

単独のディレクティブは近くの文にそろえます。
ただし、名前の `title` と、`title` で終わる `style` の値の後では、
字下げの節が述べる位置に置きます（[Indentation](#indentation)を参照）。
行内のディレクティブは行、順序、内容を保ち、隙間の中では、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
色関数の隙間も同じです。
書かれたまま残す関数（[色](#色)を参照）、
つまり大文字の関数（`RGB(`）や行をまたぐ関数では、
ディレクティブも関数といっしょに書かれたまま残します。
先頭のディレクティブは暗黙と明示の text を分ける、
論理的な字下げの正とゼロを保ちます。
内部の隙間の関係を保ち、最初のディレクティブの前の字下げを決めます。
ラベルの中のディレクティブの境界は保ちます。
行を終えるディレクティブは、閉じていてもいなくても、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
のとおりの空白を取ります。
埋め込みデータは整形しません。
同じ設定を指定する行内の 2 つの `init` ディレクティブを入れ替えると、
図が変わります。

[fixture: venn/directives/unclosed-after-doubled-semicolon]
[fixture: venn/directives/color-function-gaps]
[fixture: venn/directives/function-as-written-directive-kept]
[fixture: venn/style-properties/color-function-directive-with-parenthesis]
[fixture: venn/directives/directive-in-value]
[fixture: venn/directives/declaration-trailing-directive]

先行する複数のディレクティブの間の空白も正の印です。
内部の隙間が印にならない暗黙の行だけ、
最初のディレクティブの前に設定の1段を足します。
通常行と保持行で同じ規則を使います。
その 1 段を除くと、対象にするどの版もテキストを拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

ヘッダーや文の行では、
後の文を別の行へ移すときもディレクティブを前のテキストと同じ行に保ちます。
そのディレクティブは行を終えるので、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
後の文に接するディレクティブがある場合は、接触関係を保つため行を分けません。
ディレクティブは区切りを与えずに除かれるので、
ディレクティブと隣のテキストの接触関係が読みを決めるためです。
kanban がディレクティブごと移すのは、
ディレクティブの後ろの空白がそこでは節点の字下げになるためで、
Venn のヘッダー行の文にはその役割がありません。
そうした行の `;` が文をヘッダー行に残すのは、
改行すると行の規則が無視する `;` が変わる所だけです。
閉じていないディレクティブの引数の後の空白は、
保護するコメントの隙間に続く行でもディレクティブとともに取り込まれるため、
同じ行で後ろにテキストが続くときは、そのまま保ちます。
`%%{x y text A t` では `y` と `text` の間の空白を保ちます。

[fixture: venn/directives/directive-unclosed-argument-space-after-percent-brace-comment]
[corpus fixture: venn/db-indent-after-directive]
[corpus fixture: venn/db-set-label-unclosed-directive-gap]
[corpus fixture: venn/lex-after-set-directive-unclosed]
[corpus fixture: venn/lex-comment-after-directive-keeps-id]
[corpus fixture: venn/lex-directive-style-value-color]
[corpus fixture: venn/lex-identifier-directive-only]
[fixture: venn/directives/directive-body-tail]
[fixture: venn/directives/directive-bounded-argument]
[corpus fixture: venn/header-directive-glued]
[fixture: venn/directives/directive-header-inline]
[fixture: venn/directives/directive-in-value]
[fixture: venn/directives/directive-leading-explicit]
[fixture: venn/directives/directive-leading-indent-chosen]
[fixture: venn/directives/directive-leading-marker]
[fixture: venn/directives/directive-multiline]
[fixture: venn/directives/directive-unclosed-eof]
[fixture: venn/directives/directive-unclosed-object]
[fixture: venn/directives/directives-inline-gaps]
[fixture: venn/directives/directives-standalone]
[corpus fixture: venn/db-set-label-inline-directive]
[fixture: venn/directives/directives-touch]
[fixture: venn/directives/leading-inline-directive-comment]
[fixture: venn/directives/leading-intermediate-marker]
[fixture: venn/directives/kept-leading-intermediate-marker]
[fixture: venn/directives/header-directive-spaced]
[fixture: venn/directives/header-directive-touching-statement]
[fixture: venn/directives/header-directives-touching]
[fixture: venn/directives/header-directives-spaced]
[fixture: venn/directives/header-directives-last-touching]
[fixture: venn/directives/header-directive-explicit-text]
[fixture: venn/directives/header-directive-implicit-line]
[fixture: venn/directives/header-directive-title]
[fixture: venn/directives/header-directive-touching-title]
[fixture: venn/directives/header-directive-comment]
[fixture: venn/directives/header-directive-touching-comment]
[fixture: venn/directives/header-directive-kept-line]
[fixture: venn/directives/header-directive-before-kept-line]
[fixture: venn/directives/declaration-trailing-directive]
[fixture: venn/directives/style-trailing-directive]
[fixture: venn/directives/style-directive-touching-next]
[fixture: venn/directives/declaration-directive-touching-next]

入力（エスケープ表記）:

```json
"venn-beta\nset A  %%{init: {}}%% [L] : 2"
```

出力
([directives/directives-inline-gaps-output.mmd](../tests/fixtures/venn/directives/directives-inline-gaps-output.mmd)):

```mmd
venn-beta
  set A%%{init: {}}%%["L"] : 2
```

入力（エスケープ表記）:

```json
"venn-beta%%{init: {}}%% set A"
```

出力
([directives/directive-header-inline-output.mmd](../tests/fixtures/venn/directives/directive-header-inline-output.mmd)):

```mmd
venn-beta %%{init: {}}%%
  set A
```

### Trailing whitespace

完結したヘッダーと title 以外の文の後の外側の ASCII 空白とタブは除きます。
保持部分と安全な接尾部の後も同じです。
完結したヘッダーと title 以外の文の後では、保持部分や安全な接尾部の後でも、
値や保護する隙間の外側の空白とタブは行末にあります。
Prettier はこの行末の空白とタブを除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、同じ形を与えます。
名前、色、style の文字列、
コメントとディレクティブ内の空白は書かれたテキストとして保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
名前の中の空白は、除くと SVG が変わるので残します（`set " A "` は、
`A` の前後に空白のある集合）。
style の文字列の中の空白は書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、その形を与えます。
Prettier は、CSS の文字列の内側を書かれたまま印字します。
`text` 文以外のラベルや title の値の中の空白とタブの連なりは、
空白 1 つにして印字し、タイトルの末尾の空白は除きます（[Title](#title)、
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

[fixture: venn/trailing-whitespace/continuation-spaces]
[corpus fixture: venn/db-after-set-label-size-space]
[corpus fixture: venn/db-title-padding] [corpus fixture: venn/lex-tab-line-end]
[fixture: venn/trailing-whitespace/kept-prefix-exterior]
[fixture: venn/trailing-whitespace/trailing-comment]
[fixture: venn/trailing-whitespace/trailing-exterior]
[fixture: venn/trailing-whitespace/trailing-in-values]
[corpus fixture: venn/db-quoted-padding]
[fixture: venn/trailing-whitespace/directive-star-interior-moved]

入力 `"venn-beta \nset A \n"` は `"venn-beta\nset A\n"` になり、
`title T  ` は `title T` と印字します。

### Multiline values

値の行、空行と継続行の列を保ちます。
set の名前は、中の空行も含めて、書かれたまま残します。
`union` が set を名前で引き、空白だけが違う名前の 2 つの set は、
名前を同じに書いた 2 つとは、対象にするどの版でも違うように描かれるからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を見てください。
文と値は `printWidth` で折り返しません。
通常の単位の境界には改行を足せないためです。
前述の title の区切りだけが狭い例外です。

[fixture: venn/multiline-values/comment-in-value]
[corpus fixture: venn/lex-identifier-blank-line]
[corpus fixture: venn/lex-identifier-comment-line]
[corpus fixture: venn/lex-label-blank-line]
[corpus fixture: venn/lex-style-blank-line]
[corpus fixture: venn/lex-style-value-rgb-multiline]
[fixture: venn/multiline-values/long-no-wrap]
[fixture: venn/multiline-values/multiline-directive]
[fixture: venn/multiline-values/multiline-empty-lines]
[fixture: venn/multiline-values/multiline-join-unsafe-control]
[fixture: venn/multiline-values/multiline-join-unsafe]
[fixture: venn/multiline-values/multiline-reindent-unsafe-control]
[fixture: venn/multiline-values/multiline-reindent-unsafe]
[fixture: venn/multiline-values/multiline-values]
[fixture: venn/multiline-values/wrap-list-rejected]

入力（エスケープ表記）:

```json
"venn-beta\nset \"A\n B\"[L\n  M]\ntext A \"x\n y\"[N\n O]\nstyle A fill:\"red\n blue\",stroke:rgb(1,\n  2,3)"
```

出力
([multiline-values/multiline-values-output.mmd](../tests/fixtures/venn/multiline-values/multiline-values-output.mmd)):

```mmd
venn-beta
  set "A
 B"["L
  M"]
text A "x
 y"["N
 O"]
  style A fill: "red
 blue", stroke: rgb(1,
  2,3)
```

### Keyword case and order

キーワード `set`、`union`、`text`、`title` は、mermaid.js の文書の例と同じく、
小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`style` は書かれた大小文字を保ちます。
（[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)）。
全ての宣言、対象、プロパティの順序を保ちます。
重複と Db に効果のない項目も含みます。
2つの `set A` 宣言は、mermaid.js が、
一方を削除すると異なる図を描くため残します。
2 つの `set` 宣言、2 つの `text` 宣言、
または 2 つの `title` 宣言を入れ替えると、図が変わります。
2 つの `union` 宣言を入れ替えると、SVG が変わります。
Db にも `sets: ["A"]` と `size: 10` を持つ部分集合が2つあります。
名前とキーの大小文字は保ちます。
色については、[色](#色)を参照してください。
文のキーワードと異なり、セミコロンのテキストの印は大小文字を区別します。

[fixture: venn/keyword-case-and-order/keyword-case-one-form]
[fixture: venn/keyword-case-and-order/identical-set-occurrences]
[fixture: venn/keyword-case-and-order/all-written-repeats]
[corpus fixture: venn/db-style-three-definitions-same-target]
[corpus fixture: venn/db-text-three-definitions]
[corpus fixture: venn/db-three-definitions]
[corpus fixture: venn/db-union-three-definitions]
[corpus fixture: venn/lex-keyword-set-upper]
[fixture: venn/keyword-case-and-order/declarations-order-keep-control]
[fixture: venn/keyword-case-and-order/declarations-order-keep]
[fixture: venn/keyword-case-and-order/keyword-case-one-form]
[fixture: venn/keyword-case-and-order/keyword-lower-equal]

入力（エスケープ表記）:

```json
"venn-beta\nSET A\n  TeXt item\nSTYLE A fill:RED\nTitle T"
```

出力
([keyword-case-and-order/keyword-case-one-form-output.mmd](../tests/fixtures/venn/keyword-case-and-order/keyword-case-one-form-output.mmd)):

```mmd
venn-beta
  set A
    text item
  STYLE A fill: RED
  title T
```

### Line terminators

CRLF と単独の CR は値の内部も共通の `endOfLine` に従います。
mermaid.js が LF と読むためです。

[test: a venn diagram with other line endings]
[test: uses lone CR inside values and after implicit text]

U+2028・U+2029 は値の中の文字として保ちます。
コメントでは、LF に置き換えると図が変わるので保ちます。
ディレクティブでは書かれたまま保ちます。
Venn の図コメントはこれらを越えて LF か末尾まで続きます。
ASCII 空白にできるのは title の最初の区切りだけです。
通常の本文や裸の style の隙間としての Unicode 区切りは拒否されます。

[fixture: venn/line-terminators/ls-comment-split-unsafe-control]

[fixture: venn/line-terminators/ls-value-to-lf-differs-control]
[fixture: venn/line-terminators/ps-value-to-lf-differs-control]
[test: a venn diagram with other line endings] [test: venn: crlf-values]
[test: venn: cr-values] [test: venn: ls-values] [test: venn: ps-values]
[test: venn: ls-comment-kept] [test: venn: ps-comment-kept]
[test: venn: ls-header-comment] [test: venn: ps-header-comment]
[test: venn: ps-comment-eof] [test: venn: ls-kept-comment-last-character]
[test: venn: ps-kept-comment-last-character]
[test: venn: ls-kept-comment-whitespace-line]
[test: venn: ps-kept-comment-whitespace-line]
[corpus fixture: venn/lex-diagram-comment-cut-ls-tree-gap]
[corpus fixture: venn/lex-diagram-comment-cut-ps-tree-gap]
[test: venn: ls-kept-directive] [test: venn: ps-kept-directive]
[test: venn: ls-kept-overlapping-value] [test: venn: ps-kept-overlapping-value]

エスケープ表記の入出力:
`"venn-beta\nset \"A\u2028 B\"[L\u2028 M]\nstyle A fill:rgb(1,\u2028 2,3)"` ->
`"venn-beta\nset \"A\u2028 B\"[L\u2028 M]\nstyle A fill:rgb(1,\u2028 2,3)\n"`。

[test: venn: ls-values]

### Whitespace characters

通常の隙間は受理される ASCII 空白とタブだけを正規化します。
値内の非 ASCII 空白は保ち、
検出前の広い空白と title の区切りは専用の規則に従います。
名前の中の改行しない空白は、ASCII 空白に置き換えると SVG が変わるので、
書かれたまま保ちます。
U+0085 は空白ではなく、NBSP、BOM、U+3000、VT、
FF を本文の隙間として受理はしません。
ファイル先頭の BOM と BOM・フロントマターの制限は共通のホスト処理に従います。

[corpus fixture: venn/lex-nbsp-quoted-value]

[corpus fixture: venn/db-form-set]

[fixture: venn/whitespace-characters/tab-gaps] [test: venn: nbsp-leading-header]
[test: venn: nbsp-value-kept] [test: venn: vt-value-kept]
[test: venn: ff-title-separator] [test: venn: bom-title-separator]
[test: venn: bom-leading-header] [test: venn: bom-frontmatter]
[test: venn: unicode-role-whitespace]

エスケープ表記の入出力:
`"venn-beta\ntitle\u00a0 T" -> "venn-beta\n  title T\n"`。

[test: venn: nbsp-title-separator]

### Frontmatter YAML

フロントマターには共通の保護つき YAML 整形を使い、
Prettier が YAML を印字する形にします。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
ヘッダー前のコメントとディレクティブ、title の上書きの役割を保ちます。
不正、HTML に影響するもの、区切りが変わる YAML は保ちます。
効果のないアクセシビリティのメタデータも残します。

[corpus fixture: venn/frontmatter-invalid]
[fixture: venn/frontmatter-yaml/closing-delimiter-padding]
[corpus fixture: venn/db-frontmatter-accessibility]
[corpus fixture: venn/db-frontmatter-title]
[corpus fixture: venn/frontmatter-html-title]
[corpus fixture: venn/header-before-frontmatter-comment]
[fixture: venn/frontmatter-yaml/frontmatter-comments-directives]
[fixture: venn/frontmatter-yaml/frontmatter-delimiter-hazard]
[fixture: venn/frontmatter-yaml/frontmatter-html-kept]
[fixture: venn/frontmatter-yaml/frontmatter-html-requote-unsafe-control]
[fixture: venn/frontmatter-yaml/frontmatter-indented]
[fixture: venn/frontmatter-yaml/frontmatter-invalid-kept]
[fixture: venn/frontmatter-yaml/frontmatter-title-override]
[fixture: venn/frontmatter-yaml/frontmatter-yaml-control]
[fixture: venn/frontmatter-yaml/frontmatter-yaml]

入力（エスケープ表記）:

```json
"---\ntitle:   T\nconfig: {venn: {padding:  20}}\n---\nvenn-beta\nset A"
```

出力
([frontmatter-yaml/frontmatter-yaml-output.mmd](../tests/fixtures/venn/frontmatter-yaml/frontmatter-yaml-output.mmd)):

```mmd
---
title: T
config: { venn: { padding: 20 } }
---
venn-beta
  set A
```

### Final newline

通常の受理する入力は共通のファイルの規則に合わせ、設定の改行1つで終えます。
ヘッダーだけの本文も同じです。
Prettier は JavaScript、CSS、YAML、Markdown で、
通常のテキストを改行 1 つで終え、末尾に空行を残しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
通常の入力の末尾にもこの形を与えます。
保護するコメントの隙間は終端を保ち、値の末尾空白も残します。
末尾までの閉じないディレクティブの後にも、最後の改行を足します。
Markdown は同じ Venn の規則の外側にフェンスとコンテナーの字下げを付けます。

[fixture: venn/final-newline/bounded-argument-eof]
[fixture: venn/final-newline/comment-gap-eof]
[corpus fixture: venn/db-style-string-eof] [corpus fixture: venn/db-title-eof]
[corpus fixture: venn/header-only]
[corpus fixture: venn/lex-after-set-directive-unclosed]
[corpus fixture: venn/lex-after-set-comment]
[fixture: venn/final-newline/final-comment] [corpus fixture: venn/db-form-set]
[fixture: venn/final-newline/final-newline]
[fixture: venn/final-newline/final-open-directive]
[corpus fixture: venn/lex-after-title-spaces]
[fixture: venn/final-newline/final-title-spaces]
[fixture: venn/final-newline/ignored-fragment-comment]
[fixture: venn/final-newline/multiple-terminal-lf]

入力（エスケープ表記）:

```json
"venn-beta\nset A"
```

出力
([final-newline/final-newline-output.mmd](../tests/fixtures/venn/final-newline/final-newline-output.mmd)):

```mmd
venn-beta
  set A
```

## Rejected inputs

共通の失敗経路は構文エラーを報告し、拒否するソースを整形せず、
拒否する Markdown フェンスの整形を引き受けません。
名前、一覧、ラベル、サイズ、引用符、改行、ヘッダー、
通常のセミコロンと未対応の構文は修復しません。
修復は誤りを別の意味に変えるためです。
欠けた名前、セミコロン、ヘッダーの大小文字、未知の union のメンバーを直すと、
受理の可否か意図が変わります。
印字時に mermaid.js を再実行すると、言語の実装が重複し、足りない規則が隠れます。
仕様の単位境界の乖離は失敗のままです。

たとえば `venn-beta\nset A;` は構文エラーを報告し、単独のソースは整形しません。
拒否する Markdown フェンスはホストの通常のコードブロック処理で内容を保ちます。

[corpus fixture: venn/lex-after-set-semicolon]
[corpus fixture: venn/header-semicolon-spaced]
[corpus fixture: venn/gram-bare-word] [corpus fixture: venn/gram-unclosed-id]
[corpus fixture: venn/gram-set-label-crlf-gap]
