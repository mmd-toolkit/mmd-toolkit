# info の整形規則

英語版: [info.md](./info.md)

採用した20項目は原文の AST と既存の共有印字処理を使います。
不可視文字と物理 CR の例はエスケープしたテストに置きます。

## 規則

### Header

第1列に `info` を置き、書かれた `showInfo` は空白1個の後へ置きます。
第1列の見出しは、字下げした見出しより見つけやすくなります。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
Prettier が `return  x` を `return x;` と印字するのと同じく、
`info` とその指定の間の空白とタブに空白 1 つを与えます。
指定前の通常の空白と改行を結合します。
指定の追加や削除はしません。
コメント、大域的なディレクティブ、隠れた形、保護区間は越えず、
1 行の中で `info` とその指定の間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
コメントは行の終わりまでを取るので、
コメント行の後ろの `showInfo` は次の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します。
`info %% c showInfo` では、コメントが指定を取ります。

[fixture: info/header/header-only]
[fixture: info/header/directive-before-the-flag]

[fixture: info/header/header-flag-inline]

[fixture: info/header/header-flag-next-line]

[fixture: info/header/header-comment-before-flag]

[corpus fixture: info/header-lf]

[corpus fixture: info/header-inline-flag]

[corpus fixture: info/header-flag-next-line]

入力（エスケープ表記）: `" \tinfo  \n"`

出力
([header/header-only-output.mmd](../tests/fixtures/info/header/header-only-output.mmd)):

```mmd
info
```

### Indentation

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
通常の文と独立したコメント・ディレクティブを、見出しから1段下げます。
Prettier がブロックの中の行をそう印字するためです。
info の列に文法上の意味がないため、`tabWidth: 0` は空白0個、
`useTabs` は幅0でもタブ 1個です。
値の継続列と、保持する前置部分の隠れた形の内部と閉じは、保持規則に従います。
YAML には共有の正の最小幅を使います。
理由は[フロントマター](./compatibility.ja.md#フロントマター)と同じで、
本文の行を字下げしないブロックスカラーが拒否されるためです。
たとえば、`---`、`title: |`、`T`、`---`、`info` の各行です。

[fixture: info/indentation/indent-default]

[fixture: info/indentation/indent-four]

[fixture: info/indentation/indent-zero]

[fixture: info/indentation/indent-tabs]

[fixture: info/indentation/indent-zero-tabs]

入力（エスケープ表記）:
`"info\ntitle Topic\n%% note\n%%{wrap}%%\naccTitle: Access\n"`

出力
([indentation/indent-default-output.mmd](../tests/fixtures/info/indentation/indent-default-output.mmd)):

```mmd
info
  title Topic
  %% note
  %%{wrap}%%
  accTitle: Access
```

### Statements one per line

通常の最初の共通文を見出しの下へ移し、書かれた順と出現を保って一行一文にします。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、見出しの行に書かれた文を含め、各文をそれぞれの行に印字します。
公開 Db が空であっても、空の `title`、アクセシビリティ行、
説明ブロックも文として残します。
行の値が取り込んだキーワードは値のままです。
文の間の隠れた形は、
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所) のとおりに置き、
保護するまとまりを優先します。

[fixture: info/statements-one-per-line/first-title-inline]

[fixture: info/statements-one-per-line/first-after-flag-inline]

[fixture: info/statements-one-per-line/order-and-empty]

[fixture: info/statements-one-per-line/same-line-keyword-content]

入力（エスケープ表記）: `"info title Topic\n"`

出力
([statements-one-per-line/first-title-inline-output.mmd](../tests/fixtures/info/statements-one-per-line/first-title-inline-output.mmd)):

```mmd
info
  title Topic
```

### Title

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
キーワードと値の間に空白 1 個を与えます。
Prettier が `return  x` を `return x;` と印字するためです。
`title`、空白1個、共通空白を外端から除いた値を印字します。
`null` または空白だけの値は裸の `title` にします。
値の中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
空行、コメント、ディレクティブを挟んでも、次の物理行を値に取り込まず、
[packet 図](./packet.ja.md#statements-one-per-line)で、
空の題と後続のアクセシビリティの行も別々の行へ置くのと同じく、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
各文をそれぞれの行へ置きます。
注釈類を含む値、隠れた後置部分、セミコロン保護では原文の境界を保ちます。
`title T%% c` は `title T %% c` と印字します。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
題の最後の閉じたディレクティブの後の空白とタブの除去を与えます。
テキストの 2 つの語の間のディレクティブの両側に書かれた空白 1 つは残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形で、
Prettier は `x = 1 /* c */ + 2;` を、
コメントの両側に空白 1 つを置いて印字します。

[fixture: title/title-directive-between-words]

[fixture: title/title-directives-end-blanks-dropped]
[fixture: info/title/title-trim]

[fixture: info/title/title-whitespace]

[test: info/title/title-unicode-edges]

[fixture: info/final-newline/final-common]

[fixture: info/title/title-next-empty-line]

[fixture: info/title/title-next-comment-directive]

[fixture: info/title/title-next-unclosed-directive]

[fixture: info/statements-one-per-line/order-and-empty]

[fixture: info/title/title-comment-edge]

[corpus fixture: info/title-empty]

[corpus fixture: info/lex-title-one-space]

[corpus fixture: info/lex-title-directive-only]

入力（エスケープ表記）: `"info\ntitle\t   Topic  words \t\n"`

出力
([title/title-trim-output.mmd](../tests/fixtures/info/title/title-trim-output.mmd)):

```mmd
info
  title Topic words
```

### Accessibility lines

[共有のアクセシビリティ配置](./pie.ja.md#accessibility-lines)を使い、
`accTitle` または `accDescr` にコロンを接します。
非空値は外端の空白を除き、空白1個の後に置きます。
アクセシビリティの行は、図に 1 つの題か説明を与えるので、
コロンはキーのコロンです。
空白とタブについて、コロンの前を詰め、非空値の前に空白 1 つを置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
空値はコロンまでにします。
この一貫した簡潔な形で、内部の本文を保ちます。
ただし、`accTitle:` と `accDescr:` のテキストの中の空白とタブの連なりは、
空白 1 つで印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
コロン後の波括弧は行の内容です。
空行、コメント、ディレクティブの先の物理行を空値へ取り込まず、
[packet 図](./packet.ja.md#statements-one-per-line)で、
空のアクセシビリティの行と次の文を別々の行へ置くのと同じく、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
各文をそれぞれの行へ置きます。
隠れた後置部分と保護隙間は保持します。
値のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
アクセシビリティ値の最後の閉じたディレクティブの後の空白とタブの除去を与えます。

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: info/accessibility-lines/a11y-lines]

[fixture: info/accessibility-lines/a11y-empty]

[fixture: info/accessibility-lines/a11y-next-forms]

[fixture: info/accessibility-lines/a11y-next-unclosed-directive]

[fixture: info/accessibility-lines/a11y-line-braces]

[fixture: info/accessibility-lines/a11y-touching-comment]

[test: info/accessibility-lines/a11y-unicode-edges]

[fixture: info/accessibility-lines/a11y-only-directive]

入力（エスケープ表記）:
`"info\naccTitle \t:  Access  words \t\naccDescr\t:   Details  words  \n"`

出力
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/info/accessibility-lines/a11y-lines-output.mmd)):

```mmd
info
  accTitle: Access words
  accDescr: Details words
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックは、ブロックの境界がわかるよう、
キーワードと開始波括弧の間に空白を 1 つ置きます。
開始記号前の通常の空白は物理改行や Unicode 境界を越えて結合します。
`accDescr` は後続の説明ブロックを取るキーワードなので、開始波括弧の前は、
Prettier のキーワードと取るものの間と同じ空白 1 つになります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにこの形を与えます。
開始記号前の実際の注釈類は改行を保ち、共有の継続字下げを使います。
たとえば、`accDescr`、`%% c`、`{D}` の 3 行を保つのは、
`accDescr %% c` と次の行の `{D}` の 2 行を、
対象にする版の一部が拒否するためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
空白だけのブロックは、囲む本文がないため `{}` にします。
Prettier は空の波括弧の内側を詰めて印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブだけの説明ブロックに `{}` の形を与えます。
コメントだけのブロックではコメントを1段内側に置きます。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` の前に、
コメントかディレクティブが独立した行にあるときは、`{` が置かれた自分の行で、
そのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
通常の説明本文と独立したコメント行は、`{` のある行より 1 段内側に揃えます。
Db に LF 後の字下げが残らないためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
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
info の図は説明を描かないので、ブロックの波括弧の間の U+2028 と U+2029 は、
コメントとディレクティブの中を除いて改行として書き、
できた行はブロックのほかの行と同じに印字します。
`accDescr {A`、U+2028、`B}` は、行 `A` と `B` のブロックとして印字します。
その文字のあるブロックを読む対象の版はどれも、改行にしても同じ図を描きます。
詳しくは、
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
閉じていないディレクティブを終わらせているものは残します。
mermaid.js は何かを読む前にディレクティブを取り除くので、その文字がないと、
そうしたディレクティブは先まで続くことがあります。
`accDescr {%%{x: {A`、U+2028、`B}` は書かれたまま残します。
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
行の規則が無視する `;` の前の空白は、空白 1 つにします。
その `;` が `accDescr` と `{` のある行にあるときは、
空白とディレクティブだけを挟んで前にもう 1 つの `;` があれば、
ブロックを書かれたまま残します。
その `;` の行の `}` まで空白とディレクティブしか続かないところでは、
`;` の前の空白を印字しません。
ただし、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときと、
`;` とその後のディレクティブの間に空白とタブ以外の空白文字があるときは、
ブロックを書かれたまま残します。
また、`}` の行に、行の規則が無視する `;` があり、
その前に空白とディレクティブだけを挟んでもう 1 つの `;` があるときも、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さないとき、`}` の前には、
ソースで `}` の前に空白があれば空白を 1 つ入れ、なければ入れません。
規則 1 は、テキストの行の間の改行を残します。
ブロックの中の各行を自分の行に置くからです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
引用符とバックスラッシュは最初の閉じ波括弧を保護しません。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[test: info: a U+2028 that ends such a directive in a comment, in a description block]
[test: info: a U+2028 that ends such a directive in the text of a description block]
[test: info: a U+2028 after a `%%{` that starts no directive, in a description block]
[test: accessibility blocks: info runs before an ignored semicolon that text follows]
[test: accessibility blocks: info runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: info runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: info no-break space before a comment line is left out]
[test: accessibility blocks: info no-break space before a directive line after text is left out]
[test: accessibility blocks: info no-break space in a block printed with the colon is left out]
[test: accessibility blocks: info no-break space on the line of the brace before a comment line]
[fixture: info/description-blocks/block-run-before-ignored-semicolon]
[fixture: info/description-blocks/blank-lines-at-the-ends-dropped]
[fixture: info/blank-lines/blank-line-run-after-opener-text-collapsed]
[fixture: info/description-blocks/brace-on-a-later-line]

[fixture: info/description-blocks/block-gap-presence]
[fixture: description-blocks/block-trailing-whitespace-closer-on-the-text-line]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: info no-break-space-at-line-ends]
[test: accessibility blocks: info line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: info line-separator-after-the-opening-brace]
[test: accessibility blocks: info no-break-space-before-brace-one-space]
[test: accessibility blocks: info line-separators-written-as-line-breaks]
[test: accessibility blocks: info line-separators-before-comment-lines]
[test: accessibility blocks: info line-separator-in-a-directive-kept]
[test: accessibility blocks: info line-separator-before-a-semicolon-and-the-brace]
[test: accessibility blocks: info whitespace-at-the-end-of-the-text]

[test: info/description-blocks/block-opener-multiline]

[test: info/description-blocks/block-empty]

[fixture: info/description-blocks/block-columns]
[fixture: info/description-blocks/block-trailing-whitespace]

[fixture: info/description-blocks/block-comment-only]

[fixture: info/description-blocks/block-opener-trivia]

[fixture: info/description-blocks/block-opener-comment]

[fixture: info/description-blocks/block-first-close]

[corpus fixture: info/lex-block-directive-only]

入力（エスケープ表記）:
`"info\naccDescr{D}\naccDescr   {  D  }\naccDescr {D }\naccDescr{ D}\n"`

出力
([description-blocks/block-gap-presence-output.mmd](../tests/fixtures/info/description-blocks/block-gap-presence-output.mmd)):

```mmd
info
  accDescr: D
  accDescr: D
  accDescr: D
  accDescr: D
```

### Authored values

`InfoLiteral` は復号や再構築をせず、原文を印字します。
info が共通値を公開しなくても、大小文字、引用符、エスケープ、HTML、実体参照と、
値の中の空白を保ちます。
空白とタブの連なりは、`title` の中と、
`accTitle:` と `accDescr:` のテキストの中で、空白 1 つで印字します。
テキストが 1 行のブロックは `accDescr:` の行として印字するので、
そのテキストも同じです。
テキストが複数行のブロックの各行は、書かれたまま残します。
詳しくは [Title](#title)、[Accessibility lines](#accessibility-lines)、
[Description blocks](#description-blocks)、
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`singleQuote` で引用符を変えず、行は折り返さないので、
`printWidth` で値を折り返しません。
詳しくは
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
値の引用符とバックスラッシュは、テキストの文字で、文字列の構文ではありません。
テキストの文字は綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。
物理的な複数行ブロックは改行を保ちます。
本文の字下げは [説明ブロック](#description-blocks) に従います。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの行の段を与え、
テキストの行の間の改行を残します。
mermaid.js は、これらの行を字下げなしで読み、改行を値に残すからです。
共通注釈類が範囲を切る場合も、注釈類を二重にせず原文全体を保ちます。

[fixture: info/authored-values/literal-quotes-escapes]

[fixture: info/title/title-trim] [fixture: info/accessibility-lines/a11y-lines]
[fixture: info/description-blocks/block-one-line-runs-collapsed]
[fixture: info/authored-values/block-lines-runs-kept]

[test: info/authored-values/literal-html-entity]

[fixture: info/authored-values/literal-no-wrap]

[fixture: info/authored-values/literal-single-quote-option]

[corpus fixture: info/title-open-quote]

[corpus fixture: info/line-ls-block]

入力（エスケープ表記）:
`"info\ntitle \"open\\q\naccTitle: 'one\\n' \"two\"\naccDescr: \\u0041 \\t\n"`

出力
([authored-values/literal-quotes-escapes-output.mmd](../tests/fixtures/info/authored-values/literal-quotes-escapes-output.mmd)):

```mmd
info
  title "open\q
  accTitle: 'one\n' "two"
  accDescr: \u0041 \t
```

### Hidden yaml

YAML ブロックの `InfoIgnoredText` は原文全体を所有位置に保ちます。
所有位置は `textBeforeHeader`、`textBeforeShowInfo`、`body`、`textAfter` です。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
範囲外で消費した LF を保ち、閉じの余白は、
文に必要なときに保ちます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
必須の境界を削除すると EOL が失われ、次の文が拒否されることがあるためです。
範囲外の予備の LF と端の空行は [空行](#blank-lines) に従います。
形の前に改行を足さず、不透明な本文を YAML 整形しません。
開始記号の通常の字下げは整え、内部と第1列の閉じは列を保ちます。
字下げした `---` は隠れた YAML を閉じないため、閉じを字下げすると、
対象にする版の一部が原文を拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
空の本文、複数の形、前の不成立の閉じ、
大域的な処理による分断も原文の範囲を保ちます。
ヘッダー行で始まるブロックはその行に残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が置く行で、
Prettier は `x = 1; // c` のように文の後に書かれたコメントをその行に残します。
先に始まった行やブロックの値を隠れた形として読み直しません。

[fixture: info/hidden-yaml/yaml-before-flag]

[fixture: info/hidden-yaml/yaml-body-no-flag]

[fixture: info/hidden-yaml/yaml-after-flag]

[fixture: info/hidden-yaml/yaml-block-space]

[fixture: info/hidden-yaml/yaml-block-spare]

[fixture: info/hidden-yaml/yaml-block-eof]

[fixture: info/hidden-yaml/yaml-opener-padding]

[fixture: info/hidden-yaml/yaml-two-forms]

[fixture: info/hidden-yaml/yaml-later-qualifying-closer]

[fixture: info/hidden-yaml/yaml-global-cuts]

[fixture: info/hidden-yaml/yaml-looking-block-content]

[fixture: info/hidden-yaml/yaml-looking-line-content]

[fixture: info/hidden-yaml/yaml-header-eof-padding]

[fixture: info/hidden-yaml/yaml-flag-eof-padding]

[fixture: info/hidden-yaml/yaml-body-eof-padding]

[fixture: info/hidden-yaml/yaml-body-closing-space]

[fixture: info/hidden-yaml/yaml-closer-inline-statement]

[corpus fixture: info/lex-yaml-three-fences]

入力（エスケープ表記）: `"info\n---\nx: ignored\n---\nshowInfo\n"`

出力
([hidden-yaml/yaml-before-flag-output.mmd](../tests/fixtures/info/hidden-yaml/yaml-before-flag-output.mmd)):

```mmd
info
  ---
x: ignored
---
showInfo
```

### Hidden directives

ディレクティブ型の `InfoIgnoredText` にも同じ原文と境界の保持を適用します。
`Root` ディレクティブとは別です。
所有位置、任意の複数行本文、大域的な処理による分断、消費・予備の LF を保ちます。
閉じの余白は、文に必要なときに保ちます。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
本文の通常の単独行の開始記号は、周囲の文の字下げにそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
コメント行を周囲の行と同じ深さに置き、
ディレクティブ行にもその深さを適用するためです。
接した形の間に空白を置くと拒否されます。
`info %%%{wrap}%%%{! %%{wrap}%% !}%%%{wrap}%%%` の形の間に空白を置いた
`info % %%{wrap}%% %{! %%{wrap}%% !}% %%{wrap}%% %` と、
最初のディレクティブの後にだけ空白 1 つを置いた形は、
対象にする版の一部が拒否し、残りの版は 3 つとも読みません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
4種類の共通文は、`textAfter` の隠れた形を保ちます。
その後の空白とタブは、文に必要なときだけ残します。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
予備の LF は、次の文に必要なときだけ残します。
詳しくは [空行](#blank-lines) を参照してください。
たとえば、`title Topic%%{}%%` の次の行が `accTitle: Access` のとき、
タイトル行の末尾の空白を削除すると、
対象にする版の一部が拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
可視 EOL 後の形の所属は `body` のままです。
代わりにコメントと判断されたものは、コメントのままにします。
接した閉じの後に空白を足すと、取り込まれた指定が復活するためです。

[fixture: info/hidden-directives/hidden-body]

[fixture: info/hidden-directives/hidden-title-space]

[fixture: info/hidden-directives/hidden-acctitle-spare]

[fixture: info/hidden-directives/hidden-accdescr-space]

[fixture: info/hidden-directives/hidden-block-spare]

[fixture: info/hidden-directives/hidden-title-eof]

[fixture: info/hidden-directives/hidden-acctitle-eof]

[fixture: info/hidden-directives/hidden-accdescr-eof]

[fixture: info/hidden-directives/hidden-block-eof]

[test: info/hidden-directives/hidden-multiline-later-closer]

[fixture: info/hidden-directives/hidden-two-tail]

[fixture: info/hidden-directives/hidden-global-cuts]

[fixture: info/hidden-directives/hidden-title-spare]

[fixture: info/hidden-directives/hidden-acctitle-space]

[fixture: info/hidden-directives/hidden-accdescr-spare]

[fixture: info/hidden-directives/hidden-block-space]

[fixture: info/hidden-directives/hidden-header-eof-padding]

[fixture: info/hidden-directives/hidden-flag-eof-padding]

[fixture: info/hidden-directives/hidden-body-closing-space]

[fixture: info/hidden-directives/hidden-after-visible-eol]

[corpus fixture: info/hidden-directive-body]

[corpus fixture: info/hidden-directive-close-glued]

[corpus fixture: info/hidden-directive-unclosed]

入力（エスケープ表記）: `"info showInfo\n%%{! ignored }%%\ntitle Topic\n"`

出力
([hidden-directives/hidden-body-output.mmd](../tests/fixtures/info/hidden-directives/hidden-body-output.mmd)):

```mmd
info showInfo
  %%{! ignored }%%
  title Topic
```

### Comments

通常の本文の独立コメントは1段下げ、行内は同じ行です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したコメント行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
見出し前のコメントは第1列です。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
同じ行のコメントの前の空白とタブの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
印と本文を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有のコメントは物理 LF で終わり、LS/PS は保ちます。
先に始まったブロック内の裸のパーセント行は値の場合があります。
共通の除去領域は取り込んだ原文と継続列を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
保護区間は列合わせより優先します。

[fixture: info/comments/comments-align]
[fixture: info/comments/directive-star-interior-moved]

[fixture: info/comments/comments-inline]
[fixture: info/comments/inline-gap-run-before-comment]

[test: info/comments/comments-bare-triple]

[fixture: info/comments/comments-value-priority]

[test: info/comments/comments-common-region-join]

入力（エスケープ表記）:
`"    %% before\ninfo\n       %% body\naccTitle: Access\n"`

出力
([comments/comments-align-output.mmd](../tests/fixtures/info/comments/comments-align-output.mmd)):

```mmd
%% before
info
  %% body
  accTitle: Access
```

[fixture: info/comments/hidden-comment-indentation]

### Global directives

共通の除去が両側を連結するため、
不透明な `Root` ディレクティブの原文と順序を保ちます。
同じキーを設定する `init` が 2 つあるときは、後のものが図を決めます。
`theme: dark` と `theme: default` を入れ替えると、
mermaid.js は別の図を描きます。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`info %%{wrap}%%accDescr {}` の `%%{wrap}%%` は、
`info` と `accDescr {}` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture: info/global-directives/header-to-body]

[fixture: info/global-directives/header-to-empty-description]
[fixture: info/global-directives/split-with-unclosed-word-directive]

通常の独立ディレクティブの開始列だけを本文の1段へ合わせます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したディレクティブ行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
完全な構成要素境界、値内部、複数行、不正な `init`、
EOF に達するディレクティブの中身も保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
収集、再整形、削除はしません。
info の Db が空でも `init` は設定を変えうるためです。

[fixture: info/global-directives/global-colon-brace]
[fixture: info/global-directives/directive-star-interior-moved]

[fixture: info/global-directives/global-inside-values]

[fixture: info/global-directives/global-config-align]

[fixture: info/global-directives/global-multiline]

[fixture: info/global-directives/global-unclosed-word]

[corpus fixture: info/directive-header-space-control]

[corpus fixture: info/directive-invalid-init]

[corpus fixture: info/directive-unclosed-after-header]

入力（エスケープ表記）:
`"info\naccTitle%%{wrap}%%: Access\naccDescr%%{wrap}%%{ D }\n"`

出力
([global-directives/global-colon-brace-output.mmd](../tests/fixtures/info/global-directives/global-colon-brace-output.mmd)):

```mmd
info
  accTitle %%{wrap}%%: Access
  accDescr %%{wrap}%%: D
```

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

条件を満たす語の移動は、選択と受理を変えうるため、
ヘッダーと最初の文の間で改行すると、行の規則が無視する `;` が変わる場合は、
2 つを 1 行に残します。
style/classDef の両 pass、大小文字、colon と hash の空白、Unicode 境界、
ディレクティブで再結合する条件を満たす語の読みを保ちます。
セミコロンは info の一般的な文区切りではありません。

[fixture: info/semicolons/native-description-value]

[fixture: info/semicolons/semicolon-line-values]

[fixture: info/semicolons/semicolon-style-classdef]

[fixture: info/semicolons/semicolon-opener-selected]

[fixture: info/semicolons/semicolon-component-boundaries]

[fixture: info/semicolons/semicolon-brace-boundary]

[fixture: info/semicolons/semicolon-nontriggers]

[test: info/semicolons/semicolon-unicode-segments]

[fixture: info/semicolons/semicolon-comment-crossing]

[fixture: info/semicolons/semicolon-directive-crossing]

[corpus fixture: info/style-block-end-semicolon]

[corpus fixture: info/style-block-end-directive]

入力（エスケープ表記）: `"info\ntitle A;; ;\naccTitle: B;\naccDescr: C;;\n"`

出力
([semicolons/semicolon-line-values-output.mmd](../tests/fixtures/info/semicolons/semicolon-line-values-output.mmd)):

```mmd
info
  title A;; ;
  accTitle: B;
  accDescr: C;;
```

### Blank lines

通常の内部 ASCII 空行列を1行にし、文書と本文の端の空行は削除します。
Prettier は文と文の間の空行を 1 行までにし、
テキストやブロックの先頭と末尾の空行を除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
通常の ASCII 空行にもこの形を与えます。
コメントの周囲も同じです。
値、ディレクティブ、隠れた形の内部、共通の結合領域は、
原文の役割に関わるため改行を保ちます。
隠れた形が LF を消費した後は、次の文に必要なときだけ予備の LF 1 つを保ちます。
文と文の間の予備の LF を除いた形は、対象にする版の一部で拒否されます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
文書の終わりは設定の終端改行1つにし、見出しの直後の空行は削除します。
見出しと最初の文の間に EOL は必要ありません。
Prettier はブロックの先頭の空行を除き、テキストの終わりに改行を 1 つ置きます。
`function f(){\n\nx();\n\n}\n\n` もその空行を除いて印字するため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がここでも同じ形を与えます。
それ以外は予備の LF の後に通常の空行の規則を適用し、連続空行を1行、
空白だけの行を空行にします。
予備の LF は文法の要件です。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

セミコロンの保護で文が見出しの行に残っても、
その文の後置隠れた形の後は文と文の間として扱います。

[fixture: info/blank-lines/hidden-following-blanks]

[fixture: info/blank-lines/header-statement-hidden]

[fixture: info/blank-lines/header-statement-semicolon]

[fixture: info/blank-lines/hidden-document-end]

[fixture: info/blank-lines/hidden-body-end]

[fixture: info/blank-lines/hidden-header-blanks]

[fixture: info/blank-lines/blank-runs]

[fixture: info/blank-lines/blank-comments]

[fixture: info/blank-lines/blank-line-run-after-opener-text-collapsed]

[fixture: info/blank-lines/blank-hidden-kept]

入力（エスケープ表記）:
`"\n\ninfo\n\n\ntitle Topic\n \t\n\naccTitle: Access\n\n"`

出力
([blank-lines/blank-runs-output.mmd](../tests/fixtures/info/blank-lines/blank-runs-output.mmd)):

```mmd
info
  title Topic

  accTitle: Access
```

### Trailing whitespace

通常の行末を一定にするため、ヘッダー、指定、
完了したブロックの後の無害な外側の ASCII 余白を削除します。
Prettier は行末の空白とタブを除き、
`const x = 1; \t` を `const x = 1;` と印字するため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの外側の余白を除きます。
共通行の外端はタイトルとアクセシビリティの行に従います。
ディレクティブ、隠れた形の内容、値の継続行、保護区間は保ち、
コメントは [Comments](#comments) に従います。
隠れた形の後の空白とタブは、
文に必要なときだけ残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。

[fixture: info/trailing-whitespace/trailing-exterior]

[fixture: info/trailing-whitespace/trailing-comment-kept]

[fixture: info/trailing-whitespace/trailing-block-value-kept]

[fixture: info/trailing-whitespace/trailing-hidden-eof-dropped]

入力（エスケープ表記）: `"info showInfo \t\naccDescr {D} \t\n"`

出力
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/info/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
info showInfo
  accDescr: D
```

### Frontmatter yaml

実際のフロントマターだけに、
[フロントマター](./compatibility.ja.md#フロントマター)を使います。
安全な本文を整形します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正な本文、HTML による問題がある本文、区切りを生む本文は保ちます。
等価な YAML の引用符変更も Mermaid の HTML 変換で不正になりうるためです。
幅0でも YAML は共有の正の最小値を保ちます。
空の info Db とは別に埋め込まれた設定と `title` を確認します。
隠れた YAML はこの整形処理へ渡しません。

[fixture: info/frontmatter-yaml/frontmatter-safe]

[fixture: info/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: info/frontmatter-yaml/frontmatter-indent]

[fixture: info/frontmatter-yaml/frontmatter-html-kept]

[fixture: info/frontmatter-yaml/frontmatter-delimiter-producing-kept]

[fixture: info/frontmatter-yaml/frontmatter-zero-minimum]

[fixture: info/frontmatter-yaml/frontmatter-less-than-safe]

[corpus fixture: info/div-frontmatter-invalid-yaml]

入力（エスケープ表記）:
`"---\ntitle:   Topic\nconfig: {theme: dark, look: classic}\n---\ninfo\n"`

出力
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/info/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: Topic
config: { theme: dark, look: classic }
---
info
```

### Retained prefix

`textBeforeHeader` に隠れた形があれば、`---` の行の前の先頭 LF、
通過した単独行の注釈類、再走査で読む形、実際の形と隠れた形の順序を含め、
前置部分を保持します（ディレクティブの内部は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により書かれたままです）が、
本文が `x: [` の隠れた YAML から先頭 LF を削除すると、
対象にする版のうち書かれた形を受理するものは、
どれも拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ディレクティブだけの前置部分も保持します。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
mermaid.js は実フロントマターのプロパティを適用し、
後続の隠れた YAML のものは無視するため、両者の順序を保ちます。
隠れた YAML に設定があれば、両者を入れ替えると、
無視されていた設定が有効になります。
通過したパーセントと波括弧の行や未閉鎖行は共有 `Comment` とし、
二重印字しません。
通常の通過コメントだけの前置部分は、共有の最上位の経路を使います。

[fixture: info/retained-prefix/prefix-leading-lf-kept]

[fixture: info/retained-prefix/prefix-malformed-yaml-kept]

[fixture: info/retained-prefix/prefix-comment-column-one]

[fixture: info/retained-prefix/prefix-second-scan-kept]

[fixture: info/retained-prefix/prefix-real-and-hidden]

[fixture: info/retained-prefix/prefix-bare-lines-kept]

[fixture: info/retained-prefix/prefix-between-retained-kept]

入力（エスケープ表記）:
`"\n---\ntitle: Hidden\nconfig: {theme: dark}\n---\ninfo\n"`

出力
([retained-prefix/prefix-leading-lf-kept-output.mmd](../tests/fixtures/info/retained-prefix/prefix-leading-lf-kept-output.mmd)):

```mmd

---
title: Hidden
config: {theme: dark}
---
info
```

### Line terminators and unicode

共有の[行末](./compatibility.ja.md#行末)に従い、
Prettier が CR/CRLF を正規化して設定の LF/CRLF/CR を出します。
値、隠れたテキスト、フロントマターも同じです。
内部の LS/PS/NBSP/BOM は字句上の役割どおり保ちます。
共通行の外端の空白を除き、ブロックの開始記号前の通常の空白は結合します。
説明ブロックのテキストの LS と PS は例外で、
改行として書きます（[説明ブロック](#description-blocks)）。
Prettier はキーワードと取るものの間に、空白を 1 つ印字します。
`accDescr` と開始波括弧の間の空白とタブを、空白 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
不正な図固有の Unicode 隙間は拒否のままです。
Prettier は先頭 BOM を除去・復元するため、
開始の囲み記号の BOM があると埋め込み先が隠れた YAML
を実フロントマターと読む場合があります。
バイト同一は保証しません。

[test: info/line-terminators-and-unicode/eol-cr-body]

[test: info/line-terminators-and-unicode/eol-crlf-block]

[test: info/line-terminators-and-unicode/eol-cr-hidden]

[test: info/line-terminators-and-unicode/eol-crlf-yaml]

[test: info/line-terminators-and-unicode/eol-output-crlf]

[test: info/line-terminators-and-unicode/eol-output-cr]

[test: info/line-terminators-and-unicode/eol-frontmatter]

[test: info/line-terminators-and-unicode/unicode-values-comments-hidden]

[test: info/line-terminators-and-unicode/bom-header]

[test: info/line-terminators-and-unicode/bom-frontmatter-opening]

[test: info/line-terminators-and-unicode/unicode-all-common-edges]

[corpus fixture: info/line-ls-between]

[corpus fixture: info/space-header-nbsp]

[corpus fixture: info/space-trailing-unicode]
[corpus fixture: info/frontmatter-bom-both]

入力（エスケープ表記）: `"info\rshowInfo\rtitle Topic\r"`

出力（エスケープ表記）: `"info showInfo\n  title Topic\n"`

### Final newline

予測できる終端にするため、通常の受理ファイルは設定の改行1個で終えます。
ヘッダー、指定だけのファイル、共通行、空ブロック、裸・3 つの印のコメント、
閉じた隠れた形が対象で、通常の末尾空行列は削除します。
Prettier は文書の終わりに空行を置かず、改行を 1 つ置きます。
通常の末尾空行を除き、終端改行を 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
必要な境界は保ちます。
閉じていないディレクティブの後にも、最後の改行を足します。
C4 を含む EOF コメントへの LF 追加は素の mermaid.js
の検出を変える場合がありますが、指定された info の読みは保ちます。

[fixture: info/final-newline/final-common]

[fixture: info/final-newline/final-block]

[fixture: info/final-newline/final-comment]

[fixture: info/final-newline/final-triple-comment]

[fixture: info/final-newline/final-hidden]

[fixture: info/final-newline/final-open-global]

[corpus fixture: info/spec-info-06271baf]

[corpus fixture: info/spec-info-df27ef00]

[corpus fixture: info/div-c4container-header-comment-eof]

入力（エスケープ表記）: `"info\ntitle\naccTitle: Access"`

出力
([final-newline/final-common-output.mmd](../tests/fixtures/info/final-newline/final-common-output.mmd)):

```mmd
info
  title
  accTitle: Access
```

### Specified readings

[仕様が受理する構造](../../spec/docs/diagrams/info.ja.md#既知の差異)
を使います。
ディレクティブや選択したセミコロンによるキーワード内の分断は修復せず拒否します。
不透明な埋め込みデータ、C4 キーワードの検出、
ヘッダーより前の裸パーセント後の Unicode は識別子の付いた読みを使います。
素の mermaid.js の拒否には素の mermaid.js の Db
や架空の埋め込まれた効果を補いません。
単体ファイルの解析失敗は出力せず構文エラーを報告し、
Markdown は共有経路で埋め込みを辞退します。

[corpus fixture: info/div-directive-header-middle]

[corpus fixture: info/div-directive-flag-middle]

[corpus fixture: info/div-directive-title-middle]

[corpus fixture: info/div-directive-acctitle-middle]

[corpus fixture: info/div-directive-accdescr-middle]

[corpus fixture: info/div-selected-showinfo]

[corpus fixture: info/div-selected-title]

[corpus fixture: info/div-selected-acctitle]

[corpus fixture: info/div-selected-accdescr-line]

[corpus fixture: info/div-selected-accdescr-block]

[corpus fixture: info/div-frontmatter-invalid-yaml]

[corpus fixture: info/div-frontmatter-html-invalid-yaml]

[corpus fixture: info/div-c4container-title]

[corpus fixture: info/div-c4component-acctitle]

[corpus fixture: info/div-c4dynamic-line]

[corpus fixture: info/div-c4deployment-block]

[corpus fixture: info/div-c4-hidden-yaml]

[corpus fixture: info/div-c4-hidden-directive]

[corpus fixture: info/div-bare-before-header-ls]

[corpus fixture: info/error-after-common]

[corpus fixture: info/lex-flag-after-empty-block]

[corpus fixture: info/lex-empty-quotes-standalone]

たとえば `"info show%%{wrap}%%Info\n"` は単体では構文エラーを報告します。
修復した出力は作りません。

### Markdown fences

共有の
[Markdown のコードブロック](./compatibility.ja.md#markdown-のコードブロック)
を使い、外側の字下げを除いた図の本文に info の規則を適用します。
囲み記号、リスト、引用の字下げと EOL は埋め込み先に任せます。
実際の埋め込み先は図の本文の Db と原文とは別に確認します。
Markdown は最終行の隠れた形の境界を含む余白を削除します。
図の本文の途中の隠れた形の後の空白とタブは、文に必要なときだけ残します。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
不正な図の本文は埋め込みを辞退し、埋め込み先のコード保持方針に従います。

[test: info Markdown: top-level]

[test: info Markdown: list]

[test: info Markdown: quote]

[test: info Markdown: zero]

[test: info Markdown: tabs]

[test: info Markdown: hidden-boundary]

[test: info Markdown: preheader]

[test: info Markdown: frontmatter]

[test: info Markdown: global-and-semicolons]

[test: info Markdown: final-comment]

[test: info Markdown: final-hidden-padding]

[test: info Markdown: rejected]

入力（エスケープ表記）: `"```mermaid\ninfo showInfo title Topic\n```\n"`

出力（エスケープ表記）: `"```mermaid\ninfo showInfo\n  title Topic\n```\n"`
