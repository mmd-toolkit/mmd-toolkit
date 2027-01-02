# Cynefin formatting

English version: [cynefin.md](./cynefin.md)

cynefin-beta と cynefin-beta: の整形規則です。
[構文](../../spec/docs/diagrams/cynefin.ja.md)と
[木](../../spec/docs/ast/cynefin.ja.md)に従い、
[互換性](./compatibility.ja.md)の共有の制限を適用します。

## Rules

### Header

cynefin-beta は第 1 列に置きます。
第 1 列の見出しは、字下げした見出しより見つけやすくなります。

見出しの語の直後のコロンは削除します。
mermaid.js は `cynefin-beta:` と `cynefin-beta` を同じ見出しとして読み、
その文書の例はコロンなしを 3 回使い、コロンありは使わないためです。
（[ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン)を参照）。
語との間に閉じたディレクティブがあっても、コロンを除きます。
そのディレクティブが行の終わりになるので、語の後に空白を 1 つ置きます。
`cynefin-beta%%{x}%%:` は `cynefin-beta %%{x}%%` と印字します。
`;` か隠れた YAML ブロックの `---` が接するとき、
閉じていないディレクティブが文かディレクティブの行の前で接するときは、
コロンを保ちます。
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%` の後では、
`cynefin-beta:;complex 'Kept colon'` のコロンを保ちます。
コロンと `;`
の間のディレクティブの前に空白を置くとき（見出しの行に文が続くときなど）は、
コロンを除きます。
コロンを除くと、
mermaid.js がディレクティブを取り除いた後に `;` がヘッダーの語に続くときは、
コロンを残します。
コロンを除くと行の規則が無視していた `;` を読むようになる場合も、
コロンを保ちます。
ただし、コメント内の `;` はこの判断の対象にしません。
`%%{%%{wrap}%%style}%% cynefin-beta:%%{wrap}%%complex%%{nowrap}%%"#x;"`
がその形です。
閉じていないディレクティブの前でも、コロンを保ちます。
`cynefin-beta:%%{x y`、改行、`complex "A"` は書かれたまま残します。
閉じていないディレクティブの後のコロンは、
その後ろに最初に来るものが文である場合も保ちます。
除くと、ディレクティブが改行を取るためです。
`cynefin-beta%%{x y:` の後に `complex` の行がある形が、それです。
コロンの前の空白に、
空白とタブ以外の文字がある場合も保ちます（詳しくは
[ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン) を参照）。

[fixture: cynefin/header/colon-before-semicolon-in-comment-removed]
[fixture: cynefin/header/colon-after-unclosed-directive-kept]
[fixture: cynefin/header/colon-removed]
[fixture: cynefin/header/colon-after-directive-removed]
[fixture: cynefin/header/colon-semicolon-kept]
[fixture: cynefin/header/colon-unclosed-directive-kept]
[fixture: cynefin/header/colon-directive-before-hidden-yaml-kept]
[fixture: cynefin/header/colon-before-directives-for-ignored-semicolon-kept]

行に文が続かないとき、除いたコロンは、まわりを何も変えません。
横のディレクティブとコメントは、初めからコロンのない行と同じに印字します。
`cynefin-beta%%{x}%%:%% c` は `cynefin-beta%%{x}%% %% c` と印字します。
ディレクティブは行の終わりではないので、前に空白を置きません。
`cynefin-beta%%{x}%%:%%{y}%%` は `cynefin-beta %%{x}%% %%{y}%%` と印字します。

[fixture: cynefin/header/colon-between-touching-directives-dropped]
[fixture: cynefin/header/colon-before-comment-dropped]

`%%{` で始まるコメントも同じで、
コロンのない行ではディレクティブの前に空白が入ります。
`cynefin-beta%%{x}%%:%%{%%{y}%%z` は `cynefin-beta %%{x}%% %%{%%{y}%%z`
と印字します。

[fixture: cynefin/header/colon-before-percent-brace-comment-dropped]

コロンを除くと見出しの語と、見出しの行に残る文の間に何も残らないか、
ディレクティブだけが残るときは、コロンの代わりに空白を置いて印字します。
コロンの前にディレクティブがあり、
ヘッダーか文にすでに空白やタブが印字されるときは、
`cynefin-beta %%{x}%%` の空白のように、その空白を使います。
ほかのときは、空白を書かれたまま残す行のように、
コロンの前にあったディレクティブの後に置きます。
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%% cynefin-beta%%{wrap}%%:complex "#a;"`
の次が `"style:""#x;"` の行なら、`cynefin-beta%%{wrap}%% complex` と印字します。
ヘッダーの語とコロンの間にあったディレクティブも同じです。
`%%{%%{wrap}%%init: {"label":"style:#keep"}}%%` の後の
`cynefin-beta%%{nowrap}%%:%%{wrap}%%complex "#x;"` は
`cynefin-beta%%{nowrap}%% %%{wrap}%%complex "#x;"` と印字します。
閉じていないディレクティブと、その後のコロンの間に空白しかないときは、
コロンの代わりの空白は置きません。
コロンを残すか除くかは、
[ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン)
のとおりです。

[fixture: cynefin/header/colon-after-directive-on-kept-line]
[fixture: cynefin/header/colon-after-directive-before-touching-value]
[fixture: cynefin/header/colon-before-directive-on-style-line-removed]
[fixture: cynefin/header/colon-after-directive-touching-keyword-removed]

2 行目以降を書かれたまま残すときも、最初の文は次の行に移ります。
`cynefin-beta:complex "style:"accDescr{# d};` は、`cynefin-beta` と、
次の行の `complex "style:"accDescr{# d};` に印字します。
コロンの横のディレクティブは、`;` のない行と同じ場所に置きます。

[fixture: cynefin/header/colon-before-written-line-removed]
[fixture: cynefin/header/colon-directive-before-written-line-removed]
[fixture: cynefin/header/directive-colon-before-written-line-removed]
[fixture: cynefin/header/colon-before-multiline-statement]
[fixture: cynefin/header/colon-directive-before-multiline-statement]

普通の最初の文は次の行へ移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、見出しの行に書かれた文をそれぞれの行に印字します。

ヘッダーとその文の間の大域的なディレクティブと隠れた形は、
[大域的なディレクティブ](#global-directives) と
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所)
のとおりに置きます。
保護行は共有規則に従い、その行の領域と項目の開きも同じ行に保ちます。
ヘッダーの行に `;` があることだけでは、文はその行に残りません。
文字列の中の `;` も同じです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。
空白で離れたコロンは修復せず、拒否します。
`cynefin-beta %%{x}%%:`、`cynefin-beta%%{x}%% :`、`cynefin-beta :` は、
対象にするどの版にも拒否されます。
コロンのない `cynefin-beta %%{x}%%` は変えません（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: cynefin/header/directive-no-colon-space-kept]
[test: a space before a directive between the header and the colon of a cynefin diagram]
[test: a space before the colon after a directive of a cynefin diagram]
[test: a space before the colon of a cynefin diagram]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-directive]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-yaml]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/meeting-unselected-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-directive]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-yaml]

[corpus fixture: cynefin/semicolon-header-selected-parts]

[fixture: cynefin/hidden-boundaries/meeting-selected-gap-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-blank-line-directive]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-yaml]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-yaml]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-yaml]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-directive]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-yaml]

[fixture: cynefin/header/header-bare-inline]

[fixture: cynefin/header/header-colon-inline]

[fixture: cynefin/header/header-bare-empty]

[fixture: cynefin/header/header-colon-empty]

[fixture: cynefin/header/header-title]

[fixture: cynefin/header/header-global-colon]

入力（エスケープ表記）: `"  cynefin-beta complex \"Header\""`

出力
([header/header-bare-inline-output.mmd](../tests/fixtures/cynefin/header/header-bare-inline-output.mmd)):

```mmd
cynefin-beta
  complex
    "Header"
```

### Indentation

本文の文は設定の 1 段にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
本文の文はヘッダーより 1 段深く、領域の項目を領域の行より 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。
親は列ではなく、木の項目リストで決まるためです。
`tabWidth` が 0 なら空白は加えず、
`useTabs` は幅が 0 でも 1 段に 1 タブを使います。
説明本文以外の値の継続行と保護された内部は元の列を保ちます。
ヘッダーの行に書いた文が自分の行に移る場合は、その文が複数の行にわたっても、
この 1 段になります。
`cynefin-beta:complex "A"` の次が `"B" %%{!x}%%` の行なら、
`complex` は 1 段だけ字下げします。

[fixture: cynefin/indentation/statement-over-lines-after-header]

[fixture: cynefin/indentation/indent-two]

[fixture: cynefin/indentation/indent-four]

[fixture: cynefin/indentation/indent-zero]

[fixture: cynefin/indentation/indent-tabs]

[fixture: cynefin/indentation/indent-zero-tabs]

入力（エスケープ表記）: `"cynefin-beta\ncomplex\n \"Indent\"\nclear-->chaotic"`

出力
([indentation/indent-two-output.mmd](../tests/fixtures/cynefin/indentation/indent-two-output.mmd)):

```mmd
cynefin-beta
  complex
    "Indent"
  clear --> chaotic
```

### Domains and items

領域の語は単独行にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
各項目は領域の行より 1 段深い、それだけの行に置きます。
Prettier がブロックの中の行を印字する形です。
領域と項目、隣接する文字列、隣接する領域の間に文法上 EOL は不要なので、
分割しても Db は同じです。
空文字列、重複項目、複数行文字列を残します。
空文字列と重複項目の各出現は、除くと図が変わるので残します。
空の項目や重複項目を削ると、図が変わります。
項目間のコメント、ディレクティブ、空行、隠れた形は列を閉じません。
そこの隠れた形は [隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所)
のとおりに置きます。
保護する行を優先し、閉じ記号は補いません。
Cynefin の文法には領域を囲む波括弧がなく、
mermaid.js も領域の区切りにした波括弧を拒否するので、閉じ記号は補いません。

[corpus fixture: cynefin/gram-domain-braces]

[corpus fixture: cynefin/db-empty-texts]
[corpus fixture: cynefin/gram-item-duplicates]

保つセミコロンの行では、領域の語と最初の項目も同じ行に保ちます。
項目だけを次の行へ動かすと、次の整形で項目同士が分かれるためです。

[fixture: cynefin/semicolons/match-before-item-separator]

[fixture: cynefin/domains-and-items/open-body]

[fixture: cynefin/domains-and-items/open-empty-body]

[fixture: cynefin/domains-and-items/items-adjacent]

[fixture: cynefin/domains-and-items/items-same-line]

[fixture: cynefin/domains-and-items/items-glued-domains]

[fixture: cynefin/domains-and-items/items-empty-strings]

[fixture: cynefin/domains-and-items/items-physical-string-line]

[fixture: cynefin/domains-and-items/items-comment-sequence]

[fixture: cynefin/domains-and-items/items-directive-sequence]

[fixture: cynefin/domains-and-items/items-blank-sequence]

[corpus fixture: cynefin/gram-adjacent-items]

[corpus fixture: cynefin/gram-inline-items]

[corpus fixture: cynefin/gram-items-empty-description-redeclare]

入力（エスケープ表記）: `"cynefin-beta\ncomplex\"Alpha\"'Beta'clear\"Gamma'\""`

出力
([domains-and-items/open-body-output.mmd](../tests/fixtures/cynefin/domains-and-items/open-body-output.mmd)):

```mmd
cynefin-beta
  complex
    "Alpha"
    "Beta"
  clear
    "Gamma'"
```

### Component spacing

同じ行に残る普通の領域と項目の部品は空白 1 個で分けます。
同じ印字行の中の大域的なディレクティブは、
[大域的なディレクティブ](#global-directives) のとおりに置きます。
行に分ける所も同じです。
`;` のない行では、領域と項目の間の隠れた形も、
それだけの行に置きます（詳しくは
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所) を参照）。
隠れた形の閉じ記号の余白は保護されたままにします。
空白を入れると mermaid.js が無視していた `;` を読む場合は、
[セミコロン](#semicolons)を参照してください。

[fixture: cynefin/component-spacing/domain-hidden-contact]

[fixture: cynefin/component-spacing/domain-global-contact]

[fixture: cynefin/semicolons/semi-selected-outside-string]

[fixture: cynefin/semicolons/cross-domain-suffix]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex%%{!domain-gap}%% \"ContactHidden\""`

出力
([component-spacing/domain-hidden-contact-output.mmd](../tests/fixtures/cynefin/component-spacing/domain-hidden-contact-output.mmd)):

```mmd
cynefin-beta
  complex
    %%{!domain-gap}%%
    "ContactHidden"
```

### Statements one per line

普通の領域、遷移、共通文は原文順で別々の行にし、セミコロンは加えません。
ほかの図種と同じです。
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[Venn](./venn.ja.md#statements-one-per-line) の図も、
普通の文を別々の行に置きます。
普通の領域、遷移、共通文を行に分ける形は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
Cynefin は文法上のセミコロンを持たず、
mermaid.js は普通の領域の後のセミコロンを拒否するので、セミコロンは加えません。
文字列の中の `;` のように、`;` がある行も、
ほかの行と同じように文の間で分けます。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)でまとめて残す行は除きます。
遷移と共通文には可視 EOL が要ります。
領域の構文に見える title の内容は一つの値のままにし、
空の説明ブロックも項目列を終える文として残します。
遷移文 2 つ、または `title` の代入 2 つを入れ替えると、図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、
または `accDescr` ブロック 2 つを入れ替えると、
アクセシビリティのテキストが変わります。

[corpus fixture: cynefin/tail-domain-semicolon]

[fixture: cynefin/statements-one-per-line/statement-boundaries]

[fixture: cynefin/statements-one-per-line/domain-before-title]

[fixture: cynefin/statements-one-per-line/common-apparent-domain]

[fixture: cynefin/statements-one-per-line/empty-description-redeclare]

[fixture: cynefin/statements-one-per-line/semicolon-line-broken]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex\"Left\"clear\"Right\"chaotic-->clear\nconfusion\"End\""`

出力
([statements-one-per-line/statement-boundaries-output.mmd](../tests/fixtures/cynefin/statements-one-per-line/statement-boundaries-output.mmd)):

```mmd
cynefin-beta
  complex
    "Left"
  clear
    "Right"
  chaotic --> clear
  confusion
    "End"
```

### Arrow spacing

`from --> to` の矢印全体の左右を普通の空白 1 個にし、端点の語と区別します。
矢印は 2 つの領域名の間に立つ印なので、左右に空白を 1 つ置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブに与えます。
矢印は分割せず、部品の間を折り返しません。
矢印の横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置き、
その場所の隠れた形の前にも、ディレクティブと同じく空白を 1 つ置きます。
`chaotic -->%%{!x}%% confusion` は `chaotic --> %%{!x}%% confusion`
と印字します。
隠れた形の後に続く空白とタブは、
`chaotic --> %%{!x}%% confusion` のように空白 1 つにします。
隠れた形の後の隙間は、形が後のものに接してしまう所で残します。
対象にするどの版も、`chaotic --> %%{!x}%%confusion` のように、
矢印の後のドメインに隠れた形が接する形を拒否し、
`chaotic %%{!x}%%--> confusion` のように、矢印に接する形は違う図に描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: cynefin/hidden-forms/hidden-unlabelled-gaps]
[fixture: cynefin/hidden-forms/hidden-gap-run]

[fixture: cynefin/arrow-spacing/arrow-bare]
[fixture: arrow-spacing/directive-beside-arrow]

[fixture: cynefin/arrow-spacing/arrow-label]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/global-directives/global-component-gaps]

入力（エスケープ表記）: `"cynefin-beta\ncomplex-->clear"`

出力
([arrow-spacing/arrow-bare-output.mmd](../tests/fixtures/cynefin/arrow-spacing/arrow-bare-output.mmd)):

```mmd
cynefin-beta
  complex --> clear
```

### Label colon

ラベルを端点から分けるため、
`to : "label"` のコロンの前後を普通の空白 1 個にします。
ラベルは遷移のものであって端点のものではないので、
コロンの前の空白は mermaid.js の文書の例が決めます。
コロンの後に空白を置いて書いた 4 件は、すべて前にも空白を置いています。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
ラベルなし、引用符の中が空、空白だけのラベルは別々の形として残します。
引用符の中が空のラベルは中身のないテキストなので印字し、
ラベルのない所にラベルを足す規則はありません。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
空白だけの遷移ラベルは、その空白を除くと SVG が変わるので、残します。
空のラベルと省略されたラベルは、書かれたまま残します。
コロンの横の隠れた形の前には、その場所のディレクティブと同じく、
空白を 1 つ置きます。
形が領域名やコロンの一部に読まれないためです。
`confusion%%{!x}%% : "x"` は `confusion %%{!x}%% : "x"` と、
`confusion :%%{!x}%% "x"` は `confusion : %%{!x}%% "x"` と印字します。
対象にするどの版も、`chaotic --> confusion %%{!x}%%: "x"` のように、
コロンが前の隠れた形に接すると、ラベルを違う図に描き、
`chaotic --> confusion : %%{!x}%%"x"` のように、
隠れた形が後のラベルに接する形を拒否します。
ラベルのコロンの横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
端点名と後ろのディレクティブは空白で分かれ、`clear%%{wrap}%%` とつながりません。

[corpus fixture: cynefin/db-empty-texts]
[fixture: label-colon/directive-beside-colon]

[fixture: cynefin/label-colon/colon-hidden-form-gap-kept]

[fixture: cynefin/label-colon/colon-tabs]

[fixture: cynefin/label-colon/colon-empty-double]

[fixture: cynefin/label-colon/colon-empty-single]

[fixture: cynefin/label-colon/colon-space-label]

[fixture: cynefin/arrow-spacing/arrow-bare]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/global-directives/global-component-gaps]

入力（エスケープ表記）:
`"cynefin-beta\nchaotic --> confusion\t:\t\t'ColonTabs'"`

出力
([label-colon/colon-tabs-output.mmd](../tests/fixtures/cynefin/label-colon/colon-tabs-output.mmd)):

```mmd
cynefin-beta
  chaotic --> confusion : "ColonTabs"
```

### Strings

項目と遷移ラベルの `StringLiteral` は原文の範囲のまま印字します。
エスケープ、空の値、HTML・entity、図固有の形に見える文字を保ちますが、
項目の中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`'` で囲まれた文字列は、内容に `'`、`"`、改行、U+2028、U+2029、バッククォート、
`#`、`<` がある場合を除き、`"` で囲んで印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
両端の空白の除去やエスケープの復号は値を変え得ます。
遷移のラベルの中の空白とタブの連なりも、空白 1 つにして印字します。

[fixture: cynefin/strings/strings-quotes]

[fixture: cynefin/strings/transition-label-spaces-collapsed]

[fixture: cynefin/strings/transition-label-tabs-collapsed]

[fixture: cynefin/strings/transition-label-runs-css-kept]

[fixture: cynefin/strings/single-quote-sensitive-kept]

[fixture: cynefin/strings/strings-padding]

[fixture: cynefin/strings/strings-known-escapes]

[corpus fixture: cynefin/lex-string-unknown-single]

[fixture: cynefin/strings/strings-quote-backslash]

[fixture: cynefin/strings/strings-number-looking]

[fixture: cynefin/strings/strings-hidden-looking]

[fixture: cynefin/strings/strings-global-in-value]

[fixture: cynefin/strings/strings-html-entity-accepted]

[fixture: cynefin/strings/strings-transition-escapes]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex 'Single' \"Double\" 'opposite \" quote' \"opposite ' quote\""`

設定: `{"singleQuote": true}`

出力
([strings/strings-quotes-output.mmd](../tests/fixtures/cynefin/strings/strings-quotes-output.mmd)):

```mmd
cynefin-beta
  complex
    "Single"
    "Double"
    'opposite " quote'
    "opposite ' quote"
```

### Empty domains

語だけの空領域を独立した行として残します。
以前の宣言を空リストで置き換え得るので、
単独では何も描かなくても削除すると図が変わり得ます。
[Venn](./venn.ja.md#statements-one-per-line) と
[flowchart](./flowchart.ja.md#1-行に-1-文) の図も、
普通の宣言や文を別々の行に置きます。
語だけの空領域を独立行にする形は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
かっこも項目も補いません。

[fixture: cynefin/empty-domains/empty-domain-alone]

[fixture: cynefin/empty-domains/empty-domain-chain]

[fixture: cynefin/empty-domains/empty-domain-last-reset]

入力（エスケープ表記）: `"cynefin-beta\ncomplicated"`

出力
([empty-domains/empty-domain-alone-output.mmd](../tests/fixtures/cynefin/empty-domains/empty-domain-alone-output.mmd)):

```mmd
cynefin-beta
  complicated
```

### Redeclarations

各領域ブロックと項目を原文順で残し、重複項目も confusion の全項目も保ちます。
後の宣言は前を置き換えます。
同じ領域のブロックを並べ替えると、図が変わります。
mermaid.js は項目を順序付きのリストに記録し、重複も別々の要素として残します。
confusion の描画される範囲を超えた項目も、Db に記録します。
項目の並べ替え、重複の削除、confusion の項目の打ち切りは、図を変えるので、
項目の順序とすべての出現を保ちます。

[corpus fixture: cynefin/db-all-fields]
[corpus fixture: cynefin/gram-item-duplicates]

[fixture: cynefin/redeclarations/domain-repeat-order]

[fixture: cynefin/redeclarations/items-duplicates]

[fixture: cynefin/redeclarations/confusion-overflow]

入力（エスケープ表記）:
`"cynefin-beta\nclear \"Earlier\"\ncomplex \"Partner\"\nclear \"Final\""`

出力
([redeclarations/domain-repeat-order-output.mmd](../tests/fixtures/cynefin/redeclarations/domain-repeat-order-output.mmd)):

```mmd
cynefin-beta
  clear
    "Earlier"
  complex
    "Partner"
  clear
    "Final"
```

### Transition occurrences

自己遷移、重複、未宣言の端点、空ラベルも含めて、全遷移を残します。
自己遷移が Db から消えても、残します。
重複の削除や空白だけのラベルの両端の空白の除去は読みを変え得ます。

[fixture: cynefin/transition-occurrences/transition-occurrences]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex-->clear:'First'\ncomplex-->clear:'Second'\ncomplex-->complex:'Self'\nclear-->clear\nconfusion-->chaotic:\"\""`

出力
([transition-occurrences/transition-occurrences-output.mmd](../tests/fixtures/cynefin/transition-occurrences/transition-occurrences-output.mmd)):

```mmd
cynefin-beta
  complex --> clear : "First"
  complex --> clear : "Second"
  complex --> complex : "Self"
  clear --> clear
  confusion --> chaotic : ""
```

### Title

共有の共通行配置で普通の外端空白を除き、非空値の前を空白 1 個にして、
内部の文字は保ちます。
ただし、内部の空白とタブの連なりは、空白 1 個で印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
title と非空値の間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するのと同じです。

題の行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。
空または空白だけの値は title だけにし、次行を値にしません。
値のない title の行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。
mermaid.js は題の行にある文のようなテキストも題として読むので、
次の文は独立した行に保ち、空の題の一部にしません。
引用符を文字列の区切りと解釈せず、Db が等しい外端を選びます。
空の代入によるリセットと注釈類の接触を残します。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[corpus fixture: cynefin/gram-title-inline-domain]

[fixture: title/title-directives-end-blanks-dropped]

`null` の title の区切り空白 1 個・タブは範囲の外にあります。
値の最初の文字より前にある、行の規則が無視する `;` は、
その前の空白が 1 文字でもそれ以上でも、隙間の項目です。
`title  ;T` と `title ;T` は同じように印字します。

[fixture: cynefin/semicolons/ignored-semicolon-title-value-second-space]
[fixture: cynefin/title/title-edges]

[fixture: cynefin/title/title-no-value]

[fixture: cynefin/title/title-whitespace-only]

[fixture: cynefin/title/title-quotes]

[fixture: cynefin/title/title-unmatched-quote]

[fixture: cynefin/title/title-empty-comment-global]

[fixture: cynefin/title/null-comment]

[fixture: cynefin/title/null-directive]

[corpus fixture: cynefin/common-title-comment-only]

[corpus fixture: cynefin/common-title-directive-only]

[corpus fixture: cynefin/lex-title-one-space]

[corpus fixture: cynefin/lex-title-one-tab]

入力（エスケープ表記）: `"cynefin-beta\ntitle\t  Title  inside\t\ttext  "`

出力
([title/title-edges-output.mmd](../tests/fixtures/cynefin/title/title-edges-output.mmd)):

```mmd
cynefin-beta
  title Title inside text
```

### Accessibility lines

共有の `accTitle: value` と `accDescr: value` の配置を使い、
コロンをキーワードに付け、非空値の前を空白 1 個にします。
空の代入はコロンで終え、次行には結合しません。
空のアクセシビリティの代入の行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。
mermaid.js は同じ行のコロン後の文字を値として読むので、
空のリセットと次の文を保つため、次の文は別の行に置きます。
普通の外端空白だけを除き、内部と注釈類の接触を保ち、
コロン後のかっこは行の値として残します。
共通の簡潔な形で、値を解釈し直さないためです。
`accDescr:` の値の中の空白とタブの連なりは空白 1 つで印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`accTitle:` の値の中の連なりも空白 1 つにしますが、
単独のタブはツールチップに出るので残します。

[fixture: cynefin/accessibility-lines/acc-title-single-tab-kept]

アクセシビリティのコロンは、図の 1 つの題か説明に値を与えます。
空白とタブについては、コロンをキーに付け、非空値の前に空白 1 個を置き、
行末の空白とタブを除く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
mermaid.js は `accDescr: {A}` を説明 `{A}` と読み、
`accDescr {A}` は説明 `A` と読むため、コロン後の波括弧は値の文字として残します。
値のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[corpus fixture: cynefin/common-colon-block-priority]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: cynefin/accessibility-lines/accessibility-padding]

[fixture: cynefin/accessibility-lines/accessibility-empty]

[fixture: cynefin/accessibility-lines/accessibility-whitespace-only]

[fixture: cynefin/accessibility-lines/accessibility-line-braces]

[fixture: cynefin/accessibility-lines/accessibility-quotes]

[fixture: cynefin/accessibility-lines/accessibility-trivia]

入力（エスケープ表記）:
`"cynefin-beta\naccTitle \t:  Access  Title \t\naccDescr\t:  Access\t\tDescription  "`

出力
([accessibility-lines/accessibility-padding-output.mmd](../tests/fixtures/cynefin/accessibility-lines/accessibility-padding-output.mmd)):

```mmd
cynefin-beta
  accTitle: Access Title
  accDescr: Access Description
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
空白だけの内部は `{}` にします。
Prettier は空の波括弧の内側に、空白を置きません。
空白とタブだけの説明ブロックの `{}` は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
波括弧を残すブロックでは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードと開始波括弧の間の空白とタブを、空白 1 つにします。
Prettier が `class A{}` を `class A {}` と印字するのと同じです。
ディレクティブを持つブロックは、それを残します。
Prettier が波括弧の中のコメントを残すのと同じで、
`accDescr {%%{wrap}%%}` は `accDescr {}` と印字しません。

[fixture: cynefin/description-blocks/description-directive-only]

普通の開始記号前の空白は結合します。
空白の結合も規則 1 が与え、Prettier は `class A`、改行、
`{}` も `class A {}` と印字します。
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
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
ブロック形式の説明の改行は mermaid.js が持つ値の一部です。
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
印字に残る U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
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
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
空ブロックの両方の波括弧に接するディレクティブは、接したまま残します。
Prettier は `x = {  /*c*/  };` を `x = {/*c*/};` と印字します。
そのため、波括弧の中のコメントだけには、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
空ブロック内のコメント・ディレクティブは共有の配置を保ちます。
値内の図固有の形に見える文字も値のままにします。

[test: accessibility blocks: cynefin runs before an ignored semicolon that text follows]
[test: accessibility blocks: cynefin runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: cynefin runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: cynefin no-break space before a comment line is left out]
[test: accessibility blocks: cynefin no-break space before a directive line after text is left out]
[test: accessibility blocks: cynefin no-break space in a block printed with the colon is left out]
[test: accessibility blocks: cynefin no-break space on the line of the brace before a comment line]
[fixture: cynefin/description-blocks/block-run-before-ignored-semicolon]
[fixture: cynefin/description-blocks/brace-on-a-later-line]
[fixture: description-blocks/blank-line-run-collapsed]
[fixture: description-blocks/blank-lines-at-the-start-dropped]
[fixture: description-blocks/blank-lines-at-the-end-dropped]
[fixture: cynefin/description-blocks/directive-star-interior-moved]
[test: accessibility blocks: cynefin line joined by a comment line keeps its spaces]
[test: accessibility blocks: cynefin line joined by a comment line before the brace]

[corpus fixture: cynefin/line-block-values]

[fixture: cynefin/description-blocks/description-empty]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-whitespace-closer-on-the-text-line]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: cynefin no-break-space-at-line-ends]
[test: accessibility blocks: cynefin line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: cynefin line-separator-after-the-opening-brace]
[test: accessibility blocks: cynefin no-break-space-before-brace-one-space]
[test: accessibility blocks: cynefin whitespace-before-line-separators-kept]
[test: accessibility blocks: cynefin whitespace-at-the-end-of-the-text]

[fixture: cynefin/description-blocks/description-touching]

[fixture: cynefin/description-blocks/description-spaced-edges]

[fixture: cynefin/description-blocks/description-plain-opener-newline]
[fixture: cynefin/description-blocks/description-plain-opener-newline-block-kept]

[fixture: cynefin/description-blocks/description-multiline-columns]

[fixture: cynefin/description-blocks/description-comment-only]

[fixture: cynefin/description-blocks/description-directive-only]

[fixture: cynefin/description-blocks/description-opener-comment]

[test: cynefin/description-blocks/description-unicode-empty]

[fixture: cynefin/description-blocks/description-native-looking-text]

[fixture: cynefin/description-blocks/opener-directive]

入力（エスケープ表記）:
`"cynefin-beta\naccDescr { \t\n \n}\nclear \"AfterEmpty\""`

出力
([description-blocks/description-empty-output.mmd](../tests/fixtures/cynefin/description-blocks/description-empty-output.mmd)):

```mmd
cynefin-beta
  accDescr {}
  clear
    "AfterEmpty"
```

### Hidden forms

`CynefinIgnoredText` は AST の各所有ノードで原文の範囲を一度だけ印字します。
対象は保持された前置部分、本文、領域名の後置部分、項目の前置部分・後置部分、
遷移の名前付きの隙間、共通文の後置部分です。
値は共通の除去を含みません。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
開始行は所属本文の段、内部と閉じ記号は元の列を保ちます。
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
項目先頭の形とその後のラベルは、保持した LF の後で項目の段にそろえます。
一つの一致範囲、後の有効な閉じ記号、別々の一致範囲、
失敗してコメントになった形を保ちます。

[fixture: cynefin/hidden-forms/hidden-domain-name]

[fixture: cynefin/hidden-forms/hidden-domain-empty]

[fixture: cynefin/hidden-forms/hidden-item-leading]

[fixture: cynefin/hidden-forms/hidden-item-trailing]

[fixture: cynefin/hidden-forms/hidden-body-after-domain]

[fixture: cynefin/hidden-forms/hidden-body-star-interior-moved]

[fixture: cynefin/hidden-forms/hidden-body-after-last-item]

[fixture: cynefin/hidden-forms/hidden-between-items]

[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]

[fixture: cynefin/hidden-forms/hidden-unlabelled-gaps]

[fixture: cynefin/hidden-forms/hidden-title-owner]

[fixture: cynefin/hidden-forms/hidden-acctitle-owner]

[fixture: cynefin/hidden-forms/hidden-descr-owner]

[fixture: cynefin/hidden-forms/hidden-block-owner]

[fixture: cynefin/hidden-forms/hidden-post-common-body]

[fixture: cynefin/hidden-forms/hidden-yaml-three-fences]

[fixture: cynefin/hidden-forms/hidden-yaml-two-matches]

[fixture: cynefin/hidden-forms/hidden-directive-later-closer]

[fixture: cynefin/hidden-forms/hidden-common-cut-source]

[fixture: cynefin/hidden-forms/hidden-native-fallback-comment]

[fixture: cynefin/hidden-forms/hidden-adjacent-one-match]

[fixture: cynefin/hidden-forms/leading-two-forms]

[fixture: cynefin/hidden-forms/hidden-item-after-closer-tab]

[corpus fixture: cynefin/hidden-domain-item-members]

[corpus fixture: cynefin/hidden-all-unit-gaps]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex%%{!name-owner}%%\n\"NameChild\""`

出力
([hidden-forms/hidden-domain-name-output.mmd](../tests/fixtures/cynefin/hidden-forms/hidden-domain-name-output.mmd)):

```mmd
cynefin-beta
  complex %%{!name-owner}%%
    "NameChild"
```

[fixture: cynefin/hidden-forms/review-hidden-following-pair]

[fixture: cynefin/hidden-forms/cynefin-domain-name-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-item-leading-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-item-suffix-hidden-edge]

[fixture: cynefin/hidden-forms/cynefin-hidden-yaml-opening-edge]

### Hidden boundaries

範囲外の消費 LF、同一行の接触、
閉じ記号の空白・タブは EOF
も含めて共有の隠れた形の隙間・ブロック規則で保ちます。
遷移と共通文の後置部分が LF を消費するときは予備の可視 LF が要り、
閉じ記号の余白が LF を可視のまま残す場合もあります。
余白がないと、対象の版の mermaid.js はどれも、次の行の文を、
間にコメント行があっても拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
次の文の前に空行かディレクティブの行があるとき、またテキストの終わりでは、
その余白を要る対象の版はなく（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）、
余白は除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
領域と項目には可視 EOL は要らないので、
その隠れた形の後の余白は除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
普通の端の改行の例外は見出し自身の隠れた形にだけ適用し、最初の文の後置部分は、
文が見出し行に残るときも、その文のものとして扱います。
複数の後置部分と可視 EOL 後の本文形も保ちます。

[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space-comment-line]
[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space-empty-line]
[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space-directive-line]

見出し、領域の開き、項目間に同じ行保持の判断を適用し、
項目末尾の図固有の `DIRECTIVE`・YAML もその判断に含めます。
その行の開きと子を同じ行に保ちます。
子だけを移すと見出し行の保護が失われ、次の整形が変わるためです。
形を所有するノードは変えず、行の配置を保ちます。

図固有の後置部分が同じ行を保つ場合も、
セミコロンで保護した区間は一度だけ印字します。
後置部分の所有ノードは保ちます。
その前で項目を重複させると、図が変わるためです。

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-without-hidden]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-directive]

[fixture: cynefin/hidden-boundaries/meeting-inline-directive-yaml]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-directive-only-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-unselected-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-directive]

[fixture: cynefin/hidden-boundaries/meeting-ignored-value-semicolon-yaml]

[corpus fixture: cynefin/semicolon-header-selected-parts]

[fixture: cynefin/hidden-boundaries/meeting-selected-gap-semicolon-yaml]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-directive]

[fixture: cynefin/hidden-boundaries/meeting-comment-line-yaml]

[fixture: cynefin/hidden-boundaries/meeting-blank-line-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ls-in-form-yaml]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-directive]

[test: cynefin/hidden-boundaries/meeting-ps-in-form-yaml]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-directive]

[fixture: cynefin/hidden-boundaries/meeting-empty-description-yaml]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-directive]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-yaml]

入力（エスケープ表記）: `"cynefin-beta complex \"A\" %%{{x}}%%\n"`

出力
([hidden-boundaries/header-inline-domain-item-directive-output.mmd](../tests/fixtures/cynefin/hidden-boundaries/header-inline-domain-item-directive-output.mmd)):

```mmd
cynefin-beta
  complex
    "A" %%{{x}}%%
```

[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-spare]

[fixture: cynefin/hidden-boundaries/boundary-suffix-yaml-spare]

[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space]

[fixture: cynefin/hidden-boundaries/boundary-suffix-yaml-tab]

[fixture: cynefin/hidden-boundaries/boundary-before-arrow-consumed]

[fixture: cynefin/hidden-boundaries/boundary-header-inline]

[fixture: cynefin/hidden-boundaries/boundary-header-consumed]

[fixture: cynefin/hidden-boundaries/boundary-header-body-suffix]

[fixture: cynefin/hidden-boundaries/boundary-after-visible-eol]

[fixture: cynefin/hidden-boundaries/boundary-multiple-suffix]

[fixture: cynefin/hidden-boundaries/boundary-eof-padding]

[fixture: cynefin/hidden-boundaries/boundary-eof-yaml]

[fixture: cynefin/hidden-boundaries/boundary-header-yaml]

[fixture: cynefin/hidden-forms/hidden-domain-name]

[fixture: cynefin/hidden-forms/hidden-item-trailing]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex-->clear%%{!spare}%%\n\nchaotic \"Spare\""`

出力
([hidden-boundaries/boundary-suffix-directive-spare-output.mmd](../tests/fixtures/cynefin/hidden-boundaries/boundary-suffix-directive-spare-output.mmd)):

```mmd
cynefin-beta
  complex --> clear %%{!spare}%%

  chaotic
    "Spare"
```

### Retained prefix

`textBeforeHeader` があれば共有の `keepsPrefix` で、
見出しキーワードを含む前置部分を保ちます。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
`---` の行の前の先頭 LF、通過した注釈類、再走査で読むディレクティブ、
実際の YAML と保持された YAML の順を保ちます。
ディレクティブの内部は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により書かれたままです。
無視された YAML の前の先頭 LF は、
[対象にする版の規則](./printed-form.ja.md#対象にする-mermaidjs-の版)
によって残します。
この規則は、対象にする版が別の形を異なって読むか描く場合に、元の形を残します。
掃除すると無視された YAML が有効なフロントマターになり、
対象にする版の mermaid.js のすべてで、title、設定、
受理が変わり得るためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: cynefin/retained-prefix/prefix-retained-yaml]

[fixture: cynefin/retained-prefix/prefix-leading-lf]

[fixture: cynefin/retained-prefix/prefix-real-and-retained]

[fixture: cynefin/retained-prefix/prefix-secondscan]

[fixture: cynefin/retained-prefix/prefix-passed-bare-ascii]

入力（エスケープ表記）:
`"%% ordinary prefix\n---\ntitle: RetainedOnly\nconfig: [\n---\ncynefin-beta\ncomplex \"PrefixItem\""`

出力
([retained-prefix/prefix-retained-yaml-output.mmd](../tests/fixtures/cynefin/retained-prefix/prefix-retained-yaml-output.mmd)):

```mmd
%% ordinary prefix
---
title: RetainedOnly
config: [
---
cynefin-beta
  complex
    "PrefixItem"
```

### Global directives

`Root` ディレクティブの原文と順を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`cynefin-beta %%{wrap}%% clear` の `%%{wrap}%%` は、
`cynefin-beta` と `clear` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。
普通の独立行は所属本文の段にし、項目間なら項目の段です。
独立したディレクティブを所属本文の段に置きます。
領域の項目間では 1 段深い項目の段にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
複数行の内部と、未完のディレクティブの中身は書かれたままにします。
順の入れ替えや JSON の変更は共通の除去が結合する文字を変え得るためです。
図固有の隠れたディレクティブは別の形として扱います。

[fixture: cynefin/global-directives/header-to-body]
[fixture: cynefin/global-directives/directive-star-interior-moved]

[fixture: cynefin/global-directives/global-component-gaps]

[fixture: cynefin/global-directives/global-separated-components]

[fixture: cynefin/global-directives/global-title-separator]

[fixture: cynefin/global-directives/global-native-fences]

[fixture: cynefin/global-directives/global-standalone]

[fixture: cynefin/global-directives/global-multiline]

[fixture: cynefin/global-directives/global-eof-free-text]

[fixture: cynefin/global-directives/between-items-contact]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex%%{wrap}%%-->%%{wrap}%%clear%%{wrap}%%:%%{wrap}%%'GlobalLabel'"`

出力
([global-directives/global-component-gaps-output.mmd](../tests/fixtures/cynefin/global-directives/global-component-gaps-output.mmd)):

```mmd
cynefin-beta
  complex %%{wrap}%% --> %%{wrap}%% clear %%{wrap}%% : %%{wrap}%% "GlobalLabel"
```

### Comments

普通の独立コメントは所属本文の段、項目間は項目の段、前置部分は第 1 列にします。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。
同じ行のコメントは同じ行に残します。
その前の空白とタブの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
印と内容を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有のコメントは CR・LF で終わり、LS・PS は内容です。
共有のコメント領域による行結合では内部の列を保ち、
印字する最初の行だけをそろえます。
移動すると所属が変わり得るためです。

[fixture: cynefin/comments/comment-prefix]

[fixture: cynefin/comments/comment-domain-header]

[fixture: cynefin/comments/comment-touching-item]
[fixture: cynefin/comments/comment-touching-directive-after-unclosed-directive]

[fixture: cynefin/comments/comment-separated-item]
[fixture: cynefin/comments/inline-gap-run-before-comment]

閉じていないディレクティブと同じ行に印字するテキストに接するコメントは、
間に閉じたディレクティブがなければ、そのディレクティブのものなので、
`%%{x y title a }%% b` のように接したままにします。
`%%{x y%%{a}%% title a }%% b` は `%%{x y%%{a}%% title a } %% b` と印字します。
テキストがディレクティブを残して次の行に移るときは、
コメントの前に空白を 1 つ置きます。
`cynefin-beta%%{x y:title a }%% b` は `cynefin-beta%%{x y:` と、
次の行の `title a } %% b` に印字します。
`complex "a%%{x y" "b"%% c` は、最後の行が `"b" %% c` になります。

[fixture: cynefin/comments/comment-after-unclosed-directive-of-its-line-touching]
[fixture: cynefin/comments/comment-after-a-closed-directive-after-an-unclosed-one-spaced]
[fixture: cynefin/header/comment-after-statement-after-unclosed-directive-spaced]
[fixture: cynefin/comments/comment-after-a-line-with-an-unclosed-directive-spaced]

[fixture: cynefin/comments/comment-standalone-body]

[fixture: cynefin/comments/comment-bare-triple]

[fixture: cynefin/comments/comment-inside-string]

[test: cynefin/comments/comment-unicode-join]

[test: cynefin/comments/comment-ls-native-content]

入力（エスケープ表記）: `"%% PrefixComment\ncynefin-beta\nclear \"Commented\""`

出力
([comments/comment-prefix-output.mmd](../tests/fixtures/cynefin/comments/comment-prefix-output.mmd)):

```mmd
%% PrefixComment
cynefin-beta
  clear
    "Commented"
```

### Blank lines

文、項目、注釈類の間の普通の ASCII 空行は最大 1 行にし、
文書・本文の端の空行を削ります。
空白だけの行も空行にします。
余分な間隔を増やさないためです。
Prettier は普通の空行の連なりを空行 1 行にし、
ブロックと文書の端の空行を削ります。
文、項目、注釈類の間と、文書・本文の端の普通の空行も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形にします。
値、説明、隠れた形・ディレクティブ内部、保持された前置部分、結合される領域、
セミコロンの保護、隠れた形に要る LF は各規則に従います。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: cynefin/blank-lines/blanks-between-items]

[fixture: cynefin/blank-lines/blanks-between-statements]

[fixture: cynefin/blank-lines/blanks-around-trivia]

[fixture: cynefin/blank-lines/blanks-hidden-excess]

入力（エスケープ表記）:
`"cynefin-beta\n\ncomplex \"BlankStart\"\n\n \t\n\n\"BlankEnd\"\n\n\n"`

出力
([blank-lines/blanks-between-items-output.mmd](../tests/fixtures/cynefin/blank-lines/blanks-between-items-output.mmd)):

```mmd
cynefin-beta
  complex
    "BlankStart"

    "BlankEnd"
```

### Trailing whitespace

見出し、領域の語、完成した項目・遷移、説明の閉じ記号の後の、
害のない外側の ASCII 余白を削ります。
Prettier は普通の行末に、空白とタブを残しません。
完成した構造上の単位の後の余白の除去は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
値の継続行、ディレクティブ・隠れた形の内部、必要な閉じ記号の余白、
保護区間は保ち、コメントは [Comments](#comments) に従います。
全物理行の両端の空白の除去は値や受理を変え得るので、所有ノードごとに決めます。
複数行の引用符の項目の中の行末の空白とタブは、書かれたまま残します。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
隠れた `---` ブロックを開く行も例外で、
行末の空白とタブを削ります（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。

[fixture: cynefin/trailing-whitespace/trailing-structure]

[fixture: cynefin/trailing-whitespace/trailing-string-value]

[fixture: cynefin/trailing-whitespace/trailing-comment]

[fixture: cynefin/trailing-whitespace/trailing-hidden-opener]

入力（エスケープ表記）:
`"cynefin-beta \t\ncomplex \t\n\"StructuralTail\" \t\nclear-->chaotic \t\naccDescr {Done} \t"`

出力
([trailing-whitespace/trailing-structure-output.mmd](../tests/fixtures/cynefin/trailing-whitespace/trailing-structure-output.mmd)):

```mmd
cynefin-beta
  complex
    "StructuralTail"
  clear --> chaotic
  accDescr: Done
```

### Semicolons

全セミコロンを残します。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の `:` が空白を挟まずに `#` に届き、
その後に `;` があるときに働きます。
最初のキーワードの後の最初の `:` から、保つ最後の `;` の前の最後の `#` まで、
文内の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
ただし、そこに空白を入れても崩れない一致より後の隙間は除きます。
`complex "style:#x""#y;"` では、項目の間に空白を入れます。
範囲の外は、この図種の通常の規則に従い、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
引数を取るキーワードと、値が続く並びに与える空白 1 つを、
ドメインのキーワードと項目の間、および続く項目の間に置きます。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残し、そのテキストの外のドメインと項目の隙間は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロック内の行を開く行より 1 段深く置く形に従い、ドメインを単独の行に、
項目を 1 段深く置きます。
それ以外の複数行の文は、1 行の文と同じように整形します。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]
[fixture: semicolons/semi-line-other-value]
[fixture: semicolons/protected-domain-and-item-gaps]
[fixture: semicolons/protected-multiline-domain-item-gap]
[fixture: semicolons/gap-after-complete-match]

項目を接したままにするかどうかを決めるとき、
[隠れた形](#hidden-forms)の中の `;` を考慮しないのは、
`;` を取り除いても同じ範囲に同じ形が成り立つときだけです。
`;` は `%%{` と `}%%` の間の本文か、
YAML ブロックの開きの行と閉じの行の間の本文にある必要があります。
たとえば、
`complex   "style:""#x" %%{!note;}%%` は `complex "style:" "#x" %%{!note;}%%`
と印字します。
`%%;{!x}%%` と `%%{!x};%%` は、行の規則が `;` を取り除いて初めて、
開きの記号や閉じの記号がそろいます。
YAML ブロックの開きの行の `-;--` や `---;` も、
行の規則が `;` を取り除く必要があります。
`cynefin-beta:complex "style:""#x;"` では、
値の中の `;` のために項目を接したままにします。

[fixture: semicolons/semicolon-in-dropped-text]
[fixture: semicolons/header-colon-before-semicolon-in-dropped-text]
[fixture: semicolons/semicolon-in-yaml-body]
[fixture: semicolons/semicolon-in-hidden-directive-opener]
[fixture: semicolons/semicolon-in-hidden-directive-closer]
[fixture: semicolons/semicolon-in-yaml-opening-dashes]
[fixture: semicolons/semicolon-after-yaml-opening-dashes]
[fixture: semicolons/header-colon-before-kept-items]

接する要素の間に空白を入れると mermaid.js が無視していた `;` を読むときは、
要素を接したままにします。
1 行に書いた項目は、同じ行に残します。
整えるのは字下げ、項目の引用符、見出しのコロンだけで、
最初の項目は [`;` を含む行](./compatibility.ja.md#-を含む行)
のとおり見出しの次の行に移ります。
`complex "style:"accDescr{# x %% y};` では、
`%%` のために波括弧を残すときも `:` が `#` に届く必要があります。
`accDescr` の前に空白を入れると、
閉じ波括弧の後にディレクティブがあっても mermaid.js が `;` を拒否します。
`complex "classDef:""#x" accDescr{};` の項目の間に空白を入れても同じです。

[fixture: semicolons/touching-items-with-single-quotes]
[fixture: description-blocks/percent-before-ignored-semicolon]
[fixture: description-blocks/directive-after-percent-block]
[fixture: description-blocks/touching-items-before-empty-block]

`complex "style:"accDescr{# d; x}` では、
`accDescr` の前に空白を入れると説明が `# d x` から `# d; x` に変わります。
ブロック内の `%%` の前の `;` も説明に入り得ます。
`complex "style:#a classDef:"accDescr{# x;};` では、
`style` の規則が最後の `;` を引き続き無視しても、
`classDef` の規則が最初の `;` を無視しなくなり、説明に入ります。

[fixture: description-blocks/ignored-semicolon-inside-text]
[fixture: description-blocks/ignored-semicolon-before-percent]
[fixture: description-blocks/ignored-semicolons-inside-and-after]

ブロックがなくても、`"style:""#x;"` の項目を離すと 2 番目のラベルが変わります。
`;` が項目の間や次のドメインの項目の後にあるときは、
`:` が `#` に届かなくなると mermaid.js が行を拒否します。

[fixture: semicolons/match-across-items]
[fixture: semicolons/match-before-item-separator]
[fixture: semicolons/match-across-domains]

ドメインの文の 2 行目以降で、2 つの項目の間の空白がこの一致を崩すときは、
その 2 つを接したままにします。
2 つが文の最後の行にあれば、文の改行と空白も書かれたまま残します。
その行は、ドメインの行より 1 段深い、ドメインの項目の段に字下げします。
たとえば、`complex` の次の行の行頭にある `"style:""#line;"` はその段に字下げし、
`complex   "plain""next"` の空白は残します。
後の行にも項目が続くときは、2 つの項目を、
同じ行で後に続くものと一緒の行に印字します。
後の行の項目には [Domains and items](#domains-and-items) の決まりを適用します。
たとえば、`"after"   "next"` は 2 行に分けます。
文の最後の行が `;` を持つ項目 1 つだけのときと、
[`;` を含む行](./compatibility.ja.md#-を含む行)で項目が同じ行に残るときは、
後の行は字下げを除いて書かれたまま残します。
最後の行が `"tail;"` なら、その前の `"after"   "next"` は分けません。
最後の行が `"a" "b;"` なら、2 つの項目を 2 行に印字し、
その前の行には上の決まりを適用します。

[fixture: semicolons/later-lines-before-second-semicolon]
[fixture: semicolons/later-line-with-second-semicolon]
[fixture: semicolons/touching-items-on-next-line]
[fixture: semicolons/touching-items-after-first-line]
[fixture: semicolons/touching-items-before-later-items]
[fixture: semicolons/touching-items-with-follower-before-later-items]

一致が `"style:#x"` の中のものだけのときや、
`;` が後続のコメントの中にしかないときは、`accDescr` の前に空白を入れます。
`complex "style:#x" "classDef:"accDescr{# before; after};` では、
`classDef` が一致するには項目とブロックが接している必要があるので、
空白を入れません。
`:` から `#` までの間で項目とブロックの両方に接するディレクティブは、
両方に接したままにします。
行を整形するときは、項目の前の空白を 1 個にまとめます。
`complex    "style:"%%{wrap}%%accDescr{# d};` は、
4 個の空白も含めて書かれたまま残します。

[fixture: description-blocks/match-inside-item]
[fixture: description-blocks/semicolon-in-following-comment]
[fixture: description-blocks/directive-touching-block]
[fixture: description-blocks/spaces-before-item-touching-directive-kept]
[fixture: description-blocks/class-def-match-needs-contact]

保護した最初の行は所属本文の段にし、項目なら項目の段にします。
中身は保ちます。
`;` のために書かれたまま残る文の後の行は、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)のとおりに、
字下げします。
区間はディレクティブとコメント領域の結合を含め、mermaid が読む形で数えます。
cynefin は文法上のセミコロンを持たないので `verbatimStyleLines` は `false` で、
普通の style・classDef の語の行も整形します。
同じ行に別の `;` がある場合、選択されたセミコロンを削除すると、図が変わります。
mermaid.js の行の規則が、もう一方を無視するようになるためです。
条件を満たす語の位置も保ちます。
引用符で囲んだ項目の `style:#` を次の項目へ移すと、mermaid.js は拒否します。

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-without-hidden]

[fixture: cynefin/hidden-boundaries/header-inline-domain-item-directive]

[fixture: cynefin/semicolons/semi-selected-outside-string]

[fixture: cynefin/semicolons/semi-selected-before-arrow]

[fixture: cynefin/semicolons/semi-selected-string]

[fixture: cynefin/semicolons/semi-classdef]

[fixture: cynefin/semicolons/semi-nontrigger]

[fixture: cynefin/semicolons/semi-two-passes]

[fixture: cynefin/semicolons/semi-entity]

[fixture: cynefin/semicolons/semi-directive-rejoined]

[fixture: cynefin/semicolons/semi-plain-style-line-formats]

[fixture: cynefin/semicolons/semi-style-label-line-formats]

[fixture: cynefin/semicolons/semi-hidden-fence-cut]

[fixture: cynefin/semicolons/semi-line-other-value]

[fixture: cynefin/semicolons/semi-multiline-global-word]

[test: cynefin/semicolons/semi-ls-segment-owned]

[test: cynefin/semicolons/semi-ps-segment-owned]

[fixture: cynefin/semicolons/semi-item-body-indentation]

[fixture: cynefin/semicolons/last-item-protected]

[fixture: cynefin/semicolons/cross-domain-suffix]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex \"style:#fixed\";\"SuffixItem\""`

出力
([semicolons/semi-selected-outside-string-output.mmd](../tests/fixtures/cynefin/semicolons/semi-selected-outside-string-output.mmd)):

```mmd
cynefin-beta
  complex
    "style:#fixed";
    "SuffixItem"
```

[fixture: cynefin/semicolons/review-semicolon-following-pair]

[fixture: cynefin/semicolons/review-semicolon-following-pair-next-line]

[fixture: cynefin/semicolons/review-style-selected-inside-string]

[fixture: cynefin/semicolons/review-semicolon-intervening-item]

[fixture: cynefin/semicolons/review-selected-after-string]

[fixture: cynefin/semicolons/review-semicolon-two-domains]

[fixture: cynefin/semicolons/cynefin-item-line-protected-next-domain]

[fixture: cynefin/semicolons/cynefin-domain-end-before-transition]

入力（エスケープ表記）: `"cynefin-beta\ncomplex \"a;\" clear \"b\" \"c\""`

出力
([semicolons/review-semicolon-following-pair-output.mmd](../tests/fixtures/cynefin/semicolons/review-semicolon-following-pair-output.mmd)):

```mmd
cynefin-beta
  complex
    "a;"
  clear
    "b"
    "c"
```

2 つの文の間で行の規則が無視する `;` は、前に書かれた空白によらず、
直前のトークンに付けます。
2 つの文の間で行を分けるところでは、`;` を行の終わりに置きます。
同じ行に残すところでは、文の間の隙間には空白 1 つを置くので、
後ろに空白 1 つを置きます。
キーワードの直後に書かれた空白は、空白 1 つにして残します。
`%%{%%{wrap}%%init: {"label":"style:#x"}}%%` の後では、
`cynefin-beta ;complex "A"` の空白を保ちます。
`;` がキーワードに接する `cynefin-beta; complex "A"` は、
対象にするどの版も拒否します。

[fixture: semicolons/ignored-semicolon-space-before-attached]
[fixture: semicolons/ignored-semicolon-space-both-attached]
[fixture: semicolons/ignored-semicolon-space-after-kept]
[fixture: semicolons/ignored-semicolon-after-header-keyword-kept]
[fixture: semicolons/semi-selected-outside-string]
[corpus fixture: cynefin/semicolon-chaotic-parts]

### Multiline values

`printWidth` では折り返しません。
flowchart も折り返しません（[折り返し](./flowchart.ja.md#折り返し)を参照）。
これは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がその形を与えます。
領域・項目の分割を除き、文字列の物理的な内容、遷移ラベルの行、継続列、
内部空行を保ちます。
説明本文は前述の共有の字下げを使います。
遷移部品は書かれた行に残します。
矢印の前で改行すると、mermaid.js は拒否します。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` の前に、
コメントかディレクティブが独立した行にあるときは、`{` が置かれた自分の行で、
そのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。

[fixture: cynefin/description-blocks/brace-on-a-later-line]

[fixture: cynefin/multiline-values/long-line-unwrapped]

[fixture: cynefin/multiline-values/multiline-string-columns]

[fixture: cynefin/multiline-values/multiline-label-columns]

入力（エスケープ表記）:
`"cynefin-beta\ncomplex-->clear:\"A deliberately long transition label that stays on its authored physical line\""`

設定: `{"printWidth": 20}`

出力
([multiline-values/long-line-unwrapped-output.mmd](../tests/fixtures/cynefin/multiline-values/long-line-unwrapped-output.mmd)):

```mmd
cynefin-beta
  complex --> clear : "A deliberately long transition label that stays on its authored physical line"
```

### Frontmatter yaml

安全な実際のフロントマターだけを共有の保護付き YAML 整形処理に通し、
Db が同じで Prettier が印字する YAML を選びます。
不正な YAML、HTML の危険、整形で囲みができる本文は、
共有の保護に従って保持します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
YAML の入れ子・ブロックスカラーは `tabWidth` が 0 でも正の最小幅を使います。
保持された・図固有の YAML は原文のままにし、
空 title によるフロントマターへのリセットも残します。

[fixture: cynefin/frontmatter-yaml/frontmatter-safe-yaml]

[fixture: cynefin/frontmatter-yaml/frontmatter-indented-fence]

[fixture: cynefin/frontmatter-yaml/frontmatter-delimiter-padding]

[fixture: cynefin/frontmatter-yaml/frontmatter-html-guard]

[fixture: cynefin/frontmatter-yaml/frontmatter-zero-positive-indent]

[fixture: cynefin/frontmatter-yaml/frontmatter-title-reset]

[fixture: cynefin/frontmatter-yaml/frontmatter-opaque-invalid-config]

[corpus fixture: cynefin/config-fontfamily-keeps-title]

[corpus fixture: cynefin/div-invalid-keeps-config]

[fixture: cynefin/frontmatter-yaml/frontmatter-fence-guard]

[test: cynefin/specified-readings/divergence-opaque-yaml]

入力（エスケープ表記）:
`"---\ntitle: 'SafeYaml'\nconfig: {cynefin: {width: 1000}}\n---\ncynefin-beta\nclear \"YamlBody\""`

出力
([frontmatter-yaml/frontmatter-safe-yaml-output.mmd](../tests/fixtures/cynefin/frontmatter-yaml/frontmatter-safe-yaml-output.mmd)):

```mmd
---
title: "SafeYaml"
config: { cynefin: { width: 1000 } }
---
cynefin-beta
  clear
    "YamlBody"
```

### Line terminators and unicode

共有の埋め込み先方針で CR・CRLF を LF として読み、
値や隠れた形の内部も設定の LF・CRLF・CR で出力します。
LS・PS・NBSP・BOM は、共通値の外端と普通の説明開始記号前の空白を除き、
字句上の役割を保ちます。
一律に余白とすると値を変えたり、拒否入力を修復したりするためです。
cynefin 図の引用符で囲んだ名前の中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
先頭 BOM は Prettier が除去・復元するため、
元のフロントマターの状態とバイト一致は保証しません。

[test: cynefin/line-terminators-and-unicode/eol-bare-cr]
[test: cynefin: a U+2028 inside a quoted name]

[test: cynefin/line-terminators-and-unicode/eol-crlf-string]

[test: cynefin/line-terminators-and-unicode/eol-output-crlf-hidden]

[test: cynefin/line-terminators-and-unicode/eol-output-cr]

[test: cynefin/line-terminators-and-unicode/unicode-string-owned]

[test: cynefin/line-terminators-and-unicode/unicode-common-edge]

[test: cynefin/line-terminators-and-unicode/unicode-block-opener]

[test: cynefin/line-terminators-and-unicode/bom-leading-host]

[corpus fixture: cynefin/line-ls-gap]

[corpus fixture: cynefin/space-nbsp-body]

### Source order

領域、項目、遷移、共通の代入、本文の隠れた形の全出現を原文順で残します。
遷移文 2 つ、`complex` 領域の項目 2 つ、
または `title` の代入 2 つを入れ替えると、図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、または `accDescr` ブロック 2 つを、
空のものも含めて入れ替えると、アクセシビリティのテキストが変わります。
空の共通代入もリセットとして残します。

[fixture: cynefin/source-order/source-interleaving]

[fixture: cynefin/source-order/source-common-empty-resets]

入力（エスケープ表記）:
`"cynefin-beta\nclear \"EarlyClear\"\ntitle EarlyTitle\ncomplex-->clear:'EarlyMove'\ncomplex \"LaterComplex\"\naccTitle: Accessible\nclear \"FinalClear\"\ntitle FinalTitle"`

出力
([source-order/source-interleaving-output.mmd](../tests/fixtures/cynefin/source-order/source-interleaving-output.mmd)):

```mmd
cynefin-beta
  clear
    "EarlyClear"
  title EarlyTitle
  complex --> clear : "EarlyMove"
  complex
    "LaterComplex"
  accTitle: Accessible
  clear
    "FinalClear"
  title FinalTitle
```

### Final newline

普通の受理ファイルは設定の改行 1 個で終えます。
空領域、最後のコメント、閉じた隠れた形も同じです。
ファイルの終わりをそろえるため、普通の末尾空行は削ります。
Prettier は普通の文書を改行 1 個で終え、末尾に空行を残しません。
普通の受理ファイルの末尾も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形にします。
保持された前置部分の境界、隠れた形に要る余白、保護された終わりを優先します。
閉じていないディレクティブの後にも、テキストは改行 1 つで終わります。

[fixture: cynefin/final-newline/final-newline-domain]

[fixture: cynefin/final-newline/final-newline-empty-domain]

[fixture: cynefin/final-newline/final-newline-comment]

[fixture: cynefin/final-newline/final-newline-closed-hidden]

[fixture: cynefin/final-newline/final-newline-trailing-blanks]

[corpus fixture: cynefin/header-only]

[corpus fixture: cynefin/header-colon]

入力（エスケープ表記）: `"cynefin-beta\ncomplex \"FinalItem\""`

出力
([final-newline/final-newline-domain-output.mmd](../tests/fixtures/cynefin/final-newline/final-newline-domain-output.mmd)):

```mmd
cynefin-beta
  complex
    "FinalItem"
```

### Specified readings

既存の六つの差異に従います。
directive-as-token-boundary、ignored-semicolon-as-token-boundary、
html-tag-in-frontmatter、embedded-data-opaque、bare-percent-line-before-header、
c4-keyword-anywhere です。
cynefin 固有の受理を決める設定キーや差異は加えません。
素の mermaid.js による拒否には素の mermaid.js の Db がないので、
利用できる指定読みと埋め込みデータの効果を使います。
単独の構文解析失敗は出力せず構文エラーとし、Markdown は埋め込みを辞退して、
拒否された図の本文を埋め込み先に任せます。

[test: cynefin/specified-readings/divergence-opaque-yaml]

[test: cynefin/specified-readings/divergence-c4-string]

[test: cynefin/specified-readings/divergence-html-cross]

[test: cynefin/specified-readings/divergence-bare-unicode]

[corpus fixture: cynefin/directive-arrow-inside]

[corpus fixture: cynefin/semicolon-arrow-inside]

[corpus fixture: cynefin/gram-domain-braces]

### Markdown fences

共有の Markdown 接続で、外側の字下げを除いた図の本文に同じ規則を適用します。
埋め込み先が囲み・リスト・引用の字下げを決め、最終コード行の余白を削ります。
内部の隠れた形に要る余白は保護します。
末尾の隠れた形の後には、
単独整形でも余白を印字しません（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
実際の埋め込み先出力と 3 回の冪等を、単独の図の本文の Db 一致と別に検査します。

[test: cynefin Markdown: top-level]

[test: cynefin Markdown: list]

[test: cynefin Markdown: quote]

[test: cynefin Markdown: zero]

[test: cynefin Markdown: tabs]

[test: cynefin Markdown: hidden-boundary]

[test: cynefin Markdown: header-hidden]

[test: cynefin Markdown: prefix]

[test: cynefin Markdown: frontmatter]

[test: cynefin Markdown: final-hidden-padding]

[test: cynefin Markdown: rejected]

入力:

````markdown
```mermaid
cynefin-beta:complex"FencedAlpha"'FencedBeta'
```
````

出力:

````markdown
```mermaid
cynefin-beta
  complex
    "FencedAlpha"
    "FencedBeta"
```
````
