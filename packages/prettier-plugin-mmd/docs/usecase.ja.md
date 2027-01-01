# Usecase formatting rules

英語版: [usecase.md](./usecase.md)

[書かれた構文の木](../../spec/docs/ast/usecase.ja.md)から、
[usecase の仕様](../../spec/docs/diagrams/usecase.ja.md)に従い、
`usecase-beta` を整形します。
各規則は選択の理由を説明し、共有の規則をその理由とともに参照し、
規則の文から作った fixture を引用します。
入力はエスケープした JSON 文字列で示し、
出力ブロックは各規則の fixture 一つを写します。
Unicode、制御文字、CR は `usecase-cases.ts` 内でエスケープします。

HWS は ASCII の水平空白、U+0020 SPACE と U+0009 TAB を指します。
LS は U+2028 LINE SEPARATOR、PS は U+2029 PARAGRAPH SEPARATOR を指します。

整形は共有の失敗経路に従います。
単独ファイルのパーサーの失敗は `SyntaxError` とし、
拒否する Markdown 本文はホストへ返します。
ヘッダー、セミコロンで区切った文、別名、連鎖、入れ子の境界、未解決 note、
図種固有の検証、未完の文字列は修復しません。
usecase は、固有のメタデータを含む未完の一重引用文字列も拒否します。
class の未完のバッククォート名の EOF 規則は適用しません。

[corpus fixture: usecase/header-uppercase]
[corpus fixture: usecase/gram-two-statements-line]
[corpus fixture: usecase/gram-entity-as-alias]
[corpus fixture: usecase/gram-arrow-chain]
[corpus fixture: usecase/gram-boundary-nested]
[corpus fixture: usecase/gram-note-unresolved]
[corpus fixture: usecase/gram-metadata-unknown-key]
[corpus fixture: usecase/lex-plain-unclosed]
[corpus fixture: usecase/lex-native-single-quote-comment-region-lf]

受理する乖離は、
[互換性](./compatibility.ja.md#usecase-native-syntax-and-authored-values)
の指定の読みに従います。
既存の識別子は `directive-as-token-boundary`、
`ignored-semicolon-as-token-boundary`、`html-tag-in-frontmatter`、
`embedded-data-opaque`、`c4-keyword-anywhere`、
`bare-percent-line-before-header` の六つです。
すべての `div-` 入力を受理するわけではありません。
拒否と印付きのケースを含む全コーパスを、
共有の整形とコーパスのテストで検査します。
元の Mermaid が拒否した場合、元の Db はありません。

[corpus fixture: usecase/div-directive-in-id]
[corpus fixture: usecase/div-semicolon-identifier-selected]
[corpus fixture: usecase/div-html-frontmatter-acc-title-db]
[corpus fixture: usecase/div-gram-json-unquoted-key]
[corpus fixture: usecase/div-detect-c4-label]
[corpus fixture: usecase/div-comment-preheader-bare]

## Rules

### Header

図の始まりを見つけやすくするため、正確な小文字の `usecase-beta` を先頭列に置き、
本文を次の行から置きます。
外側の ASCII 空白とタブを除き、方向は独立した文のままにします。
ヘッダーの行の終わりにある ASCII の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により除きます。
ヘッダーだけの入力も受理し、通常の末尾改行を加えます。
大文字、安定版の名前、同じ行の本文を持つ拒否入力は、共有の失敗経路に従います。
前のコメントとディレクティブは後述の規則に従います。

[fixture: header/header-column] [fixture: header/leading-trivia-empty]
[corpus fixture: usecase/spec-usecase-parser-7ae00acb]

入力（エスケープ表記）: `" \tusecase-beta  \nA"`

出力
([header/header-column-output.mmd](../tests/fixtures/usecase/header/header-column-output.mmd)):

```mmd
usecase-beta
  A
```

### Indentation

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
文はヘッダーより設定の 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
境界内の宣言を開始文より 1 段深くし、`end` は開始文に揃えます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: system-boundaries/boundary-header-comment-empty]

1 段は `tabWidth` と `useTabs` に従い、既定は空白 2 個、
タブを使う場合は各段に 1 個です。
usecase では字下げが読みを決めないので、`tabWidth: 0` は 0 のままです。
アクセシビリティは先頭列でも ASCII 空白の後でもアクセシビリティのままです。
YAML は共有の最小幅 1 を保ちます。
幅 0 のブロックスカラーは拒否され、
幅 0 の入れ子の `config` の値は違って描かれるからです。
詳しくは [フロントマター](./compatibility.ja.md#フロントマター)
を参照してください。
値とディレクティブの継続行は書かれた列を保ち、
対象となる JSON の余白は [JSON の表](#json-tables) に従います。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: native-metadata/metadata-key-multiline-directive]
[fixture: native-metadata/metadata-scalar-multiline-directive]
[fixture: classes-and-styles/css-name-multiline-directive]
[fixture: json-tables/json-prefix-id-at-multiline-directive]
[fixture: indentation/indent-depth] [fixture: indentation/indent-four]
[fixture: indentation/indent-tabs] [fixture: indentation/indent-zero]
[fixture: indentation/indent-zero-a11y] [fixture: indentation/indent-zero-tabs]
[fixture: indentation/boundary-comments-before-end]
[fixture: indentation/zero-tabs-boundary]
[fixture: indentation/value-and-json-columns]
[fixture: frontmatter-yaml/frontmatter-zero-scalar]
[fixture: frontmatter-yaml/frontmatter-zero]

入力（エスケープ表記）:
`"usecase-beta\nsystemBoundary Portal\nactor User\nTask(Work)\nend\nUser-->Task"`

出力
([indentation/indent-depth-output.mmd](../tests/fixtures/usecase/indentation/indent-depth-output.mmd)):

```mmd
usecase-beta
  systemBoundary Portal
    actor User
    Task("Work")
  end
  User --> Task
```

### Statements and semicolons

図種固有の各文は、文法が要求する物理行を保ちます。
セミコロンは文を区切らず、actor の一覧はコンマを使います。
[スタイル文の末尾のセミコロン](#semicolons-at-the-end-of-a-style-statement)
の例外を除き、セミコロンを保ちます。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたるアクセシビリティの文は、
行を空白 1 つか何も挟まずにつなぐと行の規則が無視する `;` が変わりうる場合、
各区間の頭から最後の保つ `;` までを書かれたまま残します。
それ以外の複数行の文は、文字列の中とメタデータの項目の間の改行と、
[固有メタデータ](#native-metadata)が述べる場合は、
ディレクティブだけを持つブロックの改行を保ちます。
行の規則はそれらの行を別々に読み、文は 1 行の文と同じように整形します。

[fixture: statements-and-semicolons/stretch-kept-rest-formatted]
[fixture: statements-and-semicolons/no-stretch-formatted]
[fixture: statements-and-semicolons/multiline-string-segments-kept]
[fixture: json-tables/kept-body-line]
[fixture: native-metadata/metadata-selected-semicolon-between-properties]
[fixture: stereotypes/padding-removed-after-string-over-lines]
[fixture: stereotypes/padding-removed-after-metadata-over-lines]
[test: usecase: U+2029 removed after a string over two lines]
[test: usecase: U+2029 in the padding of a stereotype after metadata over lines]
[fixture: direction-and-accessibility/block-trailing-semicolon]

二つの文字列処理、コロンとハッシュの間の空白の有無、Unicode の区間境界、
未完ディレクティブを止めるセミコロンの読みを保ちます。

[fixture: statements-and-semicolons/statements-lines]
[fixture: statements-and-semicolons/semicolon-label-content]
[fixture: statements-and-semicolons/semicolon-selected-boundary]
[fixture: statements-and-semicolons/semicolon-selected-retarget-kept]
[fixture: statements-and-semicolons/safe-suffix-after-kept-value]
[fixture: statements-and-semicolons/selected-directive-prefix]

入力（エスケープ表記）:
`"usecase-beta\n actor  Reader\nRead(Inspect)\nReader-->Read"`

出力
([statements-and-semicolons/statements-lines-output.mmd](../tests/fixtures/usecase/statements-and-semicolons/statements-lines-output.mmd)):

```mmd
usecase-beta
  actor Reader
  Read("Inspect")
  Reader --> Read
```

### Declarations

`actor` の後の空白は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとその値の間の空白とタブに与える空白 1 個です。
Prettier が `return  x` を `return x;` と印字するためです。
それ以外は、ER の[実体](./er.ja.md#実体)を再利用します。
`actor` の後は空白 1 個、id と形の区切りは詰め、
ラベルの外側の ASCII 空白を除き、actor の項目はコンマと空白で区切ります。
1 つの `actor` キーワードが導入する別々のアクターの出現を、見える形にします。
メタデータと class の接尾辞は詰めて印字します。
メタデータの `@{` は、直前のものに接します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
flowchart の形を取るからです。
flowchart の `@{` はノードに接します。
mermaid.js が `A @{` を拒否するためです（詳しくは
[トークンの間の空白](./flowchart.ja.md#トークンの間の空白)を参照してください）。
`:::` の後のクラスは、文が 1 つのものを指す仕方の一部です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
ステレオタイプの隙間は、[class に揃えた規則](#stereotypes)に従います。
明示 id、楕円と長方形の綴り、markdown ラベル、接尾辞の順序、
宣言と参照のすべての出現を保ちます。
丸括弧と角括弧は、入れ替えると、どちらの配置でも図が変わるため、
use case の形を保ちます。
接尾辞は固有の文法に従い、actor と use case ではメタデータ、ステレオタイプ、
class の順、境界ではメタデータ、class の順に保ちます。
ステレオタイプや class の後にメタデータを置くと、mermaid.js は拒否します。
名前とラベルは、例で使われている形で印字します（[引用符](#quotes) を参照）。
生成 id や解決後の actor を、書かれた端点の代わりにはしません。
境界内のメタデータ形式は宣言、最上位の形式は更新のままです。
別名や形を作らず、書かれた構文を見える形にします。

[corpus fixture: usecase/gram-label-padding]
[corpus fixture: usecase/gram-note-empty]
[corpus fixture: usecase/gram-actor-suffix-metadata-after-stereotype]
[corpus fixture: usecase/gram-entity-class-before-metadata]

[fixture: declarations/actor-list] [fixture: declarations/entity-shapes]
[fixture: declarations/suffixes] [fixture: declarations/generated-name]
[fixture: declarations/shape-change-kept]
[fixture: declarations/reference-not-redeclared]
[fixture: declarations/actor-source-occurrence]

入力（エスケープ表記）:
`"usecase-beta\nactor  User ( Person ) , Clerk('Desk') , \"Guest\""`

出力
([declarations/actor-list-output.mmd](../tests/fixtures/usecase/declarations/actor-list-output.mmd)):

```mmd
usecase-beta
  actor User("Person"), Clerk("Desk"), Guest
```

### Labels

markdown はラベルの種類を変えるため、markdown ラベルは種類を保ちます。
空の markdown ラベル（`"``"`）は、対象にするどの版も、
空の引用ラベルと違う図に描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
どのラベルも、空の引用値を含め、内部の文字を保ちます。
括弧内の空ラベル（`A("")`）の引用符は残します。
固定した mermaid.js が `A()` を拒否するためです。

[fixture: labels/label-empty-quotes]

ラベルの両端の改行しない空白は、除くと、どちらの配置でも SVG が変わるため、
書かれたまま保ちます。
バックスラッシュ、文字参照、HTML は、バックスラッシュの除去、文字参照の展開、
HTML の除去によって、どちらの配置でも図が変わるため、書かれたまま保ちます。
両端に改行しない空白があるラベルは、その空白を除いたラベルとは、
対象にするどの版でも SVG が違います。
バックスラッシュを 2 つ含むラベル、`A("a &amp; b")`、`A("<b>x</b>")` は、
バックスラッシュなし、文字参照を展開、HTML を除いた同じラベルとは、
対象にするどの版でも図が違います（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
markdown ラベルのバッククォートの内側の余白は、書かれたまま残します。
テキストの前の空白 4 つかタブを除くか、
テキストの前後の改行しない空白を空白に替えると、
対象にするどの版でも SVG のラベルのテキストが変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
通常のラベルは、例で使われている形で印字します（[引用符](#quotes) を参照）。
裸のラベルを構成する単位の外側にある ASCII の水平空白だけを除きます。
内部の空白、Unicode の余白、バックスラッシュ、文字参照、HTML は保ちます。
`A(unquoted  words)` の連なりは、
印字する形 `A("unquoted  words")` でも残します。
引用符で囲んだラベルの連なりと、引用符の内側の余白も残します。
use case diagram で対象にするどの版も、長いラベルを、
それらがあるときとないときで違って描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`'` で囲まれた文字列は、テキストに `'`、`"`、改行、U+2028、U+2029、
バッククォート、`#`、`<` を含む場合を除き、`"` で囲んで印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
`"` を含む文字列は、`'` で囲んだまま残します。
対象にする版の mermaid.js のすべてが、`B("a"b")` を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: usecase/lex-actor-label-unicode-padding]
[corpus fixture: usecase/lex-plain-backslash]
[corpus fixture: usecase/entity-all-texts]
[corpus fixture: usecase/html-all-texts]

[fixture: labels/single-quote-sensitive-kept]
[fixture: labels/label-quote-kinds] [fixture: labels/long-label-run-kept]

引用符で囲んでいないラベルのテキストが U+2028 か U+2029 で終わり、その後に、
空白、改行、ディレクティブだけを挟んでコメントが続くときは、引用符で囲みません。
その文字はコメントを始めます。
詳しくは [コメント行](../../spec/docs/common.ja.md#コメント行)
を参照してください。
引用符で囲むと、閉じの引用符がその文字とコメントの間に入り、
`%%` がラベルのテキストになって、対象にするどの版も拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

そのような文字の前にあるテキストも同じで、引用符で囲みません。
後ろにコメントがない同じラベルは、その文字を含むほかのラベルと同じく、
引用符で囲みます。

[test: usecase: U+2028 alone in the parentheses of an actor label, before a comment]
[test: usecase: U+2028 alone in the parentheses of an entity label, before a comment]
[test: usecase: U+2029 alone in the parentheses of an entity label, before a comment]
[test: usecase: U+2028 after a letter in the parentheses of an entity label, before a comment]
[test: usecase: U+2028 alone as a note text, before a comment]
[test: usecase: U+2028 alone as an edge label, before a comment]
[test: usecase: U+2028 alone in the parentheses of a boundary title, before a comment]
[test: usecase: U+2028 alone in the brackets of a boundary title, before a comment]
[test: usecase: U+2028 alone in the parentheses of an entity label, at the end of its line]
[test: usecase: U+2028, a space, and a comment after a label text]
[test: usecase: U+2028, a tab, and a comment after a label text]
[test: usecase: U+2028, a directive, a space, and a comment after a label text]
[test: usecase: U+2028, a directive, and a comment after a label text]
[test: usecase: U+2028, a line feed, and a comment after a label text]
[test: usecase: U+2029, a directive, and a comment after a label text]
[test: usecase: U+2028, a space, and a comment after a note text that holds a percent mark]
[fixture: labels/label-quote-kinds] [fixture: labels/label-empty-quotes]
[fixture: labels/label-quote-rewrite-one-form]
[fixture: labels/label-quote-remove-kept] [fixture: labels/label-interior-kept]
[fixture: labels/label-backslash-kept] [fixture: labels/label-html-entities]
[fixture: labels/div-c4-label] [fixture: labels/label-markdown-remove-kept]
[fixture: labels/label-markdown-padding-kept]
[test: usecase: label-markdown-padding-no-break-space]
[test: usecase: label-unicode-padding] [fixture: labels/single-quote-option]
[fixture: labels/empty-shape-labels]
[corpus fixture: usecase/div-c4-inline-percent-eof]

入力（エスケープ表記）:
``"usecase-beta\nA(unquoted  words)\nB(' single  text ')\nC(\" double  text \" )\nD(\"` markdown  text `\")"``

出力
([labels/label-quote-kinds-output.mmd](../tests/fixtures/usecase/labels/label-quote-kinds-output.mmd)):

```mmd
usecase-beta
  A("unquoted  words")
  B(" single  text ")
  C(" double  text ")
  D("` markdown  text `")
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A stroke:#ABCDEF,fill:#F9F` は `style A stroke: #abcdef, fill: #f9f`
と印字します。
usecase 図の `style`、`classDef` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
色でないテキストは小文字にしません。
その文字はテキストの文字で、
色の綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。
`url(#ABC)` の `#ABC` のように要素を指す、色でない `#` は書かれたままにします。
断片を小文字にすると、、ブラウザーが計算する `fill` が変わります。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]
[fixture: usecase/colors/color-directive-in-url-name-kept]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]
[fixture: colors/colors-kept-where-css-reads-stroke]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/usecase/colors/colors-in-lower-case-input.mmd)):

```mmd
usecase-beta
actor A
B(Use)
A --> B
style A stroke:#ABCDEF,fill:#F9F
classDef c fill:#DEADBE
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/usecase/colors/colors-in-lower-case-output.mmd)):

```mmd
usecase-beta
  actor A
  B("Use")
  A --> B
  style A stroke: #abcdef, fill: #f9f
  classDef c fill: #deadbe
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/usecase/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
usecase-beta
actor A
style A stroke:#ABCDE,fill:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/usecase/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
usecase-beta
  actor A
  style A stroke: #ABCDE, fill: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### Quotes

名前、ラベル、固有のメタデータの語は、
mermaid.js の文書の例で使われている形で印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
mermaid.js は、単独で引用符に囲まれた名前の、ASCII の英字、数字、
`_` 以外の各文字を `_` に置き換えて id を作ります。
（[the id of a name in quotes](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/parser/usecase.visitor.ts#L197-L221)、
[the function](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/parser/usecase.visitor.ts#L876-L878)）。
そのため、`actor "Alice"` の id とラベルは、`actor Alice` と同じ `Alice` です。

単独で引用符に囲まれた名前（`actor "Alice"` の actor、
`"Login" --> "Logout"` の use case、systemBoundary、メタデータ更新の対象）は、
ASCII の英字、数字、`_` からなり、
字句解析器が独立した単位として読む次の語のいずれでもない場合に、
引用符なしで印字します。
`actor`、`systemBoundary`、`end`、`direction`、`TD`、`TB`、`BT`、`LR`、`RL`、
`note`、`for`、`json`、`classDef`、`class`、`style`、`true`、`false`、
`accTitle`、`accDescr` は、この綴りが対象です。
文の先頭の `accTitle` または `accDescr` の後ろに `:` があると、
アクセシビリティのタイトルまたは説明の行になります。
`include` と `extend` は、大文字小文字を問いません。
`allowmixing`、`newpage`、`package`、`rectangle`、`skinparam` は、
文法が文の先頭の名前として拒否する語であり、大文字小文字を問いません。
したがって、`"Alice"`、`"1a"`、`"td"`、`"Package2"` は引用符を外し、`"a b"`、
`"a-b"`、`"日本語"`、`"actor"`、`"Extend"`、`"TD"`、`"package"`、
`"accTitle"` は引用符を保ちます。
文の先頭の `"package"` の引用符を外した形は、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]

actor または use case の丸括弧内のラベル、id がある systemBoundary のタイトル、
分割した関連のラベル、note のラベルは、引用符で囲んで印字します。
`actor Bob(Display B)` は `actor Bob("Display B")`、
`A -- likes --> B` は `A -- "likes" --> B`、
`note for A text` は `note for A "text"` と印字します。
足す `"` を mermaid.js が HTML の属性の一部として読むときは、
テキストを引用符で囲みません。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
バッククォートで始まるラベルは、書かれたままにします。
これを二重引用符で囲んだ形は、対象にするどの版も拒否するか、違って描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
use case の角括弧内のラベルは、ASCII の英字、数字、
`_` からなる語が空白 1 つずつで区切られている場合に、引用符なしで印字します。
`Panel["Display"]` は `Panel[Display]` と印字し、
`Dash["a-b"]` と `Num["Costs 19.95"]` はそのままにします。

[fixture: quotes/labels-in-quotes] [fixture: quotes/labels-as-written]
[fixture: quotes/square-bracket-labels]
[fixture: quotes/tag-label-kept-without-quotes]

固有のメタデータでは、引用符に囲まれたキーと、
`icon` 以外のプロパティのスカラーは、そのような語であれば、
引用符なしで印字します。
`"type": "hollow"` は `type: hollow` と印字します。
`icon` のスカラーは、そのような語であれば、引用符で囲んで印字します。
`icon: user` は `icon: "user"` と印字します。
`"fa:user"` のような、語ではないスカラーはそのままにします。
mermaid.js は、引用符を外した `fa:user` を拒否します。

[fixture: quotes/metadata]

mermaid.js は固有のメタデータの各プロパティを、キーとその値として読みます。
flowchart や kanban のデータブロックは、
YAML として 1 つのテキストで読むので違います。
そのため、プロパティのコロンはキーのコロンで、
`type : hollow` は `type: hollow` と印字します。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 2 を参照してください。

[fixture: native-metadata/metadata-newline]

原文で単位に接している名前やラベルも、印字でその間に空白か区切りを置くため、
同じように印字します。
`A--important-->B` は `A -- "important" --> B`、
`actor A@{icon:1}` は `actor A@{ icon: "1" }` と印字します。
ここでは `;` が文を区切ることはないので、
`;` のある行の名前やラベルも同じように印字します。
`"Other" -- a;b --> "Third"` は `Other -- "a;b" --> Third`、
`A(style:#x;y)` は `A("style:#x;y")` と印字します。
後者の `;` は、引用符の有無にかかわらず行の規則が無視します。
テキストの末尾にあって行の規則が無視する `;` は、テキストの一部ではないので、
引用符の後ろに置きます。
`A(style:#35;)` は `A("style:#35";)` と印字します。
閉じていないディレクティブがつなぐ行など、行を書かれたままにする場合は、
名前やラベルもその形を保ちます。

[fixture: quotes/touching-units]
[fixture: quotes/texts-on-a-line-that-holds-a-semicolon]

入力
([quotes/names-without-quotes-input.mmd](../tests/fixtures/usecase/quotes/names-without-quotes-input.mmd)):

```mmd
usecase-beta
actor "Alice", "Bob_2"
"Login" --> "Logout"
systemBoundary "Sys"
  "Inner"
end
"Alice"@{ icon: "user" }
Alice --> Inner
```

出力
([quotes/names-without-quotes-output.mmd](../tests/fixtures/usecase/quotes/names-without-quotes-output.mmd)):

```mmd
usecase-beta
  actor Alice, Bob_2
  Login --> Logout
  systemBoundary Sys
    Inner
  end
  Alice@{ icon: "user" }
  Alice --> Inner
```

### Stereotypes

`<<` の前に空白を 1 つ置きます。
通常は `<<` と `>>` の内側の余白を取り除きます。
空白とタブについては、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
[クラスの注釈](./class.ja.md#トークンの間の空白)と同じ形になります。
Prettier が型引数を囲む山括弧の内側に空白を置かないためです。
`A[a]<<R>>` と `A[a] <<  R  >>` は `A[a] <<R>>` になります。
mermaid.js はテキストの両端の空白を除くので、これらの形は同じ Db になります。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)が許すとおり、
この空白のほうが読みやすくなります。
図形や名前がどこで終わりステレオタイプがどこで始まるかを示し、
`]` と `<<` が 1 つの記号の連なりにならないようにするからです。
対象にする版はどれも、書かれた形と印字する形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
mermaid.js の文書の例 5 件も、`<<...>>` を空白の後に、文字に接して書いています。
その 3 件は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/usecase.md#L141-L144)
にあります。
残る 2 件は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/usecase.md#L546-L549)
にあります。
ディレクティブの隣の空白は、
[Usecase native syntax and authored values](./compatibility.ja.md#usecase-native-syntax-and-authored-values)
の表のとおりに印字し、共通コメント領域は、
それを持つ値と一緒に残します（[Comments](#comments) を参照）。

[fixture: stereotypes/stereotype-spaced-once]
[fixture: stereotypes/opener-gap-sides] [test: usecase: stereotype-opener-tab]
[test: usecase: a directive beside the text of a stereotype]
[test: usecase: stereotype-comment-region-padding-removed]

U+2028 と U+2029 は、行の規則が読む区間の境目です。
詳しくは [行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
を参照してください。
通常の印字で余白からどちらかの文字が消える場合は、
書かれた行と印字する行を比べます。
印字する行には、ほかの余白を取る変更や `;` の前の空白を整える変更も、
すべて一緒に適用します。
その結果、行の規則が無視する `;` の変化によって残る文字列が変わる場合だけ、
区切り文字が消えるはずの余白を書かれたまま残します。
無視される `;` が別の `;` に移っても、残る文字列が同じなら、
変わったとは数えません。

[test: usecase: stereotype separator between adjacent semicolons]
[test: usecase: stereotype separator between semicolons with text]
[test: usecase: stereotype separator between semicolons with a directive]

例えば、`actor A << x style:#a  ;`、空白 2 つ、U+2029、
`>>, B << y; >>` の順に書いたとします。
U+2029 を取ると、行の規則は `A` の `;` の代わりに `B` の `;` を無視します。
最初の `;` の後の余白を残すので、その前の空白 2 つも残ります。
`B` のステレオタイプは `<<y;>>` と印字します。
2 行にまたがる文字列が前にあっても、ラベルが後ろにあっても同じです。

[test: usecase: stereotype separator keeps a later semicolon visible]
[test: usecase: U+2029 after an ignored semicolon before a repeated actor]
[test: usecase: U+2029 after an ignored semicolon in an actor list]
[test: usecase: U+2028 after an ignored semicolon before a target label]

`actor A <<style`、U+2028、`>>, B@{icon:"#a;"}` の順に書いた場合は、
`icon:` の後に空白が入るため、行の規則は `;` を無視しません。
`actor A <<style>>, B@{ icon: "#a;" }` と印字します。

[test: usecase: stereotype separator removed after spacing metadata]

ディレクティブは区間を区切りません。
`actor A <<y style:#c;>>, B <<`、U+2029、
`%%{x}%% z>>, C <<style:#d;>>` の順に書いた場合は、
行の規則が両方の `;` を無視するように U+2029 を残します。
`A[classDef:#a] <<%%{style}%%;`、U+2029、`x>>` の順に書いた場合は、
U+2029 を取っても同じ `;` が無視されます。
この `;` は値の外にあり、`A[classDef:#a] <<%%{style}%%;x>>` と印字します。

[test: usecase: stereotype separator kept before a directive]
[test: usecase: stereotype separator after a semicolon outside the value]

以下の規則は、ここで残す余白以外に適用します。

`<<` の後の余白を取ると、
mermaid.js がステレオタイプのどの `"` を `'` と読むかが変わる場合は、
そこに空白を 1 つ置きます。
`<< role key="staff" >>` と `<<  role key="staff"  >>` は、
どちらも `<< role key="staff">>` になります。
この空白を取ると、2 つ目の `<` に語の文字 `r` が続くため、
そこから HTML タグが始まります。
mermaid.js はディレクティブやコメント行、無視する `;` を取り除く前に、
タグの最初の `>` までにある各 `="…"` を `='…'` に書き換えます。
詳しくは [HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)
を参照してください。
対象にするどの版も、`role key='staff'` と `role key="staff"` を違って描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: stereotypes/attribute-actor] [fixture: stereotypes/attribute-spaces]
[fixture: stereotypes/attribute-quote-position]
[test: usecase: stereotype attribute after a tab]
[fixture: stereotypes/attribute-directive]
[test: usecase: stereotype attribute with no-break space and tab padding]
[test: usecase: stereotype attribute after a comment line]

値の後にディレクティブや無視される `;`、LS か PS に続くコメント行があっても、
`>>` の最初の `>` がタグを閉じることがあります。
コメントの中の `"` が、値に残る `"` と組になることもあります。
同じ actor を 2 回宣言するときも、両方の宣言に同じ規則を適用します。
片方だけが単一引用符に変わると、ステレオタイプが食い違うため、
mermaid.js は入力を拒否します。
詳しくは [文法の外の拒否](../../spec/docs/diagrams/usecase.ja.md#文法の外の拒否)
を参照してください。

[fixture: stereotypes/attribute-before-directive]
[fixture: stereotypes/attribute-before-semicolon]
[test: usecase: stereotype attribute before U+2028 and a final comment line]
[test: usecase: stereotype attribute closed in a comment after U+2029]
[fixture: stereotypes/attribute-repeated-directive]
[fixture: stereotypes/attribute-repeated-semicolon]
[test: usecase: repeated actor with a comment before the stereotype closer]

`<<` の前ですでにタグが開いていると、2 つ目の `<` から別のタグは始まりません。
`A["<b"] << role key="staff" >>` や、コメント行 `%% <a` の後では、
空白の有無にかかわらず引用符は先に開いたタグの中にあるので、余白を取り除きます。

[fixture: stereotypes/attribute-tag-in-label]
[fixture: stereotypes/attribute-tag-in-comment]

引用符のない `<< role >>` や、
2 つ目の `<` がすでにタグの始まりである `<<role key="staff"  >>` では、
余白を取り除きます。
`<< -role key="staff" >>` と `<< role > key="staff" >>` では、
余白を取っても引用符はタグの外にあります。
閉じる引用符のない `="staff`、引用符のない `=staff`、`=` のない `"staff"` には、
書き換える引用符の組がありません。

[fixture: stereotypes/attribute-plain]
[fixture: stereotypes/attribute-no-padding]
[fixture: stereotypes/attribute-trailing-padding]
[fixture: stereotypes/attribute-nonword]
[fixture: stereotypes/attribute-unclosed]
[fixture: stereotypes/attribute-unquoted]
[fixture: stereotypes/attribute-no-equals]
[fixture: stereotypes/attribute-after-gt]

末尾の `>` と `>>` の間の空白は残します。
空白がないと、
mermaid.js は
[最初の `>>` でステレオタイプを閉じ](../../spec/docs/diagrams/usecase.ja.md#stereotype-文脈)、
余った `>` を対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
その空白は 1 つにして印字し、`<< role > >>` は `<<role > >>` になります。
`<< role <b key="staff"> >>` では、引用符がすでにタグの中にあるので、
末尾の空白だけを残します。
`<< role key="staff" > >>` では両端の空白が必要です。

[fixture: stereotypes/final-gt] [fixture: stereotypes/final-gt-spaces]
[fixture: stereotypes/final-tag] [fixture: stereotypes/attribute-final-gt]

行の規則が無視する `;` は読まれないので、この隙間には `;` が立つことがあります。
そのとき空白は、`;` の書かれた側に残します。
`<< role style:#a > ;>>` は `<<role style:#a > ;>>` に、
`<< role style:#a >;  >>` は `<<role style:#a >; >>` になります。
`<< role style:#a > ; >>` や `<< role style:#a >  ;  >>`
のように両側にあるときは、`;` の前の空白が 1 つ残り、
どちらも `<<role style:#a > ;>>` になります。

[fixture: stereotypes/final-gt-before-semicolon]
[fixture: stereotypes/final-gt-after-semicolon]
[fixture: stereotypes/final-gt-around-semicolon]
[fixture: stereotypes/final-gt-wide-around-semicolon]

`>>` に接するディレクティブの前でも、空白を残す側は同じです。
`<< x style:#a >  ;  %%{x}%%>>` は `<<x style:#a > ;%%{x}%%>>` に、
`<< x style:#a >;  %%{x}%%>>` は `<<x style:#a >; %%{x}%%>>` になります。

[fixture: stereotypes/final-gt-before-semicolon-directive]
[fixture: stereotypes/final-gt-touching-semicolon]

`>` で終わらないテキストでは、通常、末尾の無視される `;` の後の余白を取ります。
その結果 `;` が `>>` に直接、
または隙間なく続く閉じたディレクティブを介して接するときは、
`;` とその前後に接する閉じたディレクティブをひとまとまりとして扱います。
`;` の後のディレクティブは閉じていないものでもよく、
それが取り込む空白も含めます。
`<< x style:#a  ;  %%{x y>>` は `<<x style:#a ;%%{x y>>` になります。
このまとまりの前に空白があれば、1 つにします。
`<< x style:#a  ;  >>` は `<<x style:#a ;>>` に、
`<< x style:#a;  >>` は `<<x style:#a;>>` になります。
ディレクティブがあるときは、
`<< x style:#a  ;  %%{x}%%>>` は `<<x style:#a ;%%{x}%%>>` に、
`<< x style:#a  %%{x}%%;  >>` は `<<x style:#a %%{x}%%;>>` になります。

[fixture: stereotypes/semicolon-after-text]
[fixture: stereotypes/semicolon-before-directive]
[fixture: stereotypes/directive-before-semicolon]
[fixture: stereotypes/semicolon-before-directives]
[fixture: stereotypes/semicolon-between-directives]
[fixture: stereotypes/directive-semicolon-no-gap]
[fixture: stereotypes/semicolon-directive-endpoint]
[fixture: stereotypes/semicolon-before-unclosed-directive]
[fixture: stereotypes/semicolon-before-unclosed-directive-and-space]

ディレクティブと後ろの `;` の間に空白があれば、
ディレクティブはまとまりに含めません。
mermaid.js が読む `;` も含めません。
無視される `;` がなければ、ディレクティブの横の空白には通常の規則を適用します。
`<<x  %%{y}%%>>` は `<<x%%{y}%%>>` になります。

[fixture: stereotypes/directive-apart-from-semicolon]
[fixture: stereotypes/read-semicolon-before-ignored]
[fixture: stereotypes/read-semicolon-before-directive]
[fixture: stereotypes/directive-without-semicolon]

無視される 2 つの `;` が互いに接するか、
`;%%{x}%%%%{y}%%;` のように間に閉じたディレクティブだけが隙間なく入るときは、
2 つの `;` をまとめて扱います。
`<< x style:#a classDef:#b  ;;  >>` は `<<x style:#a classDef:#b ;;>>` です。
間に空白があると、最初の `;` はテキストの中に残ります。
`<< x style:#a classDef:#b  ; ;  >>` は `<<x style:#a classDef:#b  ; ;>>` です。

[fixture: stereotypes/semicolons-together]
[fixture: stereotypes/directive-between-semicolons]
[fixture: stereotypes/two-directives-between-semicolons]
[fixture: stereotypes/semicolons-apart]
[fixture: stereotypes/semicolon-at-closer]

先頭にディレクティブがあり、`<<` との間に空白があれば、
`;` の後の余白は空白 1 つになります。
そのとき、`;` の前の空白は書かれたまま残ります。
`<< %%{x}%% x style:#a  ;  >>` は `<< %%{x}%% x style:#a  ; >>` になります。

[fixture: stereotypes/semicolon-leading-directive]
[fixture: stereotypes/semicolon-between-edge-directives]

`;` と後ろのディレクティブの間か、
そのディレクティブと `>>` の間に隙間が残るときは、
`;` の前の空白は書かれたまま残します。

[fixture: stereotypes/semicolon-before-padded-directive]
[fixture: stereotypes/directive-apart-from-closer]
[test: usecase: stereotype with U+2029 between a semicolon and a directive]

先頭の無視される `;` の前の余白を取ると、その `;` は、
空白を挟まずに続く無視される `;` やディレクティブと一緒に値の外になるので、
その後の空白も余白です。
この空白は取り、後ろにディレクティブが続くときは、
ディレクティブの前に空白を 1 つ残します。
`A[style:#a] << ; x>>` は `A[style:#a] <<;x>>` になり、
同じ文の `<< ; %%{y}%%x>>` は `<<; %%{y}%%x>>` になります。
この空白の中の U+2028 と U+2029 には、上の行の規則を適用します。
最初の `;` の前の余白を行の規則が保つときは、`;` は値の中に残り、
その後の空白は書かれたままです。
`A[style:#a classDef:#b] << ;  x#c;>>` はこのまま印字します。
詳しくは [Statements and semicolons](#statements-and-semicolons)
を参照してください。

[fixture: stereotypes/semicolon-first]
[fixture: stereotypes/semicolon-first-after-directive]
[fixture: stereotypes/semicolon-first-before-directive]
[fixture: stereotypes/semicolon-first-against-directive]
[fixture: stereotypes/semicolon-first-touching-directive]
[fixture: stereotypes/semicolon-first-directive-and-directive]
[fixture: stereotypes/semicolon-first-directive-and-semicolon]
[fixture: stereotypes/semicolon-first-final-gt]
[test: usecase: stereotype separator after a leading semicolon]
[test: usecase: stereotype separator kept after a leading semicolon]
[test: usecase: stereotype separators after two leading semicolons]
[test: usecase: stereotype comment line after a leading semicolon]
[test: usecase: stereotype padding kept before a leading semicolon]
[test: usecase: stereotype separator after two touching leading semicolons]
[test: usecase: stereotype directive between two leading semicolons]
[test: usecase: stereotype directive apart from two leading semicolons]
[test: usecase: stereotype semicolon before a directive and another semicolon]

行の規則が `>>` の前の隙間を保つ場合は、そこに空白 1 つを残します。
詳しくは [Statements and semicolons](#statements-and-semicolons)
を参照してください。
このとき `;` はテキストの中に残るので、その前の空白は書かれたままです。
例えば、次の文では `;` の前に空白が 2 つ残ります。
入力は `<< x style:q classDef:#b  ;  >> --> B[c#];` で、
出力は `<<x style:q classDef:#b  ; >> --> B[c#];` です。

[fixture: stereotypes/semicolon-kept-gap]

余白の規則は actor と use case の両方に適用し、
関係の端点や systemBoundary 内の宣言も同じです。
`<<` の前の空白は構造上の空白です。

[fixture: stereotypes/stereotype-inner-kept]
[fixture: stereotypes/stereotype-padding]
[fixture: stereotypes/declaration-suffixes] [fixture: stereotypes/side-padding]
[fixture: stereotypes/endpoint-suffixes]
[fixture: stereotypes/boundary-suffixes] [fixture: stereotypes/attribute-actor]
[fixture: stereotypes/attribute-use-case]
[fixture: stereotypes/attribute-boundary]
[fixture: stereotypes/attribute-endpoint]

内部のテキストは書かれたまま残します。
例外は、上に挙げた無視される `;` とディレクティブのまとまりの前の空白と、
下に挙げるコメント行の前の空白です。
語の間の隙間、入れ子の開始記号、引用、バックスラッシュ、句読点、
ディレクティブを保ちます。
actor のステレオタイプでは、`<<service  user>>` を保ちます。
対象にするどの版も、
`<<service user>>` ではアクターに異なる `aria-label` を与えるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
LS、PS、NBSP は内部の内容になれます。
外側の共通空白は余白の規則に従います。

[fixture: stereotypes/stereotype-inner-kept]
[fixture: stereotypes/stereotype-plain-backslash]
[fixture: stereotypes/directive-padding]
[fixture: stereotypes/directive-gap-sides]
[fixture: stereotypes/edge-directive-with-semicolon]
[test: usecase: stereotype-unicode-exterior-padding]
[test: usecase: stereotype-unicode-gap-sides]

ステレオタイプの中の共通コメント領域は、テキストと一緒に残します。
領域の有無にかかわらず、余白には同じ規則を適用します。
たとえば `<<  before`、U+2028、`%% c`、改行、`after  >>` は、`<<before`、
U+2028、` %% c`、改行、`after>>` と印字します。
U+2028 か U+2029 とコメント行の間の空白は、空白 1 つに印字します（下を参照）。

[test: usecase: stereotype-comment-region-padding-removed]
[test: usecase: stereotype attribute after a comment line]

コメントの次の行が `>>` で始まるときは、コメントが値の外にあるので、
LS か PS と `%%` の間に空白を加えません。
その行が空白で始まり、その後に `>>` が続くときは、行頭の空白が残ります。
`actor A <<x`、U+2028、`%% c`、改行、空白 3 つと `>>` は、空白 3 つを保ちます。

[test: usecase: stereotype closer at the start of the line after a comment]
[test: usecase: stereotype attribute closed in a comment after U+2029]
[test: usecase: a comment region in a stereotype, a joined line that holds only the closer]

mermaid.js は行を読む前にディレクティブを取り除くので、
その行の `>>` の前にディレクティブが立つこともあります。
`>>` が最後のディレクティブに接するときと、
間にあるのが閉じていないディレクティブの取り込む空白だけのときは、
最初のディレクティブの前の空白は書かれたままにします。
`actor A <<x`、U+2028、`%% c`、改行、空白 1 つと `%%{y}%%>>` は空白を保ち、
空白がなければ、コメントは値の外のままです。

[test: usecase: a directive against the closer after a comment line]
[test: usecase: a space and a directive against the closer after a comment line]
[test: usecase: an unclosed directive against the closer after a comment line]
[test: usecase: a space after a directive before the closer after a comment line]
[test: usecase: a no-break space before a directive against the closer after a comment line]
[test: usecase: an unclosed directive that takes a no-break space before the closer]
[test: usecase: stereotype two directives against the closer after a comment line]

U+2028 か U+2029 と改行の後で、コメント行がテキストの先頭に立っていても、
`>>` の前の余白の取り除き方は変わりません。
`actor A <<`、U+2028、改行、`%% c`、改行、`last    >>` は、
最後の行を `last>>` と印字します。

[test: usecase: U+2028 and a line break before a comment line at the start of the stereotype of an actor]
[test: usecase: U+2029 and a line break before a comment line at the start of the stereotype of a use case]

テキストの途中で U+2028 か U+2029 に続いてコメント行が始まる場合があります。
その文字と直前の空白は書かれたまま残します。
`actor A << x`、U+2028、`%% c`、改行、`  y >>` がその例です。
mermaid.js はコメント行を取り除いて、
2 つの行を 1 つのステレオタイプとして読みます。
その文字の代わりに空白か改行を置いた形は、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
文字の前の空白 2 つやタブは、空白 1 つに印字しません。
対象にする 2 つの版とも、空白 1 つにした形は違って描くためです。
値の中では、その文字とコメント行の `%%` の間に空白を 1 つ置きます。
そこに何もないときも、空白、タブ、
U+2028 と U+2029 以外の空白文字があるときも同じです。
空白文字は、no-break space、フォームフィード、垂直タブ、U+3000、U+FEFF、U+1680、
U+202F、U+205F、U+2000 から U+200A です。
mermaid.js はその空白をコメント行と一緒に取り除くので、対象にする 2 つの版とも、
書かれた形と印字した形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
その文字が何も表示されないか、記号として表示されるときは、
空白を挟まずに続く `%%` は前のテキストに接して立ち、
そのテキストの一部に見えますが、mermaid.js はそう読みません。
空白が 1 つあれば離れて立ちます。
その文字が空白、広い隙間、改行として表示されるときは、
空白を置いても読み方は変わりません。
use case のステレオタイプでも、その文字で始まるステレオタイプでも、
関係の 2 つ目の端点でも、system boundary の中でも、
最初のコメント行にもう 1 行コメント行が続く場合でも同じです。
コメント行の次の行の先頭の空白も、書かれたまま残します。
この空白はステレオタイプのテキストの一部です。
`%% c` と改行の次の、空白 1 つの ` y >>` は、`y >>`、空白 2 つの `  y >>`、
`y` の前のタブと、対象にする 2 つの版とも違って描きます。
U+2028 でも U+2029 でも、
actor のステレオタイプでも use case のステレオタイプでも同じです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
2 つ目のコメント行の前の空白、その文字とコメント行の間の改行、
その間にあるディレクティブは、書かれたまま残します。

[test: usecase: U+2028 in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 in the stereotype of an actor, before two comment lines]
[test: usecase: U+2028 with a space on each side in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 with a space on each side in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 with a space on each side in the stereotype of a use case, before a comment line]
[test: usecase: U+2029 with a space on each side in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 with two spaces before it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with a tab before it in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 with two spaces before it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with a tab before it in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 with two spaces before it in the stereotype of an actor, before two comment lines]
[test: usecase: U+2028 with two spaces after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2029 with a tab after it in the stereotype of a use case, before a comment line]
[test: usecase: U+2028 with a no-break space after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with a form feed after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with a vertical tab after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+3000 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+FEFF after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+1680 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+202F after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+205F after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2000 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2001 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2002 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2003 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2004 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2005 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2006 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2007 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2008 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+2009 after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 with U+200A after it in the stereotype of an actor, before a comment line]
[test: usecase: U+2028 at the start of the stereotype of an actor, before a comment line]
[test: usecase: U+2028 in the stereotype of the second endpoint of a relationship, before a comment line]
[test: usecase: U+2028 in the stereotype of an actor in a system boundary, before a comment line]
[test: usecase: U+2028 in the stereotype of an actor, before a comment line and a second comment line with whitespace before it]
[test: usecase: U+2028 in the stereotype of an actor, before a line break and a comment line]
[test: usecase: U+2028 in the stereotype of an actor, before a directive and a comment line]
[test: usecase: U+2028 in the stereotype of an actor, before a comment line and a line with no whitespace before the text]
[test: usecase: U+2028 in the stereotype of an actor, before a comment line and a line with one space before the text]
[test: usecase: U+2028 in the stereotype of an actor, before a comment line and a line with a tab before the text]
[test: usecase: U+2028 in the stereotype of a use case, before a comment line and a line with a tab before the text]

ステレオタイプの先頭で U+2028 か U+2029 に同じ行でディレクティブが続くとします。
コメント行の前の最後の U+2028 か U+2029 なら、直前の余白だけを取ります。
mermaid.js はディレクティブを取り除いてからコメント行を探すためです。
例えば、入力は `actor A <<  `、U+2029、`%%{x}%% %% c`、改行、`role >>` です。
出力は `actor A <<`、U+2029、`%%{x}%% %% c`、改行、`role>>` です。

[test: usecase: U+2029, a directive, and a comment line at the start of the stereotype of an actor]
[test: usecase: U+2028, a directive, and a comment line at the start of the stereotype of a use case]
[test: usecase: U+2029 and a directive before a line break and a comment line at the start of the stereotype of an actor]

`%% c` と同じ行で `%%{x}%%` の両側に U+2029 があれば、後の U+2029 だけ残ります。
U+2029 とディレクティブの間に改行があれば、U+2029 の前の余白も残ります。
U+2029、`%%{x}%%`、改行、U+2028、`%% c` の順なら、両方の文字が残ります。
コメント領域が改行の前で始まるため、mermaid.js は全体を 1 行として読みます。

[test: usecase: a directive between two U+2029 before a stereotype comment]
[test: usecase: U+2029 and LF before a directive and a stereotype comment]
[test: usecase: stereotype comment after U+2029, a directive, LF and U+2028]

内部に `;` があるだけでは余白を残しません。
`<<  style:#abc;  worker  >>` では、余白を取っても同じ `;` が無視されます。

[fixture: stereotypes/semicolon-padding-dropped]

物理的な複数行、空、未完の拒否入力は修復しません。

[corpus fixture: usecase/gram-stereotype-newline]
[corpus fixture: usecase/gram-stereotype-empty]
[corpus fixture: usecase/gram-stereotype-open]
[fixture: stereotypes/stereotype-padding]
[fixture: stereotypes/stereotype-inner-kept]
[fixture: stereotypes/stereotype-punctuation]
[fixture: stereotypes/directive-and-selected-semicolon]

入力（エスケープ表記）: `"usecase-beta\nactor User <<  service  user  >>"`

出力
([stereotypes/stereotype-padding-output.mmd](../tests/fixtures/usecase/stereotypes/stereotype-padding-output.mmd)):

```mmd
usecase-beta
  actor User <<service  user>>
```

### System boundaries

開始文、宣言の本文、`end` を別々の行に置きます。
空の境界や空の引用名も同じです。
`end` を開始文の行に置いた空の境界（`systemBoundary S end`）は、
対象にするどの版も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`end` は境界の開始文と同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: system-boundaries/boundary-header-comment-empty]

タイトルの開き `[` または `(` は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
添字の `[` に与える形と同じく、
id に接します（Prettier は `x [ 0 ];` を `x[0];` と印字します）。
`systemBoundary S [t]` は `systemBoundary S["t"]` に、
`systemBoundary S (t)` は `systemBoundary S("t")` になります。
mermaid.js は、空白のある書き方も接する書き方も同じ境界として読みます。
括弧の内側の空白とタブは落とします。
mermaid.js が括弧内の両端の空白を除くからです。
改行しない空白は取り除かないので残ります。
`systemBoundary S[ x ]` は `systemBoundary S["x"]` に、
`S("x" )` は `S("x")` になります。
区切りの内側の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `f( a );` を `f(a);`、`x = [ a ];` を `x = [a];` と印字します。
タイトルの引用符の内側の余白は残します（`S[" x "]` は変えません）。
use case diagram で対象にするどの版も、
その余白がない形と違うアクセシビリティの名前を境界に付けるからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: system-boundaries/boundary-title-padding-dropped]
[fixture: system-boundaries/boundary-title-opener-touches-id]
[fixture: system-boundaries/boundary-title-quoted-padding-kept]

タイトルの端にディレクティブがあれば、隙間に空白を置かないので、
括弧とタイトルに接します（`S[ %%{x}%% T ]` は `S[%%{x}%%"T"]` になります）。
保つ `;` のある行でも空白は落とします。
ただし、[文とセミコロン](#statements-and-semicolons)のとおり、
行の規則が読む範囲は除きます。
その範囲の外の空白を落としても `;` は動かないので、
行の規則は同じ `;` を選びます。
`S[ a;b ]` は `S[a;b]` に、`S[ a; ]` は `S[a;]` になります。
空白が、行の規則が読むかもしれない行の `:` と `#` の間にあるときは、
architecture や venn と同じく、空白 1 つを残します。
usecase の id には `:` を書けず、
ディレクティブの中の `:` は行の規則が読まないので、
規則にとってタイトルの前に `:` はありません。
`systemBoundary mystyle%%{init:{}}%%[ #x; ]` は
`systemBoundary mystyle%%{init:{}}%%[#x;]` になります。
U+2028 や U+2029 を含む空白は、書かれたまま残します。
区切り文字を除くと、Db が持つ境界のタイトルが変わり、対象にするどの版も、
境界の描画が変わるからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: system-boundaries/boundary-title-directive-or-semicolon]
[fixture: system-boundaries/boundary-title-padding-after-directive-colon]
[test: usecase: U+2028 inside the brackets of a boundary title]
[test: usecase: U+2029 inside the brackets of a boundary title]
[test: usecase: U+2028 inside the brackets of a boundary title with a semicolon]
[test: usecase: U+2029 inside the brackets of a boundary title with a semicolon]

隙間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。

[fixture: system-boundaries/boundary-id-title-directed-gap]
[fixture: system-boundaries/boundary-id-title-directed-gap-runs]

固有のメタデータ、class、繰り返しの宣言を保ち、
所属は AST の 1 段の宣言本文から決めます。

[fixture: system-boundaries/boundary-headings]
[fixture: system-boundaries/boundary-empty]
[corpus fixture: usecase/db-empty-boundary-id]
[fixture: system-boundaries/boundary-title-touch]
[fixture: system-boundaries/empty-quoted-name-members]
[fixture: system-boundaries/repeated-boundaries]
[fixture: system-boundaries/quoted-markdown-title]

入力（エスケープ表記）:
`"usecase-beta\nsystemBoundary Box [ Display ] @{ type : 'package' } ::: box , group\nactor User\nA@{ business : true }\nend"`

出力
([system-boundaries/boundary-headings-output.mmd](../tests/fixtures/usecase/system-boundaries/boundary-headings-output.mmd)):

```mmd
usecase-beta
  systemBoundary Box["Display"]@{ type: package }:::box, group
    actor User
    A@{ business: true }
  end
```

### Arrows

class の[矢印の前後の空白](./class.ja.md#矢印の前後の空白)を再利用し、
実際の usecase 演算子全体の両側を通常の空白 1 個にします。
完全な矢印は二つの端点の間の記号であり、
Prettier の二項演算子 `+` と同じ種類です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
矢印の両側の空白とタブに空白 1 個を与えます。
実線の矢印は、mermaid.js の文書の例のとおりダッシュ 2 つで印字します。
ただし、テキストが長さを読む配置を選ぶときと、
整形ツールがその設定を読み落とし得るときは保ちます（詳しくは
[矢印の長さ](./compatibility.ja.md#矢印の長さ)）。
方向、マーカー、点線の点の数は保ちます。
意味を持つ演算子は、コロンの前後に空白を 1 つ置き、キーワードを小文字にして、
`..> : include` と `..> : extend` と印字します。
mermaid.js の文書の例はこの形を 7 回使い、
コロンを接して書く形は一度も使いません。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)も参照）。
その後、端点の前を空白 1 個にします。
矢印の後のコロンは、class、ER、state 図でも同じ空白を取ります。
mermaid.js は `..>:include`、`..> :include`、`..>: include`、
`..> : include` を同じ演算子として読みます。

[fixture: arrows/semantic-operator-directives]
[fixture: arrows/arrows-semantic-case-one-form]
[fixture: arrows/semantic-colon-gaps]

端点の交換や演算子の種類の変換はしません。
関係の 2 つの端点を入れ替えると、図が変わります。
方向とマーカーは、変えると、どちらの配置でも図が変わるため、
書かれたまま保ちます。
実線の矢印のダッシュの数は 2 つにします（`A---->B` は `A --> B`、
`A -- "word" ---- B` は `A -- "word" -- B` になります）。
ただし、テキストが数を読む配置を選ぶときと、
整形ツールがその設定を読み落とし得るときは保ちます（詳しくは
[矢印の長さ](./compatibility.ja.md#矢印の長さ)）。
数を読む配置を選ぶテキストでは、
これらの形は違う図に描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)）。
`A<--B` を `B --> A` にすると始点と終点の順序が変わります。
`o` と `x` のマーカーは、別のマーカーやマーカーなしの矢印に置き換えると、
どちらの配置でも図が変わるため、書かれたままにします。

[corpus fixture: usecase/db-arrows]

[fixture: arrows/arrows-solid] [fixture: arrows/arrows-markers]
[fixture: arrows/arrows-semantic] [fixture: arrows/arrows-length-shortened]
[fixture: arrows/arrows-source-order-kept]
[fixture: arrows/arrows-semantic-case-one-form]
[fixture: arrows/arrows-generalization-actors]
[fixture: arrows/extended-split-lengths]

入力（エスケープ表記）:
`"usecase-beta\nA..>:InClUdE B\nB..> : EXTEND C\nC--|>D"`

出力
([arrows/arrows-semantic-output.mmd](../tests/fixtures/usecase/arrows/arrows-semantic-output.mmd)):

```mmd
usecase-beta
  A ..> : include B
  B ..> : extend C
  C --|> D
```

入力
([arrows/semantic-colon-gaps-input.mmd](../tests/fixtures/usecase/arrows/semantic-colon-gaps-input.mmd)):

```mmd
usecase-beta
Browse("Browse")
Checkout("Checkout")
Checkout..>:include Browse
Checkout ..> :include Browse
Checkout ..>: include Browse
Checkout ..>   :   extend   Browse
Checkout	..>	:	extend	Browse
Checkout pays@..>:include Browse
```

出力
([arrows/semantic-colon-gaps-output.mmd](../tests/fixtures/usecase/arrows/semantic-colon-gaps-output.mmd)):

```mmd
usecase-beta
  Browse("Browse")
  Checkout("Checkout")
  Checkout ..> : include Browse
  Checkout ..> : include Browse
  Checkout ..> : include Browse
  Checkout ..> : extend Browse
  Checkout ..> : extend Browse
  Checkout pays@..> : include Browse
```

### Arrow id boundaries

矢印と端点は AST が実際に記録したとおりに空白を置きます。
`A --order` は `A --o rder`、`A -- order` は `order` を保ちます。
前向きの `--o` と `--x` は語境界を調べずにマーカーなしの `--` より先に読むため、
その単位の中に隙間を足したり消したりすると読みが変わります。
長いマーカーなしのダッシュ列と大文字の O、X も記録された端点を保ちます。
長いマーカーなしのダッシュ列と大文字の `O`、`X` では、端点の名前全体を保ちます。
字句解析器は、正確に小文字の `--o` と `--x` だけを、
前向きの円と交差の矢印として読むためです。
長いマーカーなしのダッシュ列の後や、端点の先頭が大文字の `O`、`X` の場合に、
先頭の文字をマーカーとして扱うと、、どちらの配置でも図が変わります。
完全な単位の境界の隙間にあるディレクティブは、
[ディレクティブ](#directives)のとおりに置きます。

[fixture: arrow-id-boundaries/arrow-marker-both-gap-sides]

これは class の o マーカーの境界と異なります。
見かけ上の意図から id を復元するのは lint の仕事です。

[corpus fixture: usecase/lex-forward-circle-id-prefix]
[corpus fixture: usecase/lex-forward-cross-id-prefix]
[fixture: arrow-id-boundaries/markerless-o-id]
[fixture: arrow-id-boundaries/markerless-x-id]
[fixture: arrow-id-boundaries/circle-spaced-id]
[corpus fixture: usecase/lex-forward-cross-id-spaced]
[fixture: arrow-id-boundaries/markerless-long-before-o]
[fixture: arrow-id-boundaries/marker-uppercase-is-id]
[fixture: arrow-id-boundaries/circle-prefix-suffixes]

入力（エスケープ表記）:
`"usecase-beta\nStart --order\nrder@{business:true}\nclass rder current"`

出力
([arrow-id-boundaries/circle-prefix-suffixes-output.mmd](../tests/fixtures/usecase/arrow-id-boundaries/circle-prefix-suffixes-output.mmd)):

```mmd
usecase-beta
  Start --o rder
  rder@{ business: true }
  class rder current
```

### Relationship labels and ids

flowchart
の[辺のラベルの書き方](./flowchart.ja.md#辺のラベルの書き方)を保つ考え方を使い、
分割ラベルの外側は空白 1 個とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
2 つのものの間のほかの記号に与える形です（Prettier は `x = a+b` を `x = a + b;`
と印字します）。
明示 id は `@` と、分割した矢印の開始側または単独の矢印に接して置きます。
`@` の両側に空白があると、それが印を付ける辺の id から離れるためです。
usecase が許す矢印の半分、markdown ラベル、空の引用ラベル、
actor の開始キーワード、二つの端点の出現を保ちます。
関係の始点の `actor` キーワードは、アクターを宣言します。
mermaid.js は、ほかに解決先のない端点を、暗黙の use case として読みます。
ほかに解決先のない始点から、このキーワードを除くと、Db の端点の種類が変わり、
mermaid.js は違う図を描きます。
通常のラベルは、引用符で囲んで印字します（[引用符](#quotes) を参照）。
明示 id は、後のメタデータ、class、style の対象のままです。
パイプや class 風のコロンラベルは別の文法であり、
連鎖を有効な関係へ分割することもしません。

[fixture: relationship-labels-and-ids/split-labels]
[fixture: relationship-labels-and-ids/edge-id-tight]
[fixture: relationship-labels-and-ids/edge-id-split]
[fixture: relationship-labels-and-ids/edge-empty-label]
[fixture: relationship-labels-and-ids/edge-pipe-convert-kept]
[fixture: relationship-labels-and-ids/split-circle-and-cross]

入力（エスケープ表記）:
``"usecase-beta\nA--  likes  -->B\nB<--'uses'--C\nC o-- part --- D\nD x--\"`blocks`\"----E"``

出力
([relationship-labels-and-ids/split-labels-output.mmd](../tests/fixtures/usecase/relationship-labels-and-ids/split-labels-output.mmd)):

```mmd
usecase-beta
  A -- "likes" --> B
  B <-- "uses" -- C
  C o-- "part" -- D
  D x-- "`blocks`" -- E
```

### Native metadata

固有のメタデータは解析と検証を行う構文です。
構造の空白だけを整え、対象と `@{` は詰め、プロパティのコロンの前は詰め、
後は空白 1 個、同じ行のコンマの後と、
プロパティを持つ波括弧の内側も空白 1 個にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
何も持たない波括弧の内側には空白を置きません（Prettier が `x = { }` を `x = {}`
と印字するのと同じです）。
そのため、半角空白とタブしか含まないブロックや何も含まないブロックは、
`@{}` と印字し、ディレクティブだけを持つブロックも、
1 行で印字するときは内側に空白を置きません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
値を持つプロパティの空白を与えます。
キーのコロンの前は詰め、
後は空白 1 個にします（Prettier は `x = {a : 1}` を `x = { a: 1 };`
と印字します）。
コンマの後は空白 1 個、前は詰めます（`f(a,b)` を `f(a, b);` と印字します）。
名前と値を持つ波括弧の内側は空白 1 個にします（`x = {a:1}` を `x = { a: 1 };`
と印字します）。
整数風の文字列、真偽値、順序、重複、独立した更新、区切りを保ちます。
キーとスカラーの引用符は、[引用符](#quotes) のとおりに印字します。
重複は、最終的な形状を変えたり競合で拒否されたりする場合があるため保ちます。
繰り返した `icon` を持つ `U@{icon:'x',icon:''}` を `icon: '', icon: 'x'`
の順にすると、最終的な icon が変わるので、図が変わり、
真偽値が必要な位置の `business: "true"` は拒否されます。
`@{` は一つの開始記号として接したままです。
`@ {` は拒否されるためです。
キー、コロン、値の間には改行を入れません。
コロンと値の間に物理改行を入れた形は、mermaid.js は拒否するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
1 行で印字する波括弧の最後のプロパティの後にコンマを置きません（Prettier が
`x = {a:1,}` を `x = { a: 1 };` と印字するのと同じです）。
そのため `@{ icon: 'x', }` は `@{ icon: "x" }` と印字します。
数行にわたって書いた波括弧の末尾のコンマは残します。

[fixture: native-metadata/metadata-inline] [fixture:
native-metadata/metadata-newline] [fixture:
native-metadata/trailing-comma-before-directive] [fixture:
native-metadata/directive-before-trailing-comma]
[fixture: native-metadata/trailing-comma-before-semicolon]
[fixture: native-metadata/trailing-comma-in-padded-title-prefix]
[fixture: native-metadata/metadata-key-multiline-directive]
[fixture: native-metadata/metadata-scalar-multiline-directive]

ディレクティブだけを持つブロックの改行はなくせます。
`actor A("x")@{%%{init: {}}%%`、改行、`%%{init: {}}%%} << z >>` は、
`actor A("x")@{%%{init: {}}%% %%{init: {}}%%} <<z>>` と印字します。
1 つの文のこのようなブロックの行をつなぐと、
行の規則が無視する `;` が変わりうる場合は、ブロックは行を保ちます。
詳しくは [行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
を参照してください。

[fixture: native-metadata/directive-lines-only-joined]
[fixture: native-metadata/directive-lines-only-line-rule-kept]
[fixture: native-metadata/directive-lines-between-directives-line-rule-kept]
[fixture: native-metadata/directive-lines-in-two-blocks-line-rule-kept]
[fixture: native-metadata/directive-lines-with-an-empty-line-line-rule-kept]

YAML や flowchart、Agentflow の不透明なメタデータの整形は当てはまりません。

最初のプロパティが開始行にあるか次行にあるかを保ちます。

[fixture: native-metadata/metadata-first-gap-standalone-directive]

通常のプロパティ、コメント、ディレクティブの行は含む文より 1 段深くし、
独立した閉じ波括弧はその文に揃えます。
メタデータの開始記号が含む文の行にあるとき、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
通常のプロパティの行はその行より 1 段深くし、
独立した閉じ波括弧はその行に揃えます。
Prettier がブロックの中の行をそう印字するためです。
メタデータのブロックの中の単独のコメントやディレクティブの行も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
それらの言語のブロックの中の行と同じくその段に置きます。

[fixture: native-metadata/metadata-comma-comment-close]
[fixture: native-metadata/metadata-closer-directive-own-line]

コンマか改行かの区切りを保ちます。
キー、コロン、値からなる一つのプロパティ内に改行を挿入しません。
メタデータの中で続く空行は 1 行にします。
`{` の後と `}` の前に空行は置きません。
これはブロックの中の扱いと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおりです。
メタデータを描くどの版も、空行がなくても同じ図を描きます。

[fixture: native-metadata/metadata-first-gap-standalone-directive]
[fixture: native-metadata/metadata-selected-semicolon-between-properties]

固有の検証や宣言と更新の役割を変えず、Prettier がキーと値に印字する形にします。

共通コメント領域と改行の処理後、最後のプロパティから `}` までの、
末尾コンマと物理改行の合計は 2 個以下で、コンマは改行の前にだけ置けます。
受理される末尾では、書かれた改行を保ちます。
その空行は上のとおり印字します。

[corpus fixture: usecase/gram-metadata-property-comma-no-newline]
[corpus fixture: usecase/gram-native-trailing-newline]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-three-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-four-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-properties-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-properties-three-newlines]
[corpus fixture: usecase/gram-edge-metadata-two-newlines]
[corpus fixture: usecase/gram-edge-metadata-three-newlines]
[corpus fixture: usecase/gram-metadata-trailing-comma-no-newline]
[corpus fixture: usecase/gram-native-trailing-comma-newline]
[corpus fixture: usecase/gram-metadata-trailing-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-trailing-comma-three-newlines]
[corpus fixture: usecase/gram-native-trailing-newline-comma]
[corpus fixture: usecase/gram-metadata-tail-newline-before-comma]
[corpus fixture: usecase/gram-metadata-tail-newline-before-comma-newline]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-crlf]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-three-crlf]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-whitespace-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-whitespace-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-tab-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-tab-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-comment-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-comment-three-newlines]

プロパティ間のコンマの後は、改行を 0 個以上置けます。

[corpus fixture: usecase/gram-metadata-property-comma-no-newline]
[corpus fixture: usecase/gram-metadata-property-comma-one-newline]
[corpus fixture: usecase/gram-metadata-property-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-property-comma-three-newlines]
[fixture: native-metadata/metadata-inline]
[fixture: native-metadata/metadata-newline]
[fixture: native-metadata/metadata-empty-inline]
[fixture: native-metadata/metadata-empty]
[fixture: native-metadata/metadata-duplicate-order]
[fixture: native-metadata/metadata-quote-spelling]
[fixture: native-metadata/metadata-update-order-kept]
[fixture: native-metadata/metadata-boolean-quote-kept]
[fixture: native-metadata/metadata-blank-line-runs]
[fixture: native-metadata/metadata-target-roles]
[fixture: native-metadata/metadata-newline-separators]
[fixture: native-metadata/metadata-empty-touch]
[fixture: native-metadata/all-targets]
[fixture: native-metadata/empty-multiline]
[fixture: native-metadata/blank-runs-around-trivia]
[fixture: native-metadata/boundary-property-columns]
[fixture: native-metadata/spelling-and-trailing-comma-option]
[fixture: native-metadata/multiline-directive-value-gap]

入力（エスケープ表記）:
`"usecase-beta\nactor U @{\n type : hollow\n , business : true,\n}"`

出力
([native-metadata/metadata-newline-output.mmd](../tests/fixtures/usecase/native-metadata/metadata-newline-output.mmd)):

```mmd
usecase-beta
  actor U@{
    type: hollow
    , business: true,
  }
```

### JSON tables

[埋め込みデータは検査しない](./compatibility.ja.md#埋め込みデータは検査しない)
を再利用します。
JSON の内容を、以下の一定量の余白の移動を除いて保ちます。
外側の json と id の隙間、および class の接尾辞を整え、
データの前は通常の空白 1 個にします。
`{` は `@` に接し、`json A @ {"a":1}` は `json A @{ "a":1 }` と印字します。
空白があると、`@` は開くデータから離れて読めます。
接していれば 2 つがデータの開きとして 1 つに読めて、読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
対象にする版はどれも、json の表の頭の二つの形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`@` と `{` の間のディレクティブは、閉じていてもいなくても、両方に接します。
ディレクティブを除いた形に空白がない所のディレクティブを、
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
のとおりに印字するからです。
`json A @ %%{x}%% {"a":1}` は `json A @%%{x}%%{ "a":1 }` と印字します。

[fixture: json-tables/head-padding-dropped]
[fixture: json-tables/empty-head-padding-dropped]
[fixture: json-tables/head-beside-directive-padded] [fixture:
json-tables/head-two-directives-padded] [fixture:
json-tables/head-directive-over-lines]
[fixture: json-tables/head-directive-before-multiline-body]
[fixture: json-tables/head-unclosed-directive-padded]
[fixture: json-tables/json-prefix-id-at-multiline-directive]
[corpus fixture: usecase/gram-json-space-after-at]

入れ子、重複、整数キーの順序、数とエスケープ、コメント風の文字を保ちます。
Prettier も、JSON をそう印字します。
オブジェクトのキーは書かれた順のまま、同じキー 2 つは両方とも残り、`1e2`、
エスケープの `\u0061`、文字列の `"//"` は書かれたまま残ります。
キーの並べ替えは `propertyOrder` を変える場合があります。
整数のキーを持つ 2 つのプロパティを入れ替えると、図が変わります。
釣り合った不正な内容は指定の不透明な読み、括弧の釣り合いの失敗は拒否のままです。
Db の検査は共有のデータブロックの経路に従います。
効果を渡さない整形 fixture の比較は `null` とし、
書かれた埋め込み文字列を比較します。
コーパスは、存在する場合に記録済みの効果を使います。
原文の比較では、一定量の移動だけを許します。
条件は[データブロック](./flowchart.ja.md#データブロック)に従います。

`{` の直後が改行なら、本文の全行を同じ数の半角空白だけ動かし、
文字がある最も浅い行を JSON 文の 1 段内側に置きます。

入れ子のオブジェクトを含め、行どうしの字下げの差を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
Prettier がブロックの中の行を 1 段深く印字するのと同じ段です。
単独行の `}` は文の段に揃え、ブロックのテキストの後の `}` も、
[データブロック](./flowchart.ja.md#データブロック)のとおり、
独立した行に印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。
JSON の文字列には生の改行を入れられず、
Mermaid が `Bad control character in string literal` として拒否するため、
移動で文字列の内容は変わりません。

[fixture: json-tables/closing-deeper-kept]
[fixture: json-tables/closing-equal-depth]
[fixture: json-tables/zero-and-shallow] [fixture: json-tables/deep-nested-json]
[fixture: json-tables/closing-after-text]

共有の移動条件と理由は、
[データブロック](./flowchart.ja.md#データブロック)に従います。
特に、開きの行から始まる JSON、内部のディレクティブ、行全体を保つ行、
行頭のタブ、`tabWidth: 0` は書かれたまま残し、
`useTabs` のときは JSON を持つ文全体を書かれたまま残します。
外側のコメント、ディレクティブ、空行、
空の説明ブロックはそれぞれの規則に従います。
CR と LF は `endOfLine` に従い、
文字列の Unicode の区切り文字は文字として保ちます。
use case 図の JSON の表の文字列の中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、
空白に置き換えるとノードのアクセシブルな名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: json-tables/inline-opening-kept]
[fixture: json-tables/directive-inside-kept]
[fixture: json-tables/kept-body-line] [fixture: json-tables/zero-width-kept]
[fixture: json-tables/tab-statement-space-body]
[fixture: json-tables/surrounding-trivia]
[test: data blocks: JSON leading tab kept] [test: data blocks: usecase U+2029]
[test: data blocks: usecase CRLF]
[test: use case: a U+2028 inside a string of a JSON table]

1 行の JSON の表は、両方の波括弧の内側に空白を 1 つずつ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
名前と値を持つ波括弧に与える形です（Prettier は JSON の `{"a":1}` を
`{ "a": 1 }` と印字します）。
`json A @{"a":1}` は `json A @{ "a":1 }` と、`@{  }` は `@{}` と印字します。
2 つの空白の間は、1 つの JSON のテキストなので、書かれたまま残します。

[fixture: json-tables/one-line-padded] [fixture:
json-tables/blank-braces-closed-up] [fixture: json-tables/json-opaque]
[corpus fixture: usecase/gram-json-prefix-id-control]
[fixture: json-tables/json-invalid-opaque]
[fixture: json-tables/json-order-kept]
[fixture: json-tables/json-directive-opaque]
[fixture: json-tables/numbers-escapes-and-comment-text]

入力（エスケープ表記）:
`"usecase-beta\njson  Table  @ {\n \"2\": 2, \"1\": {\"z\":1}, \"2\": 3\n} ::: data , table"`

出力
([json-tables/json-opaque-output.mmd](../tests/fixtures/usecase/json-tables/json-opaque-output.mmd)):

```mmd
usecase-beta
  json Table @{
    "2": 2, "1": {"z":1}, "2": 3
  }:::data, table
```

### Semicolons at the end of a style statement

`classDef` または `style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
この終端を削除しても Db は変わらず、スタイルが複数でも同じです。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

削除する `;` の直前の空白も一緒に削除します。
無視される `;` を削除すると、その直前の空白とタブは行末に残ります。
Prettier は JavaScript、CSS、YAML の行末に空白とタブを印字せず、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がその削除を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、通常の配置に従います。
空行の連なりは多くとも 1 つにします。
これは[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
コメント行は [Comments](#comments) のとおりに置きます。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

空の説明ブロックも通常の配置に従い、スタイルの終端は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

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

同じ行で `%%` のテキストが続く場合も保ちます。
ここではスタイルの文字列の一部です。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

閉じていないディレクティブの後の `;` は、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、ディレクティブの前の文が取るものは、
次の 3 つのどれかで変わります。
`%%{wrap foo;` のように語を引数とするときは、次の行が文に乗ります。
`%%{wrap;` のように名前の後に語がなく、空白の後に語の文字が続くときは、
次の語の後に続くものが文に乗ります。
テキストの終わりでは、文の終わりにある値（タイトルか説明）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にするすべての版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:#f00 %%{wrap foo;` と `classDef c fill:#f00 %%{wrap foo;`。
  いずれも、文のある行の前にある形です。
  `class A e` の後の `classDef e fill:#f00 %%{wrap foo;` も同じです。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style A fill:red %%{wrap;` と `style A fill:#f00 %%{wrap;`。
  いずれも、`actor B` の行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-line-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-hex-before-line-kept]

- `classDef c fill:#f00 %%{wrap;`。
  `actor B` と `actor C` の 2 行の前にある形と、
  `class A c` の後の `actor B` の行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-lines-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-attached-class-def-before-line-kept]

- `accTitle: t %%{wrap foo;` と `accDescr: t %%{wrap foo;`。
  いずれも、テキストの末尾にある形です。
  `;` があると、タイトルや説明は `t ;` で、`;` がないと `t` です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-title-at-end-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-description-at-end-kept]

- `accTitle: t%%{wrap foo;` と `accDescr: t%%{wrap foo;`。
  いずれも、ディレクティブの前に空白がなく、テキストの末尾にある形です。
  `;` があると、タイトルや説明は `t;` で、`;` がないと `t` です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-title-at-end-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-description-at-end-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `classDef c fill:#f00 %%{wrap;` と、
前に `class` 文がどのノードにもそのクラスを与えていない `actor B` の行の前の
`classDef c fill:#f00 %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-line-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。

[test: style semicolons: usecase before U+2028]
[test: style semicolons: usecase before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/usecase/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
usecase-beta
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### Classes and styles

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
キーワードとその値の間と、続く値同士の間に空白 1 個を与えます。
Prettier は `return  x` を `return x;` と印字し、
CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
対象名と class 名の間のコンマは前の名前に接して後ろに空白 1 個を置き、
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、空白とタブについて、
一覧同士と最初の宣言の前を空白 1 個にします。
Prettier が CSS の `margin: 1px    2px;` を印字すると、
`margin: 1px 2px;` になるためです。
CSS 宣言同士はコンマと空白で区切ります。

宣言の最初のコロンの前には空白を置かず、後ろには空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてキーのコロンに与える形です。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
Mermaid はコロンの前後の余白を保存するため Db は変わりますが、
描かれる図は同じです。
`stroke` で終わる名前は例外です。
`classDef` や `style` は明示的な id がある関係に届き、
mermaid.js は `stroke:` だけでその矢印の先端を着色するため、
そのような名前はコロンの前に空白があるかないかを保ち、
連続する空白を 1 つにします。

宣言の名前の始まりから最後の値の成分までのテキストは、
それ以外は書かれたままです。
ダッシュの隙間のディレクティブ、引用またはエスケープしたコンマ、空文字の成分、
関数、順序、繰り返しを保ちます。
ただし、語と語の間の空白とタブの連続は空白 1 つで印字します。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
`style A --  color:red` は `style A -- color: red` と印字し、
`translate(1  2)` は `translate(1 2)` と印字します。
一つの `style` 文、または一つの `classDef` 文の中で、
同じ性質を指定する 2 つの宣言を入れ替えると、図が変わります。
一つの宣言の 2 つの値の成分を入れ替えると、図が変わります。
文字列、コメント、`url(` の括弧の中の連続と、
バックスラッシュの後ろのエスケープは、書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこれらの形を与えます。
Prettier は、CSS の文字列、コメント、`url(` の括弧の中の、語と語の間の連続を、
書かれたまま印字します。
括弧のすぐ内側の空白とタブは取り除きます。
ただし、
設定の中の値を比べるセレクターがその空白の入る属性を指すときは残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)と
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)を参照）。

[fixture: classes-and-styles/css-name-multiline-directive]
[fixture: classes-and-styles/declaration-order-and-repetition]
[fixture: classes-and-styles/same-property-classdef-declarations]

`style` 文と `classDef` 文の中のディレクティブはそこに残し、
mermaid.js はディレクティブを除いて文を読むので隙間は印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残し、
`style Task fill%%{init: {}}%% :red` は変えません。
2 つの宣言の間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style Task fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style Task fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style Task fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style Task fill: r%%{init: {"a":1,"b":2}}%%ed, stroke : blue` と印字します。

[fixture: classes-and-styles/style-directive-beside-colon-kept]
[fixture: classes-and-styles/style-comma-beside-directive]

最後の成分の後ろの外側の水平空白だけが消えることがあります。
保持するセミコロンを含む接頭部と、ディレクティブの外に改行のある宣言は、
通常の一覧の配置より優先します。

[fixture: classes-and-styles/class-lists]
[fixture: classes-and-styles/css-colon-padding]
[fixture: classes-and-styles/css-post-colon-run-collapsed]
[fixture: classes-and-styles/css-stroke-before-colon-kept]
[fixture: classes-and-styles/css-stroke-before-colon-run-collapsed]
[fixture: classes-and-styles/css-stroke-before-colon-touching]
[fixture: classes-and-styles/css-custom-gap-run-collapsed]
[fixture: classes-and-styles/css-custom-gap-touching-run-collapsed]
[fixture: classes-and-styles/css-words-run-spaced]
[fixture: classes-and-styles/css-string-runs-kept]
[fixture: classes-and-styles/css-url-runs-kept]
[fixture: classes-and-styles/css-value-internal]
[corpus fixture: usecase/gram-css-empty-string-component]
[fixture: classes-and-styles/css-gap-directive]
[fixture: classes-and-styles/css-semicolon-gap]
[corpus fixture: usecase/lex-style-hash-semicolon]
[fixture: classes-and-styles/css-pre-colon-whitespace-dropped]
[fixture: classes-and-styles/css-classdef-gap]
[fixture: classes-and-styles/css-line-rule-colon-gap-kept]
[fixture: classes-and-styles/css-both-passes]
[test: usecase: css-other-case-segment]
[fixture: classes-and-styles/declaration-order-and-repetition]
[fixture: classes-and-styles/css-functions]
[fixture: classes-and-styles/css-inline-percent]
[fixture: classes-and-styles/trailing-after-comma]

入力（エスケープ表記）:
`"usecase-beta\nA\nstyle  A   fill   :  red   ,  stroke-width : 2px  "`

出力
([classes-and-styles/css-colon-padding-output.mmd](../tests/fixtures/usecase/classes-and-styles/css-colon-padding-output.mmd)):

```mmd
usecase-beta
  A
  style A fill: red, stroke-width: 2px
```

### Notes

`note for <target> <label>` の各部分の間を通常の空白 1 個にします。
対象、markdown または空のラベル、および note の順序を保ちます。
通常のラベルは、引用符で囲んで印字します（[引用符](#quotes) を参照）。
値の原文を保つ理由は、
class の[トークンの間の空白](./class.ja.md#トークンの間の空白)と同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
キーワードとその値の間と、続く値である対象とラベルの間に、空白 1 個を与えます。
Prettier は `return  x` を `return x;` と印字し、
CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
同じ対象の 2 つの `note` 文を入れ替えると、図が変わります。
前方参照の解決で id、位置、宣言を作りません。
行内のパーセント文字はラベルの内容のままです。

[fixture: notes/notes-forms] [fixture: notes/notes-forward]
[fixture: notes/notes-empty-markdown] [fixture: notes/empty-and-markdown-order]

入力（エスケープ表記）:
`"usecase-beta\nA\nnote  for  A'quoted note'\nnote for A bare  note %% literal"`

出力
([notes/notes-forms-output.mmd](../tests/fixtures/usecase/notes/notes-forms-output.mmd)):

```mmd
usecase-beta
  A
  note for A "quoted note"
  note for A "bare  note %% literal"
```

### Direction and accessibility

方向の文は、最後の方向にまとめず、全出現を印字します。
`TD` は、
[フローチャートの direction の文](./flowchart.ja.md#方向)と同じく `TB`
と印字します。
ドキュメントの例はこの文に `TB` を書き、`TD` を書かないためです。
class の[ラベル](./class.ja.md#ラベル)と C4
の[アクセシビリティの行](./c4.ja.md#アクセシビリティの行)を再利用し、
コロンをキーワードに接し、両端の空白を除いた値の前を空白 1 個にします。
Db が同じになる外側の空白を、兄弟の図種と同じ形に揃えるためです。
内部の文字と空白、コメント、ディレクティブ、パーセントとセミコロンを保ちます。
ただし、`accDescr:` の行のテキストの中の空白とタブの連なりは、
テキストの中にディレクティブがないときは、空白 1 つで印字します。
値を終えるディレクティブについての後の文が、この形を述べています。
アクセシビリティのタイトルでは、`accTitle: first  last` を保ちます。
対象にするどの版も、
`accTitle: first last` では異なるタイトルのテキストを描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
複数行の `accDescr` ブロックのテキスト行の末尾の空白とタブは落とします。
詳しくは、
それらが残る所も述べる
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
を参照してください。
空と空白だけの行は、値のないコロン形式にします。
空のアクセシビリティ行はコロンで終わり、その後ろの空白は行末の空白になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
コロンの後ろに空白を置かない形を与えます。
次の物理行は別の文のままで、兄弟の次行の結合は取り込みません。
空のコロン行の次の方向の文字も、値の文字ではなく独立した方向文のままです。

[fixture: direction-and-accessibility/direction-td-before-directive]
[fixture: direction-and-accessibility/title-next-direction-separate]
[fixture: direction-and-accessibility/description-next-direction-separate]
[fixture: direction-and-accessibility/a11y-trimmed]
[test: usecase: a11y-unicode-exterior]
[fixture: direction-and-accessibility/acctitle-inner-gap-kept]
[fixture: direction-and-accessibility/accessibility-lines-runs-collapsed]
[fixture:
direction-and-accessibility/block-style-semicolon-runs-collapsed] [fixture:
direction-and-accessibility/block-style-semicolon-before-closer-runs-collapsed]
[fixture: direction-and-accessibility/acc-descr-line-trailing-spaces-kept]
[test: usecase accTitle runs beside U+2028, U+2029, and U+00A0]

説明ブロックは、本文行を `{` のある行より 1 段深くします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
コメント行だけが入ったブロックも同じ配置です。
mermaid.js は説明から行送り後の字下げを除きます。
構造の字下げは、幅 0 やタブでも同じ配置を保ちます。

[fixture: direction-and-accessibility/a11y-closer-aligned]
[fixture: direction-and-accessibility/a11y-closer-tabs]
[fixture: direction-and-accessibility/a11y-closer-zero]
[fixture: direction-and-accessibility/a11y-directive-padding]
[fixture: direction-and-accessibility/a11y-comment-empty-tabs]

`}` の前の空白はテキストではありません。
コメント行の後でも、毎回の整形で `}` を文と同じ段にそろえます。
独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: direction-and-accessibility/block-comment-line-after-the-text]

1 行の本文を独立した行に置くブロックも、本文に空白とタブの連なりがある場合や、
本文の後にディレクティブが続く場合を含め、1 行の説明ブロックの規則に従います。
（[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)）。

[fixture: direction-and-accessibility/block-text-on-its-own-line]
[fixture: direction-and-accessibility/block-text-on-its-own-line-runs-collapsed]
[fixture: direction-and-accessibility/block-directive-line-after-the-text]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: direction-and-accessibility/keyword-brace-touching]
[fixture: direction-and-accessibility/keyword-brace-space]
[fixture: direction-and-accessibility/keyword-brace-run]
[test: accessibility revisions: usecase keyword-brace-tab]

空と空白だけの内側は `{}` にします。
空白とタブの内側については、
Prettier が `x = { }` を `x = {}` と印字するのと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: direction-and-accessibility/empty-block-lines]

書かれた原文を保つ共有コメント領域とセミコロンの規則は、そのまま優先します。

`:` には、ディレクティブが接していることがあります。
1 つ目が `:` に接し、残りがそれぞれ前のディレクティブに接するものです。
その後に、空白をはさんでさらにディレクティブが続くこともあります。
mermaid.js は行からディレクティブをすべて取り除き、
残ったものの両端から空白文字をすべて除きます。
この行のテキストは、これらのディレクティブと空白の後にあるものです。
ディレクティブの後にテキストがある行では、`:` の後、これらのディレクティブの間、
テキストの前に、そこに何が書かれていても、空白を 1 つ印字します。
`accTitle:%%{x}%%T` と `accTitle:%%{x}%% T` は `accTitle: %%{x}%% T`、
`accTitle:%%{x}%%%%{y}%% T` は `accTitle: %%{x}%% %%{y}%% T` と印字します。
空白 1 つは[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形で、
Prettier は、ブロックコメントが 2 つのものの間にあれば、
その両側に空白を置きます（`x = a/* c */+b` は `x = a /* c */ + b;`
と印字します）。
この形にしても、mermaid.js が読むテキストは同じです。
`:` の後の改行は行を終えます。
ディレクティブの中の改行と、コメント行が取り除く改行は別です。
行が終わった後のディレクティブは、テキストの中にはありません。
このような行と、テキストのないディレクティブだけの行で、
印字が違うところを次の表に示します。

[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-space-before-text]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-text]
[fixture:
direction-and-accessibility/accdescr-directive-touching-colon-space-before-text]
[fixture: direction-and-accessibility/acctitle-two-directives-touching-colon]
[fixture: direction-and-accessibility/acctitle-directives-apart-touching-colon]
[fixture:
direction-and-accessibility/acctitle-directive-over-lines-touching-colon]
[fixture:
direction-and-accessibility/acctitle-directive-over-lines-touching-colon-before-apart-directive]
[fixture:
direction-and-accessibility/accdescr-directive-over-lines-touching-colon-before-touching-directives]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-end-directive]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-ignored-semicolon]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-tab-before-text]
[fixture: direction-and-accessibility/directive-touching-text-space-added]
[test: a line break before two directives after the colon of an accTitle line of
a use case diagram] [test: a line break before a directive after the colon of an
accDescr line of a use case diagram] [test: U+00A0 after a directive that
touches the colon of an accDescr line of a use case diagram] [test: U+2028
inside a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space between a directive that touches the colon and
one apart from it in an accTitle line of a use case diagram] [test: U+00A0
before a directive that touches the text of an accTitle line of a use case
diagram] [test: U+00A0 before a directive that touches the text of an accDescr
line of a use case diagram] [test: U+2028 before a directive that touches the
text of an accTitle line of a use case diagram] [test: U+2028 before a directive
that touches the text of an accDescr line of a use case diagram] [test: U+2029
before a directive that touches the text of an accTitle line of a use case
diagram] [test: a space and U+00A0 before a directive that touches the text of
an accTitle line of a use case diagram] [test: a tab before a directive that
touches the text of an accTitle line of a use case diagram] [test: U+00A0 before
two directives that touch the text of an accTitle line of a use case diagram]
[test: U+00A0 between a directive at the colon and one that touches the text of
an accTitle line of a use case diagram] [test: a tab after a directive apart
from the colon of an accTitle line of a use case diagram] [test: U+00A0 between
a directive over lines at the colon and one that touches the text of an accTitle
line of a use case diagram]

| 行にあるもの                                                                                                | 印字                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | 例                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ディレクティブの後のテキストの最初の文字が、`;` か、`{` が続かない `%%` で、次の 3 行のどれにも当たらない   | その前に空白を足しません。`:` に接するディレクティブとそれの間にあるのが空白だけで、U+2028 も U+2029 もないときは、その空白を取り除きます。それらから離れたディレクティブの後では、書かれたものが残り、空白とタブの連なりは空白 1 つになります。                                                                                                                                                                                                                                                                                                                                | `accTitle:%%{x}%% %% c` は `accTitle: %%{x}%%%% c` と印字する                                                                                      |
| `:` に接するものから離れたディレクティブの後の、空白とタブ以外の空白文字で、後にテキストがある              | その空白文字は残り、その後には空白を足しません。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `accTitle: %%{x}%% %%{y}%%`、U+00A0、`T` は書かれたまま残る                                                                                        |
| `:` に接するディレクティブの後の空白にある U+2028 か U+2029 で、後にテキストがあり、コメント行はない        | その空白は残ります。ただし、`:` に接するディレクティブのうち最後のものに接する空白とタブは空白 1 つにし、なければ足しません。その後には空白を足しません。                                                                                                                                                                                                                                                                                                                                                                                                                       | `accTitle: %%{x}%%`、U+2028、`%%{y}%%T` は書かれたまま残る                                                                                         |
| U+2028 か U+2029 の後の、空白、改行、ディレクティブだけを挟んだコメント行で、コメント行の後にテキストがある | コメント行の前にある最後のその区切りから、テキストまでは書かれたまま残ります（[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行) を参照）。`:` の後には空白を 1 つ印字します。ただし、`:` と最初のディレクティブかコメントの間に改行があるときは、その空白が残ります。`:` に接するディレクティブとその最後の区切りの間にあるのが、U+2028 や U+2029 を含まない空白だけで、区切りとコメントの間に改行がないときは、その空白を取り除きます。そうでないとき、`:` に接するディレクティブとその区切りの間の空白は、上の行と同じに印字します。 | `accTitle:%%{x}%%`、空白、U+2028、`%% c`、改行、`T` は、`accTitle: %%{x}%%`、U+2028、`%% c`、改行、`T` と印字する                                  |
| そのようなコメント行で、すぐ後の行に文字がないとき                                                          | コメント行を、区切りとの間のディレクティブと一緒に、独立した行として印字します。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `accTitle:`、U+2028、`%% c` は、`accTitle:` と、次の行の `%% c` に分けて印字する                                                                   |
| ディレクティブと空白だけ                                                                                    | `:` の後と 2 つのディレクティブの間の空白は空白 1 つにし、最後のディレクティブの後の空白は取り除きます。接しているディレクティブは接したままで、最初のものは `:` に接したままです。ただし、いずれか 2 つのディレクティブの間と、最後のディレクティブの後の両方に空白があるときは、`:` の後と、`:` に接するディレクティブの間に、空白を 1 つ印字します。                                                                                                                                                                                                                         | `accTitle:%%{x}%% %%{y}%%` は書かれたまま残り、後に空白があると `accTitle: %%{x}%% %%{y}%%` と印字する                                             |
| 閉じていないディレクティブ                                                                                  | 引数の後の空白はディレクティブの一部です。そのため、同じ行で後にテキストがあるときは、その空白は書かれたまま残り、空白 1 つにはしません。次の行をつなぐときは、行にほかに何があっても、この行の印字は [閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行) のとおりです。                                                                                                                                                                                                                                                         | `accTitle:%%{wrap foo`、空白 2 つ、`T` は `accTitle: %%{wrap foo`、空白 2 つ、`T` と印字する。`accTitle:%%{wrap foo`、改行、`T` は書かれたまま残る |

[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-percent-text]
[fixture:
direction-and-accessibility/acctitle-directive-touching-colon-and-semicolon-text]
[fixture:
direction-and-accessibility/acctitle-directives-apart-touching-colon-and-percent-text]
[fixture: direction-and-accessibility/acctitle-directive-unclosed-argument-space-kept]
[test: a no-break space before a percent text after a directive that touches the
colon of an accTitle line of a use case diagram] [test: a no-break space before
a semicolon text after a directive that touches the colon of an accTitle line of
a use case diagram] [test: U+00A0 before a directive that a `%%` text follows in
an accTitle line of a use case diagram] [test: U+00A0 before a directive that a
`;` text follows in an accTitle line of a use case diagram] [test: a no-break
space after a directive apart from the colon of an accTitle line of a use case
diagram] [test: U+00A0 on both sides of a directive apart from the colon of an
accTitle line of a use case diagram] [test: U+2028 after a directive apart from
the colon of an accTitle line of a use case diagram] [test: U+2029 after a
directive apart from the colon of an accDescr line of a use case diagram] [test:
U+2028 after a directive that touches the colon of an accTitle line of a use
case diagram] [test: U+2029 after a directive that touches the colon of an
accTitle line of a use case diagram] [test: two directives that touch the colon
of an accTitle line of a use case diagram before U+2028] [test: a tab and U+2029
after a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space and U+2028 after a directive that touches the
colon of an accTitle line of a use case diagram] [test: two spaces and U+2028
after a directive that touches the colon of an accTitle line of a use case
diagram] [test: U+2028 before a space and a tab after a directive that touches
the colon of an accTitle line of a use case diagram] [test: U+2028 before a
semicolon text after a directive that touches the colon of an accTitle line of a
use case diagram] [test: U+2028 between a directive at the colon and one that
touches the text of an accTitle line of a use case diagram] [test: U+2029
between a directive at the colon and one that touches the text of an accTitle
line of a use case diagram] [test: U+2028 and a comment after a directive that
touches the colon of an accTitle line of a use case diagram] [test: U+2028 that
a comment line starts after stays before a directive of an accTitle line of a
use case diagram] [test: a space and U+2028 that a comment line starts after
following a directive that touches the colon of an accTitle line of a use case
diagram] [test: a no-break space, U+2028, and a line break that a comment line
removes after a directive that touches the colon of an accTitle line of a use
case diagram] [test: two U+2028 that a comment line starts after following a
space and a directive that touches the colon of an accTitle line of a use case
diagram] [test: U+2028 that a comment line starts after stays in an accTitle
line of a use case diagram that holds no directive] [test: U+2029 that a comment
line starts after stays before a directive of an accTitle line of a use case
diagram] [test: a line break that a comment line removes before two directives
that start the text of an accTitle line of a use case diagram] [test: a line
break that a comment line removes before two directives that start the text of
an accDescr line of a use case diagram] [test: U+2028, a line break, a
directive, and a comment that nothing follows after the colon of an accTitle
line of a use case diagram] [test: U+2028 and a comment that nothing follows
after a directive that touches the colon of an accTitle line of a use case
diagram] [fixture:
direction-and-accessibility/acctitle-directive-alone-touching-colon-kept]
[fixture:
direction-and-accessibility/acctitle-two-directives-alone-touching-colon-kept]
[fixture:
direction-and-accessibility/acctitle-directives-apart-alone-touching-colon-kept]
[test: U+2028 after a directive that is all an accTitle line of a use case
diagram holds] [test: U+2028 between two directives that are all an accTitle
line of a use case diagram holds] [test: a space after two directives that stand
apart and are all an accTitle line of a use case diagram holds] [test: U+00A0
before two directives that are all an accTitle line of a use case diagram holds]

`accTitle` か `accDescr` の値の最後にあるディレクティブは、
タイトルの最後にあるディレクティブと同じに印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`accTitle: Column zero  %%{x}%%  ` も `accTitle: Column zero  %%{x}%%` も、
`accTitle: Column zero %%{x}%%` と印字します。
行をまたぐディレクティブと `;` を含むディレクティブも、最後に置いても、
後ろのディレクティブと接していても、ほかのディレクティブと同じに値を終えます。
`accDescr: A  b  %%{init: {`、改行、`}}%%`、空白とタブは、
`accDescr: A b %%{init: {`、改行、`}}%%` と印字します。
値は、あらゆる空白文字を両端から除くので、最後のディレクティブの後の空白文字は、
空白とタブと同じに、すべて空白として落とします。
U+00A0、U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF、U+000B、
U+000C が当たり、空白、タブ、互いとの連なりも同じです。
U+0085 と U+200B は空白ではないので、その行は書かれたままにします。

[fixture: direction-and-accessibility/acctitle-directive-unclosed-end-runs-collapsed]
[fixture: direction-and-accessibility/acctitle-directive-lines-end-blanks-dropped]
[fixture: direction-and-accessibility/accdescr-directive-lines-end-of-text-blanks-dropped]
[fixture: direction-and-accessibility/accdescr-directive-lines-end-blanks-dropped]
[fixture: direction-and-accessibility/acctitle-directive-semicolon-end-blanks-dropped]
[test: usecase accTitle: U+00A0 after a directive over lines]
[test: usecase accTitle: U+1680 after a directive over lines]
[test: usecase accTitle: U+2000 after a directive over lines]
[test: usecase accTitle: U+2001 after a directive over lines]
[test: usecase accTitle: U+2002 after a directive over lines]
[test: usecase accTitle: U+2003 after a directive over lines]
[test: usecase accTitle: U+2004 after a directive over lines]
[test: usecase accTitle: U+2005 after a directive over lines]
[test: usecase accTitle: U+2006 after a directive over lines]
[test: usecase accTitle: U+2007 after a directive over lines]
[test: usecase accTitle: U+2008 after a directive over lines]
[test: usecase accTitle: U+2009 after a directive over lines]
[test: usecase accTitle: U+200A after a directive over lines]
[test: usecase accTitle: U+202F after a directive over lines]
[test: usecase accTitle: U+205F after a directive over lines]
[test: usecase accTitle: U+3000 after a directive over lines]
[test: usecase accTitle: U+FEFF after a directive over lines]
[test: usecase accTitle: U+000B after a directive over lines]
[test: usecase accTitle: U+000C after a directive over lines]
[test: usecase accTitle: a space and U+00A0 after a directive over lines]
[test: usecase accTitle: U+00A0 and a space after a directive over lines]
[test: usecase accTitle: a tab and U+00A0 after a directive over lines]
[test: usecase accTitle: U+00A0 and U+3000 after a directive over lines]
[test: usecase accDescr: U+00A0 after a directive over lines]
[test: usecase accDescr: U+3000 after a directive over lines]
[test: usecase accTitle: U+00A0 after a directive with a `;`]
[test: usecase accTitle: U+00A0 after a directive over lines with a `;`]
[test: usecase accDescr: U+3000 after a directive with a `;`]
[test: usecase accTitle: U+00A0 after two directives over lines that touch each other]
[test: usecase accTitle: U+0085 after a directive over lines is no blank]
[test: usecase accTitle: U+200B after a directive over lines is no blank]

値の末尾のディレクティブの前のテキストが、`;`、テキスト自身のディレクティブ、
U+2028、U+2029 を含んでも、末尾は同じに印字します。
`accTitle: A;b  %%{z}%%  ` は `accTitle: A;b %%{z}%%` と印字します。
`accDescr:` の行のテキストの連なりは、
テキストの中にディレクティブがなければ空白 1 つにし、
あれば書かれたままにします。
`accDescr: A;  b  %%{z}%%  ` は `accDescr: A; b %%{z}%%` と印字します。
空白かタブで最後のディレクティブから隔てられたディレクティブは書かれたままにし、
最後のディレクティブの前の隙間だけを空白 1 つにします。
`accTitle: A;b  %%{x}%%  %%{z}%%  ` は `accTitle: A;b  %%{x}%% %%{z}%%`
と印字します。
最後のディレクティブの前の隙間は、どの空白でも空白 1 つにします。
mermaid.js は、ディレクティブをテキストから取り除き、
値の両端からすべての空白文字を落とすので、
テキストと最後のディレクティブの間にある U+2028、U+2029、
no-break space は隙間の一部です。
ディレクティブの後ろに空白が続いても続かなくても、同じに印字します。
`accTitle: A;`、U+2028、`%%{z}%%`、
空白 1 つは `accTitle: A; %%{z}%%` と印字します。
U+200B と U+0085 は空白ではないので、テキストに残ります。
行の規則が無視して、テキストを終わらせる `;` の後ろでは、
ディレクティブの前と間の隙間を、書かれたままにせず、
[`;` を含む行](./compatibility.ja.md#-を含む行)が定めるとおりに印字します。
`accTitle: a style:#x;  %%{x}%%  %%{z}%%  ` は
`accTitle: a style:#x %%{x}%% %%{z}%%` と印字します。
その `;` の後ろの U+2028 や U+2029 は、`accTitle:` と `accDescr:` の行から、
C4 図のこの行と同じく除き（詳しくは
[C4 図のアクセシビリティの行](./c4.ja.md#アクセシビリティの行)を参照）、
`;` がテキストを終わらせます。
`accTitle: a   b style:#x  ;` と U+2028 は `accTitle: a   b style:#x`
と印字します。
`;` とその文字の間の U+200B はテキストの文字なので、`;` はテキストを終わらせず、
行はテキストの連なりと `;` の前の空白を保ちます。
`accTitle: a   b style:#x  ;` と U+200B と U+2028 は
`accTitle: a   b style:#x  ;` と U+200B と印字し、
U+2028 の後ろのディレクティブは、U+200B の後ろに空白 1 つで置きます。
`;` とディレクティブの間の no-break space は、空白のときと同じに印字します。
`accTitle: a   b style:#x  ;` と no-break space と `%%{y}%%` は
`accTitle: a   b style:#x %%{y}%%` と印字します。
その `;` の後ろで行をまたぐディレクティブは、
またがないディレクティブと同じに印字し、その後ろの空白は印字しません。
`accDescr: a   b style:#x  ;  %%{x`、改行、`}%%`、
空白 1 つは `accDescr: a b style:#x %%{x`、改行、`}%%` と印字します。
無視される `;` の前の `;` はテキストの文字です。
そのため、そこで終わるテキストと同じようにテキストを印字し、
2 つの `;` の間の空白はテキストの末尾なので、除きます。
`accTitle: a   b style:#x  ;  ;` は `accTitle: a   b style:#x  ;;`
と印字します。
`accDescr: a   b style:#x  ;  ;` は `accDescr: a b style:#x ;;` と印字します。
間にあるディレクティブの前には、スペースかタブがあるとき空白 1 つを置き、
後ろには置きません。
`accDescr: a   b style:#x  ;  %%{x}%%  ;` は、
`accDescr: a b style:#x ; %%{x}%%;` と印字します。
間にあるディレクティブが、
その前のディレクティブとスペースかタブで離れているときは、テキストの一部になり、
連なりは書かれたまま残ります。
2 つのディレクティブの間は空白 1 つにします。
`accDescr: a   b style:#x  ;  %%{x}%%   %%{y}%%  ;` は、
`accDescr: a   b style:#x  ;  %%{x}%% %%{y}%%;` と印字します。
2 つの `;` の間のノーブレークスペースはテキストの空白なので、
スペースと同じように除きます。
`accDescr: a   b style:#x  ;`、ノーブレークスペース、`;` は、
`accDescr: a b style:#x ;;` と印字します。
最後の `;` の後ろのノーブレークスペースもテキストの空白なので、
スペースと同じように除きます。
その横にスペースがあるときも同じです。
`accTitle: a   b style:#x  ;  ;` とノーブレークスペースは
`accTitle: a   b style:#x  ;;` と印字し、
`accDescr: a   b style:#x  ;  ;` とノーブレークスペースは
`accDescr: a b style:#x ;;` と印字します。
ディレクティブの前では隙間なので、空白 1 つに印字します。
`accDescr: a   b style:#x  ;  ;`、ノーブレークスペース、`%%{x}%%` は、
`accDescr: a b style:#x ;; %%{x}%%` と印字します。
コメントの前では、残します。
最後の `;` の前に U+2028 か U+2029 があるときは、行を書かれたまま残します。
最後の `;` の後ろにコメントが続くだけでは、そうしません。
`accDescr: a   b style:#x  ;  ;  %% c` は `accDescr: a b style:#x ; ; %% c`
と印字し、`accTitle:` の行は空白の連なりを保ちます。
規則が無視する `;` が、改行か `;` を含むディレクティブの後ろにあるときは、
その間のスペースとタブを除いて、ディレクティブの直後に印字します。
`accDescr: a   b style:#x  %%{x`、改行、`}%%`、スペース 2 つ、`;` は、
`accDescr: a b style:#x %%{x`、改行、`}%%;` と印字します。
`accDescr: a   b style:#x  %%{x;}%%  ;` は、
`accDescr: a b style:#x %%{x;}%%;` と印字します。
テキストの前のディレクティブが変えるのは、1 つだけです。
テキストの前のディレクティブは、これを何も変えません。
`accDescr: A  b  %%{z}%%  ` は `accDescr: A b %%{z}%%` と印字し、
`accDescr: %%{x}%% A  b  %%{z}%%  ` は `accDescr: %%{x}%% A b %%{z}%%`
と印字します。
最後のディレクティブの前の隙間は、どちらでも空白 1 つにします。
`accTitle: %%{x}%% T  %%{init: {`、改行、`}}%%`、空白 2 つは、
`accTitle: %%{x}%% T %%{init: {`、改行、`}}%%` と印字します。
空白かタブで最後のディレクティブから隔てられたディレクティブの前の隙間は、
書かれたままにします。
`accTitle: %%{x}%% T  %%{y}%%  %%{z}%%  ` は
`accTitle: %%{x}%% T  %%{y}%% %%{z}%%` と印字します。

[test: U+2028 after an ignored semicolon at the end of an accessibility line]
[test: U+2029 after an ignored semicolon at the end of an accessibility line]
[test: spaces beside U+2028 after an ignored semicolon at the end of an accessibility line]
[test: a directive and U+2028 after an ignored semicolon at the end of an accessibility line]
[test: U+2028 and a directive after an ignored semicolon at the end of an accessibility line]
[test: a directive before an ignored semicolon and U+2028 at the end of an accessibility line]
[test: a directive inside the text, an ignored semicolon, and U+2028 at the end of an accessibility line]
[test: another semicolon before an ignored semicolon and U+2028 at the end of an accessibility line]
[test: spaces beside U+2028 after another semicolon and an ignored semicolon at the end of an accessibility line]
[test: U+2029 after another semicolon and an ignored semicolon at the end of an accessibility line]
[test: spaces after another semicolon and an ignored semicolon at the end of an accessibility line]
[test: a tab after another semicolon and an ignored semicolon at the end of an accessibility line]
[test: U+2028, a directive, and spaces after an ignored semicolon at the end of an accessibility line]
[test: U+2029, a directive, and spaces after an ignored semicolon at the end of an accessibility line]
[test: spaces, U+2029, two directives, and spaces after an ignored semicolon at the end of an accessibility line]
[test: U+2028, a directive, and spaces after another semicolon and an ignored semicolon at the end of an accessibility line]
[fixture: direction-and-accessibility/accdescr-two-semicolons-runs-collapsed]
[fixture: direction-and-accessibility/acctitle-two-semicolons-runs-kept]
[fixture: direction-and-accessibility/accdescr-two-semicolons-tab-between-runs-collapsed]
[fixture: direction-and-accessibility/accdescr-two-semicolons-spaced-directives-kept]
[fixture: direction-and-accessibility/accdescr-two-semicolons-spaced-directives-tab-kept]
[fixture: direction-and-accessibility/accdescr-directive-before-semicolon-tab-between-runs-collapsed]
[fixture: direction-and-accessibility/accdescr-two-semicolons-tab-before-directive-runs-collapsed]
[fixture: direction-and-accessibility/accdescr-two-semicolons-tab-and-directive-after-runs-collapsed]
[fixture: direction-and-accessibility/accdescr-two-semicolons-comment-after-kept]
[fixture: direction-and-accessibility/accdescr-directive-line-break-before-semicolon-runs-collapsed]
[fixture: direction-and-accessibility/accdescr-directive-semicolon-before-semicolon-runs-collapsed]
[test: usecase: a no-break space between the two semicolons of an accDescr line]
[test: usecase: a no-break space between the two semicolons of an accTitle line]
[test: usecase: U+2028 between the two semicolons of an accTitle line]
[test: usecase: U+2028 before the first of the two semicolons of an accTitle line]
[test: usecase: U+2029 between the two semicolons of an accTitle line]
[test: usecase: U+2029 before the first of the two semicolons of an accTitle line]
[test: usecase: U+2028 between the two semicolons of an accDescr line]
[test: usecase: U+2028 before the first of the two semicolons of an accDescr line]
[test: usecase: U+2029 between the two semicolons of an accDescr line]
[test: usecase: U+2029 before the first of the two semicolons of an accDescr line]
[test: usecase: a no-break space after the last of the two semicolons of an accTitle line]
[test: usecase: spaces and a no-break space after the last of the two semicolons of an accTitle line]
[test: usecase: a no-break space and a directive after the last of the two semicolons of an accTitle line]
[test: usecase: a no-break space and a comment after the last of the two semicolons of an accTitle line]
[test: usecase: a no-break space after the last of the two semicolons of an accDescr line]
[test: usecase: spaces and a no-break space after the last of the two semicolons of an accDescr line]
[test: usecase: a no-break space and a directive after the last of the two semicolons of an accDescr line]
[test: usecase: a no-break space and a comment after the last of the two semicolons of an accDescr line]
[fixture: direction-and-accessibility/accdescr-directive-end-two-comment-lines-blanks-dropped]
[fixture: direction-and-accessibility/accdescr-trailing-directive-blanks-dropped]
[fixture: direction-and-accessibility/acctitle-directives-before-text-end-directives-gap-kept]
[fixture: direction-and-accessibility/accdescr-directive-before-text-trailing-directive-blanks-dropped]
[fixture: direction-and-accessibility/acctitle-directive-after-semicolon-text-end-blanks-dropped]
[fixture: direction-and-accessibility/accdescr-directive-after-semicolon-run-text-end-blanks-dropped]
[fixture: direction-and-accessibility/acctitle-directive-after-inner-directive-text-end-blanks-dropped]
[fixture: direction-and-accessibility/acctitle-directives-after-semicolon-text-last-gap-printed]
[fixture: statements-and-semicolons/acc-title-ignored-semicolon-then-two-directives]
[fixture: direction-and-accessibility/acctitle-directive-before-text-directive-lines-end-blanks-dropped]
[test: usecase accTitle: U+2028 in the text before the last directive]
[test: usecase accDescr: U+2029 in the text before the last directive]
[test: usecase accTitle: U+2028 between a `;` that ends the text and a directive]
[test: usecase accTitle: U+2029 between a `;` that ends the text and a directive]
[test: usecase accDescr: U+2028 between a text that holds a `;` and a directive]
[test: usecase accTitle: spaces, U+2028, and spaces between a `;` and a directive]
[test: usecase accTitle: U+00A0 between a `;` and a directive]
[test: usecase accTitle: U+2028 between a `;` and two directives that touch each other]
[test: usecase accTitle: a directive before the text, and U+2028 between a `;` and a directive]
[test: usecase accTitle: U+2028 between a `;` that the line rule ignores and a directive]
[test: usecase accTitle: U+200B and U+2028 between a `;` and a directive]
[test: usecase accTitle: U+0085 between a `;` and a directive is no blank]
[test: usecase accTitle: U+2028 between a `;` and a directive at the end of the text]
[test: usecase accDescr: a run of spaces in the text, and U+2028 between a `;` and a directive]
[test: usecase accTitle: U+2028 after the last of two `;` and before a directive]
[test: usecase accTitle: a `;` that the line rule ignores and a directive over a line break]
[test: usecase accDescr: a `;` that the line rule ignores and a directive over a line break]
[test: U+200B and U+2028 after an ignored semicolon, then a directive and a space at the end of an accessibility line]
[test: a directive before an ignored semicolon, U+200B and U+2028, then a directive and a space at the end of an accessibility line]
[test: U+200B and U+2028 after an ignored semicolon at the end of an accessibility line]
[test: a no-break space between an ignored semicolon and a directive]
[test: a directive before an ignored semicolon, and a no-break space between it and a directive]
[test: spaces and a no-break space between an ignored semicolon and a directive]
[test: a no-break space after an ignored semicolon at the end of a line]
[test: a directive before an ignored semicolon and a no-break space after it at the end of a line]

[fixture: direction-and-accessibility/acctitle-trailing-directive-blanks-dropped]
[fixture: direction-and-accessibility/direction-values]
[fixture: direction-and-accessibility/a11y-padding]
[fixture: direction-and-accessibility/a11y-empty-distinct]
[fixture: direction-and-accessibility/a11y-block-value]
[fixture: direction-and-accessibility/a11y-trimmed]
[fixture: direction-and-accessibility/a11y-next-line-is-node]
[fixture: direction-and-accessibility/a11y-comment-empty]
[fixture: direction-and-accessibility/a11y-closer-aligned]
[fixture: direction-and-accessibility/all-directions]
[fixture: direction-and-accessibility/literal-directives-semicolons]
[fixture: direction-and-accessibility/empty-block-lines]

入力（エスケープ表記）:
`"usecase-beta\ndirection  TD\nA\ndirection\tBT\ndirection RL"`

出力
([direction-and-accessibility/direction-values-output.mmd](../tests/fixtures/usecase/direction-and-accessibility/direction-values-output.mmd)):

```mmd
usecase-beta
  direction TB
  A
  direction BT
  direction RL
```

入力（エスケープ表記）: `"usecase-beta\naccDescr{ a }\nA[Keyword gap]"`。

出力
([direction-and-accessibility/keyword-brace-touching-output.mmd](../tests/fixtures/usecase/direction-and-accessibility/keyword-brace-touching-output.mmd)):

```mmd
usecase-beta
  accDescr: a
  A[Keyword gap]
```

説明ブロック（`accDescr { … }`）のテキストの行は、空白で終わることがあります。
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
U+2028 や U+2029 を横の空白とともに落とします。
行の規則が無視する `;` の前の空白は、そこでは空白 1 つにします。
ただし、ブロックの中でその `;` の行より前の行に、テキスト、コメント、
ディレクティブのどれかがあるときは、書かれたまま残します。
`{` の直後に空白を挟まず続けて書いたディレクティブは、ここでは数えません。
そういう行が前になければ、`;` の行で `;` の後が空白と `;` だけで、
その後の行がコメント行、ディレクティブ行、空行だけで、
その最後がコメントのある行で、`}` がそのすぐ次の行の先頭にあるところでも、
空白 1 つにします。
最後のコメント行と `}` の間にディレクティブ行か空行があるときは、
書かれたまま残します。
その `;` が `{` の行にあるときは、同じ行でその後に U+2028 か U+2029 があるか、
空白とディレクティブだけを挟んで前にもう 1 つの `;` があれば、
ブロックを書かれたまま残します。
その `;` の行の `}` まで空白とディレクティブしか続かないところでは、
`;` の前の空白を印字しません。
ただし、`;` の後に U+2028 か U+2029 があるときは除きます。
`;` とその後のディレクティブの間に空白とタブ以外の空白文字があるときと、
`{` の行で、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときは、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さず、`}` の前の空白に U+2028 も U+2029 もないとき、
`}` の前には、ソースで `}` の前に空白があれば空白を 1 つ入れ、
なければ入れません。
整形器は、ブロックが波括弧を残し、`}` の前に空白以外のものが続くところでは、
テキストの行末の、空白、タブ、
フォームフィードでない空白文字（たとえば no-break space）を、
書かれたまま残します。
ほかのところでは、空白やタブがその位置にあるときと同じ形で印字します。
最後でないテキスト行の行末では、no-break space と U+3000 は、
アクセシビリティのテキストが変わるので、書かれたまま残ります。

[test: accessibility blocks: usecase runs before an ignored semicolon that text follows]
[test: accessibility blocks: usecase runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: usecase runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: usecase no-break space before a comment line stays]
[test: accessibility blocks: usecase no-break space before a directive line after text stays]
[test: accessibility blocks: usecase no-break space in a block printed with the colon is left out]
[test: accessibility blocks: usecase no-break space on the line of the brace before a comment line]
[fixture: direction-and-accessibility/block-run-before-ignored-semicolon]
[fixture: direction-and-accessibility/acc-descr-line-trailing-spaces-kept]
[fixture: direction-and-accessibility/block-trailing-tab]
[fixture: direction-and-accessibility/block-trailing-before-comment-line]
[fixture: direction-and-accessibility/block-trailing-before-directive-line]
[fixture: direction-and-accessibility/block-trailing-before-closed-directive]
[fixture: direction-and-accessibility/block-trailing-semicolon]
[fixture: direction-and-accessibility/block-trailing-text-on-brace-line]
[test: accessibility blocks: usecase no-break-space-at-line-ends]
[test: accessibility blocks: usecase line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: usecase line-separator-after-the-opening-brace]
[test: accessibility blocks: usecase whitespace-before-line-separators-kept]
[test: accessibility blocks: usecase whitespace-at-the-end-of-the-text]
[test: accessibility blocks: usecase ignored-semicolon-on-the-brace-line-then-U+2028-kept]
[test: accessibility blocks: usecase no-break-space-between-an-ignored-semicolon-and-a-directive-converted]
[test: accessibility blocks: usecase ignored-semicolon-after-another-before-the-brace-on-the-brace-line-converted]
[test: accessibility blocks: usecase U+2029-after-an-ignored-semicolon-before-the-brace]
[test: accessibility blocks: usecase spaces-after-a-U+2028-before-the-brace-kept]
[test: accessibility blocks: usecase line joined by a comment line keeps its spaces]
[test: accessibility blocks: usecase line joined by a comment line before the brace]

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。

[fixture: direction-and-accessibility/blank-line-run-collapsed]
[fixture: direction-and-accessibility/blank-lines-at-the-start-dropped]
[fixture: direction-and-accessibility/blank-lines-at-the-end-dropped]

### Blank lines

class の[空行](./class.ja.md#空行)を再利用し、通常の空行の連続を 1 行にし、
図と境界の本文の両端の空行を除きます。
ASCII 空白とタブだけの行も通常の空行です。
裸の固有コメントの後や、独立したディレクティブの前後も同じです。
値、固有のメタデータ、JSON、ディレクティブ、保護された共通領域の結合は、
それぞれの空行を保ちます。
markdown のラベルの中の空行を除くと、SVG が変わります。
C4 の復帰用の隙間や Ishikawa の空行の対の規則は取り込みません。

[fixture: blank-lines/blank-runs] [fixture: blank-lines/blank-boundary]
[fixture: blank-lines/blank-comments] [fixture: blank-lines/blank-in-value]
[fixture: blank-lines/directives-and-boundary-edges]
[corpus fixture: usecase/comment-markdown-empty-line]

入力（エスケープ表記）:
`"usecase-beta\nsystemBoundary Box\n\nactor U\n\n\nA\n\nend"`

出力
([blank-lines/blank-boundary-output.mmd](../tests/fixtures/usecase/blank-lines/blank-boundary-output.mmd)):

```mmd
usecase-beta
  systemBoundary Box
    actor U

    A
  end
```

### Comments

周囲の文、境界の `end` の前では宣言に揃えます。
コメントのテキストを保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。
ヘッダー前のコメントは先頭列に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: system-boundaries/boundary-header-comment-empty]
[test: usecase: terminal-comment-tab]

固有コメントは、物理行の前方が ASCII 水平空白だけの位置で始まり、
LS と PS を越えて LF または EOF まで続きます。
裸のパーセント対とディレクティブではない波括弧形式もコメントです。
固有の文末コメントはなく、許される行内のパーセント文字は、ラベル、note、CSS、
アクセシビリティの内容のままです。
共通のコメント領域はすべての文脈で先に適用されます。
隠れた後続部分、結合、継続列を保ちます。
markdown ラベルの中で隠れたコメント行とその継続行を結合した形は、
mermaid.js は拒否するためです。
Agentflow のサイズによる分岐は適用しません。

[fixture: comments/comments-align] [fixture: comments/comments-bare]
[fixture: comments/comment-marks-inline-label]
[test: usecase: comment-region-join]
[corpus fixture: usecase/div-comment-preheader-bare]
[fixture: comments/div-preheader-braces]
[fixture: comments/inline-note-css-accessibility]
[fixture: comments/common-region-inside-values]

共通コメント領域の次の行に、領域が前と結合するテキストがあるとき、
文は領域のない文と同じに印字します。
領域、コメント行の始まる前の U+2028 か U+2029、領域を持つ値のテキスト、
結合する行の先頭の空白は、書かれたまま残します。
ただし、ステレオタイプのコメント行の前には、空白 1 つを置きます。
詳しくは [Stereotypes](#stereotypes) を参照してください。
それらの値の両端の余白には、領域がないときと同じ規則を適用します。
たとえば `actor  A  <<x`、U+2028、`%% c`、改行、`y  >>` は、`actor A <<x`、
U+2028、` %% c`、改行、`y>>` と印字します。

`accDescr` ブロックでは、領域が結合する行が `}` だけのとき、
`}` の前の空白は残さず、`}` を文のインデントに置きます。
領域がブロックのすべてのテキストより前にあるときは、
`{` と U+2028 か U+2029 の間の空白を書かれたまま残します。
中身が空白とその領域だけのブロックでは、
U+2028 と U+2029 がないブロックと同じに、コメント行を独立した行にします。

[test: usecase: a comment region before the closer of an accDescr block]
[test: usecase: a comment region before the text of an accDescr block]
[test: usecase: a comment region after U+2029 before the text of an accDescr block]
[test: usecase: a comment region after U+2029 as the whole interior of an accDescr block]

[test: usecase: a comment region in the stereotype of an actor, spaces around it]
[test: usecase: a comment region in the stereotype of a use case, spaces around it]
[test: usecase: a comment region in the stereotype of a relationship endpoint, spaces around it]
[test: usecase: a comment region in a relationship label, spaces around it]
[test: usecase: a comment region in a note, spaces around it]
[test: usecase: a comment region in the parentheses of an actor label, spaces around it]
[test: usecase: a comment region in an accTitle line, spaces around it]
[test: usecase: a comment region in an accDescr line, spaces around it]
[test: usecase: a comment region in the metadata of an actor, spaces around it]
[test: usecase: a comment region in a boundary title, spaces around it]
[test: usecase: a comment region in a list of actors, spaces around it]
[test: usecase: a comment region in a declaration with a class suffix, spaces around it]
[test: usecase: a comment region in the head of a JSON table, spaces around it]
[test: usecase: a comment region in a classDef statement, spaces around it]
[test: usecase: a comment region in an accDescr block, spaces around it]
[test: usecase: a comment region in a bracket label, spaces around it]
[test: usecase: a comment region in the metadata of a quoted target, spaces around it]
[test: usecase: a comment region in a style statement, spaces around it]
[test: usecase: a comment region in an endpoint stereotype, a directive before the target]
[test: usecase: a comment region in an endpoint stereotype, a comment line after the statement]
[test: usecase: a comment region in an endpoint stereotype, empty lines after the statement]
[test: usecase: a comment region as the whole interior of an accDescr block]
[test: usecase: a comment region in label parentheses that hold only spaces]
[test: usecase: a comment region after U+2029 in a stereotype, spaces around it]

`accTitle:` と `accDescr:` の値の先頭にある U+2028 や U+2029 で、
後ろにディレクティブとコメント行があるものについて述べます。
ディレクティブがその文字と同じ行にあり、コメント行の後に値があるときは、
ステレオタイプの先頭と同じ条件で残します（[Stereotypes](#stereotypes)）。
このときコロンの後には空白を 1 つ置きます。
`accTitle:  `、U+2029、`%%{x}%%`、改行、U+2028、`%% c`、改行、`foo` では、
両方の文字が残り、題は `foo` のままです。

[test: usecase: U+2029, a directive, and a comment line at the start of the text of an accTitle line]
[test: usecase: U+2028, a directive, and a comment line at the start of the text of an accDescr line]
[test: usecase: accTitle comment after U+2029, a directive, LF and U+2028]

入力（エスケープ表記）: `"usecase-beta\n%%\n%%{}%%\nA"`

出力
([comments/comments-bare-output.mmd](../tests/fixtures/usecase/comments/comments-bare-output.mmd)):

```mmd
usecase-beta
  %%
  %%{}%%
  A
```

`accTitle:` か `accDescr:` の行の文字列の後ろにある U+2028 か U+2029
の後ろの文字列は、独立した行になります。
その行のディレクティブとコメントは、改行の後の行と同じに印字し、
ディレクティブとコメントの間は、接して書かれていても空白 1 つにします。
Prettier は `/*x*/  // c` を `/*x*/ // c` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ディレクティブとコメントの間に書かれていた空白（空白、タブ、
U+2028 と U+2029 以外の空白文字）を、空白 1 つにします。
Prettier は、no-break space、フォームフィード、垂直タブ、U+3000、U+FEFF、
U+1680、U+202F、U+205F、U+2000 から U+200A のすべても、
`/*x*/` と `// c` の間では、
JavaScript のどのパーサーでも空白 1 つに印字します（スタイルシートの言語は、
その多くを拒否します）。
印字した文を、対象の版はすべて同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[test: usecase: an accTitle line, U+2028, a directive, two spaces, and a comment]
[test: usecase: an accTitle line, U+2028 right after the text, a directive, two spaces, and a comment]
[test: usecase: an accDescr line, U+2028, a directive, two spaces, and a comment]
[test: usecase: an accTitle line, U+2028, a directive touching a comment]
[test: usecase: an accTitle line, U+2028, a directive, a tab, and a comment]
[test: usecase: an accTitle line, U+2029, a directive, two spaces, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, a no-break space, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+3000, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, a form feed, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, a vertical tab, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+FEFF, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2002, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, two no-break spaces, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, a space and a no-break space, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2000, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2001, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2003, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2004, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2005, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2006, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2007, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2008, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+2009, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+200A, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+1680, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+202F, and a comment]
[test: usecase: an accTitle line, U+2028, a directive, U+205F, and a comment]

### Directives

共有の[ディレクティブ](./class.ja.md#ディレクティブ)を再利用します。
除去は区切りを補いません。
内容、順序、複数行の列を保ち、独立したディレクティブは揃えます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
独立したディレクティブを、周囲の文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。

[fixture: system-boundaries/boundary-id-title-directed-gap]
[fixture: arrows/semantic-operator-directives]
[fixture: arrow-id-boundaries/arrow-marker-both-gap-sides]
[fixture: usecase/directives/directive-star-interior-moved]

ヘッダー行のディレクティブはヘッダーと同じ行に残します。
ヘッダーの後のディレクティブは、ヘッダーと同じ行に残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が置く行で、
Prettier は `x = 1; // c` のように文の後に書かれたコメントをその行に残します。
値側の隙間と不透明な JSON は、
[JSON の表](#json-tables) の余白を除いて正確に保ちます。
独立した JSON の id、`@`、波括弧の境界も含みます。
スタイルの隙間は、ディレクティブを含むスタイルでも、
[Classes and styles](#classes-and-styles) のとおりに印字します。

[fixture: classes-and-styles/css-name-multiline-directive]
[fixture: json-tables/json-prefix-id-at-multiline-directive]

固有の `@{`、引用のない語、矢印は原子的な単位のままです。
EOF まで続くディレクティブの中身と、止めるセミコロンの位置を保ちます。
固有の引用キーと値はディレクティブの断片を含められます。

[fixture: native-metadata/metadata-key-multiline-directive]
[fixture: native-metadata/metadata-scalar-multiline-directive]
[fixture: directives/directives-align]
[fixture: directives/directives-ordinary-gap]
[fixture: directives/directives-touch]
[fixture: directives/directives-value-gap]
[fixture: directives/directives-multiline]
[fixture: directives/directives-json-prefix]
[corpus fixture: usecase/directive-after-header]
[fixture: directives/directives-open-eof]
[fixture: directives/directives-native-key-quoted]
[fixture: directives/directives-css-value]
[fixture: directives/directives-gap-prefix-o]
[fixture: directives/directives-header-spaced]
[fixture: directives/header-at-eof] [fixture: directives/before-boundary-end]
[fixture: directives/open-word-stop]

入力（エスケープ表記）: `"usecase-beta\nactor  %%{init: {}}%%  User"`

出力
([directives/directives-ordinary-gap-output.mmd](../tests/fixtures/usecase/directives/directives-ordinary-gap-output.mmd)):

```mmd
usecase-beta
  actor %%{init: {}}%% User
```

### Multiline values and order

C4 の[複数行の値](./c4.ja.md#複数行の値)と、
flowchart の[折り返し](./flowchart.ja.md#折り返し)を再利用します。
書かれた行と列は文字であり、`printWidth` で長い文を折り返しません。
markdown、JSON、ディレクティブ、共通領域の継続を保ちます。
通常の文字列とステレオタイプに物理改行を足しません。
usecase は行指向なので、構造としての改行は関係を拒否させることがあります。
`A-->` の次の行に `B` を置いた入力は拒否され、
`LongSource-->LongTarget` の矢印の後ろに物理改行を入れた形は、
mermaid.js は拒否します。
markdown 文字列、JSON、説明ブロックは、値の文字として実際の改行を持てます。
説明本文の列は [方向とアクセシビリティ](#direction-and-accessibility)
に従います。
固有のメタデータの構造は専用の規則に従います。

[fixture: native-metadata/metadata-key-multiline-directive]
[fixture: native-metadata/metadata-scalar-multiline-directive]

互換な宣言、境界、関係、note、class の定義と割り当て、更新は、
短く書いて Db が等しい場合も原文の順序と繰り返しを保ちます。
物理行の文の結合や、解決後のモデルの出力はしません。

[fixture: multiline-values-and-order/no-wrap]
[fixture: multiline-values-and-order/multiline-markdown]
[fixture: multiline-values-and-order/repeated-order]
[fixture: multiline-values-and-order/wrap-arrow-kept]
[fixture: multiline-values-and-order/repeated-notes-and-updates]

入力（エスケープ表記）:
`"usecase-beta\nVeryLongSourceIdentifier-- a deliberately long label -->VeryLongTargetIdentifier"`

出力
([multiline-values-and-order/no-wrap-output.mmd](../tests/fixtures/usecase/multiline-values-and-order/no-wrap-output.mmd)):

```mmd
usecase-beta
  VeryLongSourceIdentifier -- "a deliberately long label" --> VeryLongTargetIdentifier
```

### Trailing whitespace

[末尾空白](./c4.ja.md#末尾空白)を再利用します。
完了した構造と CSS の最後の成分の後の、無害な ASCII 空白とタブを除きます。
CSS 宣言のコロンの前後の余白は、
[クラスとスタイル](#classes-and-styles) に従います。
アクセシビリティ行とステレオタイプの両端の空白は、兄弟の規則に従って整えます。

[fixture: stereotypes/side-padding]

引用と markdown の値、JSON、固有プロパティの文字列、
ディレクティブ内の末尾の全文字は保ち、
コメントは [Comments](#comments) に従います。
固有の icon の文字列は、末尾の文字を書かれたまま保ちます。
JSON の表の文字列は、末尾の文字を除くと SVG が変わるので残します。
markdown のラベルは、末尾の文字を除くと図が変わるので残します。

[fixture: trailing-whitespace/trailing-values]
[fixture: trailing-whitespace/opaque-and-metadata-lines]
[test: usecase: terminal-comment-tab] [test: usecase: terminal-a11y-tab]

Unicode 文字を自動的に外側の水平空白とせず、空の CSS style も作りません。

[fixture: trailing-whitespace/trailing-exterior]
[fixture: trailing-whitespace/trailing-values]
[fixture: trailing-whitespace/trailing-global-trim-kept]
[fixture: trailing-whitespace/opaque-and-metadata-lines]

入力（エスケープ表記）:
`"usecase-beta  \nactor U \t\nA-->B  \nA@{ }\t\nstyle A fill:red \t"`

出力
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/usecase/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
usecase-beta
  actor U
  A --> B
  A@{}
  style A fill: red
```

### Line terminators

共有の[行末](./compatibility.ja.md#行末)を再利用します。
Mermaid は読む前に物理的な CR と CRLF を LF にし、
出力は `endOfLine` に従います。
メタデータ、JSON、markdown、アクセシビリティ、CSS、
ディレクティブの内部も同じです。
LS と PS は文脈に従う文字として、ラベル、ステレオタイプの本文、note、
固有の構文と CSS の、引用符で囲んだ値、アクセシビリティ、コメントに保ちます。
アクセシビリティとステレオタイプの外側の空白は、それぞれの規則に従って整えます。
ステレオタイプの本文内の U+2028 と U+2029 は書かれたまま残します。
mermaid.js は、どちらのレイアウトでも LF への置き換えを拒否します。
アクセシビリティのテキストでは、空白に置き換えると、
アクセシビリティのテキストが変わります。
note のラベルと、引用符で囲んだ固有のメタデータと CSS の値は、
書かれたまま保ちます。
use case 図のステレオタイプの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、
空白に置き換えるとノードのアクセシブルな名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
use case 図のノートのテキストの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、
空白に置き換えるとノートのアクセシブルな名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
固有コメントはこれらの文字を越えて続くので、LF への置き換えは、
mermaid.js がコメントの一部として読む文字を露出させることがあります。

[corpus fixture: usecase/gram-stereotype-u2028]
[corpus fixture: usecase/lex-native-label-separators]
[corpus fixture: usecase/lex-native-single-quote-comment-region-ls]
[corpus fixture: usecase/lex-css-quoted-component-line-separator-then-comment-line]
[corpus fixture: usecase/lex-accessibility-line-separators]
[corpus fixture: usecase/comment-u2028]
[test: use case: a U+2028 inside a stereotype]
[test: use case: a U+2028 inside the text of a note]

[test: usecase: a11y-unicode-exterior]
[test: usecase: stereotype-unicode-exterior-padding]

JSON では文字列内または構造内の不透明な内容のままです。
固有コメントはそれらを越えて LF まで続き、
文字列のセミコロン区間は Unicode の境界を保ちます。
use case 図の JSON の表の文字列の中の（表の後でテキストが終わる）U+2028 は、
書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、
空白に置き換えるとノードのアクセシブルな名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
表の波括弧の中で、文字列の外にある U+2028 と U+2029 も、書かれたまま残します。
JSON は、どちらも空白として読まず、それを持つ表を、対象にする版は、
どれも拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
整形は、拒否されるテキストを直しません。
id、隙間、プロパティ、CSS の拒否位置を修復しません。
ヘッダー前の共通注釈だけが広い空白集合を使います。
ファイル先頭の BOM とフロントマターの共有の制限も同じです。
これらの文字は、パッケージのファイルに直接書かず、テストでエスケープします。
例えば `"usecase-beta\rA\rA-->B\r"` は、
`"usecase-beta\n  A\n  A --> B\n"` になります。

[test: use case: a U+2028 before the first key of a JSON table]
[test: use case: a U+2029 before the first key of a JSON table]
[test: use case: a U+2028 before the closing brace of a JSON table]
[test: usecase: eol-cr] [test: usecase: eol-crlf] [test: usecase: eol-output-cr]
[test: usecase: eol-output-crlf] [test: usecase: unicode-labels]
[test: usecase: unicode-stereotype] [test: usecase: unicode-native-metadata]
[test: usecase: unicode-json-string] [test: usecase: unicode-a11y]
[test: usecase: unicode-comment] [test: usecase: unicode-comment-to-lf-kept]
[test: usecase: unicode-metadata-separator-opaque] [test: usecase: bom-leading]
[test: usecase: unicode-note] [test: usecase: eol-cr-all-modes]
[test: usecase: unicode-css-string]
[test: usecase: unicode-joined-native-metadata]
[test: usecase: unicode-semicolon-segments]
[test: usecase: crlf-metadata-blank-lines] [test: usecase: nbsp-css-string]
[test: usecase: unicode-boundary-title] [test: usecase: crlf-output-values]
[test: use case: a U+2028 inside a string of a JSON table at the end of the text]

コメント行が続く U+2028 か U+2029 でテキストが終わる、
1 行の `accTitle:` と `accDescr:` の文は、コメント行の次の行が空か、
互いに接するディレクティブだけを含むか、行がないとき、
その文字がない文と同じに印字します。
コメントは独立した行になり、テキストがあるときはコロンの後ろは空白 1 つで、
値が空か空白だけのときは空白を置かず、テキストの末尾の空白は削除します。
1 回目の整形が、2 回目の整形が前に印字した形を印字するので、
2 回整形しても変わりません。
エディタは U+2028 や U+2029 を、広い隙間や記号で表示することも、
何も表示しないこともあり、文のテキストがコメントまで続くように見えます。
mermaid.js はそこでテキストを終えるので、
その文字の代わりに改行を置いた方が読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
続くコメント行は 1 つのコメント行と数え、最後のコメント行の次の行で決めます。
コメント行の次の行に文か `;` があるときは、ディレクティブが前にあっても、
文のテキスト、U+2028 か U+2029、コメント行、その次の行は書かれたままにします。
ただし、その行の末尾の空白とタブは削除し、テキストの前の空白とタブは、
コメント行がないときと同じに印字します。
その行に文も `;` もなく空白があるときは、文を書かれたままにします。
ディレクティブの前、後、ディレクティブの間の空白と、
空白だけの行の空白も保ちます。
コメント行の次の行に文か `;` があるときは、保った U+2028 を LF に置き換えると、
アクセシビリティのテキストが変わるか、拒否されます。

[test: usecase: U+2028, a comment, and a semicolon on the next line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a semicolon and tabs on the next line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an indented statement on the next line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a semicolon on the next line after the text of an accDescr line]
[test: usecase: U+2028, a comment, and an empty line after the text of an accTitle line]
[test: usecase: U+2028, a directive, a comment, and an empty line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after the text of an accDescr line with a tab before it]
[test: usecase: U+2028, a comment, and an empty line after an accTitle line without text]
[test: usecase: U+2029, a comment, and an empty line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a directive line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after the text of an accDescr line with a tab inside]
[test: usecase: U+2028, a comment, and a statement on the next line after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a line of whitespace after the text of an accTitle line]
[test: usecase: U+2028 and a comment at the end of the text after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a line of two touching directives after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a directive line with a space before it after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a directive line with a space after it after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a line of two directives with a space between them after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a directive line with a semicolon after the text of an accTitle line]
[test: usecase: U+2028, a comment, and a directive and a statement on the next line after the text of an accTitle line]
[test: usecase: U+2028, two comments that touch, and an empty line after the text of an accTitle line]
[test: usecase: U+2028, two comments that touch, and a statement on the next line after the text of an accTitle line]
[test: usecase: U+2028 and two comments that touch at the end of the text after the text of an accTitle line]
[test: usecase: U+2028 and a directive that is not closed after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after an accTitle line whose text holds an ignored semicolon]
[test: usecase: U+2028, a comment, and a directive that is not closed after the text of an accTitle line]
[test: usecase: U+2028, a comment, and an empty line after an accTitle line of whitespace]
[test: usecase: U+2028, a comment that ends in a semicolon, and an empty line after an accDescr line whose text holds an ignored semicolon]
[test: usecase: spaces, U+2028, a comment, and an empty line after an accTitle line whose text holds an ignored semicolon]
[test: usecase: spaces, U+2029, a comment that touches it, and an empty line after an accDescr line whose text holds another semicolon and an ignored semicolon]
[test: usecase: spaces, U+2028, a comment, and an empty line after an accDescr line whose text holds runs of spaces and an ignored semicolon]
[test: usecase: spaces, U+2028, a comment, and an empty line after an accTitle line whose text holds runs of spaces and an ignored semicolon]
[test: usecase: spaces, U+2029, a comment, and an empty line after an accDescr line whose text holds runs of spaces, another semicolon, and an ignored semicolon]
[test: usecase: spaces, U+2029, a comment, and an empty line after an accTitle line whose text holds runs of spaces, another semicolon, and an ignored semicolon]
[test: usecase: two U+2028, a comment, and an empty line after the text of an accTitle line]
[test: usecase: U+2029, a comment, and a directive line after the text of an accDescr line]
[test: usecase: U+2029, a comment, and a directive line with a space before it after the text of an accDescr line]
[test: usecase: U+2029, a comment, and a line of whitespace after the text of an accDescr line]
[test: usecase: U+2028, two comments that touch, and a line of whitespace after the text of an accTitle line]
[test: usecase: a comment region in an accTitle line, spaces around it]

### Frontmatter YAML

安全な設定は、
ほかの場所の YAML と同じく（[規則 1](./printed-form.ja.md#1-記号の横の空白)）、
Prettier の YAML 整形で整形し、不正な本文、
原文または整形後の YAML の HTML タグ開始、
整形で現れる終了区切りは読みを保ちます。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
ヘッダー前のコメントとディレクティブを保ちます。
フロントマターのタイトルはアクセシビリティ文ではなく、
この版の usecase は共通のタイトルを消去します。
`tabWidth: 0` でも YAML は共有の正の最小幅、本文は 0 のままです。
フロントマターをまたぐ HTML は本文だけを見る指定の読みに従い、
元の Mermaid に合わせるための本文の引用の書き換えはしません。

[fixture: frontmatter-yaml/frontmatter-safe]
[corpus fixture: usecase/div-frontmatter-malformed]
[fixture: frontmatter-yaml/frontmatter-indented]
[fixture: frontmatter-yaml/frontmatter-html-guard]
[fixture: frontmatter-yaml/frontmatter-delimiter-guard]
[fixture: frontmatter-yaml/frontmatter-zero]
[fixture: frontmatter-yaml/frontmatter-zero-scalar]
[corpus fixture: usecase/div-html-frontmatter-acc-title-db]
[fixture: frontmatter-yaml/closing-padding-and-trivia]
[fixture: frontmatter-yaml/body-only-html-reading]
[fixture: frontmatter-yaml/malformed-title]
[fixture: frontmatter-yaml/ineffective-title-types]

入力（エスケープ表記）:
`"---\ntitle:   T\nconfig: {usecase: {useMaxWidth:  true}}\n---\nusecase-beta\nA"`

出力
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/usecase/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: T
config: { usecase: { useMaxWidth: true } }
---
usecase-beta
  A
```

### Final newline

共有の[末尾の改行](./c4.ja.md#末尾の改行)を再利用し、
通常の受理入力は設定された改行 1 個で終えます。
ヘッダーだけ、裸のコメント、空のアクセシビリティ行も同じです。
各規則が残す値の余白を改行の前に保ち、アクセシビリティ行の外側の空白は、
その規則に従って除きます。
EOF まで続くディレクティブの後にも、最後の改行を足します。

[test: usecase: terminal-comment-tab] [test: usecase: terminal-a11y-tab]

ディレクティブの外側の末尾空白は共有の範囲の規則に従います。
拒否された構文を末尾の追加で受理させることはしません。

[fixture: final-newline/final-ordinary]
[fixture: final-newline/final-bare-comment]
[fixture: final-newline/final-value-padding]
[fixture: final-newline/final-open-directive]
[fixture: final-newline/empty-title-and-bare-comment]
[fixture: final-newline/directive-exterior-whitespace]
[corpus fixture: usecase/db-acctitle-eof]

入力（エスケープ表記）: `"usecase-beta\nA\n\n\n"`

出力
([final-newline/final-ordinary-output.mmd](../tests/fixtures/usecase/final-newline/final-ordinary-output.mmd)):

```mmd
usecase-beta
  A
```

### Markdown fences

共有の
[Markdown のコードブロック](./compatibility.ja.md#markdown-のコードブロック)
を再利用します。
字下げを除いた本文に同じ規則を適用し、ホストが囲みの区切り、リスト、
引用の字下げを補います。
固定したホストのテストはステレオタイプの接尾辞、固有のメタデータ、JSON、
複数行の値、ディレクティブ、幅 0、タブ、空のヘッダー、拒否された本文を扱います。

[test: usecase Markdown: stereotype-suffixes]

アクセシビリティ行の外側の空白は、単独ファイルと Markdown の両方で除きます。
例えば `accTitle:  Title  ` は、どちらでも `accTitle: Title` になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
キーのコロンの後ろの空白とタブには空白 1 つを置き、行末の空白とタブを除きます。
Prettier は YAML の `accTitle:  Title  ` を `accTitle: Title` と印字します。
拒否したコードブロックには、ホストの空白と改行の処理だけを適用します。

[fixture: markdown-fences/markdown-top-payload]
[fixture: markdown-fences/markdown-list-payload]
[test: usecase Markdown: top-level] [test: usecase Markdown: list]
[test: usecase Markdown: block-quote] [test: usecase Markdown: zero-metadata]
[test: usecase Markdown: tabs-boundary] [test: usecase Markdown: json]
[test: usecase Markdown: multiline-value] [test: usecase Markdown: directives]
[test: usecase Markdown: last-value-padding]
[test: usecase Markdown: rejected-payload]
[test: usecase Markdown: empty-header]

入力（エスケープ表記）: `"usecase-beta\nactor U\nU-->A"`

出力
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/usecase/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
usecase-beta
  actor U
  U --> A
```
