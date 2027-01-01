# Eventmodeling formatting

English version: [eventmodeling.md](./eventmodeling.md)

`eventmodeling` の整形規則です。
[構文](../../spec/docs/diagrams/eventmodeling.ja.md)、
[木](../../spec/docs/ast/eventmodeling.ja.md)、
共有の[互換性の制限](./compatibility.ja.md) に従います。

共有生成処理とブロック・印字単位・隠れた形の隙間経路を使います。
GWT は閉じ記号を作らず、範囲で終わる子の本文を 2 つ使います。
共通終端トークンとデータの字句境界によって、
印字前に行と字下げの計画が制約されます。

## Rules

### Header

`eventmodeling` は第 1 列に置き、普通の最初の文を次の行へ移して、
見出しを見つけやすくします。
文をどの行に置くかは、規則 1 の場所ではないので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
最初の文を置く行を決めます。
[wardley](./wardley.ja.md#見出し)、[cynefin](./cynefin.ja.md#header)、
[architecture](./architecture.ja.md#header)、[packet](./packet.ja.md#header)も、
普通の最初の文を次の行に置きます。
普通の最初の文は、ヘッダーの行で隠れた形や `;` が後ろに続いていても、
次の行へ移します。
文の前の改行は、どちらの位置も変えないためです。
ヘッダーと文の間の隠れた形は、
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所)
のとおりに置きます。
保持する前置部分や保護行が文を含むときは、共有の規則で文をその行に残します。
最初の共通文は接続を保ちます。
行頭へ移すと識別子が優先され、拒否される場合があるためです。
対象にする版の mermaid.js のすべてが、`eventmodeling title Heading`、
`eventmodeling accTitle: Heading`、
`eventmodeling accDescr: Description` の文を次の行に移した形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
見出しの行で `accTitle` や `accDescr` の文の前にある空白とタブは、
空白 1 つにします（[Accessibility lines](#accessibility-lines) と
[Common boundaries](#common-boundaries) を参照）。

[fixture: eventmodeling/header/ordinary-frame]

[fixture: eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed]

[fixture: eventmodeling/header/ordinary-frame-with-native-directive]

[fixture: eventmodeling/semicolons/semicolon-inside-inline-data-protected]

[fixture: eventmodeling/header/empty-header]

[fixture: eventmodeling/header/first-title-preserved]

[fixture: eventmodeling/header/title-on-header-line-kept]

[fixture: eventmodeling/header/acctitle-on-header-line-kept]

[fixture: eventmodeling/header/accdescr-on-header-line-kept]

[fixture: eventmodeling/header/header-percent]

[fixture: eventmodeling/header/header-slash-boundary]

入力（エスケープ表記）: `"  eventmodeling tf 01 evt Alpha"`

出力
([header/ordinary-frame-output.mmd](../tests/fixtures/eventmodeling/header/ordinary-frame-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
```

入力（エスケープ表記）: `"eventmodeling tf 01 evt A %%{{x}}%%\n"`

出力
([header/ordinary-frame-with-native-directive-output.mmd](../tests/fixtures/eventmodeling/header/ordinary-frame-with-native-directive-output.mmd)):

```mmd
eventmodeling
tf 01 evt A %%{{x}}%%
```

### Indentation

普通のトップレベルの文は、第 1 列から始めます。
フレーム、モデルの実体、`data`、`note`、`gwt` が対象です。
これらの文は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の eventmodeling の形に従います。
mermaid.js はブロックを閉じる行を第 1 列に要するため、そのブロックを開く行と、
その行と同じ階層の文も第 1 列に置きます。
Prettier が `if (a) {\n  f();\n}` の `}` を `if` にそろえるのと同じです。
改行の後の `title` も、第 1 列に置きます。
対象にする版の mermaid.js のすべてが、字下げした形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ブロックの `}` も第 1 列に置きます（詳しくは [Data blocks](#data-blocks)
を参照）。

mermaid.js は、`data` と `note` の閉じ波括弧の前の空白を受理しないため、
見出しを閉じ波括弧にそろえ、同じ階層の文も字下げせず、
存在しない親子関係を示さないようにし、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が eventmodeling
図に与えるとおり、どの閉じ波括弧も、そのブロックを開く行と同じ桁に置きます。
固定している Mermaid が閉じ波括弧の前の空白を受理するようになったら、
本文の変換前の値と描画が変わらないことを確かめた上で、
トップレベルの字下げを再検討します。

GWT 節は設定の 1 段、項目は 2 段にします。
GWT の節は文の一部で、規則 1 のブロックの中の行ではないので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
[sequence](./sequence.ja.md#字下げ)と [state](./state.ja.md#字下げ)は、
ブロックの文を、それを開く行より 1 段深く置きます。
[flowchart](./flowchart.ja.md#字下げ)も、
subgraph の中の subgraph を同じように置きます。
節は `gwt` より 1 段深く、項目は節より 1 段深くします。
`data` と `note` の見出しが完結する行も含め、
通常の構造の継続行はその文より 1 段深くします。
[Long lines](#long-lines) と同じです。
安全に字下げできるブロック本文は、
その継続した見出し行からさらに 1 段深くします（[データブロック](#data-blocks)
を参照）。
列は親子を決めないため、`tabWidth: 0` では空白を足しません。
`useTabs` では幅が 0 でも 1 段にタブを 1 個使います。
1 段の幅は、Prettier の `tabWidth` と `useTabs` のとおりです。
[flowchart](./flowchart.ja.md#字下げ)、[sequence](./sequence.ja.md#字下げ)、
[state](./state.ja.md#字下げ)、[class](./class.ja.md#字下げ)、
[er](./er.ja.md#字下げ)は、
1 段の幅を Prettier の `tabWidth` と `useTabs` から取ります。
[wardley](./wardley.ja.md#字下げ)と [radar](./radar.ja.md#indentation)は、
列にも意味がないので、`tabWidth: 0` では空白を置かず、
`useTabs` では 1 段にタブを 1 個置きます。
Prettier が JavaScript に行うのと同じです。
値の継続列、メタデータの空白、隠れた形が消費する LF の境界は、
[データブロック](#data-blocks) の本文の余白の変更と、
[Description blocks](#description-blocks) の行を除いて保ちます。
`eventmodeling tf 01 evt Alpha.%%{{native}}%%` と改行の後の `title` は、
第 1 列に残します。
対象にする版の mermaid.js のすべてが、
2 つの空白で字下げした形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]
[fixture: eventmodeling/qualified-names/hidden-before-title-segment-keep-no-prefix-space]

[fixture: eventmodeling/indentation/mixed-top-level-blocks]

[fixture: eventmodeling/indentation/gwt-four-spaces]

[fixture: eventmodeling/indentation/body-four-spaces]

[fixture: eventmodeling/indentation/body-tabs]

[fixture: eventmodeling/indentation/zero-width]

[fixture: eventmodeling/indentation/ordinary-continuation]

[fixture: eventmodeling/indentation/zero-width-tabs]

[fixture: eventmodeling/indentation/data-declaration-column-one]

[fixture: eventmodeling/indentation/data-declaration-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-tabs]

[fixture: eventmodeling/indentation/note-column-one]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

入力（エスケープ表記）: `"eventmodeling\ntf 01 evt Alpha\nrf 02 cmd Beta"`

出力
([indentation/body-four-spaces-output.mmd](../tests/fixtures/eventmodeling/indentation/body-four-spaces-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
```

出力
([indentation/data-declaration-column-one-output.mmd](../tests/fixtures/eventmodeling/indentation/data-declaration-column-one-output.mmd)):

```mmd
eventmodeling
data AddItem01 {
  sku: 'SHIRT-M'
  quantity: 2
}
```

出力
([indentation/note-column-one-output.mmd](../tests/fixtures/eventmodeling/indentation/note-column-one-output.mmd)):

```mmd
eventmodeling
note 01 {
  explanation
}
```

### Statements one per line

普通の最上位 AST 文は原順の各行へ分け、セミコロンは足しません。
文をどの行に置くかは、規則 1 の場所ではないので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
[er](./er.ja.md#1-行に-1-文)、[gantt](./gantt.ja.md#1-行に-1-文)、
[journey](./journey.ja.md#1-行に-1-文)も、各文を自分の行に印字します。
ほかの規則が書かれたまま残す所は別です。
共通の後続文と、後続の文字を取り込む行内データは、下で述べます。
行の始めにある隠れた形は [Hidden forms](#hidden-forms) を、
`;` があって文をまとめて残す行は [Semicolons](#semicolons) を参照してください。
最上位の `tf` 文 2 つ、または最上位の `rf` 文 2 つを入れ替えると、
図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、
または `accDescr` ブロック 2 つを入れ替えると、
アクセシビリティのテキストが変わります。
完全な単位の間に可視の EOL を要しない文法なので、Db は変わりません。
次が共通文なら先行単位との接続を保ちます。
同じ行でその 2 つの間にある隠れた形も、その場所のディレクティブと同じく、
接続を保ちます。
`tf 01 evt Alpha %%{!x}%% accDescr {D}` と `eventmodeling %%{!x}%% title T` は、
行を分けません。
`eventmodeling accDescr {}  title Next` は 1 行のまま残します。
対象にする版の mermaid.js のすべてが、
`title Next` を自分の行にした形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
後続の文字を取り込む行内データの中の見かけの文は、その値の一部のままです。
閉じた説明ブロックの後の普通の文は、新しい行へ分けます。
`eventmodeling tf 01 evt Alpha {x} tf 02 evt Beta {y}` の `tf 02 evt Beta {y}`
は、値の中に残します。
対象にするどの版も、
それを自分の行にすると違う図を描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: eventmodeling/statements-one-per-line/adjacent-frame-reset-entity]
[fixture: eventmodeling/statements-one-per-line/description-followed-by-common]
[fixture: eventmodeling/statements-one-per-line/do-not-manufacture-statement-from-greedy-data]
[fixture: eventmodeling/statements-one-per-line/form-before-accessibility-statement-kept]
[fixture: eventmodeling/statements-one-per-line/form-before-title-on-header-line-kept]

[fixture: eventmodeling/statements-one-per-line/frame-metadata-adjacency]

[fixture: eventmodeling/statements-one-per-line/metadata-split-unsafe]

[fixture: eventmodeling/statements-one-per-line/description-followed-by-frame]

[fixture: eventmodeling/statements-one-per-line/description-followed-by-common]

[fixture: eventmodeling/statements-one-per-line/do-not-manufacture-statement-from-greedy-data]

入力（エスケープ表記）:
`"eventmodeling tf 01 evt Alpha rf 02 cmd Beta entity Shop.Beta"`

出力
([statements-one-per-line/adjacent-frame-reset-entity-output.mmd](../tests/fixtures/eventmodeling/statements-one-per-line/adjacent-frame-reset-entity-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
entity Shop.Beta
```

### Frame components

フレームキーワード、数字の名前、実体の種類、修飾名の間は、
元が図固有の空白の改行でも普通の空白 1 個にします（`01 evt`）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードとそれが取るものの間の空白とタブを、空白 1 個にします。
Prettier が `return  x` を `return x;` と印字するためです。
続く値の間の空白とタブも、空白 1 個にします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字するためです。
部品の間の改行と、フレームのキーワードの後の改行は、空白 1 個にします。
フレームのキーワードは取るものの前のキーワードで、
その後の改行には規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
必須の識別子がちょうど `title` のときは成立する境界を保ちます。
普通の LF は継続行にし、隠れた形が消費する LF の後の空白は原文どおりです。
隠れた形が消費する LF の後で必須の `title` の前に空白を加えると、
対象にするどの版でも拒否されます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: eventmodeling/frame-components/time-parts-glued-number-type]

[fixture: eventmodeling/frame-components/reset-all-parts]

[fixture: eventmodeling/frame-components/long-time-and-type]

[fixture: eventmodeling/frame-components/name-title-lf-protected]

[fixture: eventmodeling/frame-components/acc-identifiers-without-delimiters]

[fixture: eventmodeling/frame-components/hidden-before-required-title-identifier-keep-zero-indentation]

[test: eventmodeling/frame-components/required-title-unicode-gap]

[corpus fixture: eventmodeling/lex-name-title-after-lf]

入力（エスケープ表記）: `"eventmodeling tf 01evt Alpha"`

出力
([frame-components/time-parts-glued-number-type-output.mmd](../tests/fixtures/eventmodeling/frame-components/time-parts-glued-number-type-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
```

### Source references

完全な参照元を結ぶ矢印は `Name ->> 02 ->> 001` のように、
矢印の左右を普通の空白 1 個にします。
空白とタブに規則 1 が与える形です。
`->>` は 2 つの物の間に立ち、Prettier は `x = a+b;` を、
印の両側に空白 1 個を置いて `x = a + b;` と印字します。
規則 1 の表が、flowchart の `A-->B` を `A --> B` と印字するのと同じです。
全参照とその順序、先頭の 0 を保ち、逆転や解決はしません。
矢印のそばのコメントは、接して書かれていても、両側に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、2 つのものの間のコメントの、
両側の空白とタブを空白 1 つにします。
Prettier は `x = a/*c*/+/*d*/b;` を `x = a /*c*/ + /*d*/ b;` と印字します。
接する形は、
対象にするどの版でも同じに描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
これらの部品の 2 つの間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置き、
隠れた形の隙間は保護された境界を保ちます。

[fixture: eventmodeling/source-references/arrows-touching]
[fixture: eventmodeling/source-references/directive-between-parts]

[fixture: eventmodeling/source-references/source-newlines-and-repetitions]

[fixture: eventmodeling/source-references/arrow-comment-contact]
[fixture: eventmodeling/source-references/arrow-comment-whitespace]

入力（エスケープ表記）: `"eventmodeling tf 01 evt Alpha->>02->>001"`

出力
([source-references/arrows-touching-output.mmd](../tests/fixtures/eventmodeling/source-references/arrows-touching-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha ->> 02 ->> 001
```

### Data references

データの参照の前は普通の空白 1 個、内側は `[[D]]` と詰めます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブにどちらも与えます。
データの参照はフレームのほかの部品に続く値なので、
続けて並ぶ値と同じく空白 1 つを置きます（`margin: 1px    2px;` は
`margin: 1px 2px;` と印字します）。
Prettier は、
入れ子の角括弧の内側にも空白を置きません（`f([[ D ]])` は `f([[D]]);`
と印字します）。
部品間の普通の改行も詰めます。
`[[title]]` なら前置空白付きの title composite も作りません。
部品の間の改行が置き換わる空白 1 個は、続く値の間の形として、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、CSS の `margin: 1px`、改行、
`2px;` を `margin: 1px 2px;` と印字します。
所有する隙間の隠れた形形と注釈類は保ち、単一の参照名を修飾付きにしません。
参照は識別子を 1 つだけ持ち、ドットと別の区間を付けた形は、
対象にするどの版でも拒否されます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: eventmodeling/data-references/reference-padded]

[fixture: eventmodeling/data-references/reference-gap-collapsed]

[fixture: eventmodeling/data-references/reference-component-lines]

[fixture: eventmodeling/data-references/reference-title-compact-valid]

[fixture: eventmodeling/data-references/reference-title-padding-unsafe]

[fixture: eventmodeling/data-references/reference-names-acctitle-accdescr]

同じ行では、角括弧の内側のコメントは、角括弧に接し、
名前の側に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
Prettier が `f([/*c*/a/*d*/])` を `f([/*c*/ a /*d*/]);` と印字するのと同じです。

[fixture: eventmodeling/data-references/reference-comment-spacing]

入力（エスケープ表記）: `"eventmodeling tf 01 evt Alpha [[ \tD\t ]]"`

出力
([data-references/reference-padded-output.mmd](../tests/fixtures/eventmodeling/data-references/reference-padded-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
```

### Type tags

型タグの内側は `` `json` `` と詰め、本文の前は普通の空白 1 個にします。
バッククォートが語をじかに囲むと、型の名前の始まりと終わりが分かるので、
詰めた方が読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
タグの有無と全 8 種の型語は原文どおり残します。
タグは本文を JSON などとして解釈する指示ではなく、
タグの中や横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置き、
隠れた形の境界は保ちます。
同じ行では、タグの中のコメントは、隣のバッククォートには接し、
型の語の側には空白を 1 つ置きます。
タグの後のコメントは、両側に空白を 1 つ置きます。
`` `/*a*/json/*b*/`/*c*/{x} `` は `` `/*a*/ json /*b*/` /*c*/ {x} ``
と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、2 つのものの間のコメントの、
両側の空白とタブを空白 1 つにし、それらを囲む印の横には空白を置きません。
Prettier は `x = f(/*c*/a/*d*/);` を `x = f(/*c*/ a /*d*/);` と印字します。
接する形は、
対象にするどの版でも同じに描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
タグの部分の間の隙間は、空白、タブ、ノーブレークスペース、U+3000、U+2028、
U+2029 のどれを含んでいても詰めたままです。
タグの中や後のコメントの横の、幅のある空白、U+2028、
U+2029 （ [Comments](#comments) を参照）は、空白と同じに印字します。
つまり空白 1 つにし、バッククォートの側では何も残しません。
それらの場所のそれぞれに、ノーブレークスペース、U+3000、U+2028、
U+2029 の行があります。

[fixture: eventmodeling/type-tags/inline-tag-parts]
[fixture: eventmodeling/type-tags/directive-beside-tag]

[fixture: eventmodeling/type-tags/block-tag-parts]

[fixture: eventmodeling/type-tags/all-inline-tags-retained]

[fixture: eventmodeling/type-tags/tag-comments-retained]
[fixture: eventmodeling/type-tags/tag-comments-spaced]
[fixture: eventmodeling/type-tags/tag-comments-spaced-after]
[fixture: eventmodeling/type-tags/tag-comments-tab-before]
[fixture: eventmodeling/type-tags/tag-comments-tab-after]
[fixture: eventmodeling/type-tags/tag-comments-before-closing-backtick-and-body]
[fixture: eventmodeling/type-tags/tag-comments-after-opening-backtick]
[test: a no-break space before a comment inside a type tag of an eventmodeling diagram]
[test: U+3000 before a comment inside a type tag of an eventmodeling diagram]
[test: U+2028 before a comment inside a type tag of an eventmodeling diagram]
[test: U+2029 before a comment inside a type tag of an eventmodeling diagram]
[test: a no-break space after a comment inside a type tag, before its next part, of an eventmodeling diagram]
[test: a no-break space after a comment inside a type tag, before its closing backtick, of an eventmodeling diagram]
[test: a no-break space before a comment after a type tag of an eventmodeling diagram]
[test: a no-break space after a comment after a type tag of an eventmodeling diagram]
[test: a no-break space between the parts of a type tag of an eventmodeling diagram]
[test: U+3000 after a comment inside a type tag, before its next part, of an eventmodeling diagram]
[test: U+2028 after a comment inside a type tag, before its next part, of an eventmodeling diagram]
[test: U+2029 after a comment inside a type tag, before its next part, of an eventmodeling diagram]
[test: U+3000 after a comment inside a type tag, before its closing backtick, of an eventmodeling diagram]
[test: U+2028 after a comment inside a type tag, before its closing backtick, of an eventmodeling diagram]
[test: U+2029 after a comment inside a type tag, before its closing backtick, of an eventmodeling diagram]
[test: U+3000 before a comment after a type tag of an eventmodeling diagram]
[test: U+2028 before a comment after a type tag of an eventmodeling diagram]
[test: U+2029 before a comment after a type tag of an eventmodeling diagram]
[test: U+3000 after a comment after a type tag of an eventmodeling diagram]
[test: U+2028 after a comment after a type tag of an eventmodeling diagram]
[test: U+2029 after a comment after a type tag of an eventmodeling diagram]
[test: U+3000 between the parts of a type tag of an eventmodeling diagram]
[test: U+2028 between the parts of a type tag of an eventmodeling diagram]
[test: U+2029 between the parts of a type tag of an eventmodeling diagram]
[test: a no-break space after the opening backtick of a type tag, before a comment, of an eventmodeling diagram]
[test: U+3000 after the opening backtick of a type tag, before a comment, of an eventmodeling diagram]
[test: U+2028 after the opening backtick of a type tag, before a comment, of an eventmodeling diagram]
[test: U+2029 after the opening backtick of a type tag, before a comment, of an eventmodeling diagram]

[fixture: eventmodeling/type-tags/tag-absent-kept-absent]

[fixture: eventmodeling/type-tags/all-block-tags-retained]

入力（エスケープ表記）:
`"eventmodeling tf 01 evt Alpha \u0060 \tjson \t\u0060{ x }"`

出力
([type-tags/inline-tag-parts-output.mmd](../tests/fixtures/eventmodeling/type-tags/inline-tag-parts-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha `json` { x }
```

### Qualified names

修飾名のドットの普通の隙間は改行や Unicode 空白も詰め、`Shop.Bought` にします。
規則 1 が与える形です。
修飾名のドットは、メンバーアクセスのドットと同じく 2 つの名前を結びます。
Prettier は、ドットの両側にどの空白文字があっても、
JavaScript のメンバーアクセスを `a.b` と印字します。
空白、改行、改ページ、ノーブレークスペース、U+3000 のどれでも同じで、
`x = a . b;` は `x = a.b;` になります。
ドットは既存の識別子区間を接続する記号だからです。
完全な識別子の綴りは、変えると図が変わるので保ちます。
同じ行では、ドットの前のコメントは、前に空白を 1 つ置いてドットに接し、
ドットの後ろのコメントは、ドットに接して後ろに空白を 1 つ置きます。
別の書き方でも同じです。
Prettier は `x = a./*d*/b;` を `x = a./*d*/ b;` と印字します。
`title` 区間の前では、コメントの後ろに空白があるかどうかを保ち、
ドットの後ろの行コメントは接したままです。
ドットのそばの隠れた形は、その前に空白があるかどうかを保ちます。
隠れた形の後ろに続く空白とタブの連なりは、空白 1 つに印字します。
隠れた形が消費する LF の後の `title` 区間に空白を足しません。
空白を足した形は拒否されるからです。
詳しくは [Indentation](./eventmodeling.ja.md#indentation) を参照してください。

[test: eventmodeling/qualified-names/qualified-padded]
[test: eventmodeling/qualified-names/qualified-form-feed]

[fixture: eventmodeling/qualified-names/qualified-lines]

[fixture: eventmodeling/qualified-names/comment-after-dot-title-segment]
[fixture: eventmodeling/qualified-names/line-comment-after-dot]

[fixture: eventmodeling/qualified-names/dot-title-no-padding]

[fixture: eventmodeling/qualified-names/dot-title-padded-unsafe]

[fixture: eventmodeling/qualified-names/dot-native-comment]
[fixture: eventmodeling/qualified-names/gaps-beside-comment-and-hidden-form]

[fixture: eventmodeling/qualified-names/custom-header-identifier]

[fixture: eventmodeling/qualified-names/hidden-before-title-segment-keep-no-prefix-space]

入力（エスケープ表記）:
`"eventmodeling rf 02 cmd Shop\n.\nBuy entity Root\n.\nChild"`

出力
([qualified-names/qualified-lines-output.mmd](../tests/fixtures/eventmodeling/qualified-names/qualified-lines-output.mmd)):

```mmd
eventmodeling
rf 02 cmd Shop.Buy
entity Root.Child
```

### Authored spellings

2 つの綴りがあるフレームキーワードと実体の種類は短い方で、
フレーム番号は 2 桁で印字します。
[規則 3](./printed-form.ja.md#3-綴り) が、
mermaid.js の文書の例が使う形を与えるためです。
例は `tf` を 35 回と `timeframe` を 18 回、`rf` を 8 回と `resetframe` を 1 回、
`evt` を 19 回と `event` を 7 回、`cmd` を 9 回と `command` を 6 回、
`pcr` を 3 回と `processor` を 2 回、`rmo` を 4 回書き、
`readmodel` は 1 度も書きません。
フレームキーワードの後ろに書く 62 個の番号は、すべて 2 桁です。
eventmodeling を読む対象の版のすべてが、2 つの綴りを同じに描きます。
そのため `timeframe 001 event` は `tf 01 evt` と印字し、
参照元（`->> 1`）と `note` や `gwt` の番号も、
指すフレームの番号と同じ形にします。
Db は実体の種類と番号を書かれた綴りで持つので、
これは Db を変えて図を変えない変更で、この節が定める種類の例外です。
固定した mermaid.js は、実体の種類の 2 つの語を、同じ場合として読みます。
（[スイムレーン](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L233-L288)、
[色](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L290-L328)）。
フレーム番号は、フレームの区別と、参照元を探すことに使います。
（[区別](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L139-L151)、
[参照元](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L104-L112)）。

同じ数を別の個数のゼロで書く、別のフレーム番号か参照元（`->> 02`）が、
テキストにあるときは、フレーム番号は書かれたまま残します。
mermaid.js は 2 つの綴りを 2 つの名前として読むからです。
`tf 01` と `tf 1` は、同じ名前の 2 つのフレームになり、
対象の版のすべてが拒否するか違って描きます。
`tf 2` と `->> 02`、または `tf 02` と `->> 2` は、
参照元がそのフレームを見つけるようになり、
参照元を持つのが `tf` のフレームのときは対象の版のすべてが、
`rf` のフレームのときは固定した mermaid.js が、違って描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: eventmodeling/authored-spellings/alias-short-spelling]

[fixture: eventmodeling/authored-spellings/frame-number-padded]

[fixture: eventmodeling/authored-spellings/frame-number-references-padded]

[fixture: eventmodeling/authored-spellings/frame-numbers-of-one-value-kept]

[fixture: eventmodeling/authored-spellings/source-writes-frame-number-with-zeros-kept]

[fixture: eventmodeling/authored-spellings/source-writes-frame-number-without-zeros-kept]

[fixture: eventmodeling/authored-spellings/reset-frame-source-with-zeros-kept]

[fixture: eventmodeling/authored-spellings/frame-aliases-db-equal]

[fixture: eventmodeling/authored-spellings/entity-type-aliases-db-different]

[fixture: eventmodeling/authored-spellings/numeric-identity-zeroes]

[fixture: eventmodeling/authored-spellings/nine-entity-types-short-spelling]

入力（エスケープ表記）:
`"eventmodeling timeframe 001 event Alpha resetframe 02 command Beta"`

出力
([authored-spellings/alias-short-spelling-output.mmd](../tests/fixtures/eventmodeling/authored-spellings/alias-short-spelling-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
rf 02 cmd Beta
```

### Declarations and notes

コメントやディレクティブで宣言や note の見出しが分かれる場合、
注釈類と見出しが完結する行をキーワードより 1 段深くします。
コメントやディレクティブの隣の改行も残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
data 本文の規則が余白の変更を許す場合、
本文はその開始行よりさらに 1 段深くします。
原文の順序、値の継続行、必須の隠れた形の境界を保ちます。
閉じ波括弧は引き続き第 1 列に置きます。
対象にする版の mermaid.js のすべてが、字下げした閉じ波括弧を拒否するためです。
詳しくは [Data blocks](#data-blocks) と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: eventmodeling/declarations-and-notes/header-completion-comments]

[fixture: eventmodeling/declarations-and-notes/header-opener-comment]

[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]

[fixture: eventmodeling/declarations-and-notes/header-continuation-tabs]

[fixture: eventmodeling/declarations-and-notes/header-continuation-unsafe-body]
[fixture:
eventmodeling/declarations-and-notes/header-continuation-unread-body]

出力
([declarations-and-notes/header-completion-comments-output.mmd](../tests/fixtures/eventmodeling/declarations-and-notes/header-completion-comments-output.mmd)):

```mmd
eventmodeling
data
  // payload
  Cart {
    sku: SHIRT-M
}
note
  // payment note
  01 {
    Payment received
}
```

宣言と note の部品は `entity Shop.Buy`、`data D`、`note 01` と、
普通の空白 1 個で分けます。
mermaid.js が複数行にわたって読む文は、部品の間に空白 1 個を置いて、
1 行に印字します。
修飾名のドットの両側には空白を置きません。
詳しくは [Qualified names](#qualified-names) を参照してください。
ほかの規則がレイアウトを書かれたまま残す所は別です。
部品の間のコメント（上の段落が扱います）、改行をまたぐスラッシュのコメント、
無視される `;` を含む行です。
ブロック開始記号は見出し行の空白 1 個後に置きます。
空白、タブ、改行に規則 1 が与える形です。
Prettier は、ブロックを開く `{` の前に空白 1 個を置きます。
見出しに接して書いても次の行に書いても同じで、JavaScript では `class A{}` も、
`class A` と改行と `{}` も、`class A {}` と印字します。
値と閉じの境界は data の規則に従います。
必須の名前の `title` はフレームと同じく安全な前方境界を保ちます。
`eventmodeling data`、改行、`title {` は、そのまま残します。
対象にする版の mermaid.js のすべてが、
`eventmodeling data title {` を 1 行にした形を拒否するためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: eventmodeling/declarations-and-notes/entity-ordinary]
[fixture: eventmodeling/declarations-and-notes/entity-break-after-whitespace-and-empty-line]
[fixture: eventmodeling/declarations-and-notes/entity-slash-comment-over-lines]
[fixture: eventmodeling/semicolons/ignored-semicolon-touches-next-atom]
[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

[fixture: eventmodeling/declarations-and-notes/entity-title-lf-protected]

[fixture: eventmodeling/declarations-and-notes/data-and-note-headers]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

入力（エスケープ表記）: `"eventmodeling entity\tShop\n.\nBuy"`

出力
([declarations-and-notes/entity-ordinary-output.mmd](../tests/fixtures/eventmodeling/declarations-and-notes/entity-ordinary-output.mmd)):

```mmd
eventmodeling
entity Shop.Buy
```

### Gwt clauses and items

GWT の見出しがコメントやディレクティブの後に続く場合、通常の継続の字下げを使い、
注釈類と参照元フレームの行を `gwt` より 1 段深く置きます。
Prettier が文の部分の間のコメント行をその行に残すので、
書かれた順序とコメントの形は保ちます。
節キーワードは、[Indentation](#indentation) と同じ理由で引き続き 1 段、
項目は 2 段です。
参照元フレームの行は新たなトップレベルの文ではありません。

[fixture: eventmodeling/gwt-clauses-and-items/header-completion-comment]
[fixture: eventmodeling/gwt-clauses-and-items/header-directive-continuation]

前の行を終える `%%{…}%%` か YAML のブロックの後の節と項目は、
どの行の後とも同じく、自分の段に置きます。
`gwt 01 %%{{x}}%%` の後の `given` は、1 段深くします。
同じ行で項目の後ろにあるディレクティブは、その行に残ります。
`given evt A %%{{tail}}%%` は 1 行のままです。

[fixture:
eventmodeling/gwt-clauses-and-items/clause-after-header-directive-with-tail-directive]

`gwt 99` は第 1 列、節キーワードはさらに 1 段深くします。
理由は [Indentation](#indentation) と同じです。
各項目は、さらに 1 段深くします。
架空の閉じ記号を足さず、書かれた節と項目の関係を見せます。
必須の given・then、任意の when、項目の順序・反復・型語を保ちます。
`gwt` 文の節 2 つの入れ替えは、拒否されます。
普通の項目部品は空白 1 個で分けます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
キーワードとそれが取るものの間の空白とタブを、空白 1 個にします。
Prettier が `return  x` を `return x;` と印字するのと同じです。
必須の `title` の境界、隠れた形、注釈類、保護された開始境界を優先します。
`eventmodeling gwt 01 given evt`、改行、
`title then cmd accTitle tf 02 evt Alpha` は、そのまま残します。
対象にする版の mermaid.js のすべてが、
改行を空白 1 つにした形を拒否するためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: eventmodeling/gwt-clauses-and-items/given-when-then-nested]
[fixture: eventmodeling/gwt-clauses-and-items/gwt-title-identifier-keep-lf]

[fixture: eventmodeling/gwt-clauses-and-items/without-when-repeated-items]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-inline-alternative]
[fixture: eventmodeling/gwt-clauses-and-items/items-of-one-type-order-kept]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-title-identifier-keep-lf]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-clause-and-item-comments]

[test: eventmodeling/gwt-clauses-and-items/gwt-blanks-and-separators]

[fixture: eventmodeling/gwt-clauses-and-items/gwt-title-after-hidden-keep-zero-indentation]

[corpus fixture: eventmodeling/gram-gwt-item-comment-line]

入力（エスケープ表記）:
`"eventmodeling gwt 99 given evt Alpha cmd Beta when command Buy then ui Screen rmo View tf 01 evt End"`

出力
([gwt-clauses-and-items/given-when-then-nested-output.mmd](../tests/fixtures/eventmodeling/gwt-clauses-and-items/given-when-then-nested-output.mmd)):

```mmd
eventmodeling
gwt 99
  given
    evt Alpha
    cmd Beta
  when
    cmd Buy
  then
    ui Screen
    rmo View
tf 01 evt End
```

### Inline data

行内の本文は完全な原文の範囲から印字し、波括弧・引用符、バックスラッシュ、空白、
空の形、図固有の構文に見えるテキストを保ちます。
`singleQuote` では終端トークンを書き直しません。
字句解析器は同じ行の最後の対応する閉じまで読むため、
その範囲の見かけの後続フレームは data であり、文ではありません。
両端の空白を除いたり分割したりすると、mermaid.js は別の図を描きます。
引用符は書かれたまま残します。
mermaid.js は行内の値の引用符をテキストの一部として読み（詳しくは
[`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)を参照してください）、
テキストの文字は綴りではないためです（詳しくは
[綴り](./printed-form.ja.md#3-綴り)を参照してください）。

[fixture: eventmodeling/inline-data/inline-braces-unchanged]

[fixture: eventmodeling/inline-data/inline-quote-spelling]

[fixture: eventmodeling/inline-data/inline-empty-and-whitespace]

[fixture: eventmodeling/inline-data/inline-trimming-changes-raw-value]

[fixture: eventmodeling/inline-data/inline-requote-changes-raw-value]

[fixture: eventmodeling/inline-data/greedy-apparent-frames-kept]

[fixture: eventmodeling/inline-data/data-hidden-looking-text]

入力（エスケープ表記）: `"eventmodeling tf 01 evt Alpha { \t x  }"`

出力
([inline-data/inline-braces-unchanged-output.mmd](../tests/fixtures/eventmodeling/inline-data/inline-braces-unchanged-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha { 	 x  }
```

### Data blocks

`{` の直後が LF で、LF の直後の `}` で閉じる通常の data と note は、
次の条件を満たす場合、空でない本文行を一緒にずらし、
いちばん浅い行を `tabWidth` 個の ASCII 空白（U+0020）で字下げして、
ほかの行はその行との深さの差を保ちます。
JSON の値や箇条の入れ子が見えたまま残り、
全行の余白が同じ数だけ違う本文は同じ形になります。
フレームが読む `data` ブロックの本文は、Db がそのフレームに持つ値で、
各行の字下げも含みますが、下の条件が許す所では、mermaid.js は、
JSON の本文と平文の本文のそれぞれで、両方の行の余白を変えた記録した対を、
数えるどの版でも同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
本文をブロックを開く行より 1 段深く置きます。
整形器は、フレームが読む `data` ブロックの本文をずらします。
これは、下の例外が定める種類の Db の変化です。
ノートの本文と、フレームが読まない `data` ブロックの本文は、
この節の下の方で述べます。
通常の見出しの継続行が残る場合は `2 * tabWidth` 個にして、
本文をその開始行よりさらに 1 段深くします。
[sequence](./sequence.ja.md#字下げ)と [state](./state.ja.md#字下げ)も、
ブロックの本文を、それを開く行より 1 段深く置き、継続した行がその行です。
見出しへ結合される元の LF や、
行内のディレクティブの内部の LF では段を増やしません。
段が表すのはプリンターが字下げする継続行で、結合された LF は継続行を残さず、
ディレクティブの行は書かれたままだからです。
図固有の隠れた形を含む見出しは、
ほかの隠れた形の後の行と同じく境界の列を保ち（詳しくは
[Hidden forms](#hidden-forms) を参照）、本文は通常の 1 段にします。
`useTabs` でも空白を使います。
mermaid.js は本文を半角空白だけで区切る（後述）ので、
余白のタブは mermaid.js が大きさを測る文字列に残り、対象にするどの版も、
そのブロックを読むフレームの枠を別の幅で描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
何も描かない本文も空白で下げます。
フレームが読むかどうかにかかわらず、図の本文を同じ文字で字下げするためです。
`tabWidth: 0` では、フレームが読む本文を書かれたまま残します。
余白は 0 個で、後の行の余白を除くと、対象にするどの版も別の図を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の、後の行を第 1 列に置く形と 2 つの空白で字下げする形の行を参照してください。
フレームが読む本文のうち 1 行のものと、後の行のどれにも余白がないものは、
書かれたまま残します。
本文をデータ項目に分けて解析したり、JSON やコードとして整形したりはせず、
行どうしの深さの差は、書かれたまま保ちます。

[fixture: eventmodeling/declarations-and-notes/header-completion-comments]

[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]

[fixture: eventmodeling/declarations-and-notes/data-and-note-headers]

[fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]

[fixture:
eventmodeling/declarations-and-notes/header-inline-multiline-directive]

[fixture: eventmodeling/declarations-and-notes/header-continuation-tabs]

[fixture: eventmodeling/hidden-forms/hidden-data-tag-owners]

[fixture: eventmodeling/data-blocks/body-use-tabs]

[fixture: eventmodeling/data-blocks/body-common-margin]

[fixture: eventmodeling/data-blocks/body-overindented-first-line]

[fixture: eventmodeling/data-blocks/body-overindented-later-line]

[fixture: eventmodeling/data-blocks/body-overindented-first-note-blanks-tabs]

[fixture: eventmodeling/data-blocks/body-overindented-first-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-four-spaces]

[fixture: eventmodeling/indentation/data-declaration-tabs]

[fixture: eventmodeling/data-blocks/body-zero-width]

フレームが読む本文で、元にない行頭の空白を加えられるのは、第 1 物理行だけです。
それ以降の空でない物理行は、変更前後とも行頭に ASCII 空白が 1 個以上必要です。
満たさない場合は本文全体を書かれたまま残します。
全行に余白を置くと、後の行に初めて空白を加えます。
それは描画するラベルを変える場合があり、
対象にするどの版も別のテキストと形状を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
先頭が空行でも、その次の行が第 1 物理行になるわけではありません。

[fixture: eventmodeling/data-blocks/body-first-line-zero-margin]

[fixture: eventmodeling/data-blocks/body-later-zero-margin-kept]

[fixture: eventmodeling/data-blocks/body-later-zero-margin-plain-kept]

[fixture: eventmodeling/data-blocks/body-after-empty-first-row-kept]

何も描かない本文は、ノートの本文と、
どのフレームも読まない `data` ブロックの本文です。
Db のどの欄にもなく、mermaid.js はそのどこも描きません。
空でない行は一緒にずらし、行が共に持つ空白とタブの余白を 1 段にします。
後の行に余白がなくても、本文が `<`、`&`、`;` を含んでも同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
[pie](./pie.ja.md#description-blocks)、
[radar](./radar.ja.md#description-blocks)、
[cynefin](./cynefin.ja.md#description-blocks)
が説明ブロックの行を置くのと同じです。
規則 1 はまた、`{` の行を含む行末の空白とタブと、
`{` の後と `}` の前の空行を落とし、2 つの行の間の連なる空行は 1 つ残します。
Prettier がブロックの中でするのと同じです。
空行だけの本文は、空の行を 1 つ残します。
本文は `{` と `}` の間の、それ自身の行に立つからです。
空でない行がコメント行だけの本文は、
最後のコメント行の後ろに空行が書かれていれば、そこに空行を 1 つ残します。
空行がコメント行の前か間だけにあれば、後ろには足しません。
対象にする版の一部は、図を読む前に、コメント行をその前の空行と一緒に取り除き、
行の残らない本文は後の文を取り込むためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: eventmodeling/data-blocks/body-later-zero-margin-unread]
[fixture: eventmodeling/data-blocks/note-later-zero-margin]
[fixture: eventmodeling/data-blocks/data-unread-markup]
[fixture: eventmodeling/data-blocks/data-later-declaration-unread]
[fixture: eventmodeling/data-blocks/note-semicolon-indented]
[fixture: eventmodeling/data-blocks/note-blank-lines-collapsed]
[fixture: eventmodeling/data-blocks/note-tab-margin]
[fixture: eventmodeling/data-blocks/note-blank-body]
[fixture: eventmodeling/data-blocks/note-zero-width]
[test: eventmodeling/data-blocks/body-leading-nbsp-unread]
[fixture: eventmodeling/data-blocks/note-comment-only-blank-kept]
[fixture: eventmodeling/data-blocks/note-comment-only-blank-before-dropped]
[fixture: eventmodeling/data-blocks/note-comment-only-blank-between-kept]
[fixture: eventmodeling/data-blocks/data-unread-comment-only-blank-kept]
[fixture: eventmodeling/data-blocks/note-comment-row-trailing-blank]
[fixture: eventmodeling/data-blocks/data-unread-ampersand]
[fixture: eventmodeling/data-blocks/data-reset-frame-read-markup]
[fixture: eventmodeling/data-blocks/note-opener-blanks-dropped]
[fixture: eventmodeling/data-blocks/note-opener-blanks-no-line-dropped]

そうした本文が `%%{` を含む場合と、行をずらすと `}` が第 1 列に来る場合は、
書かれたまま残します。
mermaid.js はディレクティブをどこに立っていても読み、
第 1 列の `}` は本文をそこで閉じるためです。
`{` の行を終えるディレクティブには、その場合も、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
のとおりに前の空白 1 つを置きます。
`note 01 {%%{wrap}%%` は `note 01 { %%{wrap}%%` と印字します。

[fixture: eventmodeling/data-blocks/note-directive-kept]
[fixture: eventmodeling/data-blocks/note-zero-width-closer-kept]
[fixture: eventmodeling/global-directives/note-block-open-brace-spaced]
[fixture: eventmodeling/global-directives/unread-data-block-open-brace-spaced]
[fixture: eventmodeling/global-directives/note-block-open-brace-blanks-spaced]
[fixture: eventmodeling/global-directives/note-beside-read-data-open-brace-spaced]

フレームが読む `data` ブロックでは、空行、空白だけの行、改行、行末の空白とタブ、
行頭の余白より後の文字を保ちます。
これらはフレームのために Db が持つ値の文字で、
下の余白の例外だけがそれを変えます。
閉じ波括弧は第 1 列に残します。
`eventmodeling tf 01 evt Alpha [[D]] data D {`、`x`、`}` は、そのまま残します。
対象にする版の mermaid.js のすべてが、
`}` を 2 つの空白で字下げした形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
見かけの文、波括弧を含むテキスト、直後の閉じ風の行も、
本文を持つ形の規則が後の閉じまで読む場合は保ちます。
フレームが読む `data` ブロックでは、
これらはフレームのために Db が持つ値の文字だからです。

[fixture: eventmodeling/data-blocks/body-whitespace-kept]
[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]

[fixture: eventmodeling/data-blocks/block-empty-kept]

[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]

[fixture: eventmodeling/data-blocks/later-closer-owns-apparent-text]

[fixture: eventmodeling/data-blocks/block-nested-text]

フレームが読む `data` ブロックの本文は、開きの LF の前に空白がある場合、
本文が `<`、`&`、`%%{` を含む場合、
空でない行の ASCII 空白前置部分の後がタブなどの空白の場合は、
本文全体を書かれたまま残します。
HTML、実体参照、ディレクティブ風のテキストは、
字下げで描画が変わる場合があるためです。
`;` を含む本文も、書かれたまま残します。
`#amp;` などの Mermaid 独自の実体参照の綴りは、`;` で終わるからです。

[fixture: eventmodeling/data-blocks/block-interior-unchanged]

[fixture: eventmodeling/data-blocks/html-line-break-indentation-kept]

[fixture: eventmodeling/data-blocks/body-entity-kept]

[fixture: eventmodeling/data-blocks/body-native-directive-kept]

[fixture: eventmodeling/data-blocks/body-leading-tab-kept]

[test: eventmodeling/data-blocks/body-leading-nbsp-kept]

[fixture: eventmodeling/data-blocks/body-style-semicolon-kept]

Mermaid は本文内の字下げを受理し、変換前の値に含めます。
そのため、この行頭余白の変更では、描画を保ちながら変換前の Db 値が変わります。
これは整形処理の明示的な例外で、パーサー、仕様、
記録された Mermaid の Db の読みは変えません。

レンダラーは、データブロックの `{` と閉じる `}` の間の本文を取り出し、
`wrapLabel` に渡します。
（[`calculateTextProps`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/eventmodeling/db.ts#L358-L371)）。
`wrapLabel` は半角空白ごとに分け、空の部分を捨てます。
（[`wrapLabel`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/utils.ts#L559-L594)）。
そのため、2 行目以降の行頭の連続する半角空白は、
長さによらず空白 1 つとして描かれ、空白がなければ何も描かれません。
最初の行の先頭の半角空白は、何も描かれません。
各場合の両方のテキストを固定した mermaid.js で Chromium に描きました。
各行の余白を別の長さにした場合と、最初の行に余白を足した場合は、
生成された id を除いた SVG と画素が同じでした。
余白がなかった後続行に余白を足すと図が変わったので、
そのような本文は書かれたままにします（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録) と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
テストは、印字したテキストの Db に、
書かれたテキストの Db から本文の余白を戻して比べます。
`tests/eventmodeling-data-margins.ts` の関数、
`eventmodelingDbForFormattingComparison` を使います。
固定している mermaid.js の版を上げるときは、
各場合の両方のテキストを描き直してから、例外を残します。

data ブロックの閉じる `}` に接するディレクティブは、
値の `}` の後ろに改行を残します。
ディレクティブの前に空白を 1 つ置くと、値にその改行は残りません。
この空白を置く規則は、次の節にあります。
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
レンダラーは本文を `}` より先まで読まず、
対象にするどの版も両方の形を同じに描きます。
この違いも、同じ関数が戻します。

書かれたテキストが data ブロックの `}` の行を、LF でない空白文字で終え、
印字したテキストでは `}` のすぐ後が LF になるときは、値にその LF が加わります。
描画処理は本体を `}` より先まで読まず、対象にするどの版も両方を同じに描きます。
この違いも同じ関数が戻します。

[fixture: eventmodeling/data-boundaries/block-closer-space-dropped]
[fixture: eventmodeling/data-boundaries/same-line-block-successor]
[fixture: eventmodeling/final-newline/final-block-padding-dropped]

[fixture: eventmodeling/global-directives/data-block-open-brace-touching-kept]

[fixture: eventmodeling/final-newline/final-block-padding-dropped]

入力（エスケープ表記）:
`"eventmodeling\ndata AddItem01 {\n    sku: 'SHIRT-M'\n  quantity: 2\n}\n"`

出力
([data-blocks/body-overindented-first-line-output.mmd](../tests/fixtures/eventmodeling/data-blocks/body-overindented-first-line-output.mmd)):

```mmd
eventmodeling
data AddItem01 {
    sku: 'SHIRT-M'
  quantity: 2
}
```

入力（エスケープ表記）:
`"eventmodeling\ndata D {\n  sku: 'SHIRT-M'\n    quantity: 2\n  price: 10\n}\n"`

出力
([data-blocks/body-overindented-later-line-output.mmd](../tests/fixtures/eventmodeling/data-blocks/body-overindented-later-line-output.mmd)):

```mmd
eventmodeling
data D {
  sku: 'SHIRT-M'
    quantity: 2
  price: 10
}
```

入力（エスケープ表記）: `"eventmodeling tf 01 evt Alpha [[D]] data D {\nx\n}\n"`

出力
([data-blocks/block-closer-indent-unsafe-output.mmd](../tests/fixtures/eventmodeling/data-blocks/block-closer-indent-unsafe-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
data D {
  x
}
```

### Data boundaries

data ブロックの閉じ記号はその行を終えます。
`}` の後ろに共通文でない文かテキストの終わりがあるときは、
同じ行で `}` の後ろにある空白文字を、どの文字でも残さず、
文は自分の行から始めます（詳しくは
[Statements one per line](#statements-one-per-line)）。
ブロックは `}` の後の LF を値に取り込みます。
これは [Data blocks](#data-blocks) が定める Db の変化です。
次が共通文なら、最初の LF の有無、前置の連なり全体、
先行単位との接続を幅 0 でも保ちます。
余分な LF を足した形と、同じ行の共通文の前のタブを除いた形は、
mermaid.js が拒否します。
前置の字下げを除いた形は、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
次が `accDescr:` の行のときは、そのタブを空白にすると、描かれるものが、
変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
EOF の論理 LF は明示的な末尾 LF 1 個にできます。
mermaid.js は、読む前にテキストへ LF を足します。
詳しくは [テキストの終わり](../../spec/docs/common.ja.md#テキストの終わり)
を参照してください。
明示的な LF はすでに読む文字で、Prettier はファイルを 1 つの改行で終えます。
詳しくは [Final newline](#final-newline) を参照してください。

[fixture: eventmodeling/data-boundaries/block-eof-logical-lf-kept]

[fixture: eventmodeling/data-boundaries/block-closer-space-dropped]
[test: eventmodeling/line-terminators-and-unicode/block-no-break-space-boundary-becomes-line-feed]

[fixture: eventmodeling/data-boundaries/same-line-block-successor]

[fixture: eventmodeling/data-boundaries/lf-consuming-before-acctitle]

[fixture: eventmodeling/data-boundaries/lf-consuming-before-accdescr-preserve-one-space]

[fixture: eventmodeling/data-boundaries/note-consumed-lf]

[fixture: eventmodeling/data-boundaries/after-block-lf-tabwidth-zero-must-keep-metadata-padding]

[fixture: eventmodeling/data-boundaries/after-block-same-line-tab-metadata-boundary-kept]

入力（エスケープ表記）: `"eventmodeling tf 01 evt Alpha [[D]] data D {\nx\n}"`

出力
([data-boundaries/block-eof-logical-lf-kept-output.mmd](../tests/fixtures/eventmodeling/data-boundaries/block-eof-logical-lf-kept-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha [[D]]
data D {
  x
}
```

### Common boundaries

共通文の原文、直前の ASCII 空白・タブの連なりと、
字句解析器がそれを読めるようにする単位との接続を保ちます。
全図種共通ディレクティブや選択されるセミコロンをまたぐ原文区間は、
全体を保ちます。
どの前置部分が合流するかは、これらの除去で決まるためです。
文の中で変えるのは、[Title](#title) が定めるディレクティブの後ろの空白、
`title` と `accDescr:` の行の空白の連なりと、
[Description blocks](#description-blocks) の形です。
文の前で変えるのは、見出しか説明ブロックの `}` と、
その行の `accTitle` や `accDescr`
の間の連なりだけです（[Accessibility lines](#accessibility-lines) を参照）。
ここでは共有アクセシビリティ配置を使いません。
EM 終端トークンは、他図種の変換済みの共通の終端トークンと違い、キーワード、
区切り、前置空白を値として保つためです。

[fixture:
eventmodeling/common-boundaries/common-retained-exact-leading-directive-gaps]

[fixture: eventmodeling/common-boundaries/acctitle-prefix-leading-stripped-by-setter]

[fixture: eventmodeling/common-boundaries/accdescr-prefix-significant]

[fixture: eventmodeling/common-boundaries/common-after-empty-description-keep-adjacency]

[fixture: eventmodeling/common-boundaries/native-comment-separates-common-requires-following-padding]

[fixture: eventmodeling/common-boundaries/native-comment-common-padding-change-db]

入力（エスケープ表記）:
`"eventmodeling tf 01 evt Alpha \t%%{init:{}}%%  accDescr: D"`

出力
([common-boundaries/common-retained-exact-leading-directive-gaps-output.mmd](../tests/fixtures/eventmodeling/common-boundaries/common-retained-exact-leading-directive-gaps-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha 	%%{init:{}}%%  accDescr: D
```

### Title

title の本文と末尾テキストは、下で述べる空白とタブを除いて、原文どおり保ちます。
引用符、空の title、上書きされた出現も含みます。
次の物理行から値を取りません。

[fixture: eventmodeling/title/title-exact-padding-and-quotes]

ディレクティブを持つ `title` の行の行末の空白とタブは落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に空白を置かず、
eventmodeling は title を描かないからです。
後ろに空白が 2 つある `eventmodeling title T %%{init: {}}%%` は、
その空白なしで印字します。

[fixture: eventmodeling/title/title-directive-only-end-blanks-dropped]
[fixture: eventmodeling/title/title-directive-after-text-end-blanks-dropped]

空白を 1 つ足す所が 1 つあります。
`title` のテキストか、
`accDescr:` のコロンの後のテキストの先頭のディレクティブで、
ディレクティブの前に空白があり、ディレクティブがそのテキストに接するときの、
ディレクティブの後ろです。
`eventmodeling title %%{init: {}}%%T` は `eventmodeling title %%{init: {}}%% T`
と印字し、
`eventmodeling accDescr: %%{init: {}}%%D` は
`eventmodeling accDescr: %%{init: {}}%% D` と印字します。
ディレクティブは 2 つの物の間のブロックコメントで、
Prettier は 2 つの物の間のブロックコメントの両側に空白を 1
つずつ置きます（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。
この空白は、読み手に届くものを何も変えません。
eventmodeling はタイトルを描かず、
ブラウザが計算する説明は空白の連なりを 1 つとして読むからです。
mermaid.js が読む `accDescr:` の行の説明には、この空白が入ります。
これは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
が定める種類の Db の違いです。

[fixture: eventmodeling/title/header-line-title-directive-space-added]
[fixture: eventmodeling/title/frame-line-title-directive-space-added]
[fixture: eventmodeling/title/header-line-accdescr-directive-space-added]

`accDescr:` のコロンに接するディレクティブは、書かれたまま残します。
後ろに空白を足すと、説明が `accDescr:D` から `accDescr: D` に変わるからです。
`accTitle:` は書かれたまま残します。
ブラウザがツールチップとして見せるので、空白が描かれるからです。
ディレクティブの後ろに `%%` のコメントしかない `title` は、
ディレクティブの後ろにテキストがないので、書かれたまま残します。

[fixture:
eventmodeling/title/header-line-accdescr-directive-touching-colon-kept]
[fixture: eventmodeling/title/header-line-acctitle-directive-kept]
[fixture: eventmodeling/title/header-line-title-directive-before-comment-kept]

`title` と `accDescr:` の行のテキストの前と中の空白とタブの連なりは、
空白 1 つで印字し、行末の空白とタブは省きます。
文がどこにあっても同じで、
`eventmodeling title A   B` は `eventmodeling title A B` と印字します。
eventmodeling はタイトルを描かず、
ブラウザが計算する説明は空白の連なりを 1 つとして読むので、
決まり 1 がこの形を与えます（詳しくは
[同じに描かれるテキストの中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
mermaid.js が読む `accDescr:` の行の説明は、書かれたテキストとともに変わります。
これは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
が定める種類の Db の違いです。
`accDescr { }` ブロックの各行は、
[Description blocks](#description-blocks) の形にします。
ディレクティブを含む `title` や `accDescr:` の行の空白の連なりも、
書かれたまま印字します。

[fixture: eventmodeling/title/header-line-title-inner-spaces-one-space]
[fixture:
eventmodeling/title/header-line-directive-inner-runs-kept]
[fixture: eventmodeling/title/header-line-accdescr-runs-before-directive-one-space]
[fixture: eventmodeling/title/header-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/frame-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/frame-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/header-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/header-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/frame-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/frame-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/header-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/header-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/frame-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/frame-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/entity-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/entity-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/entity-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/entity-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/entity-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/entity-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/gwt-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/gwt-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/gwt-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/gwt-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/gwt-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/gwt-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/note-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/note-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/note-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/note-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/note-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/note-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/data-line-title-inner-spaces-one-space]
[fixture: eventmodeling/title/data-line-title-inner-tabs-one-space]
[fixture: eventmodeling/title/data-line-accdescr-inner-spaces-one-space]
[fixture: eventmodeling/title/data-line-accdescr-inner-tabs-one-space]
[fixture: eventmodeling/title/data-line-accdescr-block-inner-spaces-one-space]
[fixture: eventmodeling/title/data-line-accdescr-block-inner-tabs-one-space]
[fixture: eventmodeling/title/header-line-accdescr-block-lines-inner-runs-one-space]

ヘッダー行とフレーム文の行では、`title`、`accTitle:`、`accDescr:` のテキストは、
最初の `%%` の前で終わり、
`%%` はコメントを始めます（`title T  %% c` の値は `T  ` です）。
テキストの後の `//` と `/* */` はテキストの一部です（`title T  // c` の値は
`T  // c` です）。
そのため、印の前にある空白かタブの連なりは値に属し、
そこにある幅のある空白（[Comments](#comments) を参照）、U+2028、
U+2029 も値に属するので、書かれたまま残します。

`accTitle:` では、`%%`、`//`、`/* */` のどれが続くときも、
連なりを書かれたまま残します。
空白 1 つにすると、対象にするどの版でも、
ブラウザがツールチップとして表示するタイトルが変わるからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`title` と `accDescr:` の行では、印の前の連なりを空白 1 つで印字します。
`title T  // c` は `title T // c` と印字します。

[fixture: eventmodeling/title/header-line-title-run-before-percent-comment-one-space]
[fixture: eventmodeling/title/header-line-acctitle-run-before-percent-comment-kept]
[fixture: eventmodeling/title/header-line-accdescr-run-before-percent-comment-one-space]
[fixture: eventmodeling/title/frame-line-titles-run-before-percent-comment]
[fixture: eventmodeling/title/header-line-title-slash-comment-mark-is-text]
[fixture: eventmodeling/title/header-line-accdescr-block-comment-mark-is-text]
[fixture: eventmodeling/title/frame-line-titles-slash-comment-marks-are-text]
[test: a no-break space before a comment mark after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+3000 before a comment mark after the text of the accTitle of the header line of an eventmodeling diagram stays as written]
[test: U+2028 before a comment mark after the text of the accDescr of the header line of an eventmodeling diagram stays as written]
[test: U+2003 before a comment mark after the text of the title of a frame statement of an eventmodeling diagram stays as written]
[test: a no-break space before a comment mark after the text of the accTitle of a frame statement of an eventmodeling diagram stays as written]
[test: U+3000 before a comment mark after the text of the accDescr of a frame statement of an eventmodeling diagram stays as written]
[test: a no-break space before a `//` comment mark after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: a no-break space before a `/* */` comment mark after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+000B before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+000C before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: a no-break space before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+1680 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2000 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2001 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2002 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2003 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2004 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2005 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2006 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2007 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2008 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2009 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+200A before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+202F before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+205F before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+3000 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+FEFF before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2028 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2029 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]

[fixture: eventmodeling/title/title-normalized-invisible-to-comparison-db]

[fixture: eventmodeling/title/title-empty-remains]

[fixture: eventmodeling/title/overwritten-occurrences]

入力（エスケープ表記）: `"eventmodeling title\ntf 01 evt Alpha"`

出力
([title/title-empty-remains-output.mmd](../tests/fixtures/eventmodeling/title/title-empty-remains-output.mmd)):

```mmd
eventmodeling title
tf 01 evt Alpha
```

### Accessibility lines

アクセシビリティの行形式は前置空白、キーワードとコロンの間、
コロン後と末尾の空白、空本文、引用符、波括弧風のテキストを保ちます。
例外は、`accDescr:` のテキストの先頭のディレクティブの後ろに足す空白と、
そのテキストの前、中、行末の空白とタブで、[Title](#title) が述べます。
見出しと、その行の `accTitle` や `accDescr` の間の空白とタブは、
`accDescr` ブロックの `}` と、
同じ行で続く `accTitle` や `accDescr` の間も含めて、空白 1 つにします。
行の 2 つのものの間には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白を 1 つ置くためです。
`accTitle` のコロンの後の空白と、テキストの中で続く空白やタブは、
書かれたまま残します。
対象にするどの版も、
ブラウザがツールチップとして表示する title にその空白を描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`accTitle` の行末の空白は値の一部です。
その有無で、対象にするどの版でもアクセシブルな名前が違うので、残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`accTitle` と `:` の間が空白 1 個とタブ 1 個のときは、その隙間を保ちます。
対象にする版の mermaid.js のすべてが、
隙間をなくすとアクセシビリティのテキストを違って描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
空本文でも終端トークンは空ではなく、コロン形式をブロックへ変えません。
行の値の LS・PS は内容のままです。
eventmodeling 図の `accDescr:` の行の中の U+2028 は、書かれたまま残します。
U+2028 を空白に置き換えても、消しても、
対象にするどの版でも図のアクセシブルな説明が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: eventmodeling/title/header-line-second-statement-one-space]
[fixture: eventmodeling/title/after-block-on-a-joined-line-one-space]
[fixture: eventmodeling/accessibility-lines/accessibility-lines-exact]
[test: eventmodeling: a U+2028 inside an accDescr line]

[fixture: eventmodeling/accessibility-lines/acctitle-runs-kept]
[test: eventmodeling accTitle runs beside U+2028, U+2029, and U+00A0]

[fixture: eventmodeling/accessibility-lines/accessibility-shared-trim-changes]

[fixture: eventmodeling/accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string]

[fixture: eventmodeling/accessibility-lines/colon-braces-remain-text]

[test: eventmodeling/accessibility-lines/line-value-ls-ps-preserved]

[corpus fixture: eventmodeling/common-repeat-empty]

入力（エスケープ表記）:
`"eventmodeling accTitle: First\ntf 01 evt Alpha accTitle:"`

出力
([accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string-output.mmd](../tests/fixtures/eventmodeling/accessibility-lines/empty-accessibility-terminal-is-not-reset-to-empty-string-output.mmd)):

```mmd
eventmodeling accTitle: First
tf 01 evt Alpha accTitle:
```

### Description blocks

`accDescr { }` ブロックの中で改行がある所では、次の行を 1 段下げます。
2 行の間の空行は多くて 1 つで、`{` の後と `}` の前には置かず、
それ自身の行にある閉じの `}` は第 1 列に置きます。
Prettier がブロックを
[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおりに印字し、
他の図種が説明ブロックを印字するのと同じ形です。
行の中の空白とタブの連なりは空白 1 つにし、`accDescr` と `{` の間の空白、タブ、
改行も同じです。
空白の連なりは別の連なりに置き換えるだけで、足しも落としもしません。
mermaid.js はキーワードと波括弧を説明に読み込み、
ブラウザはその連なりをそれぞれ空白 1 つとして読むため、`{D`、改行、
`}` のテキストは `{` に接したままです。
テキストを持たないブロックも同じ形にし、
`accDescr {     }` は `accDescr { }` と印字します。
`{ }` と `{}` は互いに替えません。
空白を消すと、
対象にするどの版でもアクセシビリティのテキストが変わるためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`accDescr` と `{` の間にディレクティブがあるときは、
その部分を書かれたまま残します。
`eventmodeling` から最後の文の終わりまでの文章が、`style` か `classDef` を持ち、
`:`、`#`、`;` がこの順にあるときは、すべてのブロックのその部分を残します。
行をつなぐと、mermaid.js の行の規則が無視する `;` が変わりうるためです。
整形はほかの文をその行に移したり行から出したりするので、
つないでできる行だけでなく、その文章の全体を見ます。
最後の文より後のコメントは数えません。
そこで行をつないで新しく無視されうる `;` はコメントの中のもので、
mermaid.js はコメントを読まないからです。

mermaid.js の Db は説明を空白ごと持つので、これは Db を変え、
図から読まれるものは変えない種類の例外です。
違うのは、連なりの長さと種類だけです。
[値の変換](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/parser/src/language/common/valueConverter.ts#L6-L81)
のどの分岐もこの規則に当たらないので、
mermaid.js はキーワードと波括弧を含む文の全体を説明にし、
図の文字としては描きません。
`accDescr { A   B }` と `accDescr { A B }` は、11.15.0、11.16.1、11.17.2、
12.0.0、12.3.0 で、説明の中の連なりのほかは同じ図を描き、
11.14.0 以前の版はどちらも拒否します。

[fixture: eventmodeling/description-blocks/description-whitespace-only-lines-one-break]

[fixture: eventmodeling/description-blocks/description-opener-newlines-joined]
[fixture:
eventmodeling/description-blocks/description-head-ignored-semicolon] [fixture:
eventmodeling/description-blocks/description-head-style-without-a-semicolon]
[fixture:
eventmodeling/description-blocks/description-head-style-word-before-on-the-line]
[fixture:
eventmodeling/description-blocks/description-head-style-word-in-a-block-before-on-the-line]
[fixture:
eventmodeling/description-blocks/description-head-ignored-semicolon-across-two-blocks]
[fixture:
eventmodeling/description-blocks/description-head-ignored-semicolon-in-a-later-block]
[fixture:
eventmodeling/description-blocks/description-whitespace-only-spaces-one-space]
[fixture: eventmodeling/description-blocks/description-head-style-line-with-directive-head]
[fixture: eventmodeling/description-blocks/description-head-style-line-with-directive-break]
[fixture: eventmodeling/description-blocks/description-head-style-after-the-block]
[fixture: eventmodeling/description-blocks/description-head-style-comment-before-the-header]
[fixture: eventmodeling/description-blocks/description-head-style-comment-between-statements]
[fixture: eventmodeling/description-blocks/description-head-style-comment-after-the-last-statement]
[test: the head of an accDescr block on a style line with U+2028]

[fixture: eventmodeling/description-blocks/description-closer-column-normalized-by-setter]

[fixture: eventmodeling/description-blocks/description-slash-yaml-are-content]

テキストを持つブロックで、`{` の行にほかに何も続かない閉じたディレクティブは、
`{` に接していても、単独の行に移します。
他の図種と同じく、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この形を与えます（詳しくは
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)を参照）。
mermaid.js はディレクティブを取り除くので、
これも `{` とテキストの間で説明が持つ空白だけが変わります。
`{` とそのディレクティブの間のほかの文字（改行なし空白、改ページ、U+2028、
U+2029 など）は、説明がその文字を持つので、`{` の行に残します。
改行は、ディレクティブの前で終わる空白とタブの手前に入れます。
ディレクティブの間か後の同じ行に、改行なし空白、U+2028、U+2029 のような、
ブラウザが空白として読まない文字があるときは、
ディレクティブを `{` の行に残します。
説明がその文字を持ち、前に改行が来ると mermaid.js が落とすからです。

[fixture: eventmodeling/description-blocks/opener-directive-own-line] [fixture:
eventmodeling/global-directives/header-acc-descr-block-touching-directive-own-line]
[fixture: eventmodeling/description-blocks/opener-directive-before-text]
[fixture:
eventmodeling/description-blocks/opener-directive-in-a-block-without-text]
[fixture: eventmodeling/description-blocks/opener-directives-own-line]
[fixture: eventmodeling/description-blocks/opener-directive-over-lines-own-line]
[test: eventmodeling: moves a description directive after U+2028 to its own line]
[test: eventmodeling: moves a description directive after U+2029 to its own line]
[test: eventmodeling: moves a description directive after a no-break space]
[test: eventmodeling: moves a description directive after a form feed]
[test: eventmodeling: keeps a description directive that U+2028 follows on the line of the `{`]
[test: eventmodeling: keeps a description directive that U+2029 follows on the line of the `{`]
[test: eventmodeling: keeps a description directive that a no-break space follows on the line of the `{`]
[test: eventmodeling: keeps description directives that a no-break space separates on the line of the `{`]

[corpus fixture: eventmodeling/gram-description-block-empty-after-removal]

[corpus fixture: eventmodeling/common-description-repeat]

入力（エスケープ表記）: `"eventmodeling accDescr\n\n{ Details }"`

出力
([description-blocks/description-opener-newlines-joined-output.mmd](../tests/fixtures/eventmodeling/description-blocks/description-opener-newlines-joined-output.mmd)):

```mmd
eventmodeling accDescr { Details }
```

### Hidden forms

`IgnoredText` は AST の所有ノードごとに原文の範囲から 1 回印字します。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
見出し前・本文、必須・任意の名前付きの隙間、修飾名の末尾、tag、
GWT 節・項目の隙間を保ちます。
保持 YAML と図固有の `DIRECTIVE` を設定として解釈しません。
隠れた形を扱う共有経路が内部の列と消費 LF を保ち、
普通の本文開始記号は本文の段に揃えます。
フレーム、モデルのエンティティ、`gwt` 文、アクセシビリティのブロックは、
後の改行を必要としないので、
その行の末尾の隠れた形の後の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、本文で隠れた形を開く行を、
周りの行と同じ段に置きます。
Prettier は、ブロックの中の行を、何を持つ行でも同じ段に印字するためです。
その 2 行目以降は桁を保ちます。
Prettier も、ブロックコメントの 2 行目以降を、
それが閉じる記号の行も含めてすべて `*` で始まるのでなければ、
書かれたまま残します。
ブロックの中の `    /* x` と `  y */` は、`  /* x` と `  y */` と印字されます。
行がすべて `*` で始まるディレクティブは別で、
その行は[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。
必須の開始部分の隙間と共通文の前方境界は原文どおりです。
`eventmodeling`、`%%{{x}}%%`、` accDescr: D` を各行に置いた形は、
`accDescr` の前の空白 1 つも残します。
対象にする版の mermaid.js のすべてが、その空白のない形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
代替の扱いのパーセントコメントはコメントのままです。

`gwt` 文では、行の末尾の隠れた形は、
直前のテキストの後ろに空白 1 つを置いて残し、
節と項目はそれぞれの行に置きます（詳しくは
[Gwt clauses and items](#gwt-clauses-and-items) を参照）。
形が `gwt 01` の行や節キーワードの行を終えるときも同じです。
その形の後ろに、コメント、ディレクティブ、
ほかの同じような形があってもかまいません。
`;` のない行では、後ろに共通文でない文が続く隠れた形も、
行をまとめて保ちません（詳しくは
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所) を参照）。
形の位置は、[規則 1](./printed-form.ja.md#1-記号の横の空白) が決めます。
Prettier も、文の後に書かれたコメントを、空白 1 つを置いてその行に残します。

[fixture: eventmodeling/hidden-forms/gwt-form-before-text-split]
[fixture: eventmodeling/hidden-forms/gwt-form-before-comment-split]
[fixture: eventmodeling/hidden-forms/gwt-two-forms-split]
[fixture: eventmodeling/hidden-forms/gwt-form-before-directive-split]
[fixture: eventmodeling/hidden-forms/gwt-form-padding-before-made-one-space]
[fixture: eventmodeling/hidden-forms/gwt-yaml-padding-before-made-one-space]
[fixture: eventmodeling/hidden-forms/gwt-form-after-opening-split]

文の途中の `%%{{x}}%%` の後の改行は、どのディレクティブの後とも同じく、
空白 1 つにします（詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照）。
`title` の前では残します（詳しくは [Frame components](#frame-components)
を参照）。
`gwt` 文の節と項目は、上で述べたとおり、それぞれの行に立ちます。
YAML のブロックは、その行を終えます。

[fixture: eventmodeling/hidden-forms/native-directive-line-break-joined]
[fixture: eventmodeling/hidden-forms/native-directive-line-break-before-title-kept]

本文境界のほかの形は、
[隠れた形の置き場所](./compatibility.ja.md#隠れた形の置き場所)
のとおりに置きます。
見出しと入れ子の本文で同じ判断を使い、
項目の移動によって次の整形で外側の開きの保護が失われないようにします。

説明ブロックが複数行にわたるとき、その `}` の後ろにある隠れた形は、
同じ行に残ります。
`eventmodeling accDescr {A`、改行、`B} %%{{native}}%%` では、
`B}` の行が 1 段下がるだけです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が置く行で、
Prettier は `x = 1; // c` のように文の後に書かれたコメントをその行に残します。

[fixture: eventmodeling/hidden-forms/native-after-description-block-end-stays-on-its-line]
[fixture: eventmodeling/hidden-forms/header-inline-gwt-item-directive]

[fixture: eventmodeling/hidden-forms/header-inline-gwt-item-yaml]

[fixture: eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed]

[fixture: eventmodeling/hidden-forms/body-directive-star-interior-moved]

[fixture: eventmodeling/hidden-forms/hidden-frame-required-gaps]

[fixture: eventmodeling/hidden-forms/hidden-optional-owners]

[fixture: eventmodeling/hidden-forms/hidden-dot-owners]

[fixture: eventmodeling/hidden-forms/hidden-data-tag-owners]

[fixture: eventmodeling/hidden-forms/hidden-gwt-clause-item-owners]

[fixture: eventmodeling/hidden-forms/hidden-next-common-keep-consumed-lf-padding]

[fixture: eventmodeling/hidden-forms/yaml-next-common-keep-consumed-lf-padding]

[fixture: eventmodeling/hidden-forms/native-later-qualifying-close-retained]

[fixture: eventmodeling/hidden-forms/fallback-percent-comment-remains-comment]

[fixture: eventmodeling/hidden-forms/adjacent-yaml-closer-source-whole]

[fixture: eventmodeling/hidden-forms/native-directive-closer-padding-dropped]

[fixture: eventmodeling/hidden-forms/no-line-feed-needed-dropped]

[fixture: eventmodeling/hidden-forms/no-spare-lf-required-before-ordinary-frame]

[fixture: eventmodeling/hidden-forms/reference-internal-hidden-owners]

[fixture: eventmodeling/hidden-forms/inline-tag-hidden-owners]

[fixture: eventmodeling/hidden-forms/gwt-required-source-and-given-hidden-gaps]

[corpus fixture: eventmodeling/detect-real-retained-secondscan]

入力（エスケープ表記）:
`"eventmodeling tf 01 evt Alpha ---\nx\n---\ntf 02 evt Beta"`

出力
([hidden-forms/body-hidden-yaml-no-visible-eol-needed-output.mmd](../tests/fixtures/eventmodeling/hidden-forms/body-hidden-yaml-no-visible-eol-needed-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha ---
x
---
tf 02 evt Beta
```

### Comments

普通の独立コメントは所属本文の段に揃え、GWT 項目間では項目の段にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
コメント行を周りの行と同じ段に置きます。
Prettier がブロックの中の行を印字する形です。
GWT の節は文の一部で、ブロックの中の行ではないので、
節の前では[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
[journey](./journey.ja.md#コメント)、[timeline](./timeline.ja.md#コメント)、
[block](./block.ja.md#コメント)、[quadrant](./quadrant.ja.md#コメント)、
[gantt](./gantt.ja.md#コメント)は、コメント行を後ろの文の段に置きます。
同じ印字行ではコメントの前の空白とタブの連なりを空白 1 つにします（ドット、
開きのバッククォート、`[[` と、同じ行の部分との間では、何も残しません）。
ただし、ヘッダー行とフレーム文の行の title と accTitle と accDescr では、
コメントの印の前の連なりが値に属するので、
そのままです（[Title](#title) を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: eventmodeling/comments/comment-lines-between-gwt-items]

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
[修飾名](#qualified-names)のドットの後ろのコメントは、
ドットに接したままにします。
1 行の 2 つの部分の間では、コメントの後ろにも空白を 1 つ置きますが、ドット、
[型タグ](#type-tags)のバッククォート、
[データの参照](#data-references)の角括弧の横では、それに接します。
行で文の前に立つコメントにも、この空白があります。
間にディレクティブがあるときや、整形が文を新しい行に移すときも同じです。
`/*right*/rf 71` は `/*right*/ rf 71`、
`/*right*/%%{init: {}}%%rf 71` は `/*right*/ %%{init: {}}%%rf 71` と印字します。
`accTitle:` か `accDescr:` の行、
またはその行のディレクティブに接するコメントも、接したまま残します。
mermaid.js はそこの空白をアクセシビリティのテキストに読み込むので、
ディレクティブの前の空白と同じく、
図の `<title>` か `<desc>` が変わります（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
`title` の行に接するコメントの前には、空白を置きます。
eventmodeling は title を描かず、
Db も持たないためです（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。

[fixture: eventmodeling/comments/slash-comment-before-frame-kept]
[fixture: eventmodeling/comments/comment-before-directive]
[fixture: eventmodeling/comments/title-touching-comment-spaced]
[fixture: eventmodeling/comments/frame-title-touching-comment-spaced]
[fixture: eventmodeling/comments/acctitle-touching-comment-kept]
[fixture: eventmodeling/comments/accdescr-touching-comment-kept]
[fixture: eventmodeling/comments/frame-acctitle-touching-comment-kept]
[fixture: eventmodeling/comments/entity-accdescr-touching-comment-kept]
[fixture: eventmodeling/comments/acctitle-directive-touching-comment-kept]
[fixture: eventmodeling/comments/acctitle-next-line-directive-comment-spaced]
[fixture: eventmodeling/comments/comment-touching-hidden-form-spaced]

これらの空白には、例外があと 2 つあります。
後ろのディレクティブに接するコメントは、そのディレクティブが行の最後でなければ、
接したままにします。
また、コメントの横の空白を足すか落とすと、
mermaid.js の行の規則が無視する `;` が変わる場合は、
そこの空白を書かれたままにします。
行をつなぐとそれが変わるために文が行を保つ場合は、
その文のコメントの横に空白があるかどうかを、書かれたままにします。
ただし、前の部分に接するコメントの前には、ほかと同じに空白を 1 つ置き、
空白の連なりは 1 つにします。
次の行に `{:#x;}` がある `tf/*a*/01 evt style` は、
`tf /*a*/01 evt style` と印字します。
[Semicolons](#semicolons) を参照してください。
文のデータの中の改行も、横にコメントもディレクティブもなければ、
ここではつなぐ改行に数えます。
後の行に `/*:#x*/{`、`a;`、`}` がある `data/*a*/style` は行を保ち、
1 行目を `data /*a*/style` と印字します。
数える改行が文にない場合、空白はほかと同じです。
次の行に `/*#x*/{a;}` がある `tf 01 evt /*style:*/Alpha` の 1 行目は、
`tf 01 evt /*style:*/ Alpha` と印字します。

[fixture: eventmodeling/comments/comment-line-rule-space-after-name]
[fixture: eventmodeling/comments/comment-line-rule-before-data-block]
[fixture: eventmodeling/comments/comment-line-rule-two-comments]
[fixture: eventmodeling/comments/comment-line-rule-around-arrow]
[fixture: eventmodeling/comments/comment-line-rule-in-type-tag]
[fixture: eventmodeling/comments/comment-line-rule-next-line]
[fixture: eventmodeling/comments/comment-line-rule-break-not-joinable-spaced]
[fixture: eventmodeling/comments/comment-line-rule-data-block-break-counted]
[fixture: eventmodeling/comments/comment-touching-directive-inside-line-kept]
[fixture: eventmodeling/comments/comment-touching-directive-at-line-end-spaced]
[fixture: eventmodeling/comments/comment-line-rule-lines-not-joined]
[fixture: eventmodeling/comments/comment-line-rule-lines-not-joined-after-dot]

同じ行の文の 2 つの部分の間では、コメントが 2 つ続くときも、
note と `data` ブロックとインラインのデータの `{` の前でも、
型タグや空のデータの後でも、この形です。
タグの開きのバッククォートの直後の行コメントは、接したままです。
`title` の区間の前では、コメントの後ろの側だけを書かれたままにし、
前の側はほかの場所と同じです。

[fixture: eventmodeling/comments/comment-two-in-a-row]
[fixture: eventmodeling/comments/comment-before-note-brace]
[fixture: eventmodeling/comments/comment-before-data-brace]
[fixture: eventmodeling/comments/comment-before-inline-data]
[fixture: eventmodeling/comments/comment-after-type-tag-line-end]
[fixture: eventmodeling/comments/line-comment-after-empty-typed-data]
[fixture: eventmodeling/comments/line-comment-after-opening-backquote]
[fixture: eventmodeling/comments/line-comment-after-opening-backquote-of-data]
[fixture: eventmodeling/comments/comment-before-title-after-name]
[fixture: eventmodeling/comments/comment-before-title-after-spaced-dot]

コメントの中にある `style`、`:`、`#` は、外の空白を書いても落としても、
行の規則の読みを変えないので、空白はほかと同じです。
ドットの後ろのコメントの後で行が終わる場合は、コメントの前に空白があれば、
空白 1 つにします。

[fixture: eventmodeling/comments/comment-holding-line-rule-marks]
[fixture: eventmodeling/comments/comment-after-dot-before-next-line]

コメントの前にある幅のある空白、U+2028、U+2029 は、空白 1 つにします（ドット、
開きのバッククォート、`[[` と、同じ行の部分との間では、何も残しません）。
ただし、ヘッダー行とフレーム文の行の title、accTitle、accDescr では、
値に属するので、書かれたまま残します（[Title](#title) を参照）。
これらの値以外では、
[native hidden とコメント](../../spec/docs/diagrams/eventmodeling.ja.md#native-hidden-とコメント)
にあるように、mermaid.js の字句解析器は、
コメントの前の幅のある空白を単位間の空白として読みます。
幅のある空白は、U+000B、U+000C、U+00A0、U+1680、U+2000 から U+200A、U+202F、
U+205F、U+3000、U+FEFF のどれかです。
そのすべてが、フレーム文の後ろでテキストが終わるときの行を持ち、ほかの場所には、
ノーブレークスペース、U+3000、U+2028、U+2029 の行があります。
ほかの場所は、コメントに文が続くとき、ヘッダー行、GWT のヘッダー、GWT の項目、
節のキーワード、data の宣言、note の宣言、entity の宣言、data の参照、
行内の本体、ソースの参照、ブロックの閉じ括弧の後ろです。
mermaid.js は、フレーム文の後ろでテキストが終わるときのコメントの前の U+0085、
U+180E、U+200B を字句解析のエラーで拒否するので、そこではパーサーも拒否します。
これらの値の外で、フレーム文の後では、
後ろに別の文が続くときもテキストが終わるときも、`%%` の前の空白 1 つは、
見えない U+2028 や U+2029 の代わりに、テキストの中に普通の隙間を示します。

[test: U+2028 before a `%%` comment after a statement of an eventmodeling diagram]

単位を行に分けるとき、
間の行内のコメントはディレクティブと同じく次の単位へ付けます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が置く位置で、
Prettier は `a(); /* c */ b();` を、`a();` と、
次の行の `/* c */ b();` にします。
印、内容、ブロックコメントの継続列を保ちます。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
その行の終わりの空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有の `//` と `%%` は LS・PS を越えて物理 LF まで読みます。
data ブロック、note、`accDescr` ブロック、スラッシュのブロックコメント、
隠れた形の内部の `%%` のコメント行は、そのテキストの一部です。
`data` ブロック内の列は、
[データブロック](#data-blocks) の本文の余白の変更を除いて保ちます。
フレームが読む `data` ブロックでは、第 1 列のコメントに見える行を字下げすると、
対象にする版の一部で図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
note と、フレームが読まない `data` ブロックの中では、
周りの行と一緒に列が動きます（[Data blocks](#data-blocks) を参照）。
`accDescr` ブロック内の列も、
周りの行と一緒に動きます（[Description blocks](#description-blocks) を参照）。
スラッシュのブロックコメントや隠れた形の内部の列は、書かれたまま残します。
メタデータや必須の `title` の境界を優先します。
`entity/*anchor*/title` では、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与える形、
コメントの両側に空白 1 つを置いた `entity /*anchor*/ title` を、
対象にするどの版でも拒否するため、コメントを `title` に接したまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
検出が拒否するため、スラッシュのコメントを見出し前へ移しません。
見出しの前のコメント行は第 1 列に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: eventmodeling/comments/comment-text-as-written]
[fixture: eventmodeling/comments/inline-gap-run-and-touching]
[test: an em space before a `//` comment after a statement of an eventmodeling diagram]
[test: a sequence diagram keeps U+2029 before a comment that a statement follows as written]
[test: a sequence diagram puts a comment after U+2028 at the end of the text on a line of its own]
[test: a timeline keeps U+2029 before a comment after its header that a statement follows as written]
[test: a timeline puts a comment after its header and U+2028 at the end of the text on a line of its own]
[test: a user journey keeps U+2029 before a comment after its header that a statement follows as written]
[test: a user journey puts a comment after its header and U+2028 at the end of the text on a line of its own]
[test: a user journey prints a no-break space before a comment after its header as one space]
[test: a timeline prints U+3000 before a comment after its header as one space]
[test: a user journey prints a run before a comment after its title as one space]
[test: a timeline prints a run before a comment after its title as one space]
[test: a sequence diagram prints a run before a comment after its title as one space]
[fixture: eventmodeling/comments/standalone-native-comments]
[test: a no-break space before a `%%` comment after a statement of an eventmodeling diagram]
[test: U+3000 before a `//` comment after a statement of an eventmodeling diagram]
[test: U+2028 before a slash comment after a statement of an eventmodeling diagram]
[test: U+2029 before a `%%` comment after a statement of an eventmodeling diagram]
[test: a no-break space before a comment that a statement follows, after a statement of an eventmodeling diagram]
[test: U+2028 before a comment that a statement follows, after a statement of an eventmodeling diagram]
[test: U+2029 before a comment that a statement follows, after a statement of an eventmodeling diagram]
[test: U+3000 before a comment that a statement follows, after a statement of an eventmodeling diagram]
[test: U+000B before a comment after a statement of an eventmodeling diagram]
[test: U+000C before a comment after a statement of an eventmodeling diagram]
[test: U+1680 before a comment after a statement of an eventmodeling diagram]
[test: U+2000 before a comment after a statement of an eventmodeling diagram]
[test: U+2001 before a comment after a statement of an eventmodeling diagram]
[test: U+2002 before a comment after a statement of an eventmodeling diagram]
[test: U+2003 before a comment after a statement of an eventmodeling diagram]
[test: U+2004 before a comment after a statement of an eventmodeling diagram]
[test: U+2005 before a comment after a statement of an eventmodeling diagram]
[test: U+2006 before a comment after a statement of an eventmodeling diagram]
[test: U+2007 before a comment after a statement of an eventmodeling diagram]
[test: U+2008 before a comment after a statement of an eventmodeling diagram]
[test: U+2009 before a comment after a statement of an eventmodeling diagram]
[test: U+200A before a comment after a statement of an eventmodeling diagram]
[test: U+202F before a comment after a statement of an eventmodeling diagram]
[test: U+205F before a comment after a statement of an eventmodeling diagram]
[test: U+FEFF before a comment after a statement of an eventmodeling diagram]
[test: a no-break space before a comment after an entity declaration of an eventmodeling diagram]
[test: U+3000 before a comment after an entity declaration of an eventmodeling diagram]
[test: U+2028 before a comment after an entity declaration of an eventmodeling diagram]
[test: U+2029 before a comment after an entity declaration of an eventmodeling diagram]
[test: a no-break space before a comment after a clause keyword of an eventmodeling diagram]
[test: U+3000 before a comment after a clause keyword of an eventmodeling diagram]
[test: U+2028 before a comment after a clause keyword of an eventmodeling diagram]
[test: U+2029 before a comment after a clause keyword of an eventmodeling diagram]
[test: a no-break space before a comment after the closing brace of a block of an eventmodeling diagram]
[test: U+3000 before a comment after the closing brace of a block of an eventmodeling diagram]
[test: U+2028 before a comment after the closing brace of a block of an eventmodeling diagram]
[test: U+2029 before a comment after the closing brace of a block of an eventmodeling diagram]
[test: a no-break space before a comment after the header of an eventmodeling diagram]
[test: U+3000 before a comment after the header of an eventmodeling diagram]
[test: U+2028 before a comment after the header of an eventmodeling diagram]
[test: U+2029 before a comment after the header of an eventmodeling diagram]
[test: a no-break space before a comment after a GWT header of an eventmodeling diagram]
[test: U+3000 before a comment after a GWT header of an eventmodeling diagram]
[test: U+2028 before a comment after a GWT header of an eventmodeling diagram]
[test: U+2029 before a comment after a GWT header of an eventmodeling diagram]
[test: a no-break space before a comment after a GWT item of an eventmodeling diagram]
[test: U+3000 before a comment after a GWT item of an eventmodeling diagram]
[test: U+2028 before a comment after a GWT item of an eventmodeling diagram]
[test: U+2029 before a comment after a GWT item of an eventmodeling diagram]
[test: a no-break space before a comment after a data declaration of an eventmodeling diagram]
[test: U+3000 before a comment after a data declaration of an eventmodeling diagram]
[test: U+2028 before a comment after a data declaration of an eventmodeling diagram]
[test: U+2029 before a comment after a data declaration of an eventmodeling diagram]
[test: a no-break space before a comment after a note declaration of an eventmodeling diagram]
[test: U+3000 before a comment after a note declaration of an eventmodeling diagram]
[test: U+2028 before a comment after a note declaration of an eventmodeling diagram]
[test: U+2029 before a comment after a note declaration of an eventmodeling diagram]
[test: a no-break space before a comment after a data reference of an eventmodeling diagram]
[test: U+3000 before a comment after a data reference of an eventmodeling diagram]
[test: U+2028 before a comment after a data reference of an eventmodeling diagram]
[test: U+2029 before a comment after a data reference of an eventmodeling diagram]
[test: a no-break space before a comment after an inline body of an eventmodeling diagram]
[test: U+3000 before a comment after an inline body of an eventmodeling diagram]
[test: U+2028 before a comment after an inline body of an eventmodeling diagram]
[test: U+2029 before a comment after an inline body of an eventmodeling diagram]
[test: a no-break space before a comment after a source reference of an eventmodeling diagram]
[test: U+3000 before a comment after a source reference of an eventmodeling diagram]
[test: U+2028 before a comment after a source reference of an eventmodeling diagram]
[test: U+2029 before a comment after a source reference of an eventmodeling diagram]
[test: a no-break space before a comment after a message of a sequence diagram]
[test: U+3000 before a comment after a message of a sequence diagram]
[test: U+2028 before a comment that a statement follows, after a message of a sequence diagram]
[test: U+2029 before a comment at the end of the text, after a message of a sequence diagram]
[test: a no-break space before a comment after the header of a timeline]
[test: U+2028 before a comment that a statement follows, after the header of a timeline]
[test: U+2029 before a comment at the end of the text, after the header of a timeline]
[test: U+3000 before a comment after the header of a user journey]
[test: U+2028 before a comment that a statement follows, after the header of a user journey]
[test: U+2029 before a comment at the end of the text, after the header of a user journey]

[fixture: eventmodeling/comments/inline-comments-keep-contact]

[fixture: eventmodeling/comments/native-percent-and-bare-percent]

[test: eventmodeling/comments/native-line-comment-ls-stays-content]

[fixture: eventmodeling/comments/slash-comment-before-title-identifier]

[fixture: eventmodeling/comments/do-not-move-slash-comment-before-header]

[fixture: eventmodeling/comments/comment-line-before-header-indented]
[fixture: eventmodeling/comments/comment-line-before-header-tab]
[fixture: eventmodeling/comments/comment-lines-before-header-several]
[fixture: eventmodeling/comments/comment-line-before-header-after-frontmatter]

[test: eventmodeling/comments/comment-after-ls-gap-ends-at-lf]

[fixture: eventmodeling/comments/comment-looking-line-inside-data-block-kept]

[fixture: eventmodeling/comments/comment-looking-line-inside-note-block]

[fixture: eventmodeling/comments/comment-looking-line-inside-accdescr-block-kept]

[fixture: eventmodeling/comments/comment-line-inside-slash-block-comment-kept]

[fixture: eventmodeling/comments/comment-looking-line-inside-hidden-yaml-kept]

[corpus fixture: eventmodeling/comment-line-directive-in-data]

[corpus fixture: eventmodeling/comment-line-ignored-semicolon-in-data]

[corpus fixture: eventmodeling/comment-line-entity-in-data]

[corpus fixture: eventmodeling/comment-line-line-separator]

[corpus fixture: eventmodeling/comment-line-paragraph-separator]

[corpus fixture: eventmodeling/comment-line-directive]

[test: eventmodeling/comments/ps-native-line-comment-remains-owned]

[fixture: eventmodeling/comments/mixed-directive-order]

[fixture: eventmodeling/comments/split-statements-block]

[fixture: eventmodeling/comments/inline-percent-before-next-statement]

入力（エスケープ表記）: `"eventmodeling\ntf 01 evt A /*c*/ tf 02 evt B\n"`

出力
([comments/split-statements-block-output.mmd](../tests/fixtures/eventmodeling/comments/split-statements-block-output.mmd)):

```mmd
eventmodeling
tf 01 evt A
/*c*/ tf 02 evt B
```

### Default size branches

Eventmodeling の Db は、
原文が `maxTextSize` （既定は UTF-16 コード単位で
50000）を超えるときにコメント行を除くので、超えないときはコメント行を残します。
この点で flowchart と異なります。
agentflow も同じ上限を持ちます（詳しくは、
[既定のサイズによる分岐](./agentflow.ja.md#default-size-branches) を参照）。
フロントマター、その後ろの空白だけの行、ディレクティブを除いた後で測り、
CRLF は 1 単位、サロゲートペアは 2 単位と数えます。

[fixture: default-size-branches/size-frontmatter-not-counted]
[fixture: default-size-branches/size-frontmatter-trivia-not-counted]
[fixture: default-size-branches/size-directive-not-counted]
[fixture: default-size-branches/size-utf16-surrogate]

50000 以上のときは、図のテキスト全体とその終わりを保ちます。
書かれたまま残すテキストでは、綴りも変えません。
長い綴りにすると、上限を超えるためです。
`tf 01` にすると 50000 に届くテキストでは、`tf 1` のまま残します。

[fixture: default-size-branches/size-preserving-to-fallback-unsafe]
[fixture: default-size-branches/size-at-limit-indented-comment-looking-line]
[fixture: default-size-branches/size-below-planned-number-kept]

それ未満のときは、印字する計画の長さも 50000 未満に収まる場合だけ、
通常の整形を行い、そうでなければ図のテキスト全体とその終わりを保ちます。

[fixture: default-size-branches/size-below-planned-crossing]
[fixture: default-size-branches/size-below-planned-crossing-indented-comment-looking-line]
[fixture: default-size-branches/size-below-planned-fits-indented-comment-looking-line]

字下げや末尾の改行で上限を越えることを防ぎます。
フレームが読む data の本文にコメント行があるときは、
上限を越えると対象にする版の一部で図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
50000 単位でも 49999 単位でも、
後ろの行（コメント行を含む）が 1 つ以上の空白の内側にある data
本文の最初の行を字下げすると、対象にする版の 1 つが別のテキスト、構造、
形状を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
境界そのものはコーパスが、CRLF、行の中のディレクティブ、
フロントマターの場合も含めて確かめます。

[corpus fixture: eventmodeling/comment-default-size-equal]
[corpus fixture: eventmodeling/comment-default-size-above]
[corpus fixture: eventmodeling/comment-default-size-equal-crlf]
[corpus fixture: eventmodeling/comment-default-size-above-crlf]
[corpus fixture: eventmodeling/comment-default-size-equal-inline-directive]
[corpus fixture: eventmodeling/comment-default-size-above-inline-directive]
[corpus fixture: eventmodeling/comment-default-size-equal-frontmatter]
[corpus fixture: eventmodeling/comment-default-size-above-frontmatter]
[corpus fixture: eventmodeling/frontmatter-extra-trivia-below]
[corpus fixture: eventmodeling/frontmatter-extra-trivia-boundary]
[corpus fixture: eventmodeling/frontmatter-extra-trivia-above]
[corpus fixture: eventmodeling/frontmatter-extra-whitespace-line-boundary]

### Global directives

共有ディレクティブ配置を使います。
同じ印字行のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`tf 01 evt Alpha %%{wrap}%% rf 02 cmd Beta` の `%%{wrap}%%` は、
`tf 01 evt Alpha` と `rf 02 cmd Beta` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture:
eventmodeling/global-directives/directive-follows-split-next-statement]

[fixture: eventmodeling/global-directives/split-with-unclosed-word-directive]
[fixture: eventmodeling/global-directives/directive-follows-split-next-gwt-item]
[fixture: eventmodeling/global-directives/directive-follows-split-clause]
[fixture: eventmodeling/global-directives/split-after-empty-description]

内容、順序、複数行の内部、値の中の位置、未完のディレクティブの中身を保ちます。
独立した開始は所属本文の段に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの行を周りの行と同じ段に置きます。
Prettier は、ブロックの中の行を、何を持つ行でも同じ段に印字するためです。
GWT の節の前では、節が文の一部で、ブロックの中の行ではないので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
[journey](./journey.ja.md#ディレクティブ)は、自分の行にあるディレクティブを、
後ろの文の段に置きます。
共通文の境界は普通の空白規則でなく原文隙間全体を保ちます。
除去されるディレクティブ自体は必要な空白の代わりになりません。

[fixture: eventmodeling/global-directives/directive-lines-between-gwt-items]

閉じていないディレクティブは、引数の後の空白を、改行も含めて取ります。
そのため次の行はその行に続き、その行は書かれたまま印字します（詳しくは、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照）。
複数行の description block の `}` の後にそのディレクティブがあるときも同じで、
`accDescr {alpha`、改行、`beta} %%{wrap foo`、改行、` tf 23 evt End` は、
`tf` の前の空白も含めて、そのまま残ります。
落とすのは、語の引数の後の行末の空白だけです。

[fixture:
eventmodeling/global-directives/description-block-end-line-with-unclosed-directive-kept]
[fixture: eventmodeling/global-directives/directive-same-line-contacts]

[fixture: eventmodeling/global-directives/directive-in-value-exact]

[fixture:
eventmodeling/global-directives/directive-creates-comment-mark-keep-source]

[fixture: eventmodeling/global-directives/unfinished-free-text-eof]

[fixture:
eventmodeling/global-directives/standalone-directive-before-normal-frame]

入力（エスケープ表記）:
`"eventmodeling tf%%{wrap}%% 01 evt Alpha%%{wrap}%%->>%%{wrap}%%02"`

出力
([global-directives/directive-same-line-contacts-output.mmd](../tests/fixtures/eventmodeling/global-directives/directive-same-line-contacts-output.mmd)):

```mmd
eventmodeling
tf %%{wrap}%% 01 evt Alpha %%{wrap}%% ->> %%{wrap}%% 02
```

### Semicolons

書かれたセミコロンをすべて残します。
例外は、[`;` を含む行](./compatibility.ja.md#-を含む行)が消すと述べる、
`}` の後ろのセミコロンだけです。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
つなげてよい改行、
つまり横にコメントもディレクティブもない改行（データの中の改行を含む）か、
行を終えるディレクティブの後の改行を持つ複数行の文で、
行を空白 1 つか何も挟まずにつなぐと、行の規則が無視する `;` が変わりうる場合は、
各区間の頭から最後の保つ `;` までを、書かれたまま残します。
そのような改行がない文を含む、それ以外の複数行の文は、
1 行の文と同じように整形します。
`tf 01 evt /*style:*/` と次の行の `/*#x;*/ Alpha` は、コメントが改行を保つので、
2 行目を 1 段深くします。
行の規則が無視する `;` は mermaid.js が除くため、
その両側のトークンが接していれば 1 つのトークンになります。
`;` の後の隙間は空白の有無を保ち、`/*style:#x*/;title` は書かれたまま残します。
`/*style:#x*/ title` は拒否されるためです。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/ignored-semicolon-touches-next-atom]
[fixture: semicolons/no-stretch-formatted]
[fixture: semicolons/protected-gwt-title-hidden-gap-remains-zero]
[fixture: long-lines/later-line-after-a-comment-holding-the-semicolon-indented]
[fixture: long-lines/later-line-written-deeper-holding-a-semicolon-indented]
[fixture: long-lines/later-line-after-a-semicolon-comment-line-indented]
[fixture: long-lines/later-line-of-a-joinable-semicolon-statement-kept]

`;` を持つ説明ブロックも [Description blocks](#description-blocks) の形です。
最初の保護された本文行は所属の段に揃え、内容と後続列は書かれたままです。
`eventmodeling gwt 01 given evt %%{{native}}%%` と改行の後の `title` は、
第 1 列に残します。
対象にする版の mermaid.js のすべてが、
2 つの空白で字下げした形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
必須の識別子と共通値の空白は構造上の字下げより優先します。
`eventmodeling data D {`、`x`、
`}` の後の ` accDescr: style:#x;` の先頭の空白は、残します。
対象にする版の mermaid.js のすべてが、その空白のない形を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
文法上のセミコロンがないため `verbatimStyleLines` は `false` です。
`style` や `classDef` だけでは行全体を固定しません。

閉じたディレクティブの外にあって残る `;` を含む行は、文の間で分けます。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)でまとめて残す行は除きます。
`tf 01 evt Alpha "style:#x" ;rf 02 cmd Beta` は 2 行に印字し、
`;` は 1 行目の終わりに置きます。
`accDescr {x`、改行、`y;} tf 17 evt End` は、
`tf 17 evt End` を自分の行に印字します。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: eventmodeling/semicolons/description-block-end-line-splits-next-statement]
[fixture: eventmodeling/semicolons/dropped-ignored-semicolon-after-inline-data-splits-line]
[fixture: eventmodeling/semicolons/native-gwt-value]

[fixture: eventmodeling/semicolons/native-frame-value]

[fixture: eventmodeling/semicolons/selected-external-semicolon-preserved]

[fixture: eventmodeling/semicolons/semicolon-inside-inline-data-protected]

[fixture: eventmodeling/semicolons/two-semicolons-removing-selected-changes-db]

[fixture: eventmodeling/semicolons/no-grammar-semicolon-style-word-line-formats]

[fixture: eventmodeling/semicolons/gwt-block-comment-semicolon-split]

[fixture: eventmodeling/semicolons/metadata-across-selected-semicolon-gap-exact]

[fixture: eventmodeling/semicolons/selected-semicolon-exposes-native-lf]

[fixture: eventmodeling/semicolons/classdef-trigger-inline-unchanged]

[fixture: eventmodeling/semicolons/protected-metadata-prefix-is-value-whitespace]

[fixture: eventmodeling/semicolons/protected-gwt-title-hidden-gap-remains-zero]

[fixture: eventmodeling/semicolons/prefix-crosses-clause-header]

[fixture: eventmodeling/semicolons/two-hidden-clause-prefixes]

入力（エスケープ表記）:
`"eventmodeling tf 01 evt Alpha \"style:#x\" ;rf 02 cmd Beta"`

出力
([semicolons/selected-external-semicolon-preserved-output.mmd](../tests/fixtures/eventmodeling/semicolons/selected-external-semicolon-preserved-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha "style:#x";
rf 02 cmd Beta
```

### Blank lines

文・項目間の普通の ASCII 空行は最大 1 行、文書・本文の端は削除します。
空行と、空白とタブだけの行には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
[flowchart](./flowchart.ja.md#空行)、[sequence](./sequence.ja.md#空行)、
[gantt](./gantt.ja.md#空行)、[journey](./journey.ja.md#空行)は、
空行の連なりを空行 1 行にし、本文の初めと終わりの空行を除きます。
Prettier がコードに行うのと同じです。
普通の空白だけの行は空にします。
data の内部は [データブロック](#data-blocks) の規則に従います。
説明ブロックは [Description blocks](#description-blocks) に従います。
隠れた形、ディレクティブの内部、保持する前置部分、
共通文の消費 LF 境界は原文どおりです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: eventmodeling/blank-lines/ordinary-blanks-bounded]

[fixture: eventmodeling/blank-lines/gwt-blanks-bounded]

[fixture: eventmodeling/blank-lines/block-blank-contents-retained]

[fixture: eventmodeling/blank-lines/hidden-spare-blank-before-normal-frame-collapse]

[fixture: eventmodeling/blank-lines/description-empty-ends-same-line-common-no-split]

入力（エスケープ表記）:
`"\n\neventmodeling\n\n\ntf 01 evt Alpha\n\n \t\n\nrf 02 cmd Beta\n\n"`

出力
([blank-lines/ordinary-blanks-bounded-output.mmd](../tests/fixtures/eventmodeling/blank-lines/ordinary-blanks-bounded-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha

rf 02 cmd Beta
```

### Trailing whitespace

見出しや構造部品の後の、害のない外側の ASCII 空白だけを削ります。
空白とタブに、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、JavaScript、CSS、YAML で、行末に空白を印字しません。
[requirement](./requirement.ja.md#トークンの間の空白) と
[radar](./radar.ja.md#trailing-whitespace)も、行末の空白を落とします。
物理行ごとの両端の空白の除去ではなく所有ノードで判断します。
メタデータの値と前置部分、
フレームが読む `data` の内部（許容した余白の変更を除く）、ディレクティブの末尾、
隠れた形・data の閉じの境界、保護区間は、書かれたまま保ち、
コメントは [Comments](#comments) に従います。

[fixture: eventmodeling/trailing-whitespace/harmless-trailing-structure]

[fixture: eventmodeling/trailing-whitespace/metadata-trailing-whitespace-retained]

[fixture: eventmodeling/trailing-whitespace/metadata-trailing-whitespace-removal-changes]

入力（エスケープ表記）:
`"eventmodeling \t\ntf 01 evt Alpha \t\nentity Shop.Buy \t"`

出力
([trailing-whitespace/harmless-trailing-structure-output.mmd](../tests/fixtures/eventmodeling/trailing-whitespace/harmless-trailing-structure-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha
entity Shop.Buy
```

### Long lines

`printWidth` では折り返しません。
普通の空白だけの部品間改行は空白規則に従い、
注釈類の継続行は構造上の段を保ちます。
コメントやディレクティブの隣の改行は残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
文の後続の行と、その間のコメントやディレクティブの行は、
文より 1 段深く置きます。
`{` が後の行にあるブロックを閉じる `}` は、文の段に置きます。
後続の行の列は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所) が与えます。
文の列に置くと、その行は別の文に読めますが、
mermaid.js は上の文の一部として読みます。
字下げした `data` と `note` の閉じ波括弧は拒否されるため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の eventmodeling の形では、
この `}` を文と同じ第 1
列に置きます（[Data blocks](./eventmodeling.ja.md#data-blocks)を参照）。
ほかの規則が書かれたまま残す後続の行は、動かしません。
次の行がそれです。

- 値や隠れた形の中の行です。
  中身は下のとおり保ちます。
- 隠れた形の後の行です。
  改行と字下げは書かれたまま残します（[Hidden forms](#hidden-forms)を参照）。
  ただし、GWT の節か項目を始める行は、ディレクティブの後でも、
  決まった GWT の配置に動きます。
  文の途中の `%%{{x}}%%` が終えるほかの行は、空白 1 つでつなぎます。
- 複数行のディレクティブの中の行です。
  詳しくは [Global directives](#global-directives) を参照してください。
- 閉じておらず、引数の後の改行を取り込むディレクティブを持つ文の行と、
  そのディレクティブが文に結ぶ行です。
  結ばれた行は、その上の文とともに書かれたまま印字します。
  詳しくは [Global directives](#global-directives) を参照してください。
- ブロックコメントが続く行です（[Comments](#comments)を参照）。
- 行の規則が無視する `;` を持つ文で、
  同じ行でその `;` の後に U+2028 か U+2029 があるか、
  その `;` の前に空白やディレクティブだけを挟んで別の `;` があるものの行です。
  そのような文は書かれたまま印字します。
  詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
  を参照してください。
- [Semicolons](#semicolons) が区間を書かれたまま残す文で、
  U+2028 や U+2029 があればそれより前に、なければ行のどこかに `;` を含む行です。
  区間は、頭から最後の保つ `;` までです。

構造上の分割を加えるのは決定済みの GWT 節・項目配置です。
値、隠れた形、メタデータ、保護境界の内容は、
[データブロック](#data-blocks) の限定的な本文の余白の変更と、
同じ節が何も描かない本文に与える形、
[Description blocks](#description-blocks) の空白、
[Title](#title) が定める `title` と `accDescr:` の行の連なり、
[Accessibility lines](#accessibility-lines) が定める、
見出しや説明ブロックと同じ行で続く `accTitle` や `accDescr`
の前の空白を除いて保ちます。
幅に依存する選択を避けて字句境界を明示し、行内の data に禁止 LF を足しません。

[fixture: eventmodeling/long-lines/long-structural-line-no-wrap]
[fixture: eventmodeling/long-lines/break-next-to-comment]
[fixture: eventmodeling/long-lines/break-next-to-directive]
[fixture: eventmodeling/long-lines/break-next-to-percent-comment]
[fixture: eventmodeling/comments/block-opener-on-a-later-line-after-a-comment-line]

[fixture: eventmodeling/description-blocks/description-opener-newlines-joined]
[fixture: eventmodeling/hidden-forms/hidden-frame-required-gaps]
[fixture: eventmodeling/hidden-forms/header-inline-gwt-item-directive]
[fixture: eventmodeling/hidden-forms/hidden-optional-owners]
[fixture: eventmodeling/hidden-forms/gwt-required-source-and-given-hidden-gaps]
[fixture: eventmodeling/hidden-forms/hidden-gwt-clause-item-owners]
[fixture: eventmodeling/declarations-and-notes/entity-slash-comment-over-lines]
[fixture: eventmodeling/long-lines/later-line-of-a-joinable-semicolon-statement-kept]
[fixture: eventmodeling/long-lines/later-line-after-a-directive-of-a-semicolon-statement-kept]
[test: a later line after a `%%` comment after U+2028 inside a statement of an eventmodeling diagram stands one level deeper]
[test: a later line after a comment, before U+2028, in an eventmodeling statement with `style:` and a `;` on lines of their own stands one level deeper]
[fixture:
eventmodeling/declarations-and-notes/header-inline-multiline-directive]
[fixture:
eventmodeling/global-directives/description-block-end-line-with-unclosed-directive-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-an-unclosed-directive-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-a-closed-directive-deeper]
[fixture:
eventmodeling/long-lines/later-lines-before-an-unclosed-directive-and-a-semicolon-deeper]
[fixture: eventmodeling/long-lines/later-lines-of-a-statement-with-adjacent-semicolons-kept]
[fixture: eventmodeling/long-lines/later-lines-of-a-statement-with-spaced-semicolons-kept]
[fixture:
eventmodeling/long-lines/later-lines-of-a-statement-with-a-directive-between-semicolons-kept]
[fixture: eventmodeling/long-lines/later-lines-of-a-statement-with-semicolons-apart-deeper]
[test: a line of an eventmodeling statement that joining could change, before U+2028, stays where it is written]
[test: an eventmodeling statement with a `;` that the line rule ignores and U+2028 after it is printed as written]
[test: an eventmodeling statement with a `;` that the line rule ignores and U+2029 after it is printed as written]
[test: a later line after a comment, whose `;` comes before U+2028, stands one level deeper in an eventmodeling statement]
[test: a later line after a comment, whose `;` comes before U+2029, stands one level deeper in an eventmodeling statement]

[fixture: eventmodeling/long-lines/safe-structural-wrapping-alternate]

[fixture: eventmodeling/long-lines/inline-value-wrapping-rejects]

入力（エスケープ表記）:
`"eventmodeling tf 001 evt VeryLongNamespace.VeryLongEventName ->> 002 ->> 003 ->> 004 [[LongDataName]] \u0060text\u0060 {a very long authored payload}"`

出力
([long-lines/long-structural-line-no-wrap-output.mmd](../tests/fixtures/eventmodeling/long-lines/long-structural-line-no-wrap-output.mmd)):

```mmd
eventmodeling
tf 01 evt VeryLongNamespace.VeryLongEventName ->> 02 ->> 03 ->> 04 [[LongDataName]] `text` {a very long authored payload}
```

### Quotes

印字処理は引用符を付けたり外したりしません。
名前には引用符で囲む形がなく、`tf 01 evt "Alpha"` は、
対象にするどの版でも拒否されます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
フレームのデータの本文（行内の波括弧の中か、
`data` 宣言のブロック内）の引用符は、除くと図が変わるので残します。
タイトルの引用符は、書かれたまま残します。
mermaid.js はタイトルを行の終わりまで読むので、引用符はタイトルの文字で、
[規則 3](./printed-form.ja.md#3-綴り)は、文字を書かれたまま残します。
アクセシビリティの値の引用符は、
除くとアクセシビリティのテキストが変わるので残します。

[fixture: quotes/quotes-as-written]

入力
([quotes/quotes-as-written-input.mmd](../tests/fixtures/eventmodeling/quotes/quotes-as-written-input.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha {"x"}
tf 02 evt Beta {x}
tf 03 evt Gamma [[D]]
data D {
  "y"
}
```

出力
([quotes/quotes-as-written-output.mmd](../tests/fixtures/eventmodeling/quotes/quotes-as-written-output.mmd)):

```mmd
eventmodeling
tf 01 evt Alpha {"x"}
tf 02 evt Beta {x}
tf 03 evt Gamma [[D]]
data D {
  "y"
}
```

### Frontmatter yaml

安全な本物の先頭フロントマターだけに共有 YAML 整形処理を使います。
壊れた YAML、HTML 引用符の危険、
囲みを作る本文は既存保護条件により原文を保ちます。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
YAML の入れ子は幅 0 でも正の最小字下げを使います。
理由は[フロントマター](./compatibility.ja.md#フロントマター)にあります。
`textBeforeHeader` があれば見出しまでの前置部分を保ちます。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
図固有の YAML や `DIRECTIVE` を本物のフロントマター・設定へ昇格させると、
受理が変わる場合があるためです。

[fixture: eventmodeling/frontmatter-yaml/safe-real-yaml]

[fixture: eventmodeling/frontmatter-yaml/positive-minimum-yaml-indent]

[fixture: eventmodeling/frontmatter-yaml/retained-prefix-whole]

[fixture: eventmodeling/frontmatter-yaml/real-plus-retained-plus-second-scan]

[fixture: eventmodeling/frontmatter-yaml/html-frontmatter-guard-unchanged]

[fixture: eventmodeling/frontmatter-yaml/delimiter-padding]

[fixture: eventmodeling/frontmatter-yaml/indented-fences]

入力（エスケープ表記）:
`"---\ntitle: 'YamlTitle'\nconfig: {eventmodeling: {padding: 12}}\n---\neventmodeling tf 01 evt Alpha"`

出力
([frontmatter-yaml/safe-real-yaml-output.mmd](../tests/fixtures/eventmodeling/frontmatter-yaml/safe-real-yaml-output.mmd)):

```mmd
---
title: "YamlTitle"
config: { eventmodeling: { padding: 12 } }
---
eventmodeling
tf 01 evt Alpha
```

### Line terminators and unicode

共有埋め込み先方針に従い、CR・CRLF は LF として読み、
値や隠れた形の内部も設定の `endOfLine` で出力します。
Prettier はプラグインがテキストを読む前にそれらを変換し、
mermaid.js は `\r\n` と単独の `\r` を `\n` と同じ改行として読むので、
Db は変わりません。
詳しくは [行末](./compatibility.ja.md#行末) を参照してください。
普通の図固有の Unicode 隙間は部品の規則で整えます。
共通値と行コメントの LS・PS は保ちます。
data ブロックの `}` の後ろでは、
空白やタブと同じく残しません（詳しくは [Data boundaries](#data-boundaries)）。
Unicode の値の端の空白も除きません。
eventmodeling 図の `accTitle:` の行末の NBSP（U+00A0）は、書かれたまま残します。
NBSP（U+00A0）を空白に置き換えても、消しても、
対象にするどの版でも図のアクセシブルな名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
Prettier の先頭 BOM の扱いは既存の制限に従います。

[test: eventmodeling/line-terminators-and-unicode/cr-block-and-description-to-lf]
[test: eventmodeling: a no-break space at the end of an accTitle line]

[test: eventmodeling/line-terminators-and-unicode/crlf-block-and-common-to-lf]

[test: eventmodeling/line-terminators-and-unicode/configured-crlf-output]

[test: eventmodeling/line-terminators-and-unicode/configured-cr-output-hidden]

[test: eventmodeling/line-terminators-and-unicode/ls-ps-native-whitespace-safe-ordinary-components]

[test: eventmodeling/line-terminators-and-unicode/ls-ps-description-value-kept]

[test: eventmodeling/line-terminators-and-unicode/block-ls-boundary-becomes-line-feed]

[test: eventmodeling/line-terminators-and-unicode/common-unicode-edges-kept]

[test: eventmodeling/line-terminators-and-unicode/leading-bom-host]

[corpus fixture: eventmodeling/lex-block-close-ps-boundary]

[corpus fixture: eventmodeling/line-inline-ls]

[corpus fixture: eventmodeling/line-inline-ps]

### Source order

未使用のモデルの実体・data、note、GWT、型タグ、重複する参照元、後続の同名 data、
上書きされた共通文、参照と併記した行内の data も含め、全出現を原順に保ちます。
変えるのは許容した本文余白も含む、決定済みの配置だけです。
比較 Db が等しいままでも重複は削除せず、
data の並べ替えは最初の検索結果を変える場合があります。

[fixture: eventmodeling/source-order/all-occurrences-retained]

[fixture: eventmodeling/source-order/deduplicating-source-db-equal-but-not-permitted]

[fixture: eventmodeling/source-order/reordering-duplicate-data-changes-first-lookup]

[fixture: eventmodeling/source-order/unread-model-note-gwt-retained-not-raw-line-lock]

[fixture: eventmodeling/title/overwritten-occurrences]

[corpus fixture: eventmodeling/common-repeat-empty]

[corpus fixture: eventmodeling/common-description-repeat]

入力（エスケープ表記）:
`"eventmodeling entity Shop.Alpha entity Shop.Alpha note 99 {\nunused\n}\ngwt 99 given evt Alpha then cmd Beta tf 01 evt Alpha ->> 02 ->> 02 [[D]] {unused} data D {\nfirst\n}\ndata D {\nsecond\n}\ndata Unused {\nx\n}\n"`

出力
([source-order/all-occurrences-retained-output.mmd](../tests/fixtures/eventmodeling/source-order/all-occurrences-retained-output.mmd)):

```mmd
eventmodeling
entity Shop.Alpha
entity Shop.Alpha
note 99 {
  unused
}
gwt 99
  given
    evt Alpha
  then
    cmd Beta
tf 01 evt Alpha ->> 02 ->> 02 [[D]] {unused}
data D {
  first
}
data D {
  second
}
data Unused {
  x
}
```

### Final newline

普通の受理入力は設定の改行 1 個で終え、末尾の普通の空行列を削除します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
[pie](./pie.ja.md#final-newline)、[packet](./packet.ja.md#final-newline)、
[kanban](./kanban.ja.md#末尾の改行)は、テキストを改行 1 個で終え、
その前の空行を削除します。
Prettier も、JavaScript、CSS、YAML でファイルを 1 つの改行で終え、
最後の行の後に空行を置きません。
mermaid.js は、読む前にテキストへ LF を足します。
詳しくは [テキストの終わり](../../spec/docs/common.ja.md#テキストの終わり)
を参照してください。
末尾の LF はすでに読む文字です。
保護原文は字句上の終端を保ち、
data ブロックの閉じの後の空白とタブは残しません（詳しくは
[Data boundaries](#data-boundaries)）。
閉じていないディレクティブの後にも、テキストは改行 1 つで終わります。
共有の末尾方針に揃えます。

[fixture: eventmodeling/final-newline/final-common-line-newline]
[fixture: eventmodeling/final-newline/final-blank-run-removed]

[fixture: eventmodeling/final-newline/final-native-comment-newline]

[fixture: eventmodeling/final-newline/final-hidden-closer-padding-dropped]

[fixture: eventmodeling/final-newline/final-block-padding-dropped]

[fixture: eventmodeling/final-newline/hidden-eof-with-no-lf-gets-lf]

入力（エスケープ表記）: `"eventmodeling accDescr: D"`

出力
([final-newline/final-common-line-newline-output.mmd](../tests/fixtures/eventmodeling/final-newline/final-common-line-newline-output.mmd)):

```mmd
eventmodeling accDescr: D
```

### Specified readings

既存の 5 差異、directive-as-token-boundary、
ignored-semicolon-as-token-boundary、html-tag-in-frontmatter、
embedded-data-opaque、c4-keyword-anywhere に従います。
新しい差異を加えず、拒否入力の単位の途中での分断を修復しません。
素の mermaid.js による拒否には素の mermaid.js の Db がないため、
必要な比較は記録された仕様が定める読みを使います。
ファイルの拒否入力は構文エラーとなって書き換えず、
Markdown では埋め込み先に任せます。

[corpus fixture: eventmodeling/directive-arrow-inside]

[corpus fixture: eventmodeling/lex-semicolon-frame-id-inside]

[corpus fixture: eventmodeling/div-html-frontmatter-value]

[corpus fixture: eventmodeling/div-frontmatter-invalid]

[corpus fixture: eventmodeling/c4-container-data]

### Markdown fences

共有の接続を使い、最上位、リスト、引用の外側の字下げを除いた本文を整形します。
設定、保持する前置部分、共通文の空白も同じ規則です。
本文の末尾の空行は、
ファイルの末尾と同じように除きます（[Final newline](#final-newline) を参照）。
Prettier がほかの言語のコードの fence を整形するのと同じです。
埋め込み先は埋め込んだ出力の末尾改行と最後のコード行の余白を削るため、
最後の保持余白は単独ファイルと同じ保証を持ちません。
拒否された本文は Prettier の通常のコード処理に任せます。

[test: eventmodeling Markdown: top-level]

[test: eventmodeling Markdown: data-declaration]

[test: eventmodeling Markdown: list]

[test: eventmodeling Markdown: quote]

[test: eventmodeling Markdown: zero]

[test: eventmodeling Markdown: tabs]

[test: eventmodeling Markdown: metadata]

[test: eventmodeling Markdown: hidden-boundary]

[test: eventmodeling Markdown: prefix]

[test: eventmodeling Markdown: frontmatter]

[test: eventmodeling Markdown: final-hidden-padding]

[test: eventmodeling Markdown: rejected]
