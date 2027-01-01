# Packet formatting rules

英語版: [packet.md](./packet.md)

決定済みの26項目を、共有処理と原綴の AST で実装します。
実行時に Mermaid を呼ばず、出力を再解析しません。
不可視文字と物理 CR はエスケープした固定テストです。

## Rules

### Header

書かれたキーワード `packet` または `packet-beta` を第1列に置きます。
第1列の見出しは、字下げした見出しより見つけやすくなります。
通常の最初の文は次行へ移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、見出しの行に書かれた文をそれぞれの行に印字します。
`packet` だけは直後の境界が必要で、接着した綴りを作りません。
その境界を除いた形は拒否されます。
ヘッダーと文の間の隠れた形は、
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所) のとおりに置き、
[`;` を含む行](./compatibility.ja.md#-を含む行)が残す行を優先します。
同義の名前は、書かれたまま保ちます。
対象にする版に `packet-beta` だけを読むものがあるためです。
詳しくは [ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)
を参照してください。
残す版は
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

[fixture: packet/header/header-packet]

[fixture: packet/header/header-beta]

[fixture: packet/header/header-global-boundary]

入力（エスケープ表記）: `" \tpacket \t\n0:\"Head\"\n"`

出力
([header/header-packet-output.mmd](../tests/fixtures/packet/header/header-packet-output.mmd)):

```mmd
packet
  0: "Head"
```

### Indentation

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
通常の文と独立したコメント・大域的なディレクティブは、
見出しから1段字下げします。
Prettier がブロックの中の行をそう印字するためです。
本文は平坦で、公開される行は構文の入れ子を増やしません。
packet の列には文法上の意味がないため、`tabWidth: 0` は空白0個、
`useTabs` は幅0でもタブ1個です。
説明本文以外の値の継続列と、隠れた形の閉じは原形を保ちます。
YAML は共有の正の最小幅を使います。

[fixture: packet/indentation/indent-default]

[fixture: packet/indentation/indent-four]

[fixture: packet/indentation/indent-zero]

[fixture: packet/indentation/indent-tabs]

[fixture: packet/indentation/indent-zero-tabs]

入力（エスケープ表記）: `"packet\n0:\"Indent\"\n       1:\"Next\"\n"`

出力
([indentation/indent-default-output.mmd](../tests/fixtures/packet/indentation/indent-default-output.mmd)):

```mmd
packet
  0: "Indent"
  1: "Next"
```

### Statements one per line

通常の文は、1行ずつ印字します。
[flowchart](./flowchart.ja.md#1-行に-1-文) も、各文をそれぞれの行に印字します。
これは[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形で、
ここでは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
共通の行値を後続キーワードの前で分割すると、
アクセシビリティのテキストが変わるため、その文字列は分割しません。
セミコロンは packet の区切りではありません。
隣接する不正な文は修復せず、共有の失敗経路で扱います。

ヘッダーの行に `;` があることだけでは、文はその行に残りません。
文字列の中の `;` も同じです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: packet/statements-one-per-line/inline-title]

[fixture: packet/statements-one-per-line/beta-title]

[fixture: packet/statements-one-per-line/line-owns-keyword]

[corpus fixture: packet/gram-same-line-blocks]

[corpus fixture: packet/end-block-semicolon]

[corpus fixture: packet/common-block-needs-eol]

[corpus fixture: packet/gram-visible-newline-in-block]

[corpus fixture: packet/comment-inside-range]

[corpus fixture: packet/gram-empty-description-in-block]

入力（エスケープ表記）: `"packet title Inline topic"`

出力
([statements-one-per-line/inline-title-output.mmd](../tests/fixtures/packet/statements-one-per-line/inline-title-output.mmd)):

```mmd
packet
  title Inline topic
```

### Block forms and order

`start-end`、`start`、`+count` の3つの AST 形式を保ちますが、
両端が同じ綴りの範囲は、位置だけで印字します。
`3-3` は `3` になります。
mermaid.js は両方を同じに読み、文書の例は位置だけを 7 回使い、
両端が等しい範囲は使わないためです。
（[同じに描かれる綴り](./compatibility.ja.md#キーワードや記号の別の綴り)
を参照）。
両端の間に空白と `-` 以外がある範囲は、位置だけでは印字しません。
そこの隠れた YAML ブロックは書かれたまま残し、ディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
範囲の `-` の脇には空白を置かないので、
そこのディレクティブは両側の単位に接します（詳しくは
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
を参照）。

[fixture: packet/block-forms-and-order/equal-range-single]
[fixture: packet/block-forms-and-order/equal-range-yaml-between-ends-kept]
[fixture: packet/block-forms-and-order/equal-range-yaml-after-single]
[fixture: packet/range-dash/directive-beside-dash]
[fixture: packet/range-dash/dash-global-after]

同じラベルと空の共通代入を含め、全出現を順に残します。
文を再構成したり併合したりしません。
空の代入を削ると、図が変わるためです。
位置が異なる同じラベルは、出現を併合したり削ったりすると、
図が変わるので残します。

[corpus fixture: packet/db-same-label]

[fixture: packet/block-forms-and-order/block-three-forms]

[fixture: packet/block-forms-and-order/keep-interleaving]

[fixture: packet/block-forms-and-order/row-split-kept]

[fixture: packet/block-forms-and-order/cap-unpublished-kept]

入力（エスケープ表記）:
`"packet\n+2:\"relative\"\n2:\"single\"\n3-3:\"equal range\"\n"`

出力
([block-forms-and-order/block-three-forms-output.mmd](../tests/fixtures/packet/block-forms-and-order/block-three-forms-output.mmd)):

```mmd
packet
  +2: "relative"
  2: "single"
  3: "equal range"
```

### Range dash

数値の範囲を見た目の1単位にするため、通常は `0-15` と詰めます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
数の範囲の始まりと終わりをつなぐ `-` の両側に空白とタブを置きません。
`0 - 15` は引き算に読めるからです。
`-` の横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
両側に接します。
隠れた形の境界は詰めずに保ちます。
消費される LF は通常の空白ではないためです。
`0%%{!left}%% -%%{!right}%% 2:"Hidden dash"` は、
対象にする版の mermaid.js のうちいくつかは
`0%%{!left}%%-%%{!right}%%2:"Hidden dash"` を拒否するので、
`-` の前の空白を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: packet/range-dash/dash-tight]
[fixture: range-dash/directive-beside-dash]

[fixture: packet/range-dash/dash-hidden]

[fixture: packet/range-dash/dash-global-before]

[fixture: packet/range-dash/dash-global-after]

入力（エスケープ表記）: `"packet\n0 \t- 2 : \"Dash\"\n"`

出力
([range-dash/dash-tight-output.mmd](../tests/fixtures/packet/range-dash/dash-tight-output.mmd)):

```mmd
packet
  0-2: "Dash"
```

### Relative plus

接頭記号と相対長をまとめて読めるよう、通常は `+3` と詰めます。
プラスは前置の演算子で、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は後ろに空白を置きません。
Prettier は `x = + 3;` を `x = +3;` と印字します。
プラスと数の間にディレクティブがあっても同じです。
`count` の数字は原綴を保ちます。
`9007199254740993` のような大きい数は、先頭の 0 も区切りもなく、
数の桁について
[規則 3](./printed-form.ja.md#3-綴り)が与える形にすでになっているので、
桁はそのままです。
`+` と数の間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
両側に接します。
隠れた形の接触状態と消費 LF は保ちます。
`+%%{!count}%% 3:"Hidden plus"` は、
対象にする版の mermaid.js のうちいくつかは `+%%{!count}%%3:"Hidden plus"`
を拒否するので、隠れた形の後の空白を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: packet/relative-plus/plus-tight]
[fixture: relative-plus/directive-beside-plus]

[fixture: packet/relative-plus/plus-hidden]

[fixture: packet/relative-plus/plus-global-after]

[fixture: packet/relative-plus/plus-directive-tight]

入力（エスケープ表記）: `"packet\n+ \t3 :\"Plus\"\n"`

出力
([relative-plus/plus-tight-output.mmd](../tests/fixtures/packet/relative-plus/plus-tight-output.mmd)):

```mmd
packet
  +3: "Plus"
```

### Block colons

通常はコロンの前を空白0個、後を1個にし、列は揃えません。
列を揃えない理由は、
[桁をそろえるための余白](./printed-form.ja.md#桁をそろえるための余白)
にあります。
例は `0-15: "Source Port"`、`16: "Flag"`、`+3: "Payload"` です。
各行がブロックを 1 つ足すので、このコロンはキーのコロンではなく、
範囲とそのラベルの間に立つ記号とも読めます。
そこでコロンの前の空白は、mermaid.js の文書の例が決めます。
コロンの後に空白を置いて書いた例のうち、前に空白を置くものは 0 件で、
置かないものは 29 件です。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
コロンの後の隙間にあるディレクティブは、両側に空白 1 つずつを置いて印字します。
これは
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
と同じです。
`0:  %%{wrap}%%  "A"` は `0: %%{wrap}%% "A"` と印字します。
その隙間の隠れたディレクティブは、前の空白も取ります。
隠れたディレクティブとラベルが同じ行にあるときは、
その後に続くディレクティブも同じです。
`0:%%{!owner}%%%%{wrap}%% "A"` は `0: %%{!owner}%% %%{wrap}%% "A"`
と印字します。
両者の間に改行があるときは、隠れたディレクティブの後ろは書かれたまま残します。
互いに接する隠れたディレクティブは 1 つの形なので、書かれたまま残します。
`0:%%{!a}%%%%{!b}%% "A"` は `0: %%{!a}%%%%{!b}%% "A"` と印字します。
それ以外の所の隠れた形は、隙間の境界を保ちます。
`0%%{!before}%% :%%{!after}%% "Gap"` は、
対象にする版の mermaid.js のうちいくつかは `0%%{!before}%%:%%{!after}%% "Gap"`
を拒否するので、`:` の前の空白を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: packet/block-colons/colon-compact]

[fixture: packet/block-colons/lined-up-colons]

[fixture: packet/block-colons/colon-hidden]
[fixture: packet/block-colons/colon-hidden-directive-touching]
[fixture: packet/block-colons/colon-hidden-directive-joined-opener]
[fixture: packet/block-colons/colon-directive-before-hidden-directive]
[fixture: packet/block-colons/colon-directive-after-hidden-directive]
[fixture: packet/block-colons/colon-directive-after-hidden-directive-line-break]
[fixture: packet/block-colons/colon-directive-between-hidden-directives]
[fixture: packet/block-colons/colon-hidden-directives-touching]

[fixture: packet/block-colons/colon-global-after]

入力（エスケープ表記）:
`"packet\n0 - 2 \t:  \"Range\"\n3 \t:\t'Single'\n+ 2 :\"Relative\"\n"`

出力
([block-colons/colon-compact-output.mmd](../tests/fixtures/packet/block-colons/colon-compact-output.mmd)):

```mmd
packet
  0-2: "Range"
  3: "Single"
  +2: "Relative"
```

### Quotes

`StringLiteral` の範囲全体を保ちます。
空ラベルとエスケープも含みます。
ただし、空白 1 つにして印字する空白とタブの連なりは除きます。
詳しくは [Label content](#label-content) を参照してください。
`'` で囲まれた文字列は、内容に `'`、`"`、改行、U+2028、U+2029、バッククォート、
`#`、`<` がある場合を除き、`"` で囲んで印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
その他の再符号化には、エスケープと前処理の新たな判断が必要です。
引用符に見える共通値は、再引用する文字列ではなく原文のテキストのままです。

[fixture: packet/quotes/quotes-one-form]

[fixture: packet/quotes/single-quote-sensitive-kept]

[fixture: packet/quotes/quotes-single-option]

入力（エスケープ表記）:
`"packet\n0:'single \"quote\"'\n1:\"double 'quote'\"\n2:''\n3:\"\"\n"`

出力
([quotes/quotes-one-form-output.mmd](../tests/fixtures/packet/quotes/quotes-one-form-output.mmd)):

```mmd
packet
  0: 'single "quote"'
  1: "double 'quote'"
  2: ""
  3: ""
```

### Label content

ラベルの余白、エスケープ、HTML、実体参照、隠れた形に見える文字列を、
内部の共通注釈類を含む範囲全体として保ちます。
フィールドのラベルの中の空白とタブの連なりは、位置 1 つ、範囲、
個数のどれで書いたフィールドでも、空白 1 つにして印字します。
詳しくは、
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。

[fixture: packet/label-content/label-padding]
[fixture: packet/label-content/label-tabs-collapsed]
[fixture: packet/label-content/range-label-runs-collapsed]
[fixture: packet/label-content/range-label-tabs-collapsed]
[fixture: packet/label-content/count-label-runs-collapsed]
[fixture: packet/label-content/count-one-label-runs-collapsed]
[fixture: packet/label-content/count-label-tabs-collapsed]
[fixture: packet/label-content/count-one-label-tabs-collapsed]
[fixture: packet/label-content/equal-range-label-runs]
[fixture: packet/label-content/equal-range-yaml-between-ends-label-runs-collapsed]
[fixture: packet/label-content/range-directive-label-runs-collapsed]

ラベルの実体参照のテキストを復号すると、SVG が変わります。
HTML の実体参照のテキストを復号すると、図が変わります。
物理改行だけは共有の埋め込み先方針に従います。

[fixture: packet/label-content/label-padding]

[fixture: packet/label-content/label-escapes]

[fixture: packet/label-content/label-html-entity]

[fixture: packet/label-content/label-hidden-looking]

入力（エスケープ表記）: `"packet\n0:\"  A  B\t C  \"\n1:\" \t \"\n"`

出力
([label-content/label-padding-output.mmd](../tests/fixtures/packet/label-content/label-padding-output.mmd)):

```mmd
packet
  0: " A B C "
  1: " "
```

### Numbers

`start`、`end`、
`count` は `NumericLiteral.value` ではなく原綴の数字を印字します。
0、精度を失う整数と桁あふれする数字も保ちます。
丸められた倍精度浮動小数点数は、
拒否される指数や `Infinity` の構文で印字されることがあります。
mermaid.js は、指数の綴りを拒否します。
不正な先頭0、小数、符号、指数の入力はコーパスの失敗として扱います。

[fixture: packet/numbers/number-zero]

[fixture: packet/numbers/number-precision]

[fixture: packet/numbers/number-overflow]

[fixture: packet/numbers/number-exponent]

[corpus fixture: packet/gram-leading-zero]

[corpus fixture: packet/gram-zero-range]

[corpus fixture: packet/db-precision-rounded]

[corpus fixture: packet/db-overflow-wide]

入力（エスケープ表記）: `"packet\n0-0:\"Zero\"\n"`

出力
([numbers/number-zero-output.mmd](../tests/fixtures/packet/numbers/number-zero-output.mmd)):

```mmd
packet
  0: "Zero"
```

### Title

`title` の後を空白1個とし、非空値の外端から共通の空白を除きます。
`null` または空白だけの値は裸の `title` にします。
内部文字列、引用符、エスケープを保つためです。
等価な外側の空白には、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて、キーワードと値の間に空白 1 個を与えます。
Prettier が `return  x` を `return x;` と印字するためです。
ただし、値の中の空白とタブの連なりは空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
題の引用符は、除くと図が変わるので残します。
バックスラッシュは、復号すると mermaid.js が拒否するので残します。

題のテキストがないときは、`title` の後の空白とタブが行末にあるため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、その空白を除きます。
空行・コメント・ディレクティブを挟んでも、次の物理行から値を取りません。
空の最終代入と、代わりに使われるフロントマターの値を残します。
保護された注釈類と隠れた形の境界を優先します。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。
最後のディレクティブの後の空白とタブは行末にあるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、それらを除きます。

[corpus fixture: packet/title-quotes]

[fixture: title/title-directives-end-blanks-dropped]
[fixture: packet/title/title-trim]

[fixture: packet/title/title-null]

[fixture: packet/title/title-no-next]

[fixture: packet/title/title-literal]

[fixture: packet/title/title-frontmatter]

入力（エスケープ表記）: `"packet\ntitle\t  Topic  words \t\n"`

出力
([title/title-trim-output.mmd](../tests/fixtures/packet/title/title-trim-output.mmd)):

```mmd
packet
  title Topic words
```

### Accessibility lines

共有の `accTitle: value` と `accDescr: value` を使います。
コロンは語に接し、両端の空白を除いた非空値の前を空白1個にします。
空値はコロンまでです。
内部文字列とコメントの接触を変えず、外側の空白を統一するためです。
ただし、`accDescr` と `accTitle` の値の中の空白とタブの連なりは、
空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
ただし、`accTitle` の単独のタブはツールチップに出るので残します。

[fixture: packet/accessibility-lines/acc-title-single-tab-kept]

`accTitle` と `accDescr` の行は、図に 1 つの題や説明を与えるため、
コロンはキーのコロンです。
空白とタブについて、語に接するコロンと、非空値の前の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
行末の空白とタブを除き、空値をコロンで終える形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
コロン後の波括弧は行値です。
次行の値は結合せず、隠れた後置部分と保護された組の隙間を保ちます。
値のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。
最後のディレクティブの後の空白とタブは行末にあるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、それらを除きます。

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: packet/accessibility-lines/a11y-lines]

[fixture: packet/accessibility-lines/a11y-empty-next]

[corpus fixture: packet/common-line-no-next-value]

[corpus fixture: packet/common-comment-gap]

入力（エスケープ表記）:
`"packet\naccTitle \t:  Access  words \t\naccDescr\t:  Details  words \t\n"`

出力
([accessibility-lines/a11y-lines-output.mmd](../tests/fixtures/packet/accessibility-lines/a11y-lines-output.mmd)):

```mmd
packet
  accTitle: Access words
  accDescr: Details words
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックでは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードと開始波括弧の間の空白とタブを、空白 1 つにします。
Prettier が `class A{}` を `class A {}` と印字するのと同じです。
開始記号前の通常の空白は物理・Unicode 行を越えて結合します。
実際の注釈類があれば改行を保ちます。
文の部品の間で、後に何も続かない独立した行に書かれたコメントやディレクティブは、
独立した行のまま残すという形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、そこのコメント行を残します。
開始記号前の除去対象のコメント領域を `accDescr` の横へ移すと、
図固有のコメントになり、対象にするどの版も、
キーワードと `{` の間で受理しないため（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）、コメント領域を独立した行に保ちます。
囲む文字列がないため、空白だけの内側は `{}` にします。
Prettier は空のオブジェクトや配列の内側に空白を置かないため、
空白とタブだけの説明本文も `{}` になり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
コメント行とディレクティブの行だけを持つブロックのコメント行は、
自分の行に置いたままにします。
`{` の行に置くと、mermaid.js は、
そのコメントを説明のテキストとして読み（`accDescr {%% removed comment` の説明は
`%% removed comment` です）、コメントが自分の行にあるときは、
その行のコメントの後ろの `}` はコメントの一部になり、
ブロックは後の行の `}` で閉じます。
後の行に `}` がなければ、mermaid.js は入力を拒否します。
そのようなブロックのディレクティブの行は、自分の行に置いたままにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ブロックの中の各行を自分の行に置くからです。
説明ブロック内の `%%` だけの行は、
mermaid.js の Db に説明の文字列として記録されます。
その行を除くと説明が変わるため、説明ブロック内に残します。
通常の説明本文と独立したコメント行は、`{` のある行より 1 段内側に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
Db で LF 後の字下げが取り除かれるためです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
mermaid.js は説明の中の改行を保ちます。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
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
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` の前に、
コメントかディレクティブが独立した行にあるときは、`{` が置かれた自分の行で、
そのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
引用符、バックスラッシュ、
隠れた形に見える文字列も最初の閉じ波括弧を保護しません。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[test: accessibility blocks: packet runs before an ignored semicolon that text follows]
[test: accessibility blocks: packet runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: packet runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: packet no-break space before a comment line is left out]
[test: accessibility blocks: packet no-break space before a directive line after text is left out]
[test: accessibility blocks: packet no-break space in a block printed with the colon is left out]
[test: accessibility blocks: packet no-break space on the line of the brace before a comment line]
[fixture: packet/description-blocks/block-run-before-ignored-semicolon]
[fixture: packet/description-blocks/blank-lines-at-the-ends-dropped]
[fixture: packet/description-blocks/brace-on-a-later-line]
[test: accessibility blocks: packet line joined by a comment line keeps its spaces]
[test: accessibility blocks: packet line joined by a comment line before the brace]

[corpus fixture: packet/common-block-bare]

[corpus fixture: packet/lex-block-native-comment-inline-gap]

[fixture: packet/description-blocks/description-gaps]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-whitespace-closer-on-the-text-line]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: packet no-break-space-at-line-ends]
[test: accessibility blocks: packet line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: packet line-separator-after-the-opening-brace]
[test: accessibility blocks: packet no-break-space-before-brace-one-space]
[test: accessibility blocks: packet whitespace-before-line-separators-kept]
[test: accessibility blocks: packet whitespace-at-the-end-of-the-text]

[fixture: packet/description-blocks/description-columns]

[fixture: packet/description-blocks/blank-line-run-collapsed]

[fixture: packet/description-blocks/description-trivia]
[fixture: packet/description-blocks/comment-and-directive-lines]
[corpus fixture: packet/lex-description-comment-after-open]
[corpus fixture: packet/lex-description-close-on-comment-line]
[corpus fixture: packet/lex-description-close-on-comment-line-later-close]

[corpus fixture: packet/lex-description-directive-only]

[fixture: packet/description-blocks/description-bare]

[corpus fixture: packet/lex-description-hidden-first-brace]

[fixture: packet/description-blocks/description-opener-global]

[fixture: packet/description-blocks/description-opener-comment]

[test: packet/description-blocks/description-empty]

[test: packet/description-blocks/description-opener]

[corpus fixture: packet/lex-description-quoted-close]

[corpus fixture: packet/accdescr-block-escaped-close]

入力（エスケープ表記）:
`"packet\naccDescr{A}\naccDescr   {  B  }\naccDescr {C }\naccDescr{ D}\n"`

出力
([description-blocks/description-gaps-output.mmd](../tests/fixtures/packet/description-blocks/description-gaps-output.mmd)):

```mmd
packet
  accDescr: A
  accDescr: B
  accDescr: C
  accDescr: D
```

### Multiline values

`printWidth` では構成要素と値を折り返しません。
ブロック構成要素間に可視 LF を入れると、mermaid.js は拒否します。
既存のラベルの改行は、書かれたまま残します。
既存のラベルの物理行、継続列と内部空行を保ちます。
説明本文は前述の共有の字下げ、隠れた形の消費 LF は境界規則に従います。

[fixture: packet/multiline-values/long-no-wrap]

[fixture: packet/multiline-values/multiline-label]

入力（エスケープ表記）:
`"packet\n0-30:\"Long authored label with enough words to exceed a narrow width\"\n"`

設定: `{"printWidth": 20}`

出力
([multiline-values/long-no-wrap-output.mmd](../tests/fixtures/packet/multiline-values/long-no-wrap-output.mmd)):

```mmd
packet
  0-30: "Long authored label with enough words to exceed a narrow width"
```

### Comments

通常の独立コメントは本文 1 段、見出し前は第 1 列です。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したコメント行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
行内コメントは同じ行に残します。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
印と内容を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有のコメントは物理 LF・CR までで、LS・PS は内容です。
先行する文字列・ブロックはパーセント文字列を所有し、
共通の行値はそこで終わります。
所有を変えないため、共通の削除領域は原文全体と結合する列を保ちます。

[fixture: packet/comments/comments-placement]

[fixture: packet/comments/comments-value]

[fixture: packet/comments/comments-common-region]

[test: packet/comments/comments-ls-ps]

入力（エスケープ表記）:
`"packet\n0:\"A%%B\"\naccDescr { A%%B }\ntitle Text%%comment\n"`

出力
([comments/comments-value-output.mmd](../tests/fixtures/packet/comments/comments-value-output.mmd)):

```mmd
packet
  0: "A%%B"
  accDescr { A%%B }
  title Text %%comment
```

[fixture: packet/comments/hidden-comment-indentation]

### Global directives

共有の `Root` ディレクティブの配置規則を使い、不透明な内容、順序、
構成要素の境界と値内部の文字列を保ちます。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、図が変わります。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`packet %%{wrap}%%accDescr {}` の `%%{wrap}%%` は、
`packet` と `accDescr {}` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture: packet/global-directives/header-to-body]

[fixture: packet/global-directives/header-to-empty-description]
[fixture: packet/global-directives/split-with-unclosed-word-directive]

通常の独立した開始だけ本文1段に揃えます。
複数行の内部と EOF に達する末尾は原形を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したディレクティブ行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
共通の削除は区切りを補わず、`init` の削除は行設定を変えるためです。
図固有の隠れた `DIRECTIVE` は別の所有ノードのままです。

[fixture: packet/global-directives/global-positions]
[fixture: packet/global-directives/directive-star-interior-moved]

[fixture: packet/global-directives/global-in-values]

[fixture: packet/global-directives/global-standalone]

[corpus fixture: packet/directive-unclosed-after-header]

[fixture: packet/global-directives/global-multiline]

入力（エスケープ表記）:
`"packet\n0%%{wrap}%%:\t\"Global\"\naccTitle%%{wrap}%%: Access\naccDescr%%{wrap}%%{ Detail }\n"`

出力
([global-directives/global-positions-output.mmd](../tests/fixtures/packet/global-directives/global-positions-output.mmd)):

```mmd
packet
  0%%{wrap}%%: "Global"
  accTitle %%{wrap}%%: Access
  accDescr %%{wrap}%%: Detail
```

### Hidden yaml

YAML ブロックの `PacketIgnoredText` を、`textBeforeHeader`、`body`、
名前付きの隙間、`textAfter` の所有位置に1回だけ、範囲全体として保ちます。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
範囲外の消費 LF を保ち、閉じの余白は、
文に必要なときに保ちます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
必須の境界を動かしたり空白を除いたりすると、後続文が拒否され得るためです。
範囲外の余分な LF と端の空行は [空行](#blank-lines) に従います。
不透明な本文は YAML 整形せず、直前に LF を追加しません。
`+` と個数の間の隠れた YAML の直前に改行を足すと、
ブロック構成要素間の可視 LF となり、mermaid.js が拒否するため、
その位置で改行しません。
通常の本文の開始記号は字下げできますが、内部と閉じの列は保ちます。
通常の隠れた YAML の開始記号は、本文の 1 段の字下げを使います。

字下げした囲み記号は、mermaid.js が隠れた YAML の終わりと認めないため、
閉じは第1列に残します。
空の一致範囲と囲み記号3つの一致範囲、複数の形、後ろで有効になる閉じ、
大域的な処理による分断も保ちます。
先行する値の字句優先順位を保ちます。

[corpus fixture: packet/hidden-yaml-indent-close]

[fixture: packet/hidden-yaml/yaml-gap-count]

[fixture: packet/hidden-yaml/yaml-gap-end]

[fixture: packet/hidden-yaml/yaml-body]

[fixture: packet/hidden-yaml/yaml-suffix-space]

[fixture: packet/hidden-yaml/yaml-suffix-spare]

[fixture: packet/hidden-yaml/yaml-suffix-eof]

[fixture: packet/hidden-yaml/yaml-three-fences]

[fixture: packet/hidden-yaml/yaml-two-forms]

[fixture: packet/hidden-yaml/yaml-later-closer]

[fixture: packet/hidden-yaml/yaml-global-cut]

[fixture: packet/hidden-yaml/yaml-all-range-gaps]

[fixture: packet/hidden-yaml/yaml-beta-header]

[fixture: packet/hidden-yaml/yaml-eof-padding]

[corpus fixture: packet/hidden-yaml-adjacent-eof]

[corpus fixture: packet/hidden-yaml-title-absorbed]

[corpus fixture: packet/hidden-yaml-in-label]

[corpus fixture: packet/hidden-yaml-in-description]

[corpus fixture: packet/hidden-yaml-acctitle-absorbed]

[corpus fixture: packet/hidden-yaml-accdescr-absorbed]

[corpus fixture: packet/lex-yaml-common-comment]

入力（エスケープ表記）: `"packet\n+---\nopaque count\n---\n2:\"Ycount\"\n"`

出力
([hidden-yaml/yaml-gap-count-output.mmd](../tests/fixtures/packet/hidden-yaml/yaml-gap-count-output.mmd)):

```mmd
packet
  +---
opaque count
---
    2: "Ycount"
```

### Hidden directives

ディレクティブの `PacketIgnoredText` にも共有の原文・境界保持を適用し、
`Root` ディレクティブと区別します。
範囲・単一位置・相対長の内部の全隙間（コロンの後の隙間を除きます。
[Block colons](#block-colons)を参照）、7種類の文の後置部分、
見出しとの接触と可視 EOL 後の本文の形を保ちます。
任意・複数行の本文、後ろで有効になる閉じ、複数の形、
大域的な処理による分断も保ちます。
文の最後の隠れた形の後の空白は、次の行に別の文が続くときに残します。
その空白がないと、隠れた形が改行を取り、対象にする版の一部は次の文を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
接着した無効な閉じや未閉じの形は図固有の `Comment` のままの場合があります。
境界の追加はその分類を変え得るためです。

hidden form のどちらでも、その後で文が続く行は、文より 1 段深く字下げします。
Prettier が、行末のコメントの後で文が続く行を、
字下げするのと同じです（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
mermaid.js はこの字下げを読みません。
文の後ろに付いた hidden form は、そのような行ではありません。
ディレクティブやコメントで始まる行も、同じように字下げします。
改行を含むディレクティブやコメントの中の行は、書かれたまま残します。

[fixture: packet/hidden-directives/continuation-directive-indented]
[fixture: packet/hidden-directives/continuation-indented]

[fixture: packet/hidden-directives/hidden-all-range-gaps]

[fixture: packet/hidden-directives/hidden-single-gaps]

[fixture: packet/hidden-directives/hidden-relative-gaps]

[fixture: packet/hidden-directives/hidden-header]

[fixture: packet/hidden-directives/hidden-body]

[fixture: packet/hidden-directives/hidden-suffix-range]

[fixture: packet/hidden-directives/hidden-suffix-single]

[fixture: packet/hidden-directives/hidden-suffix-relative]

[fixture: packet/hidden-directives/hidden-common-suffixes]

[fixture: packet/hidden-directives/hidden-multiple]

[fixture: packet/hidden-directives/hidden-later-close]

[fixture: packet/hidden-directives/hidden-fallback]

[fixture: packet/hidden-directives/hidden-unclosed-comment]

[fixture: packet/hidden-directives/hidden-global-inside]

[fixture: packet/hidden-directives/hidden-eof-padding]

[corpus fixture: packet/hidden-directive-empty-adjacent]

[corpus fixture: packet/lex-directive-body-separators]

[corpus fixture: packet/lex-hidden-after-visible-eol]

入力（エスケープ表記）:
`"packet\n0%%{!d}%% -%%{!e}%% 1%%{!c}%% :%%{!l}%% \"Dgaps\"\n"`

出力
([hidden-directives/hidden-all-range-gaps-output.mmd](../tests/fixtures/packet/hidden-directives/hidden-all-range-gaps-output.mmd)):

```mmd
packet
  0%%{!d}%% -%%{!e}%% 1%%{!c}%% : %%{!l}%% "Dgaps"
```

### Retained prefix

`textBeforeHeader` に隠れた形があれば、前置部分を保ちます。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
`---` の行の前の先頭 LF、通過した単独行の注釈類、再走査の形と、
実際の形・隠れた形の順序も含みます。
先頭 LF の削除は、無視された YAML を有効な title・設定、
または不正なフロントマターへ昇格させ得るためです。
通常の通過コメントだけの前置部分は、共有の最上位の整理を使います。

[fixture: packet/retained-prefix/prefix-retain]

[fixture: packet/retained-prefix/prefix-real-hidden]

[fixture: packet/retained-prefix/prefix-second-scan]

[fixture: packet/retained-prefix/prefix-between-retained]

入力（エスケープ表記）:
`"\n---\ntitle: Ignored title\nconfig: {packet: {bitsPerRow: 8}}\n---\npacket\n0-9:\"Prefix\"\n"`

出力
([retained-prefix/prefix-retain-output.mmd](../tests/fixtures/packet/retained-prefix/prefix-retain-output.mmd)):

```mmd

---
title: Ignored title
config: {packet: {bitsPerRow: 8}}
---
packet
  0-9: "Prefix"
```

### Semicolons

[`;` を含む行](./compatibility.ja.md#-を含む行)が削除するもの以外の、
全セミコロンを残します。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、`style` か `classDef` の後の `:` が、最初のものでも後のものでも、
空白を挟まずに `#` に届き、その後に `;` があるときに働きます。
詳しくは[セミコロン](./flowchart.ja.md#セミコロン)を参照してください。
そのため、どちらかの語の後の最初の `:` から、
区間の最後の保つ `;` の前の最後の `#` までを、1 つの範囲とします。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形します。

[fixture: semicolons/line-end-ignored-semicolon-dropped]
[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]

ヘッダーと最初の文の間で改行すると、行の規則が無視する `;` が変わる場合は、
2 つを 1 行に残します。
style・classDef の両走査、大文字小文字、コロン・ハッシュ記号の空白、反復、
Unicode の境界とディレクティブで再結合する条件を満たす語の読みを保ちます。
選ばれた 1 個のセミコロンを削除すると別の 1 個が選ばれ、図が変わり得ます。
単位の途中での分断は失敗のままです。

[fixture: packet/semicolons/native-field-value]

[fixture: packet/semicolons/semicolons-text]

[fixture: packet/semicolons/semicolons-trigger]

[fixture: packet/semicolons/semicolons-header-statement-moved]

[fixture: packet/semicolons/semicolons-nontrigger]

[fixture: packet/semicolons/semicolons-global-rejoin]

[fixture: packet/semicolons/semicolons-component]

[fixture: packet/semicolons/semicolons-comment-crossing]

[test: packet/semicolons/semicolons-ls-segment]

入力（エスケープ表記）:
`"packet\ntitle Text;;\naccTitle: Access;\naccDescr: Detail;;\n0:\"Label;\"\n"`

出力
([semicolons/semicolons-text-output.mmd](../tests/fixtures/packet/semicolons/semicolons-text-output.mmd)):

```mmd
packet
  title Text;;
  accTitle: Access;
  accDescr: Detail;;
  0: "Label;"
```

### Blank lines

通常の内部 ASCII 空行列は1空行、文書と本文の通常の端の空行は削除します。
コメント周辺も同じです。
Prettier は JavaScript、CSS、YAML、Markdown で、内部の空行を 1 行までとし、
ブロックの端の空行を除くため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、通常の空行の形を与えます。
隠れた形が消費する LF は、文法上の別の境界です。
値、ブロック、ディレクティブ、隠れた形の内部、共通領域の結合の空行は、
内容や原文の役割に属するため保ちます。
隠れた形が LF を消費した後は、次の文に必要なときだけ予備の LF 1 つを保ちます。
mermaid.js は、次の文の前のその LF を除いた形を拒否します。
文書の終わりは設定の終端改行1つにし、見出しの直後の空行は削除します。
見出しと最初の文の間に EOL は必要ありません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、本文の端の空行を除き、
テキストは改行 1 つで終えます。
Prettier が Markdown の `\n\nA\n\n\n\nB\n\n\n` を `A\n\nB\n` と印字する形です。
それ以外は予備の LF の後に通常の空行の規則を適用し、連続空行を1行、
空白だけの行を空行にします。
予備の LF は文法の要件です。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

セミコロンの保護で文が見出しの行に残っても、
その文の後置隠れた形の後は文と文の間として扱います。

[fixture: packet/blank-lines/hidden-following-blanks]

[fixture: packet/blank-lines/header-statement-hidden]

[fixture: packet/blank-lines/header-statement-semicolon]

[fixture: packet/blank-lines/header-statement-directive-line]

[fixture: packet/blank-lines/hidden-document-end]

[fixture: packet/blank-lines/hidden-body-end]

[fixture: packet/blank-lines/hidden-header-blanks]

[fixture: packet/blank-lines/hidden-comment-blanks]

[fixture: packet/blank-lines/hidden-comment-whitespace]

[fixture: packet/blank-lines/blanks-collapse]

[fixture: packet/blank-lines/blanks-comments]

[fixture: packet/blank-lines/blanks-values]

入力（エスケープ表記）: `"\n\npacket\n\n\n0:\"Blank\"\n \t\n\n1:\"Group\"\n\n"`

出力
([blank-lines/blanks-collapse-output.mmd](../tests/fixtures/packet/blank-lines/blanks-collapse-output.mmd)):

```mmd
packet
  0: "Blank"

  1: "Group"
```

### Trailing whitespace

通常の行末を揃えるため、見出し、
完成したブロックと説明の閉じの後の無害な外側 ASCII 余白を除きます。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
共通の行値は共有の簡潔な配置に従います。
値の継続行、ディレクティブ、隠れた形の内部と保護区間を保ち、
コメントは [Comments](#comments) に従います。
隠れた形の後の空白とタブは、
文に必要なときだけ残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。

[fixture: packet/trailing-whitespace/trailing-safe]

[fixture: packet/trailing-whitespace/trailing-comment]

[fixture: packet/trailing-whitespace/trailing-multiline]

入力（エスケープ表記）:
`"packet \t\n0:\"Exterior\" \t\naccDescr { Detail } \t\n"`

出力
([trailing-whitespace/trailing-safe-output.mmd](../tests/fixtures/packet/trailing-whitespace/trailing-safe-output.mmd)):

```mmd
packet
  0: "Exterior"
  accDescr: Detail
```

### Frontmatter yaml

安全な実フロントマターだけ、共有の保護条件付き YAML 整形へ渡します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正な本文、HTML の危険がある本文と区切りを生成する本文は原形を保ちます。
等価な YAML 引用でも、Mermaid の HTML 変換後に不正になり得るためです。
入れ子とブロックスカラーに字下げが必要なため、幅0でも YAML は正の最小幅です。
隠れた YAML はこの整形へ渡しません。

[fixture: packet/frontmatter-yaml/frontmatter-safe]

[fixture: packet/frontmatter-yaml/frontmatter-html-guard]

[fixture: packet/frontmatter-yaml/frontmatter-indent]

[fixture: packet/frontmatter-yaml/frontmatter-zero-min]

[fixture: packet/frontmatter-yaml/frontmatter-malformed]

[fixture: packet/frontmatter-yaml/frontmatter-delimiter-producing]

入力（エスケープ表記）:
`"---\ntitle: \"<a b=\\\"c\\\">\"\n---\npacket\n0:\"Html guard\"\n"`

出力
([frontmatter-yaml/frontmatter-html-guard-output.mmd](../tests/fixtures/packet/frontmatter-yaml/frontmatter-html-guard-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
packet
  0: "Html guard"
```

### Line terminators and unicode

共有の埋め込み先改行処理を使います。
物理 CR・CRLF を正規化し、`endOfLine` に従います。
ラベル、ブロック、隠れたテキスト、フロントマターの内部も同じです。
LS・PS・NBSP・BOM は内容としての字句上の役割を保ちます。
共通の行値の外端の空白を除き、ブロックの開始記号前の通常の空白は結合できます。
不正な図固有の Unicode 隙間は拒否のままです。
Prettier は先頭 BOM を除去・復元するため、
開始囲み記号の BOM は YAML を昇格させ、閉じにもある BOM は失敗させ得ます。
バイトの同一性は保証しません。

[corpus fixture: packet/line-ls-between]

[corpus fixture: packet/lex-yaml-bom-both-fences]
[corpus fixture: packet/space-count-bom]

[test: packet/line-terminators-and-unicode/eol-cr]

[test: packet/line-terminators-and-unicode/eol-crlf-label]

[test: packet/line-terminators-and-unicode/eol-crlf-hidden]

[test: packet/line-terminators-and-unicode/eol-cr-yaml-block]

[test: packet/line-terminators-and-unicode/eol-output-crlf]

[test: packet/line-terminators-and-unicode/eol-output-cr]

[test: packet/line-terminators-and-unicode/unicode-values]

[test: packet/line-terminators-and-unicode/unicode-line-trim]

[test: packet/line-terminators-and-unicode/bom-header]

[test: packet/line-terminators-and-unicode/unicode-hidden-content]

[test: packet/line-terminators-and-unicode/unicode-common-interiors]

[test: packet/line-terminators-and-unicode/eol-frontmatter]

[test: packet/line-terminators-and-unicode/bom-frontmatter-opening]

入力（エスケープ表記）: `"packet\r0:\"Physical\"\r"`

出力（エスケープ表記）: `"packet\n  0: \"Physical\"\n"`

### Final newline

予測可能なファイル末尾にするため、通常の受理入力は指定改行1個で終えます。
見出しだけ、共通行、空ブロック、コメントと閉じた隠れた形も含みます。
通常の末尾空行列を除きます。
必要な前置部分と消費 LF の境界は保ちます。
閉じていないディレクティブの後にも、最後の改行を足します。
最終 LF は素の mermaid.js の C4 検出を変えても、packet の指定読みを保ち得ます。

[corpus fixture: packet/spec-packet-c4580507]

[fixture: packet/final-newline/final-statement]

[fixture: packet/final-newline/final-comment]

[corpus fixture: packet/spec-packet-7426afc4]

[corpus fixture: packet/c4container-header-comment-eof]

[corpus fixture: packet/c4component-header-comment-eof]

[corpus fixture: packet/div-c4-hidden-suffix-eof]

入力（エスケープ表記）: `"packet\n0:\"Final\"\n\n"`

出力
([final-newline/final-statement-output.mmd](../tests/fixtures/packet/final-newline/final-statement-output.mmd)):

```mmd
packet
  0: "Final"
```

### Specified readings

[6つの既知の差異](../../spec/docs/diagrams/packet.ja.md#既知の差異) に従います。
ディレクティブ・選択セミコロンの単位の途中での分断は失敗のままです。
フロントマター HTML は本文だけの変換、不透明な埋め込みデータ、
C4 検出と見出し前の単独のパーセントの注釈類は指定読みを使います。
受理を変える本文の `bitsPerRow` は指定の比較経路だけで外し、サイト設定、
title と他の設定を残します。
素の mermaid.js の拒否には素の mermaid.js の Db がありません。
隠れた形、空ラベルと空説明は新たな差異ではありません。
単独ファイルの失敗は出力せず構文エラーを報告します。
Markdown では埋め込みを辞退し、図の本文を埋め込み先に任せます。

[corpus fixture: packet/directive-header-middle]

[corpus fixture: packet/div-selected-title-interior]

[corpus fixture: packet/frontmatter-invalid]

[corpus fixture: packet/div-html-frontmatter-value]

[corpus fixture: packet/c4container-label]

[corpus fixture: packet/bare-before-header-ls]

[corpus fixture: packet/config-frontmatter-fraction]

[corpus fixture: packet/config-frontmatter-overrides-site]

[test: packet/specified-readings/div-bare-unicode]

例: `packet\ntit%%{wrap}%%le Atomic\n` は構文エラーです。
修復した出力は供給しません。

### Markdown fences

共有の Markdown 経路で、字下げを除いた図の本文に packet 規則を適用します。
囲み記号・リスト・引用の字下げと改行は埋め込み先に任せます。
実際の埋め込み先出力と冪等性を、図の本文の Db・木・原文と別に検査します。
Markdown はコードブロックの最終行の余白を除きます。
後続文の EOL が不要な最終隠れた形の境界の空白も含みます。
図の本文の途中の隠れた形の後の空白とタブは、文に必要なときだけ残します。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
拒否された図の本文は埋め込み先の未整形コード経路に従います。

[test: packet Markdown: top-level]

[test: packet Markdown: list]

[test: packet Markdown: quote]

[test: packet Markdown: zero]

[test: packet Markdown: tabs]

[test: packet Markdown: hidden-gap]

[test: packet Markdown: hidden-boundary]

[test: packet Markdown: preheader]

[test: packet Markdown: frontmatter]

[test: packet Markdown: global-and-semicolons]

[test: packet Markdown: final-comment]

[test: packet Markdown: final-hidden-padding]

[test: packet Markdown: rejected]

入力（エスケープ表記）: `"```mermaid\npacket 0:\"Fence\"\n```\n"`

出力（エスケープ表記）: `"```mermaid\npacket\n  0: \"Fence\"\n```\n"`
