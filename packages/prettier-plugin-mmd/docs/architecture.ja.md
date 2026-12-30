# Architecture formatting rules

英語版: [architecture.md](./architecture.md)

29項目の決定を、作者の AST と共有の平坦な本文処理で実装します。
以下に各整形の選択を説明します。
互換性の制限は [compatibility.ja.md](./compatibility.ja.md) にあります。

## Rules

### Header

`architecture-beta` を第1列に置きます。
第1列の見出しは、字下げした見出しより見つけやすくなります。
通常の最初の文を次行へ移します。
[sequence](./sequence.ja.md#1-行に-1-文) と [ER](./er.ja.md#1-行に-1-文)
の図で、ヘッダーの行に書かれた文を移すのと同じです。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
最初の文を置く行を決めます。
空の本文も保ちます。
隠れた形の境界と、
[`;` を含む行](./compatibility.ja.md#-を含む行)が残す行を優先します。
接着したキーワードを作りません。

[fixture: architecture/hidden-boundaries/header-and-statement]

[fixture: architecture/header/header-empty]

[fixture: architecture/header/header-inline-accessibility]

[fixture: architecture/header/header-inline-description]

[corpus fixture: architecture/header-inline-group]

[corpus fixture: architecture/header-inline-service]

[corpus fixture: architecture/header-inline-junction]

[corpus fixture: architecture/header-inline-edge]

[corpus fixture: architecture/header-inline-align]

[corpus fixture: architecture/common-all]

[corpus fixture: architecture/header-glued-service]

[corpus fixture: architecture/header-letter-suffix]

入力（エスケープ表記）: `"architecture-beta accTitle: Topic\n"`

出力
([header/header-inline-accessibility-output.mmd](../tests/fixtures/architecture/header/header-inline-accessibility-output.mmd)):

```mmd
architecture-beta
  accTitle: Topic
```

### Indentation

通常の宣言・辺・整列指定・共通文・独立した注釈類は、
ヘッダーより設定の 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
これらの行はヘッダーより 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
本文は平坦で、`in` は参照なので入れ子の段を増やしません。
architecture の列には文法上の意味がないため、`tabWidth: 0` は空白0個、
`useTabs` は幅0でもタブ1個です。
段の種類（空白かタブか）と数は、
Prettier の `tabWidth` と `useTabs` の設定が決めます。
[pie](./pie.ja.md#indentation)、[packet](./packet.ja.md#indentation)、
[gitgraph](./gitgraph.ja.md#indentation)、[info](./info.ja.md#indentation)、
[radar](./radar.ja.md#indentation)、
[wardley](./wardley.ja.md#字下げ) もそう印字し、
Prettier が JavaScript を字下げするのも同じです。
`if (a) { b }` の `b` の前は、`tabWidth: 0` で空白 0 個、
`useTabs` でタブ 1 個です。
説明本文以外の値の継続列、隠れた形の閉じと、
保持する前置部分の隠れた形は原形を保ちます。

[fixture: architecture/indentation/indent-four]

[fixture: architecture/indentation/indent-tabs]

[fixture: architecture/indentation/indent-two]

[fixture: architecture/indentation/indent-zero]

[fixture: architecture/indentation/zero-tabs]

入力（エスケープ表記）: `"architecture-beta\nservice a\n"`

設定: `{"tabWidth": 4}`

出力
([indentation/indent-four-output.mmd](../tests/fixtures/architecture/indentation/indent-four-output.mmd)):

```mmd
architecture-beta
    service a
```

### Statements one per line

通常の文は、[flowchart](./flowchart.ja.md#1-行に-1-文)、
[sequence](./sequence.ja.md#1-行に-1-文)、
[state](./state.ja.md#1-行に-1-文) の図と同じく1行ずつ印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
共通の行値は物理行末までのキーワードに見える文字も所有するため、分割しません。
セミコロンは文の区切りではありません。
隣接する不正な文や部品の隙間に使われた空の説明は、失敗のままです。

ヘッダーの行に `;` があることだけでは、文はその行に残りません。
文字列の中の `;` も同じです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: architecture/statements-one-per-line/line-value-owns-keywords]

[corpus fixture: architecture/gram-same-line-statements]

[corpus fixture: architecture/end-group-semicolon]

[corpus fixture: architecture/gram-empty-description-gap]

[corpus fixture: architecture/gram-empty-description-after-service]

入力（エスケープ表記）: `"architecture-beta title t service a; junction j\n"`

出力
([statements-one-per-line/line-value-owns-keywords-output.mmd](../tests/fixtures/architecture/statements-one-per-line/line-value-owns-keywords-output.mmd)):

```mmd
architecture-beta
  title t service a; junction j
```

### Declaration spacing

キーワードと ID の間は空白1個です。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、空白とタブについて、
キーワードと ID の間に空白 1 個を与えます。
Prettier が `return  x` を `return x;` と印字するのと同じです。
`group g(cloud)[G]`、`service a(server)[A]`、`service a[A]` と印字し、
括弧・角括弧の付属部品を1つの node として印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
くっつく `(` と `[` を与えます。
Prettier は、呼び出しの `(` の前にも、添字の `[` の前にも空白を印字しません。
`f (a) [0]` は `f(a)[0];` と印字されます。
[block](./block.ja.md#形) と [mindmap](./mindmap.ja.md#ノードのテキスト) も、
ノードの形を id にくっつけて印字します。
`A ("x")` は `A("x")`、`a (x)` は `a(x)` と印字されます。
文字アイコンは独立した値なので `service a "I" [A]` とします。
省略された部品は補いません。
そのような隙間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隠れた形のある隙間は、接触を保ちます。
コメントは行を終わらせ、
前に空白 1 つを置きます（詳しくは [コメント](#comments) を参照）。
アイコンの `(` の前に隠れた形があるとき、その後に空白があるかどうかを保ちます。
`service a %%{!x}%% (cloud)[A]` で `(` を隠れた形に接すると、
対象にするどの版でも、node がラベル `A` のない図になるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ラベルの `[` の前に隠れた形があるときも、その後の隙間を保ちます。
対象にするどの版も、`service a (cloud) %%{!x}%%[A]` を、
空白のある形とは違う図に描き、`service %%{!x}%%a[A]` は拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: architecture/declaration-spacing/label-hidden-form-gap-kept]
[fixture: architecture/declaration-spacing/id-hidden-form-gap-kept]

[fixture: architecture/global-directives/global-both-separated]
[fixture: architecture/declaration-spacing/icon-hidden-form-gap-kept]
[fixture: declaration-spacing/directive-between-components]

[fixture: architecture/declaration-spacing/double-text-icon]

[fixture: architecture/declaration-spacing/group-id]

[fixture: architecture/declaration-spacing/group-label]

[fixture: architecture/declaration-spacing/junction-id]

[fixture: architecture/declaration-spacing/named-group]

[fixture: architecture/declaration-spacing/named-service]

[fixture: architecture/declaration-spacing/service-id]

[fixture: architecture/declaration-spacing/service-label]

[fixture: architecture/declaration-spacing/single-text-icon]

入力（エスケープ表記）: `"architecture-beta\ngroup  g (cloud) [Group]\n"`

出力
([declaration-spacing/named-group-output.mmd](../tests/fixtures/architecture/declaration-spacing/named-group-output.mmd)):

```mmd
architecture-beta
  group g(cloud)[Group]
```

### Parent references

同じ意味の空白を統一するため、`in` の前後は空白1個にし、列を揃えません。
列を揃えない理由は、
[桁をそろえるための余白](./printed-form.ja.md#桁をそろえるための余白)
にあります。
明示された参照と省略を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`in` の前後の空白とタブの形を与えます。
`in` は 2 つのものの間の印で、JavaScript でも同じです。
Prettier は `[G]in p` を `[G] in p`、`a  in   b` を `a in b` と印字し、
2 つのものの間の印は、どれも前後に空白を 1 個ずつ置きます。
親を解決するために宣言を移動したり、所属を本文の入れ子へ変えたりしません。
`group` の宣言とその親 `group` の宣言の入れ替えは、拒否されます。

[fixture: architecture/parent-references/group-parent]

[fixture: architecture/parent-references/junction-parent]

[fixture: architecture/parent-references/service-parent]

[fixture: architecture/parent-references/lined-up-in]

[corpus fixture: architecture/lex-keyword-prefix-ids]

[corpus fixture: architecture/db-service-forward-parent]

[corpus fixture: architecture/db-junction-forward-parent]

入力（エスケープ表記）: `"architecture-beta\ngroup p\ngroup g(cloud)[G]in\tp\n"`

出力
([parent-references/group-parent-output.mmd](../tests/fixtures/architecture/parent-references/group-parent-output.mmd)):

```mmd
architecture-beta
  group p
  group g(cloud)[G] in p
```

### Named icons

括弧内のアイコン名は先頭の記号や未知の名前も原綴を保ちます。
Db はアイコン名を書かれたとおりに持ち、描画もその名前でアイコンを探します。
そのため別の綴りは、同じ名前の別の形ではなく、別の名前です。
この構文単位は空でなく空白のない名前を要求するため、空白を加えると拒否されます。
規則 1 も、空白とタブについて、
括弧の内側に空白を置きません（`f( a )` は `f(a);` と印字されます）。
完全な部品の間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隙間はディレクティブがないときと同じに印字され、
アイコンの括弧の内側には空白がないので、ディレクティブは両側の単位に接します。

[fixture: architecture/named-icons/leading-symbols]
[fixture: named-icons/directive-between-components]

[fixture: architecture/named-icons/unknown-name]

[corpus fixture: architecture/lex-icon-leading-symbols]

[corpus fixture: architecture/db-unknown-icon]

[corpus fixture: architecture/lex-icon-empty]

[corpus fixture: architecture/lex-icon-spaces]

[corpus fixture: architecture/lex-icon-text-parenthesized]

入力（エスケープ表記）: `"architecture-beta\ngroup symbols (-:A_)\n"`

出力
([named-icons/leading-symbols-output.mmd](../tests/fixtures/architecture/named-icons/leading-symbols-output.mmd)):

```mmd
architecture-beta
  group symbols(-:A_)
```

### Text icons

`StringLiteral` の範囲全体を保ちます。
単引用符、二重引用符、反対側の引用符、空文字、エスケープ、空白、
継続行も保持します。
ただし、テキストの中の空白とタブの連なりは、
空白 1 つにして印字します（[ラベルの内容](#label-content)を参照）。
`singleQuote` では書き換えません。
`'It\'s'` のバックスラッシュは、文字列を閉じるアポストロフィをエスケープします。
囲みだけを `"` に変えると、その囲みを閉じないアポストロフィの前に、
エスケープが残ります。

[fixture: architecture/text-icons/double-quote]

[fixture: architecture/text-icons/empty]

[fixture: architecture/text-icons/padding]

[fixture: architecture/text-icons/single-quote]

[corpus fixture: architecture/lex-string-conversion]

[corpus fixture: architecture/lex-string-number-escape]

[corpus fixture: architecture/directive-empty-text-icon]

入力（エスケープ表記）:
`"architecture-beta\nservice double\"a'\\n\\t\\q\\\\b\"\n"`

設定: `{"singleQuote": true}`

出力
([text-icons/double-quote-output.mmd](../tests/fixtures/architecture/text-icons/double-quote-output.mmd)):

```mmd
architecture-beta
  service double "a'\n\t\q\\b"
```

### Label forms

`ArchitectureLabel` の全範囲と引用符の綴りを保ちます。
ただし、引用符つきの平易なラベルは引用符なしで印字し、
group と service の題の中の空白とタブの連なりは空白 1 つにして印字します。
どちらも[引用符](#quotes)を参照してください。
固定した mermaid.js は、引用符なしのラベル内の `[`（`[a[b]`）を拒否するため、
`['a[b']` と `["a[b"]` の引用符は残します。

[fixture: architecture/quotes/labels-that-need-quotes] [corpus fixture:
architecture/lex-title-single-quoted-brackets]

引用符の前に余白があるラベル（`[ "x" ]`）は、
木では引用符を含む引用符なしラベルですが、
mermaid.js は余白を除いて引用符を外し `x` と読むので、
`["x"]` や `[x]` と同じに読みます。
印字は引用符つきのラベルと同じで、
`service padded [ "x" ]` は `service padded[x]` になります。
[規則 3](./printed-form.ja.md#3-綴り)により、
平易な service のラベルは引用符なしで印字します。
mermaid.js の文書の例は、service のラベルを引用符なしで 30 件、
引用符つきで 0 件書いています。
引用符に見えても引用符付きとして読まれなかったテキストは、引用符なしのままにし、
変換後の文字から種別を推測しません。

[fixture: architecture/label-forms/backslash-fallback]

[fixture: architecture/label-forms/bare]

[fixture: architecture/label-forms/inner-quote]

[fixture: architecture/label-forms/padded-quotes]

[fixture: architecture/label-forms/quoted-brackets]

[fixture: architecture/label-forms/single-quote]

[fixture: architecture/label-forms/unclosed-quote]

[fixture: architecture/label-forms/unescaped-quote]

[corpus fixture: architecture/lex-title-unclosed-quote-with-close]

[corpus fixture: architecture/lex-title-bare-inner-quote]

[corpus fixture: architecture/lex-title-unescaped-quote-fallback]

[corpus fixture: architecture/lex-title-quoted-backslash-fallback]

[corpus fixture: architecture/lex-title-quoted-brackets]

[corpus fixture: architecture/lex-title-single-quoted-brackets]

[corpus fixture: architecture/lex-title-padded-quoted-brackets]

[corpus fixture: architecture/html-label-authored-quotes]

[corpus fixture: architecture/lex-label-selected-semicolon-after-quote]

[corpus fixture: architecture/db-title-quote-only-double]

[corpus fixture: architecture/db-title-quote-only-single]

[corpus fixture: architecture/db-title-quote-only-padded]

入力（エスケープ表記）: `"architecture-beta\nservice padded [ \"x\" ]\n"`

設定: `{"singleQuote": true}`

出力
([label-forms/padded-quotes-output.mmd](../tests/fixtures/architecture/label-forms/padded-quotes-output.mmd)):

```mmd
architecture-beta
  service padded[x]
```

### Quotes

引用符つきの平易なラベルは、mermaid.js の文書の例のとおり、
引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`group api(cloud)["API Group"]` は `group api(cloud)[API Group]` と印字し、
`service s(server)['Plain Single']` は `service s(server)[Plain Single]`
と印字します。
平易なラベルとは、角括弧、引用符、バックスラッシュ、改行を含まず、
両端に空白がないものです。
引用符なしのラベルは次の `]` まで続き、
同じ引用符で始まり終わるラベルは引用符つきのラベルとして読まれるので、`"a-b"`、
`"A.B"`、`"日本語"` は引用符なしで印字します。
`"a[b"`、空のラベル、引用符の内側に余白があるラベル（`[" padded "]`）は、
引用符を保ちます。
mermaid.js は `service s[]` を拒否し、`service s[""]` を受理するので、
これが空のラベルの理由です。
バックスラッシュや引用符があるラベルも同じです。
mermaid.js は、読むタイトルの外側の `"` か `'` の引用符 1 組を外し、
外側に引用符があったタイトルだけで `\"` と `\'` を `"` と `'` に戻すので、
`"a\"b"` を `a\"b` と、`"'x'"` を `'x'` と印字すると、
別のタイトルとして読まれます。
引用符なしのラベルを引用符で囲むことはありません。
グループやサービスの題の中の空白とタブの連続は空白 1 つにしますが、
それだけで 1 語になる場合は残します。
mermaid.js はラベルを、1 つの空白で区切った語ごとに描くので、タブだけの連続と、
空白にはさまれたタブは、別の語になります。
`"A<タブ>B"` は `A<タブ>B` と印字します。
これらの語は、mermaid.js がタイトルから残すものです。
角括弧を外し、両端の空白を除き、外側の引用符 1 組を外して、
再び両端の空白を除きます。
語の中や、語の中の角括弧の隣にある引用符も、ほかと同じく語の文字なので、
その隣のタブも残します。
`["A'<タブ>B"]` と `["A[<タブ>B"]` は書かれたまま印字します。
グループとサービスのラベルで、それだけで 1 語になるのではない連なりは、
設定が `white-space` を宣言する図でも、
空白 1 つにして印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: quotes/white-space-theme-css-label-runs-collapsed]
[fixture: quotes/labels-without-quotes]
[fixture: quotes/labels-with-punctuation-without-quotes]
[fixture: quotes/labels-that-need-quotes]
[fixture: quotes/labels-with-runs-without-quotes]
[fixture: quotes/labels-with-tab-words-kept]
[fixture: quotes/labels-with-quotes-beside-tab-words-kept]

閉じたディレクティブを持つラベルも、ほかと同じように引用符を外し、
ディレクティブはその場所に残します。
mermaid.js は引用符を読む前にディレクティブを除くので、
`service s["x%%{init: {}}%%y"]` は `service s[x%%{init: {}}%%y]` と印字します。
テキストはディレクティブを除いて判定するので、
テキストが空白で終わる `["x %%{init: {}}%%"]` は引用符を保ちます。
ラベルの外の行に `;` か `%%` があるラベルも保ちます。
`["xy"%%{init: {}}%%]` のように引用符の外にあるディレクティブは、
引用符つきのラベルの一部ではないので、ラベルは書かれたままです。
引用符の周りの空白も一部ではなく、`[ 'x y' ]` は `[x y]` と印字します。

[fixture: quotes/service-label-with-a-closed-directive]
[fixture: quotes/closed-directive-label-with-a-space-at-its-end]
[fixture: quotes/closed-directive-beside-a-quoted-label]
[fixture: quotes/single-quoted-label-with-padding]
[test: quotes in a directive of a padded quoted label are not the label's]

入力
([quotes/labels-without-quotes-input.mmd](../tests/fixtures/architecture/quotes/labels-without-quotes-input.mmd)):

```mmd
architecture-beta
group api(cloud)["API Group"]
service db(database)["Database_1"] in api
service s(server)['Plain Single']
service t(server)[Already bare]
```

出力
([quotes/labels-without-quotes-output.mmd](../tests/fixtures/architecture/quotes/labels-without-quotes-output.mmd)):

```mmd
architecture-beta
  group api(cloud)[API Group]
  service db(database)[Database_1] in api
  service s(server)[Plain Single]
  service t(server)[Already bare]
```

### Label content

角括弧の内側はそのまま保ちますが、group と service のタイトル、
および矢印のラベル（[Arrow labels](#arrow-labels) を参照）の括弧に接する空白、
タブ、改行しない空白 (と下で述べるそのほかの空白文字) は例外です。
mermaid.js が両端の空白を除くからです。
`group a(cloud)[ API ]` は `group a(cloud)[API]` に、
`service s(server)["x" ]` は `service s(server)["x"]` になります。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier は、括弧の内側に空白を置かないからです。
`f( a )` は `f(a);` と印字します。

[fixture: label-content/title-edge-whitespace-dropped]

行を終わらせないそのほかの空白文字 (U+3000 や U+FEFF など) も、
同じ場所から除きます。
空白でもタブでもない空白文字について、
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
が述べるとおりです。
対象にする版の mermaid.js は、その文字のないラベルを同じ図に描くか、
書かれたままの形を拒否します。

[test: other whitespace at the ends of a group title is dropped]
[test: other whitespace at the ends of an arrow label is dropped]
[test: other whitespace after a quoted service title is dropped with its
quotes] [test: other whitespace after a quoted arrow label is dropped]
[test: other whitespace before a quote without a partner stays]

`[` の後の空白は、テキストが、
角括弧の中に相手のない `"` か `'` で始まる場合は残します。
取ると、その引用符が引用符付きのラベルを開き、
後ろの `"]` か `']` まで続くことがあるからです。
そのため `service s[ "open ]` は `service s[ "open]` と印字します。
mermaid.js が `'` と読む `"` は `'` として数えます。
詳しくは [HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)
を参照してください。
`title <g`、`service s[ "x=" ]`、`service db["Data"]`、`%% >` の図では、
`x=` の後の `"` と `Data` の前の `"` がそういう対になるので、
`service s[ "x=" ]` は `service s[ "x="]` と印字します。

ディレクティブの中の引用符は相手になりません。
mermaid.js はディレクティブを除いてからラベルを読むためです。
`[ "open%%{init: {"theme":"dark"}}%% ]` は、`[` の後の空白を残します。

[fixture: label-content/open-quote-padding]
[fixture: quotes/tag-quote-pair-both-removed]
[fixture: label-content/open-quote-with-a-directive-quote]
[fixture: arrow-labels/edge-label-open-quote-with-a-directive-quote]
[fixture: label-content/open-quote-with-a-backslash-before-a-directive]
[test: a quote in a directive that is not closed is no partner]

保つ `;` のある行でも同じです。
ただし、行の規則が読む範囲は除きます（[Semicolons](#semicolons)を参照）。
その範囲の外の空白を落としても `;` は動かず、増えも減りもしないので、
行の規則は同じ `;` を選びます。
`group g(cloud)[ a;b ]` は `group g(cloud)[a;b]` に、
`service s(server)[ x; ] in g` は `service s(server)[x;] in g` になります。
空白が、行の規則が読むかもしれない行の `:` と `#` の間にあるときは、
空白 1 つを残します。
空白があるかどうかが、無視される `;` を決めるからです。
`service style(logos:aws)[ #y; ]` は `service style(logos:aws)[ #y;]` になり、
`:` の前に `style` がない `service s(logos:aws)[ #y; ]` は
`service s(logos:aws)[#y;]` になります。
この規則はディレクティブを除いた行を読むので、その中の `style`、`:`、`#`、
`;` は区間を作りません。
`service%%{style}%% s0(logos:aws)[ #y; ]` は
`service %%{style}%% s0(logos:aws)[#y;]` に、
`service style1(logos:aws)[ #y ]%%{init:{"a":";"}}%%` は `[#y]` になります。
`;` がディレクティブの外にある `[ #y; ]` は、空白を残します。

[fixture: label-content/title-padding-line-rule-chars-in-directive]

行の途中の `%%` はコメント行ではないので、規則はそのテキストを読みます。
`service style3(logos:aws)[ #y ] %% note;` は
`service style3(logos:aws)[ #y] %% note;` になります。
注の `;` があるので、規則は `logos:aws` の `:` から合うからです。
`service classDef(logos:aws)[#a;style: ]%%#c;` は、
`%%` の後の `#` と `;` も規則に加わるので、変わりません。

[fixture: label-content/title-padding-line-rule-chars-in-comment]

ディレクティブにもコメントにも含まれない U+2028 と U+2029 は、
規則が読む行を終わらせるので、その前の `:` とその後の `;` は区間を作りません。

[test: architecture/label-content/title-style-rule-ends-at-u2028]
[test: architecture/label-content/title-style-rule-ends-at-u2029]

タイトルの中にディレクティブかコメントがあるときも、括弧の横の空白を除きます。
mermaid.js はどちらも取り除いてから前後の空白を取るためです。
`[ %%{x}%% T ]` は `[%%{x}%% T]` と印字します。
mermaid.js は、間に何もない括弧を拒否します。
そのため、空白を除くとタイトルが空になる所では、空白を残します。
`[ %%{x}%% ]` は、書かれたまま残します。
空白しかないタイトルからは、ほかの空白文字の横にある空白、タブ、
改行しない空白だけを除きます。
括弧の横の U+2028 と U+2029 は、テキストまでの間にあるものと合わせて残し、
括弧とその文字の間の空白だけを除きます。

[test: architecture/label-content/title-padding-with-a-comment]
[test: architecture/label-content/title-of-a-comment-alone]
[test: architecture/label-content/title-of-u2028-alone]
[test: architecture/label-content/title-of-u3000-alone]
[fixture: label-content/title-of-a-directive-alone-kept]
[fixture: label-content/title-padding-with-directive-or-semicolon]
[fixture: label-content/title-padding-in-style-rule-stretch]
[fixture: label-content/title-padding-after-colon-without-style]
[test: architecture/label-content/title-u2028-after-padding]
[test: architecture/label-content/title-u2029-after-padding]
[test: architecture/label-content/title-u2028]
[test: architecture/label-content/title-u2029]
[test: architecture/label-content/title-with-semicolon-u2028]
[test: architecture/label-content/title-with-semicolon-u2029]

グループやサービスの題の中の空白とタブの連なりは、図が同じなので、
空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`group labels[A  B]` は `group labels[A B]` と印字します。
設定が
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図でも同じです。

[fixture: label-content/bare-padding]
[fixture: label-content/white-space-theme-css-bare-padding-runs-collapsed]

引用符付きの空値、エスケープ、HTML、entity、隠れた形に見える文字は保ちます。
mermaid.js は、エスケープ、HTML、entity、U+2028 と U+2029、
隠れた形に見える文字を、読む値に持ちます。
引用符のエスケープと、HTML の属性の引用符は別です。
`["A\"B\q\n"]` のタイトルは `A"B\q\n`、
`[<b>Service</b>]` のタイトルは `<b>Service</b>`、
`[%%{}%%]` のタイトルは `%%{}%%` です。
ほかの綴りにすると、その値が変わります。
グループやサービスの空白だけのラベルは、
設定が
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言していても空白 1 つで印字し、引用符付きの空のラベルは引用符を残します。
どちらも空にはしません。
数える版の mermaid.js が、引用符のない空のラベルを拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コメントのあるタイトルは、空白の連なりを残します。
物理 CR・CRLF だけは共有の埋め込み先方針に従います。

[fixture: architecture/label-content/bare-padding]

[fixture: architecture/label-content/escapes]

[fixture: architecture/label-content/hidden-looking]

[fixture: architecture/label-content/html-entities]

[fixture: architecture/label-content/quoted-empty]

[fixture: architecture/label-content/quoted-padding]

[fixture: architecture/label-content/whitespace-only]

[fixture: architecture/label-content/white-space-theme-css-whitespace-only-collapsed]

[fixture: architecture/label-content/white-space-theme-css-quoted-whitespace-only-collapsed]

[corpus fixture: architecture/lex-title-conversion]

[corpus fixture: architecture/db-empty-values]

[corpus fixture: architecture/lex-title-bare-trailing-backslash]

[corpus fixture: architecture/line-ls-ps-values]

[corpus fixture: architecture/hidden-directive-inside-values]

[corpus fixture: architecture/html-all-fields]

[corpus fixture: architecture/style-entity-semicolons]

[corpus fixture: architecture/html-label-authored-quotes]

[corpus fixture: architecture/space-unicode-values]

入力（エスケープ表記）: `"architecture-beta\ngroup labels [  A  B\t C  ]\n"`

出力
([label-content/bare-padding-output.mmd](../tests/fixtures/architecture/label-content/bare-padding-output.mmd)):

```mmd
architecture-beta
  group labels[A B C]
```

### Port colons

`a:R` と `L:b` のように port のコロンの両側を詰めます。
このコロンは名前の中のコロンで、辺が端を名付ける仕方の一部です。
`R` は service `a` の側であり、どちらの側にも空白を置きません。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 1 を参照してください。
列を揃える欄ではありません。
コロンの横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
両側に接します。
コロンの横の隠れた `%%{ }%%` の形も、同じように前のものに接します。
`a: %%{!x}%% R` は `a:%%{!x}%% R`、
`a %%{!x}%% :R` は `a%%{!x}%% :R` と印字します。
コロンの横の同じ行にそうした形がいくつも並ぶときは、形どうしも接します。
`a: %%{!x}%% %%{!y}%% R` は `a:%%{!x}%%%%{!y}%% R` と印字します。
ほかの場所では、隠れた形の境界を保ちます。
辺の単位の前に隠れた形があるとき、隠れた形の後に空白があるかどうかを保ち、
続く空白とタブは空白 1 つにします。
`a %%{!x}%%:R`、`a: %%{!x}%%R`、`a:R %%{!x}%%--` のように、
隠れた形が後ろの単位に接する形は、対象にするどの版でも拒否されるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: architecture/port-colons/side-hidden-form-gap-kept]

[fixture: architecture/port-colons/port-colons-tight]
[fixture: architecture/port-colons/port-colon-hidden-form-gap-kept]
[fixture: port-colons/directive-beside-colon]
[fixture: port-colons/hidden-forms-beside-port-colons]
[fixture: port-colons/hidden-forms-over-lines-beside-port-colon]
[fixture: port-colons/hidden-forms-beside-a-directive-over-lines]

入力（エスケープ表記）:
`"architecture-beta\nservice a\nservice b\na {group} : R -- L : b {group}\n"`

出力
([port-colons/port-colons-tight-output.mmd](../tests/fixtures/architecture/port-colons/port-colons-tight-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a{group}:R -- L:b{group}
```

### Arrow lines

線と任意の印をまとめ、その両側を空白1個にします。
`a:R <-- L:b`、`a:T --> B:b`、`a:R <--> L:b` とし、port から線を区別します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
両側の空白とタブの形を与えます。
印を付けた線は、flowchart の `-->` と同じく 2 つのものの間の印で、Prettier は、
2 つのものの間の印の前後に空白を 1 個ずつ置きます。
規則 1 の表の「2 つのものの間に置く、ほかの記号」の行では、
flowchart の `A-->B` が `A --> B` と印字されます。
`A<-->B` と `A---B` も、`A <--> B` と `A --- B` と印字されます。
左の端の印は `<`、右の端の印は `>` と書き、
`a:B >--< T:b` は `a:B <--> T:b` と印字します。
この形は、
[決まりの文書の 4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)
が決めています。
印のない線も同じ空白にします。
ラベルや隠れた形の中の `<` と `>` は端の印ではないので、そのまま残します。
印の前に立つ YAML ブロックも、そのまま残します。

[fixture: architecture/arrow-lines/arrow-both-markers]

[fixture: architecture/arrow-lines/arrow-end-marker]

[fixture: architecture/arrow-lines/arrow-no-markers]

[fixture: architecture/arrow-lines/arrow-reversed-markers]

[fixture: architecture/arrow-lines/arrow-start-marker]

[fixture: architecture/arrow-lines/labels-of-a-marker-alone]

[fixture: architecture/arrow-lines/yaml-block-before-the-left-marker]

[corpus fixture: architecture/db-directions]

[corpus fixture: architecture/gram-edge-separated-dashes]

入力（エスケープ表記）:
`"architecture-beta\nservice a\nservice b\na:R < -- > L:b\n"`

出力
([arrow-lines/arrow-both-markers-output.mmd](../tests/fixtures/architecture/arrow-lines/arrow-both-markers-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a:R <--> L:b
```

### Arrow labels

ラベル付きの線は `a:R <-[label]-> L:b` と印字します。
1 つのダッシュ、角括弧ラベル全体、印を視覚上の1単位にします。
ダッシュと括弧の間の隙間は除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
ここに空白 1 つを置く形を与えます。
しかし、2 つのダッシュは、ラベルのない線の `--` を分けたもので、
1 つだけでは線になりません。
接していれば、ラベルの付いた 1 本の線だと分かります。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
ラベルの括弧に接する空白、タブ、改行しない空白も、
group や service のタイトルと同じく除きます。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier は `f( a )` を `f(a);` と印字します。
[ラベルの内容](#label-content) を参照してください。
`a:R -[ Label ]- L:b` は `a:R -[Label]- L:b` に、
`a:R - [ "x" ] - L:b` は `a:R -["x"]- L:b` と印字します。
引用符付きの空値と、空白とタブの連なりも含め、ラベルの残りの範囲を保ちます。
連なりを残すのは、空白 1 つに置き換えると、図の描き方が変わる辺があるからです。
空白の連なりは、対象にするどの版でも、
`R` から `L` への辺の長いラベル（`[Alpha   Beta]` など）と、
`T` と `B` の間の辺の短いラベル（`[x   y]` など）で、図の `viewBox` を変えます。
タブの連なりは、11.17.2、12.0.0、12.3.0 で、
`[Alphabetical<tab><tab>Ordering]` のように、
ラベルを行に分ける位置を変えることがあります（11.7.0
はラベルの中のタブを拒否します）。
空白の連なりで図が変わるかは、辺の側とラベルの長さによるので、
どの辺の連なりも残します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ラベルの中にディレクティブかコメントがあるときも、
グループのタイトルと同じく除きます。
括弧の横の U+2028 と U+2029 は、タイトルと同じように残します。

[fixture: architecture/arrow-labels/edge-label-padded-quote]

[fixture: architecture/arrow-labels/edge-label-quoted]

[fixture: architecture/arrow-labels/labelled-dash-tight]

[fixture: architecture/arrow-labels/edge-label-padding-dropped]

[fixture: architecture/arrow-labels/edge-label-padding-beside-a-directive]

[test: architecture/arrow-labels/edge-label-padding-with-a-comment]

[fixture: architecture/arrow-labels/edge-label-runs-kept]

[fixture: architecture/arrow-labels/edge-label-long-runs-kept]

[fixture: architecture/arrow-labels/edge-label-vertical-runs-kept]

[fixture: architecture/arrow-labels/edge-label-long-tabs-kept]

[fixture: architecture/arrow-labels/edge-label-tabs-kept]

[test: architecture/arrow-labels/edge-label-padding-u2028]

[test: architecture/arrow-labels/edge-label-padding-u2029]

[corpus fixture: architecture/gram-edge-reversed-labeled-markers]

[corpus fixture: architecture/db-edge-title-quote-only]

入力（エスケープ表記）:
`"architecture-beta\nservice a\nservice b\na:R - [ \"x\" ] - L:b\n"`

出力
([arrow-labels/edge-label-padded-quote-output.mmd](../tests/fixtures/architecture/arrow-labels/edge-label-padded-quote-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a:R -["x"]- L:b
```

### Group modifiers

作者の `{group}` は `a{group}:R` のように端点に付け、
ID と一緒に読める形にします。
固定の内側と両端の有無を保ち、所属のない node でも削除しません。
解決した group ID へ置き換えません。
グループに属さない service や junction に付いた `{group}` も、
mermaid.js は読みます。
その端の線を短く描くので、片方の端の `{group}` を消すと、描画が変わります。

[fixture: architecture/group-modifiers/modifier-touch]

[fixture: architecture/group-modifiers/modifier-left-end]

[fixture: architecture/group-modifiers/modifier-right-end]

[fixture: architecture/group-modifiers/modifier-junction-end]

[fixture: architecture/group-modifiers/modifier-junction-right-end]

[corpus fixture: architecture/db-group-modifier-junction]

[corpus fixture: architecture/db-group-modifier-one-group]

[corpus fixture: architecture/db-group-modifier-other-parent]

[corpus fixture: architecture/gram-hidden-modifier-gaps]

入力（エスケープ表記）:
`"architecture-beta\nservice a\nservice b\na  {group}:R -- L:b\t{group}\n"`

出力
([group-modifiers/modifier-touch-output.mmd](../tests/fixtures/architecture/group-modifiers/modifier-touch-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  a{group}:R -- L:b{group}
```

### Alignment

`align`、row・column の方向、各構成要素の間は通常の空白1個です。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、空白とタブについて、
キーワードとそれが取るものの間に空白 1 個を与えます。
Prettier が `return  x` を `return x;` と印字するのと同じです。
これが、`align` と方向の間、方向と最初の構成要素の間の隙間を与えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、空白とタブについて、
並んで続く値の間に空白 1 個を与えます。
Prettier が CSS の `margin: 1px    2px;` を印字すると、
`margin: 1px 2px;` になるのと同じです。
`a   b` と、`a`、タブ、`b` は `a b` と印字されます。
列揃え、構成要素の並べ替え、繰り返す制約の統合、折り返しはしません。
列を揃えない理由は、
[桁をそろえるための余白](./printed-form.ja.md#桁をそろえるための余白)
にあります。
整列制約の 2 つの構成要素を入れ替えると、SVG が変わります。
作者が書いた順序を変えず、可視の改行を加えずに隙間を統一します。

[fixture: architecture/alignment/alignment-row-and-column]

[corpus fixture: architecture/db-align-forward-repeat]

[corpus fixture: architecture/db-align-layout-conflict]

入力（エスケープ表記）:
`"architecture-beta\nservice a\nservice b\njunction j\nalign\t row\t a   b\tj\nalign  column j\t b\n"`

出力
([alignment/alignment-row-and-column-output.mmd](../tests/fixtures/architecture/alignment/alignment-row-and-column-output.mmd)):

```mmd
architecture-beta
  service a
  service b
  junction j
  align row a b j
  align column j b
```

### Title

共有の共通行処理を、
下の段落と[セミコロン](#semicolons)の節が述べるところを除いて使い、
`title value` の両端から、共通規則が読む空白だけを除きます。
`null` と空白だけの値は `title` とし、非空値の前には、
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
空白とタブについて空白 1 個を与えます。
Prettier が `return  x` を `return x;` と印字するのと同じです。
値の中の空白とタブの連なりは空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
注釈類を挟んでも次の物理行を値にしません。
mermaid.js は次の行を独立した文として読むので、つなぐと、その文が title に入り、
その文が宣言するもの（ノード、グループ、ジャンクション、エッジ）がなくなります。
architecture の要約が title を公開しなくても、文と内容を保ちます。
題にテキストがあり、そのテキストの前にも中にもディレクティブがなく、
テキストの中に U+2028 も U+2029 もないとき、題の終わりのディレクティブは、
その前と後に何があるかで、次のように印字します。
ただし、最初のディレクティブから先に、
コメントとディレクティブの外の `;` がある行、
コメントの中の `;` と U+2028 か U+2029 がある行、最初のディレクティブより後で、
`}%%` が閉じるディレクティブの外か、
閉じていないディレクティブの中に U+2028 か U+2029 がある行、
または次の文までの間の行に、コメントの中の `;` がある行は除きます。
幅のある空白は、U+000B、U+000C、U+00A0、U+1680、U+2000 から U+200A、U+202F、
U+205F、U+3000、U+FEFF のどれかです。
項目 6 が行を分けるときは、ほかの項目はその行に当たりません。

- ディレクティブの前が空白とタブだけ、または何もなく、
  閉じていないディレクティブのどれも U+2028、U+2029 を含まず、
  最後のディレクティブの後が空白とタブだけのときは、
  それぞれのディレクティブの前に空白かタブがあれば空白 1 つを置き、
  行末の空白とタブの有無にかかわらず、
  最後のディレクティブの後の空白とタブを除いて印字します。
  最初のディレクティブの前のテキストにある `;` はテキストの一部で、
  ここでは何も変えません。
  `title T;  %%{x}%%  %%{y}%%` は `title T; %%{x}%% %%{y}%%` と印字します。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
  Prettier は JavaScript の `x = 1  /* a */  /* b */  ` を、
  各コメントの前を空白 1 つにし、行末の空白を落として印字します。

  [fixture: title/title-semicolon-in-the-text-then-directives]

- ディレクティブの前に幅のある空白があり、ディレクティブが互いに接して、
  最後のディレクティブに行末かコメントが接するときは、その文字を、
  同じ連なりの残りとともに空白 1 つで印字します。
- ディレクティブの前に幅のある空白があり、最初のディレクティブの後に、
  空白かタブと、別のディレクティブかコメントが続くときは、その文字は残り、
  その後ろからディレクティブかコメントまでの、空白とタブの連なりを、
  それぞれ空白 1 つで印字します。
- ディレクティブの前に U+2028 か U+2029 があり、
  最後のディレクティブにコメントが続かないときは、
  その文字を隣の空白とタブと合わせて空白 1 つにし、
  さらに続くディレクティブの前の空白とタブの連なりは空白 1 つにし、
  最後のディレクティブの後の空白とタブは除きます。
  mermaid.js はディレクティブを除いてテキストを切り詰めるため、
  空白 1 つにすると、見えない行や段落の境界を残さずにテキストと隔てられます。

  [test: architecture title: U+2028 before a closed directive at the end of the text]
  [test: architecture title: U+2029 before an unclosed directive at the end of the text]
  [test: U+2028 before a directive that a space and another directive follow in a title of an architecture diagram]
  [test: separators before the text and before the directives that end a line]

- ディレクティブの前に U+2028 か U+2029 があり、
  最後のディレクティブの後にコメントが続くときは、
  コメント領域が次の行を結びます。
  詳しくは
  [U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
  にあります。
  コメント行は、その前の空行、空白だけの行、
  ディレクティブの行とともに取り除かれ、残った最初の行が決めます。
  それが文か空白だけの行なら、その行まで書かれたままにします。
  それが空行かディレクティブの行のとき、または残る行がないときは、
  U+2028 か U+2029 を落とし、ディレクティブとコメントを別の行に置き、
  それらの間の隙間は、どの空白文字でも空白 1 つで印字します。
  後ろにコメント行が続かないとき、ディレクティブの行は、ディレクティブだけが、
  前にも間にも後にも空白なしで並ぶ行です（`%%{y}%%`、`%%{y}%%%%{z}%%`）。
  字下げのあるディレクティブ、後ろに空白が続くディレクティブ、
  空白が間にあるディレクティブ、後ろに文字が続くディレクティブは、
  そこでは文です。
  コメント行は、コメントを含む行です（`%% d`、`  %% d`、`%%{y}%% %% e`）。
  空白だけの行は、空白、タブ、幅のある空白、U+2028、U+2029 だけの行です。
  U+0085 と U+180E は空白ではなく、それを含む行は文です。
  コメント行の前にある行は、空白、ディレクティブ、コメントだけを含むときは、
  その並び方によらずコメント行とともに取り除かれます。
  空行、空白だけの行、ディレクティブの行、字下げのあるディレクティブ、
  後ろに空白が続くディレクティブ、空白が間にあるディレクティブ（`%%{y}%%`、
  空白 2 つ、`%%{z}%%`）は取り除かれ、文字、U+0085、U+180E、
  コメントとディレクティブの外の `;` を含む行は文です。
- テキストがディレクティブの前にあり、
  幅のある空白がディレクティブの間にあるときは、
  最後のディレクティブの後に何が続いても、行を書かれたままにします。
- テキストがディレクティブの前にあり、
  最後のディレクティブの後に幅のある空白があるときは、
  その前に空白やタブがあっても、その後に何が続いても、行を書かれたままにします。
  テキストの中にディレクティブのある題も、書かれたままです。

最後のディレクティブの後にコメントが続き、
テキストとコメントの間に U+2028 も U+2029 もなく、
項目 1 の前に挙げた除外条件に当たらず、
項目 7 と 8 のどちらにも当たらないときは、
それぞれのディレクティブの前とコメントの前の空白とタブの連なりを、
空白 1 つで印字します。
コメントの中に `;` があっても同じです。
（[同じに描かれるキーワードの後のテキスト
](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が行末に空白を残さないのと同じく、行末の空白を除きます（項目 1）。

テキストの前にも中にもディレクティブがない題で、
テキストの中に U+2028 か U+2029 があるものと、値がディレクティブだけの行では、
項目 1 の前に挙げた除外条件に当たらないとき、まず行末の空白とタブを除き、
残った行で印字の仕方を決めます。
項目 6 が分けると述べる行は分けます。
それ以外で次の行は、
ディレクティブに接するコメントの前に空白を 1 つ置くほかは書かれたままにし、
項目 3 と 5 は適用しません。

[fixture: title/title-of-directives-only]
[test: a U+2028 inside a title or accessibility line that one directive ends]

- テキストの中に U+2028 か U+2029 がある行。
  それに、ディレクティブだけの行で、最初のディレクティブの前に、
  U+2028 も U+2029 もなく幅のある空白があるか、
  U+2028 か U+2029 があって最後のディレクティブにコメントが続くもののうち、
  最初のディレクティブより後の、ディレクティブとコメントの外に、
  空白かタブか幅のある空白があるもの。

  [test: a U+2028 inside a title or accessibility line that two spaced directives end]
  [test: U+2028 before two spaced directives of a title or accessibility line]
  [test: a no-break space before two spaced directives of a title or accessibility line]
  [test: wide spaces after the first directive that ends a title or accessibility text with a U+2028]
  [test: wide spaces before and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title or accessibility line]

- それ以外のディレクティブだけの行のうち、2 つのディレクティブの間か、
  最後のディレクティブとコメントの間に空白かタブがあり、
  最初のディレクティブより後の、ディレクティブとコメントの外に、
  幅のある空白がないもの。

  [fixture: title/title-of-directives-only]
  [test: a wide space in the comment of a title or accessibility line of directives only]

最初のディレクティブの前に U+2028 か U+2029 があり、コメントのない、
ディレクティブだけの行では、
これらの文字を含む空白の連なりをそれぞれ空白 1 つにし、行末の空白を除き、
ほかの連なりは残します。
`title`、空白、U+2028、`%%{x}%%`、空白 2 つ、`%%{y}%%` は、`title %%{x}%%`、
空白 2 つ、`%%{y}%%` に印字します。
mermaid.js はそのような行の題を描かないため、
その文字を空白に替えても描画は同じです。

[test: U+2028 before two spaced directives of a title or accessibility line]

最初のディレクティブの前に幅のある空白も U+2028 も U+2029 もなく、それより後の、
ディレクティブとコメントの外に幅のある空白がある、ディレクティブだけの行は、
その幅のある空白から後を、
ディレクティブに接するコメントの前に空白を 1 つ置くほかは、
書かれたままにします。
そのような行で `title` の後に空白かタブが 2 つ以上あれば、
その幅のある空白より前にある各ディレクティブの前に、
前のディレクティブに接して書かれていても、空白を 1 つ置き、
そのうち最後のディレクティブと幅のある空白の間の空白とタブは空白 1 つにします。

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or accessibility line]
[test: spaces after a wide space between the directives of a title or accessibility line]
[test: a comment that touches a directive after a wide space of a title or accessibility line]
[test: one space after the keyword before a wide space between the directives of a title or accessibility line]

それ以外の行は、ほかの項目が、
ほかのテキストの行を印字するのと同じに印字するので、
ディレクティブの前の空白とタブの連なり（キーワードの後のものも）はそれぞれ空白 1
つになります。

[fixture: title/title-of-directives-only]

行に U+2028 も U+2029 もないとき、
行そのもののコメントの中の `;` は行を変えないので、`;` がそこだけにある行は、
題と次の文の間の行のコメントの中に `;` がある場合を除き、
項目 1 の前に挙げた除外条件に当たりません。

題のテキストが、キーワードの後の空白 1 つかタブ 1 つの後で、ディレクティブか、
互いに接するディレクティブで始まり、行のそれ以外の部分にディレクティブ、
コメント、`;`、幅のある空白、U+2028、U+2029 がなく、
閉じていないディレクティブが U+2028、U+2029 を含まず、次の文までの間の行に、
コメントの中の `;` がないときは、
ディレクティブとそれ以外のテキストの間の空白とタブは、空白 1 つで印字し、
行末の空白とタブは除きます（`title %%{x}%%  T  ` は `title %%{x}%% T` に、
`title %%{x}%%%%{y}%%  T  ` は `title %%{x}%% %%{y}%% T` になります）。
ディレクティブは、キーワードとテキストの間のブロックコメントです。
Prettier は、2 つのものの間のブロックコメントの両側に空白を 1 つずつ印字します。
`x = a/* c */+b` は `x = a /* c */ + b;` と印字します。
mermaid.js はテキストを読む前にディレクティブを除き、
題をその先頭の空白なしで描きます。
詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください。

[fixture: title/title-directives-end-blanks-dropped]
[fixture: title/title-directives-end-tabs-dropped]
[fixture: title/title-directives-in-the-text-kept]
[fixture: title/title-directives-end-before-comment-line-and-empty-line]
[fixture: title/title-directives-then-comment]
[fixture: title/title-directives-end-at-the-end-of-the-text]
[corpus fixture: architecture/directive-fields]
[test: a no-break space after the last directive of a title of an architecture diagram]
[test: U+3000 after the last directive of a title of an architecture diagram]
[test: U+2028 after the last directive of a title of an architecture diagram]
[test: U+2029 after the last directive of a title of an architecture diagram]
[test: a space and a no-break space after the last directive of a title of an architecture diagram]
[test: a no-break space after the last of two directives of a title of an architecture diagram]
[test: a no-break space before the directive that ends a title of an architecture diagram]
[test: U+3000 before the directive that ends a title of an architecture diagram]
[test: a space, a no-break space, and a space before the directive that ends a title of an architecture diagram]
[test: a no-break space before two directives that touch and end a title of an architecture diagram]
[test: a no-break space before a directive that a comment touches in a title of an architecture diagram]
[test: U+2028 before the directive that ends a title of an architecture diagram]
[test: U+2029 before the directive that ends a title of an architecture diagram]
[test: a no-break space before a directive that a space and another directive follow in a title of an architecture diagram]
[test: U+3000 before a directive that a space and a comment follow in a title of an architecture diagram]
[test: a tab and a no-break space after the last directive of a title of an architecture diagram]
[test: U+3000 before a directive that a comment touches in a title of an architecture diagram]
[test: U+3000 before two directives that touch and end a title of an architecture diagram]
[test: U+3000 before a directive that a space and another directive follow in a title of an architecture diagram]
[test: a no-break space before a directive that a space and a comment follow in a title of an architecture diagram]
[test: a no-break space between two directives that end a title of an architecture diagram]
[test: U+3000 between two directives that end a title of an architecture diagram]
[test: a no-break space between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+3000 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2028 before two directives that touch and end a title of an architecture diagram]
[test: U+2029 before two directives that touch and end a title of an architecture diagram]
[test: U+2028 before the last directive, a space and a tab after it, in a title of an architecture diagram]
[test: U+2029 before the last directive, a space and a tab after it, in a title of an architecture diagram]
[test: U+2028 before a directive that a space and another directive follow in a title of an architecture diagram]
[test: U+2029 before a directive that a space and another directive follow in a title of an architecture diagram]
[test: U+2028 between two directives that end a title of an architecture diagram]
[test: U+2029 between two directives that end a title of an architecture diagram]
[test: U+2028 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2029 between two directives, spaces after the last, in a title of an architecture diagram]
[test: a space, a tab, and a no-break space after the last directive of a title of an architecture diagram]
[test: a space, a tab, and U+3000 after the last directive of a title of an architecture diagram]
[test: a space, a tab, and U+2028 after the last directive of a title of an architecture diagram]
[test: a space, a tab, and U+2029 after the last directive of a title of an architecture diagram]
[test: a semicolon before the directive of a title of an architecture diagram, spaces after it]
[test: a semicolon and spaces before the directive that ends a title of an architecture diagram]
[test: a semicolon after the last directive of a title of an architecture diagram, spaces around it]
[test: a semicolon before the directive of a title of an architecture diagram, a tab after it]
[test: a semicolon and a no-break space before the directive of a title of an architecture diagram, spaces after it]
[test: a semicolon and a no-break space before the directive that ends a title of an architecture diagram]
[test: a semicolon touching the last directive of a title of an architecture diagram]
[test: U+000B before the directive that ends a title of an architecture diagram]
[test: U+000C before the directive that ends a title of an architecture diagram]
[test: U+1680 before the directive that ends a title of an architecture diagram]
[test: U+2000 before the directive that ends a title of an architecture diagram]
[test: U+2001 before the directive that ends a title of an architecture diagram]
[test: U+2002 before the directive that ends a title of an architecture diagram]
[test: U+2003 before the directive that ends a title of an architecture diagram]
[test: U+2004 before the directive that ends a title of an architecture diagram]
[test: U+2005 before the directive that ends a title of an architecture diagram]
[test: U+2006 before the directive that ends a title of an architecture diagram]
[test: U+2007 before the directive that ends a title of an architecture diagram]
[test: U+2008 before the directive that ends a title of an architecture diagram]
[test: U+2009 before the directive that ends a title of an architecture diagram]
[test: U+200A before the directive that ends a title of an architecture diagram]
[test: U+202F before the directive that ends a title of an architecture diagram]
[test: U+205F before the directive that ends a title of an architecture diagram]
[test: U+FEFF before the directive that ends a title of an architecture diagram]
[test: U+000B before two directives that touch and end a title of an architecture diagram]
[test: U+000B before a directive that a comment touches in a title of an architecture diagram]
[test: U+000B between two directives that end a title of an architecture diagram]
[test: U+000B after the last directive of a title of an architecture diagram]
[test: a semicolon and U+000B before the directive that ends a title of an architecture diagram]
[test: U+000C before two directives that touch and end a title of an architecture diagram]
[test: U+000C before a directive that a comment touches in a title of an architecture diagram]
[test: U+000C between two directives that end a title of an architecture diagram]
[test: U+000C after the last directive of a title of an architecture diagram]
[test: a semicolon and U+000C before the directive that ends a title of an architecture diagram]
[test: U+1680 before two directives that touch and end a title of an architecture diagram]
[test: U+1680 before a directive that a comment touches in a title of an architecture diagram]
[test: U+1680 between two directives that end a title of an architecture diagram]
[test: U+1680 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+1680 before the directive that ends a title of an architecture diagram]
[test: U+2000 before two directives that touch and end a title of an architecture diagram]
[test: U+2000 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2000 between two directives that end a title of an architecture diagram]
[test: U+2000 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2000 before the directive that ends a title of an architecture diagram]
[test: U+2001 before two directives that touch and end a title of an architecture diagram]
[test: U+2001 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2001 between two directives that end a title of an architecture diagram]
[test: U+2001 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2001 before the directive that ends a title of an architecture diagram]
[test: U+2002 before two directives that touch and end a title of an architecture diagram]
[test: U+2002 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2002 between two directives that end a title of an architecture diagram]
[test: U+2002 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2002 before the directive that ends a title of an architecture diagram]
[test: U+2003 before two directives that touch and end a title of an architecture diagram]
[test: U+2003 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2003 between two directives that end a title of an architecture diagram]
[test: U+2003 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2003 before the directive that ends a title of an architecture diagram]
[test: U+2004 before two directives that touch and end a title of an architecture diagram]
[test: U+2004 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2004 between two directives that end a title of an architecture diagram]
[test: U+2004 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2004 before the directive that ends a title of an architecture diagram]
[test: U+2005 before two directives that touch and end a title of an architecture diagram]
[test: U+2005 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2005 between two directives that end a title of an architecture diagram]
[test: U+2005 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2005 before the directive that ends a title of an architecture diagram]
[test: U+2006 before two directives that touch and end a title of an architecture diagram]
[test: U+2006 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2006 between two directives that end a title of an architecture diagram]
[test: U+2006 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2006 before the directive that ends a title of an architecture diagram]
[test: U+2007 before two directives that touch and end a title of an architecture diagram]
[test: U+2007 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2007 between two directives that end a title of an architecture diagram]
[test: U+2007 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2007 before the directive that ends a title of an architecture diagram]
[test: U+2008 before two directives that touch and end a title of an architecture diagram]
[test: U+2008 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2008 between two directives that end a title of an architecture diagram]
[test: U+2008 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2008 before the directive that ends a title of an architecture diagram]
[test: U+2009 before two directives that touch and end a title of an architecture diagram]
[test: U+2009 before a directive that a comment touches in a title of an architecture diagram]
[test: U+2009 between two directives that end a title of an architecture diagram]
[test: U+2009 after the last directive of a title of an architecture diagram]
[test: a semicolon and U+2009 before the directive that ends a title of an architecture diagram]
[test: U+200A before two directives that touch and end a title of an architecture diagram]
[test: U+200A before a directive that a comment touches in a title of an architecture diagram]
[test: U+200A between two directives that end a title of an architecture diagram]
[test: U+200A after the last directive of a title of an architecture diagram]
[test: a semicolon and U+200A before the directive that ends a title of an architecture diagram]
[test: U+202F before two directives that touch and end a title of an architecture diagram]
[test: U+202F before a directive that a comment touches in a title of an architecture diagram]
[test: U+202F between two directives that end a title of an architecture diagram]
[test: U+202F after the last directive of a title of an architecture diagram]
[test: a semicolon and U+202F before the directive that ends a title of an architecture diagram]
[test: U+205F before two directives that touch and end a title of an architecture diagram]
[test: U+205F before a directive that a comment touches in a title of an architecture diagram]
[test: U+205F between two directives that end a title of an architecture diagram]
[test: U+205F after the last directive of a title of an architecture diagram]
[test: a semicolon and U+205F before the directive that ends a title of an architecture diagram]
[test: a semicolon and U+3000 before the directive that ends a title of an architecture diagram]
[test: U+FEFF before two directives that touch and end a title of an architecture diagram]
[test: U+FEFF before a directive that a comment touches in a title of an architecture diagram]
[test: U+FEFF between two directives that end a title of an architecture diagram]
[test: U+FEFF after the last directive of a title of an architecture diagram]
[test: a semicolon and U+FEFF before the directive that ends a title of an architecture diagram]
[test: a semicolon and U+2028 before the directive that ends a title of an architecture diagram]
[test: a semicolon and U+2029 before the directive that ends a title of an architecture diagram]
[test: a semicolon and a tab before the directive that ends a title of an architecture diagram]
[test: a semicolon that the line rule ignores and spaces before the directive that ends a title of an architecture diagram]
[test: a semicolon that the line rule ignores before the directive of a title of an architecture diagram, spaces after it]
[test: a semicolon before the directive of a title of an architecture diagram, a space and a comment after it]
[test: a semicolon and spaces before a directive that a comment touches in a title of an architecture diagram]
[test: a comment that ends with a semicolon after the last directive of a title of an architecture diagram]
[test: a comment that has a space before its semicolon after the last directive of a title of an architecture diagram]
[test: a comment that starts with a semicolon after the last directive of a title of an architecture diagram]
[test: a semicolon inside the directive that ends a title, spaces after it, of an architecture diagram]
[test: a semicolon inside the directive that ends a title, spaces and a comment after it, of an architecture diagram]
[test: a semicolon inside the directive that ends a title, a space and a comment after it, of an architecture diagram]
[test: a semicolon inside the last of two directives that end a title, spaces after it, of an architecture diagram]
[test: a semicolon inside the first of two directives that end a title, spaces between them, of an architecture diagram]
[test: a semicolon inside the first of two directives that end a title, a space between them, of an architecture diagram]
[test: a semicolon inside the only directive that ends a title, spaces before it, of an architecture diagram]
[test: a semicolon inside the last of two directives that end a title, spaces before both, of an architecture diagram]
[test: a semicolon inside a directive that a comment touches in a title, spaces before the directive, of an architecture diagram]
[test: a semicolon inside the first of two directives that touch in a title, spaces before them, of an architecture diagram]
[test: a semicolon inside the directive that ends a title, a no-break space before it, of an architecture diagram]
[test: a semicolon inside the directive that ends a title, U+2028 before it, of an architecture diagram]
[test: a semicolon in the text, two directives with spaces between them, a title, of an architecture diagram]
[test: a semicolon in the text, two directives with a space between them, a title, of an architecture diagram]
[test: a semicolon and a space before two directives with spaces between them, a title, of an architecture diagram]
[test: a semicolon in the text, two directives with a tab between them, a title, of an architecture diagram]
[test: a semicolon in the text, two directives that touch, spaces before them, a title, of an architecture diagram]
[test: a semicolon that touches two directives in a title, of an architecture diagram]
[test: a semicolon that touches the second of two directives in a title, of an architecture diagram]
[test: a semicolon that touches the first of two directives in a title, of an architecture diagram]
[test: a semicolon between two directives in a title, spaces around it, of an architecture diagram]
[test: a semicolon touching the last of two directives in a title, of an architecture diagram]
[test: a semicolon after the last of two directives in a title, spaces around it and a comment after it, of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, spaces and a directive after them, in a title of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, a directive and spaces after them, in a title of an architecture diagram]
[test: released output that the document does not state: a second semicolon touching the semicolon that the line rule ignores, a directive touching them, in a title of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, a directive that a comment touches, in a title of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, a directive and a space and a comment, in a title of an architecture diagram]
[test: spaces and a second semicolon after the semicolon that the line rule ignores, a directive after them, in a title of an architecture diagram]
[test: a space and a second semicolon after the semicolon that the line rule ignores, a directive after them, in a title of an architecture diagram]
[test: a tab and a second semicolon after the semicolon that the line rule ignores, a directive after them, in a title of an architecture diagram]
[test: a no-break space and a second semicolon after the semicolon that the line rule ignores, a directive after them, in a title of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, a no-break space and a directive after them, in a title of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, U+2028 and a directive after them, in a title of an architecture diagram]
[test: two semicolons after the semicolon that the line rule ignores, a directive after them, in a title of an architecture diagram]
[test: U+2028 and a directive after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: U+2029 and a directive after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: U+2028, a directive and spaces after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: two semicolons that the line rule does not ignore, spaces and a directive after them, in a title of an architecture diagram]
[test: released output that the document does not state: text and a semicolon after the semicolon that the line rule does not ignore, spaces and a directive after them, in a title of an architecture diagram]
[test: a tab and a directive after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: a no-break space and a directive after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: released output that the document does not state: spaces and a directive that a comment touches after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: spaces and two directives with spaces between them after the semicolon that the line rule ignores, in a title of an architecture diagram]
[test: a semicolon at the end of a title with whitespace around its text, of an architecture diagram]
[test: a semicolon in the text of a title, spaces and a directive after it, of an architecture diagram]
[test: spaces around a semicolon in the text of a title, a directive after it, of an architecture diagram]
[test: U+000B between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+000B after the last directive and spaces of a title of an architecture diagram]
[test: U+000C between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+000C after the last directive and spaces of a title of an architecture diagram]
[test: a no-break space after the last directive and spaces of a title of an architecture diagram]
[test: U+1680 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+1680 after the last directive and spaces of a title of an architecture diagram]
[test: U+2000 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2000 after the last directive and spaces of a title of an architecture diagram]
[test: U+2001 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2001 after the last directive and spaces of a title of an architecture diagram]
[test: U+2002 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2002 after the last directive and spaces of a title of an architecture diagram]
[test: U+2003 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2003 after the last directive and spaces of a title of an architecture diagram]
[test: U+2004 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2004 after the last directive and spaces of a title of an architecture diagram]
[test: U+2005 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2005 after the last directive and spaces of a title of an architecture diagram]
[test: U+2006 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2006 after the last directive and spaces of a title of an architecture diagram]
[test: U+2007 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2007 after the last directive and spaces of a title of an architecture diagram]
[test: U+2008 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2008 after the last directive and spaces of a title of an architecture diagram]
[test: U+2009 between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+2009 after the last directive and spaces of a title of an architecture diagram]
[test: U+200A between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+200A after the last directive and spaces of a title of an architecture diagram]
[test: U+202F between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+202F after the last directive and spaces of a title of an architecture diagram]
[test: U+205F between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+205F after the last directive and spaces of a title of an architecture diagram]
[test: U+3000 after the last directive and spaces of a title of an architecture diagram]
[test: U+FEFF between two directives, spaces after the last, in a title of an architecture diagram]
[test: U+FEFF after the last directive and spaces of a title of an architecture diagram]
[test: U+2028 after the last directive and spaces of a title of an architecture diagram]
[test: U+2029 after the last directive and spaces of a title of an architecture diagram]
[test: a no-break space between two directives, a comment touching the last, in a title of an architecture diagram]
[test: a no-break space between two directives, a space and a comment after the last, in a title of an architecture diagram]
[test: a no-break space between two directives, spaces and a comment after the last, in a title of an architecture diagram]
[test: a no-break space after the last directive, a comment touching it, in a title of an architecture diagram]
[test: a no-break space after the last directive, spaces and a comment after it, in a title of an architecture diagram]
[test: a no-break space after the last directive and spaces, spaces and a comment after it, in a title of an architecture diagram]
[test: a no-break space after the last directive and a tab, spaces and a comment after it, in a title of an architecture diagram]
[test: U+2003 between two directives, a comment touching the last, in a title of an architecture diagram]
[test: U+2003 between two directives, a space and a comment after the last, in a title of an architecture diagram]
[test: U+2003 between two directives, spaces and a comment after the last, in a title of an architecture diagram]
[test: U+2003 after the last directive, a comment touching it, in a title of an architecture diagram]
[test: U+2003 after the last directive, spaces and a comment after it, in a title of an architecture diagram]
[test: U+2003 after the last directive and spaces, spaces and a comment after it, in a title of an architecture diagram]
[test: U+2003 after the last directive and a tab, spaces and a comment after it, in a title of an architecture diagram]
[test: a semicolon in the text, a no-break space between two directives, in a title of an architecture diagram]
[test: a semicolon in the text, a no-break space after the last directive, in a title of an architecture diagram]
[test: a semicolon inside the directive, a no-break space after it, in a title of an architecture diagram]
[test: U+000B between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+000C between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+1680 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2001 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2002 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2003 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2004 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2005 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2006 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2007 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2008 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+2009 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+200A between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+202F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+205F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+3000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+FEFF between a semicolon that the line rule ignores and a second semicolon, a directive after them, in a title of an architecture diagram]
[test: U+000B before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+000B before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+000B before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+000C before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+000C before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+000C before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: a no-break space before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+1680 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+1680 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+1680 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2000 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2000 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2000 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2001 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2001 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2001 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2002 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2002 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2002 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2003 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2003 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2003 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2004 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2004 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2004 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2005 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2005 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2005 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2006 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2006 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2006 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2007 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2007 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2007 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2008 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2008 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2008 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+2009 before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2009 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2009 before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+200A before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+200A before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+200A before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+202F before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+202F before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+202F before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+205F before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+205F before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+205F before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: U+3000 before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+FEFF before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+FEFF before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+FEFF before a directive that spaces and a comment follow in a title of an architecture diagram]
[test: a run before the directive after a U+2028 inside the text of a title of an architecture diagram]
[test: spaces after the directive after a U+2028 inside the text of a title of an architecture diagram]
[test: spaces after the directive after a U+2029 inside the text of a title of an architecture diagram]
[test: spaces between two directives after a U+2028 inside the text of a title of an architecture diagram]
[test: a tab after the directive after a U+2028 inside the text of a title of an architecture diagram]
[test: a run before two directives that touch after a U+2028 inside the text of a title of an architecture diagram]
[test: U+000B and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+000C and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: a no-break space and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+1680 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2000 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2001 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2002 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2003 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2004 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2005 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2006 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2007 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2008 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+2009 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+200A and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+202F and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+205F and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+3000 and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: U+FEFF and spaces before the first of two directives that spaces separate, in a title of an architecture diagram]
[test: a no-break space and a tab before the first of two directives that a space separates, in a title of an architecture diagram]
[test: a no-break space before the first of two directives that a tab separates, in a title of an architecture diagram]
[test: U+2003 and a tab before the first of two directives that a space separates, in a title of an architecture diagram]
[test: U+2003 before the first of two directives that a tab separates, in a title of an architecture diagram]
[test: U+2028 before the first of two directives that a tab separates, in a title of an architecture diagram]
[test: U+2029 before the first of two directives that a tab separates, in a title of an architecture diagram]
[test: a U+2028 inside the directive that ends a title, spaces before it, of an architecture diagram]
[test: a U+2028 inside the directive that ends a title, spaces after it, of an architecture diagram]
[test: a U+2029 inside the directive that ends a title, spaces before it, of an architecture diagram]
[test: a U+2029 inside the directive that ends a title, spaces after it, of an architecture diagram]
[test: a line break inside the directive that ends a title, spaces before it, of an architecture diagram]
[test: a line break inside the directive that ends a title, spaces after it, of an architecture diagram]
[test: a U+2028 inside the first of two directives that spaces separate, in a title of an architecture diagram]
[test: a U+2028 inside the last of two directives, spaces before both, in a title of an architecture diagram]
[test: a U+2028 inside the first of two directives that touch, spaces before them, in a title of an architecture diagram]
[test: a U+2028 inside the directive that ends a title, a no-break space before it, of an architecture diagram]
[test: a U+2028 inside a directive that a comment touches in a title, spaces before it, of an architecture diagram]
[test: a U+2028 inside a directive that spaces and a comment follow in a title, of an architecture diagram]
[test: a line break inside the first of two directives that spaces separate, in a title of an architecture diagram]
[test: a line break inside the last of two directives, spaces before both, in a title of an architecture diagram]
[test: a line break inside the first of two directives that touch, spaces before them, in a title of an architecture diagram]
[test: a line break inside the directive that ends a title, a no-break space before it, of an architecture diagram]
[test: a line break inside a directive that a comment touches in a title, spaces before it, of an architecture diagram]
[test: a line break inside a directive that spaces and a comment follow in a title, of an architecture diagram]
[test: a tab between the keyword and the directive of a title of directives only of an architecture diagram]
[test: spaces between the keyword and the directive of a title of directives only of an architecture diagram]
[test: spaces after the directive of a title of directives only of an architecture diagram]
[test: spaces on both sides of the directive of a title of directives only of an architecture diagram]
[test: two directives that spaces separate, a title of directives only of an architecture diagram]
[test: two directives that touch, spaces before them, a title of directives only of an architecture diagram]
[test: a comment that touches the directive of a title of directives only of an architecture diagram]
[test: a space and a comment after the directive of a title of directives only of an architecture diagram]
[test: a wide space before two directives that spaces separate, one space before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, a tab before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, U+2028 before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, U+2029 before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, a no-break space between the two directives, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, U+2028 between the two directives, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, U+2029 between the two directives, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, a comment touching the last directive, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, a value of directives only, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, one space before the first directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a tab before the first directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, one space after the last directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a tab after the last directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a no-break space after the last directive, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a second directive touching the first, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a second directive after a space, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, a value of directives only, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, one space before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, a tab before the first directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, one space after the last directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, a tab after the last directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, a no-break space after the last directive, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, one space before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, one space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a run of spaces after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a tab after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a no-break space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, U+2028 after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, U+2029 after the last directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, one space before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, U+2029 before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, one space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, a tab after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, a no-break space after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, U+2028 after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, U+2029 after the last directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, a second directive after a space, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, a no-break space between the two directives, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, U+2028 between the two directives, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, U+2029 between the two directives, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, one space before the first directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a tab before the first directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, U+2028 before the first directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, U+2029 before the first directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, one space after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a tab after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a no-break space after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, U+2028 after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, U+2029 after the last directive, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a second directive after a space, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, a value of directives only, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, one space before the first directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a tab before the first directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, U+2028 before the first directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, U+2029 before the first directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, one space after the last directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a tab after the last directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a no-break space after the last directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, U+2028 after the last directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, U+2029 after the last directive, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a second directive after a space, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, one space before the first directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a no-break space before the first directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, U+2028 before the first directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, U+2029 before the first directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, one space after the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a tab after the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a no-break space after the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, U+2028 after the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, U+2029 after the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a second directive touching the first, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a second directive after a space, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a comment touching the last directive, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, a value of directives only, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, a tab before the first directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, one space after the last directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, a tab after the last directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, a no-break space after the last directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, U+2028 after the last directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, U+2029 after the last directive, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, a second directive touching the first, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, a second directive after a space, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, one space before the first directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a tab before the first directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a no-break space before the first directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, U+2028 before the first directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, U+2029 before the first directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, one space after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a tab after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a no-break space after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, U+2028 after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, U+2029 after the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a second directive touching the first, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a second directive after a space, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a comment touching the last directive, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, a value of directives only, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, one space before the first directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, one space after the last directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, U+2028 after the last directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, U+2029 after the last directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, a tab before the first directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, a no-break space before the first directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, U+2028 before the first directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, U+2029 before the first directive, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, a tab between the two directives, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, U+2028 between the two directives, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, U+2029 between the two directives, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, a comment touching the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, one space before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a tab before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a no-break space before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, U+2028 before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, U+2029 before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, one space after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a run of spaces after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a tab after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a no-break space after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, U+2028 after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, U+2029 after the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, one directive only, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a comment touching the last directive, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, a value of directives only, in a title of an architecture diagram]
[test: a `;` after the last directive, one space before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a tab before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a no-break space before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, U+2028 before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, U+2029 before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` after the last directive, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` after the last directive, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` after the last directive, a second directive touching the first, in a title of an architecture diagram]
[test: a `;` after the last directive, a second directive after a space, in a title of an architecture diagram]
[test: a `;` after the last directive, a comment touching the last directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, one space before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a no-break space before the first directive, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, one space before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a tab before the first directive, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a value of directives only, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, one space before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a tab before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a no-break space before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, U+2029 before the first directive, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a second directive touching the first, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a second directive after a space, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, no comment, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, a value of directives only, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, one space before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, a run of spaces before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, a tab before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, a no-break space before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, U+2029 before the first directive, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the first directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the last directive holds a line break inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the first directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the last directive holds a `;` inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the first directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the last directive holds a U+2028 inside, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, no comment, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, a value of directives only, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, one space after the last directive, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a tab after the last directive, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, no comment, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, one space between the two directives, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a run of spaces between the two directives, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a tab between the two directives, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a no-break space between the two directives, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, no comment, in a title of an architecture diagram]
[test: a directive, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a space, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a tab, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a no-break space, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+3000, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a vertical tab, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a form feed, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+2028, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+2029, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a space, U+2028, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+2028, a space, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a space, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a tab, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a no-break space, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, U+3000, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, U+2028, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, U+2029, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a space, U+2028, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a space, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a tab, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a no-break space, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, U+3000, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a vertical tab, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, U+2028, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, U+2029, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a space, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a tab, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a no-break space, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, two spaces, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a comment, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a space, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a comment, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a comment, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a tab, a comment, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, two spaces, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a directive, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a directive, a `;`, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a `;`, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a directive, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a directive, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, two spaces, a directive, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a directive, a `;`, in a title of directives only of an architecture diagram]
[test: a `;`, a directive, in a title of directives only of an architecture diagram]
[test: a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, two spaces, a `;`, two spaces, in a title of directives only of an architecture diagram]
[test: a `;` in the comment after the last directive, two spaces around the `;` between two directives, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a no-break space, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a no-break space, a `;`, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, U+2028, a `;`, a directive, in a title of directives only of an architecture diagram]
[test: a directive, two spaces, a `;`, two spaces, a no-break space, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, a `;`, a no-break space, a `;`, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: a directive, U+2028, a `;`, two spaces, a `;`, two spaces, a directive, in a title of directives only of an architecture diagram]
[test: two U+2028 before the directive that ends a title, of an architecture diagram]
[test: two U+2029 before the directive that ends a title, of an architecture diagram]
[test: U+2028 and U+2029 before the directive that ends a title, of an architecture diagram]
[test: two U+2028 before the directive that ends a title, spaces after it, of an architecture diagram]
[test: U+2029 and U+2028 before the directive that ends a title, spaces after it, of an architecture diagram]
[test: two U+2028 before two directives that touch and end a title, of an architecture diagram]
[test: two U+2028 before a directive that a space and another directive follow in a title, of an architecture diagram]
[test: a U+2028 inside the directive that ends a title, spaces before it, a comment after two spaces, of an architecture diagram]
[test: a U+2028 inside the directive of a title of directives only, spaces before and after it, of an architecture diagram]
[test: a directive that starts the text of a title, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a directive that starts the text of a title, a space and a text after it, of an architecture diagram]
[test: two directives that touch and start the text of a title, two spaces and a text after them, spaces at the end, of an architecture diagram]
[test: two directives that touch and start the text of a title, a tab and a text after them, of an architecture diagram]
[test: a directive that starts the text of a title, a text with a run of spaces inside it, spaces at the end, of an architecture diagram]
[test: a directive that starts the text of a title, a text with a tab inside it, a tab at the end, of an architecture diagram]
[test: two spaces before the directive that starts the text of a title, of an architecture diagram]
[test: two directives with spaces between them that start the text of a title, of an architecture diagram]
[test: a directive that starts the text of a title and a directive that ends it, of an architecture diagram]
[test: a U+2028 inside the directive that starts the text of a title, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a line break inside the directive that starts the text of a title, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a `;` inside the directive that starts the text of a title, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a `;` at the end of a title, spaces after the keyword, of an architecture diagram]
[test: a `;` at the end of a title, a run of spaces inside the text, of an architecture diagram]
[test: a `;` at the end of a title, spaces after it, of an architecture diagram]
[test: a `;` after spaces at the end of a title, spaces after it, of an architecture diagram]
[test: a text after the `;` of a title, spaces at the end, of an architecture diagram]
[test: released output that the document does not state: a `;` inside the comment after the text of a title, spaces at the end, of an architecture diagram]
[test: a `;` at the end of a title, U+3000 after it, of an architecture diagram]
[test: released output that the document does not state: a U+2028 in the text of a title that ends with a `;`, of an architecture diagram]
[test: a comment after the text of a title, spaces before it, of an architecture diagram]
[test: a run of spaces inside the text of a title, of an architecture diagram]
[test: a run of tabs inside the text of a title, spaces at the end, of an architecture diagram]
[test: a run of spaces inside a quoted string in a title, of an architecture diagram]
[test: a run of spaces beside a directive inside the text of a title, of an architecture diagram]
[test: text after the `;` that the line rule ignores in a title, runs before and after it, of an architecture diagram]
[test: text touching the `;` that the line rule ignores in a title, a run before it, of an architecture diagram]
[test: text and a run after the `;` that the line rule ignores in a title, spaces at the end, of an architecture diagram]
[test: two touching `;` that the line rule reads in a title, a run before them, of an architecture diagram]
[test: two `;` with spaces between them that the line rule reads in a title, a run before them, of an architecture diagram]
[test: text after the last of two `;` that the line rule reads in a title, runs around them, of an architecture diagram]
[test: text after the `;` that the line rule ignores after classDef in a title, of an architecture diagram]
[test: nothing after the `;` that the line rule ignores in a title, runs before it, of an architecture diagram]
[test: a run inside the stretch of the line rule, nothing after the `;` in a title, spaces at the end, of an architecture diagram]
[test: released output that the document does not state: nothing after the last of two `;` that the line rule reads in a title, of an architecture diagram]
[test: a comment after the `;` that the line rule ignores in a title, of an architecture diagram]
[test: released output that the document does not state: a `;` inside the comment at the end of a title, a run and spaces at the end, of an architecture diagram]
[test: nothing after the `;` that the line rule ignores in a title, spaces at the end, of an architecture diagram]
[test: a run after the keyword of a title, nothing after the `;` that the line rule ignores, of an architecture diagram]
[test: the literal style without the trigger and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: the word Style with a capital and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: a tab after the `;` that the line rule ignores in a title, runs before it, of an architecture diagram]
[test: a classDef trigger with nothing after the `;` in a title, runs before it, of an architecture diagram]
[test: the literal classDef and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: the literal style inside a word and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: the word classdef in lower case and a `;` at the end of a title, spaces at the end, of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, the text ends, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, an empty line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, a line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, an empty line follows, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment touches, a line follows, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment touches, the text ends, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment touches, an empty line follows, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, a line follows, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, an empty line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a comment line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a line of whitespace follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a directive line follows, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a directive line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, an empty line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a directive line, an empty line, and a comment line follow, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, an empty line and a directive line follow, in a title of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a directive line follows and the text ends, in a title of an architecture diagram]
[test: U+2028 before two directives with spaces between them that a comment touches, the text ends, in a title of an architecture diagram]
[test: U+2028 before two directives with a tab between them that a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2029 before a directive that a comment touches, a directive line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a comment line follows, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a line of whitespace follows, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a directive line follows, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a directive line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, an empty line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a directive line, an empty line, and a comment line follow, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, an empty line and a directive line follow, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a directive line follows and the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, an empty line follows, in a title of an architecture diagram]
[test: U+2028 after the last directive, spaces and a comment after it, a line follows, in a title of an architecture diagram]
[test: U+2029 after the last directive, spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, a comment touching it, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, a comment touching it, a directive line follows, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a comment line follows, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a line of whitespace follows, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a directive line follows, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a directive line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, an empty line and a comment line follow, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a directive line, an empty line, and a comment line follow, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, an empty line and a directive line follow, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a directive line follows and the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, an empty line follows, in a title of an architecture diagram]
[test: U+2028 between two directives, spaces and a comment after it, a line follows, in a title of an architecture diagram]
[test: U+2029 between two directives, spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, a comment touching it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, a comment touching it, a directive line follows, in a title of an architecture diagram]
[test: U+2028 after the last directive and spaces, spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: a U+2028 inside the text, a directive, and a comment after spaces, in a title of an architecture diagram]
[test: a U+2028 inside the text, a directive that a comment touches, in a title of an architecture diagram]
[test: a wide space before two directives that spaces separate, the text ends, in a title of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the text ends, in a title of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the text ends, in a title of an architecture diagram]
[test: a U+2028 before two directives that touch, the text ends, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the text ends, in a title of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the text ends, in a title of an architecture diagram]
[test: a directive that holds a line break, spaces before it, the text ends, in a title of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, the text ends, in a title of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the text ends, in a title of an architecture diagram]
[test: a value of directives only, spaces after the directive, the text ends, in a title of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the text ends, in a title of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the text ends, in a title of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the text ends, in a title of an architecture diagram]
[test: a `;` between two directives, spaces around it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, the text ends, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, the text ends, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, the text ends, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, the text ends, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented comment line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented comment line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented comment line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented directive line follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and spaces follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, two directives that touch follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and a comment on a line follow, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a no-break space follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a tab follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented comment line follows, in a title of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the text ends, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the text ends, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, the text ends, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, the text ends, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a line of whitespace follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a directive line follows, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line and a statement follow, in a title of an architecture diagram]
[test: a line of a directive, two spaces before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of two spaces, a directive before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a tab, a directive before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, a tab before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a no-break space, a directive before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, a no-break space before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, two spaces, a directive before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, U+2028 before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a directive, a space, a comment before a comment line after a U+2028 before two directives, the text ends, in a title of an architecture diagram]
[test: a line of a tab before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a no-break space before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+3000 before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a vertical tab before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a form feed before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+2028 before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+2029 before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+0085 before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of U+180E before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment touches it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2029 between two directives and after the last, a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2029 between two directives and U+2028 after the last, a comment follows after a tab, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after a no-break space, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, a statement follows, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, an empty line and a statement follow, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, a directive line and a statement follow, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, a comment line and a statement follow, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, a comment line follows and the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, a directive line follows and the text ends, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives, between the second and the third, and after the third, a comment touches it, the text ends, in a title of an architecture diagram]
[test: U+2028 before the directives, between two directives, and after the last, a comment touches it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives of a title of directives only and after the last, a comment follows after spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, a no-break space and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, a no-break space and a comment after the last, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, U+3000 and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, U+3000 and a comment after the last, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, a space and a no-break space and a comment after it, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, a space and a no-break space and a comment after the last, the text ends, in a title of an architecture diagram]
[test: U+2028 after the last directive, a no-break space and a comment after it, a statement follows, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, two spaces after the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a tab after the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a no-break space after the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, U+3000 after the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, two spaces before the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a tab before the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a no-break space before the first, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2029 between two directives, two spaces after it, and U+2028 after the last, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives of a title of directives only, two spaces after it, and U+2028 after the last, a comment touches the last U+2028, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, two spaces after it, and U+2028 after the last, a comment touches the last U+2028, a statement follows, in a title of an architecture diagram]
[test: U+2028 between two directives, two spaces after it, a comment touches the last directive, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, two spaces after it, a comment follows the last directive after spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, a no-break space before the comment, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives, two spaces after it, a comment touches the last directive, a statement follows, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third, a comment follows the third after a space, the text ends, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third, a comment touches the third, the text ends, in a title of an architecture diagram]
[test: U+2029 between the first and the second of three directives and between the second and the third, a comment follows the third after two spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third, a comment follows the third after a space, a statement follows, in a title of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third of a title of directives only, a comment follows the third after a space, the text ends, in a title of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment line stands between the last U+2028 and a statement, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+2029 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+2029 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, a space and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, a space and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+2028 and a space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+2028 and a space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, a no-break space and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, a no-break space and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+2028 and a no-break space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+2028 and a no-break space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+2028, a space, and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+2028, a space, and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, two spaces and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, two spaces and U+2028 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, a no-break space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, a no-break space after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, touching the directive, U+3000 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces after the directive, U+3000 after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the last directive, U+2028 after it, a statement follows, in a title of an architecture diagram]
[test: a `;` after the last directive, two spaces and U+2028 after it, a statement follows, in a title of an architecture diagram]
[test: a `;` after the last directive, a no-break space after it, a statement follows, in a title of an architecture diagram]
[test: a `;`, two spaces, a `;`, and U+2028 after the last directive, the text ends, in a title of an architecture diagram]
[test: a line of a directive and a `;` before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a `;` and a comment before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a comment that holds a `;` before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a directive and a comment that holds a `;` before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a line of a directive that holds a `;` before a comment line after a U+2028 before a directive, the text ends, in a title of an architecture diagram]
[test: a `;` before the U+2028 between two directives, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: a `;` before the U+2028 between two directives, two spaces after the U+2028, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: a `;` between two directives, a U+2028 after the last directive, two spaces and a comment after it, the text ends, in a title of an architecture diagram]
[test: a `;` after the U+2028 between two directives, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: a `;` before the U+2028 between two directives, two spaces after the U+2028, a comment follows the last directive after two spaces, a statement follows, in a title of an architecture diagram]
[test: two U+2028 with two spaces on each side between two directives, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: two U+2029 between two directives, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: U+2028 and U+2029 between two directives, a comment follows the last directive after two spaces, the text ends, in a title of an architecture diagram]
[test: two U+2028 after the last directive, a comment touches the second, the text ends, in a title of an architecture diagram]
[test: U+2028 and U+2029 with two spaces on each side after the last directive, a comment follows the second after two spaces, the text ends, in a title of an architecture diagram]
[test: two U+2028 with two spaces on each side after a single directive, a comment follows after two spaces, the text ends, in a title of an architecture diagram]
[test: a `;` inside the comment after the last directive, two spaces before the comment, the text ends, in a title of an architecture diagram]
[test: a U+2028 between the text and a directive, a U+2028 between the directive and the comment, an empty line and a statement follow, in a title of an architecture diagram]
[test: a U+2028 after the last directive of a title of directives only, two spaces before and after it, a comment follows, the text ends, in a title of an architecture diagram]
[test: two U+2028 before a directive that a comment touches, an empty line and a statement follow, in a title of an architecture diagram]
[test: two U+2028 before a directive that a comment follows after spaces, an empty line and a statement follow, in a title of an architecture diagram]
[test: U+2029 and U+2028 before a directive that a comment touches, the text ends, in a title of an architecture diagram]
[test: two U+2028 before a directive that a comment touches, a comment line follows, in a title of an architecture diagram]
[test: two U+2028 before a directive that a comment touches, a line of whitespace follows, in a title of an architecture diagram]
[test: two U+2028 before a directive that a comment touches, a directive line follows, in a title of an architecture diagram]
[test: a comment after the last directive after two spaces, a comment line that holds a `;` and an empty line follow, a statement follows, in a title of an architecture diagram]
[test: a U+2028 before a directive that a comment follows after two spaces, a comment line that holds a `;` follows, a statement follows, in a title of an architecture diagram]
[test: a comment after the last directive after two spaces, a directive line that holds a `;` and an empty line follow, a statement follows, in a title of an architecture diagram]
[test: a directive that starts the text, two spaces and a text after it, spaces at the end, the text ends, in a title of an architecture diagram]
[test: two directives that touch and start the text, a text after them, spaces at the end, the text ends, in a title of an architecture diagram]
[test: a directive that starts the text, two spaces and a text after it, spaces at the end, a statement follows, in a title of an architecture diagram]
[test: a directive that starts the text, two spaces and a text after it, a statement whose label holds a `;` follows, in a title of an architecture diagram]

テキストの先頭のディレクティブは、
空白で 2 つ目のディレクティブと離れているときも、
`accTitle:` と `accDescr:` の行でも、2 つのものの間のブロックコメントと同じに、
後ろに空白を 1 つ置きます。
そこで変えるのはテキストまでの隙間だけです。
title とアクセシビリティの行は、行末の空白とタブを除きます。
mermaid.js の描画は同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は行末に空白を置きません。
`title %%{x}%%  %%{y}%%  T  ` は `title %%{x}%% %%{y}%% T` と印字します。
`accTitle: %%{x}%%  T  ` は `accTitle: %%{x}%% T` と印字します。

[fixture: title/title-directives-apart-then-text-space-added]
[fixture: accessibility-lines/acctitle-directive-before-text-end-blanks-dropped]

`title %%{x}%%  T  %% c` のコメントの前の隙間は空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにするためです。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: title/leading-directive-comment-gap]

[fixture: architecture/title/empty-next-statement]

[fixture: architecture/title/title-edge-trim]

[fixture: architecture/title/title-empty]

[fixture: architecture/title/title-next-global-gap]

[corpus fixture: architecture/common-title-next-statement]

[corpus fixture: architecture/common-title-comment-gap]

[corpus fixture: architecture/common-title-literal-quotes]

[corpus fixture: architecture/common-repeat-empty]

入力（エスケープ表記）:
`"architecture-beta\ntitle\n%% next\nservice next_title\ntitle \"unclosed\n"`

出力
([title/empty-next-statement-output.mmd](../tests/fixtures/architecture/title/empty-next-statement-output.mmd)):

```mmd
architecture-beta
  title
  %% next
  service next_title
  title "unclosed
```

### Accessibility lines

ディレクティブが U+2028 に接する `accDescr:` の行は、U+2028 を残します。
代わりに空白か改行を置くと、固定した版の mermaid.js では、
描く図が変わるからです。

共有の `accTitle: value` と `accDescr: value` を、下の段落と、
[ディレクティブが前にある題](#title)と、
[セミコロン](#semicolons)の節が述べるところを除いて使います。
コロンをキーワードに付け、両端の空白を除いた非空値の前は空白1個、
空ならコロンで終えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
コロンの脇の空白とタブの形を与えます。
これはキーのコロンです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 2 を参照してください。
そこの表に `accTitle: text` があります。
キーに接し、後ろに空白 1 個が付きます。
これにより外側の空白を統一します。
`accDescr` と `accTitle` の値の中の空白とタブの連なりは、
空白 1 つにして印字しますが、
`accTitle` の単独のタブはツールチップに出るので残します。

[fixture: architecture/accessibility-lines/acc-title-single-tab-kept] [fixture:
architecture/accessibility-lines/acc-title-declared-white-space-runs-collapsed]

（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
次行の文を取り込まず、コロン後の波括弧は行値のまま保ちます。
mermaid.js は次の行を独立した文として読むので、つなぐと、
その文が title や description に入り、その文が宣言するもの（ノード、グループ、
ジャンクション、エッジ）がなくなります。
値にテキストがあり、そのテキストの前にも中にもディレクティブがなく、
テキストの中に U+2028 も U+2029 もないとき、値の終わりのディレクティブは、
その前と後に何があるかで、次のように印字します。
ただし、[題の一覧](#title)の項目 1 の前に挙げた除外条件に当たる場合は除きます。
幅のある空白は、U+000B、U+000C、U+00A0、U+1680、U+2000 から U+200A、U+202F、
U+205F、U+3000、U+FEFF のどれかです。
ディレクティブの前に U+2028 か U+2029 があり、
最後のディレクティブの後にコメントが続くときは、
その除外条件に当たらない行を題の一覧の項目 6 と同じに印字し、
題の一覧の項目 6 が行を分けるときは、以下の項目はその行に当たりません。
コロンはキーワードに接するので、コロンの前の隙間は、
行を書かれたままにするときも、隙間なしで印字します。

- ディレクティブの前が空白とタブだけ、または何もなく、
  閉じていないディレクティブのどれも U+2028、U+2029 を含まず、
  最後のディレクティブの後が空白とタブだけのときは、
  それぞれのディレクティブの前に空白かタブがあれば空白 1 つを置き、
  行末の空白とタブの有無にかかわらず、
  最後のディレクティブの後の空白とタブを除いて印字します。
  題と同じく、最初のディレクティブより前のテキストの `;` は何も変えません。
  `accTitle: T;  %%{x}%%  %%{y}%%` は `accTitle: T; %%{x}%% %%{y}%%`
  と印字します。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
  Prettier は JavaScript の `x = 1  /* a */  /* b */  ` を、
  各コメントの前に空白 1 つを置き、行末の空白を残さずに印字します。

  [fixture: accessibility-lines/acc-title-semicolon-in-the-text-then-directives]

- ディレクティブの前に幅のある空白があり、ディレクティブが互いに接して、
  最後のディレクティブに行末かコメントが接するときは、その文字を、
  同じ連なりの残りとともに空白 1 つで印字します。
  U+2028 か U+2029 が前にあり、最後のディレクティブに行末が接するときも同じで、
  テキストと末尾のディレクティブの間に、見えない行や段落の境界を残しません。
- ディレクティブの前に幅のある空白があり、最初のディレクティブの後に、
  空白かタブと、別のディレクティブかコメントが続くときは、その文字は残り、
  その後ろからディレクティブかコメントまでの、空白とタブの連なりを、
  それぞれ空白 1 つで印字します。
- ディレクティブの前に U+2028 か U+2029 があり、
  最後のディレクティブにコメントが続かず、
  最初のディレクティブの後に空白かタブと別のディレクティブが続くときは、
  その文字を隣の空白とタブと合わせて空白 1 つにし、
  ほかのディレクティブの前の空白とタブの連なりも空白 1 つにし、
  最後のディレクティブの後の空白とタブは除きます。

  [test: a U+2028 before two directives that spaces separate, the text ends, in an accTitle line of an architecture diagram]
  [test: a U+2028 before two directives that spaces separate, the text ends, in an accDescr line of an architecture diagram]

- テキストがディレクティブの前にあり、
  幅のある空白がディレクティブの間にあるときは、
  最後のディレクティブの後に何が続いても、行を書かれたままにします。
- テキストがディレクティブの前にあり、
  最後のディレクティブの後に幅のある空白があるときは、
  その前に空白やタブがあっても、その後に何が続いても、行を書かれたままにします。
  テキストの中にディレクティブのある値も、書かれたままです。

最後のディレクティブの後にコメントが続き、
テキストとコメントの間に U+2028 も U+2029 もなく、
題の一覧の項目 1 の前に挙げた除外条件に当たらず、
項目 5 と 6 のどちらにも当たらないときは、
それぞれのディレクティブの前とコメントの前の空白とタブの連なりを、
空白 1 つで印字します。
コメントの中に `;` があっても同じです。
（[同じに描かれるキーワードの後のテキスト
](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が行末に空白を残さないのと同じく、行末の空白を除きます（項目 1）。

テキストの前にも中にもディレクティブがない accessibility の行で、
テキストの中に U+2028 か U+2029 があるものと、値がディレクティブだけの行では、
題の一覧の項目 1 の前に挙げた除外条件に当たらないとき、
まず行末の空白とタブを除き、残った行で印字の仕方を決めます。
題の一覧の項目 6 が分けると述べる行は分けます。
それ以外で次の行は、
ディレクティブに接するコメントの前に空白を 1 つ置くほかは書かれたままにし、
項目 3 と 4 は適用しません。

[fixture: accessibility-lines/acc-of-directives-only]
[test: a U+2028 inside a title or accessibility line that one directive ends]

- テキストの中に U+2028 か U+2029 がある行と、
  最初のディレクティブの前に幅のある空白か U+2028 か U+2029 がある、
  ディレクティブだけの行のうち、最初のディレクティブより後の、
  ディレクティブとコメントの外に、空白かタブか幅のある空白があるもの。

  [test: a U+2028 inside a title or accessibility line that two spaced directives end]
  [test: U+2028 before two spaced directives of a title or accessibility line]
  [test: a no-break space before two spaced directives of a title or accessibility line]
  [test: wide spaces after the first directive that ends a title or accessibility text with a U+2028]
  [test: wide spaces before and after a directive of a title or accessibility line of directives only]
  [test: a comment that touches the second of two spaced directives of a title or accessibility line]

- それ以外のディレクティブだけの行のうち、2 つのディレクティブの間か、
  最後のディレクティブとコメントの間に空白かタブがあり、
  最初のディレクティブより後の、ディレクティブとコメントの外に、
  幅のある空白がないもの。

  [fixture: accessibility-lines/acc-of-directives-only]
  [test: a wide space in the comment of a title or accessibility line of directives only]

最初のディレクティブの前に幅のある空白も U+2028 も U+2029 もなく、それより後の、
ディレクティブとコメントの外に幅のある空白がある、ディレクティブだけの行は、
その幅のある空白から後を、
ディレクティブに接するコメントの前に空白を 1 つ置くほかは、
書かれたままにします。
そのような行でコロンの後に空白かタブがあれば、
その幅のある空白より前にある各ディレクティブの前に、
前のディレクティブに接して書かれていても、空白を 1 つ置き、
そのうち最後のディレクティブと幅のある空白の間の空白とタブは空白 1 つにします。

[test: touching directives before a wide space of a title or accessibility line]
[test: spaces before a wide space after the directives of a title or accessibility line]
[test: spaces after a wide space between the directives of a title or accessibility line]
[test: a comment that touches a directive after a wide space of a title or accessibility line]
[test: one space after the keyword before a wide space between the directives of a title or accessibility line]

それ以外の行は、ほかの項目が、
ほかのテキストの行を印字するのと同じに印字するので、
ディレクティブの前の空白とタブの連なり（キーワードの後のものも）はそれぞれ空白 1
つになります。

[fixture: accessibility-lines/acc-of-directives-only]

行に U+2028 も U+2029 もないとき、
行そのもののコメントの中の `;` は行を変えないので、`;` がそこだけにある行は、
題と次の文の間の行のコメントの中に `;` がある場合を除き、
題の一覧の項目 1 の前に挙げた除外条件に当たりません。

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: accessibility-lines/acc-directives-end-tabs-dropped]
[fixture: accessibility-lines/acc-directives-in-the-text-kept]
[fixture: accessibility-lines/acc-directives-then-comment]
[fixture: accessibility-lines/acctitle-directives-end-at-the-end-of-the-text]
[fixture: accessibility-lines/accdescr-directives-end-at-the-end-of-the-text]
[fixture: accessibility-lines/acc-directives-end-before-comment-line-and-empty-line]
[fixture: architecture/accessibility-lines/a11y-empty-comment-gap]
[test: a no-break space after the last directive of an accTitle line of an architecture diagram]
[test: a no-break space before the directive that ends an accTitle line of an architecture diagram]
[test: a no-break space after the last directive of an accDescr line of an architecture diagram]
[test: a no-break space before the directive that ends an accDescr line of an architecture diagram]
[test: U+2028 before the directive that ends an accTitle line of an architecture diagram]
[test: a no-break space before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: the gap before the colon of an accTitle line with a no-break space after its last directive of an architecture diagram]
[test: U+3000 after the last directive of an accTitle line of an architecture diagram]
[test: U+2028 after the last directive of an accTitle line of an architecture diagram]
[test: U+2029 after the last directive of an accTitle line of an architecture diagram]
[test: U+3000 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2029 before the directive that ends an accTitle line of an architecture diagram]
[test: U+3000 after the last directive of an accDescr line of an architecture diagram]
[test: U+2028 after the last directive of an accDescr line of an architecture diagram]
[test: U+2029 after the last directive of an accDescr line of an architecture diagram]
[test: U+3000 before the directive that ends an accDescr line of an architecture diagram]
[test: U+2028 before the directive that ends an accDescr line of an architecture diagram]
[test: U+2029 before the directive that ends an accDescr line of an architecture diagram]
[test: a no-break space before a directive that a space and a comment follow in an accTitle line of an architecture diagram]
[test: U+2028 before the last directive, a space and a tab after it, in an accTitle line of an architecture diagram]
[test: U+2029 before the last directive, a space and a tab after it, in an accTitle line of an architecture diagram]
[test: a space, a tab, and a no-break space after the last directive of an accTitle line of an architecture diagram]
[test: a space, a tab, and U+3000 after the last directive of an accTitle line of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+3000 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2028 after the last directive of an accTitle line of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+2028 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2029 after the last directive of an accTitle line of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+2029 after its last directive of an architecture diagram]
[test: a semicolon before the directive of an accTitle line of an architecture diagram, spaces after it]
[test: a semicolon and spaces before the directive that ends an accTitle line of an architecture diagram]
[test: a semicolon after the last directive of an accTitle line of an architecture diagram, spaces around it]
[test: U+2028 before the last directive, a space and a tab after it, in an accDescr line of an architecture diagram]
[test: U+2029 before the last directive, a space and a tab after it, in an accDescr line of an architecture diagram]
[test: a space, a tab, and a no-break space after the last directive of an accDescr line of an architecture diagram]
[test: the gap before the colon of an accDescr line with a no-break space after its last directive of an architecture diagram]
[test: a space, a tab, and U+3000 after the last directive of an accDescr line of an architecture diagram]
[test: the gap before the colon of an accDescr line with U+3000 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2028 after the last directive of an accDescr line of an architecture diagram]
[test: the gap before the colon of an accDescr line with U+2028 after its last directive of an architecture diagram]
[test: a space, a tab, and U+2029 after the last directive of an accDescr line of an architecture diagram]
[test: the gap before the colon of an accDescr line with U+2029 after its last directive of an architecture diagram]
[test: a semicolon before the directive of an accDescr line of an architecture diagram, spaces after it]
[test: a semicolon and spaces before the directive that ends an accDescr line of an architecture diagram]
[test: a semicolon after the last directive of an accDescr line of an architecture diagram, spaces around it]
[test: a semicolon before the directive of an accTitle line of an architecture diagram, a space and a comment after it]
[test: a semicolon and spaces before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: a comment that ends with a semicolon after the last directive of an accTitle line of an architecture diagram]
[test: a comment that has a space before its semicolon after the last directive of an accTitle line of an architecture diagram]
[test: a comment that starts with a semicolon after the last directive of an accTitle line of an architecture diagram]
[test: a semicolon before the directive of an accDescr line of an architecture diagram, a space and a comment after it]
[test: a semicolon and spaces before a directive that a comment touches in an accDescr line of an architecture diagram]
[test: a comment that ends with a semicolon after the last directive of an accDescr line of an architecture diagram]
[test: a comment that has a space before its semicolon after the last directive of an accDescr line of an architecture diagram]
[test: a comment that starts with a semicolon after the last directive of an accDescr line of an architecture diagram]
[test: U+3000 before a directive that a space and a comment follow in an accTitle line of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+2028 before the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accTitle line with U+2029 before the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accTitle line with a semicolon before the directive, spaces after it of an architecture diagram]
[test: the gap before the colon of an accTitle line with a semicolon and spaces before the directive that ends it of an architecture diagram]
[test: the gap before the colon of an accTitle line with a semicolon after the last directive of an architecture diagram]
[test: the gap before the colon of an accTitle line with a space, a tab, and a no-break space after the last directive of an architecture diagram]
[test: the gap before the colon of an accTitle line with a space, a tab, and U+3000 after the last directive of an architecture diagram]
[test: the gap before the colon of an accTitle line with a space, a tab, and U+2028 after the last directive of an architecture diagram]
[test: the gap before the colon of an accTitle line with a space, a tab, and U+2029 after the last directive of an architecture diagram]
[test: a semicolon that the line rule ignores before the directive of an accTitle line of an architecture diagram, spaces after it]
[test: U+3000 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: the gap before the colon of an accDescr line with U+2028 before the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accDescr line with U+2029 before the last directive, a space and a tab after it of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon before the directive, spaces after it of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon and spaces before the directive that ends it of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon after the last directive of an architecture diagram]
[test: the gap before the colon of an accDescr line with a space, a tab, and a no-break space after the last directive of an architecture diagram]
[test: the gap before the colon of an accDescr line with a space, a tab, and U+3000 after the last directive of an architecture diagram]
[test: the gap before the colon of an accDescr line with a space, a tab, and U+2028 after the last directive of an architecture diagram]
[test: the gap before the colon of an accDescr line with a space, a tab, and U+2029 after the last directive of an architecture diagram]
[test: a semicolon that the line rule ignores before the directive of an accDescr line of an architecture diagram, spaces after it]
[test: the gap before the colon of an accTitle line that holds only `a;` of an architecture diagram]
[test: the gap before the colon of an accDescr line that holds only `a;` of an architecture diagram]
[test: the gap before the colon of an accTitle line that holds only `style:#x;` of an architecture diagram]
[test: the gap before the colon of an accTitle line with a semicolon inside the directive, spaces after it, of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon inside the directive that ends it, of an architecture diagram]
[test: a semicolon inside the directive of an accDescr line, spaces and a comment after it, of an architecture diagram]
[test: a semicolon inside the directive that ends an accTitle line, spaces before it, of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, a tab and a directive after them, in an accTitle line of an architecture diagram]
[test: spaces and a second semicolon after the semicolon that the line rule ignores, a directive after them, in an accTitle line of an architecture diagram]
[test: a second semicolon touching the semicolon that the line rule ignores, spaces and a directive after them, in an accDescr line of an architecture diagram]
[test: U+2029 and a directive after the semicolon that the line rule ignores, in an accTitle line of an architecture diagram]
[test: U+2028 and a directive after the semicolon that the line rule ignores, in an accDescr line of an architecture diagram]
[test: spaces and a directive after the semicolon that the line rule ignores, in an accDescr line of an architecture diagram]
[test: a no-break space and a directive after the semicolon that the line rule ignores, in an accDescr line of an architecture diagram]
[test: a tab before the text of a title that ends with a semicolon, of an architecture diagram]
[test: spaces before the text of an accTitle line that ends with a semicolon, of an architecture diagram]
[test: no gap before the text of an accTitle line that ends with a semicolon, of an architecture diagram]
[test: a tab before the text of an accDescr line that ends with a semicolon, of an architecture diagram]
[test: the gap before the colon of an accTitle line that ends with a semicolon, of an architecture diagram]
[test: the gap before the colon of an accDescr line with a semicolon inside the last of two directives, of an architecture diagram]
[test: U+000B before the directive that ends an accTitle line of an architecture diagram]
[test: U+000B before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+000B after the last directive of an accTitle line of an architecture diagram]
[test: U+000B after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+000C before the directive that ends an accTitle line of an architecture diagram]
[test: U+000C before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+000C after the last directive of an accTitle line of an architecture diagram]
[test: U+000C after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: a no-break space after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+1680 before the directive that ends an accTitle line of an architecture diagram]
[test: U+1680 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+1680 after the last directive of an accTitle line of an architecture diagram]
[test: U+1680 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2000 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2000 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2000 after the last directive of an accTitle line of an architecture diagram]
[test: U+2000 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2001 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2001 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2001 after the last directive of an accTitle line of an architecture diagram]
[test: U+2001 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2002 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2002 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2002 after the last directive of an accTitle line of an architecture diagram]
[test: U+2002 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2003 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2003 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2003 after the last directive of an accTitle line of an architecture diagram]
[test: U+2003 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2004 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2004 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2004 after the last directive of an accTitle line of an architecture diagram]
[test: U+2004 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2005 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2005 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2005 after the last directive of an accTitle line of an architecture diagram]
[test: U+2005 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2006 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2006 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2006 after the last directive of an accTitle line of an architecture diagram]
[test: U+2006 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2007 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2007 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2007 after the last directive of an accTitle line of an architecture diagram]
[test: U+2007 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2008 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2008 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2008 after the last directive of an accTitle line of an architecture diagram]
[test: U+2008 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+2009 before the directive that ends an accTitle line of an architecture diagram]
[test: U+2009 before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+2009 after the last directive of an accTitle line of an architecture diagram]
[test: U+2009 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+200A before the directive that ends an accTitle line of an architecture diagram]
[test: U+200A before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+200A after the last directive of an accTitle line of an architecture diagram]
[test: U+200A after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+202F before the directive that ends an accTitle line of an architecture diagram]
[test: U+202F before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+202F after the last directive of an accTitle line of an architecture diagram]
[test: U+202F after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+205F before the directive that ends an accTitle line of an architecture diagram]
[test: U+205F before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+205F after the last directive of an accTitle line of an architecture diagram]
[test: U+205F after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+3000 after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: U+FEFF before the directive that ends an accTitle line of an architecture diagram]
[test: U+FEFF before a directive that a space and a comment follow in an accDescr line of an architecture diagram]
[test: U+FEFF after the last directive of an accTitle line of an architecture diagram]
[test: U+FEFF after the last directive and spaces of an accDescr line, spaces after it, of an architecture diagram]
[test: a no-break space after the last directive of an accTitle line, a comment touching it, of an architecture diagram]
[test: a no-break space after the last directive of an accDescr line, spaces and a comment after it, of an architecture diagram]
[test: U+2003 after the last directive of an accTitle line, a comment touching it, of an architecture diagram]
[test: U+2003 after the last directive of an accDescr line, spaces and a comment after it, of an architecture diagram]
[test: a semicolon in the text, two directives with spaces between them, an accTitle line, of an architecture diagram]
[test: a semicolon in the text, two directives that touch, spaces before them, an accTitle line, of an architecture diagram]
[test: a semicolon inside the first of two directives, a space between them, an accDescr line, of an architecture diagram]
[test: a semicolon inside the last of two directives, spaces after it, an accDescr line, of an architecture diagram]
[test: a semicolon inside the last of two directives that end an accTitle line, spaces before both, of an architecture diagram]
[test: a semicolon that touches two directives in an accTitle line, of an architecture diagram]
[test: a semicolon after the last of two directives in an accDescr line, spaces around it and a comment after it, of an architecture diagram]
[test: a semicolon in the text, a no-break space after the last directive, an accTitle line, of an architecture diagram]
[test: a semicolon inside the directive, a no-break space after it, an accDescr line, of an architecture diagram]
[test: U+000B between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+000C between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: a no-break space between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+1680 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2001 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2002 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2003 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2004 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2005 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2006 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2007 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2008 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+2009 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+200A between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+202F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+205F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+3000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+FEFF between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accTitle line of an architecture diagram]
[test: U+000B before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+000C before two directives that touch and end an accTitle line of an architecture diagram]
[test: a no-break space before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+1680 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2000 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2001 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2002 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2003 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2004 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2005 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2006 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2007 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2008 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2009 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+200A before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+202F before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+205F before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+3000 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+FEFF before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2028 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+2029 before two directives that touch and end an accTitle line of an architecture diagram]
[test: U+000B before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+000B before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+000C before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+000C before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: a no-break space before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: a no-break space before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+1680 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+1680 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2000 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2000 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2001 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2001 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2002 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2002 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2003 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2003 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2004 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2004 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2005 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2005 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2006 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2006 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2007 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2007 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2008 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2008 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2009 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2009 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+200A before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+200A before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+202F before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+202F before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+205F before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+205F before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+3000 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+3000 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+FEFF before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+FEFF before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2028 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2028 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2029 before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2029 before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+000B between two directives that end an accTitle line of an architecture diagram]
[test: U+000B between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+000C between two directives that end an accTitle line of an architecture diagram]
[test: U+000C between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: a no-break space between two directives that end an accTitle line of an architecture diagram]
[test: a no-break space between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+1680 between two directives that end an accTitle line of an architecture diagram]
[test: U+1680 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2000 between two directives that end an accTitle line of an architecture diagram]
[test: U+2000 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2001 between two directives that end an accTitle line of an architecture diagram]
[test: U+2001 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2002 between two directives that end an accTitle line of an architecture diagram]
[test: U+2002 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2003 between two directives that end an accTitle line of an architecture diagram]
[test: U+2003 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2004 between two directives that end an accTitle line of an architecture diagram]
[test: U+2004 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2005 between two directives that end an accTitle line of an architecture diagram]
[test: U+2005 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2006 between two directives that end an accTitle line of an architecture diagram]
[test: U+2006 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2007 between two directives that end an accTitle line of an architecture diagram]
[test: U+2007 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2008 between two directives that end an accTitle line of an architecture diagram]
[test: U+2008 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2009 between two directives that end an accTitle line of an architecture diagram]
[test: U+2009 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+200A between two directives that end an accTitle line of an architecture diagram]
[test: U+200A between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+202F between two directives that end an accTitle line of an architecture diagram]
[test: U+202F between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+205F between two directives that end an accTitle line of an architecture diagram]
[test: U+205F between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+3000 between two directives that end an accTitle line of an architecture diagram]
[test: U+3000 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+FEFF between two directives that end an accTitle line of an architecture diagram]
[test: U+FEFF between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2028 between two directives that end an accTitle line of an architecture diagram]
[test: U+2028 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: U+2029 between two directives that end an accTitle line of an architecture diagram]
[test: U+2029 between two directives, spaces after the last, in an accDescr line of an architecture diagram]
[test: a no-break space between two directives, a comment touching the last, in an accTitle line of an architecture diagram]
[test: a no-break space between two directives, a space and a comment after the last, in an accTitle line of an architecture diagram]
[test: a no-break space between two directives, spaces and a comment after the last, in an accTitle line of an architecture diagram]
[test: U+2003 between two directives, a comment touching the last, in an accTitle line of an architecture diagram]
[test: U+2003 between two directives, a space and a comment after the last, in an accTitle line of an architecture diagram]
[test: U+2003 between two directives, spaces and a comment after the last, in an accTitle line of an architecture diagram]
[test: a run before the directive after a U+2028 inside the text of an accTitle line of an architecture diagram]
[test: spaces after the directive after a U+2028 inside the text of an accTitle line of an architecture diagram]
[test: U+000B before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+000C before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: a no-break space before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+1680 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2000 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2001 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2002 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2003 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2004 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2005 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2006 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2007 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2008 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+2009 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+200A before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+202F before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+205F before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+3000 before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: U+FEFF before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: a no-break space and spaces before a directive that a comment touches in an accTitle line of an architecture diagram]
[test: a no-break space and a tab before the directive that ends an accTitle line of an architecture diagram]
[test: U+000B and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+000C and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: a no-break space and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+1680 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2000 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2001 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2002 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2003 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2004 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2005 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2006 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2007 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2008 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+2009 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+200A and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+202F and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+205F and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+3000 and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: U+FEFF and spaces before the first of two directives that spaces separate, in an accTitle line of an architecture diagram]
[test: a no-break space and a tab before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: a no-break space before the first of two directives that a tab separates, in an accTitle line of an architecture diagram]
[test: U+2003 and a tab before the first of two directives that a space separates, in an accTitle line of an architecture diagram]
[test: U+2003 before the first of two directives that a tab separates, in an accTitle line of an architecture diagram]
[test: U+2028 before the first of two directives that a tab separates, in an accTitle line of an architecture diagram]
[test: U+2029 before the first of two directives that a tab separates, in an accTitle line of an architecture diagram]
[test: a U+2028 inside the directive that ends an accTitle line, spaces before it, of an architecture diagram]
[test: a U+2028 inside the directive that ends an accTitle line, spaces after it, of an architecture diagram]
[test: a U+2029 inside the directive that ends an accTitle line, spaces before it, of an architecture diagram]
[test: a U+2029 inside the directive that ends an accTitle line, spaces after it, of an architecture diagram]
[test: a line break inside the directive that ends an accTitle line, spaces before it, of an architecture diagram]
[test: a line break inside the directive that ends an accTitle line, spaces after it, of an architecture diagram]
[test: a U+2028 inside the directive that ends an accDescr line, spaces before it, of an architecture diagram]
[test: a U+2028 inside the directive that ends an accDescr line, spaces after it, of an architecture diagram]
[test: a U+2029 inside the directive that ends an accDescr line, spaces before it, of an architecture diagram]
[test: a U+2029 inside the directive that ends an accDescr line, spaces after it, of an architecture diagram]
[test: a line break inside the directive that ends an accDescr line, spaces before it, of an architecture diagram]
[test: a line break inside the directive that ends an accDescr line, spaces after it, of an architecture diagram]
[test: U+000B between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+000C between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: a no-break space between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+1680 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2000 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2001 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2002 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2003 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2004 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2005 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2006 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2007 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2008 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+2009 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+200A between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+202F between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+205F between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+3000 between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: U+FEFF between the colon and the directive of an accTitle line of directives only of an architecture diagram]
[test: a directive that touches the keyword of a title of directives only of an architecture diagram]
[test: the gap before the colon of an accDescr line of directives only of an architecture diagram]
[test: spaces after the directive of an accDescr line of directives only of an architecture diagram]
[test: U+000B between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+000C between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: a no-break space between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+1680 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2001 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2002 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2003 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2004 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2005 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2006 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2007 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2008 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+2009 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+200A between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+202F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+205F between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+3000 between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: U+FEFF between a semicolon that the line rule ignores and a second semicolon, a directive after them, in an accDescr line of an architecture diagram]
[test: spaces between two directives after a U+2028 inside the text of an accTitle line of an architecture diagram]
[test: spaces after the directive after a U+2029 inside the text of an accTitle line of an architecture diagram]
[test: a run before the directive after a U+2029 inside the text of an accTitle line of an architecture diagram]
[test: a run before two directives that touch after a U+2028 inside the text of an accTitle line of an architecture diagram]
[test: spaces between two directives after a U+2028 inside the text of an accDescr line of an architecture diagram]
[test: spaces after the directive after a U+2029 inside the text of an accDescr line of an architecture diagram]
[test: a run before the directive after a U+2029 inside the text of an accDescr line of an architecture diagram]
[test: a run before two directives that touch after a U+2028 inside the text of an accDescr line of an architecture diagram]
[test: a wide space before two directives that spaces separate, in an accDescr line of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, in an accTitle line of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that touch, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, in an accDescr line of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, in an accDescr line of an architecture diagram]
[test: a value of directives only, spaces after the directive, in an accTitle line of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, in an accTitle line of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, in an accDescr line of an architecture diagram]
[test: a `;` in the text, spaces between two directives, in an accDescr line of an architecture diagram]
[test: a `;` between two directives, spaces around it, in an accTitle line of an architecture diagram]
[test: a `;` between two directives, spaces around it, in an accDescr line of an architecture diagram]
[test: a `;` after the last directive, in an accTitle line of an architecture diagram]
[test: a `;` after the last directive, in an accDescr line of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, in an accTitle line of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, in an accDescr line of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, in an accTitle line of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, in an accDescr line of an architecture diagram]
[test: two U+2028 before the directive that ends an accTitle line, of an architecture diagram]
[test: U+2029 and U+2028 before the directive that ends an accDescr line, of an architecture diagram]
[test: two U+2028 before the directive that ends an accTitle line, spaces after it, of an architecture diagram]
[test: two U+2029 before a directive that a space and another directive follow in an accDescr line, of an architecture diagram]
[test: a U+2028 inside the directive that ends an accDescr line, spaces before it, a comment after two spaces, of an architecture diagram]
[test: a line break inside the directive that ends an accTitle line, a comment after two spaces, of an architecture diagram]
[test: a directive that starts the text of a title, tabs before and after it, of an architecture diagram]
[test: a directive that touches the keyword of a title, a space and a text after it, of an architecture diagram]
[test: a directive that touches the colon of an accTitle line, a space and a text after it, of an architecture diagram]
[test: a directive that starts the text of an accTitle line, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a directive that starts the text of an accDescr line, two spaces and a text after it, spaces at the end, of an architecture diagram]
[test: a `;` at the end of a title, a tab after the keyword, spaces after the `;`, of an architecture diagram]
[test: a `;` at the end of an accTitle line, a gap before the colon, of an architecture diagram]
[test: a `;` at the end of an accDescr line, a run of spaces inside the text, of an architecture diagram]
[test: a `;` at the end of an accTitle line, a tab after the colon, spaces after the `;`, of an architecture diagram]
[test: a `;` at the end of an accDescr line, a gap before the colon, of an architecture diagram]
[test: a comment after the text of an accTitle line, spaces before it, of an architecture diagram]
[test: a comment after the text of an accDescr line, spaces before it, of an architecture diagram]
[test: a run of spaces inside the text of an accDescr line, of an architecture diagram]
[test: a run of spaces inside the text of an accTitle line, of an architecture diagram]
[test: a run of spaces inside a quoted string in an accDescr line, of an architecture diagram]
[test: text after the `;` that the line rule ignores in an accDescr line, runs before and after it, of an architecture diagram]
[test: nothing after the `;` that the line rule ignores in an accDescr line, runs before it, of an architecture diagram]
[test: two touching `;` that the line rule reads in an accDescr line, a run before them, of an architecture diagram]
[test: text after the `;` that the line rule ignores in an accTitle line, of an architecture diagram]
[test: released output that the document does not state: a `;` inside the comment at the end of an accTitle line, a gap before the colon, spaces at the end, of an architecture diagram]
[test: a gap before and after the colon of an accTitle line, nothing after the `;` that the line rule ignores, of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a line follows, in an accTitle line of an architecture diagram]
[test: U+2028 before a directive that a comment touches, the text ends, in an accTitle line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, a line follows, in an accTitle line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, the text ends, in an accTitle line of an architecture diagram]
[test: U+2029 before a directive that a comment touches, a line follows, in an accTitle line of an architecture diagram]
[test: U+2029 before a directive that a comment touches, the text ends, in an accTitle line of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, a line follows, in an accTitle line of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, the text ends, in an accTitle line of an architecture diagram]
[test: U+2028 before a directive that a comment touches, a line follows, in an accDescr line of an architecture diagram]
[test: U+2028 before a directive that a comment touches, the text ends, in an accDescr line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, a line follows, in an accDescr line of an architecture diagram]
[test: U+2028 before a directive that a comment follows after spaces, the text ends, in an accDescr line of an architecture diagram]
[test: U+2029 before a directive that a comment touches, a line follows, in an accDescr line of an architecture diagram]
[test: U+2029 before a directive that a comment touches, the text ends, in an accDescr line of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, a line follows, in an accDescr line of an architecture diagram]
[test: U+2029 before a directive that a comment follows after spaces, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 inside the text, a directive, and a comment after spaces, in an accTitle line of an architecture diagram]
[test: a U+2028 inside the text, a directive that a comment touches, in an accTitle line of an architecture diagram]
[test: a U+2029 inside the text, a directive, and a comment after spaces, in an accDescr line of an architecture diagram]
[test: a U+2028 inside the text, two directives that touch, and a comment after spaces, in an accDescr line of an architecture diagram]
[test: a wide space before two directives that spaces separate, the text ends, in an accTitle line of an architecture diagram]
[test: a wide space before two directives that spaces separate, the text ends, in an accDescr line of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the text ends, in an accTitle line of an architecture diagram]
[test: a wide space before a directive that spaces and a comment follow, the text ends, in an accDescr line of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the text ends, in an accTitle line of an architecture diagram]
[test: a wide space before two directives that touch and a comment that touches the last, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that touch, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that touch, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces follow, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that spaces separate, the text ends, in an accDescr line of an architecture diagram]
[test: a directive that holds a line break, spaces before it, the text ends, in an accTitle line of an architecture diagram]
[test: a directive that holds a line break, spaces before it, the text ends, in an accDescr line of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, the text ends, in an accTitle line of an architecture diagram]
[test: a directive that holds a U+2028, spaces before it, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 inside the text, spaces before the directive, the text ends, in an accDescr line of an architecture diagram]
[test: a value of directives only, spaces after the directive, the text ends, in an accTitle line of an architecture diagram]
[test: a value of directives only, spaces after the directive, the text ends, in an accDescr line of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the text ends, in an accTitle line of an architecture diagram]
[test: a directive inside the text, spaces before and after the last directive, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` in the text, spaces before the directive, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` in the text, spaces between two directives, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` between two directives, spaces around it, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` between two directives, spaces around it, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` after the last directive, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` after the last directive, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of whitespace follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a comment line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an empty line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of whitespace follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a comment line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an empty line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of whitespace follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a comment line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an empty line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and spaces follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, two directives that touch follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and a comment on a line follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a no-break space follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a tab follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and spaces follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, two directives that touch follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a directive and a comment on a line follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a no-break space follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, a line of a tab follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that spaces and a comment follow, an indented comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and spaces follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, two directives that touch follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and a comment on a line follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a no-break space follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a tab follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and spaces follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, two directives that touch follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a directive and a comment on a line follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a no-break space follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, a line of a tab follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before two directives that a wide space separates, a comment after them, an indented comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and spaces follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, two directives that touch follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and a comment on a line follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a no-break space follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a tab follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and spaces follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, two directives that touch follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a directive and a comment on a line follow, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a no-break space follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, a line of a tab follows, in an accDescr line of an architecture diagram]
[test: a U+2028 before a directive that a wide space and a comment follow, an indented comment line follows, in an accDescr line of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` after the last directive, a U+2028 before the directives, a comment after it, the text ends, in an accDescr line of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` between two directives, a U+2028 before the directives, a comment after them, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a line of whitespace follows, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, a comment line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 after the last directive that spaces and a comment follow, an empty line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a line of whitespace follows, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a directive line follows, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, the text ends, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a line of whitespace follows, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a directive line follows, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, a comment line and a statement follow, in an accDescr line of an architecture diagram]
[test: a U+2028 between two directives, spaces and a comment after the last one, an empty line and a statement follow, in an accDescr line of an architecture diagram]
[test: a directive that two spaces follow, before a comment line after a U+2028 before a directive, the text ends, in an accTitle line of an architecture diagram]
[test: a directive that two spaces follow, before a comment line after a U+2028 before a directive, the text ends, in an accDescr line of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, the text ends, in an accTitle line of an architecture diagram]
[test: U+2028 between two directives and after the last, a comment follows after spaces, the text ends, in an accDescr line of an architecture diagram]
[test: U+2028 between two directives and after the last, two spaces after the first, a comment touches the last U+2028, the text ends, in an accTitle line of an architecture diagram]
[test: U+2028 between two directives and after the last, two spaces after the first, a comment touches the last U+2028, the text ends, in an accDescr line of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third, a comment follows the third after a space, the text ends, in an accTitle line of an architecture diagram]
[test: U+2028 between the first and the second of three directives and between the second and the third, a comment follows the third after a space, the text ends, in an accDescr line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` before a U+2028, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` after the U+2028, the text ends, in an accTitle line of an architecture diagram]
[test: accDescr with a gap before the colon, a `;` before a U+2028, the text ends, in an accDescr line of an architecture diagram]
[test: accDescr with a gap before the colon, a `;` after the U+2028, the text ends, in an accDescr line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a directive that touches the text, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a comment after the text, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` right after the colon and a U+2028 after it, the text ends, in an accTitle line of an architecture diagram]
[test: a `;` before the U+2028 between two directives, a comment follows the last directive after two spaces, the text ends, in an accTitle line of an architecture diagram]
[test: two U+2028 with two spaces on each side between two directives, a comment follows the last directive after two spaces, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 before a `;`, and a second U+2028 after the `;`, the text ends, in an accTitle line of an architecture diagram]
[test: accDescr with a gap before the colon, a U+2028 before a `;`, and a second U+2028 after the `;`, the text ends, in an accDescr line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` before two U+2028, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a directive that a U+2028 follows, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a `;` inside a comment that a U+2028 follows, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 inside a directive and a `;` after it inside the same directive, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 inside a directive and no `;`, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 inside a directive and a `;` inside a directive after it, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 inside a comment and a `;` after it in the comment, the text ends, in an accTitle line of an architecture diagram]
[test: accTitle with a gap before the colon, a U+2028 inside a comment and no `;`, the text ends, in an accTitle line of an architecture diagram]
[test: a U+2028 between the text and a directive, a U+2028 between the directive and the comment, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a comment follows after two spaces, an empty line and a statement follow, in an accTitle line of an architecture diagram]
[test: a U+2028 before a directive that a comment follows after two spaces, a comment line follows, in an accTitle line of an architecture diagram]
[test: a comment after the last directive after two spaces, a comment line that holds a `;` follows, in an accTitle line of an architecture diagram]

[fixture: architecture/accessibility-lines/accdescr-spacing]

[fixture: architecture/accessibility-lines/acctitle-spacing]

[fixture: architecture/accessibility-lines/empty-next-statement]

[corpus fixture: architecture/common-acctitle-next-statement]

[corpus fixture: architecture/common-accdescr-next-statement]

[corpus fixture: architecture/common-repeat-empty]

入力（エスケープ表記）:
`"architecture-beta\naccTitle: %% note\n\naccDescr: %% note\nservice a\n"`

出力
([accessibility-lines/a11y-empty-comment-gap-output.mmd](../tests/fixtures/architecture/accessibility-lines/a11y-empty-comment-gap-output.mmd)):

```mmd
architecture-beta
  accTitle: %% note

  accDescr: %% note
  service a
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックは、境界がわかるよう、
キーワードと開始波括弧の間に空白を 1 つ置きます。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、キーワードとそのブロックの `{` の間に空白を 1 個置きます。
`try  { a }` は `try {`、`else   { z }` は `else {` と印字されます。
空白だけの内側は囲む文字がないため `{}` にします。
開始前の単なる空白は結合します。
コメントは改行を保ち、行にそれだけがあるディレクティブも改行を保ちます。

コメントやディレクティブの隣の改行は残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
文の部品の間で、後に何も続かない独立した行に書かれたコメントやディレクティブは、
独立した行のまま残すという形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、そこのコメント行を残します。
`accDescr` の後に U+2028 か U+2029 があるときは、
その前に空白があってもなくても、コメントが続けばそれを改行で印字し、
コメントは 1 段深い独立した行に置き、独立した行であることが、
エディタの見えない区切り文字の表示に依存しないようにします。
ディレクティブだけが続き、`{` が後の行にあれば空白 1 つで印字し、
ディレクティブは `accDescr` の行に置きます。
コロンで書くブロックでも同じです。
ディレクティブの後にコメントが続けば、ディレクティブとコメントを、
コメントと同じく 1 段深い独立した行に置き、独立した行であることが、
エディタの見えない区切り文字の表示に依存しないようにします。
`{` がディレクティブと同じ行に続くときは、その行を書かれたままにします。

[test: architecture description: U+2028 and a comment before an empty block]
[test: architecture description: U+2029 before a directive and comment, an empty line and an empty block at the end]

独立した行のコメントやディレクティブの後の `{` を持つ行は、
そのコメントやディレクティブと同じ段に置きます。

[fixture: architecture/description-blocks/opener-trivia]
[test: architecture/description-blocks/keyword-u2028-before-directive-touching-comment]
[test: architecture/description-blocks/keyword-u2029-before-directive-touching-comment]
[test: architecture/description-blocks/keyword-u2028-before-directive-and-comment]
[test: architecture/description-blocks/keyword-u2029-before-directive-and-comment]
[test: architecture/description-blocks/keyword-space-u2028-before-directive-touching-comment]
[test: architecture/description-blocks/keyword-space-u2029-before-directive-touching-comment]
[test: architecture/description-blocks/keyword-space-u2028-before-directive-and-comment]
[test: architecture/description-blocks/keyword-space-u2029-before-directive-and-comment]
[test: architecture/description-blocks/keyword-u2028-before-comment]
[test: architecture/description-blocks/keyword-u2029-before-comment]
[test: architecture/description-blocks/keyword-u2028-before-directive]
[test: architecture/description-blocks/keyword-u2029-before-directive]
[test: architecture/description-blocks/keyword-space-u2028-before-comment]
[test: architecture/description-blocks/keyword-space-u2029-before-comment]
[test: architecture/description-blocks/keyword-space-u2028-before-directive]
[test: architecture/description-blocks/keyword-space-u2029-before-directive]
[test: architecture/description-blocks/keyword-u2028-directive-then-brace-on-line]
[test: architecture/description-blocks/keyword-u2029-directive-then-brace-on-line]
[test: architecture/description-blocks/keyword-space-u2028-directive-then-brace-on-line]
[test: architecture/description-blocks/keyword-u2028-directive-touching-brace-on-line]
[test: architecture/description-blocks/keyword-u2028-directive-then-spaces-and-brace-on-line]

コメント・ディレクティブだけの内側を保ちます。
説明ブロックの独立したディレクティブ行は、
ブロックを開く行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロック内の各行をその深さに置くためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
コメント行だけのブロックでも、説明ブロックのコメント行を、
ブロックの内側に 1 段深く置きます。
Db が字下げを持たない、ブロックの中の行だからです。
`}` は `{` のある行と同じ段に置きます。
ブロックの中のディレクティブの内容は書かれたまま残します。
通常の説明本文と独立したコメント行は、`{` のある行より 1 段内側に揃えます。
Db で LF 後の字下げが取り除かれるためです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
テキストの行の行末の空白とタブは落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の「行の終わり」の行が、
この形を与えます。
数える版の図は、それらがなくても変わりません。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
固定した版の Db が行末のそれらを持つ図種では、
この変更は
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が定める種類の例外です。
閉じたディレクティブの後ろに、
同じ行ではほかのディレクティブかブロックの `}` しか続かないとき、
その前の空白とタブの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の何かの後ろのコメントの前に空白 1 つを置くのと同じです。
U+2028 と U+2029 はテキストの行を終わらせないので、本文の途中にあるものは、
同じ行でその前にある本文との間の空白とタブとともに、書かれたまま残ります。
U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
行末の空白とタブを残します。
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
テキストの行末のほかの空白（たとえば no-break space）を、書かれたまま残します。
ほかのところでは、空白やタブがその位置にあるときと同じ形で印字します。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
説明ブロックの本文の行とコメント行の段は、規則 1 が与えます。
Db はその字下げを持たないので、それらはブロックの中の行で、
`{` のある行より 1 段内側に置きます。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
独立する閉じは `{` のある行の位置に揃え、
最初の閉じ波括弧が値を終える規則も保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
`{` のある行は、文の行か、`{` の前に、
コメントかディレクティブが独立した行にあるときは、`{` が置かれた自分の行で、
そのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[test: accessibility blocks: architecture runs before an ignored semicolon that text follows]
[test: accessibility blocks: architecture runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: architecture runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: architecture no-break space before a comment line stays]
[test: accessibility blocks: architecture no-break space before a directive line after text stays]
[test: accessibility blocks: architecture no-break space in a block printed with the colon is left out]
[test: accessibility blocks: architecture no-break space on the line of the brace before a comment line]
[fixture: architecture/description-blocks/block-run-before-ignored-semicolon]
[fixture: architecture/description-blocks/empty-block-directive-braces]
[fixture: architecture/description-blocks/blank-line-run-collapsed]
[fixture: architecture/description-blocks/brace-on-a-later-line]
[fixture: description-blocks/blank-lines-at-the-start-dropped]
[fixture: description-blocks/blank-lines-at-the-end-dropped]
[fixture: architecture/description-blocks/directive-star-interior-moved]
[test: accessibility blocks: architecture line joined by a comment line keeps its spaces]
[test: accessibility blocks: architecture line joined by a comment line before the brace]

[fixture: architecture/description-blocks/asymmetric]
[fixture: architecture/description-blocks/directive-line-between-keyword-and-brace]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-whitespace-closer-on-the-text-line]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: architecture no-break-space-at-line-ends]
[test: accessibility blocks: architecture line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: architecture line-separator-after-the-opening-brace]
[test: accessibility blocks: architecture no-break-space-before-brace-one-space]
[test: accessibility blocks: architecture whitespace-before-line-separators-kept]
[test: accessibility blocks: architecture whitespace-at-the-end-of-the-text]

[fixture: architecture/description-blocks/block-empty-fixed]

[fixture: architecture/description-blocks/block-present-spaces-fixed]

[fixture: architecture/description-blocks/block-touching-fixed]

[fixture: architecture/description-blocks/empty-block-comment-only-fixed]

[fixture: architecture/description-blocks/empty-block-global-only-fixed]

[fixture: architecture/description-blocks/interior-trivia]

[corpus fixture: architecture/common-block-newline-gap]

[corpus fixture: architecture/common-block-comment-gap]

[corpus fixture: architecture/common-block-directive-gap]

[corpus fixture: architecture/common-description-block-comment]

[corpus fixture: architecture/common-description-block-directive]

[corpus fixture: architecture/common-block-whitespace]

[test: architecture/description-blocks/unicode-empty]

[test: architecture/description-blocks/unicode-opener]

入力（エスケープ表記）:
`"architecture-beta\naccDescr{A }\naccDescr{ B}\naccDescr {C}\naccDescr\n\n{ D }\n"`

出力
([description-blocks/asymmetric-output.mmd](../tests/fixtures/architecture/description-blocks/asymmetric-output.mmd)):

```mmd
architecture-beta
  accDescr: A
  accDescr: B
  accDescr: C
  accDescr: D
```

### Multiline values

`printWidth` で折り返しません。
通常の部品間の可視 LF は、mermaid.js は拒否します。
文字アイコンの物理行は書かれたまま残します。
ラベルの物理行をつなぐと、描画が変わります。
作者が書いたラベルと文字アイコンの物理行、継続列と内部空行を保ちます。
説明本文は前述の共有の字下げを使います。

[fixture: architecture/multiline-values/continuation-columns]

[fixture: architecture/multiline-values/no-wrap-long-declaration]

[fixture: architecture/multiline-values/no-wrap-long-edge]

[corpus fixture: architecture/line-lf-string-title]

入力（エスケープ表記）:
`"architecture-beta\nservice multi \"A\n   B\n\nC\" [\"D\n E\"]\naccDescr {\n  F\n\n G\n}\n"`

出力
([multiline-values/continuation-columns-output.mmd](../tests/fixtures/architecture/multiline-values/continuation-columns-output.mmd)):

```mmd
architecture-beta
  service multi "A
   B

C" ["D
 E"]
  accDescr {
    F

    G
  }
```

### Comments

通常の独立コメントは本文の1段、見出し前は第1列に揃えます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
行内コメントは同じ行に残します。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。

[fixture: architecture/comments/comment-attachments]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
印と内容を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有のコメントは LF・CR で終わり、LS・PS は内容です。
先に始まった値は内側のパーセント文字を所有し、共通行はそこで終わります。
共通処理が除く領域は原文全体と継続列を保ちます。
architecture 図の `accTitle:` の行末の、コメントの前の U+2028 は、
書かれたまま残します。
U+2028 を空白に置き換えても、消しても、
対象にするどの版でも mermaid.js がテキストを拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`title` の行末の U+2028 か U+2029 も、後に文章の行が続くコメントの行の前では、
書かれたまま残します。
コメントの行は改行ごと除かれるので、
mermaid.js はその次の行をタイトルの続きとして読みます。
その文字の代わりに空白か改行を置くか、文字を消すと、
次の行は独立した文になります。
そのため、`title A`、U+2028、`%% c`、`B` は、
対象にするどの版でも拒否されます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: architecture/comments/comment-attachments]
[fixture: architecture/comments/inline-gap-run-before-comment]
[test: architecture: a U+2028 at the end of an accTitle line before a comment]
[test: architecture: a U+2028 at the end of a title line before a comment]
[test: architecture: a U+2029 at the end of a title line before a comment]

[fixture: architecture/comments/value-ownership]

[corpus fixture: architecture/space-comment-ls]

[corpus fixture: architecture/space-comment-ps]

[corpus fixture: architecture/comment-in-quoted-label]

[corpus fixture: architecture/comment-directive-in-mark]

[corpus fixture: architecture/comment-directive-in-value]

[test: architecture/comments/ls-ps-content]

入力（エスケープ表記）:
`"architecture-beta\nservice percent \"A%%B\" [C%%D]\naccDescr {E%%F}\ntitle Topic%% inline\n"`

出力
([comments/value-ownership-output.mmd](../tests/fixtures/architecture/comments/value-ownership-output.mmd)):

```mmd
architecture-beta
  service percent "A%%B" [C%%D]
  accDescr { E%%F }
  title Topic %% inline
```

### Global directives

`Root` ディレクティブの内容・順序・所有位置を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、図が変わります。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`architecture-beta %%{wrap}%% service a(server)[A]` の `%%{wrap}%%` は、
`architecture-beta` と `service a(server)[A]` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture: architecture/global-directives/header-to-body]
[fixture: architecture/global-directives/directive-star-interior-moved]

[fixture: architecture/global-directives/split-before-empty-description]
[fixture: architecture/global-directives/split-with-unclosed-word-directive]
[fixture: architecture/global-directives/header-split-both-separated]
[fixture: architecture/global-directives/header-split-left-separated-right-touching]

通常の独立開始だけ本文の1段に揃え、複数行の内部と EOF までの末尾は保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
共通処理の除去は両側を結合するため、
部品の境界の空白を消すと宣言が拒否され得ます。
部品間・値内部のディレクティブを保ち、不透明な内容を JSON として扱いません。

[fixture: architecture/global-directives/composite-boundaries]

[fixture: architecture/global-directives/global-both-separated]

[fixture: architecture/global-directives/global-left-touch-right-separated]

[fixture: architecture/global-directives/global-neither-side-separated]

[fixture: architecture/global-directives/global-side-spacing]

[fixture: architecture/global-directives/global-standalone]

[fixture: architecture/global-directives/inside-values]

[fixture: architecture/global-directives/multiline]

[corpus fixture: architecture/directive-fields]

[corpus fixture: architecture/directive-edge-components]

[corpus fixture: architecture/directive-parent-align-components]

[corpus fixture: architecture/directive-icon-delimiters]

[corpus fixture: architecture/directive-group-delimiters]

[corpus fixture: architecture/end-group-unclosed-directive]

[corpus fixture: architecture/end-junction-unclosed-directive]

入力（エスケープ表記）:
`"architecture-beta\nservice composite(%%{wrap}%%cloud%%{wrap}%%)\nservice target\ncomposite{%%{wrap}%%group%%{wrap}%%} : R < %%{wrap}%% -- > L :target\n"`

出力
([global-directives/composite-boundaries-output.mmd](../tests/fixtures/architecture/global-directives/composite-boundaries-output.mmd)):

```mmd
architecture-beta
  service composite(%%{wrap}%%cloud%%{wrap}%%)
  service target
  composite{%%{wrap}%%group%%{wrap}%%}:R <%%{wrap}%%--> L:target
```

### Hidden forms

`ArchitectureIgnoredText` は名前付き隙間、`textBeforeHeader`、`body`、
`textAfter` の所有ノードごとに1回だけ保ち、
注釈類を除いた値でなく原文の全範囲を使います。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
図固有の YAML と DIRECTIVE は不透明で、
フロントマターや `Root` ディレクティブではありません。
本文の開始は字下げできますが、内部列と閉じの列を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、両方を与えます。
隠れた形を開く行は、ブロックの中のどの行とも同じく、
何を持っていても周りの行と同じ段に立ちます。
2 行目以降は桁を保ちます。
Prettier も、ブロックコメントの 2 行目以降を、
それが閉じる記号の行も含めてすべて `*` で始まるのでなければ、
書かれたまま残します。
ブロックの中の `    /* x` と `  y */` は、`  /* x` と `  y */` と印字されます。
行がすべて `*` で始まるディレクティブは別で、
その行は[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。
区切り行 3 本からなる 1 つの形、別々の形、後の有効な閉じ、
内部の大域的な切れ目を保ちます。
先行する値は隠れた形に見える文字を所有し、
アイコン・修飾子内に図固有の隙間を作りません。

[fixture: architecture/hidden-forms/body-directive]

[fixture: architecture/hidden-forms/body-directive-star-interior-moved]

[fixture: architecture/hidden-forms/body-yaml]

[fixture: architecture/hidden-forms/hidden-group-parent-gaps]

[fixture: architecture/hidden-forms/hidden-rhs-modifier-gap]

[fixture: architecture/hidden-forms/yaml-named-icon-title-and-parent-gaps]

[corpus fixture: architecture/hidden-directive-unit-gaps]

[corpus fixture: architecture/hidden-yaml-group-gap]

[corpus fixture: architecture/hidden-yaml-service-gap]

[corpus fixture: architecture/hidden-yaml-junction-gap]

[corpus fixture: architecture/hidden-yaml-parent-gap]

[corpus fixture: architecture/hidden-yaml-edge-gaps]

[corpus fixture: architecture/hidden-yaml-align-gap]

[corpus fixture: architecture/hidden-yaml-three-fences]

[corpus fixture: architecture/hidden-yaml-adjacent-later-closer]

[corpus fixture: architecture/lex-yaml-two-nonempty]

[corpus fixture: architecture/lex-yaml-global-directive]

[corpus fixture: architecture/lex-yaml-common-comment]

[corpus fixture: architecture/lex-yaml-selected-semicolon]

[corpus fixture: architecture/lex-native-directive-selected-semicolon]

[corpus fixture: architecture/hidden-directive-nonqualifying-close]

[corpus fixture: architecture/hidden-directive-close-glued]

[corpus fixture: architecture/hidden-directive-unclosed]

[corpus fixture: architecture/hidden-directive-inside-values]

[corpus fixture: architecture/hidden-yaml-inside-values]

[corpus fixture: architecture/gram-hidden-inside-icon]

[corpus fixture: architecture/gram-hidden-inside-modifier]

入力（エスケープ表記）:
`"architecture-beta\n%%{!opaque\nbody}%%\nservice body_directive\n"`

出力
([hidden-forms/body-directive-output.mmd](../tests/fixtures/architecture/hidden-forms/body-directive-output.mmd)):

```mmd
architecture-beta
  %%{!opaque
body}%%
  service body_directive
```

### Hidden boundaries

共有の消費済み LF と閉じの余白の規則を使います。
これらの境界が次の文の可視 EOL を決めるためです。
閉じの余白がない文末の後置部分は、次の文までに予備の LF が1個必要です。
この予備の LF を除いた形は、拒否されます。
EOF も文を終えます。
`service following` の前の `service space_suffix%%{}%%` に続く空白は、
対象にする版の mermaid.js はすべて、
同じ 2 行からその空白を除いた形を拒否するため保ちます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
見出し自身の隠れた形の直後だけ予備の LF は不要です。
見出し行に残った文も、その後置部分の後ろは文と文の境界です。
複数の後置部分の所有ノードと可視 EOL 後の形を区別し、
外側の余分な空行は共有の最大1空行の規則に従います。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、JavaScript と CSS で、空行の連なりを 1 行にし、
ファイルとブロックの先頭と末尾の空行を取り除きます。
[gantt](./gantt.ja.md#空行)、[journey](./journey.ja.md#空行)、
[sankey](./sankey.ja.md#空行)も、空行の連続を 1 行にし、
本文の先頭と末尾の空行を取り除きます。

[fixture: architecture/hidden-boundaries/header-and-statement]

[fixture: architecture/hidden-boundaries/header-inline-statement-suffix-spare-fixed]

[fixture: architecture/hidden-boundaries/header-own-hidden-no-spare-fixed]

[fixture: architecture/hidden-boundaries/hidden-multiple-blank-grouping]

[fixture: architecture/hidden-boundaries/suffix-space]

[fixture: architecture/hidden-boundaries/yaml-header-inline-statement-suffix]

[fixture: architecture/hidden-boundaries/yaml-space]

[corpus fixture: architecture/hidden-directive-group-space]

[corpus fixture: architecture/hidden-directive-closing-space]

[corpus fixture: architecture/hidden-directive-junction-space]

[corpus fixture: architecture/hidden-directive-edge-space]

[corpus fixture: architecture/hidden-directive-align-space]

[corpus fixture: architecture/hidden-directive-title-space]

[corpus fixture: architecture/hidden-directive-acctitle-space]

[corpus fixture: architecture/hidden-directive-accdescr-space]

[corpus fixture: architecture/hidden-directive-block-space]

[corpus fixture: architecture/hidden-directive-spare-lf]

[corpus fixture: architecture/hidden-yaml-service-space]

[corpus fixture: architecture/hidden-yaml-service-spare]

[corpus fixture: architecture/hidden-yaml-group-space]

[corpus fixture: architecture/hidden-yaml-junction-space]

[corpus fixture: architecture/hidden-yaml-edge-space]

[corpus fixture: architecture/hidden-yaml-align-space]

[corpus fixture: architecture/hidden-yaml-common-space]

[corpus fixture: architecture/hidden-yaml-title-absorbs-opener]

[corpus fixture: architecture/hidden-yaml-acctitle-absorbs-opener]

[corpus fixture: architecture/hidden-yaml-accdescr-absorbs-opener]

[corpus fixture: architecture/lex-hidden-two-suffixes]

[corpus fixture: architecture/lex-hidden-after-visible-eol]

[corpus fixture: architecture/hidden-directive-body]

[corpus fixture: architecture/hidden-yaml-after-header]

入力（エスケープ表記）: `"architecture-beta%%{}%% group a%%{}%%\n\nservice b"`

出力
([hidden-boundaries/header-and-statement-output.mmd](../tests/fixtures/architecture/hidden-boundaries/header-and-statement-output.mmd)):

```mmd
architecture-beta%%{}%% group a%%{}%%

  service b
```

### Blank lines

通常の ASCII 空行は文・注釈類間に最大1行残し、本文・文書端では除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、JavaScript と CSS で、空行の連なりを 1 行にし、
ファイルとブロックの先頭と末尾の空行を除きます。
[隠れた境界](#hidden-boundaries)と同じく、[gantt](./gantt.ja.md#空行)、
[journey](./journey.ja.md#空行)、[sankey](./sankey.ja.md#空行)は、
空行の連なりを 1 行にし、本文の先頭と末尾の空行を除きます。
値の内部、保持する前置部分、保護区間、
隠れた形の境界に必要な LF は各規則に従います。

[fixture: architecture/blank-lines/blank-collapse]

[fixture: architecture/blank-lines/blank-in-value-kept]

入力（エスケープ表記）:
`"\n\narchitecture-beta\n\n\nservice a\n\n \t\n\n%% note\n\n\nservice b\n\n\n"`

出力
([blank-lines/blank-collapse-output.mmd](../tests/fixtures/architecture/blank-lines/blank-collapse-output.mmd)):

```mmd
architecture-beta
  service a

  %% note

  service b
```

### Trailing whitespace

見出し、
完結した宣言・辺・整列指定・説明の閉じの後の無害な ASCII 余白を除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
Prettier は行末に空白とタブを印字しません（`a = 1;`
の後の空白とタブは取り除かれ、`a = 1;` と印字されます）。
値と継続行、ディレクティブ・隠れた形の内部、保持する前置部分、保護区間は保ち、
コメントは [Comments](#comments) に従います。
隠れた形の後の空白とタブは、
文に必要なときだけ残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。

[fixture: architecture/trailing-whitespace/trailing-exterior]

[fixture: architecture/trailing-whitespace/trailing-string-content-kept]

入力（エスケープ表記）:
`"architecture-beta \t\nservice a(cloud)[A] \t\njunction j\t\na:R -- L:j\t\nalign row a j \t\naccDescr {D}\t\n"`

出力
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/architecture/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
architecture-beta
  service a(cloud)[A]
  junction j
  a:R -- L:j
  align row a j
  accDescr: D
```

### Frontmatter yaml

安全な実際のフロントマターだけを、共有の保護条件付きの YAML 整形で整えます。
不正な YAML、HTML の危険、整形で囲みができる本文は保ちます。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
YAML は `tabWidth` 0 でも共有の正の最小字下げ幅を使います。
`tabWidth` が 0 のとき、mermaid.js は、字下げのないブロックスカラーを拒否し、
入れ子の `config` の値が入れ子でなくなると、図を別に描きます。
詳しくは [フロントマター](./compatibility.ja.md#フロントマター)
を参照してください。
`textBeforeHeader` があれば、`---` の行の前の先頭 LF、コメント、
通過した単独行の注釈類、再走査で読む形、
実際の形と隠れた形の順番を含む前置部分を保ちます。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
整理すると無視された YAML が有効な data に変わり得るためです。
不正な YAML の `---` の塊の前の LF を除くと、対象にする版の一部が、
塊をフロントマターとして読み、LF があれば受け入れるテキストを拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: architecture/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: architecture/frontmatter-yaml/frontmatter-html-guard]

[fixture: architecture/frontmatter-yaml/frontmatter-indented]

[fixture: architecture/frontmatter-yaml/frontmatter-safe]

[fixture: architecture/frontmatter-yaml/frontmatter-yaml-delimiter-hazard]

[fixture: architecture/frontmatter-yaml/frontmatter-zero-minimum-block-scalar]

[fixture: architecture/frontmatter-yaml/invalid-real]

[fixture: architecture/frontmatter-yaml/prefix-leading-lf-keep]

[fixture: architecture/frontmatter-yaml/real-and-retained]

[fixture: architecture/frontmatter-yaml/second-scan]

[corpus fixture: architecture/div-frontmatter-invalid-yaml]

[corpus fixture: architecture/div-invalid-keeps-config]

[corpus fixture: architecture/frontmatter-config]

[corpus fixture: architecture/div-frontmatter-open-tag-label]

[corpus fixture: architecture/detect-retained-before-second-scan]

[corpus fixture: architecture/detect-retained-bare-second-scan]

[corpus fixture: architecture/detect-retained-three-fences]

[corpus fixture: architecture/detect-retained-indent-opening]

[corpus fixture: architecture/retained-prefix-before-bare]

[corpus fixture: architecture/retained-directive-between-bare]

入力（エスケープ表記）:
`"---\ntitle: \"<a b=\\\"c\\\">\"\n---\narchitecture-beta\nservice a\n"`

出力
([frontmatter-yaml/frontmatter-html-guard-output.mmd](../tests/fixtures/architecture/frontmatter-yaml/frontmatter-html-guard-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
architecture-beta
  service a
```

### Semicolons

作者のセミコロンは、
[`;` を含む行](./compatibility.ja.md#-を含む行)が消すと述べるものを除いて、
すべて保ちます。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います（題とアクセシビリティの行は、
引用の後の段落が述べるとおりです）。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形します。
1 行に `;` が 2 つ以上あるとき、1 つ取り除くと、
行の規則がほかの `;` を無視するようになり、
ラベルやエンティティが変わることがあります。
詳しくは[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。
この理由は、行に 1 つだけある `;` には及ばず、その `;` は書かれたまま残します。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]
[fixture: semicolons/crossing-comment]

行の規則が働く題かアクセシビリティの行は、
[`;` を含む行](./compatibility.ja.md#-を含む行)の述べるとおり、
通常の規則で印字します（`title a   b   style:#x;` は `title a b style:#x`
になります）。

[test: nothing after the `;` that the line rule ignores in a title, runs before it, of an architecture diagram]
[test: a run inside the stretch of the line rule, nothing after the `;` in a title, spaces at the end, of an architecture diagram]
[test: nothing after the `;` that the line rule ignores in an accDescr line, runs before it, of an architecture diagram]
[test: nothing after the `;` that the line rule ignores in a title, spaces at the end, of an architecture diagram]
[test: a run after the keyword of a title, nothing after the `;` that the line rule ignores, of an architecture diagram]
[test: a gap before and after the colon of an accTitle line, nothing after the `;` that the line rule ignores, of an architecture diagram]
[test: a tab after the `;` that the line rule ignores in a title, runs before it, of an architecture diagram]
[test: a classDef trigger with nothing after the `;` in a title, runs before it, of an architecture diagram]
[test: a title of two words, a semicolon that the line rule ignores, spaces and a directive after it, spaces at the end of the line, of an architecture diagram]
[test: spaces before a semicolon that the line rule ignores, a directive touching it, in a title of an architecture diagram]
[test: spaces before and after a semicolon that the line rule ignores, a directive and spaces after them, in a title of an architecture diagram]
[test: spaces before and after a semicolon that the line rule ignores, a directive and spaces after them, in an accTitle line of an architecture diagram]
[test: spaces before and after a semicolon that the line rule ignores, a directive and spaces after them, in an accDescr line of an architecture diagram]

`title a   b   style:#x;  %% c` は `title a b style:#x; %% c` と印字します。
題の中の連なりも空白 1 つにし、コメントの前の隙間も空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにするためです。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[test: a comment after the `;` that the line rule ignores in a title, of an architecture diagram]
[test: spaces before and after a semicolon that the line rule ignores, a comment after them, in a title of an architecture diagram]

ヘッダーと最初の文の間で改行すると、行の規則が無視する `;` が変わる場合は、
2 つを 1 行に残します。
選択されたセミコロン、2 回の走査、style・classDef の条件を満たす語、
条件を満たさない語、entity を保ちます。
選択されたセミコロンを削除したり、条件を満たす語を動かしたりすると、
図が変わるためです。
値の物理行は書かれたまま残します。
大域的な除去で結合する条件を満たす語は、動かすと図が変わるため、
そのまま残します。

[fixture: architecture/semicolons/native-service-value]

[fixture: architecture/semicolons/crossing-comment]

[fixture: architecture/semicolons/global-rejoin]

[fixture: architecture/semicolons/header-first-statement-moved]

[fixture: architecture/semicolons/selection]

[fixture: architecture/semicolons/values]

[corpus fixture: architecture/style-fields]

[corpus fixture: architecture/style-controls]

[corpus fixture: architecture/style-entity-semicolons]

[corpus fixture: architecture/style-block]

[corpus fixture: architecture/style-other-line]

[corpus fixture: architecture/style-quoted-lines]

[corpus fixture: architecture/lex-yaml-global-opener]

[corpus fixture: architecture/lex-label-selected-semicolon-after-quote]

[test: architecture/semicolons/unicode-segment]

入力（エスケープ表記）:
`"architecture-beta\naccDescr {\nstyle A fill:#red\n%% owned;\ntext\n}\n"`

出力
([semicolons/crossing-comment-output.mmd](../tests/fixtures/architecture/semicolons/crossing-comment-output.mmd)):

```mmd
architecture-beta
  accDescr {
    style A fill:#red
%% owned;
    text
  }
```

### Line terminators and unicode

共有の埋め込み先方針で物理 CR・CRLF を LF にし、設定の `endOfLine` を出します。
値と隠れた形の内部も同じです。
Prettier は、プラグインが読む前に、
すべての CR と CRLF を `endOfLine` の改行にし、
テンプレートリテラルやコメントの中も同じです。
`endOfLine: "crlf"` では全体が CRLF になります。
内容の LS・PS・NBSP・BOM は保ち、共通の行値の端からは、
共通規則が読む空白を除きます。
角括弧のラベルの端からは、
[Label content](#label-content) が述べるものを除きます。
architecture 図の service のラベルの中の U+2028 は、書かれたまま残します。
対象にする版の一部で、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
構造の非 ASCII 区切りは拒否のままです。
先頭 BOM はバイト同一性でなく埋め込み先の Prettierの処理に従います。
Prettier は JavaScript のファイルの先頭の BOM を残します。

[corpus fixture: architecture/hidden-yaml-crlf]
[test: architecture: a U+2028 inside the label of a service]

[corpus fixture: architecture/line-cr-title]

[corpus fixture: architecture/line-cr-values]

[corpus fixture: architecture/frontmatter-crlf]

[corpus fixture: architecture/space-comment-ls]

[corpus fixture: architecture/space-comment-ps]

[corpus fixture: architecture/lex-yaml-ls-ps-body]

[corpus fixture: architecture/common-block-ls-gap]

[corpus fixture: architecture/common-block-bom-gap]

[corpus fixture: architecture/line-ls-between]

[corpus fixture: architecture/space-body-nbsp]

[corpus fixture: architecture/div-retained-bare-second-scan-ls]

[corpus fixture: architecture/space-bom-leading]

[corpus fixture: architecture/detect-retained-leading-bom]

[test: architecture/line-terminators-and-unicode/cr-structure]

[test: architecture/line-terminators-and-unicode/crlf-values-hidden]

[test: architecture/line-terminators-and-unicode/cr-yaml-block]

[test: architecture/line-terminators-and-unicode/output-crlf]

[test: architecture/line-terminators-and-unicode/output-cr]

[test: architecture/line-terminators-and-unicode/value-content]

[test: architecture/line-terminators-and-unicode/common-edge-trim]

[test: architecture/line-terminators-and-unicode/bom-header]

[test: architecture/line-terminators-and-unicode/hidden-content]

[test: architecture/line-terminators-and-unicode/description-content]

[test: architecture/line-terminators-and-unicode/frontmatter-crlf]

[test: architecture/line-terminators-and-unicode/frontmatter-bom]

入力（エスケープ表記）: `"architecture-beta\rservice cr_node\r"`

出力（エスケープ表記）: `"architecture-beta\n  service cr_node\n"`

### Final newline

空本文、最後の文・コメントを含め、通常の受理入力は設定の改行1個で終えます。
文書末尾を一定にするため、通常の末尾空行列は除きます。
どちらも[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は改行がないファイルに改行を 1 個加え、末尾の空行は除いて、
改行 1 個で終えます。
閉じていないディレクティブの後にも、テキストは改行 1 つで終わります。
テキストの終わりの隠れた形の後の空白とタブは除きます。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
閉じた隠れた形には LF を加えられます。

[fixture: architecture/final-newline/ending-comment]

[fixture: architecture/final-newline/ending-common-empty]

[fixture: architecture/final-newline/ending-hidden-space]

[fixture: architecture/final-newline/ending-service]

[fixture: architecture/final-newline/ending-triple-comment]

[fixture: architecture/final-newline/global-open-at-eof]

[corpus fixture: architecture/hidden-directive-eof]

[corpus fixture: architecture/hidden-yaml-service-eof]

[corpus fixture: architecture/end-group-unclosed-directive]

[corpus fixture: architecture/end-junction-unclosed-directive]

入力（エスケープ表記）: `"architecture-beta\nservice a"`

出力
([final-newline/ending-service-output.mmd](../tests/fixtures/architecture/final-newline/ending-service-output.mmd)):

```mmd
architecture-beta
  service a
```

### Source order

すべての文、参照、整列指定の構成要素、繰り返す辺・制約、
空の代入を原文順に保ちます。
Db から木を再構成したり、公開順に宣言を並べたりしません。
2 つの `group` 宣言、2 つの `service` 宣言、2 つの `junction` 宣言、
または辺の 2 つの端点参照を入れ替えると、SVG が変わります。
2 つの辺を入れ替えると、図が変わります。
反対側の端から書き直した辺（`a:R -- L:b` の後の `b:L -- R:a`）は、
2 本目の辺として描かれ、消すと図が変わります。
`junction` の宣言と `service` の宣言を入れ替えると、
対象にする版の一部で図が変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
整列指定の 2 つの構成要素を入れ替えると、SVG が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシビリティのテキストが変わります。
空の代入の削除は最終値を変え得ます。
数値に見える ID も書かれた文字のままです。

[fixture: architecture/source-order/authored-order]
[fixture: architecture/source-order/repeated-edge-opposite-ends-kept]

[corpus fixture: architecture/db-mixed]

[corpus fixture: architecture/db-junction-order]

[corpus fixture: architecture/db-duplicate-edges]

[corpus fixture: architecture/db-align-forward-repeat]

[corpus fixture: architecture/lex-numeric-ids-text]

[corpus fixture: architecture/db-prototype-ids]

[corpus fixture: architecture/db-id-case]

[corpus fixture: architecture/common-repeat-empty]

入力（エスケープ表記）:
`"architecture-beta\nalign row later cross\njunction cross in parent\nservice later in parent\ngroup parent\nlater:R -- L:cross\nlater:R -- L:cross\nalign column cross later\nalign row later cross\ntitle First\ntitle\naccTitle: First\naccTitle:\naccDescr {First}\naccDescr {}\n"`

出力
([source-order/authored-order-output.mmd](../tests/fixtures/architecture/source-order/authored-order-output.mmd)):

```mmd
architecture-beta
  align row later cross
  junction cross in parent
  service later in parent
  group parent
  later:R -- L:cross
  later:R -- L:cross
  align column cross later
  align row later cross
  title First
  title
  accTitle: First
  accTitle:
  accDescr: First
  accDescr {}
```

### Specified readings

既存の directive-as-token-boundary、ignored-semicolon-as-token-boundary、
html-tag-in-frontmatter、embedded-data-opaque、
bare-percent-line-before-header の仕様の読みを使います。
architecture に受理を決める設定キーはなく、検出は C4 より前です。
生の拒否から生の Db を作りません。
拒否構文を修復せず、単独整形は出力のない構文エラー、
Markdown は埋め込みを辞退します。
空の引用符付きアイコン・ラベル、空の説明、図固有の隠れた形を、
新たな差異として定義する必要はありません。

[corpus fixture: architecture/div-frontmatter-invalid-yaml]

[corpus fixture: architecture/div-frontmatter-open-tag-icon]

[corpus fixture: architecture/div-retained-bare-second-scan-ls]

[corpus fixture: architecture/div-directive-name]

[corpus fixture: architecture/div-semicolon-parent-id]

[corpus fixture: architecture/error-service-duplicate]

[corpus fixture: architecture/error-edge-group-lhs]

[corpus fixture: architecture/config-embedded-limit]

[test: architecture/specified-readings/bare-unicode]

たとえば `service a%%{wrap}%%b` は ID 内部の切れ目で、修復した出力を作りません。

### Markdown fences

共有の Markdown 経路で字下げを除いた図の本文に同じ規則を適用します。
囲み・リスト・引用の字下げと EOL は埋め込み先が用意します。
最後の隠れた形の余白を含め、図の本文の最終行の余白は埋め込み先が除きます。
図の本文の途中の隠れた形の後の空白とタブは、文に必要なときだけ残します。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
埋め込み先の出力と冪等性は図の本文の Db・原文保持と別に確認します。

[test: architecture Markdown: top-level]

[test: architecture Markdown: list]

[test: architecture Markdown: quote]

[test: architecture Markdown: zero]

[test: architecture Markdown: tabs]

[test: architecture Markdown: hidden-gap]

[test: architecture Markdown: hidden-boundary]

[test: architecture Markdown: preheader]

[test: architecture Markdown: frontmatter]

[test: architecture Markdown: global-and-semicolons]

[test: architecture Markdown: final-comment]

[test: architecture Markdown: final-hidden-padding]

[test: architecture Markdown: rejected]

入力（エスケープ表記）:

````json
"```mermaid\narchitecture-beta service fence\n```\n"
````

出力（エスケープ表記）:

````json
"```mermaid\narchitecture-beta\n  service fence\n```\n"
````
