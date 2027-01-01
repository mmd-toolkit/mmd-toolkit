# Pie の整形規則

英語版: [pie.md](./pie.md)

決定した21項目を定めます。
原文の木を使い、実行時に Mermaid を呼ばず、出力を再解析しません。
不可視文字の例はテストのエスケープで表します。

## Rules

### Header

正確な小文字の `pie` を先頭列に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`pie` と書かれた `showData` の間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するためです。
先頭列の見出しは、字下げした見出しより見つけやすくなります。
通常の同一行の最初の文は次行へ移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
最初の文にその行を与えます。
[シーケンス図](./sequence.ja.md#1-行に-1-文)と
[ER 図](./er.ja.md#1-行に-1-文)も、見出しの行に書かれた文を移すためです。
指定前の隠れた形と消費される改行は保持します。
ただし、ほかのテキストの後で行を終えるディレクティブの、
`showData` の直前の改行は、
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
のとおり詰めます。
`pie %%{}%%`、改行、`showData` は `pie %%{}%% showData` と印字します。
隠れたブロックの開きの `---` の前と、閉じの `---` の後の改行は残します。
Prettier がフロントマターの `---` の行を印字するのと同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その記号を単独の行に置くためです。

[fixture: pie/header/header-space] [fixture: pie/header/header-absent]
[fixture: pie/header/flag-hidden-yaml]
[fixture: pie/header/flag-hidden-directive] [fixture: pie/header/flag-in-title]
[fixture: pie/header/header-global-flag]
[fixture: pie/header/flag-hidden-remove-kept]
[fixture: pie/header/header-hidden-after-flag]
[fixture: pie/header/header-hidden-without-flag]
[fixture: pie/header/header-two-hidden-forms]
[fixture: pie/header/header-spare-visible-lf]
[fixture: pie/header/flag-line-break-after-directive-joined]
[fixture: pie/header/flag-after-yaml-on-its-own-line]

見出しの行の `showData` より前に、
mermaid.js 10.9.8 がコメントとして読むディレクティブがあるときは、
`showData` の後に書かれた文をその行に残します。
10.9.8 は行の残りをコメントとして読み、その文を描きませんが、
別の行に置くと描くためです。
10.9.8 が `%%{` をディレクティブの始まりとして読むのは、
その後に（間の空白は数えずに）ASCII の英数字か `_` が続くときだけです。
そのため `%%{!x}%%` はそのようなコメントで、`%%{x}%%` は違います。
`pie %%{!x}%% showData title T` は `title T` を見出しの行に残します。

[fixture: pie/header/flag-comment-directive-title-kept]
[fixture: pie/header/flag-comment-directive-section-kept]
[fixture: pie/header/flag-comment-directive-acc-title-kept]
[fixture: pie/header/flag-word-directive-title-moved]
[fixture: pie/header/flag-comment-directive-line-before]
[fixture: pie/header/flag-comment-directive-spaced-title-kept]
[fixture: pie/header/flag-spaced-word-directive-title-moved]
[fixture: pie/header/flag-comment-directive-after-directive-title-kept]

入力（エスケープ表記）: `" \tpie   showData \"Revenue\":8"`

出力
([header/header-space-output.mmd](../tests/fixtures/pie/header/header-space-output.mmd)):

```mmd
pie showData
  "Revenue": 8
```

### Indentation

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
通常の文と独立したコメント・ディレクティブを、見出しより1段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
pie の区分は扇形であり、追加の階層にはしません。
pie では列が構文を決めないため、`tabWidth: 0` の本文は空白0個です。
`useTabs` は幅0でもタブ 1つです。
説明本文以外の値の継続行と隠れた形の閉じは元の列を保ち、
YAML だけは共有の正の最小幅を使います。

[fixture: pie/indentation/indent-default] [fixture: pie/indentation/indent-four]
[fixture: pie/indentation/indent-zero] [fixture: pie/indentation/indent-tabs]
[fixture: pie/indentation/indent-zero-tabs]
[fixture: pie/indentation/indent-two]
[fixture: pie/indentation/indent-four-trivia]

入力（エスケープ表記）:
`"pie\n    \"Zero\":0\n    accTitle: direction LR\n    accDescr {direction TB}"`
({"tabWidth":0})

出力
([indentation/indent-zero-output.mmd](../tests/fixtures/pie/indentation/indent-zero-output.mmd)):

```mmd
pie
"Zero": 0
accTitle: direction LR
accDescr: direction TB
```

### Statements one per line

ほかの図種と同じく、[1 行 1 文](./xychart.ja.md#1-行-1-文)を再利用します。
ただし pie の EOL と保持する原文のまとまりを優先します。
この配置は、[フローチャート](./flowchart.ja.md#1-行に-1-文)が、
各文を独立した行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
空の説明ブロックも含め、区分と共通文を元の順序で残します。
2 つの区分を入れ替えると、図が変わります。
2 つの `title` 行を入れ替えると、図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシブルなテキストが変わります。
pie のセミコロンは文の区切りではなく、ラベルや共通値の文字です。
不正に並ぶ文は修復せず、コーパスの失敗経路で扱います。

ヘッダーの行に `;` があることだけでは、文はその行に残りません。
文字列の中の `;` も同じです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: pie/statements-one-per-line/body-lines]
[fixture: pie/statements-one-per-line/semicolon-values]
[fixture: pie/statements-one-per-line/statement-interleaving]

入力（エスケープ表記）:
`"pie \"Line\":2\naccTitle: Data; title Later\n\"Next\":3"`

出力
([statements-one-per-line/body-lines-output.mmd](../tests/fixtures/pie/statements-one-per-line/body-lines-output.mmd)):

```mmd
pie
  "Line": 2
  accTitle: Data; title Later
  "Next": 3
```

### Sections

区分は `"label": value` とし、コロンはラベルに接し、後ろに空白 1 つを置きます。
幅に合わせた整列はしません。
区分のコロンはキーのコロンで、後ろに続くものは前のラベルのただ 1 つの値です。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて、Prettier がキーのコロンの隣に印字する空白、前に空白なし、
後ろに空白 1 つを与えます。
両方の引用符と空ラベルにも適用します。
ディレクティブのある隙間は、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隠れた形は物理的な境界を保持します。
これらは区切りを供給しないためです。

[fixture: pie/sections/section-colon]
[fixture: pie/sections/section-colon-tight-authored]
[fixture: pie/sections/section-gap-directive]
[fixture: pie/sections/section-gap-sides]
[fixture: pie/sections/section-hidden-both-sides]

入力（エスケープ表記）: `"pie\n\"Wide\"\t:   12\n'Narrow':3\n\"\":1"`

出力
([sections/section-colon-output.mmd](../tests/fixtures/pie/sections/section-colon-output.mmd)):

```mmd
pie
  "Wide": 12
  "Narrow": 3
  "": 1
```

### Labels

引用符を含む範囲全体を、引用符の中の空白も含めて保ちます。
ラベルはスライスの名前で、
連なりだけが違う 2 つのラベル（`"A  b"` と `"A b"` など）は、
2 つのスライスになり、
連なりを空白 1 つにすると 1 つのスライスになります（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
エスケープは復号せず、空・空白だけのラベル、
実体参照・HTML・隠れた形に見えるパーセントの文字列を残します。
`'` で囲まれた文字列は、内容に `'`、`"`、改行、U+2028、U+2029、バッククォート、
`#`、`<` がある場合を除き、`"` で囲んで印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
変換後に衝突するラベルも別の出現として残します。
解決後の `Map` は原文ではないためです。

[fixture: pie/labels/single-quote-sensitive-kept]
[fixture: pie/labels/label-names-differing-in-whitespace]
[fixture: pie/labels/label-quotes] [fixture: pie/labels/label-escapes]
[fixture: pie/labels/label-inner-trim-kept]
[fixture: pie/labels/label-quote-one-form]
[fixture: pie/labels/label-hidden-looking] [fixture: pie/labels/div-c4-label]
[fixture: pie/labels/div-c4-eof] [test: pie/labels/div-bare-unicode]
[test: pie/labels/div-retained-bare-unicode]
[fixture: pie/labels/div-html-invalid]
[fixture: pie/labels/label-whitespace-opposite]
[fixture: pie/labels/label-html-entities]
[fixture: pie/labels/label-converted-collisions]
[fixture: pie/labels/label-quote-option]
[fixture: pie/labels/label-quote-equals-after-tag-kept]

入力（エスケープ表記）:
`"pie\n' single  label ':3\n\" double  label \":4\n'':2"`

出力
([labels/label-quotes-output.mmd](../tests/fixtures/pie/labels/label-quotes-output.mmd)):

```mmd
pie
  " single  label ": 3
  " double  label ": 4
  "": 2
```

### Numbers

普通の十進表記の `NumericLiteral` は、
XY chart の[数](./xychart.ja.md#数)と同じく、最短の形で印字し、`1.50` は `1.5`、
`2.0` は `2` にします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
その他は、変換後の倍精度浮動小数点数ではなく原文の範囲を印字します。
負のゼロは `0` と印字し、整数部の先頭のゼロは除きます。
`0007.2300` は `7.23` になります。
長い精度、ゼロや小さい扇形は残します。
桁あふれと符号付きの過小値の丸めはコーパスの受理された読みを使い、
不正な綴りや負の重複値は解析失敗のままです。

[fixture: pie/numbers/shortest-form] [fixture: pie/numbers/leading-zeros]
[fixture: pie/numbers/number-spellings]
[fixture: pie/numbers/number-normalize-authored]
[fixture: pie/numbers/number-zero-small] [corpus fixture: pie/number-overflow]
[corpus fixture: pie/review-number-negative-underflow-final]
[corpus fixture: pie/db-duplicate-negative]

入力（エスケープ表記）:
`"pie showData\n\"negative zero\":-0\n\"fraction\":0007.2300\n\"precision\":0.12345678901234567890123456789"`

出力
([numbers/number-spellings-output.mmd](../tests/fixtures/pie/numbers/number-spellings-output.mmd)):

```mmd
pie showData
  "negative zero": 0
  "fraction": 7.23
  "precision": 0.12345678901234567890123456789
```

### Title

共通値の同等な外側空白には、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードと値の間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するためです。
`title` の後は空白1つと両端を除いた空でない値にし、
`null`・空・空白だけなら `title` だけにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行末に空白とタブを置きません。
値の中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
引用符、バックスラッシュ、
重複代入と代わりに使われるフロントマターの値は残します。
タイトルの引用符は、除くと図が変わるため、残します。
バックスラッシュの並びは、解釈した形を mermaid.js が拒否するため、残します。
固定した文法は次の物理行を title に結合しません。
空行・コメント・ディレクティブを挟んでも次の区分は別文で、
数える版のうち最も古い版が別に読む場合は、下の場合に書きます。
保持する注釈類とセミコロンのまとまりを優先します。
テキストと `%%` のコメントの間の、空白でもタブでもない空白文字（U+000B、U+000C、
改行しない空白、U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF）は、
その場に残し、その両側の空白とタブは、それぞれ空白 1 つにして印字します。
対象にする版のうち最も古い版が title の一部として描き、
後の版は取り除くからです。
（[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)）。
両側の空白とタブは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
同じ行の何かの後ろにあるコメントの前に与える空白 1 つの形にします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
`title T`、改行しない空白、`%% c` は変えず、`title T`、空白 2 つ、
`%% c` は `title T %% c` と印字します。
コメントに接するディレクティブがあっても同じです（`title T`、改行しない空白、
`%%{x}%%`、`%% c` は変えません）。
`%%{` の後ろに、空白を除いて語の文字が続かないもの（`%%{}%%` など）は、
対象にする版のうち最も古い版が `%%` と同じようにテキストとして読むので、
その前の空白も同じに扱います。
`title T`、改行しない空白、`%%{}%%` は変えません。
`title T`、空白 2 つ、`%%{}%%` は `title T %%{}%%` と印字します。
詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
を参照してください。
テキストの後のディレクティブの後に空白が続くときは、
コメントの前に空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
`title    T`、改行しない空白、`%%{x}%%`、空白 2 つ、`%% c` は、`title T`、
その改行しない空白、`%%{x}%% %% c` と印字します。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[corpus fixture: pie/title-quotes]

[fixture: title/title-directives-end-blanks-dropped]
[fixture: pie/title/title-trim] [fixture: pie/title/title-empty]
[fixture: pie/title/title-next-section] [fixture: pie/title/title-next-trivia]
[fixture: pie/title/title-inner-text]
[fixture: pie/title/empty-value-with-directive]
[fixture: pie/title/title-empty-directive-gap-printed]
[test: a whitespace character that is no space or tab before an empty directive after the title of a pie chart]
[test: a no-break space before a comment after the title of a pie chart]
[test: U+3000 before a comment after the title of a pie chart]
[test: U+2003 before a comment after the title of a pie chart]
[test: spaces and a no-break space before a comment after the title of a pie chart]
[test: spaces on both sides of a no-break space before a comment after the title of a pie chart]
[test: tabs on both sides of a no-break space before a comment after the title of a pie chart]
[test: a no-break space before a directive and a comment after the title of a pie chart]
[test: two spaces before a comment after the title of a pie chart]
[test: a no-break space at the end of the title of a pie chart]
[test: a whitespace character that is no space or tab before a comment after the title of a pie chart]
[test: a no-break space before a directive and two spaces before a comment after the title of a pie chart]
[test: spaces before the text, a no-break space before a directive and two spaces before a comment after the title of a pie chart]
[test: a no-break space before a directive and a tab before a comment after the title of a pie chart]
[test: a no-break space before two directives and a comment after the title of a pie chart]
[test: a no-break space before a comment after the title of a pie chart, with CRLF line ends]
[test: a no-break space before a comment after the last line of a pie chart, with no line break]

入力（エスケープ表記）: `"pie\ntitle\t   Sales  report  \n\"Sales\":8"`

出力
([title/title-trim-output.mmd](../tests/fixtures/pie/title/title-trim-output.mmd)):

```mmd
pie
  title Sales report
  "Sales": 8
```

数える版のうち最も古い版では、U+2028 か U+2029 でテキストが終わり、
コメントの領域が続く title は、その領域の後の `%%` だけの行を、
テキストの一部として取り込みます。
mermaid.js はコメントの領域を、それを終える改行と一緒に取り除くので、
その後の行は title の行に続きます。
`%%` だけの行はコメント行ではないので残り、
固定した文法はそれをコメントと読みます。
そのような行が続く title は、その `%%` まで書かれたまま印字します。
title を独立した行にして、コメントの領域と `%%` の行を続けると、
その版は違う title を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
領域の後に空行、空白だけの行、ディレクティブの行が続くとき、
またはテキストが終わるときは、title と領域を独立した行に移します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
テキストのあるコメント行が続くときは、title と続きを書かれたまま残し、
U+2028 か U+2029 で title が終わらないときは、通常どおり印字します。

[test: pie/title/title-text-ls-comment-then-whitespace-line-moved]
[test: pie/title/title-text-ls-comment-at-end-moved]
[test: pie/title/title-ignored-semicolon-ls-comment-then-percent-line-kept]
[test: pie/title/title-two-ignored-semicolons-ls-comment-then-percent-line-kept]
[test: pie/title/title-ls-comment-then-percent-line-kept]
[test: pie/title/title-text-ls-comment-then-percent-line-kept]
[test: pie/title/title-ps-comment-then-percent-line-kept]
[test: pie/title/title-ls-spaced-comment-then-percent-line-kept]
[test: pie/title/title-ls-comment-only-then-percent-line-kept]
[test: pie/title/title-ls-comment-then-percent-line-at-end-kept]
[test: pie/title/title-ls-comment-then-blank-line-moved]
[test: pie/title/title-ls-comment-then-directive-line-moved]
[test: pie/title/title-ls-comment-then-comment-line-kept]
[test: pie/title/title-comment-then-percent-line-without-separator]
[test: pie/title/title-text-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/title/title-text-ls-comment-then-two-percent-lines-kept]
[test: pie/title/title-text-ls-comment-then-percent-line-crlf-kept]
[test: pie/title/title-text-ls-comment-then-unclosed-directive-line-moved]

### Accessibility lines

C4 の[アクセシビリティの行](./c4.ja.md#アクセシビリティの行)
を同じ理由で再利用します。
外側空白を簡潔にするため、コロンを語に付け、
両端を除いた空でない値の前を空白1つにします。
空なら `accTitle:` または `accDescr:` で終えます。
`accDescr` の値の中の空白とタブの連なりは空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、書かれたまま残します。
数える版のうちいくつかが、
ブラウザがツールチップとして表示する title に連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符・行形式の波括弧は、除くと、アクセシブルなテキストが変わるため、
文字として残します。
`accDescr: { A }` の説明は `{ A }` です。
重複代入とパーセントコメントの接続も保ちます。
固定した文法の行形式は物理的な EOL で終わるため、
空行・コメント・ディレクティブを挟んでも次行の値を結合しません。
しかし、対象にする版のうち最も古い版は結合します。
その字句解析器は、
空の `accTitle:` または `accDescr:` の `:` の後の空白に改行も含めます。
mermaid.js がコメント行とディレクティブを取り除いた後で、
空白のほかに何かがある次の行を、値として読みます。
文のその行の部分は書かれたまま残します（`"A":1` を `"A": 1` と印字しません）。
`accTitle` の値の後の `%%` の前の空白も、その版が title の一部として読むので、
書かれたまま残します（`accTitle: Value   %% note`）。
`%%{` の後ろに、空白を除いて語の文字が続かないもの（`%%{}%%` など）も、
その版はテキストとして読むので、
その前の空白は同じに残します（`accTitle: Value   %%{}%%`）。
値の終わりの、行の規則が無視する `;` の後ろにそうした `%%` が続くときは、
mermaid.js がその `;` を取り除くので、その両側の空白は、
その版が読むタイトルの 1 つの連なりになります。
そのため、
両側の空白も書かれたまま残します（`accTitle: a style:#x  ;  %% note`）。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
`accDescr` の値の後の `%%` か、そうした `%%{` の前の、
空白でもタブでもない空白文字（[Title](./pie.ja.md#title)
が挙げる文字）も同じです。
その版が説明の一部として描くので、その場に残します（`accDescr: Value`、
改行しない空白、`%% note`）。
その両側の空白とタブは、それぞれ空白 1 つにして印字します。
値の中にディレクティブがあるときは、
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
のとおりに印字します。
説明ブロックの `}` の後のコメントは、コロンの形の本文が取り込むので、
ブロックの形を残します。
詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)、
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
隠れた形と保持する文字のまとまりの隙間を残します。
値のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: accessibility-lines/acc-title-percent-gap-kept]
[fixture: accessibility-lines/acc-value-after-blank-and-directive-kept]
[fixture: accessibility-lines/acc-value-with-value-then-row-split]
[fixture: pie/accessibility-lines/acc-title-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-tab-kept]
[fixture: pie/accessibility-lines/acc-title-spaced-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-punctuation-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-then-comment-gap-kept]
[fixture: pie/accessibility-lines/acc-title-directive-then-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-unclosed-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture: pie/accessibility-lines/acc-title-spaced-word-directive-gap-printed]
[fixture: pie/accessibility-lines/acc-descr-empty-directive-gap-printed]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-comment-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-and-comment-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-tab-before-ignored-semicolon-then-comment-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-no-final-newline-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-blanks-dropped]
[fixture: pie/accessibility-lines/acc-title-blanks-before-ignored-semicolon-dropped]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-spaced-directive-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-dash-directive-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-directive-and-empty-directive-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-and-directive-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-empty-directive-and-comment-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-comment-no-final-newline-blanks-kept]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-two-directives-blanks-dropped]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-unclosed-directive-blanks-dropped]
[fixture: pie/accessibility-lines/acc-title-ignored-semicolon-then-bare-opening-directive-kept]
[fixture: pie/accessibility-lines/acc-title-tab-before-ignored-semicolon-then-directive-blanks-dropped]
[test: a whitespace character that is no space or tab before an empty directive after the accTitle line of a pie chart]
[test: a whitespace character that is no space or tab before an empty directive after the accDescr line of a pie chart]
[fixture: pie/accessibility-lines/a11y-lines]
[fixture: pie/accessibility-lines/a11y-empty]
[fixture: pie/accessibility-lines/a11y-next-section]
[fixture: accessibility-lines/statement-after-unread-acc-title-kept]
[fixture: pie/accessibility-lines/a11y-next-join-kept]
[fixture: pie/accessibility-lines/a11y-colon-braces]
[fixture: pie/accessibility-lines/a11y-percent]
[fixture: pie/accessibility-lines/accessibility-next-trivia]
[fixture: pie/accessibility-lines/accessibility-directive-edges]
[fixture: pie/accessibility-lines/accessibility-inner-tab]
[fixture: pie/accessibility-lines/acc-title-inner-spaces-kept]
[fixture: pie/accessibility-lines/accessibility-only-global-trivia]
[test: a no-break space before a comment after the accDescr line of a pie chart]
[test: U+3000 before a comment after the accDescr line of a pie chart]
[test: two spaces before a comment after the accDescr line of a pie chart]
[test: a no-break space before a comment after the accDescr line of a gitGraph]
[test: U+3000 before a comment after the accDescr line of a gitGraph]
[test: U+2003 before a comment after the accDescr line of a pie chart]
[test: a whitespace character that is no space or tab before a comment after the accDescr line of a pie chart]
[test: a no-break space and spaces before a comment after the accDescr line of a pie chart]
[test: a no-break space before a directive and two spaces before a comment after the accDescr line of a pie chart]
[test: a no-break space before a comment after the accDescr line, with no line break at the end of a pie chart]
[corpus fixture: pie/review-common-quotes-backslashes]
[corpus fixture: pie/review-block-brace-colon-priority]

10.9.8 は `pie accDescr: %% note` の `%% note` を説明として読みます。
そのため次の行の `accTitle:` は題を始め、その次の行は `"a":1` のままです。
隠れた `%%{}%%` も同じように値になります。
`%%{init: {}}%%` のようなディレクティブだけなら、説明は空です。
次の `accTitle:` が説明になり、その次の行には通常どおり空白を置きます。

[fixture: accessibility-lines/acc-title-after-inline-comment-keeps-row]
[fixture: accessibility-lines/acc-title-after-hidden-form-keeps-row]
[fixture: accessibility-lines/acc-title-after-directive-is-value]
[fixture: accessibility-lines/acc-title-after-directive-and-comment-keeps-block]

pie と gitGraph は、次の 3 つの場所のうち最初のものから、
その前の文との間にある空行、コメント、ディレクティブも含めて、
テキストの末尾までを書かれたまま残します。
そこでは、どの後続行が値になるか、除去でどの文が消えるかは判断しません。

- ディレクティブを取り除いた後にディレクティブが残る場合。
  `%%{%%{x}%%y}%%` の `%%{y}%%` がその例です。
  それがある行から残します。
  `%%{}%%` はディレクティブではないので、何も残しません。

  [fixture: accessibility-lines/left-directive-without-accessibility-line-kept]
  [fixture: accessibility-lines/left-directive-before-header-kept]
  [fixture: accessibility-lines/left-directive-after-comment-lines-kept]
  [fixture: accessibility-lines/left-directive-after-directive-line-kept]
  [test: pie/accessibility-lines/left-directive-joins-a-label]
  [test: pie/accessibility-lines/left-directive-before-a-later-title]
  [test: pie/accessibility-lines/unparsed-removal-p5-kept]
  [test: pie/accessibility-lines/unparsed-removal-p6-kept]
  [test: pie/accessibility-lines/unparsed-removal-whitespace-kept]
  [test: pie/accessibility-lines/unparsed-removal-later-rows-kept]
  [test: pie/accessibility-lines/unparsed-removal-later-title-kept]
  [test: pie/accessibility-lines/unparsed-removal-removed-row-kept]
  [test: pie/accessibility-lines/unparsed-removal-consecutive-empty-kept]
  [test: pie/accessibility-lines/unparsed-removal-percent-lines-at-end-kept]
  [test: pie/accessibility-lines/unparsed-removal-next-line-row-kept]
  [test: pie/accessibility-lines/unparsed-removal-partly-taken-row]
  [test: pie/accessibility-lines/unparsed-removal-comment-line-takes-row]
  [test: pie/accessibility-lines/unparsed-removal-range-from-mid-row]
  [test: pie/accessibility-lines/unparsed-removal-label-makes-empty-line]
  [test: pie: a row after a nested directive whose remainder does not parse]

- 10.9.8 が隠れた YAML のブロックを図の本文として読む場合。
  その中で文字列が開いたままになることがあります。
  `accDescr {` がブロックの終わりでも開いていることもあります。
  コメントの中の `"` と、題やアクセシビリティの文の値の中の `"` は、
  文字列を開きません。
  その版がそう読むのは、そのブロックか上のブロックの開きの `---` を、
  目印として読まない場合です。
  値のない `accTitle:` か `accDescr:` の `:` の後で、
  その版が最初に読む行に `---` がある場合で、
  `accTitle:%%{}%% ---` のように `:` と同じ行も含みます。
  `title---` のように、`%%` が前にない pie の `title` の行にある場合も同じです。
  `%%{}%% ---` のように行の `---` の前に `%%` が残る場合も、
  その版はコメントとして読みます。

  [fixture: accessibility-lines/quoted-yaml-kept]
  [fixture: accessibility-lines/quoted-yaml-after-comment-and-directive-kept]
  [fixture: accessibility-lines/quoted-yaml-below-title-kept]
  [fixture: accessibility-lines/quoted-yaml-below-header-title-kept]
  [fixture: accessibility-lines/quoted-yaml-below-split-title-marker-kept]
  [fixture: accessibility-lines/quoted-yaml-after-hidden-block-kept]
  [fixture: accessibility-lines/quoted-yaml-on-the-acc-line-kept]
  [fixture: accessibility-lines/quoted-yaml-on-the-acc-descr-line-kept]
  [fixture: accessibility-lines/quoted-yaml-on-a-directive-line-kept]
  [fixture: accessibility-lines/quoted-yaml-comment-quote-line-open-kept]
  [fixture: accessibility-lines/quoted-yaml-after-quoted-value-kept]
  [fixture: accessibility-lines/quoted-yaml-after-quoted-next-line-value-kept]
  [fixture: accessibility-lines/quoted-yaml-after-quoted-description-block-kept]
  [fixture: accessibility-lines/quoted-yaml-after-quoted-title-kept]
  [fixture: accessibility-lines/quoted-yaml-below-commented-title-kept]
  [fixture: accessibility-lines/quoted-yaml-below-commented-marker-kept]

  ブロックは、最初に本文として読むものから一続きに読みます。
  後のブロックの先頭から読み直しません。
  文字列や区間が開いたままのブロックから比べます。
  最初の文の前では、何も開いていないブロックからも比べます。
  次の比較で違いがないときだけ、通常の配置を印字します。
  同じでなければ、そのブロックから末尾まで書かれたまま残します。
  その範囲の説明ブロックは、`accDescr:` に書き換えません。

  [fixture: accessibility-lines/hidden-yaml-before-value-comment]
  [fixture: accessibility-lines/hidden-yaml-before-spaced-title]

  - pie で描く題は、最後の `title` 行です。
    表記を書き換える前の、書かれたテキストを比べます。
    両端の空白を除き、空白の連続を空白 1 つにします。

    [fixture: accessibility-lines/open-yaml-drawn-title-number-kept]
    [fixture: accessibility-lines/open-yaml-drawn-title-whitespace-formatted]

  - アクセシビリティの題と説明。
    題は最後の `accTitle`、説明はテキストのある最後の `accDescr` で、
    図に出るのはこの 2 つです。
    両端の空白を除き、空白の連続を空白 1 つにして比べます。

    [fixture: accessibility-lines/open-yaml-description-later-value-in-comment-kept]
    [fixture: accessibility-lines/open-yaml-description-later-multiline-block-spaced]
    [fixture: accessibility-lines/open-yaml-description-end-space-only-spaced]
    [fixture: accessibility-lines/open-yaml-description-before-later-description-spaced]
    [fixture: accessibility-lines/open-yaml-description-before-later-description-block-spaced]
    [fixture: accessibility-lines/open-yaml-description-before-later-empty-block-kept]

  - 開いたままの区間ごとの、区間の終わりより後の部分。
    最初の文の前のブロックでは、そのブロックからの本文すべてを比べます。
    整形の表記の書き換えを先に適用します。
    `options` は gitGraph の節を指します。
    その外のアクセシビリティ文とコメントを除きます。
    pie の題の前後の空白を除き、残りの連続空白は 1 個にします。
    それ以外の文字列外の空白と、`options` 内の空白すべてを除きます。

    [fixture: accessibility-lines/open-yaml-description-later-block-kept]
    [fixture: accessibility-lines/open-yaml-description-later-directed-block-kept]
    [fixture: accessibility-lines/open-yaml-description-closed-before-later-block-spaced]
    [fixture: accessibility-lines/quoted-yaml-after-open-description-block-spaced]
    [fixture: accessibility-lines/quoted-yaml-after-open-description-block-later-block-kept]
    [fixture: accessibility-lines/open-yaml-description-number-respelled]

  - ブロックの中で開き、その中で閉じない文字列。

    [fixture: accessibility-lines/quoted-yaml-kept]

  - そのブロック以降で読む文字列の中身。
    後で開く文字列も含みます。
    表記を書き換えた後の中身が、元の文字列の中に同じ順で現れるかを比べます。
    現れないものがあれば、違いに数えます。
    表記を書き換えた後の、描かれる文字列の一覧全体も印字後のものと比べます。
    空白のない所に配置が足す空白は、違いに数えます。
    空白の並びの長さだけの違いは、空白 1 つとして描かれるので、数えません。
    書かれた文で前の値と同じ項目名は描かれないので、比べません。
    表記の書き換えで前の項目名と同じになる場合は、違いに数えます。

    [fixture: accessibility-lines/open-yaml-later-string-number-kept]
    [fixture: accessibility-lines/open-yaml-string-becomes-another-kept]
    [fixture: accessibility-lines/open-yaml-repeated-label-respelled]
    [fixture: accessibility-lines/open-yaml-later-string-layout-kept]
    [fixture: accessibility-lines/open-yaml-later-string-indentation-changed]
    [fixture: accessibility-lines/open-yaml-label-made-equal-kept]

  この規則は、比較した値が同じなら何も残しません。
  比較を始めるブロックがない場合も同じです。

  [fixture: accessibility-lines/quoted-yaml-without-accessibility-line-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-title-with-text-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-title-line-alone-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-acc-line-with-value-spaced]
  [fixture: accessibility-lines/quoted-yaml-past-the-value-line-spaced]
  [fixture: accessibility-lines/quoted-yaml-below-commented-title-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-comment-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-value-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-description-block-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-title-spaced]
  [fixture: accessibility-lines/quoted-yaml-quote-in-a-taken-value-spaced]
  [fixture: accessibility-lines/quoted-yaml-closed-string-spaced]

- 空の `accTitle:` か `accDescr:` の行が、改行を含むラベルや文字列など、
  ディレクティブを取り除いた後も複数行にわたる文の、1 行目を値に取る場合。
  その行の後から残します。
  10.9.8 はその後を別の区切りで読むので、閉じの引用符が文字列を開いたり、
  行の途中で `accTitle:` が始まったりします。

  [fixture: accessibility-lines/label-acc-title-continuation-kept]
  [fixture: accessibility-lines/label-acc-descr-continuation-kept]
  [fixture: accessibility-lines/label-ordinary-continuation-kept]
  [fixture: accessibility-lines/label-acc-title-continuation-indented-kept]
  [fixture: accessibility-lines/label-acc-title-continuation-spaced-colon-kept]
  [fixture: accessibility-lines/label-acc-title-continuation-lowercase-kept]
  [fixture: accessibility-lines/label-title-continuation-kept]
  [fixture: accessibility-lines/label-acc-title-continuation-directive-kept]
  [fixture: accessibility-lines/label-acc-title-continuation-colon-on-next-line-kept]
  [fixture: accessibility-lines/label-acc-descr-continuation-colon-on-next-line-kept]
  [fixture: accessibility-lines/label-acc-descr-block-continuation-kept]
  [fixture: accessibility-lines/label-title-colon-continuation-kept]
  [fixture: accessibility-lines/label-title-quote-continuation-kept]
  [fixture: accessibility-lines/label-closing-quote-opens-a-string-kept]
  [fixture: accessibility-lines/block-read-as-value-kept]

どれもない場合は、通常の整形と値の行の規則を適用します。
詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
を参照してください。

[test: pie/accessibility-lines/unparsed-removal-nonempty-spaced]
[fixture: accessibility-lines/parsed-removal-row-kept]

`accTitle:` と `accDescr:` の行も同じです。
U+2028 か U+2029 で値が終わり、コメントの領域が続き、
その後に `%%` だけの行がある行は、その `%%` まで書かれたまま印字します。
数える版のうち最も古い版が、`%%` の行を、描画に出る値に取り込むためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
領域の後に空行かディレクティブの行が続くとき、またはテキストが終わるときは、
これまでどおり、その行と領域を独立した行に移します。

[test: pie/accessibility-lines/accdescr-ps-directive-comment-at-end-moved]
[test: pie/accessibility-lines/acctitle-ls-comment-then-percent-line-kept]
[test: pie/accessibility-lines/acctitle-ps-comment-then-percent-line-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-percent-line-at-end-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-two-percent-lines-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-percent-line-crlf-kept]
[test: pie/accessibility-lines/acctitle-ls-comment-then-blank-line-moved]
[test: pie/accessibility-lines/acctitle-ls-comment-then-unclosed-directive-line-moved]
[test: pie/accessibility-lines/accdescr-ls-comment-then-percent-line-kept]
[test: pie/accessibility-lines/accdescr-ps-comment-then-percent-line-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-percent-line-at-end-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-comment-lines-then-percent-line-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-two-percent-lines-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-percent-line-crlf-kept]
[test: pie/accessibility-lines/accdescr-ls-comment-then-blank-line-moved]
[test: pie/accessibility-lines/accdescr-ls-comment-then-unclosed-directive-line-moved]

入力（エスケープ表記）:
`"pie\naccTitle \t:   Title  words \t\naccDescr\t:  Description  text  \n\"Line\":1"`

出力
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/pie/accessibility-lines/a11y-lines-output.mmd)):

```mmd
pie
  accTitle: Title  words
  accDescr: Description text
  "Line": 1
```

### Escaped quotes

10.9.8 は文字列の中の逃がしを読みません。
10.9.8 は、逃がした `"` も含めて最初の `"` で文字列を閉じます。
後ろは別の区切りで読みます。
そこで空白を変えると、描くものが変わることがあります。
10.9.8 が開き、逃がした引用符で閉じる最初の文字列を探します。
値が続けば、10.9.8 がその文字列を開く文から書かれたまま残します。
値は `:` と数で、数は数字の並びと、省ける小数部からなります。
引用符の直後には改行がなく、数の後の同じ行にはコメントしか続きません。
10.9.8 は、空白の後でも `%%` かその 1 文字前からコメントにします。
空の `accTitle:` か `accDescr:` の値として読む行の文字列は数えません。
10.9.8 はそこで文字列を読まないためです。

[fixture: pie/escaped-quotes/value-after-kept]
[fixture: pie/escaped-quotes/value-after-directive-kept]
[fixture: pie/escaped-quotes/value-with-fraction-kept]
[fixture: pie/escaped-quotes/value-then-comment-kept]
[fixture: pie/escaped-quotes/value-then-comment-after-a-character-kept]
[fixture: pie/escaped-quotes/value-then-comment-past-space-kept]
[fixture: pie/escaped-quotes/quote-in-a-value-line-kept]

引用符は、隠れた YAML とディレクティブとコメント行を除いた本文で探します。
コメントと、題やアクセシビリティの値の中の `"` は、文字列を開きません。
ディレクティブの中の引用符は数えません。
除くことでバックスラッシュと引用符が隣り合うこともあります。
木の文字列ノードを閉じる引用符で、10.9.8 が文字列を開くこともあります。

[fixture: pie/escaped-quotes/quote-after-a-removed-quote-kept]
[fixture: pie/escaped-quotes/quote-joined-by-a-removal-kept]
[fixture: pie/escaped-quotes/quote-only-in-a-directive-spaced]
[fixture: pie/escaped-quotes/quote-in-a-comment-line-spaced]
[fixture: pie/escaped-quotes/quote-after-a-comment-line-kept]
[fixture: pie/escaped-quotes/quote-opened-at-a-closing-quote-kept]

引用符の後が値だけで、木の文字列が後の行の逃がしのない 1 つの `"` で閉じ、
その行の終わりまでを 10.9.8 が title、アクセシビリティの文、
コメントだけとして読み、その行の `"` の前に `%%` がなく、
後が整形後の形の値（`: 2`）なら、この文字列は飛ばします。
後の行で 2 つの読みが一致するためです。

[fixture: pie/escaped-quotes/title-line-after-quote-spaced]
[fixture: pie/escaped-quotes/title-line-after-empty-line-spaced]
[fixture: pie/escaped-quotes/title-line-after-accessibility-line-spaced]
[fixture: pie/escaped-quotes/title-line-after-block-spaced]

値が `:2` や `: 2.00` のように整形後の形でなければ残します。
整形がその行を変えるためです。

[fixture: pie/escaped-quotes/title-line-value-unspaced-kept]
[fixture: pie/escaped-quotes/title-line-value-with-zeros-kept]
[fixture: pie/escaped-quotes/later-title-line-value-with-zeros-kept]

`"` の前に `%%` がある場合は、整形後も同じ図でも残します。

[fixture: pie/escaped-quotes/comment-after-value-kept]

10.9.8 がその先を拒否する場合は、必要より多く残します。

ほかのものが続けば、10.9.8 は整形の前も後も図を拒否します。
その場合、どの文字列も何も残しません。

[fixture: pie/escaped-quotes/word-after-spaced]
[fixture: pie/escaped-quotes/later-quote-spaced]
[fixture: pie/escaped-quotes/word-after-colon-spaced]
[fixture: pie/escaped-quotes/value-then-text-spaced]
[fixture: pie/escaped-quotes/number-of-another-form-spaced]
[fixture: pie/escaped-quotes/line-break-before-colon-spaced]

逃がしたバックスラッシュ `\\` の後の引用符は、どの版でも文字列を閉じます。

[fixture: pie/escaped-quotes/escaped-backslash-spaced]

入力（エスケープ表記）:
`"pie\n\"b\" :  9\n\"A\\\":1\n\":2\naccDescr: \" :3\n"`。

出力
([escaped-quotes/value-after-kept-output.mmd](../tests/fixtures/pie/escaped-quotes/value-after-kept-output.mmd)):

```mmd
pie
  "b": 9
"A\":1
":2
accDescr: " :3
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックでは、本文の行を`{` のある行より 1 段内側に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
通常の隙間では、接して書かれていても語と開き括弧の間に空白 1 つを置きます。
Prettier はブロックの開き括弧の前に、空白 1 つを置くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
語と `{` の間の空白とタブの形を決めます。
`accDescr` と `{` の間が空白だけなら、改行を含んでも同じ形にします。
1 行の中で `accDescr` と `{` の間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
そこのコメント行とセミコロンの配置では、隙間を保ちます。
開き括弧の前が空白だけなら改行や Unicode の境界も結合できます。
コメント・ディレクティブの改行は残します。
`accDescr`、`%% c`、`{D}` を別行に置く形を残すのは、
`accDescr %% c` と `{D}` を別行に置くと、
対象にするどの版も拒否するためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
空白だけの内部は囲む値がないため `{}` にします。
空白とタブだけの説明ブロックは、
Prettier が空の波括弧を内側の空白なしで印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が `{}` の形を与えます。
コメントだけなら1段内側に置きます。
`accDescr {%% c` の次行が `}` または `D}` のブロックで、
`{` の後の `%% c` を説明のテキストとしてその位置に残すのは、
`%% c` をブロックの 1 段内側の独立した行へ移し、
後者では `D` と `}` も別行に置くと、
対象にするどの版も `%% c` をコメントとして読み、
説明がそれぞれ空または `D` だけになるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
通常の後続本文と独立したコメント行は、`{` のある行より 1 段内側に揃えます。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの行の段を与えます。
mermaid.js は、これらの行を字下げなしで読むからです。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
空白だけの行は空行にします。
テキストの行の行末の空白、タブ、フォームフィードは落とします。
空白とタブを落とすのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の「行の終わり」の行が、
与える形です。
フォームフィードは、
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
同じ行ではほかのディレクティブかブロックの `}` しか続かないとき、その前の空白、
タブ、フォームフィードの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の何かの後ろのコメントの前に空白 1 つを置くのと同じです。
U+2028 と U+2029 はテキストの行を終わらせないので、本文の途中にあるものは、
同じ行でその前にある本文との間の空白とタブとともに、書かれたまま残ります。
U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、行末の空白、
タブ、フォームフィードを残します。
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
U+2028 や U+2029 を横の空白とともに落とし、行の規則が無視する `;` の前の空白は、
空白 1 つにします。
その `;` が `accDescr` と `{` のある行にあるときは、
同じ行でその後に U+2028 か U+2029 があるか、
空白とディレクティブだけを挟んで前にもう 1 つの `;` があれば、
ブロックを書かれたまま残します。
その `;` の行の `}` まで空白とディレクティブしか続かないところでは、
`;` の前の空白を印字しません。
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
整形器は、ブロックが波括弧を残し、`}` の前に空白以外のものが続くところでは、
テキストの行末の、空白、タブ、
フォームフィードでない空白文字（たとえば no-break space）を、
書かれたまま残します。
ほかのところでは、空白やタブがその位置にあるときと同じ形で印字します。
最後でない行の行末の no-break space を空白に替えると、
対象にする版の一部は図の説明を別のものにして描くので、
その文字を残します（詳しくは
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` の前に、
コメントかディレクティブが独立した行にあるときは、`{` が置かれた自分の行で、
そのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
注釈類のある内部は残します。
引用符・バックスラッシュ・隠れた形に見える文字列でも最初の `}` が閉じます。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[test: accessibility blocks: pie runs before an ignored semicolon that text follows]
[test: accessibility blocks: pie runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: pie runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: pie no-break space on the line of the brace before a directive line]
[test: accessibility blocks: pie no-break space before a comment line stays]
[test: accessibility blocks: pie no-break space before a directive line after text stays]
[test: accessibility blocks: pie no-break space in a block printed with the colon is left out]
[test: accessibility blocks: pie no-break space on the line of the brace before a comment line]
[fixture: pie/description-blocks/block-run-before-ignored-semicolon]
[fixture: pie/description-blocks/blank-lines-at-the-ends-dropped]
[fixture: pie/description-blocks/brace-on-a-later-line]
[fixture: pie/accessibility-lines/block-with-directive-before-the-text]
[test: accessibility blocks: pie U+2029-after-an-ignored-semicolon-before-the-brace-kept]
[test: accessibility blocks: pie spaces-after-a-U+2028-before-the-brace-kept]
[test: accessibility blocks: pie no-break-space-between-an-ignored-semicolon-and-a-directive-converted]
[test: accessibility blocks: pie line joined by a comment line keeps its spaces]
[test: accessibility blocks: pie line joined by a comment line before the brace]

[fixture: pie/description-blocks/block-runs]
[fixture: pie/description-blocks/blank-line-run-collapsed]
[fixture: pie/description-blocks/block-empty]
[fixture: pie/description-blocks/block-columns]
[fixture: pie/description-blocks/block-opener-newline]
[fixture: pie/description-blocks/block-comment-only]
[fixture: pie/description-blocks/block-directive-only]
[fixture: pie/description-blocks/block-inner-runs-collapsed]
[fixture: pie/description-blocks/block-opener-trivia]
[fixture: pie/description-blocks/block-asymmetric]
[fixture: pie/description-blocks/block-inline-leading-lines]
[fixture: pie/description-blocks/block-first-brace]
[fixture: pie/description-blocks/block-keyword-tab]
[fixture: pie/description-blocks/block-mixed-trivia]
[fixture: pie/description-blocks/block-trailing-comment]
[fixture: pie/description-blocks/block-opener-directive]
[fixture: pie/description-blocks/block-quotes-backslashes]
[fixture: pie/description-blocks/opener-comment-mark-only-kept]
[fixture: pie/description-blocks/opener-comment-mark-with-text-kept]
[fixture: pie/description-blocks/opener-comment-break-kept]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-whitespace-closer-on-the-text-line]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: pie no-break-space-at-line-ends]
[test: accessibility blocks: pie line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: pie line-separator-after-the-opening-brace]
[test: accessibility blocks: pie no-break-space-before-brace-one-space]
[test: accessibility blocks: pie whitespace-before-line-separators-kept]
[test: accessibility blocks: pie whitespace-at-the-end-of-the-text]

入力（エスケープ表記）:
`"pie\naccDescr {\n  first\n    second\n        }\n\"Data\":2"`

出力
([description-blocks/block-columns-output.mmd](../tests/fixtures/pie/description-blocks/block-columns-output.mmd)):

```mmd
pie
  accDescr {
    first
    second
  }
  "Data": 2
```

### Hidden yaml

YAML ブロックの `PieIgnoredText` は、
ヘッダー・本文・区分の隙間・`textAfter` の元の位置で、
注釈類を除いた値ではなく範囲全体を保ちます。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
隠れた形式を元の位置で保持する規則は、
仕様の字句規則にこれらの形式を持つ図種に共通です。
pie はこれを適用する最初の印字処理です。
pie の隠れた規則はノード外の直後の LF を消費し、
閉じ境界の空白が必要な EOL を残す場合があります。
閉じの空白は、
文に必要なときに保ちます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
範囲外の必須 LF と端の空行は [空行](#blank-lines) に従います。
不正・空・入れ子に見える内容、内部の注釈類、複数の形を保持します。
直前へ改行を加えません。
これらの編集は、いずれも Mermaid の受理を変えるためです。
形の前に改行を加える、または形を別の行へ移すと、
形が消費していた LF が文の途中の見える LF になります。
形を削ると、消費されていた LF が現れます。
形が行で文の後にあり、次の文が次の行に、またはコメント行だけを挟んであるときは、
閉じの空白を削ると、形が次の文に必要な LF を消費し、
そのような形を読む対象の版の mermaid.js はどれもその文を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
形が自分の行にあるとき、ヘッダーかその `showData` の後にあるとき、
空行かディレクティブの行の前にあるとき、テキストの終わりにあるときは、
閉じの空白を要る対象の版はなく、除きます。
隠れた YAML の閉じ囲み記号は先頭列に置きます。
先頭列にあるときだけ閉じとなり、字下げした閉じ囲み記号は拒否されます。
通常の開きの前の空白は縮められ、本文の開きには字下げできます。
内部と先頭列の閉じは元の列です。
すでに始まった文字列・title・ブロックを優先します。

[fixture: pie/hidden-yaml/yaml-after-space-comment-line]
[fixture: pie/hidden-yaml/yaml-after-space-empty-line]
[fixture: pie/hidden-yaml/yaml-after-space-directive-line]

本文の先頭・途中の単独の形、字下げされた形、ヘッダー・`showData` の後、
EOF の形でも、閉じの空白を除きます。
隠れた YAML と隠れたディレクティブに同じ境界の規則を適用します。
形の間や、形とその行に続く文かコメントとの間の、空白とタブの連なりは、
その行で形より前に行末の決まりが無視する `;` がないとき、空白 1 つにします。

[fixture: pie/hidden-yaml/yaml-section-gaps]
[fixture: pie/hidden-yaml/yaml-body]
[fixture: pie/hidden-yaml/yaml-move-gap-kept]
[fixture: pie/hidden-yaml/yaml-after-space-boundary]
[fixture: pie/hidden-yaml/yaml-extra-eol] [fixture: pie/hidden-yaml/yaml-eof]
[fixture: pie/hidden-yaml/yaml-two-in-gap]
[fixture: pie/hidden-yaml/yaml-closer-indent-kept]
[fixture: pie/hidden-yaml/yaml-in-line-value]
[fixture: pie/hidden-yaml/yaml-global-trivia]
[fixture: pie/hidden-yaml/yaml-empty-body]
[fixture: pie/hidden-yaml/yaml-padding]
[fixture: pie/hidden-yaml/yaml-qualifying-later-closer]
[fixture: pie/hidden-yaml/yaml-after-block]
[fixture: pie/hidden-yaml/yaml-selected-content]
[fixture: pie/hidden-yaml/yaml-followed-trivia]
[fixture: pie/hidden-yaml/body-closing-padding]
[fixture: pie/hidden-yaml/first-body-closing-padding]
[fixture: pie/hidden-yaml/indented-body-spare-lf]
[fixture: pie/hidden-yaml/header-closing-padding]
[fixture: pie/hidden-yaml/flag-closing-padding]
[fixture: pie/hidden-yaml/header-eof-closing-padding]
[fixture: pie/hidden-yaml/body-eof-closing-padding]
[fixture: pie/hidden-yaml/flag-eof-closing-padding]
[fixture: pie/hidden-yaml/inline-section-padding]
[fixture: pie/hidden-yaml/inline-two-forms-padding]
[fixture: pie/hidden-yaml/closing-line-comment-padding]

入力（エスケープ表記）:
`"pie\n\"Yaml\"---\nnot: [yaml\n---\n:---\nignored\n---\n7"`

出力
([hidden-yaml/yaml-section-gaps-output.mmd](../tests/fixtures/pie/hidden-yaml/yaml-section-gaps-output.mmd)):

```mmd
pie
  "Yaml"---
not: [yaml
---
    :---
ignored
---
    7
```

### Hidden directives

ディレクティブの `PieIgnoredText` にも [隠れた YAML](#hidden-yaml)と同じ、
共有する範囲・境界の理由を適用します。
`Root` のディレクティブとは別です。
空・句読点だけ・複数行の形、コロン・数値・指定前の隙間、内部の大域的な注釈類、
5種類の文の `textAfter` を保持します。
`title T%%{}%%` の空で閉じた後置部分も保ちます。
対象にする版の mermaid.js の 1 つはそれをタイトルの文字として読んで `T%%{}%%`
と描き、取り除くとタイトルが `T` になるからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

hidden form のどちらでも、その後で文が続く行は、文より 1 段深く字下げします。
Prettier が、行末のコメントの後で文が続く行を、
字下げするのと同じです（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
mermaid.js はこの字下げを読みません。
文の後ろに付いた hidden form は、そのような行ではありません。
ディレクティブやコメントで始まる行も、同じように字下げします。
改行を含むディレクティブやコメントの中の行は、書かれたまま残します。

[fixture: pie/hidden-directives/continuation-directive-indented]
[fixture: pie/hidden-directives/continuation-directive-at-first-column-indented]
[fixture: pie/hidden-directives/continuation-directive-over-lines-indented]
[fixture: pie/hidden-directives/continuation-comment-line-indented]
[fixture: pie/hidden-directives/continuation-indented]

`showData` より前の hidden form の後にある見出しの行も、そのような行です。

[fixture: pie/hidden-directives/header-continuation-indented]

[fixture: pie/hidden-directives/empty-title-suffix-kept]

数字に接する不適格な閉じは実際のコメントとなるか、
後の閉じまで続く場合があります。
境界を加えず、この分類を保持します。
そのような `}%%` の後に空白を加えると、
Mermaid が読むコメントが隠れたトークンに変わるためです。
文字列とブロックは先に適用します。
閉じの空白と余分な LF は、[隠れた YAML](#hidden-yaml)と同じ所で重要です。
次の行に、またはコメント行だけを挟んで次の文があるときです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
EOF の閉じた形には共有の最後の LF を加えられます。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。

[fixture: pie/hidden-directives/hidden-number-gap]
[fixture: pie/hidden-directives/hidden-before-colon]
[fixture: pie/hidden-directives/hidden-after-space]
[fixture: pie/hidden-directives/hidden-after-space-comment-line]
[fixture: pie/hidden-directives/hidden-after-space-empty-line]
[fixture: pie/hidden-directives/hidden-after-space-directive-line]
[fixture: pie/hidden-directives/hidden-after-extra-lf]
[fixture: pie/hidden-directives/hidden-after-title]
[fixture: pie/hidden-directives/hidden-after-block]
[fixture: pie/hidden-directives/hidden-eof]
[fixture: pie/hidden-directives/hidden-fallback]
[fixture: pie/hidden-directives/hidden-accdescr-line]
[fixture: pie/hidden-directives/hidden-acctitle-line]
[fixture: pie/hidden-directives/hidden-title-eof]
[fixture: pie/hidden-directives/hidden-description-eof]
[fixture: pie/hidden-directives/hidden-block-eof]
[fixture: pie/hidden-directives/hidden-multiline]
[fixture: pie/hidden-directives/hidden-global-trivia]
[fixture: pie/hidden-directives/hidden-body-standalone]
[fixture: pie/hidden-directives/hidden-later-closer]
[fixture: pie/hidden-directives/hidden-comment-cuts]
[fixture: pie/hidden-directives/hidden-split-opener]
[fixture: pie/hidden-directives/hidden-split-closer]
[fixture: pie/hidden-directives/hidden-boundary-comment]
[fixture: pie/hidden-directives/hidden-followed-trivia]
[fixture: pie/hidden-directives/body-closing-padding]
[fixture: pie/hidden-directives/first-body-closing-padding]
[fixture: pie/hidden-directives/indented-body-spare-lf]
[fixture: pie/hidden-directives/header-closing-padding]
[fixture: pie/hidden-directives/flag-closing-padding]
[fixture: pie/hidden-directives/header-eof-closing-padding]
[fixture: pie/hidden-directives/body-eof-closing-padding]
[fixture: pie/hidden-directives/flag-eof-closing-padding]
[fixture: pie/hidden-directives/inline-section-padding]
[fixture: pie/hidden-directives/inline-two-forms-padding]
[fixture: pie/hidden-directives/closing-line-comment-padding]

入力（エスケープ表記）: `"pie\n\"Hidden\":%%{}%%\n7"`

出力
([hidden-directives/hidden-number-gap-output.mmd](../tests/fixtures/pie/hidden-directives/hidden-number-gap-output.mmd)):

```mmd
pie
  "Hidden": %%{}%%
    7
```

### Comments

行内コメントは同じ行に残します。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
`title`、`accTitle:`、`accDescr:` の行のテキストに接する `%%` は、
接したまま残します。
10.9.8 が空白を置いた形を違って描くためです。
`title %%{x}%%%% c` のように行にテキストがない場合、
コメントが接するのはディレクティブでテキストではないので、
`title %%{x}%% %% c` と空白 1 つを置きます。

[fixture: pie/comments/title-without-text-directive-comment-spaced]
[fixture: pie/comments/acctitle-without-text-directive-comment-spaced]
[fixture: pie/comments/accdescr-without-text-directive-comment-spaced]

[fixture: pie/comments/touching-after-keyword-line-kept]

独立したコメントは本文の文に揃え、見出し前は先頭列に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したコメント行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
コメントの前の空白が例外になるのは、
`accTitle` の値の後ろの `%%` と `%%{}%%` です。
理由は[アクセシビリティの行](#accessibility-lines)にあります。
裸・3 つのパーセントの印は残しますが、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
pie 固有のコメントは LF で終わり、LS・PS は内部に残ります。
U+2028 か U+2029 で終えると行の残りが文として現れ、図が変わるためです。
文字列とブロック内のパーセントは内容で、共通の行形式の値はその直前で終わります。
共通の削除領域は飲み込んだ範囲と結合後の継続列を保ちます。
継続行を字下げし直すと、結合したラベルに空白が加わるためです。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。

[fixture: pie/comments/comment-text-as-written]
[fixture: pie/comments/comments-align] [fixture: pie/comments/comment-bare]
[fixture: pie/comments/inline-gap-run-before-comment]
[fixture: pie/comments/comment-value-text]
[test: pie/comments/comment-region-join]
[fixture: pie/comments/comment-section-move-attachment]
[fixture: pie/comments/comments-block-attachments]
[fixture: pie/comments/comments-final-triple]

入力（エスケープ表記）:
`"pie\n\"percent %% label\":3\naccDescr {a%% text}\naccTitle: a%% real comment"`

出力
([comments/comment-value-text-output.mmd](../tests/fixtures/pie/comments/comment-value-text-output.mmd)):

```mmd
pie
  "percent %% label": 3
  accDescr { a%% text }
  accTitle: a%% real comment
```

[fixture: pie/blank-lines/hidden-comment-whitespace]

### Directives and semicolons

[ディレクティブ](./flowchart.ja.md#ディレクティブ)を再利用します。
共通の削除は区切りを供給せず、セミコロンの選択は原文の区間を読むためです。
単位の間の位置、複数行の内部、EOF までの中身を保持します。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`pie showData %%{wrap}%% "A": 1` の `%%{wrap}%%` は、
`pie showData` と `"A": 1` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、`style` か `classDef` の後の `:` が、最初のものでも後のものでも、
空白を挟まずに `#` に届き、その後に `;` があるときに働きます。
詳しくは[セミコロン](./flowchart.ja.md#セミコロン)を参照してください。
そのため、どちらかの語の後の最初の `:` から、
区間の最後の保つ `;` の前の最後の `#` までを、1 つの範囲とします。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は通常の空白 1 つにします。
タブで隙間の幅がエディターのタブ設定に左右されるのを避けるためです。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
たとえば `accDescr {style:#x;y}` を `accDescr {style: #x;y}` にすると、
対象にするどの版も、描く説明のテキストが変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形します。

[fixture: directives-and-semicolons/stretch-kept-rest-formatted]
[fixture: directives-and-semicolons/no-stretch-formatted]
[fixture: pie/directives-and-semicolons/block-style-colon-gap-kept]
[fixture: directives-and-semicolons/protected-description-tab]

ヘッダーと最初の文の間で改行すると、行の規則が無視する `;` が変わる場合は、
2 つを 1 行に残します。
全セミコロン、style/classDef の両段階、
大小文字とコロン-ハッシュ記号の空白の区別、Unicode の区間境界、
ディレクティブが再結合する条件を満たす語、コメント内のセミコロンを残します。
語・数値の内部の切断は指定の解析失敗です。

[fixture: pie/directives-and-semicolons/native-label-value]

[fixture: pie/directives-and-semicolons/global-header-first-statement]

[fixture: pie/directives-and-semicolons/global-align]
[fixture: pie/directives-and-semicolons/global-touch]
[fixture: pie/directives-and-semicolons/global-value]
[fixture: pie/directives-and-semicolons/global-colon-brace]
[fixture: pie/directives-and-semicolons/global-multiline]
[fixture: pie/directives-and-semicolons/selected-labels]
[fixture: pie/directives-and-semicolons/selected-delete-kept]
[fixture: pie/directives-and-semicolons/selected-common]
[fixture: pie/directives-and-semicolons/selected-two-passes]
[fixture: pie/directives-and-semicolons/selected-nontriggers]
[fixture: pie/directives-and-semicolons/selected-header-statement-moved]
[fixture: pie/directives-and-semicolons/selected-comment-tail]
[test: pie/directives-and-semicolons/selected-ls-segments]
[fixture: pie/directives-and-semicolons/global-joined-trigger]
[fixture: pie/directives-and-semicolons/global-header-first-statement]
[fixture: pie/directives-and-semicolons/global-gap-sides]
[fixture: pie/directives-and-semicolons/global-value-boundaries]
[fixture: pie/directives-and-semicolons/selected-one-three-padding]
[fixture: pie/directives-and-semicolons/selected-comment-semicolon]
[fixture: pie/directives-and-semicolons/semicolon-header-gap]

入力（エスケープ表記）: `"pie title style:#a;b"`

出力
([directives-and-semicolons/selected-header-statement-moved-output.mmd](../tests/fixtures/pie/directives-and-semicolons/selected-header-statement-moved-output.mmd)):

```mmd
pie
  title style:#a;b
```

### Blank lines

共有の[空行](./flowchart.ja.md#空行)を再利用します。
通常の ASCII の空行の連続は1行にし、文書・本文の端の通常の空行は除きます。
通常の空行は、Prettier が文の間の空行を最大 1 行にし、
文書・本文の端には置かないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
値・ディレクティブ・無視された部分の内部、共通領域の結合は元の空行を保ちます。
保持する YAML の前の先頭空行を除くと、対象にするどの版でも図が変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
隠れた形が LF を消費した後は、次の文に必要なときだけ予備の LF 1 つを保ちます。
対象にする版の一部は、次の文の前のその LF を除いた形を拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
文書の終わりは設定の終端改行1つにし、見出しの直後の空行は削除します。
見出しと最初の文の間に EOL は必要ありません。
Prettier は YAML の `a:\n\n\n b: 1\n\n\n` を `a:\n  b: 1\n` と印字し、
開きのキーの後の空行を除いて終端の改行を 1 つにするので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこれらの隙間を与えます。
それ以外は予備の LF の後に通常の空行の規則を適用し、連続空行を1行、
空白だけの行を空行にします。
予備の LF は文法の要件です。
必要な予備の LF の後でも、Prettier は空白とタブだけの行を空行とみなすので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空行の形を与えます。
行の空白とタブを除き、通常の空行を最大 1 行にします。
Unicode だけの不正な本文行はコーパスの解析失敗です。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

隠れた形の境界やセミコロンの保護で文が見出しの行に残っても、
その文の後置隠れた形の後は文と文の間として扱います。
隠れた形に、行の規則が無視する `;` が続くときも同じです。
`pie accTitle: %%{! style:#x}%%;` では、隠れた形が最初の改行を取り込むため、
`"a":1` の前の空行を残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。

[fixture: blank-lines/header-statement-hidden-then-semicolon]
[fixture: blank-lines/header-row-hidden-then-two-semicolons]
[fixture: blank-lines/header-hidden-then-semicolon-and-directive]
[fixture: blank-lines/header-hidden-then-semicolon-and-space]

[fixture: pie/blank-lines/hidden-following-blanks]

[fixture: pie/blank-lines/header-statement-hidden]

[fixture: pie/blank-lines/header-statement-semicolon]

[fixture: pie/blank-lines/hidden-document-end]

[fixture: pie/blank-lines/hidden-eof-whitespace-line]

[fixture: pie/blank-lines/hidden-body-end]

[fixture: pie/blank-lines/hidden-header-blanks]

[fixture: pie/blank-lines/hidden-comment-whitespace]

[fixture: pie/blank-lines/blank-runs] [fixture: pie/blank-lines/blank-trivia]
[fixture: pie/blank-lines/blank-literal]
[fixture: pie/blank-lines/blank-hidden-body]
[fixture: pie/blank-lines/blank-directive-content]

入力（エスケープ表記）: `"\npie\n\n\n\"First\":2\n \t\n\n\"Second\":3\n\n"`

出力
([blank-lines/blank-runs-output.mmd](../tests/fixtures/pie/blank-lines/blank-runs-output.mmd)):

```mmd
pie
  "First": 2

  "Second": 3
```

### Trailing whitespace

C4 の[末尾空白](./c4.ja.md#末尾空白)を再利用し、
見出し・数値・完了したブロック後の無害な ASCII 空白を除きます。
見出し・数値・完了したブロックの後の行末は、
Prettier が通常の行末の空白とタブを除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
共通の行形式の両端はタイトルとアクセシビリティの行に従います。
ラベル行・ディレクティブと、
無視された部分の内部・共通領域の継続・セミコロンの保護範囲は残し、
コメントは [Comments](#comments) に従います。
隠れた形の後の空白とタブは、
文に必要なときだけ残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
複数行のラベルは、Prettier が文字列の内容を書かれたまま印字するので、
行を保ちます。

[fixture: pie/trailing-whitespace/trailing-exterior]
[fixture: pie/trailing-whitespace/trailing-values]
[fixture: pie/trailing-whitespace/trailing-label-trim-kept]
[fixture: pie/trailing-whitespace/trailing-hidden-eof]
[fixture: pie/trailing-whitespace/trailing-protected-prefix]

セミコロンがあるだけでは行の値の末尾空白を保護しません。
共有のセミコロン前置部分の規則が、保持する原文を決めます。

[fixture: pie/trailing-whitespace/line-semicolons]
[fixture: pie/trailing-whitespace/line-selected-semicolons]
[fixture: pie/trailing-whitespace/line-without-semicolons]
[fixture: pie/trailing-whitespace/header-line-semicolon]

入力（エスケープ表記）: `"pie showData \t\n\"Data\" : 2 \t\naccDescr {a} \t"`

出力
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/pie/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
pie showData
  "Data": 2
  accDescr: a
```

### Multiline values and order

共有の [折り返し](./flowchart.ja.md#折り返し) を再利用します。
行は flowchart と同じく折り返しません。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
円グラフにもこの形を与えるのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)です。
ラベルの物理行、継続列、内部の空行を保持します。
引用符で囲まれたラベルの改行は、mermaid.js がラベルの内容として読みます。
説明本文は [説明ブロック](#description-blocks) に従います。
`printWidth` で長い文を折り返さず、区分の部品も別行にしません。
区分の引用符で囲まれたラベルとコロンの間に、見える改行を入れると、
mermaid.js が拒否します。
コロンと数値の間に見える改行を入れた形は拒否されるため、
`printWidth` を超えてもこれらを別行にしません。
挿入順、変換後に重なるラベル、プロトタイプ・数値に見えるキー、
共通文の重複・空代入、ゼロや小さい扇形を残します。
解決した `Map` から組み直すと最初の値が変わることがあるためです。
mermaid.js では、プロトタイプに見えるラベルも実際の区分で、
数値に見えるラベルも `Map` の挿入順を保ちます。
挿入順は、並べ替えると図が変わるため、保ちます。
変換後に重なるラベルは、書かれたまま残します。
プロトタイプに見えるキーは、除くと図が変わるため、残します。
数値に見えるキーの順序は、並べ替えると図が変わるため、保ちます。
共通文の重複代入のうち最後の代入は、除くと、アクセシブルなテキストが変わるため、
残します。
同じキーワードの値の後にある共通文の空代入は、除くと、
アクセシブルなテキストが変わるため、残します。
ゼロと小さい扇形は、除くと図が変わるため、残します。
2 つの `title` 行を入れ替えると、図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシブルなテキストが変わります。

[corpus fixture: pie/db-prototype-labels]
[corpus fixture: pie/db-numeric-label-order]

[corpus fixture: pie/gram-newline-before-colon]
[corpus fixture: pie/gram-newline-before-number]

[corpus fixture: pie/label-multiline]

[fixture: pie/multiline-values-and-order/multiline-label]
[fixture: pie/multiline-values-and-order/no-wrap]
[fixture: pie/multiline-values-and-order/order-duplicates]
[fixture: pie/multiline-values-and-order/order-sort-kept]
[fixture: pie/multiline-values-and-order/order-converted-prototype]
[fixture: pie/multiline-values-and-order/order-common-resets]

入力（エスケープ表記）:
`"pie\n\"10\":3\n\"2\":4\n\"__proto__\":5\n\"constructor\":6\n'10':8\n\"a\\n\":1\n\"a\n\":7"`

出力
([multiline-values-and-order/order-converted-prototype-output.mmd](../tests/fixtures/pie/multiline-values-and-order/order-converted-prototype-output.mmd)):

```mmd
pie
  "10": 3
  "2": 4
  "__proto__": 5
  "constructor": 6
  "10": 8
  "a\n": 1
  "a
": 7
```

### Line terminators and unicode

共有の[行末](./compatibility.ja.md#行末)と
[バイト順マーク](./compatibility.ja.md#バイト順マーク)を再利用します。
Prettier は印字前に CR・CRLF を正規化し、後から `endOfLine` を適用します。
ラベル・ブロック・隠れた形の消費する LF も Mermaid の読みを保ちます。
LS・PS・NBSP・BOM は、値・コメント・無視された部分のモードに従って残します。
LS と PS は、文字列の内部では内容として残します。
共通値をそこで分割するとmermaid.js は拒否し、
固有のコメントをそこで終えると図が変わるので、そこでも残します。
無視された部分の内部では内容として残し、構造上の位置では不正です。
保護範囲外の共通値は、
両端の [仕様で定義する共通の空白](../../spec/docs/common.ja.md#表記)
を除きます。
コメントの中の空白の連なりにある NBSP と BOM を保つ形は、「コメントの本文は、
印の後から、先頭の空白と中の空白の連なりも含めて、
書かれたまま印字する」と述べる
[規則 1](./printed-form.ja.md#1-記号の横の空白)によります。
pie 図の引用符で囲んだラベルの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: pie: comment-interior-nbsp-bom]
[test: pie: a U+2028 inside a quoted label]

[corpus fixture: pie/review-common-all-whitespace-trim]

空白だけのブロックの開きの隙間は結合します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックを開く `{` の前の空白とタブに空白 1 つを与えます。
Prettier が `class A{}` を `class A {}` と印字するためです。
通常のコロンの隙間は ASCII です。
図固有のコロンの隙間は ASCII の空白だけで、そこの NBSP は拒否されます。
不正な構造上の Unicode は拒否のままです。
先頭の BOM は Prettier が処理するため、バイトの同一性は約束しません。

[test: pie/line-terminators-and-unicode/eol-cr]
[test: pie/line-terminators-and-unicode/eol-crlf-hidden]
[test: pie/line-terminators-and-unicode/eol-output-cr]
[test: pie/line-terminators-and-unicode/eol-output-crlf]
[test: pie/line-terminators-and-unicode/unicode-values]
[test: pie/line-terminators-and-unicode/unicode-comments]
[test: pie/line-terminators-and-unicode/unicode-comment-split-kept]
[test: pie/line-terminators-and-unicode/unicode-opener]
[test: pie/line-terminators-and-unicode/unicode-block-empty]
[test: pie/line-terminators-and-unicode/unicode-line-trim]
[test: pie/line-terminators-and-unicode/bom-header]
[test: pie/line-terminators-and-unicode/unicode-label-boundaries]
[test: pie/line-terminators-and-unicode/unicode-ignored-bodies]
[test: pie/line-terminators-and-unicode/unicode-block-value-edges]
[test: pie/line-terminators-and-unicode/unicode-line-edges-and-internal]
[test: pie/line-terminators-and-unicode/eol-yaml-cr]
[test: pie/line-terminators-and-unicode/eol-block-crlf]
[test: pie/line-terminators-and-unicode/unicode-preheader-comment]
[test: pie/line-terminators-and-unicode/unicode-comment-region-common]
[test: pie/line-terminators-and-unicode/div-unicode-preheader-nbsp-hidden]
[test: pie/line-terminators-and-unicode/title-leading-ls]
[test: pie/line-terminators-and-unicode/title-leading-ps]
[test: pie/line-terminators-and-unicode/acctitle-leading-ls]
[test: pie/line-terminators-and-unicode/acctitle-leading-ps]
[test: pie/line-terminators-and-unicode/accdescr-leading-ls]
[test: pie/line-terminators-and-unicode/accdescr-leading-ps]
[test: pie/line-terminators-and-unicode/line-values-only-unicode]

入力（エスケープ表記）:
`"pie\n\"x\u2028y\u2029z\":2\ntitle x\u2028y\naccTitle: x\u2029y\naccDescr {x\u2028y}"`

出力（エスケープ表記）:
`"pie\n  \"x\u2028y\u2029z\": 2\n  title x\u2028y\n  accTitle: x\u2029y\n  accDescr {x\u2028y}\n"`

### Frontmatter yaml

フロントマターを保護します。
実際の先頭の YAML だけが title/configuration を与えるためです。
安全な YAML は、ほかの場所の YAML と同じく、Prettier の YAML 整形で整えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正・HTML の危険・区切りを生成する内部は原文を保ちます。
YAML の字下げは幅0でも最低1文字です。
隠れた形式を含む前置きを保持する規則は、
仕様の字句規則がヘッダーより前にこれらの形式を保持する図種に共通です。
pie はこれを適用する最初の印字処理です。
`---` の行の前の先頭 LF、2回目の走査の形、裸の行の注釈類、囲み記号の順序も含め、
前置きを保持します。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
削除・移動すると無効だった YAML が実際のフロントマターになるためです。
`PieIgnoredText` を YAML 整形処理へ渡しません。
原文と埋め込まれた効果を別々に確認します。

[fixture: pie/frontmatter-yaml/frontmatter-safe]
[fixture: pie/frontmatter-yaml/frontmatter-invalid]
[fixture: pie/frontmatter-yaml/frontmatter-zero]
[fixture: pie/frontmatter-yaml/frontmatter-indent]
[fixture: pie/frontmatter-yaml/frontmatter-html-guard]
[fixture: pie/frontmatter-yaml/preheader-retained]
[fixture: pie/frontmatter-yaml/preheader-leading-lf]
[fixture: pie/frontmatter-yaml/preheader-second-scan]
[fixture: pie/frontmatter-yaml/frontmatter-delimiter-guard]
[fixture: pie/frontmatter-yaml/frontmatter-closing-padding]
[fixture: pie/frontmatter-yaml/frontmatter-less-than-safe]
[fixture: pie/frontmatter-yaml/preheader-malformed-yaml]
[fixture: pie/frontmatter-yaml/preheader-directive-before-yaml]
[fixture: pie/frontmatter-yaml/preheader-real-and-hidden]
[fixture: pie/frontmatter-yaml/preheader-leading-comments]

入力（エスケープ表記）: `"\n---\ntitle: Hidden\n---\npie\n\"Leading\":2"`

出力
([frontmatter-yaml/preheader-leading-lf-output.mmd](../tests/fixtures/pie/frontmatter-yaml/preheader-leading-lf-output.mmd)):

```mmd

---
title: Hidden
---
pie
  "Leading": 2
```

### Specified readings

共有の
[mermaid.js と違って読む入力](./compatibility.ja.md#mermaidjs-と違って読む入力)
を再利用します。
受理した木は仕様の読みで整形し、解析失敗は単独ファイルで構文エラー、
Markdown では埋め込みを辞退します。
既知の差異の印があるコーパス入力には、仕様が定める受理と Db の読みを使います。
素の mermaid.js の拒否には素の mermaid.js の Db がありません。
不正な不透明 YAML は受理した効果を捏造せず、原文と木を確認します。
隠れた形・空ラベル・空ブロックに別の差異を加えません。
正常な前置部分後の失敗もコーパスで扱います。

[corpus fixture: pie/div-directive-number]
[corpus fixture: pie/div-atomic-semicolon-number]
[corpus fixture: pie/div-review-frontmatter-html-cross-label]
[corpus fixture: pie/div-review-yaml-leading-invalid]
[corpus fixture: pie/div-detect-c4-label]
[corpus fixture: pie/div-preheader-retained-yaml-bare-ls]
[corpus fixture: pie/recover-lexer-after-parser]

例えば、
入力 `"pie\n\"Atom\":1%%{init: {}}%%2"` は単独ファイルでは構文エラーです。
出力を修復せず、Markdown では埋め込み先に委ねます。

### Final newline

終端を揃えるため、共有の[末尾の改行](./c4.ja.md#末尾の改行)を再利用します。
通常の受理したファイルは指定の改行1つで終えます。
見出しだけ、区分、閉じたブロック、空の共通値、裸・3つのパーセントコメント、
閉じた隠れた形も同じ経路です。
閉じていないディレクティブの後にも、最後の改行を足します。
閉じた隠れたトークンが追加の LF を消費しても EOF で EOL を満たせます。
通常の末尾空行は除き、保護した隠れた形・前置きの境界は残します。
最後の LF が素の mermaid.js の C4 判定を変えても、
指定の pie の読みは変わりません。

[fixture: pie/final-newline/final-newline]
[fixture: pie/final-newline/final-bare]
[fixture: pie/final-newline/final-global-open]
[fixture: pie/final-newline/final-hidden-space]
[fixture: pie/final-newline/markdown-top-payload]
[fixture: pie/final-newline/markdown-nested-payload]
[fixture: pie/final-newline/markdown-final-hidden-limit]
[fixture: pie/final-newline/final-section-without-lf]
[fixture: pie/final-newline/final-block]
[fixture: pie/final-newline/final-common-empty]
[corpus fixture: pie/header-only] [corpus fixture: pie/acctitle-eof]

入力（エスケープ表記）: `"pie\n\"End\":2\n\n\n"`

出力
([final-newline/final-newline-output.mmd](../tests/fixtures/pie/final-newline/final-newline-output.mmd)):

```mmd
pie
  "End": 2
```

### Markdown fences

共有の
[Markdown のコードブロック](./compatibility.ja.md#markdown-のコードブロック)
を再利用します。
埋め込み先の字下げを除いた図の本文に pie の規則を適用し、
リスト・引用・囲み記号の字下げは Markdown が与えます。
固定した先頭・リスト・引用の埋め込み先で、複数行の値、幅0・タブ、
隠れた形の隙間と境界、保持する前置き、実際の YAML、
セミコロンとディレクティブのまとまりを確認します。
埋め込み先は辞退した図の本文も最後のコードブロック行の空白を削り、
改行を制御します。
後続の文に EOL が不要なら最後の隠れた形の境界の空白が消える場合があります。
内部の隠れた形の境界を削る許可にはなりません。
埋め込み先の出力と冪等性を、図の本文の Db・木・原文とは別に確認します。

[test: pie Markdown: top-level] [test: pie Markdown: list]
[test: pie Markdown: quote] [test: pie Markdown: zero]
[test: pie Markdown: tabs] [test: pie Markdown: hidden-gap]
[test: pie Markdown: hidden-boundary] [test: pie Markdown: preheader]
[test: pie Markdown: frontmatter] [test: pie Markdown: global-and-semicolons]
[test: pie Markdown: final-comment] [test: pie Markdown: final-hidden-padding]
[test: pie Markdown: rejected]

入力（エスケープ表記）: `"```mermaid\npie showData \"Fence\":2\n```\n"`

出力（エスケープ表記）: `"```mermaid\npie showData\n  \"Fence\": 2\n```\n"`
