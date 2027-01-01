# flowchart の整形規則

英語版: [flowchart.md](./flowchart.md)

prettier-plugin-mmd が flowchart をどう整形するかを説明します。
対象の図種は `flowchart`、`graph`、`flowchart-elk`、`swimlane-beta` です。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### 字下げ

ヘッダーの後の文はヘッダーより 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
subgraph の文はその `subgraph` の行より 1 段深く置き、
`end` は `subgraph` と同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。
1 段は Prettier の `useTabs` と `tabWidth` オプションで指定し、
下記の下限を適用します。
既定は空白 2 つで、Prettier が整形するほかの言語と同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文は、
ヘッダーより 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: indentation/use-tabs]

通常の字下げは木の構造から決めます。
入力の桁位置は subgraph の所属を決めません。

[fixture: indentation/statements] [fixture: indentation/empty-description-block]

本文の1段は共有の意味を持つ字下げ幅を使い、
`tabWidth: 0`でも最低1つの空白にします。
`useTabs`では1段をタブ1つにします。
アクセシビリティの語の後にある方向文の字下げをすべて取り除くと、
対象にするどの版でもアクセシビリティのテキストが変わるためです。
style の前置きがある方向文でこの字下げの下限を取り除いた形は、
対象にするどの版も拒否します。
桁位置で読みが変わる非方向行は、後述の規則で元の字下げを保ちます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: indentation/zero-direction-description-subgraph]
[fixture: indentation/zero-direction-title]
[fixture: indentation/zero-direction-title-tab]
[fixture: indentation/zero-direction-description-block]
[fixture: indentation/zero-direction-title-prefix]
[fixture: indentation/zero-direction-directive]
[fixture: indentation/zero-direction-style-prefix]

入力（エスケープ表記、
`tabWidth: 0`）: `"flowchart LR\n  accTitle: t;direction TB\n"`。

出力
([indentation/zero-direction-title-output.mmd](../tests/fixtures/flowchart/indentation/zero-direction-title-output.mmd)):

```mmd
flowchart LR
 accTitle: t;direction TB
```

入力
([indentation/nested-subgraphs-input.mmd](../tests/fixtures/flowchart/indentation/nested-subgraphs-input.mmd)):

```mmd
flowchart TB
subgraph outer
subgraph inner
A --> B
end
C
end
```

出力
([indentation/nested-subgraphs-output.mmd](../tests/fixtures/flowchart/indentation/nested-subgraphs-output.mmd)):

```mmd
flowchart TB
  subgraph outer
    subgraph inner
      A --> B
    end
    C
  end
```

`tabWidth: 4` のとき
([オプション](../tests/fixtures/flowchart/indentation/tab-width-4-options.json)):

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/flowchart/indentation/tab-width-4-input.mmd)):

```mmd
flowchart LR
subgraph S
A --> B
end
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/flowchart/indentation/tab-width-4-output.mmd)):

```mmd
flowchart LR
    subgraph S
        A --> B
    end
```

`direction` の後に空白と `TB`、`BT`、`RL`、`LR`、
`TD` のどれかが続くテキストを含み、方向の文ではない行は、
書かれた字下げを保ちます。
対象にする版の mermaid.js のすべてが、そうしたテキストを含む行を字下げすると、
方向の文として読みます。
`accTitle: t;direction TB` はアクセシビリティのタイトルですが、
同じ行を字下げすると方向 `TB` になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`accTitle` か `accDescr:` の文がそうした行の行頭から始まり、
その行で終わるときは、字下げのほかは、
その文をどの行にあるときとも同じく整えます。
`accTitle :   t;direction TB` は `accTitle: t;direction TB` と出力します。
ほかのそうした行は、書かれたまま残します。

[fixture: indentation/direction-title-gaps-formatted]
[fixture: indentation/direction-title-with-directive-formatted]
[fixture: indentation/swimlane-direction-title-gaps-formatted]
[fixture: indentation/direction-text-split-by-a-directive-kept]
[fixture: indentation/direction-text-split-by-ignored-semicolon-kept]
[fixture: indentation/direction-text-value-after-comment-line-kept]
[fixture: indentation/direction-text-values-kept]
[fixture: indentation/direction-text-with-directive-kept]
[fixture: indentation/acc-descr-block-direction-text-kept]
[fixture: indentation/direction-text-kept]
[fixture: indentation/accessibility-title-direction-text-kept]
[test: a flowchart title with a direction text and a no-break space before its colon]
[test: a flowchart title with a U+2028 before its direction text]

入力
([indentation/direction-text-kept-input.mmd](../tests/fixtures/flowchart/indentation/direction-text-kept-input.mmd)):

```mmd
flowchart LR
A-->B
accTitle: t;direction TB
subgraph S
accDescr: d ; direction LR
C
end
```

出力
([indentation/direction-text-kept-output.mmd](../tests/fixtures/flowchart/indentation/direction-text-kept-output.mmd)):

```mmd
flowchart LR
  A --> B
accTitle: t;direction TB
  subgraph S
accDescr: d ; direction LR
    C
  end
```

印字器が 1 行に保つ行で、先頭の桁から中身のある説明ブロックで始まり、
同じ区間のブロックの後ろに direction の文がある行は、字下げも元のまま保ちます。
`accDescr {style:#x;e}` と direction 文のある行を字下げすると、
対象にするどの版でもアクセシビリティのテキストが変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
行の文は通常の規則で印字し、行は 1 行のままです。
中身のないブロックは、字下げがあってもなくても同じ空の説明を読みます。
印字器が分ける行は、文を別々の行に印字します。
改行、U+2028、U+2029 で終わる部分は別の区間で、
direction 行はそれより前へは届きません。
どれもこの規則では桁を保ちません。

[fixture: indentation/joined-direction-column-zero]
[fixture: indentation/joined-direction-column-zero-top-level]
[fixture: indentation/joined-direction-end-of-text]
[fixture: indentation/swimlane-joined-direction-end-of-text]
[fixture: indentation/swimlane-joined-direction-column-zero]
[fixture: indentation/joined-direction-separators-and-trivia]
[fixture: indentation/unclosed-directive-before-direction]
[fixture: indentation/split-direction-after-description]
[fixture: indentation/empty-description-before-direction-control]
[fixture: indentation/whitespace-description-before-direction-control]
[test: flowchart direction after a U+2028 and a joined comment line]

無視される `;` が別の `;` と隣り合い、行を書かれたまま残す場合も同じです。
`accDescr {style:#x} direction LR;;A` は、subgraph の中や swimlane 図でも、
先頭の桁に残します。
字下げすると、mermaid.js が空の説明を読むからです。
その行で方向の値より後ろにあるテキストは文ではなく、書かれたまま残します。
その行の最後の `;` を除くと、その前の `;` が無視される `;` になります。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
行の末尾が `;;` のときは、そうする必要がないので、行を整えます。
`accDescr {style:#x} direction LR;;` は、
`accDescr: style:#x` と `direction LR;` の 2 行に印字します。

[fixture: indentation/verbatim-direction-description]
[fixture: indentation/verbatim-direction-description-in-subgraph]
[fixture: indentation/swimlane-verbatim-direction-description]
[fixture: indentation/verbatim-direction-description-followed-by-text]
[fixture: indentation/direction-description-run-at-line-end-split]

`;` がない場合や 1 つだけの場合は、説明と方向を従来どおり別の行に移します。
説明と方向をそれぞれ自分の行に置くのは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。

[fixture: indentation/style-description-direction-split]

### 1 行に 1 文

この節で、`;` のメンバーが残す行と間隔について述べることは、
id が `;` の subgraph がある図の話です。
ほかの図でどれが残るかは、[セミコロン](#セミコロン)で述べます。

[fixture: statements-one-per-line/split-with-a-dropped-semicolon]

語の後で行の規則が無視する `;` は、その語と次に残る `;` を分けません。
その語と同じ行に残す範囲は、残る区切りだけで決まります。
無視された文末の `;` は取り除きます。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。

[fixture: statements-one-per-line/word-before-ignored-semicolon]
[fixture: statements-one-per-line/value-word-before-ignored-semicolon]

文やサブグラフの名前の終わりの `accTitle`、`accDescr` の後の `;` で、
その後の `end` が自分の行に移って初めて規則が無視するものも、
`;` と `end` の間が空白だけなら同じです。
サブグラフの中の `x["style:#y"]; w-->accTitle; end;` では、
1 回目の整形で行を分けます。
間にディレクティブか空の説明ブロックがある所では、行はまとめたままにします。

[fixture: statements-one-per-line/acctitle-semicolon-before-a-moved-end]
[fixture: statements-one-per-line/accdescr-semicolon-before-a-moved-end]

`direction` の後の `;` も、`end` の前では取り除きます。
`end` は方向の値ではないからです。
間にディレクティブか空の説明ブロックがある所でも同じです。

[fixture: statements-one-per-line/direction-semicolon-before-a-moved-end]
[fixture: statements-one-per-line/direction-semicolon-before-three-moved-ends]
[fixture: statements-one-per-line/direction-semicolon-of-a-subgraph-name-before-a-moved-end]
[fixture: statements-one-per-line/direction-semicolon-before-a-directive-and-a-moved-end]
[fixture: statements-one-per-line/direction-semicolon-before-a-description-block-and-a-moved-end]
[test: flowchart: a `;` after `direction` before moved ends goes with the U+2028 line]

サブグラフの `end` と、その行で始まる `direction` 文は、2 行に分けて印字します。
行の `;` が文をまとめる所でも分けます。
`end; x direction TB` は `end` と `; x direction TB` に印字し、
この `;` は `direction` 文の一部です。
その場合、2 つの間の説明ブロックも自分の行に置きます。
`end` の行は字下げします。
字下げすると、
1 行に並んだ 2 つは mermaid.js にとって 1 つの `direction` 文になり、
サブグラフが閉じないので、
対象の版はどれも拒否します（[字下げ](#字下げ)を参照）。
ディレクティブを除く行のほかの文字と `end` の間に U+2028 か U+2029
がある所では、mermaid.js はそこから字下げのない行を始めるので、
このためには分けません。
前にそうした文字がないものは字下げと一緒に取り除かれるので、行を分けます。
`end%% direction LR` のように `direction` 文が `%%` で始まる所では、
単独の行に置くと文がコメントになるので、行を書かれたまま残します。

[fixture: statements-one-per-line/end-before-direction-after-semicolon]
[fixture: statements-one-per-line/end-before-direction-with-accessibility-keyword]
[fixture: statements-one-per-line/end-before-direction-without-semicolon]
[fixture: statements-one-per-line/end-before-direction-after-directive]
[fixture: statements-one-per-line/end-before-direction-after-description-block]
[fixture: statements-one-per-line/ends-before-direction]
[fixture: statements-one-per-line/end-before-direction-with-following-lines]
[fixture: statements-one-per-line/end-before-direction-after-kept-line]
[fixture: statements-one-per-line/swimlane-end-before-direction]
[fixture: statements-one-per-line/end-before-percent-direction-kept]
[fixture: statements-one-per-line/end-before-percent-direction-after-semicolon]
[test: U+2028 after a `;` before `end` and a direction line, in a flowchart]
[test: U+2028 between an `end` and the `;` of its direction statement]
[test: U+2029 that starts the line of an `end` and its direction statement]
[test: a directive and U+2029 before an `end` and its direction statement]

次のどれかがある行も、`end` の前後を問わず、書かれたまま残します。

- `direction` 文より前の向きの言葉。
  そこに置けるのは説明ブロックの中だけで、
  `accDescr {direction LR}end; x direction TB` や
  `end accDescr {direction LR} x direction TB` のような形です。
  字下げすると、mermaid.js はこれを `direction` 文として読みます。
- `direction` 文の前か後（後は、
  行の規則の行が終わる次の U+2028 か U+2029 まで）の、
  [行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)が無視する
  `;`。
  規則は 1 行ずつ読むので、行を分けると、無視する `;` か、
  もう一度整形したときの形が変わります。
  `end accDescr {style:#x;}; x direction TB` を分けると、
  ブロックの後の `;` ではなく説明の中の `;` が失われます。
  `end accDescr {style:#x;} x direction TB;` を分けると、
  説明の中の `;` も失われます。
  `end accDescr {style:#x;} x direction TB` を分けた形は、
  2 回目の整形で変わります。

[fixture: statements-one-per-line/end-after-direction-text-block-kept]
[fixture: statements-one-per-line/end-before-direction-text-block-kept]
[fixture: statements-one-per-line/end-before-direction-text-block-and-semicolon-kept]
[fixture: statements-one-per-line/end-after-ignored-semicolon-kept]
[fixture: statements-one-per-line/end-before-ignored-semicolon-kept]
[fixture: statements-one-per-line/end-before-ignored-semicolon-without-a-separator-kept]
[fixture: statements-one-per-line/end-before-ignored-semicolon-after-direction-kept]
[fixture: statements-one-per-line/swimlane-end-before-ignored-semicolon-after-direction-kept]
[test: U+2028 before an ignored `;` after a direction statement on the line of an `end`]
[test: U+2029 before an `end`, a direction text, and a direction statement]
[test: U+2028 before a direction text, an `end`, and a direction statement]
[test: U+2028 between an `end` and a direction text before a direction statement]
[test: U+2028 before a direction text in a block between an `end` and a direction statement]

文はそれぞれ 1 行に置きます。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
文を区切る `;` と改行は、どちらも mermaid.js にとって文の終わりなので、
行に分けても Db も図も変わりません。

[fixture: statements-one-per-line/compat-empty-description-block-after-statement]
[fixture: statements-one-per-line/compat-empty-description-block-before-separator]
[fixture: statements-one-per-line/compat-empty-description-block-before-statement]
[fixture: statements-one-per-line/compat-empty-description-block-after-data-block]

`%%` で始まるテキストは、自分の行に置くとコメントになります。
そのため、`}` の行にある次のものが自分の行へ移ることになるときは、
`accDescr` のブロックを `:` で印字しません。

- `%%b` のようなノード。
- 複数の行にわたる `%% direction` の行。
- 向きを mermaid.js が subgraph の向きとして取る `%% direction` の行。
  ただし、subgraph の中のそれより前の `%%` で始まらない direction の行のうち、
  最後のものが同じ向きで印字されるときは除きます。
  ここでは、`TB` と印字する `TD` は向き `TB` で、
  `TD` のまま残すものはそうではありません（[方向](#方向)を参照）。

`:` で印字するブロックの後では、ほかの `%% direction` の行は自分の行に移り、
描画は変わりません。

[fixture: statements-one-per-line/percent-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/swimlane-percent-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-name-after-a-description-block-kept]
[fixture: statements-one-per-line/split-percent-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-direction-given-before-after-a-description-block]
[fixture: statements-one-per-line/percent-direction-before-a-later-direction-after-a-description-block]
[fixture: statements-one-per-line/percent-direction-after-two-directions-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-direction-after-a-percent-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-direction-given-as-td-before-after-a-description-block]
[fixture: statements-one-per-line/percent-td-direction-given-before-after-a-description-block]
[fixture: statements-one-per-line/swimlane-percent-td-direction-given-before-after-a-description-block]
[fixture: statements-one-per-line/percent-direction-after-a-kept-td-after-a-description-block-kept]

1 行に書かれ `;` で区切られた文は、行に分けます。
`;` は文を区切るだけなので、分けるときに取り除きます。

[fixture: statements-one-per-line/separated-by-semicolons-meets-others]
[fixture: statements-one-per-line/separated-by-semicolons-after-data-block]

`A[x;]`、`accTitle: a;b`、`%% c;d` のように、文やコメントの中の `;` があっても、
行はまとめたままにしません。
分けた行を mermaid.js が同じに読む場合は、文を区切る `;` で行を分けます。
`A[x;]; B-->C` は `A[x;]` と `B --> C` に印字します。
分けた行は、それぞれ単独で書かれた行と同じに整形します。
`;` が残る行では、引用符で囲んだテキストは引用符を残すので、
`C["y"] --> D[x;]; B` は `C["y"] --> D[x;]` と `B` に印字します。
分けると mermaid.js が無視する `;` が変わる場合は、文と `;` を行に残します。
`;` はその位置に残し、両側に空白があるかどうかは変えず、
空白の連なりは空白 1 つにします。
`E[style:#x;];F[y;]` では mermaid.js は `y` の後ろの `;` を無視し、
`E` を単独の行にすると `x` の後ろの `;` を無視することになります。
2 行に分かれる 2 つの文の間に無視される `;` がある行も、分けません。
`A-->B;C[style:#x]; accDescr {}` は、
単独で書かれた `C[style:#x]; accDescr {}` と同じく、文を行に残します。
こうした行でも、subgraph を閉じる `end` は単独の行に移り、
その後ろの `;` が消えることがあります（[セミコロン](#セミコロン)を参照）。
ここまでは、閉じたディレクティブの外の `;` についてのことです。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: statements-one-per-line/split-part-directive-after-ignored-semicolon]
[fixture: statements-one-per-line/split-part-two-directives-after-ignored-semicolon]
[fixture: statements-one-per-line/split-part-style-before-directive]
[fixture: statements-one-per-line/split-part-subgraph-title-semicolon]
[fixture: statements-one-per-line/split-part-after-end-before-directive]
[fixture: statements-one-per-line/swimlane-split-part-directive-after-ignored-semicolon]
[fixture: statements-one-per-line/split-line-that-holds-a-semicolon-keeps-quotes]
[fixture:
statements-one-per-line/line-with-ignored-semicolon-before-a-description-block-kept]
[fixture:
statements-one-per-line/line-with-ignored-semicolon-before-a-directive-and-a-description-block-kept]
[fixture: statements-one-per-line/statements-before-a-subgraph-with-a-name-over-lines-split]
[fixture: statements-one-per-line/empty-description-before-a-dropped-semicolon-in-a-subgraph-split]
[fixture: statements-one-per-line/kept-semicolon-runs-collapsed]
[fixture: statements-one-per-line/compat-semicolon-in-label-without-style-kept]
[fixture: statements-one-per-line/inner-semicolon-kept]
[fixture: statements-one-per-line/comment-semicolon-not-separator]
[fixture: statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]
[fixture: semicolons/ignored-removed]
[fixture: semicolons/closing-semicolon-after-kept-line-dropped]

文そのものは、ほかと同じように整形します。
残す `;` の両側の空白は揃えません。
そうした行の `;` は mermaid.js が無視するものであることがあり、そのときは、
その後に空白を置くと前後のテキストの読み方が変わるからです。
mermaid.js は、一部の行で最後の `;` を無視します。
`style` か `classDef`、`#` との間に空白のない `:`、`;` が、この順にある行です。
詳しくは [行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
を参照してください。
文を区切る `;` を取り除いたり行を分けたりすると、
無視される `;` が別のものに変わります。
`A[style:#x;];` のラベルは `style:` とエンティティ `#x;` ですが、
`A[style:#x;]` のラベルは `style:#x` です。
この規則が読む空白は `:` と `#` の間のものだけなので、
ほかのトークンの間の空白は変えてかまいません。
ただし、`:` とその後の `#` の間の空白は、
あるかないかを変えません（[セミコロン](#セミコロン)を参照）。
この規則は、ディレクティブと、
mermaid.js が取り除くコメント行を除いた行を読みます。
そのため、ディレクティブの中の `style`、`:`、`#`、`;` は数えません。
`A[style:]-->B %%{init:{"x":"#;"}}%%` は、
`#` や `;` のない行と同じく `A[style:] --> B %%{init:{"x":"#;"}}%%` になります。
行の途中の `%%` はコメント行ではなく、規則はそのテキストを読みます。
詳しくは次の節を参照してください。
[ラベルの内容](./architecture.ja.md#label-content)

[fixture: semicolons/line-rule-chars-only-in-directive]

分けた行は、行の規則が行ごとに読むので、ある文の `style` と別の文の `:` は、
もう同じ行にありません。
`A["style;"];B:[ #z;];D` は `A["style;"]`、`B:[#z;]`、
`D` をそれぞれの行に印字します。

[fixture: statements-one-per-line/split-line-rule-spacing]

[行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)が無視する `;`
が値の中にある行は、
その値を持つ文から行を始めると mermaid.js がその `;` を読むときに、
文をまとめて残します。
`style A fill:#f00,stroke:red;B["x;` の次の行に `y"]` が続くとき、
`B` を別の行に移すと、`x` の後の `;` がラベルに入ります。
Markdown 文字列、辺のテキスト、subgraph の題や名前、
説明ブロックの文章でも同じです。
`B-->C;A["style:#x;` の次の行に `y"]` が続くときは、
ラベル自身の文字で規則が `;` を無視するので、行を分けます。

[fixture: statements-one-per-line/ignored-semicolon-in-string-after-click]
[fixture: statements-one-per-line/ignored-semicolon-in-string]
[fixture: statements-one-per-line/ignored-semicolon-in-markdown-string]
[fixture: statements-one-per-line/ignored-semicolon-in-edge-text]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-title]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-name]
[fixture: statements-one-per-line/description-block-with-an-ignored-semicolon-in-its-text-kept]
[fixture: statements-one-per-line/description-block-after-one-printed-with-a-colon-for-a-directive-split]
[fixture:
statements-one-per-line/description-block-after-another-with-an-ignored-semicolon-kept]
[fixture:
statements-one-per-line/description-block-with-an-ignored-semicolon-before-its-closing-brace-kept]
[fixture:
statements-one-per-line/description-block-after-a-directive-in-a-block-over-lines-kept]
[fixture: statements-one-per-line/ignored-semicolon-in-string-with-own-trigger-split]

文をまとめたまま残す行は、行末の `;` も残します。
`A-->click;` のように改行を読む語がある行や、
説明ブロックのある subgraph の見出しの行も同じです。
行全体の空白を整える前と後で、行の規則がどの `;` を無視するかを比べます。
読み方が変わるのは、文の後に要る `;` を mermaid.js が新たに無視するときと、
新たに読む `;` がエンティティ（`#word;`）を閉じたり、
値の一部になったりするときです。
`;` を読むと、
その前の空白が [subgraph の名前](#subgraph-のヘッダー)に入ることもあります。
新たに読まれる `;` が文を区切るだけのときと、
新たに無視される `;` が行末にあってどの文にも要らないときは、何も変わりません。

`;` が subgraph のメンバーに加わるときも、読み方が変わります。
mermaid.js は空の説明ブロックからトークンを読みません。
`A-->click;style A fill:#f00,stroke:red;subgraph s;accDescr {};` では、
`s` の後の `;` がヘッダーを終えています。
`fill:` の後に空白を入れると、
mermaid.js は最後の `;` を本文の空文として読みます。
対象にする版の一部が、このメンバーが加わった図を拒否するので、
スタイルの並びの中の空白を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: statements-one-per-line/ignored-semicolon-after-body-block]

入れ子の subgraph の `end` に続く空の説明ブロックの後の `;` も同じで、
外側の subgraph がそれをメンバーとして読みます。
`A-->click;style A fill:#f00,stroke:red;end accDescr {};` で、
その `end` が 2 つの subgraph の内側を閉じるとき、同じ理由で、
スタイルの並びの中の空白を残します。
その `end` より後の文が外の subgraph に足す最初の新しいメンバーが `;` のときは、
並びに空白を入れます。
`;` だけの行か `A[style:#x];; accDescr {%%{b}%%d} B;` が後に続く場合が、
その例です。

[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-before-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-before-later-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-block]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-block-swimlane]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-two-blocks]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-directive-block]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-before-split-line]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-end-before-split-line-swimlane]

`end;` や `accDescr {} end;` のように `end` の後にある無視される `;` は、
`end` が独立した行に移ると印字しません。
`subgraph s;;accDescr {};` では、2 つ目の `;` がすでにメンバーです。
どちらの `;` もメンバーを増やさないので、
スタイルの並びには通常どおり空白を入れます。

[fixture: statements-one-per-line/ignored-semicolon-after-end]
[fixture: statements-one-per-line/ignored-semicolon-after-end-without-block]
[fixture: statements-one-per-line/ignored-semicolon-already-a-member]

`;` だけの行などで、subgraph がすでに `;` をメンバーに持つときも、
その後の `;` は何も増やしません。
mermaid.js は先の subgraph が持つメンバーを後の subgraph から外すので、
先に閉じた subgraph が `;` を持つときも、後の `;` は何も増やしません。
そのときの `A-->click;style A fill:#f00,stroke:red;accDescr {};` は、
スタイルの並びに空白を入れます。
並びより後の文が subgraph に足す最初の新しいメンバーが `;` のときも、
空白を入れます。
`;` だけの行が後に続く場合がその例で、
その `;` は空白があってもなくても同じ位置になります。
後に書いた同じ id の `subgraph` の文も、並びより後の文に数えます。
mermaid.js はそのメンバーを同じ subgraph に足すからです。
ただし、`;` という id の subgraph がある `flowchart` では、
その `;` が後に書いた同じ id の `subgraph` から来る並びは、
空白を書かれたままにします。
どちらの文がそのメンバーを与えるかで、
対象にする版の一部が図を違う形に描くからです
([対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照)。
subgraph がすでに持つメンバーと、
自身の id や先に閉じた subgraph のメンバーのように mermaid.js が subgraph
から外すメンバーは、新しいメンバーではありません。
例外は、1 つの `subgraph` の文が 2 回以上与える `__proto__` だけで、
mermaid.js はそのすべてを残します。
ただし、先に閉じた文が `__proto__` を持つときは、その文の id が同じでも別でも、
残りません。
空白 2 つ以上の後の 1 語の subgraph の名前は、12.x の読みに合わせて、
名前そのものを id として扱います。
2 つの間に `B` の行があるときのように、ほかの新しいメンバーが先に来るときは、
並びの中の空白を残します。
空白を入れると足される `;` が `B` より前になるからです。
自身の id が `;` の subgraph の中では、
その id のどの `subgraph` の文もその subgraph に `;` を足さず、
先に閉じた subgraph も `;` を持たないとき、並びの空白を残します。
空白を入れると最初の `;` が足され、対象にする版の一部が図を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
その id は先の subgraph のメンバーではないので、
後の subgraph の中の並びの空白も残します。
その `;` の直前のメンバーが `hasOwnProperty` のときも、
後にどのメンバーも置けないので、並びの中の空白を残します。
`hasOwnProperty` という名前の入れ子の subgraph でも、名前の後のブロック、`;`、
行末の前に空白があるときや、2 つのブロックの間、
ブロックと `;` の間に空白があるときは、そのメンバーになりません。
`subgraph "hasOwnProperty"accDescr {} accDescr {}` がその例で、
id は自動で作られ、並びに空白を入れます。
最後のブロックの後の行末の空白は数えません。

[fixture: statements-one-per-line/ignored-semicolon-after-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-after-nested-end-member-semicolon]
[fixture:
statements-one-per-line/ignored-semicolon-before-closed-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-subgraph-named-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-has-own-property]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-member-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-blank]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-blocks]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-block-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-before-block]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-before-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-after-nested-has-own-property-after-block]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-closed-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-nested-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-own-id]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-new-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-comment]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-directive]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-empty-line]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-before-new-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-generated-id]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-repeated-proto]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-claimed-id]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-claimed]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-spaced-name-elsewhere]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-after-new-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-after-member]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-in-later-subgraph-claimed]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-in-outer-subgraph-of-the-same-id]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-of-closed-subgraph]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-of-earlier-statement]
[fixture: statements-one-per-line/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-later-subgraph]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-declared-twice]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-after-own-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-before-own-semicolon]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-declared-twice-claimed]
[fixture: statements-one-per-line/ignored-semicolon-in-subgraph-named-semicolon-after-closed-member-semicolon]
[test: U+2028 after a `;` that follows the styles of a line in a subgraph, in a flowchart]
[test: U+2028 before a `;` that follows the styles of a line in a subgraph, in a flowchart]
[test: U+2029 after a `;` that follows the styles of a line in a subgraph, in a flowchart]
[test: U+2029 before a `;` that follows the styles of a line in a subgraph, in a flowchart]
[fixture: statements-one-per-line/ignored-semicolon-before-later-semicolon-subgraph]
[fixture: statements-one-per-line/ignored-semicolon-with-semicolon-subgraph-elsewhere]
[fixture: statements-one-per-line/ignored-semicolon-before-later-semicolon-subgraph-swimlane]

印字でメンバーから外れる `;` と、メンバーに増える `;` は、
図全体でまとめて判断します。
どの行の空白を整えても、説明ブロックで行を分けても、
単独の行に `end` を移しても、行の規則が無視するようになる `;` と、
読むようになる `;` がこれに当たります。
行を分けると mermaid.js が subgraph に載せるメンバーが変わる行は、
ほかの行の空白でメンバーが保たれる場合を除き、書かれたままにします。
subgraph の中で `A[style:#x];; accDescr {%%{b}%%d} B;` の上に
`A-->click;style A fill:#f00,stroke:red;accDescr {};` があるときは、
どちらの行も整形します。
上の行の空白を整えると、mermaid.js がブロックの後の `;` を読むようになり、
下の行を分けて失われるメンバーが保たれるためです。
もう一方の行に、分けるブロックがある場合も同じです。
上の行の文の前に `accDescr {%%{b}%%d2} C;` があると、そのブロックの後で分け、
後ろの文の空白を整えてから、下の行を分けます。
subgraph のヘッダーも、説明ブロックが独立した行に移り、
その後の `;` がメンバーになるときは、このような行に当たります。
たとえば、`A`、`B`、`click`、`%%x` を前の subgraph がすでに持ち、
`subgraph S[T]accDescr {`、改行、`};B;%%x` が続くとします。
その下の `subgraph S` にある
`A["style:#x"]-->click;;accDescr %%{init: {}}%% {B} end;` は、
分けると 2 つ目の `;` を失いますが、分けます。
説明ブロックが文の後から独立した行に移るときも、
その後の `;` がメンバーになることがあります。
後の `subgraph S[T]` に `A accDescr {`、改行、`};A-->click;` があるときは、
前の `subgraph S[T]` で `d;A-->click;` の下にある
`A["style:#x"];;accDescr {%%{b}%%d} A;` の行を分けます。
メンバーを保つ行がほかになければ、
subgraph の中の `A[style:#x];; accDescr {%%{b}%%d} B;` は、
ブロックの後で分けると、
メンバーである 2 つ目の `;` を行の規則が無視するようになるので、
書かれたままにします。
`style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};` も、
分けると行の規則が最後の `;` を読むようになるので、書かれたままにします。
そのような行で subgraph も閉じる `A[style:#x];;accDescr {%%{b}%%d} B;end;`
も同じです。

[fixture: statements-one-per-line/split-after-block-balanced-by-header]
[fixture: statements-one-per-line/split-after-block-balanced-by-quoted-header]
[fixture: statements-one-per-line/split-after-block-balanced-by-spacing]
[fixture: statements-one-per-line/split-after-block-balanced-by-split-line]
[fixture: statements-one-per-line/split-after-block-balanced-by-statement-block]
[fixture: statements-one-per-line/swimlane-split-after-block-kept]
[fixture: statements-one-per-line/member-semicolon-before-split-description]
[fixture: statements-one-per-line/read-semicolon-after-split-description]
[fixture: statements-one-per-line/member-semicolon-before-split-description-and-end]

1 行に説明ブロックが 2 つある場合も同じです。
サブグラフの中の
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a} accDescr {d};` は、
最初のブロックの後で分けると mermaid.js が最後の `;` (メンバー) を読むので、
書かれたままです。
`A-->click;B["style:#x"];;accDescr %%{x}%%{a};accDescr {d};` も、
`{a}` の後で行を終えると `;;` の 2 つ目の `;` が失われるので同じです。

[fixture: statements-one-per-line/two-descriptions-before-new-member]
[fixture: statements-one-per-line/two-adjacent-descriptions-before-new-member]
[fixture: statements-one-per-line/two-descriptions-with-directive-before-new-member]
[fixture: statements-one-per-line/two-descriptions-after-double-semicolon-in-subgraph]

説明ブロックもサブグラフの `end` も区切りを取らないので、
どちらの直後の `;` もメンバーです。
間にディレクティブや空のブロックがあっても同じです。
行を分けることや、
ブロックを `accDescr:` の形に書くことで mermaid.js がそのような `;`
を読むようになる行は、書かれたままです。
入れ子のサブグラフの中の `A-->click;accDescr %%{x}%%{style:#x}end;` (この `;`
は外側のサブグラフのものです) がその例です。
サブグラフの中の次の 2 つも同じです。
`A-->click;accDescr %%{x}%%{style:#x}accDescr {}%%{init: {}}%%;` と
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;accDescr {a:};accDescr{# d};`
(後者は、`accDescr: # d` にすると `{a:}` の後の `;` が読まれます)。

[fixture: statements-one-per-line/description-before-inner-end]
[fixture: statements-one-per-line/description-before-member-after-directive]
[fixture: statements-one-per-line/description-gap-before-member]
[fixture: statements-one-per-line/style-before-empty-description-member]

そのほかの場合でも、ブロックを `accDescr:` の形に書くことや、
ブロックの後で行を終えることで、行の規則が無視する `;` が変わるときは、
波かっこを残します。
ただし、そうして変わる `;` が、下で述べる、
行を分けるときに印字しないものだけなら除きます。
`click` の後のように行の文が 1 行にまとまったままで、
その行から `end` を移さないときは、
行の残りはほかの行と同じように空白を整えます。
ただし、整えると規則が無視する `;` が変わる所は整えません。
行を分けることになる行は、書かれたままです。
`A-->click;accDescr {%%{b}%%style:#x} subgraph #x%%{d}%%;` は、
矢印の前後に空白を入れ、ブロックは書かれたまま印字します。

[fixture: statements-one-per-line/arrows-spaced-beside-description-in-braces]

そのような行で、`{` の前か文の前にディレクティブのあるブロックは、
まとめて判定します。
`A-->click;accDescr {%%{b}%%style:#x} accDescr {%%{c}%%d};` では、
1 つ目の説明の後で行を終えると、mermaid.js が最後の `;` を読むようになり、
`accDescr:` の形にした 2 つ目の説明がそれを文に取り込みます。
そのため両方とも波かっこを残し、矢印の前後には空白を入れます。
間に `C-->D;` のような文があっても同じです。

[fixture: statements-one-per-line/two-blocks-beside-arrow-kept-in-braces]
[fixture: statements-one-per-line/swimlane-two-blocks-beside-arrow-kept-in-braces]
[fixture: statements-one-per-line/statement-between-blocks-kept-in-braces]

`accDescr:` の形に書くブロックの後で行を分けるとき、書かれた行で規則が無視し、
分けた行では読まれる `;` は、エンティティの名前との間に空白かタブがあれば、
印字しません。
その空白がなくなると、`;` がエンティティを終えるからです。
`A-->click;` の後の `accDescr {%%{b}%%style:#x} #x ;` は、
`#x` を別の行に印字します。
`#x;` のように `;` が名前に付くときは、波かっこを残し、行は 1 行のままです。

[fixture: statements-one-per-line/spaced-semicolon-after-entity-name-left-out]
[fixture: statements-one-per-line/swimlane-spaced-semicolon-after-entity-name-left-out]
[fixture: statements-one-per-line/touching-semicolon-after-entity-name-keeps-block]

2 行以上にわたるブロックの最後の行で後に続くものを別の行に印字するときは、
そこに書かれた場合と同じように整形します。
その行で読まれるようになる無視される `;` は、読みが変わらなければ、
そこに書かれた `;` と同じに扱います。
読むとエンティティを閉じる、題や説明などの値の文字になる、
またはメンバーが増える `;` は印字しません。
エンティティの名前に接している場合も、
名前との間に空白とタブだけがある場合も同じです。
`accDescr %%{b}%%`、改行、`{style:#x} subgraph #x;` では、
ブロックを `accDescr %%{b}%%:` の形に書き、
`subgraph #x` を `;` なしで印字します。
`;` のある印字後の行が、改行を読む語のために文を 1 行に残し、
`;` がそう読まれるときは、`{style:#x} A-->click;#x;` のように、
ブロックを波かっこのままその行に残します。
そのような行では、`#x ;` のように、
エンティティの名前との間に空白かタブがある `;` はエンティティを閉じないので、
そのまま残します。
独立した行に移る `end` の後の `;` は、元の行には残りません。
2 つの subgraph の中の `{style:#x} A-->click;end;` では、
`end` の後の `;` は `click` のある行にないので、印字しません。

[fixture: statements-one-per-line/subgraph-after-block-over-lines]
[fixture: statements-one-per-line/swimlane-subgraph-after-block-over-lines]
[fixture: statements-one-per-line/statements-after-block-over-lines]
[fixture: statements-one-per-line/spaced-semicolon-after-block-over-lines]
[fixture: statements-one-per-line/title-after-block-over-lines]
[fixture: statements-one-per-line/second-block-after-block-over-lines]
[fixture: statements-one-per-line/end-after-second-block-after-block-over-lines]
[fixture: statements-one-per-line/empty-block-after-block-over-lines]
[fixture: statements-one-per-line/directive-before-semicolon-after-block-over-lines]
[fixture: statements-one-per-line/text-end-after-block-over-lines]
[fixture: statements-one-per-line/statement-after-block-over-three-lines]
[fixture: statements-one-per-line/joined-line-after-block-over-lines]
[fixture: statements-one-per-line/joined-statements-after-block-over-lines]
[fixture: statements-one-per-line/kept-line-after-block-over-lines]
[fixture: statements-one-per-line/style-line-after-block-over-lines]
[fixture: statements-one-per-line/multiline-block-after-block-over-lines]
[fixture: statements-one-per-line/semicolon-kept-after-block-after-block-over-lines]
[fixture: statements-one-per-line/member-semicolon-after-block-over-lines]
[fixture: statements-one-per-line/click-title-after-block-over-lines]
[fixture: statements-one-per-line/click-block-before-end-after-block-over-lines]
[fixture: statements-one-per-line/spaced-semicolon-after-click-after-block-over-lines]
[fixture: statements-one-per-line/semicolon-after-nested-end-after-block-over-lines]
[fixture: statements-one-per-line/swimlane-semicolon-after-nested-end-after-block-over-lines]
[fixture: statements-one-per-line/semicolon-after-end-after-click-after-block-over-lines]

サブグラフの題が行の規則の無視する `;` 1 つで終わり、
その行でその後ろに空白とタブだけがあるときは、それらを印字しないので、
ない場合と同じように行を決めます。
1 語の名前の後では、それらがサブグラフの ID を決めるので、省きません。
詳しくは [subgraph のヘッダー](#subgraph-のヘッダー) を参照してください。

[fixture: statements-one-per-line/title-spaces-after-ignored-semicolon]

印字した後で初めて `;` がメンバーになることもあります。
サブグラフの見出しに続く空の説明ブロックの直後の `;` は、見出しを終えます。
印字がそのブロックの前で改行し、
`;` がブロックの後に残る所 (`subgraph "S"accDescr {`、改行、
`};A-->click;` の形) では、
印字された文はその `;` をサブグラフの文として持ちます。
行が取る、または足すメンバーは、これと合わせて判断します。
そのため、id が `S` の別のサブグラフの `end` は、
行の規則がそこのメンバーの `;` を無視することになっても移れます。
`S` にはメンバーの `;` が残るからです。
ブロックが置いていく `;` は印字されず、メンバーを足しません。
`subgraph "S"accDescr {`、改行、`};end` では、`;` は落ちます。
`subgraph "S"accDescr {};A-->click;` が 1
行のようにブロックの前で改行しない場合や、
サブグラフが書かれたまま印字される場合も、足しません。
これらの場合、別のサブグラフの `end` は行に残ります。
移すと `S` の唯一の `;` が失われるからです。

[fixture: statements-one-per-line/end-moved-before-later-header-semicolon-member]
[fixture: statements-one-per-line/end-kept-after-header-semicolon-left-behind]
[fixture: statements-one-per-line/end-kept-after-header-semicolon-on-header-line]
[fixture: statements-one-per-line/end-kept-beside-block-kept-on-header-line]
[fixture: statements-one-per-line/end-kept-beside-line-kept-for-a-directive]
[fixture: statements-one-per-line/end-kept-beside-inner-subgraph-printed-as-written]
[test: a subgraph whose line with a description block is printed as written]
[test: a `;` that becomes a member on a line kept for a style]
[test: such a `;` in a subgraph inside another]
[test: a subgraph that follows a stretch printed as written on its last line]

このように、`end` を移すとメンバーが失われる所では、
`;` が行に残る理由 (本文のある説明ブロック、id が `;` のサブグラフ、
ブロックの前の文) によらず、サブグラフの `end` は行に残ります。

[fixture: statements-one-per-line/end-kept-after-semicolon-after-description-with-text]
[fixture: statements-one-per-line/end-kept-after-subgraph-with-semicolon-id]
[fixture: statements-one-per-line/end-kept-before-member]

`subgraph s;A-->click;B[style];C:[ #x];accDescr {d};end;` では、
`end` を単独の行に移すと、ブロックの後の `;` が行の末尾になるので、
`#x` の前の空白を残します。
`;end;` が `;;end` なら空白を整えます。
行の規則が無視するのは 2 つ目の `;` だけで、
先の `;` がメンバーのまま残るためです。
`#x` の前に空白を書いていない場合は、
空白の入れ方によらず `end` を移すとメンバーが失われるので、`end` を行に残し、
行のほかの所は空白を整えます。
説明ブロックのない行の `end` も同じで、
`subgraph s;A-->click;B[style];C:[#x];;end;` がその例です。

[fixture: statements-one-per-line/end-after-member-semicolon-kept]
[fixture: statements-one-per-line/double-semicolon-before-end-spaced]
[fixture: statements-one-per-line/end-after-member-semicolon-without-space-stays]
[fixture: statements-one-per-line/end-after-member-semicolon-without-description-stays]

`subgraph s;A-->click;B[style];C:[ #x];end` では、
規則が無視するようになる `;` の代わりに `end` の前の改行が文を終えるので、
行の空白を整えます。

[fixture: statements-one-per-line/style-gap-dropped-before-moved-end]

空の説明ブロックの後の `;` が、
書かれた文では見出しかブロックの前の文を終えていて、
ブロックを独立した行に置くと、
その `;` が文になって subgraph のメンバーが変わるときも、
ブロックは前の行に残し、それらの行の文をまとめて残します。
subgraph の中の `A accDescr {` と、次の行の `};B-->click;` は、
この 2 行のままにします。
`accDescr` を独立した行に置くと、mermaid.js が `;` をメンバーに並べるためです。
その `;` がある行が、
入れ子の subgraph の見出しの説明ブロックのために残るときも、
`;` は印字されるので、同じように数えます。

[fixture: statements-one-per-line/empty-description-before-new-member-semicolon-kept]
[fixture: statements-one-per-line/empty-descriptions-before-new-member-semicolon-kept]
[fixture: statements-one-per-line/empty-description-before-new-member-semicolon-directive-kept]
[fixture: statements-one-per-line/empty-descriptions-of-two-statements-kept]
[fixture: statements-one-per-line/empty-description-before-later-member-semicolon-kept]
[fixture: statements-one-per-line/empty-description-new-member-semicolon-swimlane]
[fixture: statements-one-per-line/empty-description-before-nested-header-description-kept]
[test: U+2028 between an empty description block and a `;` that would be a new member, in a flowchart]

行で後ろに文も `end` もない閉じたディレクティブの前では、
`;` を印字しないので（[セミコロン](#セミコロン)を参照）、
その `;` はブロックを行に残しません。
subgraph の中の `A accDescr {};%%{init: {}}%%` は、
`A` と `accDescr {} %%{init: {}}%%` をそれぞれ独立した行に印字します。

[fixture: statements-one-per-line/empty-description-before-split-line-semicolon-directive-dropped]
[fixture: statements-one-per-line/empty-description-after-member-before-split-line-semicolon-directive-dropped]

そのほかでは、subgraph 内の先行する文か、
先に閉じた subgraph がすでに `;` を与えているときのように、
メンバーが変わらないときは、この決まりではブロックを行に残しません。
`};B` や `};end` のように `;` を印字しないときも同じです。

[fixture: statements-one-per-line/empty-description-after-member-semicolon-moved]
[fixture: statements-one-per-line/empty-description-after-closed-member-semicolon-moved]
[fixture: statements-one-per-line/empty-description-before-unprinted-semicolon-moved]
[fixture: statements-one-per-line/empty-description-before-semicolon-before-end-moved]

その `;` が、subgraph のメンバー `hasOwnProperty` より後になるときは、
そのメンバーの後にはメンバーを書けないので、
subgraph がすでに `;` を並べるときも、ブロックは行に残します。

[fixture: statements-one-per-line/empty-description-before-member-semicolon-after-has-own-property-kept]

`;` という id の subgraph がある `flowchart` では、
同じ id のどの `subgraph` の文が `;` のメンバーを与えるかも、
上の並びと同じように比べます。
そのため、`d` の下に `A[style:#x];; accDescr {%%{b}%%d} d;` がある subgraph で、
同じ id の後の `subgraph` が `;` を持つ場合、この行は書かれたままにします。
分けると後の文がそのメンバーを与えることになり、
対象にする版の一部が図を違う形に描くからです
([対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照)。
`;` という id の subgraph がない場合、swimlane の図の場合、
そのメンバーを与えるのが先の文の場合は、分けます。

[fixture: statements-one-per-line/split-after-block-before-later-semicolon-subgraph-kept]
[fixture: statements-one-per-line/split-after-block-before-later-semicolon]
[fixture: statements-one-per-line/swimlane-split-after-block-before-later-semicolon-subgraph]
[fixture: statements-one-per-line/split-after-block-after-earlier-semicolon-subgraph]

読み方が変わる場合は、それを変える `:` と `#` の間の隙間について、
空白があるかないかを書かれたままにします。
`A-->click;style A fill:red;B["a:b"]-->C#35;` では、
ラベルの `:` が矢印を越えて `#` に届きます。
その矢印のどちら側に空白を入れても、
mermaid.js は `#35;` をエンティティとして読み、行を拒否します。
そこで、スイムレーンでも同じく、
`A --> click;style A fill: red;B["a:b"]-->C#35;` と印字します。
規則はディレクティブを除いた行を読むので、
矢印の横にディレクティブがあっても同じです。
次の場合も同じです。
矢印の先が `C["#x;` と続きの `y"]` で、空白を入れるとラベルが変わる場合。
`;C#35;` の前の呼び出し `f(style:x,#y)` で、コンマの後の隙間の場合。
`style` や `classDef` がラベルの続きの行にある場合。

[fixture: statements-one-per-line/edge-before-entity]
[fixture: statements-one-per-line/swimlane-edge-before-entity]
[fixture: statements-one-per-line/directive-before-edge]
[fixture: statements-one-per-line/edge-before-value]
[fixture: statements-one-per-line/argument-gap]
[fixture: statements-one-per-line/continued-label]

空白を取ると `:` が `#` に届くようになる所でも、同じ理由で空白を残します。
`A-->click;style A fill:red;` の後の `B:[ #z];D` や `subgraph a: [#x];D` では、
取ると規則が `D` の前の `;` を無視します。
`B:[ #z]-->click;` では `click` の後に要る `;` を、
`B:[ #z];;` では subgraph のメンバーに数える `;` を無視します。
subgraph の外では、ほかの `;` の後の `;` と、
説明ブロックの `}` の後の `;` は何も区切らないので、
`B:[ #z];;D` は `B:[#z];;D` と印字します。
subgraph の `end` の後の `;` は次の語を離しているので、
`B:[ #z];end;D` の空白は残します。
`B:[ #z];` で終わる行は、改行が文を終えるので `B:[#z];` と印字します。
その `;` の後にディレクティブがあっても同じです。
`N:[ #z]-->direction;` の頂点 `direction` の後も、
下の行で次に来るテキストが
[方向の値](../../spec/docs/diagrams/flowchart.ja.md#文の文脈) でなければ、
改行で文が終わります。
それが `TB` なら、`;` を失うと 2 行が 1 つの方向の文になります。
値の前に空行、コメント行、印字で落とす `;` があっても同じです。
`;` は、その行に単独で書いた形でも、`;TB` の形でもかまいません。
印字に残る `;` があれば、値と `direction` はつながりません。
id が `;` の subgraph がある図の subgraph の中の `;`
（[セミコロン](#セミコロン)）と、
`;TB-->click;` のように文をまとめたまま残す行の先頭の `;` がそうです。

[fixture: statements-one-per-line/label-gap-before-separator]
[fixture: statements-one-per-line/label-gap-before-second-separator]
[fixture: statements-one-per-line/label-gap-before-block-separator]
[fixture: statements-one-per-line/label-gap-before-separator-after-end]
[fixture: statements-one-per-line/heading-gap]
[fixture: statements-one-per-line/required-terminator]
[fixture: statements-one-per-line/empty-statement]
[fixture: statements-one-per-line/label-gap-before-end]
[fixture: statements-one-per-line/label-before-directive]
[fixture: statements-one-per-line/call-before-directive]
[fixture: statements-one-per-line/direction-at-end]
[fixture: statements-one-per-line/direction-before-value]
[fixture: statements-one-per-line/direction-before-value-after-empty-line]
[fixture: statements-one-per-line/direction-before-value-after-semicolon]
[fixture: statements-one-per-line/direction-before-semicolon-in-subgraph]
[fixture: statements-one-per-line/direction-before-semicolon-of-joined-line]
[fixture: statements-one-per-line/direction-before-semicolon-of-verbatim-line]

`A-->click;style A fill:red;` の後の `B:[%%{init: {}}%% %%#z];D` では、
ラベルの先頭の `%%` をディレクティブに付けて印字します。
`:` が `#` に届かず、`;` が引き続き `D` の前で文を区切るよう、
空白はディレクティブの前に置きます。

[fixture: statements-one-per-line/directive-before-percent-label]

次の場合は、隙間を通常どおり整えます。
`B["a:b"]-->C#35;` の前に `X["q:#"]` があるときのように、
規則が同じ `;` を無視し続ける場合。
`B["a: b" ]-->C[#z];D` のように、ほかの空白が `:` を `#` に届かせない場合。
`B["a:b"]-->C[#z];` のように、新たに読まれる `;` が行を終えるだけの場合。

[fixture: statements-one-per-line/edge-after-another-match]
[fixture: statements-one-per-line/blank-in-label]
[fixture: statements-one-per-line/edge-before-separator]

その行の `style`、`classDef`、`linkStyle` の文のスタイルは、
整えると読み方が変わり、ほかの隙間を書かれたままにしてもそれを防げないときに、
並びの中の空白を書かれたままにします。
色の 16 進の数字は、このときも小文字にします。
例えば、`#f00;` がエンティティになると mermaid.js が行を拒否するので、
`A-->click;style A fill:#f00;` は `A --> click;style A fill:#f00;` と印字し、
`A-->click;style A fill:#F00;` も同じに印字します。

[fixture: statements-one-per-line/style-before-ignored-semicolon-on-kept-line-kept]
[fixture:
statements-one-per-line/style-before-ignored-semicolon-on-swimlane-kept-line-kept]
[fixture: statements-one-per-line/style-color-before-ignored-semicolon]
[test: U+2028 after the ignored `;` of a flowchart style on a kept line]
[test: U+2028 before a flowchart style on a kept line whose `;` is ignored]

`style` の規則が数えるのは、`style` より後ろにあり、
`;` より前の `#` に空白なしで届く `:` だけです。
`classDef` の規則も、`classDef` より後ろの `:` を同じように数えます。
`B["q:#"]-->click;style A fill:#f00;` では、
ラベルの `:` は `style` より前にあるので、`fill:#f00` は書かれたままです。

[fixture: statements-one-per-line/colon-before-style]

`fill:red:x,#f00;` では、コンマの後に空白を入れると、
2 つ目の `:` からも `#` に届かなくなります。
`x\:y:#f00;` では、最初の `:` がエスケープされているので、
空白が入るのは 2 つ目の `:` の後です。
どちらも書かれたままにします。
`fill:red,x\:#f00;` は、`fill: red, x\:#f00;` と印字しても、
エスケープされた `:` が `#` に届くので、`;` は無視されたままです。

[fixture: statements-one-per-line/style-comma-before-hash]
[fixture: statements-one-per-line/style-escaped-colon-before-colon]
[fixture: statements-one-per-line/style-escaped-colon-before-hash]

整形した後も行の規則が同じ `;` を無視するときは、
この比べではスタイルを書かれたままにしません。
`style` より後ろにラベル `B["q:#"]` がある行がこれに当たります。
新たに読まれる `;` が文を区切るだけのときも同じです。
`A-->click;style A fill:#f00,stroke-width:2px;` は
`A --> click;style A fill: #f00, stroke-width: 2px;` に印字し、
末尾に `;` のない `A-->click;style A fill:#f00` は、
`A --> click;style A fill: #f00` に印字します。

[fixture:
statements-one-per-line/style-on-kept-line-with-harmless-ignored-semicolon]
[fixture: statements-one-per-line/style-on-kept-line-without-ignored-semicolon]

`A-->click;style A fill:red;` の後の
`linkStyle 0 stroke:red:x ,fill#f00,stroke-width:2px;C-->D` では、
コンマの前の空白を取ると、`x` の前の `:` が `#` に届きます。
すると規則が `C-->D` の前の `;` を無視するので、
その行のスタイルは書かれたままにします。

[fixture: statements-one-per-line/link-style-comma-would-hide-semicolon]

スタイルとほかの隙間は、まとめて判断します。
`B["a:b"]-->C#35;` の前の `A-->click;style A fill:#f00,stroke:red;`
のスタイルは、通常どおり整えます。
矢印に空白がなければ、ラベルの `:` で規則が `;` を無視し続けるからです。
`B["a: b"]` のときは、`#` に届く `:` が `fill:#f00` のものだけなので、
スタイルを書かれたままにして矢印に空白を入れます。
`B:[ #z];C#35;` の前では両方を整えます。
`B:[#z]` で規則が同じ `;` を無視するからです。

[fixture: statements-one-per-line/style-and-edge]
[fixture: statements-one-per-line/style-with-blank-in-label]
[fixture: statements-one-per-line/style-and-label-gap]

`accTitle:` や `accDescr:` は行末まで読みます。
[コロンで印字する説明ブロック](./compatibility.ja.md#1-行の説明ブロック)
も同じです。
`A-->click;style A fill:#f00,stroke:red;accDescr {d};` では、
スタイルの空白を整えてコロンで印字すると、最後の `;` が説明に入ります。
そこで `A --> click;style A fill:#f00,stroke:red;accDescr: d;` と印字します。
スイムレーンでも同じです。
`fill:#f00` の `:` が `#` に届くので、説明は `d` のままです。
最後の `;` の前の空白は落とします。
本文の前にディレクティブがあるときは、
行末は `accDescr: %%{init: {}}%% d;` になります。
`red` の後に改行しない空白があるときは、
その空白のために波括弧を含む行全体を書かれたままにします。

[fixture: statements-one-per-line/style-before-ignored-semicolon-on-kept-line-kept]
[fixture: statements-one-per-line/style-before-description-block]
[fixture: statements-one-per-line/swimlane-style-before-description-block]
[fixture: statements-one-per-line/description-block-space-before-ignored-semicolon]
[fixture: statements-one-per-line/style-before-description-block-with-directive]
[test: U+00A0 after a flowchart style before a description block]

`A-->click;style A fill:red;B["a:b"]-->C[#z];accDescr {d};` では、
最後の `;` が無視されるには、
ラベルの `:` が矢印を越えて `#` に届く必要があります。
2 つ目の矢印の両側には空白を入れず、最初の矢印とスタイルの空白を整え、
`A --> click;style A fill: red;B["a:b"]-->C[#z];accDescr: d;` と印字します。

[fixture: statements-one-per-line/edge-before-description-block]

どちらの例でも、`accDescr {d};` の前に `subgraph s;` があり、
`end` が後の行にあるときは、同じ間隔を保つと最後の `;` が説明に入りません。
見出しの行の末尾は `accDescr: d;` になります。
入れ子のサブグラフ、図の見出しの行にあるタイトル付きのサブグラフ、
スイムレーンの `classDef` に続くサブグラフでも同じです。
`accDescr {hasOwnProperty};` のときは、
行末は `accDescr: hasOwnProperty;` になります。
スタイルの後に改行しない空白があるときは、見出しの行も書かれたままにします。

[fixture: statements-one-per-line/style-before-subgraph-description-kept]
[fixture: statements-one-per-line/edge-before-subgraph-description-kept]
[fixture: statements-one-per-line/subgraph-description-has-own-property]
[fixture: statements-one-per-line/subgraph-description-on-diagram-header]
[fixture: statements-one-per-line/nested-subgraph-description-kept]
[fixture: statements-one-per-line/swimlane-subgraph-description-kept]
[test: U+00A0 after a style before a subgraph header with a description block]

`A-->click;` が見出しと同じ行にあり、
`X-->Y` の次の行で説明が `B-->click;style B fill:#f00,stroke:red;`
に続くときも、本文を字下げし、`X-->Y` を `X --> Y` と印字します。
説明の行は `B --> click;` で始まり、`accDescr: d;` で終わります。
ディレクティブがあるときは、行末は `accDescr: %%{init: {}}%% d;` になります。
説明が見出しの行にあり、`X-->Y` の後に `Z;end` が続くときは、
`Z` と `end` を別々の行に印字します。

[fixture: statements-one-per-line/joined-header-and-body-description]
[fixture: statements-one-per-line/joined-header-and-body-description-with-directive]
[fixture: statements-one-per-line/description-on-header-and-joined-end]

サブグラフの中では、
`B:[ #z]` の空白とスタイルの並びの空白が両方とも必要な場合があります。
`A-->click;` で始まる行で、
`classDef k fill:#f00,stroke:red;style A fill:red;` の後に
`B:[ #z];;accDescr {d};` が続く場合です。
`B:[#z]` と印字すると、`style` と `classDef` の両方の規則が当たり、
最後の `;` とサブグラフの要素になる `;` が無視されます。
一方、`B:[ #z]` の空白を残してスタイルの空白を整えると、
どちらの規則も当たりません。
そこで両方のスタイルの並びを保ち、`B:[ #z];;accDescr: d;` と印字します。
要素の `;` は残り、説明は `d` のままです。
前の 2 文が `style A fill:#f00,stroke:red;classDef k fill:red;` でも同じです。
`B:[ #z];accDescr {a};;accDescr {d};` では、
1 つ目の説明の後の 2 つの `;` は同じメンバーを与え、
規則が無視するのはその 2 つ目と末尾の `;` だけです。
そのため空白を整え、行末は `B:[#z];accDescr { a };;accDescr: d;` になります。

[fixture: statements-one-per-line/classdef-before-style-and-description]
[fixture: statements-one-per-line/style-before-classdef-and-description]
[fixture: statements-one-per-line/member-between-descriptions]

`A-->click;` のために `subgraph s;accDescr {d};end`
が前の文と同じ行に残るときは、`end` を自分の行に移します。
そのため見出しの行の末尾は `subgraph s;accDescr: d;` になります。
スタイルと矢印のどちらで最後の `;` が無視される場合も同じです。
サブグラフの本文の行でも同じように `end` を分けます。
`A-->click;style A fill:#f00,stroke:red;accDescr {d};end` では、
スタイルに空白を入れないので、行末は `accDescr: d;` になり、
説明は `d` のままです。
開き波括弧の前のディレクティブは、
`subgraph s;accDescr %%{init: {}}%%: d;` のようにコロンの前に残します。
`style A fill:#f00,stroke:red;subgraph s;accDescr {d};end` では、
文が別々の行に分かれるので、見出しの行には `subgraph s` だけを印字し、
次の行に `accDescr: d` を印字します。

[fixture: statements-one-per-line/style-before-subgraph-description-block]
[fixture: statements-one-per-line/edge-before-subgraph-description-block]
[fixture: statements-one-per-line/description-before-subgraph-end]
[fixture: statements-one-per-line/subgraph-description-with-directive]
[fixture: statements-one-per-line/subgraph-description-block-split]

説明の中の `a:#x` によって同じ `;` が無視されるときも、
空のブロックの後で新たに読まれる `;` が説明に入らないときも、
スタイルは通常どおり整えます。
文をまとめた行の整形後も mermaid.js がブロックの後の `;` を読むときは、
`style A fill: red;accDescr { d };` のように波括弧を残します。

[fixture: statements-one-per-line/style-before-block-with-colon-and-hash]
[fixture: statements-one-per-line/style-before-empty-description-block]
[fixture: statements-one-per-line/description-block-before-read-semicolon]

最上位の `A-->click;style A fill:red;B:[ #z];accDescr {d};` では、
`B:[#z]` と印字すると、行の規則が最後の `;` を無視します。
このとき、1 回の整形で `accDescr: d;` と印字します。
`;` の前に空白があるときも、`;` の前か後にディレクティブがあるときも同じです。
空のブロックはコロンの形にならず、`B:[ #z];accDescr {};` のように、
その前の空白も取ります。
`call f(style:x );B[#z]` の `)` の前や、
スイムレーンの `stroke:red:x ,fill#f00` のコンマの前の空白を取るときも、
同じようにコロンの形にします。

[fixture: statements-one-per-line/label-gap-before-description-with-directive]
[fixture: statements-one-per-line/label-gap-before-empty-description]
[fixture: statements-one-per-line/label-before-description-block]
[fixture: statements-one-per-line/space-before-description-semicolon]
[fixture: statements-one-per-line/directive-after-description-semicolon]
[fixture: statements-one-per-line/call-before-description-block]
[fixture: statements-one-per-line/swimlane-link-style-before-description-block]

ブロック内の本文の末尾にディレクティブが接するときは、
コロンの形では `accDescr: d %%{init: {}}%%;` のように間に空白を 1 つ置きます。

[fixture: statements-one-per-line/directive-touching-description-text]

`B:[ #z]` の前に `classDef` と `style` があるとき、`B:[#z]` と印字すると、
2 つの規則が行末の `;` と `accDescr` の直前の `;` を無視することがあります。
`style B stroke: red;accDescr {d};` では、説明がスタイルに入ってしまいます。
そのため、`#z` の前の空白と波括弧を残します。
この判断は行ごとに行います。
次の行の `C-->click;style C fill: red;D:[ #y];accDescr {last};` は、
`C --> click;style C fill: red;D:[#y];accDescr: last;` と印字します。

[fixture: statements-one-per-line/class-and-style-before-description]
[fixture: statements-one-per-line/two-lines-with-description-blocks]

サブグラフの中では、最後の `;` はサブグラフの要素です。
本文の行でも、説明の直前に `subgraph s;` がある行でも、`#z` の前の空白を残し、
`accDescr { d };` と印字します。
どちらの場合も、`;` の直後に書かれた `end` は次の行に移します。
スイムレーンのサブグラフでも要素の `;` を残します。

[fixture: statements-one-per-line/label-before-description-block-in-subgraph]
[fixture: statements-one-per-line/label-before-subgraph-description]
[fixture: statements-one-per-line/label-and-description-before-end]
[fixture: statements-one-per-line/label-before-subgraph-on-one-line]
[fixture: statements-one-per-line/swimlane-label-in-subgraph]

ブロックが空の `A-->click;style A fill:red;B:[ #z];accDescr {};` と、
`;` がもう 1 つ続く `A-->click;style A fill:red;B:[ #z];accDescr {d};;` では、
波括弧を残し、`B:[#z]` と印字します。

[fixture: statements-one-per-line/label-before-empty-description-block]
[fixture: statements-one-per-line/two-semicolons-after-description-block]

`A-->click;style A fill:red;accDescr{# d};` では、
`fill:red` の `:` が開き波括弧を越えて `#` に届きます。
`accDescr: # d` の空白で届かなくなるので、行全体を書かれたままにします。
開き波括弧の前や本文の前にディレクティブがあっても同じです。
`fill:#f00,stroke:red` のときは、`fill:#f00` の `:` が `#` に届くように、
スタイルに空白を入れません。
そのため `A --> click;style A fill:#f00,stroke:red;accDescr: # d;`
と印字できます。
`A-->click;style A fill:red;B:[ #z];C["q:"];accDescr{# d};` では、
`B:[#z]` と印字すると別の `:` が `#` に届くので、
行末は `accDescr: # d;` になり、説明は `# d` のままです。

[fixture: statements-one-per-line/block-opening-gap]
[fixture: statements-one-per-line/block-opening-gap-before-brace-directive]
[fixture: statements-one-per-line/block-opening-gap-before-text-directive]
[fixture: statements-one-per-line/block-opening-gap-with-style]
[fixture: statements-one-per-line/block-opening-gap-with-label]

`accDescr: # d` の空白で行の規則の一致が切れて、
行の手前のブロックの後の `;` が無視されなくなることもあります。
手前のブロックは、その `;` が読まれる行と同じ形で印字します。
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;accDescr {a:};accDescr{# d};`
では、空白が入ると `{a:}` の後の `;` が読まれるので、
最初のブロックに空白を入れて `accDescr { a: }` にします。
そのブロックと `;` の間にディレクティブがあっても同じです。
行のほかの所の空白の変更でも規則の読みが変わるときは、合わせて判定します。
`A-->click;classDef k fill:red;style A fill:red;B:[ #z];accDescr {a:};accDescr{# d};`
は、`B:[#z]`、`accDescr { a: }`、`accDescr: # d` の形で印字します。

[fixture: accessibility-lines/block-padded-before-a-converted-block]
[fixture: accessibility-lines/swimlane-block-padded-before-a-converted-block]
[fixture: accessibility-lines/block-padded-past-a-directive-before-a-converted-block]
[fixture: accessibility-lines/block-padded-where-spacing-changes-the-semicolons]

この行の `B:[ #z]` に `C["q:"];accDescr%%{wrap}%%{# d};` が続くときは、
ディレクティブがあるためラベルの空白を整える前にコロンに書き換えます。
その時点で `;` が説明に入ってしまうので、行を書かれたままにします。
ディレクティブが本文の後にあるときは、ラベルとブロックの空白を一緒に整え、
行末は `accDescr: # d %%{wrap}%%;` になります。

[fixture: statements-one-per-line/label-before-block-with-brace-directive]
[fixture: statements-one-per-line/label-before-block-with-trailing-directive]

空白を整える前は `fill:#f00,stroke:red` によって、
整えた後は `B:[#z]` によって同じ `;` が無視されるときは、
本文の前にディレクティブがあってもコロンで印字します。

[fixture: statements-one-per-line/style-and-label-before-block-with-directive]

`A-->click;style A fill:red;accDescr{# note}` でも `:` は `#` に届きますが、
その `#` の後に `;` がありません。
行の規則は `red` の後の `;` を無視しないので、
`A --> click;style A fill: red;accDescr: # note` と印字します。

[fixture: statements-one-per-line/block-opening-gap-without-final-semicolon]

`style A fill:red;accDescr{# d};` では文が別々の行に分かれるので、`;` を落とし、
説明を `accDescr: # d` と印字します。
`style A fill:red;accDescr{%%{init: {}}%%# d};` では、
ディレクティブをコロンとともに印字すると、スタイルと同じ行に説明が残り、
`;` が説明に入ります。
そこで、行全体を書かれたままにします。

[fixture: statements-one-per-line/block-opening-gap-split]
[fixture: statements-one-per-line/block-opening-gap-directive-after-style]

説明ブロックが 1 行に 2 つあるときは、前のブロックをコロンの形にすると、
そこで行が分かれます。
[行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)は、
分かれた後の行ごとに働きます。
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a};accDescr {d};` では、
最初の行は `accDescr: %%{init: {}}%% # a` で終わります。
後のブロックは `style` のない行に移るので、前後の `;` はそれぞれ文になります。
最上位ではどちらも落とし、`accDescr: d` と印字します。
id が `;` の subgraph がある図では、サブグラフの本文でも、
見出しの行の `subgraph s["x:"];` の後でも、それぞれの `;` を独立した行に印字し、
その間に `accDescr: d` を印字します。
ほかの図のサブグラフでは、最上位と同じようにどちらも落とします。

[fixture: statements-one-per-line/two-descriptions-after-label]
[fixture: statements-one-per-line/two-descriptions-in-body]
[fixture: statements-one-per-line/two-descriptions-on-header]
[fixture: statements-one-per-line/two-descriptions-in-a-subgraph-with-dropped-semicolons]

後のブロックの `;` が、分けた後の行でも無視されるときは、
後のブロックもコロンの形にします。
サブグラフの中の `A-->click;B["style:"];accDescr{%%{init: {}}%%# a}` と、
続く `accDescr {style:#x};end` では、
前の説明の次の行に `accDescr: style:#x` を、その次の行に `end` を印字します。

[fixture: statements-one-per-line/two-descriptions-with-own-trigger]

フローチャートやスイムレーンのサブグラフでは、
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a}accDescr {d};end`
の行全体を書かれたままにします。
`a` の後で行を分けると、後のブロックが `style` のない行に移ります。
すると、行の規則が `end` の前の `;` を読み、サブグラフにメンバーが増えます。

[fixture: statements-one-per-line/adjacent-descriptions-before-end]
[fixture: statements-one-per-line/swimlane-adjacent-descriptions-before-end]

ブロックの間に空白、ディレクティブ、`;`、`;;` があるときも行全体を残します。
サブグラフにすでに `;` というメンバーがある場合も含め、
どの場合も行を分けると mermaid.js が `end` の前の `;` を読むからです。

[fixture: statements-one-per-line/spaced-descriptions-before-end]
[fixture: statements-one-per-line/directive-between-descriptions-before-end]
[fixture: statements-one-per-line/two-descriptions-after-label-before-end]
[fixture: statements-one-per-line/two-semicolons-between-descriptions-before-end]

分けると、
規則が無視していた `;` が `accTitle:` や `accDescr:` の行に取り込まれる場合も、
ブロックの波かっこを残します。
その行の `:` の前にディレクティブがあってもなくても同じです。
`A-->click;` の後の `accDescr %%{x}%%{style:#x}accTitle: label;` は、
`A --> click` の行に `accDescr %%{x}%% { style:#x }accTitle: label;`
と印字します。

[fixture: statements-one-per-line/description-before-accessibility-title]
[fixture: statements-one-per-line/description-before-accessibility-title-after-directive]
[fixture: statements-one-per-line/description-before-accessibility-description]
[fixture: statements-one-per-line/description-before-accessibility-description-after-directive]

`A-->click;B["style:#x"];accDescr %%{x}%%{a};accDescr {d};` では、
ラベルの中だけで行の規則の `:` が `#` に届きます。
`a` の後で行を分けると、頂点と前の説明を区切る `;` が無視されます。
そこで、前のブロックの波かっこを残して同じ行に置き、
`A --> click;B["style:#x"];accDescr %%{x}%% { a };accDescr: d;` と印字します。
最後の `;` は無視されたままです。
ツールチップの中で一致する `click A "/u" "style:#x";` の後でも同じです。

[fixture: statements-one-per-line/two-descriptions-after-label-with-hash]
[fixture: statements-one-per-line/two-descriptions-after-tooltip-with-hash]

`B["style:#x"]` の後が `;;` なら、
`a` の後で行を分けても最初の `;` が区切りとして残ります。
最上位では、
`A-->click;B["style:#x"];;accDescr %%{x}%%: a` と `accDescr: d`
を別々の行に印字します。

[fixture: statements-one-per-line/two-descriptions-after-double-semicolon]

`A-->click;style A fill:#f00,stroke:red;` に続く `accDescr {a};accDescr {d};`
は、`accDescr { a };accDescr: d;` と印字します。
`a` の後にディレクティブがあるときは、
`accDescr {a%%{init: {}}%%};accDescr: d;` と印字します。
後の文が同じ行に残るので、前のブロックには波かっこを残します。
最後の `;` が説明に入らないように、スタイルの並びをそのまま保ちます。

[fixture: statements-one-per-line/two-descriptions-without-directives]
[fixture: statements-one-per-line/two-descriptions-after-text]

同じスタイルに `accDescr %%{x}%%{a};accDescr {d};` が続くときは、
開き波かっこの前にディレクティブがあるので、
前の説明をコロンの形にすると `a` の後で行が分かれます。
すると、最初の行の最後の `;` は `stroke:red` の後のものになります。
これを無視すると説明がスタイルに入るので、前のブロックの波かっこを残し、
`accDescr %%{x}%% { a };accDescr: d;` を同じ行に印字します。
後のブロックが `accDescr %%{x}%%{d};` のときは、
行を分けると後の説明も `d;` に変わるので、両方の波かっこを残します。
サブグラフの中でスタイルに `accDescr {%%{init: {}}%%a};accDescr {d};end`
が続くときも、`a` の後で行を分けると `stroke:red` の後の `;` が無視されます。
この行は、`end` も含めて書かれたままにします。

[fixture: statements-one-per-line/two-descriptions-before-brace]
[fixture: statements-one-per-line/two-descriptions-with-directives]
[fixture: statements-one-per-line/two-descriptions-before-end]

前のブロックの後に文が続くときも、波かっこを残します。
同じスタイルの後の `accDescr %%{x}%%{a};B;` の `B;` がその例です。
その行に `accDescr %%{x}%% { a };B;` と印字し、スタイルは書かれたままです。

[fixture: statements-one-per-line/description-before-statement-after-style]

サブグラフの `end` は、その前で行を終えると、2 つの文を区切るのに要る `;` か、
値の中の `;` を行の規則が無視する場合、まとめた行に残します。
`B["style:#x"]-->click;style A fill:#f00,stroke:red;accDescr {} end;` では、
`accDescr` の前の `;` がないと mermaid.js がテキストを拒否します。
`accDescr {x;y}end;` の `x` の後の `;` は、値の中の `;` です。

[fixture: statements-one-per-line/end-kept-before-separator-after-style]
[fixture: statements-one-per-line/end-kept-before-separator-after-label]
[fixture: statements-one-per-line/end-kept-before-semicolon-in-value]
[fixture: statements-one-per-line/swimlane-end-kept-before-semicolon-in-value]

分けることで無視される `;` が行の終わりのものだけで、
どの文もそれを必要としないときは、`end` を次の行に移します。
`B["style:#x"];C;end;` がその例です。

[fixture: statements-one-per-line/end-moves-after-ignored-semicolon-at-line-end]
[fixture: statements-one-per-line/end-moves-on-line-kept-for-click]
[fixture: statements-one-per-line/end-moves-after-vertex-shape]

行に入る空白で行の規則の一致がなくなり、`;` が無視されなくなるときも移します。
`A-->click;style A fill:#f00,stroke:red;accDescr {x};end;` ではスタイルの値に、
`A-->click;B["style:"]-->C[#z];accDescr {} end;`
では矢印の前後に空白が入ります。

[fixture: statements-one-per-line/end-moves-where-spacing-ends-style-match]
[fixture: statements-one-per-line/end-moves-where-spacing-ends-style-match-after-click]
[fixture: statements-one-per-line/end-moves-where-spacing-ends-arrow-match]

行の中で前にディレクティブしかない `end` は、前の行につなぎません。
文がその `end` の後に残る行でも同じです。
`B` の行の次が `%%{x}%% end;C[style:#x;];D[y;]` なら、
ディレクティブを 1 行に置き、次の行を `end;C[style:#x;];D[y;]` にします。

[fixture: statements-one-per-line/end-after-directive-before-kept-statement]
[fixture: statements-one-per-line/end-after-directive-with-line-break-before-kept-statement]
[fixture: statements-one-per-line/end-after-empty-line-and-directive-before-kept-statement]
[fixture: statements-one-per-line/nested-ends-after-directive-before-kept-statement]
[fixture: statements-one-per-line/swimlane-end-after-directive-before-kept-statement]
[test: U+2028 between a directive and an `end` that starts a kept line, in a flowchart]

空の説明ブロックは何も読まれないので、ほとんどの場所で、
その前の `;` は要りません。
`A-->click;B["style:#x"];accDescr {} end;` の `end` は移します。
`;` の後に空白がある `B["style:#x"]-->click;C-->D; accDescr {} end;`
も同じです。
改行を読み取る `click`、`call`、`href` の後では、`;` が要ります。
スタイル、クラス定義、リンクスタイルの文の後では、
値とブロックの間に空白がないときに `;` が要ります。
値がブロックにつながって読まれるからです。
`style A fill:red; accDescr {}` の `;` の後や、
`style B fill:red %%{init: {}}%%;accDescr {}` のディレクティブの前のように、
値の後に空白があるときは要りません。
文とブロックの間に空白があるときは、間にディレクティブがあっても、
`class` 文や `click` 文、
`linkStyle 0 interpolate basis` のようにスタイルのないリンクスタイル、
サブグラフの見出しの後で `;` が要ります。
これらは空白の先まで読み進めます。
`B["style:#x"]-->click;click B href "u"; accDescr {} end;` では、
`"u"` の後の `;` がないと mermaid.js がテキストを拒否します。
`;` がブロックに接しているときは、
`;` がないと直前の文字列と `accDescr` が 1 つの ID
か名前に読まれる場合に要ります。
`C-->D`、`end`、`class R review-`、`C-->D.` の後がそうです。
`accDescr` の位置で別の単位が始まる `C-->1`、`C-->D:`、`C-->default*`、
`click B href "u"` の後では、`end` を移します。
ブロックが別の行になる `a-click; accDescr {}` の後では、`end` を移します。
`accDescr; accDescr {}` の後でも、その前に値の `;` がなくても `end` を移します。
空のブロックの前の `;` は、2 回目の整形でも残るからです。
`end` を移すと、そのようなブロックの前で行を終える `;` は無視されるようになり、
整形は無視されるほかの `;` と同じ形で、1 回目に印字します。
`B["style:#x"]-->click;` の後の `C-->D ; accDescr {} end;` と
`C-->D;%%{init: {}}%% accDescr {} end;` も行を分けます。

[fixture: statements-one-per-line/end-moves-before-empty-description-after-spaced-semicolon]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-semicolon-and-spaced-directive]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-directive-and-spaced-semicolon]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-spaced-directives]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-semicolon-and-touching-directive]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-touching-directive]
[fixture: statements-one-per-line/end-moves-before-empty-description-after-style-and-directive]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-style]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-class-definition]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-link-style]
[fixture: statements-one-per-line/end-kept-before-spaced-empty-description-after-interpolate]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-style-and-directive]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-id-and-directive]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-subgraph-id]
[fixture: statements-one-per-line/end-moves-before-empty-description]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-word]
[fixture: statements-one-per-line/end-kept-before-separator-after-style]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-class-definition]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-link-style]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-click]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-click-call]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-directive-and-space]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-class]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-subgraph-title]
[fixture: statements-one-per-line/end-moves-before-empty-description-touching-click]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-word]
[fixture: statements-one-per-line/end-moves-before-empty-description-touching-number]
[fixture: statements-one-per-line/end-moves-before-empty-description-touching-colon]
[fixture: statements-one-per-line/end-moves-before-empty-description-touching-keyword-and-mark]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-hyphen]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-dot]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-dot-and-directive]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-id-holding-mark]
[fixture: statements-one-per-line/end-moves-before-spaced-empty-description-after-accessibility-word]
[fixture: statements-one-per-line/end-kept-before-spaced-empty-description-after-digits-and-word]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-id]
[fixture: statements-one-per-line/end-kept-before-empty-description-after-inner-end]

`click`、`call`、`href` は、`;` の代わりの改行を読み取ります。
そのため、`B["style:#x"]-->click;end;` の後では `end` を残します。
これらの語が、それだけで 1 つになる単位の後に続くときも同じです。
数字の後の `1click` と `23call`、`*` の後の `*click`、
キーワードと `*` の後の `v*click`、`default*click`、
サブグラフ名の `graph*click` がそうです。
mermaid.js は `a-click`、`a*click`、
`fill:x-click` の中にそのような語を読まないので、その後の `end` を移します。
`B["style:#x"]-->a-click;end;` は、`;` を除いて、
`a-click` と `end` を別の行に印字します。
`accTitle` と `accDescr` が改行を読み取るのは、`:` か `{` の前だけなので、
これらの後の `end` は移します。
行の中の前の `;` が残るなら、行はまとめたままにします。
残る `;` は、値の中のものか、改行を読み取る語の後のものです。
`x["style:#x;"]-->accDescr; end;` がその例です。
残る `;` がない `B["style:#x"]-->accDescr;end;` では、文ごとに行を分けます。
その `;` の後にディレクティブがあれば、`;` は残り、`end` だけを移します。
`x["style:#y"]-->accDescr; %%{a}%% end;` がその例です。
数の後の `B["style:#x"]-->1accDescr;end;` では、
mermaid.js はそこで語を読まないので、同じく `end` を移します。

[fixture: statements-one-per-line/end-kept-after-word]
[fixture: statements-one-per-line/end-kept-after-number-and-word]
[fixture: statements-one-per-line/end-moves-after-id-ending-with-word]
[fixture: statements-one-per-line/swimlane-end-moves-after-id-ending-with-word]
[fixture: statements-one-per-line/end-moves-after-style-text-ending-with-id]
[fixture: statements-one-per-line/end-kept-after-mark-word]
[fixture: statements-one-per-line/end-moves-after-id-holding-mark]
[fixture: statements-one-per-line/end-moves-after-id-ending-with-word-behind-word]
[fixture: statements-one-per-line/end-moves-after-id-ending-with-word-without-staying-semicolon]
[fixture: statements-one-per-line/end-moves-after-accessibility-word-without-staying-semicolon]
[fixture: statements-one-per-line/end-moved-past-semicolon-before-directive]
[fixture: statements-one-per-line/swimlane-end-moved-past-semicolon-before-directive]
[fixture: statements-one-per-line/end-moved-past-accessibility-title-semicolon-before-directive]
[fixture: statements-one-per-line/end-moves-after-digits-and-accessibility-word-without-staying-semicolon]
[fixture: statements-one-per-line/end-kept-after-digits-and-word-without-value-semicolon]
[fixture: statements-one-per-line/end-kept-after-digits-and-call]
[fixture: statements-one-per-line/end-kept-after-digits-and-href]
[fixture: statements-one-per-line/end-kept-after-v-and-word]
[fixture: statements-one-per-line/end-kept-after-default-and-word]
[fixture: statements-one-per-line/end-kept-after-style-keyword-in-name]
[fixture: statements-one-per-line/end-kept-after-header-word-in-name]
[fixture: statements-one-per-line/end-kept-after-container-word-in-name]
[fixture: statements-one-per-line/end-moves-after-accessibility-word]
[fixture: statements-one-per-line/end-moves-after-accessibility-word-behind-word]
[fixture: statements-one-per-line/end-moves-after-digits-and-accessibility-word]
[fixture: statements-one-per-line/end-moves-after-keyword-and-accessibility-word]

入力
([statements-one-per-line/separated-by-semicolons-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/separated-by-semicolons-input.mmd)):

```mmd
flowchart LR
  A --> B; B --> C; C --> D
  subgraph S; E; F; end
```

出力
([statements-one-per-line/separated-by-semicolons-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/separated-by-semicolons-output.mmd)):

```mmd
flowchart LR
  A --> B
  B --> C
  C --> D
  subgraph S
    E
    F
  end
```

入力
([statements-one-per-line/line-with-semicolon-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/line-with-semicolon-kept-input.mmd)):

```mmd
flowchart LR
A[style:#x;];
B["style:#x;"];
accTitle: style:#x;y;
C[style:#x;] --> D;
E[style:#x;];F[y;]
G[x;]; style H fill:#f00;
I[style:#x;]-->J;   -->L
```

出力
([statements-one-per-line/line-with-semicolon-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/line-with-semicolon-kept-output.mmd)):

```mmd
flowchart LR
  A[style:#x;];
  B["style:#x;"];
  accTitle: style:#x;y;
  C[style:#x;] --> D;
  E[style:#x;];F[y;]
  G[x;]
  style H fill: #f00
  I[style:#x;] --> J; --> L
```

文が id `accTitle`、`accDescr`、`click`、`call`、`href` のどれかで終わり、
次の文との間を `;` が区切るときも、文を行にまとめ、`;` をその位置に残します。
id が `A-->call;` のようにリンクの末尾にあるときも同じです。
文が id `direction` か `direction` で終わる id で終わり、
`;` の次の文字列が方向の値 (`TB`、`BT`、`RL`、`LR`、`TD`) のときも同じです。
そこで改行すると、mermaid.js は 2 行を方向の行として読みます。
値が続かなければ、文はそれぞれの行に置きます。
`A-->direction;B` は `A --> direction` と `B` に印字します。
数の後の語も同じです。
`v` と `*` の後の語も同じです。
`A-->1click`、`A--x1click`、`A-->v*click` の数字、`v`、`*` は、
それだけで 1 つの単位になるので、改行の前の `click` はキーワードです。
数の後の `accTitle` と `accDescr` は、次の文が `:` で始まるときだけ数えます。
この 2 語が改行を読み取るのは `:` か `{` の前だけで、
`{` で始まる文はないためです。
`A-->1accDescr;:` は 1 行のままにし、`A-->1accDescr;B` は行を分けます。
`accTitle:` と `accDescr:` の値の中では数えません。
mermaid.js は値を行末まで読むからです。
id が `;` の subgraph がある図では、
subgraph の中の `A-->1accDescr;;:` の 2 つ目の `;` は、
印字に残る空の文です（[セミコロン](#セミコロン)を参照）。
次の文が `:` で始まらないので、行を分けます。
subgraph の外の `A-->1accDescr;%%{x}%%;:` も行を分けます。
2 つの `;` の間のディレクティブは語の行に残り、その前の `;` も残るからです。
後の行にあるディレクティブは語の行に残らないので、
語の後で mermaid.js が読む最初の `;` は残ります。
ディレクティブの行で、その前に何があっても同じです。
`A-->a&1click`、`A-->a-click`、`A-->_click`、
`A-->xv*click` の語は 1 つの id の一部なので、行を分けます。
subgraph の外のように 2 つ目の `;` が落ちるところでは、
`A-->1accDescr;;:` は 1 行のままにします。

[fixture: statements-one-per-line/semicolon-after-word-between-others-kept]
[fixture: statements-one-per-line/direction-before-other-text]
[fixture: statements-one-per-line/semicolon-after-link-to-word-kept]
[fixture: statements-one-per-line/semicolon-after-word-not-at-end-split]
[fixture: statements-one-per-line/semicolon-after-word-before-a-moved-end-kept]
[fixture: statements-one-per-line/semicolon-after-word-after-a-number-kept]
[fixture: statements-one-per-line/semicolon-after-word-after-an-arrow-head-and-number-kept]
[fixture: statements-one-per-line/semicolon-after-word-after-a-v-kept]
[fixture: statements-one-per-line/semicolon-after-accessibility-word-after-a-number-kept]
[fixture: statements-one-per-line/semicolon-after-accessibility-word-after-a-number-split]
[fixture: statements-one-per-line/semicolon-after-accessibility-title-after-a-number-kept]
[fixture: statements-one-per-line/semicolon-after-accessibility-title-after-a-number-split]
[fixture: statements-one-per-line/semicolon-before-directive-and-colon-kept]
[fixture: statements-one-per-line/semicolon-before-empty-statement-and-colon-split]
[fixture: statements-one-per-line/semicolon-before-directive-between-semicolons-and-colon-split]
[fixture: statements-one-per-line/semicolon-before-directive-on-the-next-line-kept]
[fixture: statements-one-per-line/ignored-semicolon-before-directive-on-a-later-line-split]
[fixture: statements-one-per-line/semicolon-before-directive-on-a-later-line-between-semicolons-kept]
[fixture: statements-one-per-line/semicolon-before-directive-on-a-later-line-and-a-semicolon-line-kept]
[fixture: statements-one-per-line/semicolon-before-semicolon-lines-and-a-directive-kept]
[fixture: statements-one-per-line/accessibility-title-semicolon-before-directive-on-a-later-line-kept]
[fixture: statements-one-per-line/semicolon-before-comment-line-and-directive-on-a-later-line-kept]
[fixture: statements-one-per-line/semicolon-before-empty-line-and-directive-on-a-later-line-kept]
[fixture: statements-one-per-line/semicolon-before-two-directives-on-a-later-line-kept]
[fixture: statements-one-per-line/semicolon-before-two-line-directive-on-a-later-line-kept]
[fixture: statements-one-per-line/two-line-directive-between-semicolons-on-the-word-line-split]
[fixture: statements-one-per-line/semicolon-on-a-line-after-the-word-before-directive-kept]
[fixture: statements-one-per-line/semicolon-after-accessibility-title-value-ending-in-a-word-split]
[fixture: statements-one-per-line/semicolon-after-accessibility-description-value-before-directive-split]
[fixture: statements-one-per-line/semicolon-after-word-before-a-dropped-semicolon-in-a-subgraph]
[test: flowchart: keeps the ; after 1accDescr with U+2028 after it]
[test: flowchart: keeps the ; after 1accDescr with U+2029 after it]
[fixture: statements-one-per-line/semicolon-after-id-ending-in-a-word-split]
[fixture: statements-one-per-line/semicolon-after-id-ending-in-a-word-after-a-v-split]
[fixture: statements-one-per-line/semicolon-after-acc-descr-after-a-number-split]
[fixture: statements-one-per-line/semicolon-after-acc-descr-before-a-colon-on-a-later-line-kept]
[fixture: statements-one-per-line/semicolon-after-acc-title-before-a-directive-and-a-colon-kept]
[fixture: statements-one-per-line/semicolon-after-acc-descr-after-a-number-before-a-member-colon-split]
[fixture: statements-one-per-line/semicolon-after-acc-descr-before-a-dropped-semicolon-and-a-colon-kept]
[fixture: semicolons/end-kept-after-a-word-after-a-number]
[fixture: semicolons/end-kept-after-a-word-after-a-number-against-an-arrow]

mermaid.js は、これらの語の後の空白を、改行も含めて語と一緒に読むからです。
`accTitle ; :` は頂点 `accTitle` と `:` ですが、
`accTitle` と `:` を 2 行に書くとアクセシビリティのタイトルになります。

入力
([statements-one-per-line/semicolon-after-word-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-word-kept-input.mmd)):

```mmd
flowchart LR
accTitle ; :
direction ; TB
A-->direction; TB
call;B
href;C
accDescr ; :
D;click;E
F-->G;G-->H
directiondirection ; TB
A-->Bdirection; LR
```

出力
([statements-one-per-line/semicolon-after-word-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-word-kept-output.mmd)):

```mmd
flowchart LR
  accTitle ; :
  direction ; TB
  A --> direction; TB
  call;B
  href;C
  accDescr ; :
  D;click;E
  F --> G
  G --> H
  directiondirection ; TB
  A --> Bdirection; LR
```

同じ行で空の説明ブロックと `;` が続くスタイル文、クラス定義文、
リンクスタイル文は、ブロックと `;` と一緒に、それらがまたがる行のまま残します。
ブロックはトークンを読まないので、ブロックの前の空白が文の最後の単位を終わらせ、
ブロックの後の空白が、空白だけの最後のスタイルになります。
`classDef c` の後ろの空の説明ブロックをそれぞれの行に移して `;` を落とした形は、
対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
mermaid.js は、`style A`、`classDef c`、`linkStyle 0 interpolate basis` に、
空白と改行が続く形も拒否します。

文のいずれかのスタイルにテキストがあり、ブロックの最後の行でその後ろに `;`、
空白、タブしか続かないときは、文を終える `;` を落とします。
その `;` がなくても mermaid.js は同じものを描くためです。
`style A fill:red, accDescr {} ;` は `style A fill:red, accDescr {}`
と印字します。
行の規則が無視する `;` は、一緒に落とします。
それより後の `;` はそれぞれ 1 つの文で、subgraph ではメンバーになるので、
そういう文と同じに印字します（[セミコロン](#セミコロン)を参照）。
`subgraph ";"` もある図の subgraph の中の `style A fill:red, accDescr {} ;;`
は、`style A fill:red, accDescr {}` と、次の行の `;` として印字します。
落とすと行の前の方の `;` が行の規則の無視する `;` になるときは、すべて残します。
`linkStyle default interpolate basis accDescr {} ;` のように、
文のどのスタイルにもテキストがないときも `;` を残します。
`;` がないと、mermaid.js がその行を拒否するためです。

[fixture: statements-one-per-line/empty-style-description-semicolon-dropped]
[fixture: statements-one-per-line/empty-style-description-semicolon-after-semicolon-kept]
[fixture: statements-one-per-line/empty-interpolate-description-semicolon-kept]
[fixture: statements-one-per-line/empty-style-description-two-semicolons-kept]

入力
([statements-one-per-line/empty-style-before-block-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/empty-style-before-block-kept-input.mmd)):

```mmd
flowchart LR
A-->B
linkStyle 0 interpolate basis accDescr {} ;
classDef c accDescr {}accDescr {} ;
style A accDescr {
} ;B
```

出力
([statements-one-per-line/empty-style-before-block-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/empty-style-before-block-kept-output.mmd)):

```mmd
flowchart LR
  A --> B
  linkStyle 0 interpolate basis accDescr {} ;
  classDef c accDescr {}accDescr {} ;
  style A accDescr {
  } ;B
```

単語が subgraph の名前や、スタイル、クラス定義、
リンクスタイルのテキストの終わりにあるときも同じです。
その単語は `end`、`click`、`call`、`href` で、
名前やテキストを先頭から字句解析器と同じ単位に分けたとき、
単独の単位になる場合です。
単位の分け方は [文の文脈](../../spec/docs/diagrams/flowchart.ja.md#文の文脈)
にあります。
`fill:click`、`fill:1click`、`end` の前が文字列の名前 `"a"end` がその例です。

[fixture: statements-one-per-line/semicolon-after-style-text-word-kept]
[fixture: statements-one-per-line/semicolon-after-style-text-word-after-a-number-kept]
[fixture: statements-one-per-line/semicolon-after-style-text-not-word-split]
[fixture: statements-one-per-line/semicolon-after-name-word-after-a-string-kept]

`fillXclick`、`x-click`、`_click`、`a.click` のように、
単語がより長い単位の終わりの部分でしかない場合は、独立した単語ではないので、
`style A fillXclick;` の `;` は、`fillclick` の後と同じく落とします。

[fixture: statements-one-per-line/semicolon-after-style-text-after-capital-not-word-split]
[fixture: statements-one-per-line/semicolon-after-value-or-name-ending-in-a-word-split]

名前の中の `end` は、その後の空白を、改行も含めて取ります。
そのため、`subgraph Front end` に改行と `A` が続くと、名前は `Front end`、改行、
`A` で、メンバーはなく、`subgraph Front end ;` ではメンバー A があります。
`;` が後の行にあるときも、`;` はそのまま残り、その前の空白も書かれたまま、
`subgraph` の行の一部になります。
その `;` を取り除くと、対象にするどの版でも図が変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: flowchart/semicolon-after-end-name-2a3a795c]
[fixture: statements-one-per-line/name-semicolon-after-directive-line]

名前の後の改行を読むのは、`end`、`click`、`call`、`href` です。
`end` は、上のとおり改行を名前に取り込みます。
`click`、`call`、`href` は改行と合わせて 1 つの単位になり、
入力が拒否されるので、その後の `;` は残します。
名前は文と同じ単位で読みます。
文では（[文の文脈](../../spec/docs/diagrams/flowchart.ja.md#文の文脈)を参照）、
頂点の id の後と同じく、`click`、`call`、`href` は、
改行を含む空白が後に続くとキーワードになります。
一覧のほかの単語 `accTitle`、`accDescr` は、
文のテキストと一覧を共用しているために入っています。
そこで `;` を残しても、mermaid.js が読むものは変わりません。
`direction` で終わる名前の後の `;` は、id の後と同じく、
方向の値が続くときだけ残ります。

[fixture: statements-one-per-line/semicolon-after-name-word-kept]
[fixture: statements-one-per-line/direction-name-before-value]
[corpus fixture: flowchart/name-semicolon-whitespace-0c9483e4]
[corpus fixture: flowchart/name-semicolon-whitespace-0fd5a434]
[corpus fixture: flowchart/name-semicolon-whitespace-05fd0f99]
[corpus fixture: flowchart/lex-click-keyword-line-feed]
[corpus fixture: flowchart/lex-call-keyword-line-feed]
[corpus fixture: flowchart/lex-href-keyword-line-feed]

`Front pend` と `Front endx` は、単語で終わりません。

[fixture: statements-one-per-line/semicolon-after-name-not-end-dropped]

ディレクティブが単語を切っていても同じです。
mermaid.js はテキストを読む前にディレクティブを取り除くからです。

[fixture: statements-one-per-line/semicolon-after-word-cut-by-directive-kept]

`accTitle` で終わる名前の後の `;` は独立した文として、
subgraph 内の単独の行に置きます。
subgraph のメンバーの 1 つだからです。

[fixture: statements-one-per-line/name-followed-by-empty-statement]

入力
([statements-one-per-line/semicolon-after-end-name-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-end-name-kept-input.mmd)):

```mmd
flowchart LR
subgraph Front end ;
A
end
subgraph "S" end;
B
end
style B fill:click;
C
classDef c href;D
subgraph T end

  ;
D
end
```

出力
([statements-one-per-line/semicolon-after-end-name-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/semicolon-after-end-name-kept-output.mmd)):

```mmd
flowchart LR
  subgraph Front end ;
    A
  end
  subgraph "S" end;
    B
  end
  style B fill: click;
  C
  classDef c href;D
  subgraph T end

  ;
    D
  end
```

同じ行で `;` や説明ブロックの `}` の後に続く `%%` （`A;%%x`、`A; %%x`、
`accDescr {y}%%z` など）は、前に空白があってもなくても、
mermaid.js ではコメントを始めません。
テキストの始まりで、頂点 `%%x` になります。
単独の行に移すと、対象にするどの版でも図が変わるので、
その行は書かれたとおりにトークンを保ち、文は単独の行に移しません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: statements-one-per-line/glued-percent-after-label-kept]
[fixture: statements-one-per-line/percent-token-after-whitespace-kept]
[fixture: statements-one-per-line/percent-token-after-block-and-directive-kept]
[fixture: statements-one-per-line/percent-token-in-subgraph-kept]

ラベルやリンクのテキストの中の `%%` は文を始めず、
その行はほかと同じように整形します。

[fixture: statements-one-per-line/percent-in-label-formatted]

入力
([statements-one-per-line/glued-percent-token-kept-input.mmd](../tests/fixtures/flowchart/statements-one-per-line/glued-percent-token-kept-input.mmd)):

```mmd
flowchart LR
A;%%x
B
accDescr {y}%%z
C --> D
```

出力
([statements-one-per-line/glued-percent-token-kept-output.mmd](../tests/fixtures/flowchart/statements-one-per-line/glued-percent-token-kept-output.mmd)):

```mmd
flowchart LR
  A;%%x
  B
  accDescr {y}%%z
  C --> D
```

### セミコロン

文の終わりの `;` は取り除き、
トップレベルか subgraph の中でそれだけで置かれた `;` も取り除きます。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
mermaid.js は subgraph の中のこうした `;` をメンバーに載せますが、
何も描きません。
詳しくは
[subgraph か flow の中のセミコロン](./compatibility.ja.md#subgraph-か-flow-の中のセミコロン)
を参照してください。

[fixture: semicolons/alone-between-empty-lines-removed]
[fixture: semicolons/alone-between-comments-removed]
[fixture: semicolons/before-empty-description-block-removed]
[fixture: semicolons/dropped-in-subgraph]
[fixture: semicolons/dropped-in-subgraph-own-line]
[fixture: semicolons/dropped-in-subgraph-with-directive]
[fixture: semicolons/dropped-in-subgraph-repeated]
[fixture: semicolons/dropped-in-subgraph-swimlane]

mermaid.js がそのメンバーをほかの subgraph に与えることになる場合も、
この `;` は落とします。
メンバーを与えるのは、図にあるほかの `;` です。
その `;` には、書かれたまま残す行のもののように印字されるものと、
書かれたままでは行の規則が無視し、行に間隔を入れると読まれるものがあります。
`subgraph a`、`;`、`end`、`subgraph b`、
`A-->click;style A fill:#f00,stroke:red;accDescr {};`、`end` では、
`a` の `;` を落として `b` の行に間隔を入れ、
mermaid.js は `;` を `b` のメンバーに載せます。

[fixture: semicolons/dropped-where-spacing-moves-the-member]
[fixture: semicolons/dropped-where-a-kept-line-takes-the-member]
[fixture: semicolons/dropped-after-a-split-end-where-the-member-moves]

`subgraph ";"` のように id が `;` の subgraph は、
`;` をメンバーに載せる subgraph の中に描かれます。
そのため、そうした subgraph がある図では、
subgraph の中でそれだけで文になる `;` は、自分の行に残します。

[fixture: semicolons/kept-in-subgraph]

[fixture: semicolons/kept-in-subgraph-own-line]
[fixture: semicolons/kept-in-subgraph-with-directive]
[fixture: semicolons/kept-in-subgraph-repeated]

この文書で、subgraph のメンバーになる `;` やなりうる `;` について述べることは、
id が `;` の subgraph がある図の話です。
ほかの図では、整形でメンバーから失う `;` のために、行を書かれたままに残したり、
間隔を残したりはしません。
`;` のメンバーがある図では、整形で加わる `;` のためにも残しません。
一方の subgraph の行を分けたあと、
他方の行に間隔を入れると mermaid.js がそこに `;` を載せる場合がそうです。
書かれた形でどの subgraph にも `;` のメンバーがないときだけ、
整形で加わる `;` のために、swimlane 図でも行と間隔を残します。
整形は、`;` のメンバーがない図に `;` のメンバーを加えません。
詳しくは
[subgraph か flow の中のセミコロン](./compatibility.ja.md#subgraph-か-flow-の中のセミコロン)
を参照してください。

[fixture: semicolons/end-moved-after-a-lost-member-semicolon]
[fixture: semicolons/spacing-gives-another-subgraph-the-member]
[fixture: semicolons/spacing-kept-where-it-would-add-the-first-member-semicolon]
[fixture: statements-one-per-line/empty-description-before-semicolon-in-a-swimlane-kept]
[fixture: subgraph-header/block-kept-in-a-swimlane]
[fixture: statements-one-per-line/two-descriptions-after-classdef-in-a-swimlane-kept]

文の中にある `;` は、mermaid.js が一部の行で読み飛ばすもので、
その位置に残します。
ただし、サブグラフのタイトルの前の `;` のうち、
[subgraph のヘッダー](#subgraph-のヘッダー)が落とすものは除きます。
`;` が文の中にある行は、
分けても何も変わらない場合にだけ分けます（[1 行に 1 文](#1-行に-1-文)を参照）。

[fixture: semicolons/compat-ignored-semicolon-in-label]
[fixture: semicolons/compat-ignored-semicolon-in-string]

ディレクティブで値の残りから切り離された `;` を、
行の規則が無視していないときは、前の文の `style:#x` はそうした行を残しません。
`A["style:#x"];B[;%%{a}%%z];` は 2 行に印字します。

[fixture: semicolons/style-word-of-a-statement-before-a-parted-semicolon-split]

そのような行で、
後ろに `;` と空白とディレクティブしか続かない subgraph の `end` は、
自分の行に移ります。
その `end` の後ろの、最上位でそれだけで置かれた `;` は、ほかの場所と同じく、
そこで落とします。
`subgraph S; A[style:#x;];B[y;]; end ;` は、`end` を自分の行に置き、
その後ろに `;` を付けずに印字します。
移した `end` の後ろに `;` を残すと、2 回目の整形がそれを落とします。
`end` の行には、行が残すべき `;` がないからです。
`;` の後ろに文があるときは、`end` を行に残し、`;` も一緒に残します。
`subgraph S; A[style:#x;];B[y;]; end ; C` は、そのままです。
同じ行で `;` の後ろにある `%%` は、
行を書かれたまま残します（[1 行に 1 文](#1-行に-1-文)を参照）。
行末まで U+2028 と U+2029 以外の空白だけが続く `;` は、
行の規則が無視するものも含めてまとめて落とすので、
`subgraph S[style:#x;]; A --> B; end ;;` も `end` を自分の行に置きます。

[fixture: semicolons/closing-semicolon-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-after-style-space-kept-line-dropped]
[fixture: semicolons/closing-semicolons-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-tab-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-statement-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-empty-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-comment-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-directive-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-semicolon-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-directive-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-statement-after-kept-line-kept]
[fixture: semicolons/closing-semicolon-without-kept-line-dropped]
[fixture: semicolons/closing-semicolon-without-space-after-kept-line-dropped]
[fixture: semicolons/closing-two-semicolons-adjacent-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-at-end-of-text-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-next-to-ignored-semicolon-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-closed-directive-kept-as-written]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-unclosed-directive-kept-as-written]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-comment-line-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-empty-line-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-at-end-of-text-dropped]
[test: U+2028 after `end ;;` of a subgraph with an ignored `;`, in a flowchart]
[test: U+2029 after `end ;;` of a subgraph with an ignored `;`, in a flowchart]
[fixture: semicolons/closing-semicolon-before-unclosed-directive-after-kept-line]
[test: U+2028 after `end ;` of a subgraph on a kept line, then a statement, in a flowchart]
[test: U+2028 after `end ;` of a subgraph on a kept line, then a line break, in a flowchart]
[test: U+2028 after `end ;` of a subgraph on a kept line, then a comment, in a flowchart]
[test: U+2028 after `end ;` of a subgraph on a kept line, then a directive, in a flowchart]
[test: U+2028 after `end ;` of a subgraph on a kept line, then a second `;`, in a flowchart]
[test: U+2028 after `end ;` of a subgraph on a kept line, then the end of the text, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a statement, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a line break, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a comment, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a directive, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then a second `;`, in a flowchart]
[test: U+2029 after `end ;` of a subgraph on a kept line, then the end of the text, in a flowchart]

`end` を自分の行に置くと、行の規則が無視することになる `;` の所で、
mermaid.js が代わりの改行を読まないときも、`end` は行に残ります。
改行を語に含める語の後が、その 1 つです。
`x["style:#x"]-->click; end; end` がその例です。
もう 1 つは、`}` の後の空白が文のスタイルである所です。
`classDef c accDescr {} ; end; end` がその例です。
さらに、改行の前に空白を取らない文の後で、
ディレクティブがその空白を残す所もそうです。
`x["style:#x;"];class x c; %%{init: {}}%% end;` がその例です。
そうした文は、class 文、click 文、
`interpolate` の後の名前で終わるリンクスタイルです。
subgraph を開く行も、同じように `end` を残します。
`x["style:#x;"];subgraph S[T]; %%{init: {}}%% end; end`
のような角括弧のタイトルの後では、その改行は読まれません。
`x["style:#x;"];subgraph S; %%{init: {}}%% end; end`
のようなタイトルのない名前は、その空白を名前に取り込んでしまいます。
ほかの文の後では、`}` の後でも改行が読まれるので、
`x["style:#x;"]-->b{b} %%{init: {}}%%; end;` の `end` は自分の行に移ります。
`accTitle` と `accDescr` が改行を読み込むのは、`:` か `{` の前だけなので、
`x["style:#x;"]-->accTitle;` の後の `end` は自分の行に移ります。

[fixture: semicolons/end-kept-after-a-word-that-takes-the-line-break]
[fixture: semicolons/end-kept-after-whitespace-after-an-empty-description-block]
[fixture: semicolons/end-kept-after-whitespace-before-a-directive]
[fixture: semicolons/end-moved-before-a-directive-after-a-statement-that-takes-whitespace]
[fixture: semicolons/end-moved-after-an-acc-title-node-id]
[fixture: semicolons/end-moved-after-an-acc-descr-after-a-number]
[fixture: semicolons/end-kept-after-a-subgraph-title-before-a-directive]
[fixture: semicolons/end-kept-after-a-subgraph-name-before-a-directive]
[fixture: semicolons/end-kept-after-a-quoted-subgraph-name-before-a-directive]
[fixture: semicolons/end-kept-after-a-markdown-subgraph-name-before-a-directive]

自分の行に置くと行の規則が member である `;` を無視するようになり、
その `;` がないと mermaid.js が subgraph に並べる member が、
順番まで同じにはならない所でも、`end` は行に残ります。
subgraph の中の `x["style:#x;"];; %%{init: {}}%% end;` は行に残ります。
mermaid.js は同じ member を 1 度だけ持つので、
そういう `;` がなくても一覧が同じことがあり、
その `;` は `end` を行に残しません。
いくつかの行が `;` を失って初めて一覧が変わる所では、
そのうち最初の行が残ります。

[fixture: semicolons/end-kept-after-the-first-member-semicolon-before-a-directive]
[fixture: semicolons/end-moved-after-a-second-member-semicolon]
[fixture: semicolons/end-moved-after-a-member-semicolon-of-an-earlier-line]
[fixture: semicolons/end-moved-after-a-member-semicolon-of-an-earlier-subgraph]
[fixture: semicolons/end-kept-after-a-member-semicolon-after-a-subgraph-of-that-id]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-child-subgraph-gives]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-redeclaration-gives]
[fixture: semicolons/end-kept-after-the-first-of-two-member-semicolon-lines]
[fixture: semicolons/end-kept-after-a-member-semicolon-below-a-line-with-kept-styles]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-later-line-of-its-own-gives]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-line-with-a-value-semicolon-gives]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-line-printed-as-written-gives]
[fixture: semicolons/end-kept-after-a-member-semicolon-that-a-redeclaration-gives-later-in-the-list]

`accTitle` や `direction` のように、
`;` の前の語のために行の文がまとまる行でも同じです。
subgraph の中の `A[style:#x]-->accTitle;:;;end;` と
`A[style:#x]-->direction;TB;;end;` は行に残ります。

[fixture: semicolons/end-kept-on-a-line-kept-for-the-word-acctitle]
[fixture: semicolons/end-kept-on-a-line-kept-for-the-word-direction]

比べる一覧は、空白と改行を入れて整形が印字する行のものです。
同じ整形がほかの所で mermaid.js に読ませる `;` も、合わせて比べます。
style の並びに空白を入れることと、
subgraph の見出しから説明ブロックを分けることは、`;` を足すことがあります。
そのため、その `;` が、行が失う member を与える所では、`end` は移ります。
同じ id の後の `subgraph` 文の style の並びに空白が入る所がその例です。
空白を入れることで、その行自体の行の規則の一致がなくなる所でも移ります。
style の並びの後の `accDescr {x};end;` がそうです。

[fixture: semicolons/end-moved-beside-a-style-that-gives-the-member-semicolon]
[fixture: semicolons/end-moved-beside-a-header-that-gives-the-member-semicolon]
[fixture: statements-one-per-line/end-moves-where-spacing-ends-style-match]

整形が空の説明ブロックの前に入れる改行は、
ブロックの後の `;` を空の文にすることがあり、その `;` もメンバーを与えます。
見出し行 `subgraph "S"accDescr {` のブロックを、
次の行の `};A-->click;` の前で閉じる形がその例です。

[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-header-line-break-gives]

整形が印字しない `;` は、メンバーを与えません。
`B["style:#x"];end accDescr {x} ;` では、`end` の後のブロックを、
`;` を付けずに `accDescr: x` と印字するので、`end` は自分の行に移ります。

[fixture: semicolons/end-moved-before-a-block-with-an-ignored-semicolon]
[fixture: semicolons/end-moved-before-a-statement-and-a-block-with-an-ignored-semicolon]
[fixture: semicolons/end-moved-before-an-empty-block-and-a-block-with-an-ignored-semicolon]

書かれたまま印字する部分は、行の終わりより前で終わることがあります。
`%%` の文が、内側の subgraph の `end` までの行を保つときがその例です。
その位置で改行しても、その後ろの `;` を落としても、
行の規則にとってはそこが行の終わりになります。
そのため、そうすると subgraph のメンバーが欠ける所と、
その部分で 2 つの文を区切る `;` を行の規則が無視するようになる所では、
行の残りも一緒に残します。
`subgraph O` と `A;%%x;subgraph I` の後の `B["style:#x"];;end end;` と
`B["style:#x"];end;; end;` の行は、書かれたまま残り、
次の行が `end` の `B["style:#x"];;end;` と `B["style:#x"];end;` も同じです。
どちらも失われないときは、ほかの行と同じように分けます。
`B;;end end;` のように、
mermaid.js が読むその部分の `;` を行の規則が無視しないとき、
行の規則が無視する `;` がメンバーを与えるだけで、
mermaid.js が読むほかの `;` もそのメンバーを与えるときがそうです。
ほかの `;` は、ほかの subgraph の `;` や、見出しの整形で増える `;` です。
そのような部分のすぐ後ろにあり、書かれた行で規則が無視する `;` は、
改行と一緒になくなるので、行を残す理由になりません。
`B;accDescr {style:#x}end ;` は、この `;` なしで印字します。
`;` なしで印字する説明ブロックの後の `;` も、行を残す理由になりません。
`B;accDescr {style:#x}end accDescr {a} ;` は、`end` の後で分けます。
subgraph の `end` の後の `;` は、ディレクティブを除いて、
その `end` と後ろに続くものの間に空白が残るなら、何も区切っていません。
`end; end` の `;` は失ってよく、`end;end` の `;` は失えません。
そのような部分が別のそのような部分の内側にあるときは、
外側の部分がまとめて書かれたまま印字されるので、
内側の部分の終わりで行を分けることはありません。
`subgraph P` の中の、
`A;%%outer;subgraph O` と `C;%%inner;subgraph I` の後の
`B["style:#x"];;end; end end;` の行は、`subgraph O` の `end` の後で分けます。

[fixture: semicolons/end-kept-after-a-written-member]
[fixture: semicolons/end-kept-after-a-written-member-in-swimlane]
[fixture: semicolons/end-kept-after-a-written-member-and-a-directive]
[fixture: semicolons/line-kept-for-a-semicolon-after-what-is-written]
[fixture: semicolons/end-moved-after-what-is-written-without-a-style-match]
[fixture: semicolons/end-moved-after-a-written-member-that-another-subgraph-has]
[fixture: semicolons/end-moved-after-a-written-member-that-a-header-split-gives]
[fixture: semicolons/line-split-where-an-ignored-semicolon-follows-what-is-written]
[fixture: semicolons/line-split-where-an-ignored-semicolon-follows-a-block-after-what-is-written]
[fixture: semicolons/line-split-where-an-ignored-semicolon-follows-a-directive-after-what-is-written]
[fixture: semicolons/line-split-where-an-ignored-semicolon-follows-an-empty-block-after-what-is-written]
[fixture: semicolons/line-split-after-the-outer-of-two-written-parts] [fixture:
semicolons/line-split-after-the-outer-of-two-written-parts-under-a-description]
[fixture: semicolons/line-kept-for-a-separator-that-is-written]
[fixture: semicolons/end-kept-after-a-written-separator]
[fixture: semicolons/end-kept-after-a-written-separator-and-a-directive]
[fixture:
semicolons/line-kept-for-a-written-separator-where-the-outer-has-the-member]
[fixture:
semicolons/line-kept-for-a-separator-that-is-written-before-a-line-of-end]
[fixture:
semicolons/line-kept-for-a-written-end-without-a-space-after-its-semicolon]
[fixture:
semicolons/line-split-where-a-directive-follows-the-semicolon-of-an-end]
[fixture: semicolons/line-kept-for-a-written-end-before-a-directive]
[fixture: semicolons/line-split-where-only-a-dropped-semicolon-is-read]

subgraph の `end` の後の `;` は、外側の subgraph の `end` が自分の行に移り、
先の `end` の行に `;` を残す理由がなくなるときも落とします。
`x["style:#x"]; end; end` は、`end` をそれぞれ単独の行に置いて、
`;` なしで印字します。

[fixture: semicolons/closing-semicolon-between-subgraph-ends-dropped]

行の規則は、独立した行に移る `end` とその前の文字列を 2 つの行として読みます。
規則が無視する `;` が `end` と一緒にもう一方の行へ移るときは、
残る行では `end` の前の `;` が無視されるものになることがあります。
無視されるものと扱うのは、値の中の `;` や `click` のような語があるときなど、
その行の文がまとまって残るときと、`;` が行を終えていて、
前の文から読んで規則が当たるときです。
その `;` が行末になるときは、
`x["style:#y"]; c["a;b"]; w; end;` のように文がまとまって残る行では残し、
`x["style:#x"]-->direction; end; end` のようなほかの行では取り除きます。
`R["style:#x"]-->click;V[review];%%{init: {}}%% accDescr {} end;`
のように行末にならないときは、
その周りの空白をほかの無視される `;` の周りと同じように印字します。
`x["style:#y"]; w; %%{init: {}}%% end;` では文がそれぞれの行に移るので、
`w` の後ろの `;` は文を区切るだけです。
`accDescr {};accDescr {};end` のように、
無視される `;` が `end` の前に残るときは、
代わりにほかの `;` を無視されるものとは扱いません。
その行のスタイルは、印字した形で読みます。
`A-->click;style A fill:#f00 ; accDescr {} end;` では、
印字した `style A fill: #f00 ; accDescr {}` の `;` を規則は無視せず、
`;` の前の空白は残ります。
`#f00;` は文字参照として読まれるからです。
ラベルに `;` がある行のスタイルと、文の中にディレクティブがあるスタイルは、
書かれたまま読みます。
`A[";"]-->click;style A fill:#f00 ; accDescr {} end;` の行は、
`style A fill:#f00; accDescr {}` で終わります。

[fixture:
semicolons/moved-end-ignored-semicolon-at-line-end-dropped] [fixture:
semicolons/moved-end-ignored-semicolon-at-end-of-kept-line-kept] [fixture:
semicolons/moved-end-ignored-semicolon-before-directive-and-block] [fixture:
semicolons/moved-end-ignored-semicolon-stays-before-end] [fixture:
semicolons/moved-end-ignored-semicolon-swimlane-at-line-end-dropped]
[fixture: semicolons/moved-end-separator-before-directive]
[fixture: semicolons/moved-end-separator-before-empty-block]
[fixture: semicolons/moved-end-separator-before-directive-without-space]
[fixture: semicolons/moved-end-separator-after-style-statement-before-directive]
[fixture: semicolons/moved-end-separator-swimlane-before-directive]
[fixture: semicolons/moved-end-separator-style-statement-last]
[fixture: semicolons/moved-end-separator-style-statement-first]
[fixture: semicolons/moved-end-ignored-semicolon-on-line-kept-by-value]
[fixture: semicolons/moved-end-style-color-before-empty-block-space-kept]
[fixture: semicolons/moved-end-style-as-written-beside-label-semicolon]
[fixture: semicolons/moved-end-style-as-written-around-directive]

`;` の後ろに、行で改行にならない空白文字 (空白、タブ、
改ページなど) とそのような `end` だけが続き、
文と `;` の間にそのような空白文字とディレクティブしかないとき、
`;` は印字した行を終えます。
行の規則は、印字した文字の最後の行から、ディレクティブを除いたものに当てます。
`fill:#f00` と書いたスタイルは `fill: #f00` と印字するからです。
ブロックを開く部分が同じ行にあるときは、それも含めます。
規則がそこで `;` を無視し、mermaid.js がその前の空白を必要としないときは、
書かれた行の終わりと同じく、前に空白を置きません。
`x["style:#x;"]-->b@{ shape: rect } ; end;` の行は `b@{ shape: rect };`
で終わります。
そうでなければ、前に書かれた空白は残ります。
`A-->click;style A fill:#f00 ; end;` の空白は残ります。
印字した行では規則がどの `;` も無視せず、
`#f00;` は文字参照として読まれるからです。
`A-->click;B#35 ;`、行をまたぐ文字列や入れ子の subgraph のように、
前の行にだけ `style:#x` か `classDef:#x` がある所の後や、
`A-->click;x["style: #x;"]-->b@{ shape: rect } ;`、
`A-->click;b@{ shape: rect } %%{x}%% ;` のようなディレクティブの後でも、
空白を残します。
`style B fill:red, ;` のように文の末尾にある空白は、文の一部です。
agentflow では、`connector ""`、`flow ""`、`connector click F` の後ろに、
mermaid.js が名前や click の id のために必要とする空白を残します。

[fixture: semicolons/before-split-closing-without-space] [fixture:
semicolons/before-split-closing-entity-name-space-kept] [fixture:
semicolons/before-split-closing-spaced-label-space-kept] [fixture:
semicolons/before-split-closing-after-directive-space-kept] [fixture:
semicolons/before-split-closing-swimlane-without-space]
[fixture: semicolons/before-split-closing-style-color-space-kept]
[fixture: semicolons/before-split-closing-swimlane-classdef-color-space-kept]
[fixture: semicolons/before-split-closing-empty-style-value-space-kept]
[fixture: semicolons/before-split-closing-after-header-without-space]
[fixture: semicolons/before-split-closing-after-header-directive-space-kept]
[fixture: semicolons/before-split-closing-link-style-number-color-space-kept]
[fixture: semicolons/before-split-closing-string-over-lines-space-kept]
[fixture: semicolons/before-split-closing-string-last-line-without-space]
[fixture: semicolons/before-split-closing-after-nested-block-space-kept]
[test: a form feed after the `;` before an `end` that leaves its line, in a flowchart]
[test: a form feed before the `;` before an `end` that leaves its line, in a flowchart]

subgraph の `end` の後ろに、同じ行で、
外側の subgraph の `end` だけが続くときは、内側の `end` も自分の行に移ります。
外側の `end` が、後ろに何も続かないときに移るのと同じです。
`subgraph F; subgraph G; A-->click;B; end end` は、各 `end` を自分の行に、
1 段ずらして置きます。
subgraph が 3 つのときも同じです。
その間にそれだけで置かれた `;` は、外側の subgraph の文なので、
id が `;` の subgraph がある図では、内側の `end` の後ろの自分の行に、
ほかの行と同じように印字します。
`end ; end` は、`end`、`;`、`end` を 3 行に印字します。
ほかの図ではその `;` を落とし、2 つの `end` を 2 行に印字します。
文をまとめて保つ行で文が続く `end` は、その文と、間にある閉じと一緒に残ります。
`subgraph F; subgraph G; A-->click;B; end end ; C` の閉じは残ります。
文の後ろにある閉じは、後ろに何も続かないとき、自分の行に移ります。
`subgraph F; subgraph G; A-->click;B; end; C; end` では、
最後の `end` だけがそうなります。
閉じと単独の `;` だけが続くとき、閉じと、
残る場合のその `;` が自分の行に移るのは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
それぞれの閉じは、[規則 1](./printed-form.ja.md#1-記号の横の空白)に従い、
閉じるブロックと同じ段に置きます。
Prettier は `if (a) { if (b) { x(); } }` の閉じ波括弧を、
それぞれが閉じるブロックと同じ段の別々の行に印字します。
`end` の間か後ろにある U+2028 と U+2029 は、ほかの `end` の後ろと同じく、
空白です。

[fixture: semicolons/nested-closings-after-kept-line]
[fixture: semicolons/nested-closings-style-space-after-kept-line]
[fixture: semicolons/nested-closings-three-after-kept-line]
[fixture: semicolons/nested-closings-semicolon-between-after-kept-line]
[fixture: semicolons/nested-closings-semicolon-after-outer-after-kept-line]
[fixture: semicolons/nested-closings-statement-between-closings]
[fixture: semicolons/nested-closings-statement-between-closings-closed-directive-before-statement]
[fixture: semicolons/nested-closings-statement-between-closings-unclosed-directive-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-ignored-semicolon-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-comment-line-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-empty-line-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-at-end-of-text]
[fixture: semicolons/dropped-between-nested-closings]
[test: U+2028 after the `;` after the inner `end` of nested subgraphs, before a statement and the last `end`, in a flowchart]
[test: U+2029 after the `;` after the inner `end` of nested subgraphs, before a statement and the last `end`, in a flowchart]
[fixture: semicolons/nested-closings-statement-after-kept-line-kept]
[fixture: semicolons/nested-closings-line-break-between-after-kept-line]
[fixture: semicolons/nested-closings-without-kept-line]
[test: U+2028 between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2028 after the `;` between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2028 after a space after the `;` between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2028 after two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2029 between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2029 after the `;` between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2029 after a space after the `;` between two `end` of nested subgraphs on a kept line, in a flowchart]
[test: U+2029 after two `end` of nested subgraphs on a kept line, in a flowchart]

mermaid.js の行の規則は、U+2028 と U+2029 で終わる部分をそれぞれ別に読みます。
この読み方は、
仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)
にあります。
これらの文字の代わりに空白を置くと、
行の規則は両側を一続きのテキストとして読みます。
`B["style"];`、U+2028、`C[":#x;"]` では、ラベルの `;` が消えます。
そのため、文が同じ行に残る行に `style` か `classDef`、`:`、`#`、
`;` がこの順にあれば、間に何があっても、
文の中で記号や語の前にある U+2028 と U+2029 を残します。

文と文の間と、`;` の前後で残すのは、
空白を置くと規則が無視する `;` が変わりうる所だけです。
規則はまず `style` を探し、次に残りの中で `classDef` を探します。
文字を残すのは、2 つの語のどちらかについて、
残っている最後の `;` を含む部分より前の部分を合わせた所に、語、`:`、`#`、
`;` がこの順にあるか、その部分までを合わせるとそうなるのに、
その部分だけではその語の規則に一致しない場合です。
印字で落とす `;` は数えません。
引用符で囲んだ文字列や `accDescr` ブロックの本文などのテキストの中と、
`%%` コメントの中の U+2028 と U+2029 はそのまま印字するので、上の条件は、
そうした文字で区切った行の部分ごとに当てはめます。
閉じていないディレクティブは、
引数の後の空白を U+2028 と U+2029 も含めて取り込むので、そこでは行を分けません。
ほかの所では、空白を置いても、規則が無視する `;` は変わりません。
`A-->click;`、U+2028、
`B["style:#x;"]` は `A --> click; B["style:#x;"]` と印字します。
subgraph の `end` の後の U+2028 と `B["style:#x;a;"]` は、
`end B["style:#x;a;"]` と印字します。

[test: U+2028 after a `:` and a `#` that no `style` or `classDef` stands before]
[test: U+2028 before a directive, before a statement that holds `style:#` itself]
[test: U+2028 before a statement with `style:#` and two `;`, after a statement without `style`]
[test: U+2028 before a statement with `style:#` on a line before an empty line]
[test: U+2029 after the `end` of a subgraph, before a label that holds `style:#`]
[test: U+2028 after an empty description block, before a statement with `style:#`]
[test: U+2028 before a statement with `style:#` at the end of a text without a final line break]
[test: U+2028 before a statement that holds both `classDef` and `style:#` before two `;`]
[test: U+2028 after the word `style` before a statement that holds `style:#` itself, after an indented `end`]
[test: U+2028 before a comment line, before a statement that holds `style:#` itself]
[test: U+2028 before a `style` statement whose `;` printing drops before the next U+2028]
[test: U+2028 before a label that holds U+2029 between two `;` after `style:#`]
[test: U+2028 after a label whose `;` the line rule ignores, before a second label with `style:#`]
[test: U+2028 after the word `classDef` in a label, before a statement with two `;` after `style:#`]
[test: U+2028 before a statement where the `classDef` pattern reaches a `;` that the `style` pattern leaves, after a label that holds `classDef`]
[test: U+2028 before a statement with a space after the colon of its `style:#`, after a label that holds `style`]
[test: U+2028 before a statement whose colon and hash after `style` stand only after its `;`, after a label that holds `style`]
[test: U+2028 before a statement with a U+2028 at the end of an edge label, after a label that holds `style`]
[test: U+2028 before a statement, where a directive that is not closed takes a U+2028 after it]
[test: U+2029 before a statement, where a directive that is not closed takes a U+2029 after it]
[test: U+2028 between two statements after a string where a U+2028 parts `style` from `:#`, in a flowchart]
[test: U+2028 between two statements after an accessibility description block where a U+2028 parts `style` from `:#`, in a flowchart]
[test: U+2028 after the `end` of a subgraph before a `;` that the line rule ignores also with a space, in a flowchart]
[test: U+2028 after the `end;` of a subgraph before a `;` that the line rule ignores also with a space, in a swimlane diagram]
[test: U+2028 after the `end` of a flow before a `;` that the line rule ignores also with a space, in an agentflow diagram]
[test: U+2028 before a flowchart style on a kept line whose `;` is ignored]
[test: U+2028 after a `;` on a line where the line rule ignores the same `;` also with a space, in a flowchart]
[test: U+2028 before a `;` on a line where the line rule ignores the same `;` also with a space, in a flowchart]
[test: U+2028 before the `;` after an empty description block on a line where the line rule ignores the same `;` also with a space, in a flowchart]
[test: U+2029 before a label containing classDef in flowchart-elk]
[test: U+2028 before a subgraph whose title moves next to a colon, on a line that starts with an indented `end`]

[test: U+2028 after a `;` between two statements where a space would make the line rule ignore another `;`, in a flowchart]
[test: U+2029 before a `;` in a subgraph where a space would make the line rule ignore another `;`, in a swimlane diagram]
[test: U+2028 before the `;` after an empty description block that touches a subgraph name, on a line where the line rule ignores no `;`, in a flowchart]
[test: U+2029 on a line where only the `;` before `end` would be ignored with a space, in a swimlane diagram]
[test: U+2028 on a line where only the `;` at its end would be ignored with a space, in a flowchart]
[test: U+2028 on a line where only the `;` before a directive at its end would be ignored with a space, in a flowchart]
[test: U+2028 on a line where only the `;` before two `end`s would be ignored with a space, in a flowchart]
[test: U+2028 on a line where only the `;` of a subgraph header before `end` would be ignored with a space, in a flowchart]
[test: U+2028 on a line where a `;` that a statement follows after `end` would be ignored with a space, in a flowchart]
[test: U+2028 between a statement and a `;` that would be ignored with a space, in a flowchart]
[test: U+2028 on a line where a `;` with a space before it would be ignored with a space, in a flowchart]
[test: U+2028 on a line where the `;` that ends an `accTitle` text would be ignored with a space, in a flowchart]
[test: U+2028 on a line where a `;` that is a member of a subgraph would be ignored with a space, in a flowchart]
[test: U+2028 on a line where the `;` after a description block that is a member of a subgraph would be ignored with a space, in a flowchart]
[test: U+2028 before the `;` after an empty description block and a directive in a subgraph header holding `style:#`, in a flowchart]
[test: U+2028 before a label and an accTitle of one semicolon]
[test: U+2028 before a label and an accDescr of one semicolon]
[test: U+2028 before an accTitle of one semicolon in a subgraph]
[test: U+2028 before a subgraph name ending in end]
[test: U+2028 before a quoted subgraph name followed by a directive]
[test: U+2028 before a subgraph title with U+2029 between two semicolons]
[test: U+2028 before classDef with end and a directive on the same line]
[test: U+2028 before a title with U+2029 after style]
[test: U+2028 on a flowchart line ending in two spaced semicolons]
[test: U+2028 before a titled subgraph with an empty description block]
[test: U+2028 before a label and an empty description in a subgraph]
[test: U+2028 after an empty description under a name with classDef]
[test: U+2029 after end on its own line and U+2028 on the preceding line]

このような行で、2 つの文の間か、行に残る `end` の前にある U+2028 か U+2029 は、
後ろの文字列に `direction` があり、その後に空白と向きの値が続く場合も残ります。
`direction` を探すのは、次の U+2028、U+2029、改行のどれかまでで、
ラベルの中も含みます。
その空白が、改行や U+2028、U+2029 を含んでいても同じです。
どちらも、directive とコメント行を除いて読みます。
mermaid.js の向きの指定の行は、この文字をさかのぼって読みません。
空白に替えると、前の文もその行に取り込まれることがあります。
`B-->click;`、U+2028、`direction LR` では、辺が消えます。

[test: U+2028 after a `;` before a direction line, in a flowchart]
[test: U+2029 after a `;` before a direction line, in a flowchart]
[test: U+2028 after a `;` before a direction line at the end of the text, in a flowchart]
[test: U+2028 after a `;` before a description block and a direction line, in a flowchart]
[test: U+2028 after a `;` before a description block and a direction line, in a swimlane diagram]
[test: U+2028 after a `;` before an empty description block and a direction line, in a flowchart]
[test: U+2028 after a `;` before a label that holds a direction, in a flowchart]
[test: U+2028 after a `;` and a directive before a direction line, in a flowchart]
[test: U+2028 after a `;` before a directive and a direction line, in a flowchart]
[test: U+2028 after a `;` before a direction line and a comment, in a flowchart]
[test: U+2028 after a `;` before `end` and a direction line, in a flowchart]
[test: a U+2028 before a statement and one before a direction line, in a flowchart]
[test: U+2028 after a `;` before a statement with a direction in a directive, in a flowchart]
[test: U+2028 after a `;` before `direction` with its value on the next line, in a flowchart]
[test: U+2028 after a `;` before `direction` with its value after another U+2028, in a flowchart]
[test: U+2028 after a `;` before `direction` with its value after a U+2029, in a flowchart]
[test: U+2028 after a `;` before `direction` with a directive before its value, in a flowchart]
[test: U+2028 after a `;` before `direction` with a comment line before its value, in a flowchart]
[test: U+2028 after a `;` before `direction` with an empty line before its value, in a flowchart]
[test: U+2028 after a `;` before a comment line and a direction line, in a flowchart]
[test: U+2028 and U+2029 after a `;` before a direction line, in a flowchart]
[test: U+2028 after a `;` before a description block with an ignored `;` and a direction line, in a flowchart]

subgraph の `direction` 文の中の U+2028 か U+2029 は、その文の値が使われ、
後ろの文字列を同じように読んで、`direction` と、
印字する値より先に mermaid.js が試す値がある場合も残ります。
mermaid.js は `TB`、`BT`、`RL`、`LR`、`TD` の順に試し、
行にあるもののうち最初の値が向きになります。
空白に替えると、`direction LR`、U+2028、`[direction TB]` は、
subgraph の向きが `TB` になります。
`TB` と印字する `TD` より先に試す値はなく、
`TD` のまま残る `TD`（[方向](#方向) を参照）より先に試す値は、ほかの 4 つです。

[test: U+2028 in a direction statement of a subgraph before a value that is tried first, in a flowchart]
[test: U+2029 in a direction statement of a subgraph before a value that is tried first, in a flowchart]
[test: U+2028 in a direction statement of a subgraph before a value that is tried first, in a swimlane diagram]
[test: U+2028 in a direction statement before a `direction` whose value stands after another U+2028, in a flowchart]
[test: U+2028 in a direction statement before a `direction` that holds a directive, in a flowchart]
[test: U+2028 in a direction statement before a value that is tried later, in a flowchart]
[test: U+2028 in a direction statement before the same value, in a flowchart]
[test: U+2028 in a direction statement with `TD`, in a flowchart]
[test: U+2028 in a direction statement before a value past the next U+2028, in a flowchart]
[test: U+2028 in a direction statement outside a subgraph, in a flowchart]
[test: U+2028 in a direction statement of a subgraph before `BT`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph before `RL`, in a flowchart]
[test: U+2028 in a direction statement with a `TD` that stays, in a flowchart]

subgraph の外の `direction` 文の値は何も変えないので、これは当たりません。
subgraph の文の値は、同じ subgraph で後に別の `direction` 文がある場合と、
数えるどの版の mermaid.js でも、
同じ id を持つ前の subgraph に `direction` 文がある場合は、使われません。
1 つの subgraph の id は版によって違うことがあるので、その前の subgraph は、
版ごとに別のものでもかまいません。
2 つの subgraph のうち前にあるのは `end` が先に来る方で、
入れ子では内側の subgraph が外側より前です。
名前は mermaid.js が比べるとおりに比べ、`#x;` のような実体参照は、
置き換え後の文字列と同じです。
HTML のタグの中の `="v"` と `='v'` は、同じとみます。
mermaid.js が HTML の属性の引用符を `'` に書き換えるからです（詳しくは
[HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)）。
固定した版の mermaid.js は subgraph の向きをその id の最初の subgraph から取り、
10.9.8 は `direction` 文を持つ最初の subgraph の向きで描きます。
10.9.8 は `swimlane-beta` の図では数えないので、その図では、
同じ id を持つ前の subgraph に `direction` 文がない場合も使われません。

[test: U+2028 in a direction statement that another follows in its subgraph, in a flowchart]
[test: U+2028 in a direction statement that follows another in its subgraph, in a flowchart]
[test: two direction statements with a U+2028 that a third follows in a subgraph, in a flowchart]
[test: U+2028 in a direction statement that another with a U+2028 follows, in a flowchart]
[test: U+2028 in a direction statement of a subgraph after one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph before one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph whose id is the generated one that some versions give an earlier subgraph, in a flowchart]
[test: U+2028 in a direction statement of a subgraph after one with the same id without a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph inside one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph around one with the same id that has a `direction`, in a flowchart]
[test: U+2028 in a direction statement of the third subgraph of an id, after a first without a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph whose id an earlier one writes as an entity, in a flowchart]
[test: U+2028 in a direction statement of a subgraph whose id an earlier one writes with the other attribute quotes, in a flowchart]
[test: U+2028 in a direction statement of a subgraph after one with the same id without a `direction`, in a swimlane diagram]
[test: U+2028 in a direction statement of a subgraph before one with the same id without a `direction`, in a swimlane diagram]
[test: U+2028 in a direction statement of a subgraph after others that have its id in one version each, in a flowchart]
[test: U+2028 in a direction statement that another follows, after a subgraph with the same id without a `direction`, in a flowchart]
[test: U+2028 in a direction statement of a subgraph around one with the same id without a `direction`, in a swimlane diagram]
[test: U+2028 in a direction statement of a subgraph after one without a `direction` that has its id in some versions, in a swimlane diagram]

`direction` と値の間に、ディレクティブの外の改行か、
残る U+2028 か U+2029 がある場合も当たりません。
値の後ろの文字列を、向きの行として読めないためです。

[test: U+2028 in a direction statement after a line break before its value, in a flowchart]
[test: U+2028 in a direction statement after a line break in a directive before its value, in a flowchart]
[test: U+2028 in a direction statement after a kept U+2028 before its value, in a flowchart]

`end` が独立した行に移るときは、その直前で前の行が終わります。
移った `end` から改めて 4 つを探します。
その `end` の後の `;` が外側の subgraph の 1 つの文になるときも、
`;` の後の隙間にはこの行を使います。
`end` が同じ行に残るときは、`end` の先まで続けて探します。
そのとき、残す U+2028 か U+2029 のある `end` の前の隙間は、
書かれたまま印字します。

[test: U+2028 before an `end` that stays on its line, in a flowchart]
[test: U+2028 and a space before an `end` that stays on its line, in a flowchart]
[test: the line rule at U+2028 before accDescr with a semicolon after a moved flowchart end]
[test: the line rule at U+2028 before accDescr with a semicolon after a moved swimlane end]
[test: the line rule at U+2029 after a semicolon between two moved flowchart ends]
[test: the line rule at U+2028 after a semicolon between two moved swimlane ends]
[test: the line rule at U+2028 before classDef with end and a directive on one swimlane line]

文が 1 つだけの行は、この行ではありません。
`accTitle`、U+2028、`: style: #abc;z` は、
本文が `style: #abc;z` の[アクセシビリティの行](#アクセシビリティの行)で、
ほかに文がないので、`accTitle: style: #abc;z` と印字します。
`A-->click;B["style"];accTitle`、U+2028、
`: :#x;` は 3 つの文が同じ行に残るので、U+2028 も残します。

[test: the line rule at U+2028 before the colon of accTitle alone on its line]
[test: the line rule at U+2028 before the colon of accTitle after a vertex]

4 つは順序だけを見ます。
間にあるものは、整形で変わるからです。
`A-->click;C["style"];`、U+2028、`B[x:]-->D[#z;y]` では矢印の両側に空白が入り、
`A-->click;C["style"];`、U+2028、
`subgraph a: [#x;]` では `[` がコロンに接します。
どちらも U+2028 を残します。

[test: U+2028 before a link with a colon and a hash on opposite sides]
[test: U+2028 before a subgraph whose title moves next to a colon]

`A --`、U+2028、`a --> B;style A fill:#f00;` の文は、同じ行に残りません。
`style` は次の行に移り、`a` の前の U+2028 は残りません。
辺は flowchart では `A -- a --> B`、
swimlane では `A -->|a| B`
と印字します（[辺のラベルの書き方](#辺のラベルの書き方)を参照）。

[test: U+2028 before a flowchart label when style moves to another line]
[test: U+2028 before a swimlane label when style moves to another line]
[test: U+2028 before a style statement that moves to another line]

説明ブロックの `{` の後の U+2028 と U+2029 も、上に書いたとおり、
文が同じ行に残る行では残ります。
行をまたぐブロックでは、`{` の行の各区切りを空白に替えるか取り除いて読むと、
行の規則が無視する `;` が変わるときも残ります。
`accDescr {style`、U+2028、`:#x;` は、
空白に替えると規則が `;` を無視するようになります。
別の行に移る `end` とその後は、その行に含めません。

[test: flowchart: prints U+2028 after the `{` as a space on a line with an ignored `;`]
[test: swimlane: prints U+2028 after the `{` as a space on a line with an ignored `;`]
[test: flowchart: prints U+2029 after the `{` as a space on a line with an ignored `;`]
[test: flowchart: prints U+2028 after the `{` as a space with a space after the ignored `;`]
[test: flowchart: prints U+2028 after the `{` as a space without an ignored `;`]
[test: flowchart: keeps U+2028 after the `{` on a line that a space would change]
[test: flowchart: keeps U+2028 after the `{` on a line that is not split]
[test: flowchart: keeps U+2028 after the `{` before spaces around an arrow]
[test: flowchart: reads the line of the `{` only up to an `end` that moves]

文を区切る `;` でも、行で後ろに閉じたディレクティブしかなければ落とします。
ディレクティブは残し、
行を終えるときは前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
`B --> C; %%{init: {}}%%` は `B --> C %%{init: {}}%%` と印字します。
スペースとタブだけで区切られた `;` の連なりも、
行の規則がその最後の `;` を無視し、
その行で連なりより前にほかの `;` がない所では同じです。
`A[style:#x];; %%{x}%%` は `A[style:#x] %%{x}%%` と印字します。
このような連なりでは、ディレクティブの中の `;` は数えません。
ディレクティブは、行の規則より先に取り除かれるからです。
`;` のないテキストが拒否されるか、違うものが描かれる所では残します。
mermaid.js がそこではディレクティブの前の空白を読むからです。
`class` 文、`click` 文、`linkStyle` 文の後と、
角括弧のタイトルがある `subgraph` の行の末尾、
タイトルがなく名前が 1 語の `subgraph` の行の末尾です。
文とその `;` の間にディレクティブがあっても同じです。
`class A c%%{x}%%; %%{init: {}}%%` がその例です。

[1 行に 1 文](#1-行に-1-文)の語のうち、
後ろの `;` が行をまとめたままにする語で終わる文や名前の後でも残します。
`A --> accDescr; %%{init: {}}%%` がその例です。

[fixture: semicolons/before-trailing-directive]
[fixture: semicolons/touching-directive-dropped]
[fixture: subgraph-header/blocks-touching-name-semicolon-dropped]
[fixture: semicolons/before-directive-after-node-and-link-dropped]
[fixture: semicolons/before-directive-after-style-and-class-definition-dropped]
[fixture: semicolons/before-directive-after-class-kept]
[fixture: semicolons/before-directive-after-directive-kept]
[fixture: semicolons/before-directive-after-click-kept]
[fixture: semicolons/before-directive-after-link-style-kept]
[fixture: semicolons/before-directive-after-default-link-style-kept]
[fixture: semicolons/before-directive-after-default-link-style-with-styles-kept]
[fixture: semicolons/before-directive-after-subgraph-name-kept]
[fixture: semicolons/before-directive-after-subgraph-words-dropped]
[fixture: semicolons/before-directive-after-word-kept]
[fixture: semicolons/before-directive-after-description-block-dropped]
[fixture: semicolons/closing-semicolons-before-directive-dropped]
[fixture: semicolons/closing-semicolons-apart-before-directive-dropped]
[fixture: semicolons/closing-semicolons-before-directive-after-click-kept]
[fixture: semicolons/closing-semicolons-after-earlier-semicolon-kept]
[fixture: semicolons/closing-semicolons-before-directive-with-semicolon-dropped]
[fixture: semicolons/closing-semicolons-after-directive-dropped]
[fixture: semicolons/before-directive-after-block-end-and-directive-dropped]

名前の後に語が 1 つある閉じていないディレクティブが、
subgraph の外で 1 行に単独で書かれていれば、
`%%{wrap foo;` のように後に続く `;` は除きます。
ディレクティブは改行とその後の空白も取るようになりますが、
対象にするすべての版が、2 つの形を同じに描くためです。

[fixture: semicolons/unclosed-directive-alone-dropped]
[fixture: semicolons/swimlane-unclosed-directive-alone-dropped]

それ以外の閉じていないディレクティブの後の `;` は、
flowchart 図でも swimlane 図でも、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、ディレクティブの前の文が取るものは、
次の 3 つのどれかで変わります。
`%%{wrap foo;` のように語を引数とするときは、次の行が文に乗ります。
`%%{wrap;` のように名前の後に語がなく、空白の後に語の文字が続くときは、
次の語の後に続くものが文に乗ります。
テキストの終わりでは、文の終わりにある値（タイトル、説明、`style`）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にするすべての版で違って描かれるか、
拒否されます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red %%{wrap foo;`、`style A fill:#f00 %%{wrap foo;`、
  `classDef c fill:red %%{wrap foo;`、`classDef c fill:#f00 %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-argument-style-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-style-before-line-kept]

- `accTitle: t %%{wrap foo;` と `subgraph S %%{wrap foo;`、
  subgraph の中の `direction LR %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-argument-title-subgraph-direction-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-title-subgraph-direction-kept]

- `linkStyle 0 stroke:red %%{wrap foo;` と
  `linkStyle default stroke:red %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-link-style-kept]
  [fixture: semicolons/swimlane-unclosed-directive-link-style-kept]

- `N %%{wrap foo;` と `N-->M %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-argument-node-and-edge-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-node-and-edge-before-line-kept]

- `N[x] %%{wrap foo;`、`N & M %%{wrap foo;`、`N-->|x|M %%{wrap foo;`、
  `accDescr: t %%{wrap foo;`。
  いずれも、文のある行の前にある形です。
  `class A c%%{wrap foo;`、`click A call cb()%%{wrap foo;`、
  `click A "http://x"%%{wrap foo;` は、ディレクティブの前に空白を置かない形で、
  同じく文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-argument-other-statements-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-other-statements-before-line-kept]

- `style A fill:red%%{wrap foo;`、`classDef c fill:#f00%%{wrap foo;`、
  `linkStyle 0 stroke:red%%{wrap foo;`、`accTitle: t%%{wrap foo;`、
  `subgraph S%%{wrap foo;`、`direction LR%%{wrap foo;`、`N%%{wrap foo;`、
  `N-->M%%{wrap foo;`。
  いずれも、ディレクティブの前に空白を置かない形で、文のある行の前にある形です。

  [fixture: semicolons/unclosed-directive-argument-touching-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-touching-before-line-kept]

- `accTitle: t %%{wrap foo;` と `accDescr: t %%{wrap foo;`。
  いずれも、テキストの末尾にある形です。
  `;` があると、タイトルや説明は `t ;` で、`;` がないと `t` です。

  [fixture: semicolons/unclosed-directive-argument-title-at-end-kept]
  [fixture: semicolons/unclosed-directive-argument-description-at-end-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-title-at-end-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-description-at-end-kept]

- `style A fill:red %%{wrap;`、`classDef c fill:#f00%%{wrap;`、
  `linkStyle 0 stroke:red %%{wrap;`、`accTitle: t %%{wrap;`、`N %%{wrap;`、
  `N-->M %%{wrap;`。
  いずれも、`C` と `D` の 2 行の前にある形です。
  `style A fill:red %%{wrap;` は、`C-->D` の行の前にある形も同じです。

  [fixture: semicolons/unclosed-directive-no-argument-style-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-class-def-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-link-style-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-title-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-node-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-edge-before-text-kept]
  [fixture: semicolons/unclosed-directive-no-argument-style-before-words-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-style-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-class-def-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-link-style-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-title-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-node-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-edge-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-style-before-words-kept]

次の形のデータブロックのあるノードでは、`;` を除いた文章は、
対象にする版の一部で違って描かれるか、
拒否されます（両方の形を拒否する版には違いがありません）。

- `N@{ shape: rect }%%{wrap foo;`。
  ディレクティブの前に空白を置かない形で、文のある行の前にあり、
  swimlane 図では対象にするすべての版、
  flowchart 図では 10.9.8 を除く対象にするすべての版です。
  10.9.8 は両方の形を拒否します。

  [fixture: semicolons/unclosed-directive-argument-data-block-touching-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-data-block-touching-before-line-kept]

- `N@{ shape: rect } %%{wrap foo;`。
  文のある行の前にあり、12.3.0 です。

  [fixture: semicolons/unclosed-directive-argument-data-block-before-line-kept]
  [fixture: semicolons/swimlane-unclosed-directive-argument-data-block-before-line-kept]

- `N@{ shape: rect } %%{wrap;`。
  `C` と `D` の 2 行の前にあり、swimlane 図では対象にするすべての版、
  flowchart 図では 10.9.8 を除く対象にするすべての版です。
  10.9.8 は両方の形を拒否します。

  [fixture: semicolons/unclosed-directive-no-argument-data-block-before-text-kept]
  [fixture: semicolons/swimlane-unclosed-directive-no-argument-data-block-before-text-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `style A fill:red %%{wrap foo;`、
テキストの末尾か 1 語の前の `style A fill:red %%{wrap;`、
自由なテキストの引数を持つ、
テキストの末尾の `linkStyle 0 stroke:red %%{init: {}  ;` と、
文のある行の前の `A %%{init: {}  ;` の形です。
別の `;` に接する無視される `;` も、次の行末の場合を除いて同じです。

行末まで `;` と U+2028 と U+2029 以外の空白だけが続くときは、
行の規則が無視する `;` も含めて、すべて落とします。
`A[style:#x];;` は `A[style:#x]` と印字します。
行の末尾が `;` と同じように文を終わらせ、行にほかの `;` がなければ、
規則が無視するものもなくなります。
テキストに `;` がある行でも落とし、その行を分けるときも同じです。
`A[x;]; B[style:#x];;;` は `A[x;]` と `B[style:#x]` に印字します。
`subgraph ";"` もある図の subgraph の中では、それだけで 1 つの文になる `;` は、
上のとおり残ります。
そこでの `B[style:#x];;;` は `B[style:#x]` と `;` に印字します。
落とすと規則が別の `;` を無視することになるときも、落としません。
別の `;` は、`B[style:#x] --> A[x;];;` のようにテキストの中のものか、
`click A "https://style:#x"; %%{init: {}}%% ;` のように、
同じ行の前にあってディレクティブの前に残るものです。

[fixture: semicolons/run-in-a-subgraph-keeps-its-member]
[fixture: semicolons/run-at-line-end-dropped]
[fixture: semicolons/run-after-a-text-semicolon-dropped]
[fixture: semicolons/run-at-the-end-of-a-split-line-dropped]
[fixture: semicolons/run-read-otherwise-without-it-kept]
[fixture: semicolons/run-with-blanks-at-line-end-dropped]
[fixture: semicolons/before-directive-and-ignored-after-click-kept]

[fixture: semicolons/unclosed-directive-argument-style-at-end-kept]
[fixture: semicolons/unclosed-directive-no-argument-at-end-kept]
[fixture: semicolons/unclosed-directive-no-argument-before-word-kept]
[fixture: semicolons/unclosed-free-text-directive-kept]
[fixture: semicolons/unclosed-free-text-directive-before-line-kept]
[fixture: semicolons/swimlane-unclosed-directive-argument-style-at-end-kept]
[fixture: semicolons/swimlane-unclosed-directive-no-argument-at-end-kept]
[fixture: semicolons/swimlane-unclosed-directive-no-argument-before-word-kept]
[fixture: semicolons/swimlane-unclosed-free-text-directive-kept]
[fixture: semicolons/swimlane-unclosed-free-text-directive-before-line-kept]
[fixture: statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]
[corpus fixture: flowchart/ignored-semicolon-after-directive-1abc682b]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
次の形では、`;` を除いた文章は、形ごとに書いた版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red;`、U+2028 か U+2029、同じ行の文の形です。
  対象にするすべての版で違って描かれます。

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 before a statement on the same line]
  [test: style semicolons: swimlane, a `;` and U+2028 or U+2029 before a statement on the same line]

- `style A fill:red;`、U+2028 か U+2029、その後の行末かテキストの終わり、
  `;` のいずれかの形です。
  flowchart 図の 10.9.8 で違って描かれます。

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 after a `style` at the end of a line and before a `;`]
  [test: style semicolons: flowchart style, U+2028 at the end of the text]
  [test: style semicolons: flowchart style, U+2029 at the end of the text]

- `linkStyle 0 stroke:red;`、U+2028 か U+2029、その後の行末かテキストの終わり、
  同じ行の文、`;` のいずれかの形です。
  対象にするすべての版で違って描かれます。

  [test: style semicolons: flowchart linkStyle, a `;` and U+2028 or U+2029 at the end of a line, before a statement on the same line, and before a `;`]
  [test: style semicolons: flowchart linkStyle, U+2028 at the end of the text]
  [test: style semicolons: flowchart linkStyle, U+2029 at the end of the text]
  [test: style semicolons: swimlane linkStyle, a `;` and U+2028 or U+2029 at the end of a line, before a statement on the same line, and before a `;`]
  [test: style semicolons: swimlane linkStyle, U+2028 at the end of the text]
  [test: style semicolons: swimlane linkStyle, U+2029 at the end of the text]

- `classDef c fill:red;`、U+2028 か U+2029、その後の行末かテキストの終わり、
  同じ行の文、`;` のいずれかの形です。
  `classDef` の前にノードがクラス `c` を持つ場合も同じです。
  対象にするすべての版で違って描かれます。

  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 after a `classDef` at the end of a line, before a statement on the same line, and before a `;`]
  [test: style semicolons: swimlane, a `;` and U+2028 or U+2029 after a `classDef` at the end of a line, before a statement on the same line, and before a `;`]
  [test: style semicolons: flowchart, a `;` and U+2028 or U+2029 after a `classDef` of a class that a node has]
  [test: style semicolons: swimlane, a `;` and U+2028 or U+2029 after a `classDef` of a class that a node has]
  [test: style semicolons: flowchart classDef, U+2028 at the end of the text]
  [test: style semicolons: flowchart classDef, U+2029 at the end of the text]
  [test: style semicolons: flowchart classDef with a class on a node, U+2028 at the end of the text]
  [test: style semicolons: flowchart classDef with a class on a node, U+2029 at the end of the text]
  [test: style semicolons: swimlane classDef, U+2028 at the end of the text]
  [test: style semicolons: swimlane classDef, U+2029 at the end of the text]
  [test: style semicolons: swimlane classDef with a class on a node, U+2028 at the end of the text]
  [test: style semicolons: swimlane classDef with a class on a node, U+2029 at the end of the text]

行の規則が無視する `;` のうち、U+2028 か U+2029 の直前で文を終わらせるものは、
文字の後にコメントの行が続かないときは落とします。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
そのほかの `;` は書かれたとおりに印字します。

[corpus fixture: flowchart/style-line-separator-semicolon-2a0f3253]

この種の `style` や `classDef` の行は、文の先頭から書かれたまま印字するので、
文の前のインデントだけが変わります。

[test: a `classDef` line with a `;`, U+2028, and a `;`]
[test: a `style` line with a `;`, U+2029, and a `;`]
[fixture: statements-one-per-line/compat-unclosed-directive-semicolon-kept]
[fixture: statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]
[fixture: semicolons/kept-after-unclosed-directive]
[fixture: semicolons/ignored-next-to-another-kept]

`style` か `classDef` を `:` の前に持ち、`#` の後に `;` がある行で、
`:` とその後の `#` の間の空白は、あるかないかを保ちます。
行の規則は、その間に空白がないときだけ、行の最後の `;` を無視するので、
`A[style:]-->B[# z;y]` の矢印の周りのように、
そこで空白を落としたり書いたりすると、対象にする版の一部で図が変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: semicolons/style-line-gap-between-colon-and-hash-kept]

空白があるところは、ほかの所と同じに空白 1 つで印字します。
規則が問うのは空白があるかどうかで、いくつあるかではないからです。
`A[style: ]-->B[#z;y]` はそのままで、
`C[style:]   -->   D[#z;y]` は `C[style:] --> D[#z;y]` になります。
辺の横にある空白とタブの隙間は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の空白 1 つの幅で印字します。
Prettier は `x = a   +   b;` を `x = a + b;` と印字します。

[fixture: semicolons/style-line-space-between-colon-and-hash-kept]
[fixture: semicolons/style-line-spaces-between-colon-and-hash-become-one]

行に残る `end` の前には、空白を足すと mermaid.js が行を違う形で読む所では、
空白を書きません。
`B["style:"];end;C[#x;]` は書かれたままです。
空白を足すと行の規則が `#x` の後の `;` を無視しなくなり、
`#x;` がエンティティとして読まれるためです。
`;%%{x}%%end` や `;accDescr{}end` のように、
ディレクティブや空の説明ブロックの後の `end`、`;end;end;` の 2 つの `end`、
swimlane 図の `end` も同じです。
行の規則が読まない行では空白を書き、
`A-->click;B["a:"];end;C[#x;]` は `A --> click;B["a:"]; end;C[#x;]`
と印字します。

[fixture: semicolons/end-before-an-entity-kept-against-text]
[fixture: semicolons/two-ends-before-an-entity-kept-against-text]
[fixture: semicolons/end-after-a-directive-kept-against-it]
[fixture: semicolons/end-after-an-empty-description-block-kept-against-it]
[fixture: semicolons/end-before-a-directive-kept-against-text]
[fixture: semicolons/swimlane-end-before-an-entity-kept-against-text]
[fixture: semicolons/end-spaced-on-a-line-the-rule-does-not-read]

行に残る `end` の直前まで行が書かれたまま印字されるところでは、
その `end` の前に書かれた空白をそのまま残し、空白を足しません。
`subgraph P` と `A;%%outer;subgraph O;subgraph I` の後の
`B["style:#x"];;end; end; subgraph Q` の行は、空白 1 つのままです。
そこに何も書かれていなくて、空白を足しても行が同じに読まれるときは、
1 つ足します。
`B["style:#x"];;end;end; subgraph Q` は `B["style:#x"];;end; end; subgraph Q`
と印字します。
`%%` で始まるテキストがある行には足しません。
その行は、
トークンを書かれたまま保つためです（[1 行に 1 文](#1-行に-1-文)を参照）。
`A;%%x;end;B` はそのまま残ります。

[fixture: semicolons/no-space-added-to-a-written-space-before-end]
[fixture: semicolons/written-spaces-before-end-kept]
[fixture: semicolons/space-added-where-a-written-end-has-none] [fixture:
semicolons/no-space-added-after-a-written-directive-space-before-end]
[fixture: semicolons/space-added-after-a-written-directive-before-end]
[fixture: semicolons/no-space-added-after-a-written-empty-description-block]
[fixture: semicolons/swimlane-no-space-added-to-a-written-space-before-end]
[fixture: semicolons/no-space-added-on-a-line-with-a-percent-text]

規則が無視する `;` の後では、その `end` の前の空白とタブを空白 1 つにします。
`end` の前の書かれたままのテキストに、その `end` が閉じる subgraph の `style`、
`classDef`、`linkStyle` の文がある場合です。
`subgraph P` と `A;%%outer;subgraph O;style Z fill:red;subgraph I` の後の
`B["style:#x"];;end;  end subgraph Q` の行は、
`B["style:#x"];;end; end subgraph Q` と印字します。

[fixture: semicolons/spaces-before-end-after-a-written-style-become-one]

行の末尾にある、規則が無視する `;` は落とします。
印字した行には規則が読む `;` がないので、その空白はほかと同じに整えます。
無視される末尾の `;` を落とした後も、リンクは 2 つのものの間の記号です。
リンクの両側の空白とタブについて、空白 1 つの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。

[fixture: semicolons/style-line-dropped-semicolon-formats-the-gap]

入力
([semicolons/removed-input.mmd](../tests/fixtures/flowchart/semicolons/removed-input.mmd)):

```mmd
flowchart LR;
  A --> B;
  B --> C;;
  ;
```

出力
([semicolons/removed-output.mmd](../tests/fixtures/flowchart/semicolons/removed-output.mmd)):

```mmd
flowchart LR
  A --> B
  B --> C
```

文の終わりの `;` は、mermaid.js の行の規則が無視するものも取り除きます。
`style` 文の CSS の色の後の `;` がそうです。
mermaid.js はその `;` をテキストから取り除くので、落としても何も変わりません。

[fixture: semicolons/ignored-removed-other-statements]

入力
([semicolons/ignored-removed-input.mmd](../tests/fixtures/flowchart/semicolons/ignored-removed-input.mmd)):

```mmd
flowchart LR
A-->B
style A fill:#f00;
classDef c fill:#fff,stroke:#333;
style B   fill:#0f0 ;
```

出力
([semicolons/ignored-removed-output.mmd](../tests/fixtures/flowchart/semicolons/ignored-removed-output.mmd)):

```mmd
flowchart LR
  A --> B
  style A fill: #f00
  classDef c fill: #fff, stroke: #333
  style B fill: #0f0
```

入力
([semicolons/kept-in-subgraph-input.mmd](../tests/fixtures/flowchart/semicolons/kept-in-subgraph-input.mmd)):

```mmd
flowchart LR
  subgraph outer
    subgraph inner
      A;;
    end;
  end
subgraph ";"
end
```

出力
([semicolons/kept-in-subgraph-output.mmd](../tests/fixtures/flowchart/semicolons/kept-in-subgraph-output.mmd)):

```mmd
flowchart LR
  subgraph outer
    subgraph inner
      A
      ;
    end
    ;
  end
  subgraph ";"
  end
```

入力
([semicolons/ignored-in-statement-kept-input.mmd](../tests/fixtures/flowchart/semicolons/ignored-in-statement-kept-input.mmd)):

```mmd
flowchart LR
A[style:#x] e;@-->B
```

出力
([semicolons/ignored-in-statement-kept-output.mmd](../tests/fixtures/flowchart/semicolons/ignored-in-statement-kept-output.mmd)):

```mmd
flowchart LR
  A[style:#x] e;@--> B
```

入力
([semicolons/kept-before-items-input.mmd](../tests/fixtures/flowchart/semicolons/kept-before-items-input.mmd)):

```mmd
flowchart LR
A
B
class A c; %%{init: {}}%%
C; D
```

出力
([semicolons/kept-before-items-output.mmd](../tests/fixtures/flowchart/semicolons/kept-before-items-output.mmd)):

```mmd
flowchart LR
  A
  B
  class A c; %%{init: {}}%%
  C
  D
```

文の 2 つのトークンの間か同じ行の 2 つの文の間で、行の規則が無視する `;` は、
ないものとして読まれます。
そのため、その周りの空白は、`;` がないものとして隙間の通常の規則に従います。
空白 1 つを置く隙間では、`;` の周りに空白が書かれていれば、
`;` を直前のトークンに付け、後ろに空白 1 つを置きます。
書かれた文字は、空白、タブ、no-break space、フォームフィード、U+3000、
U+2028 と U+2029 を除くほかの空白のどれでも同じです。
空白を置かない隙間では、`;` は両側のトークンに接します。
矢印の始まりと同じ形の辺の id の前の隙間では、
[矢印の前後の空白](#矢印の前後の空白)のとおり、
隙間のどこかに空白が書かれていれば後ろに空白 1 つを置き、
なければ接したままにします。
形の閉じ括弧の後のエッジ id の前の隙間は、
[矢印の前後の空白](#矢印の前後の空白)のとおり空白 1 つです。
`A[style:#x];e1@-->B` は `A[style:#x]; e1@--> B` と印字します。
行の規則が読む範囲の中の隙間と、U+2028 か U+2029 を含む隙間、
図種のキーワードの直後の隙間は、書かれたままの空白を保ちます。
図種の検出は、`;` を取り除く前のテキストを読むためです。
`cynefin-beta ;complex` は検出され、`cynefin-beta; complex` は検出されません。
行の規則が読む範囲は、`style` の後の最初の `:` から、
行の最後の `;` の前の最後の `#` までです。
`A[style]   -->   B[:#x;y]` の矢印の両側の隙間は、その範囲の外なので、
ほかの隙間と同じに整えます。
書かれたまま印字する行では、その隙間も書かれたまま残します。
たとえば、無視する `;` の後の U+2028 か U+2029 に、さらに `;` と文が続く行です。
行の末尾でディレクティブの前に残る `;` は、その前に空白が書かれていれば、
空白 1 つを前に置きます。

[fixture: semicolons/ignored-semicolon-before-edge-id-touching]
[fixture: semicolons/ignored-semicolon-before-edge-id-spaced]
[fixture: semicolons/before-trailing-directive-spaced]
[test: U+2028 after a `;` before an edge id]
[test: U+2028 after a `;` and a space before an edge id]
[test: U+2029 after a `;` before an edge id]
[test: U+2029 after a `;` and a space before an edge id]
[test: A no-break space before an ignored `;` before an edge id after a node]
[test: A no-break space after an ignored `;` before an edge id after a node]
[test: A no-break space on both sides of an ignored `;` before an edge id after a node]
[test: U+3000 before an ignored `;` before an edge id after a node]
[test: U+3000 after an ignored `;` before an edge id after a node]
[test: U+3000 on both sides of an ignored `;` before an edge id after a node]
[test: A form feed before an ignored `;` before an edge id after a node]
[test: A form feed after an ignored `;` before an edge id after a node]
[test: A form feed on both sides of an ignored `;` before an edge id after a node]
[test: U+2028 before an ignored `;` before an edge id after a node]
[test: U+2028 after an ignored `;` before an edge id after a node]
[test: U+2029 before an ignored `;` before an edge id after a node]
[test: U+2029 after an ignored `;` before an edge id after a node]
[test: A no-break space after a `;` before a directive at the end of a line]
[test: U+3000 after a `;` before a directive at the end of a line]
[test: A form feed after a `;` before a directive at the end of a line]

文と同じ行でその後ろにある U+2028 または U+2029 の後ろにある、
`style` や `classDef` の文を終わらせる `;` は、間に空白と改行だけがあり、
その `;` の行にコメント行が続くときは残します。
理由は ER の図と同じです。
詳しくは、
[スタイル文の末尾のセミコロン](./er.ja.md#スタイル文の末尾のセミコロン)
を参照してください。
この文は改行をまたいで読むので、`;` がないと、コメント行の後ろまで続き、
その後ろの文を取り込みます。
`;` とコメント行の間の指令の行は、コメント行とともに取り除かれるので、
何も変えません。
コメント行の後ろがテキストの終わりのときは、文字と `;` の間に、
空白でもタブでもない空白が次の改行の前にあるときだけ、`;` を残します。
コメント行がなく、文やテキストの終わりが続くときは、`;` を削除します。
文の後ろの改行の後にある文字は、改行が文を終えているので、文に属しません。
そのときも `;` を削除します。

[fixture: semicolons/style-terminator-comment-and-directive-controls]
[test: flowchart LF before terminator and comments]
[test: swimlane LF before terminator and comments]
[test: flowchart directive before a comment on the same line]
[test: flowchart directive line before a comment line]
[test: swimlane directive before a comment on the same line]
[test: flowchart directive, direct, NBSP and bare percent controls]
[test: flowchart comment at EOF control]
[test: swimlane directive, direct and NBSP controls]
[test: swimlane comment at EOF control]
[test: flowchart a line feed before U+2028 ended the style, so the terminator is dropped]
[test: swimlane a line feed before U+2028 ended the style, so the terminator is dropped]
[test: flowchart whitespace after a line feed after U+2028 is no text of the style]
[test: flowchart whitespace after U+2028 on the line of the style keeps the terminator before a comment line at the end of the text]

### 空行

連続する空行は 1 つの空行にします。
Prettier がコードでそうするのと同じです。
空行の連なりを 1 つにするのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は `a();`、空行 3 つ、`b();` を、文の間に空行 1 つで印字します。

[fixture: blank-lines/single-kept] [fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/around-comment-lines]
[fixture: blank-lines/around-directive-lines]

文の中の空行は、
つなぐ改行と一緒になくなります（[複数行の文](#複数行の文)を参照）。
`A -->`、空行 2 つ、`B` は、`A --> B` と印字します。
コメント行の隣や自分だけの行にあるディレクティブの隣のように、
文の部分の間の改行が残る所では、空行の連なりは 1 つになり、
`accDescr` の波括弧の中の連なりも 1 つになります。
書かれたまま印字する文の空行と、
subgraph の中にあって図の名前でもある説明の空行は残します（詳しくは
[subgraph か flow の中の説明ブロック](./compatibility.ja.md#subgraph-か-flow-の中の説明ブロック)
を参照）。

[fixture: blank-lines/inside-multi-line-statement]
[fixture: blank-lines/inside-multi-line-statement-beside-comment-line]
[fixture: blank-lines/inside-multi-line-statement-beside-directive-line]
[fixture: blank-lines/inside-values-kept]
[fixture: blank-lines/inside-text-kept]
[fixture: blank-lines/inside-statement-as-written-kept]
[fixture: blank-lines/inside-subgraph-description]

テキストの先頭と末尾、subgraph の先頭と末尾の空行は取り除きます。
これらの境界は、[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier はブロックの先頭と末尾の空行を除き、
テキストの末尾に改行を 1 つ残します。

[fixture: blank-lines/after-comment-before-header]
[fixture: blank-lines/after-frontmatter]

行をまたいで書かれた値（ラベルなど）のテキストの中の空行は、
値の一部なので残します (subgraph の外の `accDescr` の波括弧の中を除きます)。
空行によって図が変わります。
`A["x\n\n\n y"]` は `A["x\n\n y"]` と異なって描かれます。

[fixture: blank-lines/inside-values-kept]

テキストはちょうど 1 つの改行で終わります。
Prettier は、ファイルを改行 1 つで終えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この改行を与えます。

[fixture: blank-lines/header-only-without-line-break]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/flowchart/blank-lines/collapsed-input.mmd)):

```mmd


flowchart LR


  A --> B



  B --> C
  subgraph S

    C

  end


```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/flowchart/blank-lines/collapsed-output.mmd)):

```mmd
flowchart LR
  A --> B

  B --> C
  subgraph S
    C
  end
```

### トークンの間の空白

行の規則が無視する `;` だけを持つ呼び出しの引数は空の引数で、
空の引数と同じように空白を置きます（詳しくは、
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
を参照してください）。
`click A call f(style:#x, ; ,b)` は `click A call f(style:#x, ;, b)` と印字し、
`f(style:#x, ; )` は `;` をその位置に残して `f(style:#x,;)` と印字します。

[fixture: whitespace-between-tokens/call-blank-ignored-part]
[fixture: whitespace-between-tokens/call-blank-ignored-last-part]
[fixture: whitespace-between-tokens/call-blank-ignored-first-part]
[fixture: whitespace-between-tokens/callback-arguments-comment-lines-blank-part-formatted]

同じ行の中で、2 つのトークンの間にある空白とタブの連続は、空白 1 つにします。
行を、書いた人によらず 1 つの形にするためです。
接しているトークンは、下の規則（矢印の空白）がなければ接したままにします。
mermaid.js には、接しているときだけ読むトークンがあります。
`A@{ shape: rect }` は形が `rect` の頂点 `A` で、
`A @{ shape: rect }` のように `@{` の前に空白があると、拒否されます。
接するトークンの間に空白を書く規則は、その場所ごとの例外を要するからです。
`&` と両側の頂点の間に空白があるときは、`&` は 2 つの間に立つ印なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
両側に空白 1 つの形を与えます。
頂点に接する `&` は接したままです。
`A&B` は頂点 1 つ、`A & B` は 2 つで、対象にするどの版も、どちらの配置でも、
違う図を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: arrow-spacing/ampersand-spacing-kept]
[fixture: whitespace-between-tokens/compat-empty-description-block-own-line]
[fixture: whitespace-between-tokens/header-and-tabs-collapsed]
[corpus fixture: flowchart/gram-data-shape-known]
[corpus fixture: flowchart/gram-data-space-before]

`:::` は、前の頂点にも後ろのクラスにも接します（`A:::c`）。
swimlane 図も同じです。
クラスは文が 1 つの頂点を指す仕方の一部で、`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: whitespace-between-tokens/class-marker-touching-kept]
[fixture: whitespace-between-tokens/class-marker-touching-kept-swimlane]

subgraph のタイトルと、タイトルになる名前は、
語の間の空白とタブの連なりを残します。
対象にする版の mermaid.js の一部は、長いタイトルを折り返すと連なりを描き、
フォーマッターは折り返す幅を知らないためです。
空の subgraph でも、Markdown 文字列でも、
データブロックがある subgraph（文字列で名前を書く subgraph の id は、
引用符の間の文字から両端の空白を除いたもので、
Markdown 文字列ではバッククォートの間の文字です。
`subgraph "S"` と `subgraph " S "` の id は `S`）でも、
レーンを描く図（`swimlane-beta` の図、
または設定が `layout: swimlane` を与える図）や、
設定が
[`flowchart.htmlLabels` を false にする](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
図や、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図でも同じで、
どの場合も語の間の連なりを描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
タイトルの端の連なりは、そのどの場合でも、
対象にするどの版も空白 1 つと同じに描くので、空白 1 つにして印字します。
Markdown 文字列の端は、バッククォートの内側です。
flowchart の `classDef`、`style`、`linkStyle`、`linkStyle default` は、
どの題にも届きません。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

[fixture: subgraph-header/long-title-with-member-runs-kept]
[fixture: subgraph-header/title-end-runs-collapsed]
[fixture: subgraph-header/long-empty-title-runs-kept]
[fixture: whitespace-between-tokens/subgraph-name-runs-kept]
[fixture: subgraph-header/markdown-title-runs-kept]
[fixture: subgraph-header/collapsed-title-runs-kept]
[fixture: flowchart/subgraph-header/id-directive-in-data-target-kept]
[fixture: subgraph-header/collapsed-quoted-name-title-runs-kept]
[fixture: subgraph-header/collapsed-markdown-name-title-runs-kept]
[fixture: subgraph-header/collapsed-spaced-name-title-runs-kept]
[fixture: subgraph-header/collapsed-generated-id-title-runs-kept]
[fixture: subgraph-header/swimlane-title-runs-kept]
[fixture: subgraph-header/layout-swimlane-title-runs-kept]
[fixture: subgraph-header/html-labels-title-runs-kept]
[fixture: subgraph-header/white-space-theme-css-title-runs-kept]
[fixture: subgraph-header/markdown-title-end-runs-collapsed]
[fixture: subgraph-header/markdown-name-end-runs-collapsed]
[fixture: subgraph-header/data-block-title-end-runs-collapsed]
[fixture: subgraph-header/data-block-name-end-runs-collapsed]
[fixture: subgraph-header/swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/swimlane-name-end-runs-collapsed]
[fixture: subgraph-header/white-space-classdef-title-end-runs-collapsed]
[fixture: subgraph-header/white-space-style-title-end-runs-collapsed]
[fixture: subgraph-header/white-space-linkstyle-title-end-runs-collapsed]
[fixture: subgraph-header/white-space-default-linkstyle-title-end-runs-collapsed]
[fixture: subgraph-header/white-space-theme-css-title-end-runs-collapsed]
[fixture: subgraph-header/flowchart-key-layout-swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/agentflow-key-layout-swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/uppercase-layout-swimlane-title-end-runs-collapsed]
[fixture: subgraph-header/swimlane-word-in-comment-title-end-runs-collapsed]

`style`・`classDef`・`linkStyle` の文では、各スタイルの、キーのコロンの前に、
空白を置かず、値が空でなければ、後ろに空白を 1 つ置きます。
スタイルは名前に値を与えるので、その `:` はキーのコロンです。
その前に空白を置かず、値が空でなければ後ろに空白 1 つを置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。
値が空のときは、`:` の後ろには `,` か行末しか来ず、規則 1 は、
そのどちらの前にも空白とタブを置きません。
Prettier も、CSS の `a{color: ;}` を `color:;` と印字します。
スタイルの間の `,` の前に空白を置かず、後ろに空白を 1 つ置く形は、
Prettier が `f(a,b)` を `f(a, b);` と印字するとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。
`style A fill :#f00,stroke:  #333` は、
`style A fill: #f00, stroke: #333` になります。
文字列（swimlane 図の `style` の文字列を除く）と閉じていないコメントが囲む `,`
は例外で、前後の空白を書かれたまま残します（下を参照）。

[fixture: whitespace-between-tokens/style-colon-spaced]
[fixture: whitespace-between-tokens/style-colon-empty-value-kept]
[fixture: whitespace-between-tokens/style-comma-before-dropped]

一重引用符の文字列が囲む `,` は、その文字列の文字なので、
前後の空白は書かれたまま残します。
`classDef k content:'a ,  b'` は、`classDef k content: 'a ,  b'` と印字します。
これは、flowchart の `style` と、
flowchart と swimlane の `classDef` と `linkStyle` に当てはまります。
mermaid.js は、そのような `,` を、
リンクの `style` 属性（10.9.8 では図形の `style` 属性でも）では `;` として、
`classDef` のスタイルシートでは ` !important;` として描き、
その前後の空白は書かれたまま残します。
そのため、もう一方の形の `classDef k content: 'a, b'` は、
文字列を違って描きます。
`classDef` と `linkStyle` では対象にする版のすべてで、
`style` では 10.9.8 だけで違って描きます。
11.7.0 以降は各スタイルの両端の空白を取り除くので、
`style` の両方の形を同じに描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
swimlane の `style` は、対象にする版のすべてで両方の形を同じに描くので、
ほかの `,` と同じ形で印字します。
`style A content:'a ,  b'` は、
`style A content: 'a, b'` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/style-string-comma-kept]
[fixture: whitespace-between-tokens/class-def-string-comma-kept]
[fixture: whitespace-between-tokens/link-style-string-comma-kept]
[fixture: whitespace-between-tokens/link-style-default-string-comma-kept]
[fixture: whitespace-between-tokens/swimlane-class-def-string-comma-kept]
[fixture: whitespace-between-tokens/swimlane-link-style-string-comma-kept]
[fixture: whitespace-between-tokens/swimlane-style-string-comma-spaced]

これらの文では、文字列は、次の `'` で終わります。
その `'` は、バックスラッシュが打ち消していないものです。
閉じていない文字列は、スタイルの末尾まで続きます。
文字列の終わりの前にある `,` はその文字列の文字なので、書かれたまま残します。
`style A content:'a\',  b'` と `style A content:'a ,  b ,  c'` が、その例です。
閉じていない `classDef k content: 'a ,  b` も、書かれたまま残します。
文字列の終わりの後ろにある `,` は、ほかの `,` と同じ形で印字します。
`style A content:'a\\',  b:c` では、
バックスラッシュ 2 つと引用符が文字列を終わらせるので、
`style A content: 'a\\', b: c` と印字します。
`style A opacity  :  1 ,  content:'a ,  b' ,  stroke-width  :  1` は、
`style A opacity: 1, content: 'a ,  b', stroke-width: 1` と印字します。
文字列の終わりの後ろにある空白とタブの連なりは、
スタイルの 2 つの語の間にあるので、ほかの語の間の連なりと同じく、
空白 1 つで印字します。
`style A content:'a ,  b'   x   y` は、`style A content: 'a ,  b' x y` と、
swimlane 図の `style` では、
`style A content:'a ,  b'   x   y` は `style A content: 'a, b' x y`
と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
その `style` でも、`,` から離れた文字列の中の空白とタブの連なりは、
ほかの文字列の中の連なりと同じく、
書かれたまま残します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。
`style A content:'a ,  b   c'   x   y` は、
`style A content: 'a, b   c' x y` と印字します。
文を終わらせる `;` と、同じ行で `;` の後ろに続く文は、
文字列の一部ではありません。
最後のスタイルの後ろの `%% c` も、文字列の一部ではなく、そのスタイルの一部です。
閉じていない文字列の後ろの `;` も、`style`、`classDef`、
`linkStyle`（番号を指定した形でも `default` でも）で文を終わらせます。
`style A content:'a ,  b';` は `style A content: 'a ,  b'` と、
`style A content:'a ,  b' %% c` は `style A content: 'a ,  b' %% c` と、
`classDef k content: 'a ,  b;` は `classDef k content: 'a ,  b` と印字します。

[fixture: whitespace-between-tokens/string-end-kept]
[fixture: whitespace-between-tokens/string-unclosed-kept]
[fixture: whitespace-between-tokens/string-end-spaced]
[fixture: whitespace-between-tokens/comma-outside-string-spaced]
[fixture: whitespace-between-tokens/string-run-after-spaced]
[fixture: whitespace-between-tokens/string-comma-semicolon-and-comment-mark-kept]
[fixture: whitespace-between-tokens/style-link-style-string-unclosed-kept]
[fixture: whitespace-between-tokens/swimlane-string-end-kept]
[fixture: whitespace-between-tokens/swimlane-string-unclosed-kept]
[fixture: whitespace-between-tokens/swimlane-string-end-spaced]
[fixture: whitespace-between-tokens/swimlane-comma-outside-string-spaced]
[fixture: whitespace-between-tokens/swimlane-string-run-after-spaced]
[fixture: whitespace-between-tokens/swimlane-string-comma-semicolon-and-comment-mark-kept]
[fixture: whitespace-between-tokens/swimlane-style-string-run-after-spaced]
[fixture: whitespace-between-tokens/swimlane-style-link-style-string-unclosed-kept]
[fixture: whitespace-between-tokens/swimlane-style-string-run-after-comma-kept]
[fixture: whitespace-between-tokens/link-style-default-unclosed-string-and-comment-semicolon-kept]

スタイルのキーのコロンは、バックスラッシュがエスケープせず、
文字列にもコメントにも含まれない最初の `:` です。
CSS は `\:` を名前の 1 文字として読み、キーのコロンとは読まず、
文字列の文字は値の文字として読み、コメントの文字は宣言の一部ではないからです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`style A fill\:red:blue` は、`style A fill\:red: blue` に、
`classDef k /*a:b*/fill:red` は、`classDef k /*a:b*/fill: red` に、
`classDef k font-family:'a','c  :  d'` は、
`classDef k font-family: 'a', 'c  :  d'` になります。
Prettier は、CSS の文字列の中の `:` を書かれたまま印字します。
閉じていない文字列は、CSS の読み方でスタイルの残りを含みます。
`style A font-family:'a  :  b` は `style A font-family: 'a  :  b` になります。
`classDef k font-family:'a  :  b` は `classDef k font-family: 'a  :  b`
になります。
閉じていない文字列の形は、空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、
閉じていない文字列を構文エラーにするので（CSS の `a { font-family: 'a:b }`）、
その形は印字しません。
同じ文字列を閉じたものでは、
`:` の前後の空白を書かれたまま印字します（`'a  :  b'` はそのままです）。
そのため、文字列を閉じても、中の `:` の前後の空白は変わりません。
flowchart と swimlane 図では、閉じていない、
単一引用符で始まる文字列を持つ `linkStyle` と、キーの `:` の直後にある、
閉じていない、単一引用符で始まる文字列を持つ `classDef` は、
文字列の `:` をキーのコロンとして印字した形と、
対象にするどの版でも違って描かれます（`linkStyle 0 'a: b`、
`classDef k font-family:'a: b`）。
flowchart の閉じていない、単一引用符で始まる文字列を持つ `style` と、
ほかの値の後ろにある、閉じていない、
単一引用符で始まる文字列を持つ `classDef` は、
同じく `:` をキーのコロンとして印字した形と、
対象にする版の一部が違って描きます（`style A font-family:'a: b`、
`classDef k font-family:x,'a: b`）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/style-colon-escaped-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-escaped-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-comment-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-in-comment-kept]
[fixture: whitespace-between-tokens/style-colon-in-string-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-in-string-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-in-open-string-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-open-string-after-key-kept]
[fixture: whitespace-between-tokens/swimlane-class-def-colon-in-open-string-after-key-kept]
[fixture: whitespace-between-tokens/link-style-colon-in-open-string-after-value-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-after-value-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-without-key-kept]
[fixture: whitespace-between-tokens/swimlane-link-style-colon-in-open-string-after-value-kept]

番号を指定した `linkStyle` では、`fill` で始まるスタイルの前の `,` の後ろに、
空白があるかないかを保ち、空白の連続は空白 1 つにします。
mermaid.js は先頭だけを読むので、`fill-opacity` で始まるスタイルも含みます。
番号つきの `linkStyle` で、`,` と `fill` で始まるスタイルの間に空白があれば、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブを空白 1 つにします。

[fixture: whitespace-between-tokens/link-style-fill-after-comma-kept]
[fixture: whitespace-between-tokens/link-style-fill-opacity-after-comma-kept]

テキストが look を `handDrawn` にするときは、
番号か `default` を指定した `linkStyle` で、`stroke:` で始まるスタイルも、
前に空白があるかないかを保ちます。
その見た目では、`stroke:` の前に空白を足すと、
対象にする版の一部で SVG が変わるからです。
ほかの見た目では図が同じなので、1 つの形で印字します。
整形ツールが設定を読み落とすかもしれないテキスト（読み込めない frontmatter、
または `%%}%%` を含む行）は、その見た目にするものとして扱います。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/link-style-stroke-after-comma-spaced]
[fixture: whitespace-between-tokens/link-style-stroke-after-comma-hand-drawn-kept]
[fixture: whitespace-between-tokens/link-style-stroke-after-comma-unloaded-frontmatter-kept]
[fixture: whitespace-between-tokens/link-style-stroke-after-comma-removed-line-kept]

この文のほかのスタイルと `linkStyle default` は、1 つの形で印字します。

[fixture: whitespace-between-tokens/link-style-other-after-comma-spaced]
[fixture: whitespace-between-tokens/link-style-default-after-comma-spaced]

リンクにも適用される `linkStyle` と `classDef` では、
`stroke` で終わる名前と `:` の間の空白の有無を保ち、
空白の連続は空白 1 つにします。
mermaid.js はリンクのスタイルから `stroke:` を探し、
矢印の頭の色を決めるからです。

[fixture: whitespace-between-tokens/link-style-stroke-before-colon-kept]
[fixture: whitespace-between-tokens/class-def-stroke-before-colon-kept]

`style` はノードに適用され、1 つの形で印字します。

[fixture: whitespace-between-tokens/style-stroke-before-colon-spaced]

`style` は、`color:` か `text-align:` で始まるスタイルの前の空白の有無を、
書かれたまま残します。
文の最初のスタイルでは、その名前と `:` の間の空白の有無も残します。
空白の連続は空白 1 つにします。
対象にする版に、
そう始まるスタイルをノードのラベルのスタイルに入れるものがあるためです。
`style A color   :red,fill:#f00` は `style A color : red, fill: #f00`
と印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コンマの後ろの幅を空白 1 つにするのは、コンマの前に空白を置かず、
後ろに空白を 1 つ置く
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与える形です。
前に空白があるスタイルは、名前と `:` の間に空白があってもなくても、
そう始まりません。
`style A fill:#f00, color :red` は `style A fill: #f00, color: red`
と印字します。
直前の `,` に接し、名前と `:` の間に空白があるスタイルも同じで、
前に空白を置いて印字します。
`style` の文で、前に空白がある `color` や `text-align` のスタイルは、
名前と `:` の間に空白があってもなくても、
mermaid.js がラベルのスタイルとして読みません。
キーの `:` の前の空白を除き、後ろを空白 1 つにするのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与える形です。
`style A fill:#f00,color   :red` は `style A fill: #f00, color: red`
と印字します。
`style A fill:#f00,color:white` は `style A fill: #f00,color: white` と印字し、
`style A fill:#f00 ,   color:white` は `style A fill: #f00, color: white`
と印字します。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/style-color-touching-kept]
[fixture: whitespace-between-tokens/style-color-spaced]
[fixture: whitespace-between-tokens/style-color-first]
[fixture: whitespace-between-tokens/style-text-align-touching-kept]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-first-kept]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-after-space-spaced]

`linkStyle` も、`color:` か `text-align:` で始まるスタイルに同じ空白を残します。
`color:` の前に空白を足すと、対象にする版の一部で図が変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コンマの後ろの幅を空白 1 つにするのは、コンマの前に空白を置かず、
後ろに空白を 1 つ置く
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与える形です。

[fixture: whitespace-between-tokens/link-style-label-names-kept]

`linkStyle` は、名前が `fill` で終わるスタイルの、
名前と `:` の間に空白があるかないかを、書かれたまま残し、
空白の連続は 1 つの空白にします。
`linkStyle 0 fill  :#f00` は `linkStyle 0 fill : #f00` と印字します。
`:` の前の空白 1 つは後ろの空白 1 つとそろい、
`fill   :red` の長い空白の連続はどの列もそろえません。
`:` の前の幅が同じ連続する行（`linkStyle 0 fill   : red` と
`linkStyle 1 fill   : blue`）では、
空白 1 つでも `:` は 1 つの列にそろっているので、
長い空白の連続は幅を足すだけで、何もそろえません。
`:` の前の幅が違う行で、
長い空白の連続が `:` を 1 つの列にそろえる形（`linkStyle 0 fill    : red` と
`linkStyle 1,2 fill  : blue`）も、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
空白とタブで `:` の列をそろえる形を与えません。
Prettier は CSS の `a   : b` を `a: b` と印字します。
対象にする版に、辺のラベルのスタイルを辺のスタイルから作り、
その中の最初の `fill:` を `color:` に置き換えるものがあります。
swimlane 図では、最初のスタイルの中だけを置き換えます。
`fill :` は `fill:` ではないからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-kept]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-run-same-width]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-run-aligned]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-swimlane-kept]

ラベルが読まないスタイルは、1 つの形で印字します。
`fill:` を含むスタイルより後のスタイルと、
swimlane 図で最初ではないスタイルがそうです。
`linkStyle 0 fill:#f00,fill  :#0f0` は、
`linkStyle 0 fill: #f00,fill: #0f0` と印字します。

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-after-fill-spaced]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-swimlane-not-first-spaced]

後の文に置き換えられる文のスタイルも、1 つの形で印字します。
番号つきの `linkStyle` は、番号を付けたすべての辺について、
後の `linkStyle` に置き換えられる場合です。
`linkStyle default` は、後の `linkStyle default` に置き換えられる場合です。
`linkStyle` のスタイルがすべて後の文に置き換えられると、
ラベルはそのスタイルを読みません。
そのキーの `:` の前には空白を置かず、値が空でなければ後ろに空白を 1 つ置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。
一部の辺についてだけ置き換えられる `linkStyle` のスタイルは、そのまま残します。
`linkStyle 0,1 fill :#f00` の後に `linkStyle 0 stroke:#000` があるとき、
`:` の前の空白を保ちます。
対象にする版の mermaid.js のうちいくつかが、
`linkStyle 0,1 fill:#f00` の後に同じ文がある形では、
異なるスタイルを描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-replaced-spaced]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-replaced-for-one-link-kept]

辺のスタイルの中では、`linkStyle default` のスタイルが、
番号つきの `linkStyle` のスタイルより前に並びます。
ラベルがそのスタイルを先に読む場合、
後の番号つきの `linkStyle` は 1 つの形で印字します。
flowchart では、そのスタイルのどれかに `fill:` があるときです。
swimlane 図では、そのスタイルがあれば、内容を問いません。

[fixture: whitespace-between-tokens/link-style-fill-colon-gap-default-fill-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-directive-before-fill-colon-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-directive-in-fill-kept]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-spaced]
[fixture: whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-kept]

agentflow 図をそう読む、対象にする版はないので、
その `linkStyle` は 1 つの形で印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: agentflow/single-space-gaps/link-style-fill-colon-gap-spaced]

`style` のスタイルの末尾のバックスラッシュの後に空白があるかないかは、
書かれたまま残し、空白の連続は先頭の 1 文字にします。
対象にする版に、ノードのスタイルをそのまま `;` でつなぐものがあり、
バックスラッシュが `;` をエスケープするからです。
`style A stroke-width:3px\ ,stroke:#0f0` は、
`style A stroke-width: 3px\ , stroke: #0f0` と印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/style-backslash-space-kept]

`linkStyle` のスタイルのうち、`stroke:` と、空白かタブ 1 つ以上で終わるものは、
そこに空白を 1 つ残します。
名前と値の間のコロンの後ろに、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が置く空白です。
mermaid.js は、空白だけの値からは長さにかかわらず矢印の頭に色を付けず、
後の `stroke:` も試しません。
空白がなければ、後に続くものを値として読みます。
そのため `linkStyle 0 stroke: ,   stroke:#f00` は、
`linkStyle 0 stroke: , stroke: #f00` と印字します。
`stroke:` の前に何があるかは関係ありません。
mermaid.js は、
リンクのスタイルをつないだテキストの最初の `stroke:` を探すからです。
`linkStyle 0 x\:stroke: ,   stroke:#f00` は
`linkStyle 0 x\:stroke: , stroke: #f00` と、
`linkStyle 0 x: stroke: ,   stroke:#f00` は
`linkStyle 0 x: stroke: , stroke: #f00` と印字します。
値の中のディレクティブは残し、
その両側の空白とタブの連なりをそれぞれ空白 1 つにします。
`linkStyle 0 stroke:  %%{x}%%  ,color:red` は
`linkStyle 0 stroke: %%{x}%% ,color: red` と印字します。

[fixture: whitespace-between-tokens/link-style-blank-stroke-value-one-space]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-with-directive-one-space]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-directive]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-escaped-colon-one-space]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-after-colon-one-space]
[fixture: whitespace-between-tokens/swimlane-link-style-blank-stroke-value-escaped-colon-one-space]
[fixture: whitespace-between-tokens/swimlane-link-style-blank-stroke-value-after-colon-one-space]

スタイルの文字列とコメントの中では、この空白とタブはその一部なので、
書かれたまま残します。
`linkStyle 0 content:'stroke:   ,x'` は変えません。

[fixture: whitespace-between-tokens/link-style-blank-stroke-value-in-string-kept]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-in-unclosed-string-at-end-kept]
[fixture: whitespace-between-tokens/link-style-blank-stroke-value-in-unclosed-comment-at-end-kept]

バックスラッシュで終わる `linkStyle` のスタイルは、
その後に空白があるかないかを保ち、空白の連続は最初の 1 文字にします。
mermaid.js はリンクのスタイルを書かれたまま `;` でつなぐので、
バックスラッシュが `;` をエスケープするからです。
`linkStyle 0 stroke-width:4px\ ,stroke:#0f0` は、
`linkStyle 0 stroke-width: 4px\ , stroke: #0f0` と印字します。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。

[fixture: whitespace-between-tokens/link-style-backslash-space-kept]

`classDef` では、バックスラッシュの後の `,` はスタイルの一部です。
バックスラッシュと `,` の間の空白は、除くと、
対象にする版の一部で図が変わるので残します。
`classDef c fill:#f00\ ,stroke:#00f` は、
`classDef c fill: #f00\ , stroke: #00f` と印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`style` と `linkStyle` では、`,` は前に何があってもスタイルを終えます。

[fixture: whitespace-between-tokens/style-backslash-before-comma]

バックスラッシュの後で `:` の前にある空白も残し、その空白の後ろの空白は、
ほかの `:` の前と同じく除きます。
`style A fill\   :#f00` は `style A fill\ : #f00` と印字します。
残る空白は、コロンの横の空白ではありません。
CSS はバックスラッシュの後の文字を、名前の文字として読むからです。
バックスラッシュの後の空白に続く空白は、キーの `:` の前の空白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブを取り除きます。
スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがあるとき、空白だけのスタイルがあるとき、
スタイルにディレクティブの外の改行があるか、行に保つ `;` があるときは、
文のスタイルを書かれたまま残します。
文の中のほかのディレクティブは、スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
`style A fill:red ,  %%{init: {}}%% stroke :blue` は
`style A fill: red, %%{init: {}}%% stroke: blue` と印字し、
`style A fill%%{init: {}}%% :red` はそのまま残ります。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
最初のスタイルの前の隙間のディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
最後のスタイルの後ろのディレクティブは文の一部ではなく、文は普通に整形します。
flowchart と swimlane では、U+2028 と U+2029 より前にある、
ディレクティブを始めない `%%` は、それを含むスタイルの一部で、
そのスタイルの中の空白は、
ほかのスタイルと同じに印字します（`style B fill:green   %%   note` は
`style B fill: green %% note` に、
`style B fill:red %%   note,   stroke:blue` は
`style B fill: red %% note, stroke: blue` になります）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: style-trailing-whitespace/removed-after-directive]
[fixture: whitespace-between-tokens/style-blank-style-kept]
[fixture: whitespace-between-tokens/style-percent-text-spaced]
[fixture: whitespace-between-tokens/swimlane-style-percent-text-spaced]
[fixture: whitespace-between-tokens/style-colon-escaped-space-kept]
[fixture: whitespace-between-tokens/style-colon-escaped-space-run-dropped]
[fixture: whitespace-between-tokens/style-escaped-space-before-comma]
[fixture: whitespace-between-tokens/style-comma-beside-directive]
[fixture: whitespace-between-tokens/swimlane-style-comma-beside-directive]
[fixture: whitespace-between-tokens/style-comma-with-kept-semicolon-kept]
[fixture: whitespace-between-tokens/string-comma-directive-kept]
[fixture: whitespace-between-tokens/swimlane-string-comma-directive-kept]
[fixture: whitespace-between-tokens/style-directive-before-the-styles]
[fixture: whitespace-between-tokens/link-style-directive-before-the-styles]
[fixture: whitespace-between-tokens/link-style-directive-after-an-ignored-semicolon]
[fixture: whitespace-between-tokens/link-style-directive-touching-a-divided-fill]
[fixture: whitespace-between-tokens/swimlane-link-style-directive-before-the-styles-kept]
[fixture: whitespace-between-tokens/style-directive-beside-colon-kept]
[fixture: whitespace-between-tokens/style-kept-on-a-line-that-a-word-keeps]
[fixture: whitespace-between-tokens/style-kept-on-a-line-that-a-header-block-keeps]

同じく、16 進のエスケープの数字の後ろで `:` の前にある最初の空白も残し、
その後ろの空白は、ほかの `:` の前と同じく除きます。
`classDef k fil\6c   :red` は `classDef k fil\6c : red` と印字します。
CSS はエスケープの後ろの空白 1 つをエスケープの一部として読むので、
それは `:` の前の隙間ではなく、これを除いた `classDef` は、
対象にする版の一部が画素の同じ別の SVG に描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/class-def-colon-hex-escape-space-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-hex-escape-space-kept]

U+2028 と U+2029 は、その場所に残します。
対象にする版のうち、
`,` の前の U+2028 か U+2029 を除いたスタイルを別に描くものがあるからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[test: U+2028 between the value of a flowchart style and its comma]
[test: U+2029 between the value of a flowchart style and its comma]
[test: U+2028 before the comma of a flowchart style statement]
[test: U+2029 after the comma of a flowchart style statement]

`direction` の文の、`direction` の前と値の後のテキストは例外で、
書かれたまま残します（[方向](#方向)を参照）。

[fixture: whitespace-between-tokens/class-def-and-link-style-spaced]
[fixture: whitespace-between-tokens/subgraph-quoted-name-runs-kept]

`style`・`linkStyle`・`classDef` の文では、最初のスタイルの前の空白は、
mermaid.js の文の規則が読むものなので、空白 1 つにします。
最初のスタイルの前のディレクティブは、空白 1 つの隙間と同じに、
両側に空白を 1 つずつ置きます（[ディレクティブ](#ディレクティブ)を参照）。
`style A %%{init: {}}%%fill:red` は、
`style A %%{init: {}}%% fill: red` と印字し、
`classDef c %%{init: {}}%%fill:red` は、
`classDef c %%{init: {}}%% fill: red` と印字します。
リンク番号のある `linkStyle` で最初のスタイルが `fill`
で始まる場合（この語をディレクティブが分けるときも含む）に、
隙間で mermaid.js が読む空白が 1 文字なら、2 つ目の空白は足しません。
ディレクティブのどちらの側にあっても同じで、空白はディレクティブの前に置き、
スタイルはディレクティブに接します。
両側に空白を置くとスタイルの前の空白として読まれ、
2 つのディレクティブの間に置いた空白もそう読まれて、
数えるバージョンの一部がリンクに `fill:none` を足すからです。
どの版かは、次の表にあります。
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)。
`linkStyle 0%%{init: {}}%% fill:red` は、
`linkStyle 0 %%{init: {}}%%fill: red` と印字します。
最初のスタイルの前は、
[ER](./er.ja.md#スタイルとクラス) と
[requirement](./requirement.ja.md#スタイルとクラス) の図でも空白 1 つです。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
この隙間の形を与えます。
スタイルの語と語の間の空白とタブの連続は、空白 1 つで印字し、
語と語の間に空白があるかどうかは、書かれたまま残します。
`classDef c fill:#f00    stroke:#333` は、
`classDef c fill: #f00 stroke:#333` と印字します。
語と語の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
スタイルの語は続けて並ぶ値で、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
一重引用符の文字列の中と閉じていないコメントの中の連続と、
バックスラッシュの後ろのエスケープは、CSS が値の一部として読むので、
書かれたまま残します。
エスケープは、最大 6 桁の 16 進数字とその直後の空白かタブ 1 文字、
または 16 進数字が続かないときの次の 1 文字です。
閉じていないコメントの中の連続は、書かれたまま残します。
`fill:red/* a   b` と `fill:red/* a b` は、Db では違いますが、
数えるどの版でも同じに描かれ（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）、[スタイルの例外](./compatibility.ja.md#同じに描かれるスタイル)は、
スタイルの語と語の間の連続だけを挙げています。
エスケープの後ろの連続は、ほかと同じ連続です。
`font-family:a\   b` は `font-family: a\  b` と印字します。
`font-family:Arial\20   Black` は、`font-family: Arial\20  Black` と印字します。
`font-family:Arial\0000201   Black` では、エスケープは 6 桁の数字の後で終わり、
`font-family: Arial\0000201 Black` と印字します。

[fixture: whitespace-between-tokens/style-inner-whitespace-collapsed]
[fixture: whitespace-between-tokens/style-words-run-spaced]
[fixture: whitespace-between-tokens/style-string-runs-kept]
[fixture: whitespace-between-tokens/style-backslash-run-spaced]
[fixture: whitespace-between-tokens/style-hex-escape-run-spaced]
[fixture: whitespace-between-tokens/style-hex-escape-tab-run-spaced]
[fixture: whitespace-between-tokens/style-hex-escape-seven-digits-run-spaced]
[fixture: whitespace-between-tokens/style-words-directive]

`linkStyle default`、`classDef`、`style` の形は、ER と requirement と同じです。
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

`:` で始まるスタイルと、`:` の前にバックスラッシュと空白があるスタイルも、
ほかのスタイルと同じく、
バックスラッシュがエスケープする空白のほかは `:` の前に空白を置かず、
後ろに空白 1 つを置き、語と語の間の連続を空白 1 つで印字します。
CSS が `:` の前後の空白を捨て、連続を 1 つとして読むためです。
規則 1 も空白とタブに同じ空白を与えます。
キーのコロンの後に 1 つ、続けて並ぶ値の間に 1 つです（上を参照）。
エスケープされた空白の後の `:` は、スタイル名に値を与える印なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空でない値の前の空白とタブに空白 1 つを与えます。
`style A :  red   x` は `style A : red x` と印字し、
`style A fill\ :red   x` は `style A fill\ : red x` と印字します。
スタイル名が、エスケープされた空白で終わっても、`:` は名前に値を与える印です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空でない値の前の空白とタブに空白 1 つを与えます。

[fixture: whitespace-between-tokens/style-colon-first-run-spaced]
[fixture: whitespace-between-tokens/style-escaped-space-run-spaced]

`style A ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style A : :b` と印字します。
`style A :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: whitespace-between-tokens/style-colon-at-start-forms]
[fixture: whitespace-between-tokens/swimlane-style-colon-at-start-forms]

`,` の後の、`:` で始まるスタイルも、同じ形で印字します。
`,` の前には空白を置かず、後ろに空白を 1 つ置き、値が空でなければ、
`:` の後ろにも空白を 1 つ置きます。
空白とタブについては、上のとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`style A fill:red,:b` と `style A fill:red ,  :  b` は、
`style A fill: red, : b` と印字します。
`style A fill:red,::b` では、最初の `:` が空の名前のコロンで、
`:b` がその値なので、`style A fill: red, : :b` と印字します。
`style A fill:red,:` のように `:` の後ろに何もないときは、
後ろに空白を足しません。
`linkStyle` も同じで、
`linkStyle 0 fill:red,:b` は `linkStyle 0 fill: red, : b` と印字します。
`,` と `:` の間に、周りが空白とタブだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: whitespace-between-tokens/style-colon-after-comma-touching]
[fixture: whitespace-between-tokens/style-colon-after-comma-spaced]
[fixture: whitespace-between-tokens/style-colon-after-comma-empty-value-and-double-colon]
[fixture: whitespace-between-tokens/style-colon-after-comma-directive-kept]
[fixture: whitespace-between-tokens/swimlane-style-colon-after-comma-touching]
[fixture: whitespace-between-tokens/swimlane-style-colon-after-comma-spaced]

閉じていないコメントはスタイルの終わりまで続き、中の連続は残します。

[fixture: whitespace-between-tokens/style-unclosed-comment-runs-kept]

閉じていないコメントの中の `,` はコメントの文字なので、`style`、`classDef`、
`linkStyle`（番号を指定した形でも `default` でも）で、
前後の空白とタブを書かれたまま残します。
`style A fill:red /* a ,  b` は `style A fill: red /* a ,  b` と印字します。
コメントの前の `,` は、ほかの `,` と同じ形で印字します。
`style C fill:red,stroke:blue /* a ,  b ,  c` は、
`style C fill: red, stroke: blue /* a ,  b ,  c` と印字します。
この形は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて与えます。
Prettier は CSS のコメントの文字を書かれたまま印字し、
CSS は閉じていないコメントをスタイルシートの終わりまで読むからです。
文を終わらせる `;` は、ここでも文を終わらせます。
`style B fill:red /* a ,  b;` は `style B fill: red /* a ,  b` と印字します。

[fixture: whitespace-between-tokens/style-comma-in-unclosed-comment-kept]
[fixture: whitespace-between-tokens/swimlane-style-comma-in-unclosed-comment-kept]
[fixture: whitespace-between-tokens/comma-in-unclosed-comment-tab-kept]
[fixture: whitespace-between-tokens/link-style-default-unclosed-string-and-comment-semicolon-kept]

`class`、`click`、`linkStyle` の文の `,` は、後ろに空白を置かず、
書かれたまま残します。
mermaid.js が `class A, B c` のような空白のある形を拒否するからです。
`classDef` の名前の間の `,` の後ろに空白を置くと、
その後ろの名前がスタイルに移ります。
たとえば `classDef a, b fill:red` は、`a` にスタイル `b fill:red` を付けます。
そのため、この名前も書かれたまま残します。
詳しくは [コンマで区切る一覧](./compatibility.ja.md#コンマで区切る一覧)
を参照してください。

[fixture: whitespace-between-tokens/comma-lists-without-space-kept]

subgraph の `end` の後の U+2028 と U+2029 は mermaid.js にとって空白です。
整形器は、行末の空白と一緒に落とします。
`end`、U+2028、改行は `end` と印字します。

[test: U+2028 after the `end` of a subgraph]
[test: U+2029 and whitespace around it after the `end` of a subgraph]

残す行（`subgraph S; A-->click;B; end` の行など）でも、後ろに改行、次の行の文、
テキストの終わりのどれが続いても、同じように落とします。
自分の行に移った `end` の行には、それらを残す元のテキストがないからです。

[test: U+2028 after the `end` of a subgraph on a kept line, then a line break, in a flowchart]
[test: U+2028 after the `end` of a subgraph on a kept line, then the end of the text, in a flowchart]
[test: U+2028 after the `end` of a subgraph on a kept line, then a statement, in a flowchart]
[test: U+2028 after the `end` of a subgraph on a kept line, then a line break and a statement, in a flowchart]
[test: U+2029 after the `end` of a subgraph on a kept line, then a line break, in a flowchart]
[test: U+2029 after the `end` of a subgraph on a kept line, then the end of the text, in a flowchart]
[test: U+2029 after the `end` of a subgraph on a kept line, then a statement, in a flowchart]
[test: U+2029 after the `end` of a subgraph on a kept line, then a line break and a statement, in a flowchart]

入力
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
flowchart   LR
  A   -->   B
  C   &   D --> E
  style   A   fill:#f00
  class   A   c
  F	-->	G
```

出力
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
flowchart LR
  A --> B
  C & D --> E
  style A fill: #f00
  class A c
  F --> G
```

入力
([whitespace-between-tokens/style-colon-and-comma-spaced-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-colon-and-comma-spaced-input.mmd)):

```mmd
flowchart LR
  A
  style A fill:#f00 , stroke:#333
```

出力
([whitespace-between-tokens/style-colon-and-comma-spaced-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-colon-and-comma-spaced-output.mmd)):

```mmd
flowchart LR
  A
  style A fill: #f00, stroke: #333
```

入力
([whitespace-between-tokens/subgraph-name-runs-kept-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/subgraph-name-runs-kept-input.mmd)):

```mmd
flowchart LR
  subgraph a   b
    A
  end
```

出力
([whitespace-between-tokens/subgraph-name-runs-kept-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/subgraph-name-runs-kept-output.mmd)):

```mmd
flowchart LR
  subgraph a   b
    A
  end
```

入力
([whitespace-between-tokens/style-after-directives-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-after-directives-input.mmd)):

```mmd
flowchart LR
A
style   A %%{init: {}}%%  %%{init: {}}%%fill:red
classDef   a,b   %%{init: {}}%% %%{init: {}}%%  fill:red
A-->A
linkStyle   0   %%{init: {}}%%  fill:red
linkStyle default interpolate   basis   %%{init: {}}%%  %%{init: {}}%%stroke:red
```

出力
([whitespace-between-tokens/style-after-directives-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/style-after-directives-output.mmd)):

```mmd
flowchart LR
  A
  style A %%{init: {}}%% %%{init: {}}%% fill: red
  classDef a,b %%{init: {}}%% %%{init: {}}%% fill: red
  A --> A
  linkStyle 0 %%{init: {}}%% fill: red
  linkStyle default interpolate basis %%{init: {}}%% %%{init: {}}%% stroke: red
```

`call` の後の関数名は、名前の中の空白と、その後の `(` との間の空白も含めて、
書かれたまま残します。
mermaid.js は、名前を `(` の前まで、空白も含めて読み、
クリックはその名前の関数を呼びます。
`click A call fn  ()` は、`fn` と 2 つの空白を名前とする関数を呼び、
`click A call fn()` は `fn` を呼びます。
`click A call alpha  beta()` は、`alpha`、2 つの空白、
`beta` を名前とする関数を呼び、
`click A call alpha beta()` は `alpha beta` を名前とする関数を呼びます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
名前と `(` の間にコメント行がある場合も、
名前から `(` までの行は書かれたまま残します。
そこの行頭の空白は名前の一部になるので、行を字下げすると名前が変わります。

[fixture: whitespace-between-tokens/callback-name-arguments-forms-kept]
[fixture: whitespace-between-tokens/callback-name-middle-run-kept]
[fixture: whitespace-between-tokens/swimlane-callback-name-kept]
[fixture: whitespace-between-tokens/callback-name-and-argument-tabs-kept]
[fixture: whitespace-between-tokens/swimlane-callback-name-and-argument-tabs-kept]
[fixture: whitespace-between-tokens/callback-name-comment-line-kept]
[fixture: whitespace-between-tokens/swimlane-callback-name-comment-line-kept]

引数の両端と `,` の前には空白も改行も置かず、後ろに空白を 1 つ置きます。
`click A call f(  "x" ,y )` は `click A call f("x", y)` と印字します。
mermaid.js は引用符の外の `,` で引数を分け、各部分の両端の空白を除き、
同じ引数で関数を呼ぶからです。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。
空の部分も、引数の末尾を除いて、前の `,` の後ろの空白を置きます。
`click A call f(x,,y)` は `click A call f(x, , y)`、
`f(x, )` は `f(x,)` になります。
引用符の中の空白は残します。
関数は、引用符の中の空白を引数の一部として受け取ります。
`click A call f(" a , b ", c)` は、両端に空白が 1 つずつと、
`,` の前に空白が 1 つある引数を `f` に渡します。
`click A call f("a, b", c)` は、それらの空白のない引数を渡します。
`click A call f("Alpha  Beta")` は、`Alpha`、2 つの空白、
`Beta` の引数を渡します。
`click A call f("Alpha Beta")` は、その間が空白 1 つの引数を渡します。
引用符の外の引数の中にある空白の連なりも、同じ理由で残します。
`click A call f(a  b)` は、`a`、2 つの空白、`b` の引数を渡します。
`click A call f(a b)` は、
その間が空白 1 つの引数を渡します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
通常の呼び出しの引数は、mermaid.js が引用符の外の `,` で分け、
各部分の両端の空白を除くので、その空白を変えても引数は変わりません。
引数を分ける `,` の前の空白をなくし、後ろを空白 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。

[fixture: whitespace-between-tokens/callback-arguments-spaced]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-spaced]
[fixture: whitespace-between-tokens/callback-argument-runs-kept]
[fixture: whitespace-between-tokens/swimlane-callback-argument-runs-kept]
[fixture: whitespace-between-tokens/callback-name-and-argument-tabs-kept]
[fixture: whitespace-between-tokens/swimlane-callback-name-and-argument-tabs-kept]

mermaid.js の行の規則が読むかもしれない引数の間の隙間は、
空白があるかないかを保ちます。
`click A call f(style:x,#b;c)` は書かれたまま残します。
`,` の後に空白を置くと、規則が無視する最後の `;` が変わるからです。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。

[fixture: whitespace-between-tokens/callback-arguments-line-rule-kept]

引数が空白だけの呼び出しの括弧は互いに接し、
`click A call f( )` は `click A call f()` になります。
mermaid.js はどちらも引数のない同じ呼び出しとして読むからです。
括弧の間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおり、
両側の括弧に接します。
mermaid.js は呼び出しを読む前に、ディレクティブを取り除くので、
ほかに引数がなければ、括弧の中は空です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空の括弧の内側の空白とタブを空白なしにします。
残すディレクティブも、その隙間に置くので、両側の括弧に接します。

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

間に改行のある括弧も同じです。
そこのコメント行は文より 1 段深く置き、その下の `)` は文の段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が呼び出し `f(\n);` を `f();` と印字するのと同じく、括弧の中の空白、
タブ、改行を取り除き、閉じ括弧の行には、それを開いた行の段を与えます。

[fixture: whitespace-between-tokens/callback-blank-parentheses-lines]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
引数を持つ 2 つ目の `call` の前の空の括弧にも同じ形を与えます。
`click A call f( )call (a)` は `click A call f()call (a)` になります。
そこのコメント行は文より 1 段深く置き、その下の `)call` は文の段に置きます。

[fixture: whitespace-between-tokens/second-call-blank-parentheses-touch]
[fixture: whitespace-between-tokens/swimlane-second-call-blank-parentheses-touch]
[fixture: whitespace-between-tokens/second-call-blank-parentheses-comment-line]
[fixture: whitespace-between-tokens/swimlane-second-call-blank-parentheses-comment-line]
[fixture: whitespace-between-tokens/second-call-blank-parentheses-directive-line]
[fixture: whitespace-between-tokens/swimlane-second-call-blank-parentheses-directive-line]
[fixture: whitespace-between-tokens/callback-blank-parentheses-directive-line]
[fixture: whitespace-between-tokens/swimlane-callback-blank-parentheses-directive-line]

括弧の間の U+2028 と U+2029 は、空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 between the parentheses of a blank flowchart callback]
[test: U+2029 between the parentheses of a blank flowchart callback]

`call` なしで書いたコールバックは、後ろに `(` のない click の id であり、
`call` の後の名前の規則は当てはまりません（詳しくは、
[FlowchartClickCallbackStatement](../../spec/docs/ast/flowchart.ja.md#flowchartclickcallbackstatement)
を参照）。
文の各部分の間の空白は 1 つの空白にします。
`click   A cb   "tip"` は `click A cb "tip"` と出力します。

[fixture: whitespace-between-tokens/click-without-call-collapsed]

[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
これらの隙間の空白とタブに空白 1 つを与えます。
`click` の後の隙間は、取るものの前に置くキーワードの隙間で、
Prettier は `return  x;` を `return x;` と印字します。
id、コールバック、ツールチップの間の隙間は、並んで続く値の隙間で、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
コールバックとツールチップが接しているときは、接したままにします。
`click A cb"tip"` は名前が `cb"tip"` のコールバックで、
ツールチップがありません。
クリックは関数 `cb"tip"` を呼び、SVG に `title` 属性がありません。
`click A cb "tip"` は、対象にするどの版でも、どちらの配置でも、`cb` を呼び、
`title="tip"` があります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
各部の間の改行しない空白は空白 1 つにして印字します。
ID、コールバック、ツールチップの前の U+2028 と U+2029 は、
空白とタブの隙間と同じに、空白 1 つにして印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[fixture: whitespace-between-tokens/click-without-call-collapsed]
[fixture: whitespace-between-tokens/click-without-call-touching-kept]
[fixture: whitespace-between-tokens/swimlane-click-without-call-touching-kept]
[test: flowchart: no-break spaces between the parts of a click without call]
[test: flowchart: spaces beside U+2029 between the callback and the tooltip of a click without call]
[test: flowchart: U+2029 between the callback and the tooltip of a click without call]
[test: flowchart: U+2028 between the click word and the id]
[test: flowchart: U+2028 between the id and the callback of a click without call]
[test: flowchart: spaces beside U+2028 after the click keyword of a click without call]

入力
([whitespace-between-tokens/callback-name-kept-input.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/callback-name-kept-input.mmd)):

```mmd
flowchart LR
A
B
click A call fn  ( x )
click B call gn   (y, z)
```

出力
([whitespace-between-tokens/callback-name-kept-output.mmd](../tests/fixtures/flowchart/whitespace-between-tokens/callback-name-kept-output.mmd)):

```mmd
flowchart LR
  A
  B
  click A call fn  (x)
  click B call gn   (y, z)
```

### 矢印の前後の空白

辺の前と後に、mermaid.js のドキュメントの書き方のとおり、
空白を 1 つずつ置きます。
辺は 2 つのものの間の記号なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
両側の空白とタブを空白 1 つにします。
Prettier は `x = a+b` を `x = a + b;` と印字します。

[fixture: arrow-spacing/other-link-kinds]
[fixture: arrow-spacing/ampersand-spacing-kept]
[fixture: arrow-spacing/arrow-length-kept]

2 つの矢印の間に書いたテキストは、両側に空白を 1 つずつ置きます。
テキストを挟む矢印の各部分は、2 つの間に立つ印です。
矢印の各部分の両側の空白とタブに、空白 1 つを置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
このため、間にあるテキストの両側にも、空白 1 つを置きます。

[fixture: arrow-spacing/text-between-other-link-kinds]
[fixture: arrow-spacing/directive-in-text-between-arrows]

太線の矢印の末尾の `=` に接して書かれた `"` は、
mermaid.js がこの 2 文字を引用符で囲んだ
[HTML 属性値](../../spec/docs/common.ja.md#html-属性の引用符)
の始まりと読むところでは、接したままにします。
辺のテキストの前でも、辺の後ろのノードの前でも同じです。
mermaid.js はタグの中の `="…"` を `='…'` と読みます。
`A["<a"]` の後ろで、後の `>` がタグを閉じるとき、
`B =="y"==> C` の辺のテキストは両側の一重引用符を含む `'y'` で、
`B ==="C"` の辺の後ろのノードは `'C'` です。
空白を置くと `"` は文字列の始まりになります。
辺のテキストは `y` に変わり、対象にするどの版も違う図を描きます。
`B === "C"` は、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
タグの外や、`==` と `"` の間に空白、ディレクティブ、
コメント行を書いたところでは、
`==` の最後の `=` からは引用符で囲んだ HTML 属性値が始まりません。
mermaid.js はディレクティブやコメント行を取り除く前に、
タグの中の `="` を探します。
このとき、辺のテキストが文字列なら、ほかと同じように印字します（`B == y ==> C`、
[Quotes](#quotes) を参照）。

[fixture: arrow-spacing/thick-link-tag]
[fixture: arrow-spacing/thick-link-tag-arrow]
[fixture: arrow-spacing/thick-link-tag-circle]
[fixture: arrow-spacing/thick-link-tag-cross]
[fixture: arrow-spacing/thick-link-tag-space]
[fixture: arrow-spacing/thick-link-no-tag]
[fixture: arrow-spacing/thick-link-tag-id]
[fixture: arrow-spacing/thick-link-tag-directive]
[fixture: arrow-spacing/thick-link-tag-comment]
[fixture: arrow-spacing/thick-link-tag-long]
[fixture: arrow-spacing/thick-link-tag-both]
[fixture: arrow-spacing/thick-link-tag-markdown]
[fixture: arrow-spacing/thick-link-tag-edge-id]
[fixture: arrow-spacing/thick-link-tag-swimlane]
[fixture: arrow-spacing/thick-link-tag-swimlane-id]
[fixture: arrow-spacing/thick-link-tag-comment-opens]
[fixture: arrow-spacing/thick-link-tag-closing-quote]

`|` で囲んだラベルは矢印とその `|` に接し、辺の id はその `@` と矢印に接します。
矢印から離すと、ラベルや id は別のものに読めますが、
mermaid.js はどちらもその矢印の一部として読むので、
接している方が読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。

[fixture: arrow-spacing/pipe-label-other-link-kinds]
[fixture: arrow-spacing/edge-id-with-labels]
[fixture: arrow-spacing/edge-id-whitespace-before-arrow-dropped]

引用符で囲んだ `|` の間のラベルは、ほかの引用符で囲んだラベルと同じです。
引用符が外れる場合は [Quotes](#quotes)、
引用符の中に残るものは [ラベルの内側の空白](#ラベルの内側の空白)に示します。
その `|` は矢印とラベルに接します。

[fixture: arrow-spacing/pipe-label-string-kept]
[fixture: quotes/link-labels-without-quotes]

辺の id が矢印の始まりと同じ形のとき（`--`、`==`、`-.`、1 つ以上の `.` と `-`、
先頭に頭の `x`、`o`、`<` があってもよい。頭のない `~~~` も同じ）は、
前の形に接して印字します。
この id は、前に空白がないときだけ辺の id です。
空白の後では字句解析が矢印を読み、残りはそのテキストになるか、
入力が拒否されるので、`A[x]--a@-->B` の辺の id は `--a`、
`A[x] --a@-->B` のリンクのテキストは `a@` です。

[fixture: arrow-spacing/edge-id-arrow-like-kept-attached]
[fixture: arrow-spacing/edge-id-arrow-like-with-head]
[fixture: arrow-spacing/edge-id-arrow-like-dotted-forms]
[fixture: arrow-spacing/edge-id-arrow-like-after-every-shape]
[fixture: arrow-spacing/edge-id-arrow-like-with-link-text]
[fixture: arrow-spacing/edge-id-arrow-like-chain]
[fixture: arrow-spacing/edge-id-arrow-like-after-whitespace-is-link-text]

それ以外の辺の id の前には、空白を 1 つ置きます（`=a`、`~~a`、`.a`、`x-a`、
`x~~~a` など）。
対象にする版のうち、形の閉じ括弧に辺の id が接する `A[x]e1@-->B` を拒否し、
空白がある `A[x] e1@--> B` なら読む版があります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: arrow-spacing/edge-id-not-arrow-like-gets-one-space]

形と辺の id の間の隙間は、その空白で辺の id と読まれるかどうかが決まるので、
ディレクティブや無視される `;` の前後や、その間など、
隙間のどこかに空白が書かれていれば、ディレクティブの前に空白 1 つを置き、
書かれていなければ、空白を置きません。
ディレクティブと `;` は、[ディレクティブ](#ディレクティブ)のとおりに置きます。
固定版の mermaid.js は `A[style:#x];%%{init: {}}%%--a@-->B` を id が `--a`
の辺と読み、隙間のどこかに空白があるだけの同じテキストを、
リンクのテキストが `a@` の辺と読んで、2 つを異なる図に描きます。
そのため、書かれていない所に空白は足しません。

[fixture: arrow-spacing/edge-id-arrow-like-after-directive]
[fixture: arrow-spacing/edge-id-arrow-like-after-directive-runs]
[fixture: arrow-spacing/edge-id-arrow-like-after-ignored-semicolon]
[fixture: arrow-spacing/edge-id-arrow-like-after-ignored-semicolon-runs-collapsed]
[fixture: arrow-spacing/edge-id-arrow-like-after-ignored-semicolon-and-directive]

データブロックの後の辺の id は、ブロックに接します。
`A@{ shape: circle } e1@--> B` は `A@{ shape: circle }e1@--> B` と印字します。
mermaid.js は、この 2 つの形を同じに読み、同じ図を描きます。
対象にする版の一部には、
データブロックの後で辺の id の前の空白を許す規則がないので、
空白のある形を拒否します（1 つにはデータブロックがなく、両方を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
接する形が、対象にする版のうちデータブロックを読むすべての版で読める形です。
ブロックと辺の id の間にディレクティブか、行の規則が無視する `;` があるときは、
テキストを読む前にそれが取り除かれるので、ブロック、ディレクティブか `;`、
辺の id は互いに接します（`A@{ shape: circle }%%{init: {}}%%e1@--> B`）。
形の閉じ括弧の後の辺の id には空白が 1 つあります（`A[x] e1@--> B`）。
対象にする版の一部が `A[x]e1@--> B` を拒否するからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
swimlane 図も同じ規則です。

[fixture: arrow-spacing/edge-id-after-data-block-touches]
[fixture: arrow-spacing/edge-id-after-data-block-directive]
[fixture: arrow-spacing/edge-id-after-data-block-semicolon]
[fixture: arrow-spacing/edge-id-after-data-block-touches-swimlane]

入力
([arrow-spacing/plain-input.mmd](../tests/fixtures/flowchart/arrow-spacing/plain-input.mmd)):

```mmd
flowchart LR
  A-->B
  C==>D
  E-.->F
  Gx--xH
```

出力
([arrow-spacing/plain-output.mmd](../tests/fixtures/flowchart/arrow-spacing/plain-output.mmd)):

```mmd
flowchart LR
  A --> B
  C ==> D
  E -.-> F
  Gx --x H
```

入力
([arrow-spacing/text-between-arrows-input.mmd](../tests/fixtures/flowchart/arrow-spacing/text-between-arrows-input.mmd)):

```mmd
flowchart LR
  A--text-->B
  C==  thick  ==>D
```

出力
([arrow-spacing/text-between-arrows-output.mmd](../tests/fixtures/flowchart/arrow-spacing/text-between-arrows-output.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C == thick ==> D
```

入力
([arrow-spacing/thick-link-tag-input.mmd](../tests/fixtures/flowchart/arrow-spacing/thick-link-tag-input.mmd)):

```mmd
flowchart LR
A["<a"]
B =="y"==> C
D["c>"]
```

出力
([arrow-spacing/thick-link-tag-output.mmd](../tests/fixtures/flowchart/arrow-spacing/thick-link-tag-output.mmd)):

```mmd
flowchart LR
  A["<a"]
  B =="y" ==> C
  D["c>"]
```

入力
([arrow-spacing/pipe-label-input.mmd](../tests/fixtures/flowchart/arrow-spacing/pipe-label-input.mmd)):

```mmd
flowchart LR
  A-->|text|B
  C --> |text| D
```

出力
([arrow-spacing/pipe-label-output.mmd](../tests/fixtures/flowchart/arrow-spacing/pipe-label-output.mmd)):

```mmd
flowchart LR
  A -->|text| B
  C -->|text| D
```

入力
([arrow-spacing/edge-id-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-input.mmd)):

```mmd
flowchart LR
  A e1@-->B
```

出力
([arrow-spacing/edge-id-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-output.mmd)):

```mmd
flowchart LR
  A e1@--> B
```

入力
([arrow-spacing/edge-id-arrow-like-kept-attached-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-arrow-like-kept-attached-input.mmd)):

```mmd
flowchart LR
A[x]--a@-->B
C[x]==c@==>D
E[x]-.e@.->F
G[x].-g@-.->H
I[x]~~~i@~~~J
```

出力
([arrow-spacing/edge-id-arrow-like-kept-attached-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-arrow-like-kept-attached-output.mmd)):

```mmd
flowchart LR
  A[x]--a@--> B
  C[x]==c@==> D
  E[x]-.e@.-> F
  G[x].-g@-.-> H
  I[x]~~~i@~~~ J
```

入力
([arrow-spacing/edge-id-after-data-block-touches-input.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-after-data-block-touches-input.mmd)):

```mmd
flowchart LR
A@{ shape: circle } e1@--> B
C@{ shape: rect }e2@-.->D
E@{ shape: rect }   e3@-->|x| F@{ shape: circle } e4@==> G
H[x] e5@--> I
J[x]e6@--> K
```

出力
([arrow-spacing/edge-id-after-data-block-touches-output.mmd](../tests/fixtures/flowchart/arrow-spacing/edge-id-after-data-block-touches-output.mmd)):

```mmd
flowchart LR
  A@{ shape: circle }e1@--> B
  C@{ shape: rect }e2@-.-> D
  E@{ shape: rect }e3@-->|x| F@{ shape: circle }e4@==> G
  H[x] e5@--> I
  J[x] e6@--> K
```

### ラベルの内側の空白

引用符のないラベルの両端の空白は、mermaid.js が取り除くのと同じく取り除きます。
区切りはラベルを持つので、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
内側の空白とタブの余白をなくします。
Prettier は `f( "x" )` を `f("x");`、
`x = [ "x" ];` を `x = ["x"];` と印字します。

[fixture: label-inner-whitespace/trimmed-every-shape]

ラベルの中の空白は保ちます。
mermaid.js は、ラベルが折り返すところで連なりを描きます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
空白とタブだけのラベルは、空白 1 つに印字します。
mermaid.js は空白とタブがいくつあっても同じ空のテキストとして読み、
同じ図を描きます。
文字が 0 個のラベル（`A[]`）は拒否されるので、
ラベルを保つ最小の空白は 1 つです。
`A[   ]` は `A[ ]` と印字し、ほかのすべての形と、
`|` の間のリンクのラベルも同じです。

[fixture: label-inner-whitespace/all-whitespace-every-shape]

引用符が残るラベル（[Quotes](#quotes) を参照）は書かれたまま残しますが、
閉じの引用符と閉じ括弧の間の空白は落とします。
`A["x (y)" ]` は `A["x (y)"]` と印字し、`B{"x (y)" }`、`C(("x (y)" ))`、
`D[/"x (y)" /]` も同じです。
閉じ引用符の後の空白はラベルの区切りの内側の余白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについては落とします。
Prettier は `f( "x" )` を `f("x");` と印字します。

[fixture: label-inner-whitespace/quotes-kept]
[fixture: label-inner-whitespace/string-closing-touches]
[fixture: label-inner-whitespace/quoted-string-closing-touches]

閉じの引用符の後の改行も、この空白と一緒に落とします。
[複数行の文](#複数行の文)のとおりで、`A["x (y)"`、改行、
`]` は `A["x (y)"]` と印字します。
引用符と括弧の間のコメント行とディレクティブは残ります。
そこの U+2028 と U+2029 は空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
残る改行の後の括弧は、文の最初の行の深さに置きます。
継続行の先頭にある U+2028 と U+2029 は字下げとして読まれるので、
印字が行に与える字下げに置き換わり、
行の先頭に見えない行区切りや段落区切りを残さずに、
字下げで閉じ括弧の位置を示します。
コメント行の横の改行は残ります。
mermaid.js は `%%` を行の先頭でだけコメントとして読み、
コメントを行末まで読むので、
コメントの前のテキストや後ろの括弧を同じ行につなぐと、読み方が変わります。

[fixture: label-inner-whitespace/string-closing-break-and-directive]
[test: U+2028 between the closing quote and the bracket of a flowchart label]
[test: U+2029 between the closing quote and the bracket of a flowchart label]
[test: U+2028 at the start of the continuation line that closes a flowchart label]
[test: U+2029 at the start of the continuation line that closes a flowchart label]
[test: U+2028 at the start of a continuation line after a comment line in a flowchart label]

接続のラベルを閉じる `|` も同じく閉じ引用符に接します。
`A-->|"x (y)" |B` は `A -->|"x (y)"| B` と印字し、
引用符と `|` の間のディレクティブは残し、
U+2028 と U+2029 は空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[fixture: label-inner-whitespace/pipe-string-closing-touches]
[test: U+2028 between the closing quote and the `|` of a flowchart edge label]

ラベルの先頭の空白は、ラベルが `/`、`\`、`-`、`"` のどれかで始まるときと、
最初の語（空白か `"` まで）が `@` を含むとき、空白 1 つとして残します。
最初の語が `@` を含むラベルの先頭の空白を取り除いた形は、
対象にする版の一部が拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: label-inner-whitespace/compat-leading-backslash-kept]
[fixture: label-inner-whitespace/leading-whitespace-trimmed-without-trigger]
[fixture: flowchart/label-inner-whitespace/label-directive-with-whitespace-kept]
[fixture: label-inner-whitespace/leading-whitespace-run-becomes-one]

空白がないと、`A[ /x/]` はラベル `x` の右に傾く形に、`A( -x-)` は楕円になり、
`A>x@ ]` は拒否されます。
辺の id の並びが `>` で止まらず、`A>x` を辺の id として読むからです。
そうしたラベルは、末尾にも空白 1 つを置きます。
規則 1 の形を直したものです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
`A[ /x/]` は `A[ /x/ ]` になります。
ただし、斜めの形の閉じの `?]` と `=]` の前には置きません。
mermaid.js が、その空白と `?` や `=` をテキストとして読むからです。
`A[/ -x/?]` はそのままです。
この規則は、どの形でも、`|` の間のテキストでも同じです。

[fixture: label-inner-whitespace/leading-whitespace-every-shape-kept]
[fixture: label-inner-whitespace/leading-whitespace-pipe-label-kept]

最初の語の `@` は、対象にする版によって読み方が違います。
固定した版は、辺の id の並びを括弧類と `|` で止めるので、
`A[user@example.com]` と `A-->|x@|B` を、
空白があるときと同じラベルとして読みます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
対象にする版の一部は、そこで止めません。
空白と `"` 以外の文字の並びの後に、
`{` も `"` も続かない `@` が来ると辺の id として読むので、
空白がないこの 2 つを拒否し、
空白がある形は受け入れます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
空白なしで印字したテキストは、書かれたとおりのテキストを読む版に拒否されます。
それは、flowchart と swimlane 図では対象にする版の一部で、
agentflow 図では対象にするすべての版です。
そのため、空白は残します。
どの形でも、subgraph の題でも、flowchart、swimlane 図、
agentflow 図のどれでも同じで、ラベルの末尾にも空白 1 つを置きます。
ただし、
斜めの形の閉じの `?]` と `=]` の前には置きません（`A[/ x@/?]` はそのままです）。
`{` か `"` が続く `@` は、それらの字句解析器にとって辺の id ではないので、
そのような `@` だけを含むラベルは空白を失います（`A[/ a@"b" /]` は `A[/a@"b"/]`
と印字します）。

[fixture: label-inner-whitespace/leading-whitespace-at-sign-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-every-shape-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-before-question-end-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-swimlane-kept]
[fixture: label-inner-whitespace/leading-whitespace-at-sign-before-quote]

入力
([label-inner-whitespace/trimmed-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/trimmed-input.mmd)):

```mmd
flowchart LR
  A[ text ]
  B( round )
  C{ decision }
  A -->| label |B
```

出力
([label-inner-whitespace/trimmed-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/trimmed-output.mmd)):

```mmd
flowchart LR
  A[text]
  B(round)
  C{decision}
  A -->|label| B
```

入力
([label-inner-whitespace/inner-whitespace-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/inner-whitespace-kept-input.mmd)):

```mmd
flowchart LR
  A[ hello   world ]
```

出力
([label-inner-whitespace/inner-whitespace-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/inner-whitespace-kept-output.mmd)):

```mmd
flowchart LR
  A[hello   world]
```

入力
([label-inner-whitespace/quoted-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/quoted-kept-input.mmd)):

```mmd
flowchart LR
  A[" text "]
```

出力
([label-inner-whitespace/quoted-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/quoted-kept-output.mmd)):

```mmd
flowchart LR
  A[" text "]
```

入力
([label-inner-whitespace/leading-whitespace-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-kept-input.mmd)):

```mmd
flowchart LR
A[ /x/]
B( -x-)
C(( -x))
D[/ "x /]
H[ %%{init: {}}%%/x/]
I{ -x }
J> x@ ]
```

出力
([label-inner-whitespace/leading-whitespace-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-kept-output.mmd)):

```mmd
flowchart LR
  A[ /x/ ]
  B( -x- )
  C(( -x ))
  D[/ "x /]
  H[ %%{init: {}}%% /x/ ]
  I{ -x }
  J> x@ ]
```

入力
([label-inner-whitespace/leading-whitespace-before-question-end-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-before-question-end-kept-input.mmd)):

```mmd
flowchart LR
B[/ -x/?]
C[/ -x/=]
```

出力
([label-inner-whitespace/leading-whitespace-before-question-end-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-before-question-end-kept-output.mmd)):

```mmd
flowchart LR
  B[/ -x/?]
  C[/ -x/=]
```

入力
([label-inner-whitespace/leading-whitespace-at-sign-kept-input.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept-input.mmd)):

```mmd
flowchart LR
A[ user@example.com ]
B-->| x@ |C
D-->| y@z |E
F[ @x ]
G[ x@ y ]
H[ a@b@ ]
I(( x@ ))
```

出力
([label-inner-whitespace/leading-whitespace-at-sign-kept-output.mmd](../tests/fixtures/flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept-output.mmd)):

```mmd
flowchart LR
  A[ user@example.com ]
  B -->| x@ | C
  D -->| y@z | E
  F[ @x ]
  G[ x@ y ]
  H[ a@b@ ]
  I(( x@ ))
```

### 辺のラベルの書き方

辺のラベルは、書かれた形を保ちます。
2 つの矢印の間のテキストか、矢印の後の `|` の間のテキストです。
書かれた形を残すのは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。

[fixture: link-label-form/other-link-kinds-kept]
[fixture: link-label-form/flowchart-header-both-forms-kept]

一方の形をもう一方に変えるには、`|` を含むラベルの規則が要ります。
`A -- a|b --> B` は受理されますが、`A -->|a|b| B` は拒否されます。

[fixture: link-label-form/pipe-in-text-between-arrows-kept]

swimlane 図の辺のラベルは、`|` の間に印字します。
mermaid.js の文書の例はこの形を 12 回使い、もう一方の形は使わず、
例で 2 倍以上使う綴りを選ぶ[規則 3](./printed-form.ja.md#3-綴り)が、
この形を与えるためです。
通常のテキスト（ASCII の英数字、空白、`_`、`,`、`?`、`!`、`%%`）のラベルと、
8 つの矢印 `-->`、`---`、`--o`、`--x`、`-.->`、`-.-`、`==>`、`===` が対象です。
`A -- text --> B` は `A -->|text| B` と印字します。
`|` を含むラベル、文字列、
Markdown ラベルは flowchart では書かれた辺の形式を残します。
`%%` はラベルの中でコメントを始めないので通常のテキストに数え、
`A -- a%%b --> B` は `A -->|a%%b| B` になります。
swimlane の Markdown ラベルも `|` の間に印字し、
``A -- "`text`" --> B`` は ``A -->|"`text`"| B`` と印字します。
引用符を除けて、除いた後が通常のテキストである swimlane のラベルは、
同じ規則 3 により `|` の間に印字します。
`-` は上の文字にないので、`A -- "a-b" --> B` は `A -- a-b --> B` になります。
通常のテキストなら、`A -- "text" --> B` は `A -->|text| B` になります。
swimlane 図の `I -- left|right --> J` は、そのまま残します。
対象にする版の mermaid.js のすべてが、`I -->|left|right| J` を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: link-label-form/swimlane-unquoted-label-with-hyphen-kept]
[fixture: link-label-form/swimlane-non-ascii-label-kept]
[fixture: link-label-form/swimlane-arrows-to-pipes]
[fixture: link-label-form/swimlane-markdown-label-to-pipes]
[fixture: link-label-form/swimlane-percent-labels-to-pipes]
[fixture: link-label-form/swimlane-label-outside-ascii-kept]

この書き換えでは、矢印とラベルの間の空白を落とします。
改行しない空白や全角空白も落とすので、
swimlane と agentflow の図のラベルは 1 回の整形でその形になります。
リンクの部品の間に LF か CR があるときは、リンクは書かれた形のままです。
`style`、`classDef`、`direction` のどれもない行では、
部品の間の U+2028 と U+2029 は、後ろに語か、`[`、`]`、`(`、`)`、`|`、`"`、
`:` のどれかが続けば、空白と同じに落とします。
`?` で始まるラベルの前のように、ほかの文字が続くときと、
ラベルと後ろの閉じ矢印の間にあるときは、リンクは書かれた形のままです。

[test: swimlane label between two arrows after U+00A0]
[test: swimlane label between two arrows before U+3000]
[test: swimlane label between two arrows after U+2028]
[test: swimlane label between two arrows before U+2028]
[test: swimlane label between two arrows that starts with a question mark after U+2029]
[test: agentflow label between two arrows that starts with a question mark after U+2028]
[test: agentflow label between pipes after U+00A0]
[test: agentflow label between pipes with U+00A0 after the arrow]
[fixture: link-label-form/swimlane-line-break-joined]
[fixture: link-label-form/agentflow-line-break-joined]
[test: swimlane link with CR after the closing arrow]

swimlane 図のリンクは、閉じ矢印と次のノードの間の改行が、
コメントの横のように残るとき（[複数行の文](#複数行の文)を参照）と、
間に改行がなく U+2028 か U+2029 があるときは、それがディレクティブの中でも、
書かれた形のままです。
対象にするすべての版の mermaid.js が、2 つ目の `|` の後の LF を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
隙間に U+2028 か U+2029 があり、LF も CR もなく、
それらがなければラベルが `|` の間に移るリンクでは、
開き矢印から次のノードの最初のトークンの終わりまでを書かれたまま印字します。
これが、1 回目の整形でこの規則が成り立つために必要な範囲です。
区切り文字を空白に変えると、
2 回目の整形でラベルが `|` の間に移ることがあります。

2 つの形では空白の位置が違うので、
ラベルを `|` の間に書くと行の規則が無視する `;`
が変わる場合も（[セミコロン](#セミコロン)を参照）、
swimlane 図のリンクは 2 本の矢印の間のままにします。
`A["style:"]-- t -->B["#x;"]` は書かれたまま残ります。
複数行に書いた文は、行を、つなぐものはつないで、印字する形で比べます。
``A[style:]--a@-- "`#x;`"``、改行、
`-->B` は ``A[style:]--a@-- "`#x;`" --> B`` と印字します。
リンクのトークンの間の改行が残る所でも、ラベルは矢印の間に残ります。
`|` の間に書くと、その改行がなくなるからです。
`A[style:]-- x`、改行、`-->B["#y;"]` がその例です。
リンクの前の改行が残る所では、ラベルは移ります。
`A[style:]--a@`、改行、``-- "`#x;`" -->B`` がその例です。

[fixture: link-label-form/swimlane-arrows-in-line-rule-semicolon-kept]
[fixture: link-label-form/swimlane-markdown-arrows-in-line-rule-semicolon-kept]
[fixture: link-label-form/swimlane-markdown-emoji-arrows-in-line-rule-semicolon-kept]
[fixture: link-label-form/swimlane-arrows-in-line-rule-two-links]
[fixture: link-label-form/swimlane-joined-lines-in-line-rule-semicolon-kept]
[fixture: link-label-form/swimlane-joined-lines-in-line-rule-two-links]
[fixture: link-label-form/swimlane-kept-break-inside-link-arrows-kept]
[fixture: link-label-form/swimlane-kept-break-before-link-to-pipes]
[fixture: link-label-form/swimlane-joined-lines-other-statement-on-the-line-kept]
[fixture: link-label-form/swimlane-joined-lines-label-reaching-onto-the-line-kept]
[fixture: link-label-form/swimlane-label-reaching-onto-the-line-kept]
[test: U+2028 in a label of a statement before, on the same lines, in a swimlane]
[test: U+2028 in a comment after a link label, in an agentflow diagram]
[test: U+2028 before a comment line that joins the lines of a statement, in a swimlane]

[fixture: link-label-form/swimlane-line-break-after-arrow]
[fixture: link-label-form/swimlane-line-break-after-ignored-semicolon]
[test: swimlane label between two arrows with U+2028 after the closing arrow]
[test: swimlane label between two arrows with U+2029 after the closing arrow]
[test: swimlane link before two U+2028]
[test: swimlane link before U+2028 and a space]
[test: swimlane link with U+2028 inside a closed directive]
[test: swimlane link with U+2028 inside an unclosed directive]
[test: swimlane label between two arrows with a directive after U+2028]
[test: swimlane link with a directive before U+2028]
[test: swimlane label between two arrows with a directive between two U+2028]
[test: swimlane link before U+2028 in a chain on a style line]
[test: swimlane link before U+2028 on a line that loses its semicolons]
[test: swimlane link before an ignored semicolon and U+2028]
[test: swimlane link before U+2028 and a comment line]
[test: swimlane link before U+2028 in a subgraph]
[test: swimlane link before U+2028 and LF]

2 つ目の `|` の後で、mermaid.js の 11 系は空白を 1 文字までしか読みません。
そこのディレクティブは、1 つの空白の後ろに置き、
ノードに接します（[ディレクティブ](#ディレクティブ) を参照）。
`A -- a -->%%{init: {}}%%B` は `A -->|a| %%{init: {}}%%B` と印字します。
mermaid.js の行の規則が空白を読みうる位置（[セミコロン](#セミコロン)
を参照）では、ディレクティブの両側それぞれで空白の有無を保ち、
空白の連なりは 1 つの空白にします。
そこで両側に空白があるときは、リンクは書かれた形のままです。

[fixture: link-label-form/swimlane-directive-after-arrow-to-pipes]
[fixture: link-label-form/swimlane-directive-after-arrow-in-line-rule-kept]
[fixture: link-label-form/swimlane-directive-after-arrow-in-line-rule-to-pipes]
[fixture: link-label-form/swimlane-two-spaces-before-directive-in-line-rule-to-pipes]

書かれたまま印字する行では、空白の連なりは 1 つになりません。
閉じ矢印とノードの間で mermaid.js が読む空白が 2 文字以上あれば、
リンクは書かれた形のままです。
ディレクティブと、閉じていないディレクティブが後ろに取り込む空白と、
行の規則が無視する `;` は数えません。
`A["style:#x"] -- a --> B;;C` は、`B` の前の空白が 2 つならそのままで、
1 つなら `A["style:#x"] -->|a| B;;C` と印字します。

[fixture: link-label-form/swimlane-two-spaces-on-line-as-written-kept]
[fixture: link-label-form/swimlane-one-space-on-line-as-written-to-pipes]
[fixture: link-label-form/swimlane-directive-on-line-as-written-kept]
[fixture: link-label-form/swimlane-unclosed-directive-on-line-as-written-to-pipes]
[test: swimlane link with one space before an ignored semicolon on a kept line]
[test: swimlane link with spaces around an ignored semicolon on a kept line]

swimlane 図で、
閉じる矢印の末尾の `=` と直後の `"` から引用符で囲んだ HTML
属性値が始まるときは、ラベルを 2 つの矢印の間に残します。
`B == wide ==="C"` の `wide` を移すと `=` と `"` が離れ、
mermaid.js はノードの id の位置にある `"C"` を文字列と読みます。
対象にするどの版も `B ===|wide| "C"` を拒否します（詳しくは
[表](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形) を参照）。

[fixture: link-label-form/swimlane-thick-link-tag-id]
[fixture: link-label-form/swimlane-thick-link-tag-id-quoted]
[fixture: link-label-form/swimlane-thick-link-tag-id-markdown]

swimlane 図では、
普段の形だと mermaid.js が HTML のタグで `'` と読む `"` が変わる場合、
`"` を含むリンクのラベルを書かれた位置に残します。
`%% <a` の後の ``A -- "`x="v"`" --> B`` も、
次の `C -- "go" --> D` もラベルを動かしません。
[`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列) を参照してください。

[fixture: link-label-form/swimlane-tag-quote-pair-other-link]
[fixture: link-label-form/swimlane-tag-quote-pair-plain-label]
[fixture: link-label-form/swimlane-tag-quote-pair-arrow-without-head]

入力
([link-label-form/kept-input.mmd](../tests/fixtures/flowchart/link-label-form/kept-input.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C -->|text| D
```

出力
([link-label-form/kept-output.mmd](../tests/fixtures/flowchart/link-label-form/kept-output.mmd)):

```mmd
flowchart LR
  A -- text --> B
  C -->|text| D
```

### 連鎖

辺の連鎖は、書かれたとおり 1 行に保ちます。

[fixture: chains/labelled-links-kept]

1 辺 1 行には分けず、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた、
行を折り返さない形にします（[折り返し](#折り返し)を参照）。

[fixture: chains/split-after-semicolon]

入力
([chains/kept-input.mmd](../tests/fixtures/flowchart/chains/kept-input.mmd)):

```mmd
flowchart LR
  A --> B --> C
  D & E --> F
```

出力
([chains/kept-output.mmd](../tests/fixtures/flowchart/chains/kept-output.mmd)):

```mmd
flowchart LR
  A --> B --> C
  D & E --> F
```

### 折り返し

Prettier の `printWidth` オプションにかかわらず、行を折り返しません。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
ただし、1 行に書いたデータブロック `@{ … }` は、その行が `printWidth` より広く、
[データブロック](#データブロック)の条件を満たすときに、複数行で印字します。
これも、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。

[fixture: line-wrapping/print-width-ignored]

入力
([line-wrapping/long-line-kept-input.mmd](../tests/fixtures/flowchart/line-wrapping/long-line-kept-input.mmd)):

```mmd
flowchart LR
  AAAAAAAAAAAAAAAAAAAA --> BBBBBBBBBBBBBBBBBBBB --> CCCCCCCCCCCCCCCCCCCC --> DDDDDDDDDDDDDDDDDDDD
```

出力
([line-wrapping/long-line-kept-output.mmd](../tests/fixtures/flowchart/line-wrapping/long-line-kept-output.mmd)):

```mmd
flowchart LR
  AAAAAAAAAAAAAAAAAAAA --> BBBBBBBBBBBBBBBBBBBB --> CCCCCCCCCCCCCCCCCCCC --> DDDDDDDDDDDDDDDDDDDD
```

### アクセシビリティの行

通常の行は`accTitle: value`または`accDescr: value`と印字します。
コロンを語に接し、値の前にASCII空白1つを置き、値の両端の空白を落とします。
アクセシビリティの語は値に名前を付けるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてコロンにキーの間隔を与え、行末の空白とタブを落とします。
Prettier は `x = {a : 1}` を `x = { a: 1 };` と印字します。

[fixture: accessibility-lines/tight-colon]
[fixture: accessibility-lines/spaced-colon] [fixture:
accessibility-lines/spaced-colon-after-keyword-before-directive]
[fixture: accessibility-lines/value-runs-collapsed]

その図種の理由がなければ兄弟の図種に揃えます。
flowchartの通常のアクセシビリティ行に固有の理由はないので、
[C4](./c4.ja.md#アクセシビリティの行)、[class](./class.ja.md#ラベル)、
[usecase](./usecase.ja.md#direction-and-accessibility)と同じ短い形にします。

`accDescr` の値の中の空白とタブの連なりは、空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
インラインの`%%`と`#`は値の文字として保ちます。

[fixture: accessibility-lines/value-runs-collapsed]
[fixture: accessibility-lines/block-runs-collapsed]
[fixture: accessibility-lines/inline-percent-hash]
[fixture: accessibility-lines/swimlane-title-runs-kept]
[fixture: accessibility-lines/acctitle-runs-kept]
[test: flowchart accTitle runs beside U+2028, U+2029, and U+00A0]
[test: swimlane accTitle runs beside U+2028, U+2029, and U+00A0]

値が空または空白だけでも文の形を保ち、`accTitle:`または`accDescr:`とし、
後ろに空白を足しません。
行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除くからです。

[fixture: accessibility-lines/empty-title]
[fixture: accessibility-lines/empty-description]
[corpus fixture: flowchart/gram-acc-title-empty-at-end]
[corpus fixture: flowchart/db-acc-descr-empty-replaces]

Mermaidはコロンの次行の通常の文字を値と読むので、語と同じ行につなぎます。
アクセシビリティの語は、図にタイトルか説明を与えるので、
コロンはキーのコロンです。
コロンの前に空白を置かず、同じ行の値の前に空白 1 つを置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
コロンの前は空白とタブ、値の前は空白、タブ、改行の場合で、
値を次行から読む場合も同じです。

[fixture: accessibility-lines/next-line-values]

文中の実コメントやディレクティブがあれば短い形につなぎません。
mermaid.js は、
`accTitle: %% actual comment` の後に `Comment-separated title` とノード `A`
を別々の行に置いた形を拒否するからです。
従来の[複数行の文](#複数行の文)の配置を保ち、
コメントやディレクティブを含む継続行はキーワードより1段深く置きます。
行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
コメントやディレクティブの文字と、その隣の改行を保ちます。
コロンの前の改行は、そこに何も置かずにつなぎます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形だからです。
ほかの規則は、空白を含むテキストを書かれたまま残します。
行を動かす形は、mermaid.js は拒否するため、その行を元の位置に残します。
flowchartはコロンの後のコメントを読み飛ばして後の値を読みます。
通常の結合が使えない場合も、従来の継続行の規則を保つためです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](#ディレクティブ) を参照してください。

[fixture: accessibility-lines/next-line-comment-kept]
[fixture: accessibility-lines/description-comment-continuation]
[fixture: accessibility-lines/inline-directive-kept]
[fixture: accessibility-lines/break-before-colon-joined]
[fixture: accessibility-lines/next-line-directive-kept]
[fixture: accessibility-lines/title-directive-continuation]

この短い形は[1行に1文](#1-行に-1-文)の規則に優先しません。
文をまとめて保つ行に別の文があるときは、
アクセシビリティの文字と`;`の両側の空白を書かれたまま残します。
行に 1 つだけあるアクセシビリティの文は、値が `;` を含んでいても、
[`;` を含む行](./compatibility.ja.md#-を含む行)の述べるとおりに印字します。
`accDescr: a  b;c  d` は `accDescr: a b;c d` になります。
行の上で文の前や後ろにあるディレクティブは、別の文ではありません。
複数行に書かれた文は、その行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合に、書かれたまま残します。
それ以外の複数行の文は、`;` を含んでいても通常どおりつなぎます。

[fixture: accessibility-lines/semicolon-value-kept]
[fixture: accessibility-lines/neighbour-semicolon-kept]
[test: a directive after an ignored semicolon in an accessibility line of a graph diagram]
[test: a directive before a description of a graph diagram that holds a semicolon]

`;` があるだけでは、行をつなぐ妨げにはならないのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンの前の空白とタブを空白なしにし、後ろの空白、タブ、
改行を空白 1 つにして、次の行から読む値の前にも同じ空白を置くためです。

[fixture: accessibility-lines/next-line-semicolon-joined]

方向の文字列がある行は[字下げ](#字下げ)に従い、原文、改行、桁位置を保ちます。
ただし、アクセシビリティの文が始まって終わる行は、
[字下げ](#字下げ)の節のとおり、桁位置のほかを整えます。
ほかの文書化された保持行の理由も優先します。
`accTitle:direction` とコメント行と `TB` を、
1 行の `accTitle: direction TB` につなぐと、Db が変わります。
書かれたテキストでは、タイトルが `direction` で、頂点が `TB` です。
つないだテキストでは、タイトルが `direction TB` になり、図も変わります。
対象にするどの版も、
つないだテキストで別の図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-lines/direction-text-column-kept]
[fixture: accessibility-lines/next-line-direction-kept]
[fixture: accessibility-lines/direction-text-after-comment-kept]

通常の行には`tabWidth: 0`での最小幅と`useTabs`を含む設定の字下げを使い、
これらの設定でも保持の例外を保ちます。
`accTitle: direction LR` は字下げしません。
対象にする版の mermaid.js のすべてが、字下げすると方向 `LR` として読むためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: accessibility-lines/zero-width] [fixture: accessibility-lines/tabs]

CRには共通の改行の正規化を使います。
受理する外側の隙間のNBSP、U+2028、U+2029も同じコロンと値の規則で整え、
値内部の文字と保持する`;`の脇の空白は保ちます。
コロン形式のアクセシビリティの文では、mermaid.js は値を LF で終えます。
値内部の U+2028 と U+2029 は、
LF に置き換えるとアクセシブルなテキストが変わるため、書かれたまま残します。
これらの文字はエスケープしたinlineテストに置きます。

[corpus fixture: flowchart/db-acc-title-line-separator]

[test: graph accessibility: flowchart cr-lines]
[test: graph accessibility: flowchart unicode-gaps]
[test: graph accessibility: flowchart unicode-values]
[test: graph accessibility: flowchart unicode-semicolon-kept]

文字と注釈類のない閉じた説明ブロックの内側は、空白や空行があっても`{}`です。
外側の語と波括弧の隙間は、元が接していても空白 1 個にします。
語と本文の開始を見分けやすくするためで、`accDescr {}` と印字します。

[fixture: accessibility-lines/empty-block-touching-keyword]

コロン行と同じ兄弟の図種に揃える理由で、usecase の形に従います。

[fixture: accessibility-lines/empty-block-tight]
[fixture: accessibility-lines/empty-block-spaced]
[fixture: accessibility-lines/empty-block-lines]

空ブロック内で受理するNBSP、U+2028、U+2029も落とします。

[test: accessibility blocks: flowchart empty-block-unicode]

保持行の例外を優先し、複数行でコメント行か、
自分の行にあるディレクティブを持つブロックは従来の配置を保ちます。
トップレベルの説明ブロックでは、独立したディレクティブ行を、
開始行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロック内の各行をその深さに置くためです。

[fixture: accessibility-lines/empty-block-semicolon-kept]
[fixture: accessibility-lines/empty-block-directive-line-kept]
[fixture: accessibility-lines/empty-block-directive-line-in-subgraph]
[fixture: multi-line-values/accdescr-block-comment-only]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-lines/block-tight-text]
[fixture: accessibility-lines/block-spaced-text]
[fixture: accessibility-lines/block-padded-text]
[fixture: accessibility-lines/block-left-padding-only]
[fixture: accessibility-lines/block-right-padding-only]

mermaid.js の文書には、1 行のブロックの例がありません。

複数行の本文は、
[複数行の値](#複数行の値)のトップレベルと subgraph の規則に従い、
単独行の閉じ括弧を `{` のある行に揃えます。
閉じ括弧が0桁目でも字下げされていても同じです。

[fixture: accessibility-lines/block-close-column-zero]
[fixture: accessibility-lines/block-close-indented]
[fixture: accessibility-lines/block-comment-close-column-zero]
[fixture: accessibility-lines/block-comment-close-indented]

`tabWidth: 0`の本文の最小幅でも同じ空ブロックと閉じ括弧の規則を使います。

[fixture: accessibility-lines/block-zero-width]

入力（エスケープ表記）:
`"flowchart LR\naccTitle:Compact title\naccDescr:Compact description"`。

出力
([accessibility-lines/tight-colon-output.mmd](../tests/fixtures/flowchart/accessibility-lines/tight-colon-output.mmd)):

```mmd
flowchart LR
  accTitle: Compact title
  accDescr: Compact description
```

入力（エスケープ表記）: `"flowchart LR\naccDescr {a}\nA[Block spacing]"`

出力
([accessibility-lines/block-tight-text-output.mmd](../tests/fixtures/flowchart/accessibility-lines/block-tight-text-output.mmd)):

```mmd
flowchart LR
  accDescr: a
  A[Block spacing]
```

入力（エスケープ表記）:
`"flowchart LR\naccDescr: previous description\naccDescr { }\nA[Empty spacing]"`

出力
([accessibility-lines/empty-block-spaced-output.mmd](../tests/fixtures/flowchart/accessibility-lines/empty-block-spaced-output.mmd)):

```mmd
flowchart LR
  accDescr: previous description
  accDescr {}
  A[Empty spacing]
```

入力（エスケープ表記）:
`"flowchart LR\naccTitle:\n%%{init: {}}%%\nTitle after directive\nA[Continuation]"`。

出力
([accessibility-lines/title-directive-continuation-output.mmd](../tests/fixtures/flowchart/accessibility-lines/title-directive-continuation-output.mmd)):

```mmd
flowchart LR
  accTitle:
    %%{init: {}}%%
    Title after directive
  A[Continuation]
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
行の中で文字の後にある U+2028 か U+2029 にコメント行が続くときは、
ブロック全体を、各行の行末の空白とタブも含めて、書かれたまま残します。
そうしたコメント行のある文と同じです。
詳しくは [複数行の文](#複数行の文) を参照してください。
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
その `;` の行の `}` まで U+2028 と U+2029 以外の空白しか続かないところでは、
`;` の前の空白を印字しません。
その空白の間にディレクティブがあっても、`{` の行にテキストがあれば同じです。
ただし、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときは、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さず、`;` の後にディレクティブもないところで、
`;` のどちらかの側に空白があれば、`}` の前に空白 1 つを置きます。
整形器は、ブロックが波括弧を残し、`}` の前に空白以外のものが続くところでは、
テキストの行末の、空白、タブ、
フォームフィードでない空白文字（たとえば no-break space）を、
書かれたまま残します。
ほかのところと、テキストが 1 行だけで、その行が `{` の行であるところでは、
空白やタブがその位置にあるときと同じ形で印字します。
最後でないテキスト行の行末では、no-break space と U+3000 は、
アクセシビリティのテキストが変わるので、書かれたまま残ります。

[test: accessibility blocks: flowchart runs before an ignored semicolon that text follows]
[test: accessibility blocks: flowchart runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: flowchart runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: flowchart no-break space before a comment line stays]
[test: accessibility blocks: flowchart no-break space before a directive line after text stays]
[test: accessibility blocks: flowchart no-break space in a block printed with the colon is left out]
[test: accessibility blocks: flowchart no-break space on the line of the brace before a comment line]
[fixture: accessibility-lines/block-run-before-ignored-semicolon]
[fixture: accessibility-lines/block-trailing-whitespace]
[fixture: accessibility-lines/block-trailing-tab]
[fixture: accessibility-lines/block-trailing-before-comment-line]
[fixture: accessibility-lines/block-trailing-before-directive-line]
[fixture: accessibility-lines/block-trailing-before-closed-directive]
[fixture: accessibility-lines/block-trailing-semicolon]
[fixture: accessibility-lines/block-trailing-text-on-brace-line]
[fixture: accessibility-lines/swimlane-block-trailing-whitespace]
[fixture: accessibility-lines/swimlane-block-trailing-tab]
[fixture: accessibility-lines/swimlane-block-trailing-before-comment-line]
[fixture: accessibility-lines/swimlane-block-trailing-before-directive-line]
[fixture: accessibility-lines/swimlane-block-trailing-before-closed-directive]
[fixture: accessibility-lines/swimlane-block-trailing-semicolon]
[fixture: accessibility-lines/swimlane-block-trailing-text-on-brace-line]
[test: accessibility blocks: flowchart no-break-space-at-line-ends]
[test: accessibility blocks: flowchart line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: flowchart line-separator-after-the-opening-brace]
[test: accessibility blocks: flowchart whitespace-before-line-separators-kept]
[test: accessibility blocks: swimlane no-break-space-at-line-ends]
[test: accessibility blocks: swimlane whitespace-before-line-separators-kept]
[test: accessibility blocks: flowchart whitespace-at-the-end-of-the-text]
[test: accessibility blocks: swimlane whitespace-at-the-end-of-the-text]
[fixture: multi-line-values/accdescr-block-subgraph-directive-run-one-space]
[test: accessibility blocks: flowchart line joined by a comment line keeps its spaces]
[test: accessibility blocks: flowchart line joined by a comment line before the brace]
[test: accessibility blocks: swimlane line joined by a comment line keeps its spaces]
[test: accessibility blocks: swimlane line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/swimlane-brace-on-a-later-line-unclosed]
[fixture: multi-line-values/brace-on-a-later-line-unclosed]
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

### 複数行の文

文の中の改行は、つないだ行を mermaid.js が同じに読むなら、つなぎます。
そのため、複数行に書かれた文は、1 行に書いたときの形で印字します。
`A -->`、改行、`B` は `A --> B` と、`click A`、改行、
`cb` は `click A cb` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、文の部品の間、形の括弧の中、
リンクのラベルの `|` とテキストの間の改行に、空白の形を与えます。
キーワードの後の改行も、つなぎます。
詳しくは [4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
`direction`、改行、`LR` がその例です。
複数行に書いたデータのまとまりは、
[データブロック](#データブロック)が述べるとおり、行を残します。

[fixture: multi-line-statements/continuation-in-subgraph]
[fixture: multi-line-statements/label-over-lines]
[fixture: multi-line-statements/click-joined]
[fixture: multi-line-statements/click-forms-joined]

つないだ行が違って読まれる所では、改行を残します。
行の残りを取るコメントの隣では、残します。
行を始めるディレクティブの隣でも、残します。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
値の中でも残します。
空白 1 つか何も挟まずにつなぐと行の規則が無視する `;` が変わりうる所でも、
残します（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
値が続く `direction` の行の前の改行も残します。
前のテキストにつなぐと、mermaid.js がその行を direction の行と読みうるからです。
値の中の例は、次の行に `()` を置いた `click A call cb` で、
その改行は関数の名前の一部です。
`subgraph a end` の後の改行も、名前が取ります。
direction の行の例は、`subgraph S[`、改行、`direction TB]` のタイトルです。
そのような文のほかの改行はつなぎます。
`subgraph s[`、`direction TB`、`]` の 3 行は、
`subgraph s[` と `direction TB]` の 2 行に印字します。
ただし、[字下げ](#字下げ)が書かれたままにする行で終わる文は、
書かれたまま印字します。
`A -->`、`B{{`、`direction TB}}` の 3 行は変わりません。
残る後の行は 1 行目より 1 段深く置き、形、タイトル、呼び出しの括弧の閉じ括弧か、
リンクのラベルの閉じる `|` で始まる行は、括弧を閉じる行に規則 1 が与えるとおり、
1 行目の段に置きます。

[fixture: multi-line-statements/several-comments-inside]
[fixture: multi-line-statements/directive-inside]
[fixture: multi-line-statements/callback-name-line-break-kept]
[fixture: multi-line-statements/subgraph-name-ending-end-kept]
[fixture: multi-line-statements/direction-line-title-kept]
[fixture: multi-line-statements/direction-line-label-kept] [fixture:
multi-line-statements/direction-line-split-title-kept]
[fixture: multi-line-statements/direction-line-after-direction-joined]
[fixture: multi-line-statements/direction-line-ending-statement-kept]
[fixture: multi-line-statements/closing-marks-after-comment-lines]

行をつなぐのは、行の規則が無視する `;` が、つないだ行を書かれたまま読んでも、
空白なしで読んでも、同じ所です。
整形は文を印字するときに空白を足したり除いたりします。
規則は、空白のない形で一致しないものに、空白のある形で一致することはありません。
そのため、整形が印字する空白で規則が一致しなくなる所でも、改行は残ります。
`A["style:"]-->`、改行、`|text|B["#x;"]` は、
`-->` の前に印字する空白が `:` と `#` の間に立ちますが、改行を残します。
書かれたままでも読むのは、空白を除くと、文にない語ができることがあるからです。
`A["class Def style:#x;"]-->`、改行、
`B["style:#y;"]` では `classDef` ができるので、改行は残ります。
`A["style:#x;"]-->`、改行、`B` は、つなぎます。

[fixture: multi-line-statements/line-rule-match-across-lines-kept]
[fixture: multi-line-statements/line-rule-match-across-lines-final-semicolon-kept]
[fixture: multi-line-statements/line-rule-match-across-lines-directive-kept]
[fixture: multi-line-statements/line-rule-match-across-lines-swimlane-kept]
[test: U+2028 before a link where the lines of a statement stay, in a flowchart]
[fixture: multi-line-statements/line-rule-word-made-without-whitespace-kept]
[fixture: multi-line-statements/line-rule-match-on-one-line-joined]

`click` の文で、id より後に残る行は、コメント行の後の行のように、
1 列目から始めます。
そこに空白を置くと mermaid.js が拒否するからです。
`click A`、コメント行、`cb` は受け付けられ、
`cb` を字下げした同じ文は拒否されます。
コメント行と、`click` か `call` の後の行は、文より 1 段深く置きます。

[fixture: multi-line-statements/click-comment-inside]
[fixture: multi-line-statements/click-comment-after-id-and-href]
[fixture: multi-line-statements/click-comment-after-keyword]
[fixture: multi-line-statements/click-line-rule-after-id-kept]

文字列の中の改行は文字列の一部で、文字列は書かれたまま印字し、
文字列の中で続く行を字下げすることもありません。
文字列の後の行を字下げすると、click のすることが変わります。
対象にするどの版でも、`click C "x`、改行、`y"` のリンク先は `xy` で、
`y"` の前に空白 4 つを置くと、`x`、空白 4 つ、
`y` になります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
呼び出しの引数の先頭と末尾の改行は、そこの空白と一緒につなぎ、
引数の内側の改行は残します。
関数はその行の空白を引数と一緒に受け取るので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が JavaScript のテンプレートリテラルの中のテキストを残すのと同じく、
その行を書かれたまま残します。
2 つの引数の間か括弧の横にあるコメント行やディレクティブの行は、
文より 1 段深く置き、その後で行頭に来る `)` は、
規則 1 が括弧を閉じる行に与えるとおり、文の段に置きます。
mermaid.js はコメント行を字下げごと取り除きます。
そのため `click A call f(a`、改行、`%% c`、改行、`) "t"` は 3 行のままで、
コメント行は 1 段深く、`) "t"` は文の段に置きます。
コメントかディレクティブが引数の内側にあるか、
同じ行にほかのテキストがある引数は、書かれたまま印字し、
その後の行を字下げしません。
つないだ行の別の `;` を行の規則が無視するようになるなど、
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
の一覧の場合で書かれたままにする引数でも、
2 つの引数の間のコメント行やディレクティブの行と、
その次の行は 1 段深く置きます。
そのような文のほかの隙間には、普通の規則を掛けます。
`click   A "/u" "x` と次の行の `y"` は、
1 行の文と同じように `click A "/u" "x` と `y"` になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
`click` の後と続く値の間に空白 1 つを置きます。
Prettier は `return  x;` を `return x;`、
CSS 宣言の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
引数の中の 2 行目以降に `direction` と値がある文は、
文の全体を書かれたまま印字します（詳しくは
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
を参照）。

[fixture: multi-line-statements/click-string-over-lines-collapsed]
[fixture: multi-line-statements/click-callback-args-over-lines-collapsed]
[fixture: multi-line-statements/click-callback-args-comment-line-collapsed]
[fixture: whitespace-between-tokens/second-call-arguments-comment-lines]
[fixture: whitespace-between-tokens/swimlane-second-call-arguments-comment-lines]
[fixture: whitespace-between-tokens/callback-arguments-comment-line-separators]
[fixture: whitespace-between-tokens/callback-arguments-directive-line-separators]
[fixture: multi-line-statements/click-string-over-lines-directive-inside]
[fixture: whitespace-between-tokens/callback-arguments-over-lines]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-over-lines]
[fixture: whitespace-between-tokens/callback-arguments-comment-lines]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-comment-lines]
[fixture: whitespace-between-tokens/callback-arguments-comment-inside-kept]
[fixture: whitespace-between-tokens/callback-arguments-comment-after-unsplit-comma-kept]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-comment-inside-kept]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-comment-after-unsplit-comma-kept]
[fixture: whitespace-between-tokens/callback-arguments-over-lines-line-rule-kept]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-over-lines-line-rule-kept]
[fixture: whitespace-between-tokens/callback-arguments-directive-line-before-closing]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-directive-line-before-closing]
[fixture: whitespace-between-tokens/callback-arguments-directive-line-line-rule-kept]
[fixture: whitespace-between-tokens/swimlane-callback-arguments-directive-line-line-rule-kept]

隣にディレクティブ、`;`、コメント行、空行があるときも、
1 行の文と同じに扱います。

[fixture: multi-line-statements/click-string-over-lines-beside-directive]
[fixture: multi-line-statements/click-string-over-lines-with-semicolon]
[fixture: multi-line-statements/click-string-over-lines-semicolon-kept]
[fixture: multi-line-statements/click-string-over-lines-comment-and-empty-line]

文字列の前にある U+2028 と U+2029 は、複数行の文字列の後でも、
空白とタブの隙間と同じに 1 つの空白に印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 between the parts of a flowchart click statement with a string over lines]
[test: U+2029 between the parts of a flowchart click statement with a string over lines]
[test: U+2028 after the string of a flowchart click statement with a string over lines]
[test: U+2029 after the string of a flowchart click statement with a string over lines]

図のヘッダーや subgraph のヘッダーで、
U+2028 や U+2029 の後にコメント行がある範囲は書かれたまま残します。
ただし、名前 `graph` は、ここでも `flowchart` と印字します。
mermaid.js がコメント行とその前の空白を除き、
後続の行を前のテキストにつなぐためです。
U+2028 や U+2029 の代わりに改行を書くと、対象にするどの版も、`flowchart`、
U+2028、`%% c`、` TD` の `TD` を頂点として読み、`subgraph`、U+2028、`%% c`、
` S` の図は描きません（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: a comment line after U+2028 in a flowchart header]
[test: a comment line after U+2028 in a graph header]
[test: a comment line after U+2029 in a flowchart header]
[test: a comment line after U+2028 in a flowchart subgraph header]
[test: a comment line after U+2029 in a flowchart subgraph header]

コメント行がこのように入る文も、同じ理由で、
先頭から末尾までを書かれたまま残します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: a comment line after U+2028 in a flowchart statement]
[test: a comment line after U+2029 in a flowchart statement]

入力
([multi-line-statements/continuation-joined-input.mmd](../tests/fixtures/flowchart/multi-line-statements/continuation-joined-input.mmd)):

```mmd
flowchart LR
  A -->
B -->
      C
```

出力
([multi-line-statements/continuation-joined-output.mmd](../tests/fixtures/flowchart/multi-line-statements/continuation-joined-output.mmd)):

```mmd
flowchart LR
  A --> B --> C
```

入力
([multi-line-statements/comment-inside-input.mmd](../tests/fixtures/flowchart/multi-line-statements/comment-inside-input.mmd)):

```mmd
flowchart LR
  A -->
%% between
B
```

出力
([multi-line-statements/comment-inside-output.mmd](../tests/fixtures/flowchart/multi-line-statements/comment-inside-output.mmd)):

```mmd
flowchart LR
  A -->
    %% between
    B
```

入力
([multi-line-statements/click-joined-input.mmd](../tests/fixtures/flowchart/multi-line-statements/click-joined-input.mmd)):

```mmd
flowchart LR
  A
  click A
cb
```

出力
([multi-line-statements/click-joined-output.mmd](../tests/fixtures/flowchart/multi-line-statements/click-joined-output.mmd)):

```mmd
flowchart LR
  A
  click A cb
```

### データブロック

各 `@{ ... }` の頂点への付着を保ち、キーと値は変えません。
ブロックの本体は、
mermaid.js が YAML として読む 1 つのテキストです（詳しくは
[木が丸ごと持つテキスト](./printed-form.ja.md#木が丸ごと持つテキスト)を参照）。
変えるのは、項目の周りで YAML がキーや値の一部として読まない空白、
1 行のブロックの両端、移動できる複数行ブロックの余白、
長すぎる行にある 1 行のブロックを複数行に分けることの 4 つです。
変わるのは空白、改行、項目間の `,` だけです。

`label` は、YAML が値の一部として読む空白を残します。
引用符付きの値では両端を含む引用符の中の空白、
引用符なしの値では語と語の間の空白です。
折り返される label は、持っている空白のとおりに描かれます。
単語の間に空白が 2 つある label、先頭に空白がある label、
末尾に空白がある label は、
単語の間が空白 1 つで両端に空白がない同じ label と違うものが描かれます。
これは、データブロックを読むどの版でも、
flowchart でも swimlane 図でも同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: data-blocks/label-leading-run-kept]
[fixture: data-blocks/label-middle-run-kept]
[fixture: data-blocks/label-trailing-run-kept]
[fixture: data-blocks/label-tabs-kept]
[fixture: data-blocks/label-leading-run-kept-swimlane]
[fixture: data-blocks/label-middle-run-kept-swimlane]
[fixture: data-blocks/label-trailing-run-kept-swimlane]
[fixture: data-blocks/label-tabs-kept-swimlane]

項目ごとに読むブロックでは、各項目を `key: value` と印字します。
コロンの前は空白なし、コロンと値の間は 1 つ、コメントの前は 1 つで、
1 行のブロックでは `,` の前は空白なし、後は 1 つです。
コメントの後も含め、行の末尾には空白もタブも置きません。
キー、値、コメントの本文は書かれたままです。
この空白は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
これらの記号に与えるものです。
Prettier は YAML の `{ shape : circle  , label: A }` を
`{ shape: circle, label: A }` と、
`label : Alpha    # d` を `label: Alpha # d` と印字します。

[fixture: data-blocks/entry-spacing-one-line]
[fixture: data-blocks/entry-spacing-lines]

項目として読むのは、キーが引用符なしか引用符付きのスカラーで、
値がその行で閉じる引用符付きのスカラーか、引用符なしのスカラーのものです。
引用符なしのスカラーは、YAML が意味を与える文字（`&`、`*`、`!`、`|`、`>`、`%`、
`@`、バッククォート、`{`、`[`、および直後に空白がある `-`、`?`、
`:`）で始まらず、末尾にも、直後に空白がある位置にも `:` を含みません。
コロンの後には空白があるか、コロンが項目の末尾です。
1 行のブロックでは、`{"type":"queue"}` のように、
引用符付きのキーは値に接していてもかまいません。
YAML はそこでキーと値を読みます。
`shape:rect` は、YAML が `shape:rect` という 1 つのキーと読みます。

1 行のブロックを読むのは、どの項目もこのように読めて値を持ち、引用符の外に `[`、
`]`、`{`、`}`、コメントがなく、
ディレクティブの始まりになり得る `%%` が引用符の中も含めてないときです。
それ以外は両端だけを変えます。

[fixture: data-blocks/entry-spacing-unread-kept]
[fixture: data-blocks/entry-spacing-valueless-entry-kept]
[fixture: data-blocks/entry-spacing-tag-value-kept]
[fixture: data-blocks/one-line-directive-padded]

複数行のブロックの行を読むのは、ブロックを移動する（下を参照）場合で、
`"` が奇数個の行がなく、テキストを持つ行が、
どれもコメントかこのような項目のときです。
項目の値は、空でもかまいません。
コメントの中のコロンはキーを終えないので、`label # note  : x` のような行は、
どちらでもありません。
このとき、空白とタブだけの行は空の行になります。
それ以外は、どの行のテキストも残します。
リテラルや折り畳みのスカラーの行、
複数行にわたる引用符付きのテキストやコレクションの行、
リストの行は値の一部であり得て、
`%%` のある行はディレクティブを持つ可能性があります。
`tabWidth: 0` では複数行のブロックを移動しないので、行は残ります。

[fixture: data-blocks/entry-spacing-scalar-lines-kept]
[fixture: data-blocks/entry-spacing-list-lines-kept]
[fixture: data-blocks/entry-spacing-quoted-lines-kept]
[fixture: data-blocks/entry-spacing-quoted-key-line]
[fixture: data-blocks/entry-spacing-colon-in-comment-kept]
[fixture: data-blocks/entry-spacing-zero-width-kept]

mermaid.js はブロックの YAML を読む前に、`"` と次の `"` の間の改行を、
後ろの空白ごと `<br/>` に書き換えます。
YAML がその `"` を、引用符なしのスカラーやコメントの一部と読む場合も同じです。
`"` が奇数個の行があると、改行をはさんで `"` の組が開いたままになるので、
そのブロックのどの行もテキストを保ちます。

[fixture: data-blocks/entry-spacing-quotes-across-lines-kept]
[fixture: data-blocks/entry-spacing-blanks-in-quotes-kept]

1 行のブロックは、両端の内側に空白を 1 つずつ置いて印字します。
`A@{shape: circle}` も `A@{   shape: circle   }` も `A@{ shape: circle }`
になります。
波括弧は名前とその値を持つので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
書かれた隙間が空白とタブか何もないときに、両端の内側に空白 1 つを与えます。
Prettier は `x = {a:1}` を `x = { a: 1 };` と印字します。
mermaid.js は 1 行のブロックの文字列を、前に `{` と改行、
後ろに改行と `}` を付けて、YAML のフロー形式のマッピングとして読みます。
([flowchart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L160-L168)、
[agentflow](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L364-L371)、
[kanban](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/kanban/kanbanDb.ts#L118-L129)、
[sequence](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/sequenceDb.ts#L164-L172))
このため、両端の半角空白とタブは意味を持ちません。

[fixture: data-blocks/one-line-padded]
[fixture: data-blocks/one-line-padded-zero-width]

取り除くのは半角空白とタブだけで、
U+00A0 などの空白は文字列の一部として残します。
1 行のブロックの端にある U+00A0 は、mermaid.js が読み込むテキストの一部です。
普通の空白に置き換えると、Db（読み込んだラベルとその種類）と図が変わります。

[test: data blocks: flowchart one line with no-break spaces at the ends]

半角空白とタブしか含まないブロックや何も含まないブロックは、`@{}` と印字します。
mermaid.js は空のフロー形式のマッピングとして読むので、`A@{}`、`A@{   }`、
`A@{ }` の Db と図は同じです。
Prettier が `x = { }` を `x = {}` と印字するのと同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
何もない波括弧の中に空白を置きません。
sequence 図は `@{}` を拒否し、`@{   }` を受理するので、
そこではブロックを `@{ }` と印字します。

[fixture: data-blocks/one-line-space-only-padded]
[fixture: sequence/multi-line-values/data-one-line-space-only]

ブロックの中のディレクティブは、mermaid.js がブロックを読む前に取り除くので、
文字を変えません。
`A@{shape: rect %%{init: {}}%%}` は `A@{ shape: rect %%{init: {}}%% }`
になります。

[fixture: data-blocks/one-line-directive-padded]

次の場合、ブロックは書かれたままにします。

- その行が全体を保つ行であるとき。
  下の条件と同じです。

  [fixture: data-blocks/one-line-kept-line-kept]

- 別のブロックと接しているとき。
  間に何もないか、ディレクティブだけがある場合です。
  `}@{` のように接する 2 つのブロックは、mermaid.js が文字列を連結して読むので、
  片方の端の空白が両方のテキストを変えます。
  中身のない `@{}` はそのテキストに何も足さないので、
  `A@{label: Alpha}@{}` には空白を置きます。

  [fixture: data-blocks/one-line-touching-blocks-kept]
  [fixture: data-blocks/one-line-touching-empty-block-padded]

- ディレクティブを除いた文字列が、1 桁目で、半角空白、タブ、
  終わりのどれかが続く `---` か `...`、または `%` で始まるとき。
  mermaid.js はそのような `---` と `...` を YAML の文書区切りとして読み、
  前に空白があれば普通の文字列になるので、`A@{---}` は拒否され、
  `A@{ --- }` は受理されます。
  `%a: 1` は空白があってもなくても拒否されます。
  `---x` のような始まりは区切りでなく、`A@{---x}` は `A@{ ---x }` になります。
  すでに空白かタブがあるブロックは整えます。

  [fixture: data-blocks/compat-document-marker-data-block-kept]
  [fixture: data-blocks/one-line-directive-before-document-marker-kept]
  [fixture: data-blocks/one-line-document-marker-after-space-padded]

- U+2028 か U+2029 を含むとき。
  mermaid.js はこの文字列を 1 行として包み、
  空白があってもなくても同じに読みますが、1 行のブロックの規則は、
  この 2 つを含めて改行のない文字列に限ります。

  [test: data blocks: flowchart one line with U+2028 inside]
  [test: data blocks: flowchart one line with U+2029 inside]

接していないブロックは、1 文に複数あっても、それぞれ整えます。
同じ文の複数行のブロックの隣にある 1 行のブロックも同じです。
各 1 行のブロックの波括弧は名前とその値を持つので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
両端の内側の空白とタブに空白 1 つを与えます。
Prettier は `x = {a:1}` を `x = { a: 1 };` と印字します。

[fixture: data-blocks/one-line-separate-blocks-padded]

コメント、ディレクティブ、空行、空の説明ブロック、
ブロックの隣にある捨てられる文の `;` は、それぞれの規則に従います。
CRLF と CR は `endOfLine` に従います。

[fixture: data-blocks/one-line-surrounding-trivia]
[test: data blocks: flowchart one line CRLF]
[test: data blocks: flowchart one line CR]

1 行のブロックがある行が `printWidth` より長いときは、複数行に分けて印字します。
1 行に 1 項目ずつ文の 1 段内側に置き、`}` は文と同じ桁の単独行に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
独立した閉じる `}` を開く行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字する形です。
移動できる複数行のブロックと同じです（後述）。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形で、
複数行のほうが読みやすいときに当てます。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
Prettier が 2 つの形から選び、行が収まる場合は 1 行のままにします。
`{` までの行も長すぎる場合（前にノードの長いテキストがある場合）は、
複数行にしても長すぎる部分は短くならないので、1 行のままにするのは、
複数行のほうが読みやすいときだけブロックを分ける、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照。

[fixture: data-blocks/long-split]
[fixture: data-blocks/long-prefix-too-long-kept]
[fixture: data-blocks/one-line-padded]
[fixture: data-blocks/long-surrounding-trivia]

行の幅には Prettier が測る幅を使い、タブは幅に数えないため、
タブがある行は測った幅より画面上で広くても、1 行のままになることがあり、
複数行のほうが読みやすいときだけブロックを分ける、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照。

[fixture: data-blocks/long-tabs-not-counted]

mermaid.js は、1 行のブロックのテキストを、
`,` で項目を区切る YAML のフロー形式のマッピングとして読み、
複数行のブロックのテキストを、
項目ごとに行を分けるブロック形式のマッピングとして読みます（上のソースを参照）。
どの項目も両方の読み方で同じに読まれるキーと値であれば、両者は同じに読まれます。
下の条件がこれを保証します。
各項目は、上のとおり `key: value` と印字します。
項目間の改行や `,` は、対象にする版の一部が変えた形を拒否する所では、
書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
次の条件をすべて満たす場合だけ、ブロックを分けます。

- flowchart、agentflow、kanban のいずれかの図のブロックであること。
  sequence 図はブロック形式のマッピングの行を拒否し、usecase 図の `@{` は、
  独自の構文を持ちます（[複数行の値](./sequence.ja.md#複数行の値)と
  [図固有のメタデータ](./usecase.ja.md#native-metadata)を参照）。

  [fixture: sequence/whitespace-between-tokens/data-block-long-kept]
  [fixture: usecase/native-metadata/long-block-kept]

- 複数行のブロックと同じく、`tabWidth` が 0 でないこと。
  0 の場合にブロックを 1 行のままにするのは、
  複数行のほうが読みやすいときだけブロックを分ける、
  [規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
  [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照。

  [fixture: data-blocks/long-zero-width-kept]

- 整形器がタブ（`useTabs`）で字下げしないこと。
  文はタブの後に、分けたブロックの行は空白の後に並ぶので、
  その桁はエディターがタブに与える幅しだいでずれます。
  一方、1 行のままのブロックは、どのタブ幅でも同じに読めます。
  このとき複数行は 1 行より読みにくくなり、規則 4 で決めた形はそれを許しません。
  1 行のブロックは 1 行のままにします。

  [fixture: data-blocks/long-use-tabs-kept]

- 文の最初の行にあり、その文の唯一のブロックで、文の最後にあること。
  `}` の後にテキストがあると、単独行の `}` の後にそのテキストが置かれ、
  ブロックを 1 行に置いたときと形が変わります。
  最初の行は文の段を決めるために使います。
  これらの制限は、
  [規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた、
  複数行のほうが読みやすいときだけブロックを分ける形の一部です。
  [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照。

  [fixture: data-blocks/long-text-after-kept]
  [fixture: data-blocks/long-two-blocks-kept]
  [fixture: data-blocks/long-after-comment-line-kept]

- 項目が 2 つ以上あること。
  1 項目を複数行にしても行は短くならず、
  行数が増えるだけなので 1 行のままにするのは、
  複数行のほうが読みやすいときだけブロックを分ける、
  [規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
  [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照。

  [fixture: data-blocks/long-one-entry-kept]

- どの項目も上のとおりに読めて、値を持つこと。
  YAML が意味を与える文字で始まる引用符なしのスカラーや、
  末尾か直後に空白がある位置に `:` を含むものは、
  ブロック形式のマッピングがフロー形式のマッピングとは違って読みます。
  値がない項目（`{ pos, h: 60 }` の `pos`）、空の項目（末尾の `,` の後）、
  アンカーや別名参照である値、`pos:t` のような項目は、どれもこれに当たりません。
  値がない項目を自分の行に置いた形は、対象にする版の一部が拒否します。
  詳しくは
  [対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
  を参照してください。

  [fixture: data-blocks/long-entry-without-value-kept]
  [fixture: data-blocks/long-trailing-comma-kept]
  [fixture: data-blocks/long-indicator-value-kept]
  [fixture: data-blocks/long-colon-without-space-kept]
  [fixture: data-blocks/long-quoted-keys-split]

- `"` が奇数個の項目がないこと。
  その後の改行が、その `"` と次の `"` の間に入り、
  mermaid.js がそこに `<br/>` を書くためです（上を参照）。
  エスケープした `\"` も数え、`'` で引用したスカラーの中の `"` も数えます。

  [fixture: data-blocks/long-odd-quotes-kept]
  [fixture: data-blocks/long-odd-escaped-quotes-kept]
  [fixture: data-blocks/long-paired-quotes-split]

- 引用符の外に `[`、`]`、`{`、`}` がなく、
  コメント（先頭か空白の後の `#`）がないこと。
  値のフロー形式のコレクションは 1 行ではない 1 項目として読まれ、
  コメントはブロック形式のマッピングの行を終わらせるためです。

  [fixture: data-blocks/long-nested-kept]
  [fixture: data-blocks/long-comment-kept]

- ブロック内にディレクティブがなく、両端を整える条件を満たすこと。
  行全体を保つ行でなく、ほかのブロックと接していないことです。

  [fixture: data-blocks/long-directive-kept]
  [fixture: data-blocks/long-kept-line-kept]

URL のように、直後に空白がない `:` を持つ値は分けます。

[fixture: data-blocks/long-url-value-split]

分けたブロックは複数行のブロックなので、もう一度整形してもその形を保ちます。

入力
([data-blocks/long-split-input.mmd](../tests/fixtures/flowchart/data-blocks/long-split-input.mmd)):

```mmd
flowchart LR
A@{ shape: rect, label: "A process step with a long label", pos: "t", h: 60, constraint: "on" }
```

出力
([data-blocks/long-split-output.mmd](../tests/fixtures/flowchart/data-blocks/long-split-output.mmd)):

```mmd
flowchart LR
  A@{
    shape: rect
    label: "A process step with a long label"
    pos: "t"
    h: 60
    constraint: "on"
  }
```

移動できる複数行ブロックでは、
ディレクティブを含まないコメント行を除く本文の全行を同じ数の半角空白だけ動かし、
文字がある最も浅い行を、ブロックを開く行の 1 段内側に置きます。
入れ子の YAML を含む行どうしの字下げの差を保ち、内側にも外側にも動かします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
Prettier がブロックの中の行を 1 段深く印字するのと同じ段です。
行を同じ数だけ動かすのは、YAML が入れ子を行どうしの字下げの差から読むためです。
単独行の `}` はブロックを開く行の段に揃え、ブロックのテキストの後の `}` も、
その前の半角空白とタブを除いて、独立した行に印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。
YAML は、普通のスカラーと引用符のスカラーの末尾の改行と空白を捨てるので、
値は変わりません。
リテラルスカラーか折りたたみスカラー（`|` か `>`）を持つブロックでは、
`}` の前の半角空白とタブはスカラーの一部になりうるので、
テキストの行の末尾に残します。
`|+` か `>+` を持つブロックでは、`}` をテキストの後に残します。
この 2 つはスカラーの末尾の改行をすべて保つので、
`}` の前に改行を入れると値の改行が 1 つ増えます。
`label: %%{x}%%|` のように、ディレクティブの後の `|` と `>` も同じです。
mermaid.js は、ブロックを読む前にディレクティブを取り除くからです。

[fixture: data-blocks/zero-and-shallow] [fixture: data-blocks/deep-nested-yaml]
[fixture: data-blocks/closing-after-text]
[fixture: data-blocks/closing-after-literal-text]
[fixture: data-blocks/closing-after-folded-text]
[fixture: data-blocks/closing-after-folded-strip-text]
[fixture: data-blocks/closing-after-folded-keep-text]
[fixture: data-blocks/closing-after-strip-text]
[fixture: data-blocks/closing-after-keep-text]
[fixture: data-blocks/closing-after-tagged-keep-text]
[fixture: data-blocks/closing-after-keep-indicator-line]
[fixture: data-blocks/closing-after-blank-line]
[fixture: data-blocks/directive-before-a-literal-scalar-mark-spaces-kept]
[fixture: data-blocks/directive-before-a-mark-that-keeps-line-breaks-kept]

次の条件をすべて満たす場合だけ動かし、満たさなければ書かれた桁を保ちます。

- `@{` の後が、空白とタブを除いて改行であること。
  Mermaid は最初の行の桁を開きから、後の行をソースの行頭から数えるため、
  `A@{ shape: rect` の次行の `label: x` を字下げすると、
  受理される YAML が拒否されます。

  [fixture: data-blocks/inline-opening-kept]

  [規則 1](./printed-form.ja.md#1-記号の横の空白)
  は行末に空白とタブを置かないので、開きの後の空白とタブは取り除きます。

  [fixture: data-blocks/opening-padding-trimmed]
  [fixture: data-blocks/opening-tab-trimmed]

- 本文の各行の行頭の空白が半角空白だけであること。
  Mermaid は flowchart と kanban のタブで字下げした YAML を拒否し、
  移動量も半角空白で数えます。
  sequence 図はブロックの 1 行をタブの後でも読むので、
  そこではタブを半角空白にします。
  詳しくは [複数行の値](./sequence.ja.md#複数行の値) を参照してください。

  [test: data blocks: JSON leading tab kept]

- ブロックに、複数行にわたるディレクティブも、ディレクティブだけの行も、
  ディレクティブと `}` だけの行もないこと。
  複数行にわたるディレクティブは、移動するとテキストが変わります。
  ただし、2 行目以降が `*` で始まるディレクティブは例外で、
  その行の先頭の空白が変わります。
  詳しくは [ディレクティブ](#ディレクティブ) を参照してください。

  [fixture: data-blocks/directive-on-a-value-line-moved]
  [fixture: data-blocks/directive-inside-kept]
  [fixture: data-blocks/directive-before-closer-kept]
  [fixture: data-blocks/directive-over-lines-kept]

- 最も浅い文字のある行が 0 桁なら、そこから始まる行の先頭が `---`、`...`、
  `%` でないこと。
  文書の印や YAML ディレクティブを 0 桁から動かすと、
  受理される YAML が拒否される場合があります。

  [fixture: data-blocks/document-start-kept]
  [fixture: data-blocks/document-end-kept]
  [fixture: data-blocks/yaml-directive-kept]

- `}` が単独行と言えるのは、前に半角空白だけがあり、
  その幅が文字のある最も浅い行以下のときだけであること。
  `}` の前の空白は、Mermaid がブロックのテキストの最後の行として読み、
  改行を保つ形式や改行を折り畳む形式のスカラーが残します。
  それより深い半角空白は、空白だけの行として値に入り、
  `}` を文の桁へ動かすと消えます。
  `}` の前のタブ、NBSP、U+2028 も、その行の文字なので、その行は本文の行で、
  行頭の空白が半角空白だけではありません。
  最も浅い行と同じ幅の半角空白は動かします。

  [fixture: data-blocks/closing-deeper-kept]
  [fixture: data-blocks/closing-tab-kept]
  [fixture: data-blocks/closing-equal-depth]
  [test: data blocks: flowchart NBSP before the closer]
  [test: data blocks: flowchart U+2028 before the closer]
  [test: data blocks: flowchart U+2029 before the closer]

- `tabWidth` が 0 でないこと。
  0 では内側の字下げの段がありません。

  [fixture: data-blocks/zero-width-kept]

- `@{` の行より後の行が、行全体を残す行でないこと。
  セミコロンの行規則による保持も含みます。
  そのような行を一部だけ動かすと、行の保持に反します。
  `@{` の行はブロックの行と一緒には動かないので、そのような行でもかまいません。

  [fixture: data-blocks/kept-body-line]
  [fixture: data-blocks/kept-opening-line-body-moved]

- ブロックの `{` が、整形器が桁を決める行にあること。
  文の最初の行、`A -->` の後のコメント行の次のように、
  文の 2 つの単位の間で始まる後の行、
  その文の移動したブロックの `}` の行のいずれかです。
  単位の間で始まる後の行は、文より 1 段内側にあります。
  ラベルやディレクティブの中の改行で始まる行は桁が書かれたままで、
  `}` をテキストの後に残した行の次の行も同じなので、
  そこにあるブロックは桁を残します。

  [fixture: data-blocks/later-statement-line-moved]
  [fixture: data-blocks/later-statement-line-after-comment-moved]
  [fixture: data-blocks/long-continuation-split]
  [fixture: data-blocks/label-line-break-before-block-kept]
  [fixture: data-blocks/directive-line-break-before-block-kept]
  [fixture: data-blocks/second-block-moved]
  [fixture: data-blocks/two-blocks-closing-after-text]
  [fixture: data-blocks/second-block-after-keep-text-kept]

- ブロックが、テキストを持つほかのブロックと接していないこと。
  `}@{` のように、間に何もないか、ディレクティブだけがある 2 つのブロックは、
  mermaid.js が 1 つのテキストとして読むので、移動するとその桁が分断されます。
  中身のない `@{}` はそのテキストに何も足しません。
  複数行のブロックを持つ文の 1 行のブロックは、そのブロックと接していなければ、
  名前と値を持つ波括弧の内側に空白 1 つを置く
  [規則 1](./printed-form.ja.md#1-記号の横の空白)
  が空白とタブに与える形で整えます。

  [fixture: data-blocks/touching-multiline-blocks-kept]
  [fixture: data-blocks/adjacent-single-line-after-kept]
  [fixture: data-blocks/adjacent-single-line-before-kept]
  [fixture: data-blocks/touching-empty-block-moved]
  [fixture: data-blocks/separate-single-line-block-moved]
  [fixture: data-blocks/separate-one-line-next-to-multiline-padded]
  [fixture: data-blocks/edge-adjacent-single-line-kept]

`useTabs` では、複数行のデータブロック（`@{ … }`）を持つ文は、
最初の行の字下げも含めて書かれたまま印字します。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
mermaid.js はブロックの行の前のタブを拒否するので、
ブロックの行は空白で字下げし、タブの幅が特定の値のときだけ正しくそろいます。
ブロックの行を元の位置に残して、ノードの行だけを文の深さまで字下げすると、
作者がブロックの中身と `}` をノードの行より深く書いていない場合には、
その中身と `}` より右にノードの行が置かれ、ブロックの内外が逆に見えます。
文は作者が置いた位置に残すため、入力と同じく周りの文より浅いこともあり、
作者がすでにノードにそろえていたブロックは、そろったままにします。
mermaid.js は単独行の `}` の前のタブを受理しますが、
その行はブロックのテキストの最後の行で、空行を残すスカラー（`|+`、
`>+`）が読むため、そこにタブを置くと値が変わります。
そのため、整形器はそこにタブを置きません。

[fixture: data-blocks/tab-statement-space-body]
[fixture: data-blocks/tab-statement-aligned-body-kept]
[fixture: data-blocks/use-tabs-statement-kept]
[fixture: data-blocks/use-tabs-comment-line-before-kept]
[fixture: data-blocks/use-tabs-empty-lines-kept]
[fixture: data-blocks/use-tabs-folded-empty-lines-kept]

その行の字下げは、文が始まる行の先頭に書かれた空白です。
同じ行で文の前にあるディレクティブは文と一緒に残し、
その行は先頭から書かれたまま印字します。
ただし、ディレクティブと文の間の空白の連なりは、
[ディレクティブ](#ディレクティブ)のとおり空白 1 つにします。
`C; A@{ … }` の `A@{ … }` のように、同じ行のほかの文に続く文は、
独立した行に置き、その行は元の行の先頭に書かれた字下げで始めます。
文を 1 行ずつ印字するのは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
字下げが元の行のものなのは、ブロックを持つ文を、前述のとおり、
作者が置いた位置に残すからです。
その前にあるブロックを持たない文は通常どおり字下げし、ブロックを持つ文だけ、
その行をブロックの行と一緒に残す必要があります。

[fixture: data-blocks/use-tabs-directive-before-on-line]
[fixture: data-blocks/use-tabs-not-first-on-line]
[fixture: data-blocks/use-tabs-two-statements-before]

行頭に書かれた空白は、その行の最初にあるものの字下げです。
最初にあるものはその行から始まるディレクティブの後ろで決め、
数えるのは次のものだけです。
その行から始まる文、コンテナの見出し、セクションのキーワード、`end`、
前の行から始まった文のデータブロック `@{ … }` を閉じる `}` です。
整形器は見出し、セクションのキーワード、`end` をコンテナと同じ深さに、
動かすブロックの `}` をその文の列に印字します。
作者もブロックの `}` をその文の列に書くのがふつうで、そうでなければ、
`}` の後ろの文は、書かれたとおり `}` の列に残ります。
最初にあるものと同じ深さの文は、`C; A@{ … }` のように書かれたまま印字します。
`end; A@{ … }` のように `end` が先にある文も同じです。
整形器は `end` をコンテナと同じ深さに印字し、
コンテナの後の文もその深さだからです。
同じ深さの文のブロックを閉じる `}` が先にある `}; A@{ … }` の文も同じです。
この場合、行頭に書かれた空白は作者がこの深さに与えた字下げなので、
文は前述のとおり作者が置いた位置に残ります。

[fixture: data-blocks/use-tabs-after-end-on-line]
[fixture: data-blocks/use-tabs-after-block-closer-on-line]

それ以外の文は動かします。
整形器がノードの行の字下げを整え、
次の段落のとおりブロックの行も一緒に動かします。
該当するのは、最初にあるものより深い文と、浅い文です。
`subgraph s; A@{ … }` のように見出しが先にあると、文はコンテナの中にあり、
最初にあるものより深くなります。
`B; end; A@{ … }` や `end; end; A@{ … }` のように、コンテナの中の文か、
内側のコンテナの `end` が先にあると、文はコンテナの後にあり、
最初にあるものより浅くなります。
どちらも、文の深さのために書かれた字下げはないので、整形器はほかの文と同じく、
周りの文の深さに置きます。
その深さは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がブロックの中の行に与える、
ブロックを開く行より 1 段深い深さです。

[fixture: data-blocks/use-tabs-subgraph-header-moved]
[fixture: data-blocks/use-tabs-nested-subgraph-header-moved]
[fixture: data-blocks/use-tabs-statement-before-end-moved]
[fixture: data-blocks/use-tabs-end-before-end-moved]
[fixture: data-blocks/use-tabs-block-closer-before-end-moved]

行がそれ以外のもので始まる場合も動かします。
その空白は、上のどれの字下げでもないからです。
`B -->` の次の行の `C; A@{ … }` のように、前の行から始まった文の残り、
改行で分かれたラベルの残り、説明ブロック `accDescr { … }` の `}` がそうです。
`C; %%{init:` と次の行の `{}}%% A@{` のように、
複数行にわたるディレクティブの残りと、この一覧にない種類もそうです。
このとき整形器は、ほかの文と同じく、
ノードの行の深さを[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおり、
ブロックの中の行として置きます。
挙げ漏らした種類を動かすと、ブロックの行は mermaid.js が読む順のままで、
タブ幅が `tabWidth` と同じなら、正しくそろいます。

[fixture: data-blocks/use-tabs-edge-continuation-moved]
[fixture: data-blocks/use-tabs-label-continuation-moved]
[fixture: data-blocks/use-tabs-description-block-closer-moved]
[fixture: data-blocks/use-tabs-directive-continuation-moved]

整形器が最上位や subgraph で落とす単独の `;`
（[セミコロン](#セミコロン)を参照）も、数えるものではありません。
その `;` には何も印字されないので、
その前の空白はどの深さのためにも書かれていません。
そのため、同じ行でその後ろにある文は、
規則 1 がどの文にも与える深さに動かします。
`C` の次の行の `; A@{ … }` の `A@{ … }` がそうで、`;` の前や、
`;` と文の間にディレクティブがあっても同じです。
整形器が残す単独の `;` は、数えます。
id が `;` の subgraph がある図の、subgraph の中の `;` がその例で、
subgraph の文の深さの自分の行に立ちます。

[fixture: data-blocks/use-tabs-dropped-semicolon-moved]
[fixture: data-blocks/use-tabs-directive-before-dropped-semicolon-moved]
[fixture: data-blocks/use-tabs-directive-after-dropped-semicolon-moved]
[fixture: data-blocks/use-tabs-after-semicolon-in-subgraph-on-line]
[fixture: data-blocks/use-tabs-after-kept-semicolon-in-subgraph-on-line]

ノードの行自体の字下げを整形器が整える必要がある場合は、
`useTabs` でないときと同じく、ブロックの行も空白で字下げして一緒に動かします。
該当するのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により `end`
がヘッダーと同じ字下げに置かれる agentflow のコンテナーのヘッダー（Prettier
が ブロックの中の行をそう印字するためです）、
数える最初にあるものと同じ深さでない文や、それ以外のもので始まる行の文（前述）、
mermaid.js が字下げをノードの段として読む kanban のノードです。
[データブロック](./agentflow.ja.md#metadata-blocks)と
[データブロック](./kanban.ja.md#データブロック)を参照してください。
このとき、作者の書き方にかかわらず、タブ幅が `tabWidth` と同じなら正しくそろい、
異なるタブ幅ではその差の分だけずれます。
ブロックの行を書かれたまま残すと、
作者の字下げがたまたまタブ幅に合う場合だけ正しくそろい、
作者がノードの行より浅く書いていた場合には、その左に出ます。

本文に文字がなく、行が空か空白だけのブロックには、
最も浅い文字のある行がないため、行を動かす距離がなく、書かれたまま残します。
mermaid.js は、文字のない複数行のブロックを拒否します。
1 行のブロック `@{}` は受理します。
そのため、その場合に 1 行のブロックは印字しません。
mermaid.js が拒否するテキストから、図を描かせることになるからです。

[fixture: usecase/json-tables/empty-body-kept]
[fixture: data-blocks/empty-body-kept]
[fixture: data-blocks/empty-body-kept-swimlane]
[fixture: data-blocks/empty-body-kept-after-statement-at-end-of-text]
[fixture: data-blocks/empty-body-kept-use-tabs]

同じ移動を agentflow のメタデータ、kanban のデータ、usecase の JSON の表、
sequence の参加者データにも適用します。
sequence では、文字がある本文行がちょうど 1 行であることも必要です。
Mermaid はブロック全体の両端の空白を除いて最初の行の字下げだけを除くため、
後のキーを字下げすると受理される YAML が拒否される場合があります。
[データブロック](./agentflow.ja.md#metadata-blocks)、
[データブロック](./kanban.ja.md#データブロック)、
[JSON の表](./usecase.ja.md#json-tables)、
[複数行の値](./sequence.ja.md#複数行の値)を参照してください。

空白だけの行も同じ量だけ動かし、空白がなくなる場合は空行にします。
空行は空のままにします。
本文は、この節が定めるもの以外を、書かれたまま保ちます。

[fixture: data-blocks/scalar-blank-lines]
[fixture: data-blocks/scalar-blank-lines-outdent]

本文の各行の末尾空白は、書かれたまま保ちます。
リテラルブロックスカラー（`|`）、折り畳みブロックスカラー（`>`）、
行をまたいで書いた二重引用符の文字列、プレーンスカラーのどれでも同じです。
`label: |` の次の行の `Alpha` に続く空白 3 つはそのまま残し、
`h: 60` に続く空白 2 つもそのまま残します。

[fixture: data-blocks/body-line-trailing-whitespace-kept]

頂点の `label` では、リテラルブロック、折り畳みブロック、
行をまたいで書いた二重引用符の文字列の行末の空白は label の一部になり、
label は持っている空白のとおりに描かれます。
折り返される label で、行の末尾に空白 2 つかタブがあると、その行の最後の単語は、
空白やタブがない同じ label と別の位置に描かれます。
固定している mermaid.js は、
リテラルブロックの 1 行に `Alpha` と空白 3 つがあり、
次の行が `Beta` の label を `Alpha Beta` の 1 行に描き、
空白 3 つがない同じ label を 2 行に描きます。
これらの描画は、データブロックを読む、対象にするどの版でも違い、
flowchart でも swimlane 図でも同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: data-blocks/label-literal-last-line-end-kept]
[fixture: data-blocks/label-literal-last-line-tab-end-kept]
[fixture: data-blocks/label-literal-line-end-kept]
[fixture: data-blocks/label-folded-line-end-kept]
[fixture: data-blocks/label-folded-line-tab-end-kept]
[fixture: data-blocks/label-quoted-lines-line-end-kept]
[fixture: data-blocks/label-quoted-lines-line-tab-end-kept]
[fixture: data-blocks/label-literal-last-line-end-kept-swimlane]
[fixture: data-blocks/label-literal-last-line-tab-end-kept-swimlane]
[fixture: data-blocks/label-literal-line-end-kept-swimlane]
[fixture: data-blocks/label-folded-line-end-kept-swimlane]
[fixture: data-blocks/label-folded-line-tab-end-kept-swimlane]
[fixture: data-blocks/label-quoted-lines-line-end-kept-swimlane]
[fixture: data-blocks/label-quoted-lines-line-tab-end-kept-swimlane]

前後のディレクティブ、コメント、空行、空の説明ブロック、
捨てる文区切りの `;` はそれぞれの規則に従います。
CRLF と CR は `endOfLine` に従い、値の U+2028 と U+2029 は文字として保ちます。
データブロックの値の中の U+2028 と U+2029 は、書かれたまま残します。
値の中で空白の隣にある U+2028 か U+2029 を空白に置き換えると、描画が変わります。
flowchart のノードのデータブロックの値の中の U+2028 は、書かれたまま残します。
対象にする版の一部で、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
swimlane のノードのデータブロックの値の中の U+2028 と U+2029 は、
書かれたまま残します。
対象にするどの版でも、U+2028 と U+2029 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: data-blocks/surrounding-trivia] [test: data blocks: flowchart CRLF]
[test: data blocks: flowchart CR] [test: data blocks: flowchart U+2028]
[test: data blocks: flowchart U+2029]
[test: data blocks: flowchart U+2028 inside a value on one line]
[test: data blocks: flowchart U+2029 inside a value on one line]
[test: data blocks: swimlane U+2028 and U+2029 inside a value on one line]

対象のブロックの中でディレクティブを含まないコメント行は、
書かれた行にテキストのまま残し、その後の最初のテキストの行、
なければ最後のテキストの行に揃えます。
mermaid.js はブロックを読む前にその行を取り除くので、
リテラルや折り畳みのスカラーの中でも同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
コメント行を周りの行に揃えるからです。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
ディレクティブを含むコメント行は、本文のほかの行と同じように動かします。

[fixture: flowchart/data-blocks/comment-text-as-written]
[fixture: data-blocks/indented-comment-line]
[fixture: data-blocks/comment-line-in-a-block-scalar-moved]
[fixture: data-blocks/comment-line-with-a-directive-moved-with-the-block]

入力
([data-blocks/deep-nested-yaml-input.mmd](../tests/fixtures/flowchart/data-blocks/deep-nested-yaml-input.mmd)):

```mmd
flowchart LR
subgraph Group
A@{
        label: Alpha
        custom:
          nested: yes
 }
end
```

出力
([data-blocks/deep-nested-yaml-output.mmd](../tests/fixtures/flowchart/data-blocks/deep-nested-yaml-output.mmd)):

```mmd
flowchart LR
  subgraph Group
    A@{
      label: Alpha
      custom:
        nested: yes
    }
  end
```

### 複数行の値

引用符で囲んだ複数行の文字列は、各行の開始位置を変えません。

[fixture: multi-line-values/markdown-string-kept]

`accDescr { ... }` の本文行は、`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
mermaid.js は説明から行送り後の字下げを除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
テキストがなく、コメントとディレクティブだけのブロックも、
頭にも終わりにも空行を置きません。
subgraph の中でも、行は同じように印字します。
mermaid.js はそのテキストを subgraph のメンバーにも加えます。
それは図の名前でなければ何も描かず、
書いた形か印字する形が図の名前になるテキストは、
空白を書かれたまま残します（詳しくは
[subgraph か flow の中の説明ブロック](./compatibility.ja.md#subgraph-か-flow-の中の説明ブロック)
を参照）。
閉じていないディレクティブの引数が語の文字で始まるときは、次の行にあっても、
ディレクティブはその語の後ろの空白を改行ごと取り込みます。
詳しくは仕様の
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置)
を参照してください。
そのため、後ろに続くものはディレクティブの行に乗り、書かれたまま印字します。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{init: {}` のように、ほかの文字で始まる引数は、
次の U+2028 か U+2029 まで続き、
ディレクティブはその文字を空白として取り込みます。
それがなければ、
テキストの終わりまで続きます（[ディレクティブ](#ディレクティブ)を参照）。
ディレクティブが取るところまでを、書かれたまま印字します。
`%%{x` の行、`b` の行、`}` の行が続くとき、ディレクティブの名前は `x`、
引数は `b` で、`}` はその前の字下げとともにディレクティブの行に乗ります。
ディレクティブの行そのものは、
ブロックのほかのディレクティブの行と同じく印字します。

[fixture: multi-line-values/accdescr-block-subgraph-member-lines-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-blank-line-run-collapsed]
[fixture: multi-line-values/accdescr-block-subgraph-whitespace-line-emptied]
[fixture: multi-line-values/accdescr-block-subgraph-directive-line-aligned]
[fixture:
multi-line-values/accdescr-block-subgraph-two-directives-line-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-edge-blank-lines-dropped]
[fixture: multi-line-values/accdescr-block-subgraph-directive-lines-at-the-ends-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-unclosed-directive-line-before-the-closer-aligned]
[fixture: multi-line-values/accdescr-block-subgraph-directive-line-with-closer]
[fixture: multi-line-values/accdescr-block-subgraph-unclosed-directive-line-at-the-start-aligned]
[fixture: multi-line-values/accdescr-block-unclosed-directive-free-text-argument]
[corpus fixture: flowchart/db-subgraph-member-acc-descr-block-blank-lines]
[corpus fixture: flowchart/db-swimlane-subgraph-member-acc-descr-block-blank-lines]
[fixture: multi-line-values/no-text-blank-lines-at-the-ends-dropped]
[fixture: multi-line-values/swimlane-blank-line-run-collapsed]
[fixture: multi-line-values/swimlane-blank-lines-at-the-start-dropped]
[fixture: multi-line-values/swimlane-blank-lines-at-the-end-dropped]
[fixture: multi-line-values/swimlane-no-text-blank-lines-at-the-ends-dropped]

独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: multi-line-values/accdescr-block-kept]
[fixture: multi-line-values/accdescr-block-closing-brace-aligned]

そうしたブロックのコメントの内容は保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行はブロックを開く行より 1 段深く置きます。
Prettier がブロック内の各行をその深さに置くためで、subgraph の中でも同じです。
mermaid.js はコメント行を字下げごと取り除くので、どの値もそれを持ちません。

[fixture: multi-line-values/accdescr-block-comment-line-in-subgraph-aligned]

テキストが複数行にわたるブロックは、波括弧をそれぞれ単独の行に置きます。
そのため、
波括弧とその行のテキストの間の空白は印字しません（詳しくは
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)を参照）。

[fixture: multi-line-values/accdescr-block-text-starts-on-brace-line]
[fixture: multi-line-values/accdescr-inline-edges-tabs]
[fixture: multi-line-values/accdescr-inline-edges-comment-line]
[fixture: multi-line-values/accdescr-inline-edges-empty-line]
[fixture: multi-line-values/accdescr-inline-edges-semicolon]
[fixture: multi-line-values/accdescr-inline-edges-directive]
[fixture: multi-line-values/accdescr-inline-edges-unclosed-directive]
[fixture: multi-line-values/accdescr-inline-edges-end-of-text]
[fixture: multi-line-values/accdescr-inline-edges-touching]
[test: U+2028 at the inline opening edge of a multiline flowchart description]
[test: U+2029 at the inline opening edge of a multiline flowchart description]
[test: U+2028 at the inline closing edge of a multiline flowchart description]
[test: U+2029 at the inline closing edge of a multiline flowchart description]

複数行のブロックのうち、波括弧を書かれた位置に残し、
テキストが `{` と同じ行から始まるものでは、
波括弧の内側に空白かタブが書かれていれば、空白を 1 つずつ置きます。
空白を重ねてもテキストと波括弧の区切りは変わらず、
余分な空白が誤って残ったように見え、タブの幅はエディターで決まるためです。
波括弧に接したテキストは接したまま残します。
テキストの前にある U+2028 か U+2029 を含む隙間は、空白とタブの隙間と同じに、
空白 1 つに印字します（[行区切り](./sequence.ja.md#行区切り)）。
閉じる波括弧の前にあるものは、書かれたまま残します。

[fixture: multi-line-values/accdescr-block-braces-kept-inside-spacing]
[test: U+2028 before the text of a flowchart description block that keeps its braces]
[test: U+2029 before the text of a flowchart description block that keeps its braces]
[test: U+2028 before the closing brace of a flowchart description block that keeps its braces]
[test: U+2029 before the closing brace of a flowchart description block that keeps its braces]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従い、
注釈類のない空ブロックは、
[アクセシビリティの行](#アクセシビリティの行)に従います。
テキストがなく、コメント行だけを持つブロックは、値を持ちません。
そのコメント行は、`{` のある行より 1 段深く置き、
`}` はその行と同じ段に置きます。
閉じていないブロックの行も `{` のある行より 1 段深く置き、`}` は足しません。
コメントだけの説明ブロックでは、
コメント行をブロックを開く行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロック内の各行をその深さに置くためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
開始の `{` が文と同じ行にある場合に、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。

[fixture: multi-line-values/accdescr-block-comment-only-several-comments]
[fixture: multi-line-values/accdescr-block-comment-only-in-subgraph]

閉じていないブロックは文章の末尾まで続くので、
テキストの後のコメントの行やディレクティブの行もブロックの行で、
`{` のある行より 1 段深く置きます。

[fixture: multi-line-values/accdescr-block-unclosed-comment-and-directive-lines]

入力
([multi-line-values/string-kept-input.mmd](../tests/fixtures/flowchart/multi-line-values/string-kept-input.mmd)):

```mmd
flowchart LR
  A["first line
      second line"]
```

出力
([multi-line-values/string-kept-output.mmd](../tests/fixtures/flowchart/multi-line-values/string-kept-output.mmd)):

```mmd
flowchart LR
  A["first line
      second line"]
```

入力
([multi-line-values/accdescr-block-closing-brace-aligned-input.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-closing-brace-aligned-input.mmd)):

```mmd
flowchart LR
subgraph S
accDescr {
  first line
      second line
      }
A
end
accDescr {   one line   }
accDescr {
  text
%% note
    }
accDescr {
}
```

出力
([multi-line-values/accdescr-block-closing-brace-aligned-output.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-closing-brace-aligned-output.mmd)):

```mmd
flowchart LR
  subgraph S
    accDescr {
      first line
      second line
    }
    A
  end
  accDescr: one line
  accDescr {
    text
    %% note
  }
  accDescr {}
```

入力
([multi-line-values/accdescr-block-comment-only-input.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-comment-only-input.mmd)):

```mmd
flowchart LR
A
accDescr {
%% only a comment
      }
```

出力
([multi-line-values/accdescr-block-comment-only-output.mmd](../tests/fixtures/flowchart/multi-line-values/accdescr-block-comment-only-output.mmd)):

```mmd
flowchart LR
  A
  accDescr {
    %% only a comment
  }
```

### コメント

1 行に置かれたコメントは、周りの文と同じ段に置きます。
コメントはどの文にも属しません。
隣の文と同じ段にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
ヘッダーの前でも同じで、行の先頭に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/only-comment-in-subgraph] [fixture: comments/after-end]
[fixture: comments/tab-indented-and-consecutive]
[fixture: comments/after-frontmatter-before-header]
[fixture: comments/before-header] [fixture: comments/before-end]
[fixture: comments/at-end-of-text]

コメントのテキストは書かれたまま残しますが、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
行末の空白とタブは落とします。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
ほかに文字のないコメント行は、`%% ` を保ちます。
対象にする版の mermaid.js のすべてが、`%%` を名前が `%%` の頂点として読み、
別の図を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: comments/trailing-whitespace-kept]
[fixture: comments/leading-whitespace-kept]
[fixture: comments/statement-text-kept] [fixture: comments/directive-text-kept]
[fixture: comments/line-ending-ignored-semicolon-trailing-whitespace-removed]
[fixture:
multi-line-values/accdescr-block-comment-line-spaces-in-subgraph]

入力
([comments/indented-input.mmd](../tests/fixtures/flowchart/comments/indented-input.mmd)):

```mmd
flowchart LR
%% top comment
A --> B
      %%comment written without a space
  subgraph S
%% inside
    C
  end
```

出力
([comments/indented-output.mmd](../tests/fixtures/flowchart/comments/indented-output.mmd)):

```mmd
flowchart LR
  %% top comment
  A --> B
  %%comment written without a space
  subgraph S
    %% inside
    C
  end
```

入力
([comments/before-end-input.mmd](../tests/fixtures/flowchart/comments/before-end-input.mmd)):

```mmd
flowchart LR
subgraph S
A
%% before end
end
```

出力
([comments/before-end-output.mmd](../tests/fixtures/flowchart/comments/before-end-output.mmd)):

```mmd
flowchart LR
  subgraph S
    A
    %% before end
  end
```

flowchart、agentflow 図、sequence 図、quadrant 図、XY 図では、
`;` が文を区切るので、テキストの末尾の `;` はどの文も表さず、印字しません。
この形は、flowchart 図と swimlane 図では、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
agentflow 図、sequence 図、quadrant 図、XY 図では、
flowchart 図と swimlane 図を前例として、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
U+2028 か U+2029 の後のコメント行が次の行をその行につなぐのは、
字句解析器がコメント行の後にそれらの `;` 以外のものを読むときです。
文があるとき、またはコメント行のすぐ後の行に `;` があるときです。
後者の `;` は、コメント行がつなぐ行に残り、書かれたまま印字します。
`B --> C`、U+2028、`%% c`、改行、`;` は、そのまま印字します。
コメント行の後に空行があるときは、そうせずに、コメント行を自分の行に置きます。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
ディレクティブを後に続くものに数えるのは、`;` を含む行か、
`style` のスタイルのような、書かれたままの値で終わる行の後だけです。
`B --> C`、U+2028、`%% c` の後が `%%{x}%%` の行だけなら、
コメント行は自分の行に移ります。
`;` と空白とコメント行だけが続き、コメント行のすぐ後の行に `;` がないときは、
その `;` とその後のコメント行はテキストではありません。
コメント行の前にあるものは、それらがないものとして印字し、
2 回目の整形も同じ結果になります。
flowchart と swimlane 図でそれだけで最上位に置かれた `;` を除くのは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
agentflow、sequence、quadrant、XY の図には、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
その flowchart と swimlane 図の形を先例として同じ形を与えます。
そのほかの図の種類では、`;` はテキストか、それだけで 1 つの文で、
コメント行の後のどこにあってもテキストとして数えます。
文、U+2028、`%% c`、空行、`;` の行は、state 図と treeView では、
そのまま印字します。
block 図は、そこでコメント行を自分の行に置きます。

[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, an empty line, and a line of a semicolon]
[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, an empty line, and a line of a semicolon, in a header without a semicolon]
[test: flowchart: a statement with one semicolon, U+2028, a directive, a comment, an empty line, and a line of a semicolon]
[test: flowchart: a statement, U+2028, a directive, a comment, an empty line, and a line of a semicolon]
[test: flowchart: a statement with two semicolons, U+2028, a comment, an empty line, and a line of a semicolon]
[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, an empty line, and a semicolon at the first column]
[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, an empty line, and a statement]
[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, and an empty line at the end of the text]
[test: flowchart: a statement, U+2028, a comment, and a line of a semicolon right after it]
[test: flowchart: a statement, U+2028, a comment, an empty line, a line of a semicolon, and a comment line]
[test: flowchart: a statement with two semicolons, U+2028, a directive, a comment, an empty line, a line of a semicolon, and a comment line]
[test: flowchart: a statement, U+2028, a comment, an empty line, a line of a semicolon, an empty line, and a comment line]
[test: flowchart: a statement, U+2028, a comment, an empty line, and two lines of semicolons]
[test: flowchart: a statement, U+2029, a comment, an empty line, and a line of a semicolon]
[test: flowchart: a statement, U+2028, a comment, an empty line, a line of a semicolon, and a statement]
[test: agentflow: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: sequence: a statement, U+2028, a comment, and a line of a semicolon right after it]
[test: sequence: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: sequence: a statement with two semicolons, U+2028, a directive, a comment, an empty line, and a line of a semicolon]
[test: quadrant: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: xychart: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: state: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: block: a statement, U+2028, a comment, an empty line, and a line of a semicolon]
[test: treeview: a title, U+2028, a comment, an empty line, and a line of a semicolon]

### ディレクティブ

1 行に置かれたディレクティブ（`%%{ ... }%%`）は、周りの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: directives/own-line-in-subgraph]
[fixture: directives/several-on-own-line]
[fixture: directives/multi-line-on-own-line]
[fixture: directives/own-line-between-comment-and-empty-line]

同じ印字行の中では、ディレクティブの位置を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
これをブロックコメントとして読みます。
Prettier はブロックコメントを書かれた隙間に残し、
その横の空白を印字します（`x = a/*c*/+b` は `x = a /*c*/ + b;`
と印字されます）。
図のヘッダーの後ろのディレクティブは、ヘッダーの行に残ります。
ヘッダーは YAML の対応表のキーと同じく、閉じる行のないブロックを開き、
Prettier はそのようなキーの後ろのコメントをキーの行に残すからです（`a:   # c`
と、字下げした次の行 `  b: 1` は、`a: # c` と次の行に印字されます）。
ブロックコメントは、ブロックを開く `{` の後ろにあると、
ブロックの中へ移されます（`if (a) {  /*c*/` は、
コメントが中の独立した行に印字されます）。

[fixture: directives/after-header-on-same-line]
[fixture: directives/after-end-on-same-line]
[fixture: directives/after-last-statement-without-line-break]

mermaid.js はテキストを読む前にディレクティブを取り除くので、残る空白は、
ディレクティブの両側の空白を合わせたものです。
隙間は、ディレクティブがないものとして、隙間の通常の規則どおりに印字します。
規則が空白 1 つを置く隙間では、ディレクティブをその空白 2 つの間に置きます。
Prettier は 2 つの演算子の間のブロックコメントを、
同じ形で印字します（`x = a/*c*/+b` は `x = a /*c*/ + b;` になります）。
`A  %%{init: {}}%%  --> B`、`A %%{init: {}}%%--> B`、`A%%{init: {}}%%-->B` は、
どれも `A %%{init: {}}%% --> B` と印字します。
閉じていないディレクティブは後ろの空白を取り込み、
その空白はディレクティブと一緒に印字します。
取り込んだ空白があるときは、次のディレクティブとの間に空白を足しません。
`A %%{wrap:x %%{wrap}%% --> B` は変わりません。
各ディレクティブの横に空白を置く隙間で次のディレクティブに接しているときは、
空白を 1 つ足します。
`A %%{wrap:x%%{wrap}%% --> B` は `A %%{wrap:x %%{wrap}%% --> B` と印字します。
そのほかの場所では、2 つは接したままです。
`click A` と `href` の間では、
隙間の空白 1 つは最初のディレクティブの前に置きます。
呼び出しのかっこの中には、空白を置きません。
`click A %%{wrap:x%%{wrap}%%href "u"` と `click C call m(%%{wrap:x%%{wrap}%%)`
は変わりません。

[fixture: directives/space-after-unclosed-directive-kept]
[fixture: directives/space-added-after-touching-unclosed]
[fixture: directives/touching-unclosed-before-href-kept]
[fixture: directives/touching-unclosed-in-call-kept]

`note for` のような単位や `click A href` の `href` は、
空白をちょうど 1 文字読みます。
ディレクティブの両側に空白 1 つずつを置くと、空白が 2 つ残ります。
mermaid.js は、`click A %%{init: {}}%% href "u"` を、
数えるどの版でも拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
そのため、ディレクティブはその 1 つの空白の後ろに置き、後ろの単位に接します。
`note%%{init: {}}%% for A "t"` は `note %%{init: {}}%%for A "t"` に、
`click A%%{init: {}}%% href "u"` は `click A %%{init: {}}%%href "u"`
と印字します。

`|` の間のリンクのラベルの後ろでは、10.9.8 と 11 系は、
ノードの前の空白を 1 文字までしか読みません。
どちらも `A -->|a| %%{init: {}}%% B` を拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
そのため、`A -->|a|%%{init: {}}%%B` は `A -->|a| %%{init: {}}%%B` と印字します。

[fixture: directives/count-sensitive-click-href]
[fixture: directives/count-sensitive-link-label]
[fixture: directives/whitespace-on-both-sides]
[fixture: directives/whitespace-on-each-side]
[fixture: directives/touching-token]
[fixture: directives/header-keyword-touching]
[fixture: directives/meets-empty-description-block]
[fixture: class/directives/count-sensitive-unit]

規則が空白を置かない隙間では、ディレクティブは両側の単位に接します。
`click C call m( %%{x}%%  )` は `click C call m(%%{x}%%)` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
ディレクティブに空の丸括弧の中のブロックコメントと同じ間隔を与えます。
Prettier は `m( /*x*/  );` を `m(/*x*/);` と印字します。

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

ラベルは、開きの括弧と最初の `|` の内側に空白を置きません。
ラベルを引用符なしで印字するとき、そこのディレクティブは、括弧か `|` に接し、
後ろに空白 1 つを置きます。
Prettier は、開きの括弧の後のブロックコメントを、そう印字します。
`a = [/* c */b]` は `a = [/* c */ b];` に、`f(/* c */b)` は `f(/* c */ b);` に、
`x = { k: /* c */b }` は `x = { k: /* c */ b };` になります。
`A[%%{init: {}}%%T]` は `A[%%{init: {}}%% T]` に、
`A -->|%%{init: {}}%%t| B` は `A -->|%%{init: {}}%% t| B` に、
`subgraph S[%%{init: {}}%%T]` は `subgraph S[%%{init: {}}%% T]` と印字します。
ディレクティブが複数あるときは、空白 1 つずつ離して置きます。
引用符なしで印字する引用符つきのラベルも、同じ規則に従います。
`E[%%{init: {}}%%"c"]` は `E[%%{init: {}}%% c]` と印字します。
mermaid.js はラベルの先頭の空白を捨てるので Db は同じで、
数えるどの版も同じ図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ラベルの前の空白を書かれたとおりに保つ所では、
隙間も書かれたままです（詳しくは [ラベルの内側の空白](#ラベルの内側の空白)
を参照）。
`A -->|%%{init: {}}%%-y| B` は変えません。
引用符つきで印字するラベルは引用符から始まります。
mermaid.js は、`A[%%{init: {}}%% "a]b"]` のような、
ディレクティブと引用符の間の空白を、
数えるどの版でも拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
そのため、ディレクティブは引用符に接し、`A[%%{init: {}}%%"a]b"]` は変えません。

[fixture: directives/quoted-label-directive-touching-quote-kept]
[fixture: directives/shape-label-directive-touching-text-space-added]
[fixture: directives/link-label-directive-touching-text-space-added]
[fixture: directives/subgraph-title-directive-touching-text-space-added]
[fixture: directives/quoted-label-directive-touching-quote-dropped-space-added]
[fixture: directives/swimlane-shape-label-directive-touching-text-space-added]
[fixture: directives/label-starting-apart-directive-touching-kept]

通常の隙間が空白 1 つの所、つまり `accTitle:` と `accDescr:` のコロンの後と、
`direction` とその値の間では、ディレクティブの両側に空白を 1 つずつ置きます。
`accTitle: %%{init: {}}%%T` は `accTitle: %%{init: {}}%% T` に、
`direction %%{init: {}}%%LR` は `direction %%{init: {}}%% LR` と印字します。
ディレクティブのない通常の隙間がコロンの後で空白 1 つなのは、
ほかの 23 の図種がそこに空白 1 つを置くからです。
数え方は [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)
を参照してください。
mermaid.js はディレクティブを取り除くので、
数えるどの版も同じ図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-lines/colon-with-directive-before-the-text]
[fixture: accessibility-lines/swimlane-colon-with-directive-before-the-text]
[fixture: directives/direction-directive-touching-value-space-added]

1 つの隙間のディレクティブどうしは、
それぞれが両側に空白を置く隙間では空白 1 つ離れます。
Prettier は `x = a /*c*//*d*/ + b;` を `x = a /*c*/ /*d*/ + b;` と印字します。
それ以外では、互いに接します。

[fixture: directives/several-in-gap]
[fixture: class/directives/count-sensitive-unit-several-directives]

mermaid.js の行の規則が空白を読む可能性のある隙間では、
ディレクティブの両側に書かれた空白の有無を保ち、
空白の連なりは空白 1 つにします。
[セミコロン](#セミコロン)を参照してください。

[fixture: directives/in-line-rule-stretch]

印字する行の終わりのディレクティブは、前の単位に接している場合も、
前に空白 1 つを置きます。
`A --> B%%{x}%%` は `A --> B %%{x}%%` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの空白を与えます。
Prettier は、行の中で何かの後ろに続くブロックコメントの前に、
空白を 1 つ置くからです（`x = 1;/* c */` は `x = 1; /* c */` と印字されます）。
行の終わりで `;` に接するディレクティブは、接したままにします。
mermaid.js が空白を拒否する所と、空白を読み込んで違う絵を描く所でも、
題のない subgraph の id の後ろのように、接したままにします。
詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照してください。

[fixture: directives/line-end-touching-spaced]
[fixture: directives/line-end-swimlane-touching-spaced]
[fixture: directives/line-end-semicolon-touching-kept]
[fixture: directives/line-end-subgraph-touching-kept]
[fixture: directives/line-end-after-a-closing-on-its-own-line-before-a-semicolon-spaced]
[fixture: directives/line-end-after-a-closing-on-its-own-line-before-a-semicolon-and-a-directive-spaced]

そのようなディレクティブの後ろで行の規則が無視する `;` は落とし、
その場合もディレクティブの前に空白を置きます。
自分の行に移った `end` の後ろでは、`end%%{x}%%;` を `end %%{x}%%` と印字します。

[fixture: directives/line-end-before-ignored-semicolon-spaced] [fixture:
directives/line-end-before-ignored-semicolon-swimlane-spaced]

印字する行の初めのディレクティブは、
後ろの単位との隙間に空白があるかないかを保ち、空白の連続は空白 1 つにします。
前には単位がなく、隙間に固有の規則は要らないからです。
空白とタブの連続は、行のどちらの端でも空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の中の何かの後ろのコメントの前に空白を 1 つ置き（`x = a;   /*c*/` は
`x = a; /*c*/` と印字されます）、
ブロックコメントどうしの間にも 1 つ置く（`x = a   /*c*/   /*d*/` は
`x = a; /*c*/ /*d*/` と印字されます）ためです。
そのためディレクティブの隣の単位は、別のディレクティブでもかまいません。
`A   %%{x}%%   %%{y}%%` は `A %%{x}%% %%{y}%%` と印字し、
`A %%{x}%%%%{y}%%` も同じです（詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)）。
U+2028 か U+2029 を含む連なりも、単位の隣でも別のディレクティブの隣でも、
空白 1 つにします。
Db も描画も同じです。

[fixture: directives/line-edge-whitespace]
[fixture: directives/line-edge-two-directives]
[test: U+2028 between two directives at the end of a flowchart line]
[test: U+2029 between two directives at the end of a flowchart line]
[test: U+2028 between a unit and a directive at the end of a flowchart line]
[test: U+2029 between a unit and a directive at the end of a flowchart line]
[test: U+2028 between a directive and a unit at the start of a flowchart line]
[test: U+2029 between a directive and a unit at the start of a flowchart line]

2 つのものの間の隙間に U+2028 か U+2029 があり、
その文のどれかの行が `;`
のために文をまとめて残す行（[セミコロン](#セミコロン)を参照）のときは、
図の全体を調べます。
ディレクティブを除いて読んで `style` か `classDef` と `#` があるか、
`%%}%%` があれば、隙間は書かれたまま残します。
行ではなく図の全体を調べるのは、
そのような行に何が印字されるかがほかの文で決まるからです。
どちらもない図では、行の規則は何も無視せず、`%%}%%` は何も取り除かないので、
上の決まりで隙間を印字します。
subgraph の見出しと図の見出しの行は、見出しの最後の文字がある行までです。

[test: U+2028 before a directive on a kept flowchart line that a subgraph header follows]
[test: U+2028 before a directive on a kept flowchart line that a subgraph header starts]
[test: U+2028 before an init directive after a percent brace sequence in a statement before on a kept flowchart line]

そのほかの文では、
ディレクティブを除いて読んで `style` か `classDef` と `#` があれば、
文字を残します。
そこで文字を置き換えると、mermaid.js が別々に読む 2 つの区間がつながり、
行の規則がつないだ行の `;` を無視することがあるからです。
この条件は、規則より広くしています。
規則には `:` と `;` も要りますが、整形は行末の `;` を落とすので、
`;` を条件にすると、2 回目の整形で隙間の印字が変わるからです。
文は最初の行から最後の行まで丸ごと読みます。
元の文章が何行かに分けて書いた文は、
中にコメント行がなければ 1 行に印字することがあり、
説明ブロックの本文は `{` の下の行へ移すので、元の 1 行だけを条件にすると、
2 回目の整形で隙間の印字が変わるからです。
`;` の後の文や見出しの下の文のように、別の行に印字される文は読みません。

[test: U+2028 beside a directive between a `:` and a `#` of a flowchart]
[test: U+2028 before a directive in a flowchart statement before one with a `style` and a `#`]
[test: U+2028 before a directive in a flowchart header before a statement with a `style` and a `#`]
[test: U+2028 before a directive in a subgraph header before a statement with a `style` and a `#`]
[test: a flowchart keeps U+2028 and a directive in the gap between a node and an arrow as written]
[test: U+2028 before a directive on a line with a `style` that a directive splits]
[test: U+2028 before a directive in a flowchart statement that the source breaks before its second label]
[test: U+2028 before a directive in a flowchart statement that the source breaks before its arrow]
[test: U+2028 before a directive in a description block of a flowchart]

文の中で、文字より前に `%%}%%` があるときも残します。
mermaid.js はディレクティブを読む前に、
そのような `%%` を行の残りと一緒に取り除きます。
取り除くのは、後ろに文字のある行が続き、
`%%` と改行の間に U+2028 と U+2029 がないときだけなので、文字を置き換えると、
後ろにある init ディレクティブが取り除かれるからです。
後ろに行が続くかどうかは見ません。
整形は `;` だけの行を落とすので、それを条件にすると、
2 回目の整形で隙間の形が変わります。

[test: U+2028 before an init directive on a flowchart line that holds a percent brace sequence]
[test: U+2028 before an init directive behind a percent brace sequence on a flowchart line that a line of semicolons follows]
[test: U+2028 before an init directive that a percent brace sequence follows on a flowchart line]

それ以外では、区間で読み分けるものがないので、上の決まりで隙間を印字します。

[test: U+2028 before a directive in the gap of a flowchart]
[test: U+2029 after a directive in the gap of a flowchart]
[test: U+2028 beside a directive on a `style` line]
[test: U+2028 beside a directive on a `classDef` line]
[test: U+2028 beside a directive on a `linkStyle` line]
[test: U+2028 beside a directive on an `accTitle` line]
[test: a U+2028 after a directive at the start of the accDescr line of a flowchart]

ディレクティブの隙間に行の規則が無視する `;` があれば、
`;` とディレクティブは書かれた順のままにし、
通常の規則の空白を最初のディレクティブの前に置きます。
[セミコロン](#セミコロン)を参照してください。
`A[style:#x] --> B ;%%{init: {}}%% --> C` は、
`A[style:#x] --> B; %%{init: {}}%% --> C` と印字します。
`A[style:#x] --> B %%{init: {}}%% ; --> C` は、
`A[style:#x] --> B %%{init: {}}%%; --> C` と印字します。

[fixture: directives/ignored-semicolon-and-directive-in-gap]

ディレクティブの 2 行目以降がどれも空白かタブの後に `*` で始まるときは、
ブロックコメントの閉じる行と同じく `}%%` だけの行もそう数えて、
規則 1 は形を与えません。
JavaScript はこの行を揃え、CSS は書かれたまま印字するためです。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間) が、
データブロックの形を与えます（[データブロック](#データブロック)を参照）。
行をまとめて動かし、最も浅い行が、
印字した `%%{` の行の 1 段内側に立つようにして、行どうしの深さの差は保ちます。
どの行にも共通する先頭の空白とタブをその段に置き換え、
それより先にあるものは後に続けます。
`}%%` だけの行は `%%{` の行の段に立ち、テキストの後の `}%%` は、
その行と一緒に動きます。
1 段は `tabWidth` 個の空白 (`tabWidth` が 0 なら 1 個) で、
`useTabs` ではタブです。
mermaid.js はこの行から値を読みません。
JSON は文字列の外に `*` を持たず、文字列の中に改行を持たないので、
この行を持つ引数は読めず、`*` の前の空白は読まれるものの一部ではありません。
flowchart では、対象にする版のすべてが、動かしたディレクティブを、
書かれたままのものと同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: directives/directive-star-interior-moved]
[fixture: directives/directive-interior-closer-only-moved]
[fixture: directives/directive-star-interior-moved-inward]
[fixture: directives/directive-star-interior-attached-closer-moved]
[fixture: directives/directive-star-interior-after-argument-moved]
[fixture: directives/directive-star-interior-in-statement-moved]
[fixture: directives/directive-star-interior-zero-width-moved]
[fixture: directives/directive-star-interior-use-tabs-moved]
[fixture: directives/directive-star-interior-tab-margin-moved]
[fixture: directives/directive-star-interior-tab-indented-moved]
[fixture: directives/directive-star-interior-tab-closer-moved]

段は、`%%{` の行がどこにあっても、印字したその行の段です。
複数行の値の後に続く行、見出しの後、別のディレクティブの `}%%` の後、
独自の桁に立つ行でも同じです。

[fixture: directives/directive-star-interior-in-multiline-string-moved]
[fixture: directives/directive-star-interior-after-multiline-label-moved]
[fixture: gitgraph/global-directives/directive-star-interior-after-header-moved]
[fixture: info/global-directives/directive-star-interior-after-title-moved]
[fixture: gitgraph/global-directives/directive-star-interior-after-commit-moved]
[fixture:
cynefin/global-directives/directive-star-interior-in-deeper-line-moved]
[fixture: timeline/directives/directive-star-interior-in-event-column-moved]
[fixture: treemap/directives/directive-star-interior-under-class-def-moved]
[fixture: treemap/directives/directive-star-interior-before-description-moved]
[fixture:
treeview/directives/directive-star-interior-in-description-block-moved]
[fixture: journey/directives/directive-star-interior-before-closing-brace-moved]
[fixture:
eventmodeling/global-directives/directive-star-interior-after-frame-name-moved]
[fixture: mindmap/directives/directive-star-interior-before-node-moved]
[fixture: sequence/directives/directive-star-interior-after-closer-moved]

Gantt の節のコロンを揃えるとき、このディレクティブが複数行に広げる名前の幅は、
印字した最後の行の幅です。

[fixture: gantt/directives/directive-star-interior-in-name-aligned]
[fixture: gantt/directives/directive-star-interior-in-name-before-text-aligned]
[fixture: gantt/directives/directive-star-interior-tab-in-name-aligned]
[fixture: gantt/directives/directive-star-interior-two-in-name-aligned]

[fixture: directives/directive-star-interior-in-style-line-moved]
[fixture: directives/directive-star-interior-in-kept-line-moved]
[fixture: state/directives/directive-star-interior-in-style-line-moved]
[fixture: sequence/directives/directive-star-interior-in-kept-message-moved]
[fixture: directives/directive-star-interior-in-kept-description-block-moved]
[fixture: gantt/directives/directive-star-interior-in-task-data-moved]
[fixture: class/directives/directive-star-interior-in-style-line-moved]

2 行目以降（`}%%` だけの行を除く）に、
空白とタブの直後が `*` でない行が 1 つでもあるときは、行の桁を保ちます。
空の行もこれに当たります。
どの行も `*` で始まるのでない内部の形は、規則 1 が与えるためです。
`}%%` で閉じないときも、桁を保ちます。
U+2028 か U+2029 が引数を終え、その後にテキストが続くときは閉じません。
U+2028 か U+2029 が閉じの `}%%` の直前以外にあるときも桁を保ちます。
そこから始まるテキストが、動かずに残るためです。

[fixture: directives/directive-star-interior-empty-line-kept]
[fixture: directives/directive-interior-not-all-stars-kept]

[fixture: directives/directive-star-interior-unclosed-kept]
[test: U+2028 in a directive whose lines start with `*`]
[test: moves a line of a directive with the U+2029 before its closer]

次の 3 つは書かれたまま印字するので、そこでは何も動きません。
3 つ目は、そのタグ以降のどこかに `=` があるときの、
フロントマターの後のテキストです。

- [隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
- [既定のサイズ上限](./eventmodeling.ja.md#default-size-branches)を超える図
- [フロントマターの中で始まる HTML タグ](./compatibility.ja.md#フロントマターの中で始まる-html-タグ)

treemap や treeView が書かれたまま残す本体は、これに含みません。
mermaid.js はこのディレクティブを丸ごと除いてから本体を読むので、
中の行を動かしても、本体を残す理由には触れません。
そこでも中の行は動きます。

[fixture: error/layout/directive-star-interior-moved]
[fixture: treemap/directives/directive-star-interior-in-kept-body-moved]
[fixture: treeview/directives/directive-star-interior-in-kept-body-moved]

フロントマターの中の同じ文字はディレクティブではないので、動きません。
残すディレクティブを、同じ文字の動くディレクティブと取り違えることもありません。

[fixture: packet/retained-prefix/prefix-directive-star-interior-kept]
[fixture: eventmodeling/default-size-branches/size-over-limit-directive-star-interior-kept]
[fixture: frontmatter-yaml/directive-star-interior-after-tag-kept]
[fixture: frontmatter-yaml/directive-star-interior-in-title-kept]
[fixture: directives/directive-star-interior-same-text-inside-kept-moved]

行の先頭の空白を除けば、ディレクティブの中身は書かれたまま残します。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。

[fixture: directives/compat-malformed-directive-kept]
[fixture: directives/content-kept]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
文を区切っていた `;` は取り除きます。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。

[fixture: flowchart/directives/same-line-as-statements]

入力
([directives/indented-input.mmd](../tests/fixtures/flowchart/directives/indented-input.mmd)):

```mmd
%%{init: {"theme": "dark"}}%%
flowchart LR
%%{init: {"flowchart": {"curve": "basis"}}}%%
A --> B
```

出力
([directives/indented-output.mmd](../tests/fixtures/flowchart/directives/indented-output.mmd)):

```mmd
%%{init: {"theme": "dark"}}%%
flowchart LR
  %%{init: {"flowchart": {"curve": "basis"}}}%%
  A --> B
```

入力
([directives/same-line-as-statements-input.mmd](../tests/fixtures/flowchart/directives/same-line-as-statements-input.mmd)):

```mmd
flowchart LR
  A --> B %%{init: {}}%%
  C; %%{init: {}}%% D
```

出力
([directives/same-line-as-statements-output.mmd](../tests/fixtures/flowchart/directives/same-line-as-statements-output.mmd)):

```mmd
flowchart LR
  A --> B %%{init: {}}%%
  C
  %%{init: {}}%%
  D
```

入力
([directives/touching-token-input.mmd](../tests/fixtures/flowchart/directives/touching-token-input.mmd)):

```mmd
flowchart LR
  A%%{init: {}}%%-->B
```

出力
([directives/touching-token-output.mmd](../tests/fixtures/flowchart/directives/touching-token-output.mmd)):

```mmd
flowchart LR
  A %%{init: {}}%% --> B
```

入力
([directives/whitespace-on-each-side-input.mmd](../tests/fixtures/flowchart/directives/whitespace-on-each-side-input.mmd)):

```mmd
flowchart %%{init: {}}%%LR
A
style A %%{init: {}}%%fill:red
click A %%{init: {}}%%href "u"
B%%{init: {}}%% --> C
```

出力
([directives/whitespace-on-each-side-output.mmd](../tests/fixtures/flowchart/directives/whitespace-on-each-side-output.mmd)):

```mmd
flowchart %%{init: {}}%% LR
  A
  style A %%{init: {}}%% fill: red
  click A %%{init: {}}%%href "u"
  B %%{init: {}}%% --> C
```

閉じていないディレクティブは書かれたまま残します。
その行に乗るテキストも、その行がブロックを開かなければ、書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
ディレクティブはその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`A`、`%%{x`、`B`、`C` は、ノード `A` と `C` になります。
`%%{init: {}` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
ディレクティブはその文字を空白として取り込むので、
その後ろのテキストはディレクティブの行に乗ります。
それがなければ、mermaid.js が読むとおり、引数はテキストの終わりまで続きます。
U+2028 か U+2029 が切るディレクティブは例外で、
その前の空白と行末の空白は
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
のとおりに印字します。

[fixture: directives/compat-unclosed-directive-joins-next-line]
[fixture: directives/unclosed-after-statement-on-same-line]
[fixture: directives/unclosed-takes-the-next-word]
[test: flowchart: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: flowchart: U+2029 after the free-text argument of a directive that is not closed, before two lines]
[fixture: directives/unclosed-word-argument-stops-after-word]

テキストの終わりに届くディレクティブの範囲は、
空白でない最後の文字で終わります（仕様の
[コメント、ディレクティブ、フロントマター](../../spec/docs/ast.ja.md#ディレクティブとフロントマター)）。
そのため、その後の空白はテキストの末尾の空白で、そのとおりに整形します。
テキストは、ディレクティブの後の改行 1 つで終わります。
ディレクティブの直後で終わるテキストにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える改行 1 つを足します。
足した改行を、mermaid.js がディレクティブの一部として読むからです。
空白がテキストの末尾にあるので、例は、`\n` を改行とする文字列で書きます。
`"flowchart LR\nA\n%%{init: {}  \n\n"` は `"flowchart LR\n  A\n  %%{init: {}\n"`
と印字し、
`"flowchart LR\nA\n%%{init: {}"` は `"flowchart LR\n  A\n  %%{init: {}"`
と印字します（fixture `unclosed-trailing-whitespace` と、
`unclosed-at-end-of-text-kept` は
[フォルダー](../tests/fixtures/flowchart/directives)にあります）。

### 方向

flowchart のヘッダーの `TB` は `TD` と印字します。
mermaid.js の文書の例は `TD` を 58 回、`TB` を 4 回書くからです。
`flowchart TB` は `flowchart TD` に、`graph TB` は `graph TD` に、
`flowchart-elk TB` は `flowchart-elk TD` になります。
対象にする版の一部が、`TB` と `TD` で図を違って描くときは、`TB` のまま残します。
そのような版の dagre の配置は、ある subgraph を図から取り出して単独で並べます。
図の向きが `TB` のときは `LR`、そうでないときは `TB` で並べます。
取り出すのは、自分の向きがなく、メンバーがあり、中の頂点か subgraph と、
外のものを結ぶ接続がない subgraph です。
ここで subgraph に自分の向きがないのは、同じ id を持つ subgraph のうち、
`end` の順で最初のものに `direction` の文がないときで、
同じ id の後の subgraph が何を持っていても変わりません。
固定版の mermaid.js は最初のものの向きを取り、
後の subgraph はメンバーを足すだけだからです。
2 つの id が同じかは、mermaid.js が比べるとおり、
各エンティティを置き換えた後の文字列で決めます。
置き換えは[エンティティ](../../spec/docs/common.ja.md#エンティティ)にあります。
HTML のタグの中の `="v"` と `='v'` は、同じとみます。
mermaid.js が HTML の属性の引用符を `'` に書き換えるからです（詳しくは
[HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)）。
タグは本文の全体から探すので、コメント行や後の `-->` のように、
id の外で始まることも閉じることもあります。
したがって、そのような subgraph がある flowchart では、
ヘッダーを書かれたまま残し、ほかは `TD` と印字します。
subgraph がない場合、外と接続でつながる subgraph だけの場合、
自分の向きがある場合、空の場合です。
どれかの subgraph が、何段目かに、
前の subgraph が持っていない自分と同じ id のメンバーを持つときも `TD`
と印字します。
入れ子の subgraph、頂点、`accTitle` の値のような、仕様が数えるメンバーで、
`subgraph I` の中に `A --> I` と書くと `I` がそうなります。
ほかの subgraph がどうであっても同じです。
対象にする版はすべて、そのような図を受け付けないか、
`TB` と `TD` で同じに描くからです。
subgraph のメンバーは仕様が定めるものです（前の subgraph が持つ頂点はその
subgraph のものです。入れ子の subgraph は外側の subgraph のメンバーなので、
その中の頂点は両方の中にあります）。
ただし、仕様の一覧にある `accTitle` や `accDescr` の文の値と `;` は、
図のノードではないので、それだけを持つ subgraph は空として扱います。
`click` が同じ id を挙げても同じです。
ただし、その値が flowchart の頂点か subgraph の id でもあるときは、
subgraph はそれを持つので、空ではありません。
その subgraph 自身の id への接続と、id からの接続は、
その subgraph を外につなぎません。
ラベル、id、コメントにある `subgraph` は subgraph ではありません。
タイトルも引用符もない 1 語の subgraph の名前を、
空白文字 2 つ以上の後に書くと ([subgraph のヘッダー](#subgraph-のヘッダー))、
この決まりでは生成される id になります。
2 つのヘッダーを違って描く版が、そう読むからです。
ほかの対象にする版は、2 つで同じに描きます。
各版の既定の配置と、
配置が 2 つある版ではもう一方の配置で確かめました（詳しくは
[描画に使った配置](./compatibility.ja.md#描画に使った配置)、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ヘッダーのキーワード `graph` は `flowchart` と印字します。
ただし、テキストが `flowchart.defaultRenderer` を `dagre-wrapper` 以外にするか、
`flowchart` を対応表でも `null` でもない値で書くとき、
整形ツールが設定を読み落とし得るときは残します（詳しくは
[ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)）。

[fixture: direction/header-graph-renamed] [fixture:
direction/header-graph-kept-with-renderer]

[fixture: direction/header-tb-without-subgraph]
[fixture: flowchart/direction/header-directive-before-direction-kept]
[fixture: direction/header-graph-tb-without-subgraph]
[fixture: direction/header-tb-subgraph-word-is-no-subgraph]
[fixture: direction/header-tb-with-direction-statement]
[fixture: direction/header-td-kept]
[fixture: direction/header-tb-subgraph-id-written-as-placeholder-kept]
[fixture: direction/header-tb-subgraph-id-attribute-quotes-kept]
[fixture: direction/header-tb-subgraph-id-quotes-in-tag-from-comment-kept]
[fixture: direction/header-tb-subgraph-id-quotes-in-tag-closed-by-arrow-kept]
[fixture: direction/header-tb-subgraph-id-quotes-in-markdown-string-of-two-quotes-kept]
[fixture: direction/header-tb-subgraph-id-quotes-in-string-cut-by-directive-kept]
[fixture: direction/header-tb-subgraph-id-quotes-in-string-cut-by-comment-line-kept]
[fixture: direction/header-tb-subgraph-id-quotes-after-empty-markdown-string-kept]
[fixture: direction/header-tb-subgraph-id-quotes-outside-tag-kept]
[fixture: direction/header-tb-subgraph-id-quotes-outside-tag-nested-kept]
[fixture: direction/header-tb-subgraph-acc-title-of-vertex-id-kept]
[fixture: direction/header-tb-unlinked-subgraph-kept]
[fixture: direction/header-graph-tb-unlinked-subgraph-kept]
[fixture: direction/header-tb-subgraph-linked-out]
[fixture: direction/header-tb-link-to-subgraph-id-kept]
[fixture: direction/header-tb-link-to-nested-subgraph-id]
[fixture: direction/header-tb-link-from-inside-to-subgraph-id-kept]
[fixture: direction/header-tb-link-from-inside-to-spaced-name]
[fixture: direction/header-tb-link-from-inside-to-spaced-titled-name]
[fixture: direction/header-tb-link-from-inside-to-spaced-quoted-name]
[fixture: direction/header-graph-tb-link-from-inside-to-subgraph-id-kept]
[fixture: direction/header-tb-nested-inner-unlinked-kept]
[fixture: direction/header-tb-nested-inner-linked]
[fixture: direction/header-tb-subgraph-own-direction]
[fixture: direction/header-tb-subgraph-holding-its-id-with-direction]
[fixture: direction/header-tb-subgraph-holding-its-id-deeper-with-direction]
[fixture:
direction/header-tb-subgraph-holding-a-vertex-of-its-id-with-direction]
[fixture:
direction/header-tb-subgraph-holding-an-acctitle-of-its-id-with-direction]
[fixture: direction/header-tb-subgraph-holding-its-id-without-direction]
[fixture: direction/header-tb-subgraph-linked-from-inside-to-its-id]
[fixture: direction/header-tb-subgraph-holding-its-id-beside-an-unlinked-one]
[fixture: direction/header-tb-subgraph-holding-its-generated-id]
[fixture: direction/header-tb-subgraph-holding-its-id-as-an-entity]
[fixture: direction/header-tb-entity-value-in-two-spellings-kept]
[fixture: direction/header-elk-tb-subgraph-holding-its-id]
[fixture: direction/header-tb-subgraph-whose-id-an-earlier-one-holds-kept]
[fixture: direction/header-tb-later-subgraph-with-a-direction-kept]
[fixture: direction/header-tb-earlier-subgraph-with-a-direction]
[fixture: direction/header-tb-empty-subgraph]
[fixture: direction/header-tb-subgraph-acc-title-only]
[fixture: direction/header-tb-subgraph-acc-descr-only]
[fixture: direction/header-tb-subgraph-semicolon-only]
[fixture: direction/header-tb-subgraph-acc-title-and-vertex-kept]
[fixture: direction/header-tb-subgraph-acc-title-with-click-id]
[fixture: direction/header-tb-two-subgraphs-linked-to-each-other]
[fixture: direction/header-tb-two-subgraphs-one-unlinked-kept]
[fixture: direction/header-tb-subgraph-member-of-earlier-kept]
[fixture: direction/header-elk-tb-without-subgraph]
[fixture: direction/header-elk-tb-unlinked-subgraph-kept]
[fixture: direction/header-elk-tb-linked-subgraph]
[fixture: direction/header-keyword-renamed]
[fixture: direction/statement-td-with-other-header]
[fixture: direction/statement-values-kept]

方向のない見出し（`flowchart`、`graph`、`flowchart-elk` だけ）は、
`TD` を付けて印字します。
文書の例はどの見出しにも向きを書き、`TD` は 58 回、
`TB` は 4 回です（[規則 3](./printed-form.ja.md#3-綴り)）。
`flowchart` は `flowchart TD` になります。
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表が挙げる場合は、`TD` があるかないかで数える版が違う図を描くので、
その見出しに `TD` を足しません。

[fixture: direction/header-no-direction]
[fixture: direction/header-no-direction-directive]
[fixture: direction/header-graph-no-direction]
[fixture: direction/header-elk-no-direction]
[fixture: direction/header-no-direction-unlinked-subgraph-kept]
[fixture: direction/header-graph-no-direction-unlinked-subgraph-kept]
[fixture: direction/header-no-direction-link-from-inside-to-subgraph-id-kept]
[fixture: direction/header-graph-no-direction-link-from-inside-to-subgraph-id-kept]
[fixture: direction/header-no-direction-subgraph-linked-from-inside-to-its-id]
[fixture: direction/header-elk-no-direction-unlinked-subgraph-kept]

`direction` の文の `TD` は `TB` と印字します。
mermaid.js の文書の例は、この文に `TB` を 3 回書き、`TD` は書かないからです。
`direction TD` は `direction TB` になり、その `TD` を読める対象の版はすべて、
2 つを同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
外とつながらない subgraph の中に、何段目であっても、
(ヘッダーについて上に書いた意味で) 自分の向きがなく、メンバーがあり、
外とつながらない subgraph があるときは、`TD` のまま残します。
テキストが dagre を選ぶとき、つまり図の種類のキー（`flowchart`、
swimlane の図では `swimlane`）の下の `layout` があればそれ、
なければ最上位の `layout` が、`dagre` か、
mermaid.js が登録していない名前のときは、
subgraph が自分の id を持っていても変わりません。
そのとき、12.3.0 がここではそれを違って並べるからです。
対象にする版の一部は、`TD` と `TB` で内側を違って並べます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
この条件では、subgraph の id と、その中の node との接続も、
その subgraph を外につなぐものとして数えます。
`A` を持つ `subgraph I` に対する `A --> I` がその例です。
その `TD` を受け付ける対象の版はすべて、`TB` と同じに描きます。
`TD` を残すのは、外側に向きを与える文だけです。
`end` の順で同じ id の最初の subgraph の、最後の `direction` の文がそれです。
その文が行の途中の `%%` で始まるときは、行を分けるとコメントになるので、
その前の `%%` で始まらない最後の文の `TD` も残します。
外側の subgraph のほかの `TD` は `TB` と印字します。
その `TD` を読める対象の版はすべて、2 つを同じに描くからです。
タイトルも引用符もない 1 語の subgraph の名前を、
空白文字 2 つ以上の後に書くと ([subgraph のヘッダー](#subgraph-のヘッダー))、
対象にする版の一部では生成される id で、12.x では名前そのものが id です。
そのため、生成される id で上の条件が成り立つか、
テキストが dagre を選んでいて名前そのものの id で成り立てば、
`TD` のまま残します。
`subgraph P` が `subgraph  S` と `direction TD` を持ち、
後に `subGraph0 --> Z` があるとき、
この接続が `P` を外につなぐのは id が生成される場合だけなので、
`TD` を残すのはテキストが dagre を選ぶときだけです。
そのとき 12.x は、`TD` があると `S` を違って並べます。
整形ツールが設定を読み落とすかもしれないテキスト（読み込めない frontmatter、
または `%%}%%` を含む行）は、dagre を選ぶものとして扱います。
ほかの値は、書かれたまま残します。

[fixture: direction/statement-td-holding-spaced-titled-name-linked-by-name]
[fixture: direction/statement-td-holding-spaced-quoted-name-linked-by-name]
[fixture: direction/statement-td-holding-subgraph-linked-to-its-id]
[fixture: direction/statement-td-holding-spaced-name-generated-id-edge-kept]
[fixture: direction/statement-td-holding-spaced-name-linked-inside-kept]
[fixture: direction/statement-td-printed-tb]
[fixture: direction/swimlane-statement-td-printed-tb]
[fixture: direction/statement-td-holding-empty-subgraph]
[fixture: direction/statement-td-after-text-td]
[fixture: direction/statement-td-holding-spaced-name-generated-id-edge-without-dagre]
[fixture: direction/statement-td-holding-spaced-name-linked-inside-without-dagre]
[fixture: direction/swimlane-statement-td-kept-holding-subgraph-inside-one-with-its-id-with-swimlane-dagre]
[fixture: direction/swimlane-statement-td-printed-tb-holding-subgraph-inside-one-with-its-id-with-flowchart-dagre]

入力
([direction/statement-td-printed-tb-input.mmd](../tests/fixtures/flowchart/direction/statement-td-printed-tb-input.mmd)):

```mmd
flowchart TD
  subgraph S
    direction TD
    A
  end
```

出力
([direction/statement-td-printed-tb-output.mmd](../tests/fixtures/flowchart/direction/statement-td-printed-tb-output.mmd)):

```mmd
flowchart TD
  subgraph S
    direction TB
    A
  end
```

swimlane 図のヘッダーでは、agentflow 図のヘッダーと同じく、
`TD` を `TB` と印字します（[ヘッダー](./agentflow.ja.md#header)を参照）。
どちらの図種も、
対象にするどの版でも `TD` と `TB` を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ヘッダーに続くディレクティブの後にある `TD` も、`TB` と印字します。
`swimlane-beta%%{init: {}}%% TD` は `swimlane-beta %%{init: {}}%% TB`
になります。

[fixture: direction/swimlane-header-td-one-form]
[fixture: direction/swimlane-header-td-one-form-after-directive]
[fixture: direction/statement-td-kept-holding-subgraph]
[fixture: direction/swimlane-statement-td-kept-holding-subgraph]
[fixture: direction/statement-td-holding-subgraph-with-direction]
[fixture: direction/statement-td-holding-linked-subgraph]
[fixture: direction/statement-td-kept-holding-deeper-subgraph]
[fixture: direction/statement-td-in-linked-subgraph]
[fixture: direction/swimlane-statement-td-kept-over-a-percent-direction-that-gives-none]
[fixture: direction/statement-td-kept-holding-subgraph-with-a-later-direction]
[fixture:
direction/swimlane-statement-td-kept-holding-subgraph-with-a-later-direction]
[fixture: direction/statement-td-kept-holding-subgraph-without-direction-twice]
[fixture: direction/statement-td-holding-subgraph-with-an-earlier-direction]
[fixture: direction/statement-td-kept-holding-subgraph-empty-first]
[fixture: direction/statement-td-kept-holding-subgraph-first-outside]
[fixture: direction/statement-td-kept-holding-subgraph-inside-one-with-its-id]
[fixture: direction/statement-td-before-another-in-the-outer-subgraph]
[fixture: direction/statement-td-after-another-kept]
[fixture: direction/statement-td-in-a-later-subgraph-with-the-outer-id]
[fixture: direction/statement-td-in-both-subgraphs-with-the-outer-id] [fixture:
direction/swimlane-statement-td-before-another-in-the-outer-subgraph]
[fixture: direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-without-dagre]
[fixture: direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-with-an-unloaded-frontmatter]
[fixture: direction/statement-td-kept-holding-subgraph-inside-one-with-its-id-with-a-removed-line]

`direction` の文では、mermaid.js は `direction` の前と値の後を、
ラベルや文字列を含みうるテキストとして読み、値の後の `;` はそのテキストに属し、
区切りではありません。
テキストの中の空白とタブの連なりは、
空白 1 つで印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
それと `direction` の間、`direction` と値の間の空白は、空白 1 つにします。
`direction` は取る値の前に置くキーワードなので、空白とタブについてのこの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
「取るものの前に置くキーワード」の行で与えます。
`A[direction TB]` のような行も `direction` の文で、頂点も接続も読まれず、
そのように、その段の字下げで印字します。

[fixture: direction/statement-holds-text-collapsed]

ヘッダーの方向は、記号がキーワードに接していても空白 1 つの後に置きます。
`graph>` は `graph LR` と印字します。
ヘッダーは取る方向の前に置くキーワードなので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その間の空白とタブを空白 1 つにします。
その間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
方向の前にある U+2028 と U+2029 は、
空白 1 つに印字します（[行区切り](./sequence.ja.md#行区切り)）。

[fixture: direction/header-symbol-touching-spaced]
[fixture: direction/header-symbol-beside-directive]
[test: U+2029 between the graph keyword and its direction]
[test: flowchart: U+2028 between the header and its direction]

記号の向きは、それが表す語で印字します。
mermaid.js はどちらも同じに読みます。
`<` は `RL`、`>` は `LR`、`^` は `BT`、`v` は `TB` で、
flowchart の `v` は上のとおり `TD` になります。
文書の例は語だけを書いています（[規則 3](./printed-form.ja.md#3-綴り)）。

[fixture: direction/header-symbol-caret] [fixture: direction/header-symbol-v]
[fixture: direction/header-symbol-v-unlinked-subgraph]
[fixture: direction/swimlane-header-symbol]

### subgraph のヘッダー

タイトルの括弧の内側の空白は、ノードのラベルと同じように、
落とします（[ラベルの内側の空白](#ラベルの内側の空白)を参照）。
`subgraph S[ T ]` は `subgraph S[T]` に、
`subgraph S["x" ]` は `subgraph S["x"]` になります。
mermaid.js は、どちらの書き方も同じ subgraph として読みます。
タイトルが別に読まれる所には、ラベルと同じ規則で空白を 1 つ残します。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
`[ /x/ ]` や `[ \x\ ]` はそのままです。
`[/x/]` は拒否されるからです。

[fixture: subgraph-header/title-padding-dropped]
[fixture: subgraph-header/title-interior-whitespace-dropped]

括弧の中の改行は、[複数行の文](#複数行の文)のとおり、
横の空白と一緒に落とします。
そこのコメント行はヘッダーの行として残り、その前後の改行の前の空白は、
どの行末でもそうであるように落ち、その後の括弧は最初の行の深さに置きます。
コメント行の横の改行が残る理由は、
[ラベルの内側の空白](#ラベルの内側の空白)のとおりです。

[fixture: subgraph-header/title-padding-beside-line-break]

`]` の前の U+2028 と U+2029 は空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
タイトルの中にあるものは残り、継続行の先頭にあるものは字下げとして読まれます。

[test: U+2028 in the title of a flowchart subgraph header]
[test: U+2029 in the title of a flowchart subgraph header]

行の規則が読むかもしれない行では、
`style:` の後のタイトルの `[` の後の空白が残ります。
`subgraph style:[ #x; ]` は `subgraph style:[ #x;]` になり、
`subgraph a: [ #x; ]` は、
`:` の前に `style` がないので `subgraph a:[#x;]` になります。
`:` と後ろの `#` の間に空白があるかどうかで、
行の規則が `;` を無視するかどうかが決まります。
詳しくは [セミコロン](#セミコロン) を参照してください。

[fixture: subgraph-header/title-padding-on-line-rule-line]

タイトルの `[` は subgraph の名前に接します。
`subgraph S [t]` は `subgraph S[t]` になります。
名前が 1 語でも、複数の語でも、文字列でも、markdown 文字列でも同じです。
タイトルの `[` は、添字が式に付くのと同じように名前に付くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについては隙間を置きません。
Prettier は `x [ 0 ];` を `x[0];` と印字します。

[fixture: subgraph-header/title-whitespace-before-dropped]
[fixture: subgraph-header/title-touches-name]
[fixture: subgraph-header/title-touches-name-kinds]

タイトルのすぐ前にある、行の規則が無視する `;` は、
行の中でその前にディレクティブがなく、行の中でその後に U+2028 も U+2029 もなく、
それを取り除いても規則が行の別の `;` を無視しないときに落とします。
mermaid.js は行を読む前にこの `;` を取り除くので、
`subgraph style:#x ; [T]` は `subgraph style:#x[T]` と印字します。
`[T]` の前の空白と `;` は、名前とタイトルが切れているように見せますが、
タイトルはその名前のものです。
[mindmap](./mindmap.ja.md#ノードのテキスト)
と同じ扱いです（[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)）。

[fixture: subgraph-header/title-after-ignored-semicolon]
[fixture: subgraph-header/title-after-ignored-semicolon-after-directive-kept]
[test: U+2028 between an ignored `;` and the title of a subgraph]
[test: U+2028 between a subgraph title and its bracket after an ignored `;`]
[test: U+2028 within the text of a subgraph title after an ignored `;`]

mermaid.js はどちらの形も同じに読むので、形を強いるものはありません。
ノードのラベルの `[` は id に接します（`A[t]`）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにこの形を与えます。
タイトルの `[` は、添字の `[` と同じく名前に付くからです。
Prettier は `x [ 0 ];` を `x[0];` と印字し、
規則 1 は `subgraph S [t]` を `subgraph S[t]` と印字する例を挙げています。
隙間が、`:` と `#` の間にあり、`:` の前に `style` か `classDef` があり、
`#` の後ろに `;` がある行にあるとき（`subgraph style: [#x;]`）、
その隙間は空白があるかないかを保ちます（[セミコロン](#セミコロン)と同じです）。
`subgraph a: [#x;]` と `subgraph style: [#x]` にはその `;` がないので、
接します。

[fixture: subgraph-header/title-after-colon-before-hash]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: subgraph-header/title-beside-directive]
[fixture: subgraph-header/title-beside-directive-runs]

隙間の U+2028 と U+2029 は、空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 between a subgraph name and its title]
[test: U+2029 and spaces between a subgraph name and its title]

タイトルの後ろの空の説明ブロックは、これまでどおり本体の最初の文になります。

[fixture: subgraph-header/title-before-empty-description-block]

タイトルなしで書かれた 1 語の名前は、その後の空白を保ちます。
mermaid.js はその空白を名前の一部として読みます。
`subgraph S` の id は `S` で、`subgraph S ` の id は生成されます。
mermaid.js は、名前のテキストに空白がないときだけ名前を id にするためです。
`subgraph S1 S2` や `subgraph "o p"` のように複数の語からなる名前は、
後ろに空白があってもなくても id が生成されるため、行末の空白を除きます。
ただし、名前をブロック、保持する `;`、
または同じ行のディレクティブから区切る空白は残します。
Prettier は、行末に空白とタブを残しません。
複数の語からなる subgraph の名前は、
後ろの空白の有無によらず id が生成されるので、行末の空白とタブを除く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
その空白は、あるかどうかを保ち、連続は空白 1 つにします。
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
を参照してください。
ディレクティブの前の空白とタブの連続を空白 1 つにするのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の中の何かの後ろのコメントの前に、
書かれた空白によらず空白を 1 つ置くためです（`x = a;   /*c*/` は `x = a; /*c*/`
と印字されます）。
ディレクティブの後の空白によって、
mermaid.js がディレクティブを名前の一部として読む場合も、
空白があるかどうかを保ちます。
markdown 文字列や swimlane 図でも同じで、
名前の中の連続は mermaid.js が描くため残しますが、
名前の末尾の空白は幅にかかわらず同じに描かれます。
``subgraph "`o p`"   %%{init: {}}%%`` は、
``subgraph "`o p`" %%{init: {}}%%`` と印字します。
対象にするどの版も、長い markdown の名前を、
連なりのある形とない形で違う形に描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`end` で終わる名前が取り込む次の行の字下げは、この空白には当たりません（後述）。

[fixture: subgraph-header/name-several-words-directive-run-collapsed]
[fixture: subgraph-header/name-several-words-directive-tab-run-collapsed]
[fixture: subgraph-header/name-markdown-directive-run-collapsed]
[fixture: subgraph-header/name-swimlane-directive-run-collapsed]
[fixture: subgraph-header/name-swimlane-quoted-directive-run-collapsed]
[fixture: subgraph-header/name-swimlane-before-block-run-collapsed]
[fixture: subgraph-header/name-several-words-directive-trailing-dropped]
[fixture: subgraph-header/name-several-words-two-directives-run-collapsed]
[fixture: subgraph-header/name-trailing-run-collapsed]
[fixture: subgraph-header/name-trailing-whitespace-kept]
[fixture: subgraph-header/name-quoted-trailing-whitespace-kept]
[fixture: subgraph-header/name-several-words-trailing-dropped]
[fixture: subgraph-header/name-several-words-before-block-kept]
[fixture: subgraph-header/name-whitespace-before-directive-kept]
[fixture: subgraph-header/name-whitespace-after-directive-kept]
[fixture: subgraph-header/long-markdown-title-runs-kept]

複数の語からなる名前が行の規則の無視する `;` 1 つで終わり、
行の後ろに空白とタブしかないときは、`;` を、その空白とタブ、
手前の空白とタブと一緒に除きます。
空白がなければ名前は `;` の手前で終わるためで、
`subgraph style:#x y ;  ` は `subgraph style:#x y` と印字します。
ディレクティブが続くときは残します。
`A-->click;subgraph style:#x y ;` のように、
文をまとめて保つ行（[1 行に 1 文](#1-行に-1-文)を参照）でも残します。

[fixture: subgraph-header/name-several-words-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-several-words-blanks-around-ignored-semicolon-dropped]
[fixture: subgraph-header/name-several-words-tab-after-ignored-semicolon-dropped]
[fixture: subgraph-header/name-quoted-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-markdown-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-swimlane-ignored-semicolon-and-blanks-dropped]
[fixture: subgraph-header/name-several-words-ignored-semicolon-before-directive-kept]
[fixture: subgraph-header/name-several-words-ignored-semicolon-on-a-kept-line-kept]

タイトルのない名前の後ろに `;` が 2 つ以上あり、その間が空白、タブ、
ディレクティブだけで、行の規則が最後の `;` を無視し、
行でその後ろに文があるときは、行を分けず、`;` をすべて残します。
最初の `;` はヘッダーを終わらせていて、最後の `;` がないと、
規則はその手前の `;` を無視するためです。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` が 2 つの 1 語の名前では、それが名前を終わらせる `;` です。
`A["style:#p"];subgraph S;;B` の id は `S` で、
`;` が 1 つなら `subGraph0` になります。
後ろに文がないときは、まとめて落とし、ヘッダーで行が終わります。
`A["style:#p"];subgraph S;;` は、
`;` のない `subgraph S` を自分の行に印字します。
1 語の名前の後で、2 つの `;` の間にディレクティブがあるときは、
前の `;` が残るので、行は変わりません。
`A["style:#p"];subgraph S;%%{init: {}}%%;` がその例です。

[fixture: subgraph-header/name-two-semicolons-and-blanks-kept]
[fixture: subgraph-header/name-blank-between-two-semicolons-kept]
[fixture: subgraph-header/name-directive-between-two-semicolons-kept]
[fixture: subgraph-header/name-several-words-two-semicolons-and-blanks-kept]
[fixture: subgraph-header/name-tab-between-two-semicolons-kept]
[fixture: subgraph-header/name-three-semicolons-and-blanks-dropped]
[fixture: subgraph-header/name-two-semicolons-and-tab-dropped]
[fixture: semicolons/run-before-subgraph-line-end-dropped]

タイトルのない 1 語の名前が、行の規則の無視する `;` 1 つで終わるときは、
その `;` は読まれないので、
後ろの空白とタブも名前を終わらせます（[セミコロン](#セミコロン)を参照）。
`subgraph style:#x; ` の id は生成され、
`subgraph style:#x;` の id は `style:#x` です。
行のその後ろにほかに何もないときは、その空白に空白を 1 つ残し、
`;` は文の終わりの `;` と同じように落とします。
文をまとめて保つ行（[1 行に 1 文](#1-行に-1-文)を参照）では、
`;` は空白の前に残します。
`;` の後ろにディレクティブが続く行でも `;` を残します。
`;` と最後のディレクティブの間に空白かタブがあるときは、
それを空白 1 つにして印字すれば名前が終わるので、
最後のディレクティブの後ろの空白とタブは落とします。
`subgraph style:#x;  %%{init: {}}%% ` は `subgraph style:#x; %%{init: {}}%%`
と印字します。
間に空白もタブもないときは、
最後のディレクティブの後ろの空白とタブを空白 1 つにします。

[fixture: subgraph-header/name-whitespace-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-tab-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-blank-before-ignored-semicolon-kept]
[fixture: subgraph-header/name-ignored-semicolon-before-comment-line-kept]
[fixture: subgraph-header/name-ignored-semicolon-before-directive-line-kept]
[fixture: subgraph-header/name-ignored-semicolon-before-empty-line-kept]
[fixture: subgraph-header/name-ignored-semicolon-before-empty-description-block-kept]
[fixture: subgraph-header/name-directive-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-blank-between-ignored-semicolon-and-directive-kept]
[fixture: subgraph-header/name-blank-between-directives-after-ignored-semicolon-kept]
[fixture: subgraph-header/name-ignored-semicolon-swimlane-kept]
[fixture: subgraph-header/name-ignored-semicolon-on-joined-line-kept]
[fixture: subgraph-header/name-ignored-semicolon-on-accessibility-line-kept]

ヘッダーと同じ行に書かれた空の説明ブロックの周りの空白も同じです。
ブロックの前、ブロックの間、
最後のブロックと mermaid.js が読む `;` の間の空白がそうで、
`subgraph "S"accDescr {} accDescr {}` と、
`subgraph "U"accDescr {} ;` がその例です。

[fixture: subgraph-header/whitespace-before-first-block-kept]

ブロックは何のトークンも読まれず、その空白が名前の後に続くとみなされ、
subgraph の id は `subGraph0` になり、空白がなければ `S` になります。
id が見えるのは、文がそれを挙げるときです。
`click S href "u"` が後にあるとき、最初のブロックの前、ブロックの間、
最後のブロックと `;` の間に空白がない形は、
クラスタに `clickable` の class が付きます。
空白がある形には付きません。
これは対象にするどの版でも、各版が既定で使うレイアウトで起こり、
既定が ELK の版では `dagre` でも起こります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)と
[描画に使った配置](./compatibility.ja.md#描画に使った配置)を参照してください。
ELK の配置を選ぶ、対象にする版の一部のヘッダー `flowchart-elk` では、
2 つの形は subgraph の id だけが違います。
id を挙げる文がなければ、2 つの形の違いはその id だけです。
空白があることは残し、最初のブロックの前、ブロックの間、`;` の前の空白の連続は、
それを保つ最小の空白 1 つにします。

[fixture: subgraph-header/runs-between-blocks-become-one]

その空白の中の U+2028 と U+2029 は、
[セミコロン](#セミコロン)が残すところで残します。
`subgraph "style:#x"accDescr {}`、U+2028、`;end` は U+2028 を残し、
`end` を独立した行に置きます。
空白にすると、subgraph の id が変わります。

[test: U+2028 before the `;` after an empty description block that touches a subgraph name holding `style:#`, in a flowchart]
[test: U+2029 before the `;` and a directive after an empty description block that touches a subgraph name holding `style:#`, in a swimlane diagram]
[test: U+2028 between two empty description blocks that touch a subgraph name holding `style:#`, in a flowchart]

最後のブロックの後の空白に改行が続くときは、改行として読まれ、
次の場合を除いて数えません。

[fixture: subgraph-header/whitespace-after-last-block-dropped]

10.9.8 は、その空白を名前の末尾として読みます。
名前と改行の間に、ブロックのほかに何もないときは、
タイトルのない 1 語の名前が生成された id になります。
生成される id は、`subGraph` に、
その subgraph より前に終わる subgraph の数を続けたものです。
`subgraph "S"accDescr {}` の後に空白があると `subGraph0`、
空白がなければ `S` です。
10.9.8 にない `swimlane-beta` は対象外です。
ディレクティブと、行の規則が無視する `;` は、そこにあるものとして数えません。

整形すると id が変わりうる行は、この行と、
名前の前に空白文字が 2 つ以上ある行 (後述) です。
これらの行は、図全体で 1 度、まとめて決めます。
ほかの文が、いずれかの行の名前か、`subGraph` に数字だけが続く id を挙げるか、
いずれかの行の名前自体がその形のときは、これらのヘッダーを書かれたまま残します。
flowchart では、いずれかの行の名前が、
`constructor` や `hasOwnProperty` のような、
JavaScript のどのオブジェクトも持つプロパティの名前であるときも、
書かれたまま残します。
その名前が id になると、対象にする版の一部は図を描けないからです。
swimlane を描く版は、その id でも同じ図を描きます。
id を挙げるのは、頂点、辺の id、`style`、`class`、`click`、`:::`、`@{ }`、
ほかの subgraph の名前で、書かれた位置は問いません。
subgraph の中のアクセシビリティ文の値も、その subgraph のメンバーになるので、
id を挙げます。
`subgraph T` の中に `accDescr: subGraph0` があるとき、
先にある `subgraph  S` を `subgraph S` にすると、
対象にする版の中には図を拒否する版と、違う図を描く版があります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これらのどれにも当たらなければ、すべて整形します。
この決まりは、図がどの id を挙げるかを読み、
mermaid.js が文を取る順は読みません。
そのため、subgraph より前の `click` だけが id を挙げる行のように、
整形しても同じに描ける行の一部も残します。
行ごとに決めないのは、1 行だけを整形すると、
2 つの subgraph が同じ id になりうるからです。

[fixture: subgraph-header/blanks-after-block-click-kept]
[fixture: subgraph-header/blanks-after-block-class-kept]
[fixture: subgraph-header/blanks-after-block-vertex-kept]
[fixture: subgraph-header/blanks-after-block-style-kept]
[fixture: subgraph-header/blanks-after-block-same-name-kept]
[fixture: subgraph-header/blanks-after-block-generated-id-kept]
[fixture: subgraph-header/blanks-after-block-two-blocks-kept]
[fixture: subgraph-header/blanks-after-block-graph-kept]
[fixture: subgraph-header/blanks-after-block-member-semicolon-kept]
[fixture: subgraph-header/blanks-after-block-elk-vertex-kept]
[fixture: subgraph-header/blanks-after-block-directive-kept]
[fixture: subgraph-header/blanks-after-block-ignored-semicolon-kept]
[fixture: subgraph-header/blanks-after-block-click-before-kept]
[fixture: subgraph-header/blanks-after-block-two-headers-kept]
[fixture: subgraph-header/blanks-after-block-generated-name-kept]
[fixture: subgraph-header/blanks-after-block-and-before-name-kept]
[fixture: subgraph-header/name-leading-space-generated-id-edge-kept]
[fixture: subgraph-header/name-leading-space-generated-id-inline-class-kept]
[fixture: subgraph-header/name-leading-space-generated-id-vertex-data-kept]
[fixture: subgraph-header/name-leading-space-generated-id-description-kept]
[fixture: subgraph-header/blanks-after-block-and-before-name-dropped]
[fixture: subgraph-header/blanks-after-block-swimlane-dropped]
[fixture: subgraph-header/blanks-after-block-two-words-dropped]
[fixture: subgraph-header/blanks-after-block-object-property-kept]
[fixture: subgraph-header/name-leading-space-object-property-kept]
[fixture: subgraph-header/name-leading-space-object-property-nested-kept]
[fixture: subgraph-header/name-leading-space-object-property-swimlane-collapsed]
[test: blanks after the blocks of a subgraph line that a click names]

`style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;` では、
行の規則が最後の `;` を無視するので、その前の空白は行末の空白に数えます。
上の決まりでヘッダーを残すときは、スタイルの並びの中の空白も残します。
`fill:` の後に空白を入れると、mermaid.js は `;` を読むようになります。
そのとき `;` の前に空白を残すと、
対象にする版の一部で id が `S` から `subGraph0` に変わります。
その空白を除くと、
行末の空白を名前に含める版で id が `subGraph0` から `S` に変わります。
すると、後の `click S href "u"` でクラスタに `clickable` の class が付きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: subgraph-header/ignored-semicolon-after-block-description]
[fixture: subgraph-header/ignored-semicolon-after-block-title]
[fixture: subgraph-header/ignored-semicolon-after-block-click]

その `;` の後に空白があるヘッダーも同じです。
`;` を読むと、10.9.8 が名前に含めて読む空白より前でヘッダーが終わり、
id が変わります。
行が `accDescr {};` と空白で終わり、subgraph が名指されているときは、
ヘッダーを書かれたまま残します。
`fill:` の後に空白を入れると mermaid.js がその `;` を読むようになる場合は、
スタイルの並びの中の空白も残します。
同じ行の手前にラベル `style:#x` がある場合のように、
どちらでも mermaid.js がその `;` を無視するときは、並びに空白を入れます。

[fixture: subgraph-header/ignored-semicolon-before-blanks]
[fixture: subgraph-header/ignored-semicolon-before-blanks-click]
[fixture: subgraph-header/ignored-semicolon-before-tab-click]
[fixture: subgraph-header/ignored-semicolon-before-blanks-label]

ヘッダーの行が、名前の末尾から最初の `;` までに、
ブロックを除いて空白を持たないときは、名前だけが読まれます。
その `;` のためにブロックをヘッダーに残す場合（後述）を除き、
[1 行に 1 文](#1-行に-1-文)が文を印字するのと同じく、
ブロックをそれぞれ独立した行に印字します。
`subgraph "S"accDescr {}` は、`subgraph S` と、
次の行の `accDescr {}` になります。
ここでも、改行だけが後に続く空白は、同じ場合を除いて数えません。

[fixture: subgraph-header/blocks-touching-name-on-lines-of-their-own]
[fixture: subgraph-header/blocks-touching-name-swimlane]

そのようなブロックや、タイトルの行でタイトルに続くブロックの後の `;` は、
その行の後ろがディレクティブと `end` だけのとき、
ディレクティブの前でも印字しません。
mermaid.js がその `;` を読むときは、`;` はヘッダーを終えるもので、
独立した行に置いたブロックの後では subgraph の文になります。
`subgraph "S"accDescr {};%%{x}%%` は、`subgraph S` と、
次の行の `accDescr {} %%{x}%%` になります。
`subgraph S[t]accDescr {};%%{x}%%` も、`subgraph S[t]` と、
次の行の `accDescr {} %%{x}%%` になります。
行の規則がその `;` を無視するときは、
`end` が独立した行に移ると `;` が行の末尾になるので、
`;` は行を保つ理由にもなりません。
`subgraph "style:#x"accDescr {};accDescr {};end` と
`subgraph S["style:#x"]accDescr {};accDescr {};end` は、
どちらも 4 行に印字します。

[fixture: subgraph-header/blocks-touching-name-semicolon-dropped]
[fixture: subgraph-header/title-block-semicolon-dropped]
[fixture: subgraph-header/title-blocks-semicolon-ignored-dropped]
[fixture: subgraph-header/blocks-touching-name-swimlane]
[test: U+2028 between the `;` and a directive after an empty description block that touches a subgraph name, in a flowchart]
[test: U+2028 after the `;` and a directive after an empty description block that touches a subgraph name, in a flowchart]

ヘッダーを終える `;` が空の説明ブロックの末尾の行に残り、ブロックを移すと、
`;` のメンバーのない図で、その `;` が subgraph のメンバーになるときは、
ヘッダーとブロックを分けません。
`subgraph "S"accDescr {` の次の行に `};B;%%x` があるとき、`%%x` は頂点なので、
2 行目の文をまとめて残します。
`accDescr` の前で改行すると、そこでヘッダーが終わり、
`}` の後の `;` が subgraph のメンバーになります。
対象にする版の一部は、この形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: subgraph-header/multiline-block-before-kept-statement]

ブロックを移しても、どの subgraph のメンバーも変わらないときは、
ブロックを独立した行に置きます。
mermaid.js は、subgraph のメンバーから、自身の id と、
先に閉じた subgraph が持つメンバーを外します。
先に閉じた subgraph は、自身の id をメンバーに持ちません。
id が `;` の subgraph がない図では、書かれた図の、
この subgraph かほかの subgraph に、すでに `;` のメンバーがあるときも、
ブロックを独立した行に置きます。
id が `;` の subgraph がある図で、メンバーが変わるときは、
ブロックをヘッダーに残します。
上の `S` の後に `;` を持つ `subgraph T` があると、
mermaid.js は `;` を `T` ではなく `S` に載せるようになるためです。

[fixture: subgraph-header/multiline-block-after-closed-member-semicolon]
[fixture: subgraph-header/multiline-block-after-earlier-member-semicolon-first]
[fixture: subgraph-header/multiline-block-own-id-semicolon-first]
[fixture: subgraph-header/multiline-block-after-own-id-of-earlier-subgraph]
[fixture: subgraph-header/multiline-block-before-generated-nested-member]
[fixture: subgraph-header/multiline-block-before-later-statement-semicolon]
[fixture: subgraph-header/multiline-block-before-later-member-semicolon]
[fixture: subgraph-header/multiline-block-before-later-member-semicolon-beside-its-id-kept]

名前やタイトルが複数行にわたっても、最初のブロックが始まる行から、
最後のブロックが終わる行までを残します。
そのような名前やタイトルの、より前の行で `subgraph` の前にある文は、
ほかの所と同じように行を分けます。
`X;Y;subgraph S["a` の次の行が `b"]accDescr {};%%x` のときは、
`X` と `Y` をそれぞれ別の行に印字します。
名前やタイトルが 1 行で、
その行の `subgraph` の前で外側の subgraph のブロックが終わるときは、
`};subgraph S["x"]accDescr {` のように、そのブロックもヘッダーと一緒に残します。

[fixture: subgraph-header/multiline-title-before-kept-block]
[fixture: subgraph-header/nested-multiline-title-before-kept-block]
[fixture: subgraph-header/multiline-name-before-kept-block]
[fixture: subgraph-header/multiline-title-after-statements-split]
[fixture: subgraph-header/multiline-name-after-statements-split]
[fixture: subgraph-header/nested-title-before-kept-block]

本文のほかの行と `end` は、通常どおり整形します。

[fixture: subgraph-header/multiline-block-alone-before-kept-body]

引用符の名前、タイトル、ブロックのどれかが行にまたがると、
ヘッダーは複数行になります。
そのようなヘッダーの 1 行目に `subgraph` の前の文が残り、
ヘッダーの 2 行目以降が書かれたまま残るときは、
本文と `end` も書かれたまま残します。
`A-->click;subgraph S["a` の次の行が `b"]accDescr {};%%x` のときと、
`A-->B;subgraph "S"accDescr {` の次の行が `};B;%%x` のときがこれに当たります。

[fixture: subgraph-header/multiline-block-before-kept-body]
[fixture: subgraph-header/multiline-blocks-before-kept-body]
[fixture: subgraph-header/multiline-name-before-kept-block]
[fixture: subgraph-header/multiline-title-before-kept-block]
[fixture: subgraph-header/multiline-title-after-kept-statement-kept]
[fixture: subgraph-header/multiline-title-after-kept-statement-formatted]
[fixture: subgraph-header/multiline-name-description-kept]
[fixture: subgraph-header/multiline-title-description-kept]
[fixture: subgraph-header/multiline-name-swimlane-click-kept]
[fixture: subgraph-header/multiline-title-swimlane-click-kept]

`};;B;%%x` のように本文の最初のメンバーが `;` のときは、
ブロックを移してもメンバーは増えません。
2 つの `;` は 1 つのメンバーなので、`X;Y;subgraph "S"accDescr {` は、`X`、`Y`、
`subgraph S`、ブロックをそれぞれ別の行に印字します。
`style`、`class`、`click`、
空の説明ブロックのようにメンバーにならない文がその `;` の前にあっても、
同じです。
`};style B fill:red;;B;%%x` も `};accDescr {};B;%%x` も同じように行を分けます。

[fixture: subgraph-header/multiline-block-before-empty-statement]
[fixture: subgraph-header/multiline-blocks-before-empty-statement]
[fixture: subgraph-header/style-before-empty-statement]
[fixture: subgraph-header/class-before-empty-statement]
[fixture: subgraph-header/click-before-empty-statement]
[fixture: subgraph-header/description-semicolon-before-empty-statement]

名前やブロックの後に空白が続くとき、つまり最初のブロックの前、ブロックの間、
mermaid.js が読む `;` の前に空白があるときは、間にディレクティブがあっても、
subgraph の id は生成されたものになり、ブロックは、
その後の `;` とディレクティブとともに、ヘッダーの行に書かれたまま残します。
ブロックを、その後のディレクティブとともに、`;` なしで独立した行に置くと、
その id はタイトルが挙げる id になり、後ろの `click U` が、
そのクラスタに `clickable` の class を付けます。
そのため、対象にするどの版でも SVG が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
記録は
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
にあります。

そのような行で `subgraph` の前に文があるとき (`end;subgraph "S" accDescr {}`
など) は、行を 1 つのまま残します。
この行は、そこで終わる subgraph と、そこで始まる subgraph をつなぎます。
そのような行がいくつもあれば、いくつもの subgraph がつながります。
ブロックのない `end;subgraph T` のような行は、2 行に分けて印字するので、
何もつなぎません。
`subgraph` の前に文があってもなくても、
その subgraph とそれにつながる subgraph の `subgraph` か `end`
がある行のどれも、ほかの理由で書かれたまま残らなければ、
それらの本文は整形します。
このとき、本文に書かれたまま残る行があっても、ほかの行は残しません。

[fixture: subgraph-header/whitespace-before-block-following-end-kept]
[fixture: subgraph-header/blanks-after-block-following-end-kept]
[fixture: subgraph-header/kept-line-in-body-before-following-end]
[fixture: subgraph-header/kept-line-in-body-after-following-end]
[fixture: subgraph-header/kept-line-after-following-end]
[fixture: subgraph-header/kept-line-in-body-with-statement-after-end]
[fixture: subgraph-header/kept-line-in-body-between-joined-subgraphs]
[fixture: subgraph-header/kept-line-after-joined-subgraphs]
[fixture: subgraph-header/kept-line-in-body-after-split-end]

タイトルのない 1 語の名前の前の空白も、`subgraph` と名前の間に、
ディレクティブを除いて空白文字が 2 つ以上あるときは、id が変わることがあります。
対象にする版の一部は、その最初の文字をキーワードの後の区切りとして読み、
残りを名前のテキストの始まりとして読むので、
その版では subgraph の id が生成され、空白 1 つの形では名前が id になります。
`subgraph  S` の後の `S --> Z` は、その版では 2 つの頂点の間の辺で、
`subgraph S` では subgraph からの辺です。
後ろの `click S href "u"` は、
空白 1 つの形ではクラスタに `clickable` の class を付け、
もう一方では何にも付けません。
後ろの `click subGraph0 href "u"` は、その逆です。
swimlane 図を描く、対象にする版の一部も、そう読みます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
このような行は、まとめて決める行 (上述) の 1 つです。
それらを整形するときは、空白を 1 つにします。
タイトルのある名前、複数の語の名前、タブ 1 つの場合も同じです。
`subgraph` の後の名前の前は、空白 1 つです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
Prettier が `return  x` を `return x;` と印字するのと同じく、
タイトルのある名前、複数の語の名前、id が変わりようのない 1 語の名前の前や、
タブ 1 つの場合に、この空白 1 つの形を与えます。

[fixture: subgraph-header/name-leading-space-generated-id-swimlane-kept]
[fixture: subgraph-header/name-leading-space-run-named-kept]
[fixture: subgraph-header/name-leading-space-run-style-kept]
[fixture: subgraph-header/name-leading-space-run-class-kept]
[fixture: subgraph-header/name-leading-space-tab-kept]
[fixture: subgraph-header/name-leading-space-directive-kept]
[fixture: subgraph-header/name-leading-space-nested-kept]
[fixture: subgraph-header/name-leading-space-same-name-twice-kept]
[fixture: subgraph-header/name-leading-space-swimlane-kept]
[fixture: subgraph-header/name-leading-space-unnamed-collapsed]
[fixture: subgraph-header/name-leading-space-click-kept]
[fixture: subgraph-header/name-leading-space-click-call-kept]
[fixture: subgraph-header/name-leading-space-click-tooltip-kept]
[fixture: subgraph-header/name-leading-space-title-collapsed]
[fixture: subgraph-header/name-leading-space-several-words-collapsed]
[fixture: subgraph-header/name-leading-tab-one-space-collapsed]
[fixture: subgraph-header/name-leading-space-directive-touching-collapsed]

末尾が `end` の単位である名前（`subgraph Front end` など）は、
その後の改行と次の行の空白まで名前として読まれます（詳しくは、
[subgraph](../../spec/docs/diagrams/flowchart.ja.md#subgraph)を参照）。
そのため、その次の行にあるブロックも名前に続くものとして扱います。
ブロックの行は、ブロックの前の空白とともに書かれたまま残し、
その後の行は通常どおりインデントします。
`Frontend` のように、その文字が単位をなさない名前は、これに当たらず、
ブロックの行も通常どおりインデントします。

[fixture: subgraph-header/block-on-line-after-name-ending-in-end-letters]
[fixture: subgraph-header/block-on-line-after-end-name-kept]
[corpus fixture: flowchart/db-subgraph-name-end-line-feed-then-empty-description-block]

入力
([subgraph-header/ignored-semicolon-after-block-click-input.mmd](../tests/fixtures/flowchart/subgraph-header/ignored-semicolon-after-block-click-input.mmd)):

```mmd
flowchart LR
A-->click;style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;
X
end
click S href "u"
```

出力
([subgraph-header/ignored-semicolon-after-block-click-output.mmd](../tests/fixtures/flowchart/subgraph-header/ignored-semicolon-after-block-click-output.mmd)):

```mmd
flowchart LR
  A --> click;style A fill:#f00,stroke:red;subgraph "S"accDescr {} ;
    X
  end
  click S href "u"
```

入力
([subgraph-header/nested-multiline-title-before-kept-block-input.mmd](../tests/fixtures/flowchart/subgraph-header/nested-multiline-title-before-kept-block-input.mmd)):

```mmd
flowchart LR
subgraph "P"accDescr {
};subgraph S["first
line"]accDescr {
};B;%%x
end
end
```

出力
([subgraph-header/nested-multiline-title-before-kept-block-output.mmd](../tests/fixtures/flowchart/subgraph-header/nested-multiline-title-before-kept-block-output.mmd)):

```mmd
flowchart LR
  subgraph P
    accDescr {}
    subgraph S["first
line"]accDescr {
    };B;%%x
    end
  end
```

入力
([subgraph-header/whitespace-before-block-kept-input.mmd](../tests/fixtures/flowchart/subgraph-header/whitespace-before-block-kept-input.mmd)):

```mmd
flowchart LR
subgraph "S"accDescr {} accDescr {}
A
end
subgraph "U"accDescr {} ;
C
end
subgraph "V"accDescr {} %%{init: {}}%%;
D
end
click U href "https://example.com"
```

出力
([subgraph-header/whitespace-before-block-kept-output.mmd](../tests/fixtures/flowchart/subgraph-header/whitespace-before-block-kept-output.mmd)):

```mmd
flowchart LR
  subgraph "S"accDescr {} accDescr {}
    A
  end
  subgraph "U"accDescr {} ;
    C
  end
  subgraph "V"accDescr {} %%{init: {}}%%;
    D
  end
  click U href "https://example.com"
```

入力
([subgraph-header/title-touches-name-input.mmd](../tests/fixtures/flowchart/subgraph-header/title-touches-name-input.mmd)):

```mmd
flowchart LR
  subgraph S[Title]
    A
  end
  subgraph T [Title]
    B
  end
```

出力
([subgraph-header/title-touches-name-output.mmd](../tests/fixtures/flowchart/subgraph-header/title-touches-name-output.mmd)):

```mmd
flowchart LR
  subgraph S[Title]
    A
  end
  subgraph T[Title]
    B
  end
```

入力
([subgraph-header/name-whitespace-before-directive-kept-input.mmd](../tests/fixtures/flowchart/subgraph-header/name-whitespace-before-directive-kept-input.mmd)):

```mmd
flowchart LR
  subgraph S %%{init: {}}%%
    A
  end
```

出力
([subgraph-header/name-whitespace-before-directive-kept-output.mmd](../tests/fixtures/flowchart/subgraph-header/name-whitespace-before-directive-kept-output.mmd)):

```mmd
flowchart LR
  subgraph S %%{init: {}}%%
    A
  end
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
flowchart と swimlane 図の `style`、`classDef`、
`linkStyle` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
色でないテキストは小文字にしません。
その文字はテキストの文字で、
色の綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-stroke]
[fixture: colors/colors-lowercased-where-css-reads-stroke-in-the-classic-look]
[fixture:
colors/colors-kept-where-css-reads-stroke-in-the-hand-drawn-look]
[fixture: colors/colors-kept-where-css-reads-stroke-with-an-unloaded-frontmatter]
[fixture: colors/colors-kept-where-css-reads-stroke-with-a-removed-line]
[fixture: colors/colors-kept-where-css-reads-fill]
[fixture: colors/swimlane-colors-kept-where-css-reads-fill]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/flowchart/colors/colors-in-lower-case-input.mmd)):

```mmd
flowchart LR
A --> B
C:::c
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
style B fill:#ABCD,stroke:#ABCDEF12
classDef c fill:#DEADBE,stroke:#ABCDEF
linkStyle 0 stroke:#FF0000,color:#00FF00
linkStyle default stroke:#ABCDEF
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/flowchart/colors/colors-in-lower-case-output.mmd)):

```mmd
flowchart LR
  A --> B
  C:::c
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
  style B fill: #abcd, stroke: #abcdef12
  classDef c fill: #deadbe, stroke: #abcdef
  linkStyle 0 stroke: #ff0000,color: #00ff00
  linkStyle default stroke: #abcdef
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/flowchart/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
flowchart LR
A --> B
style A fill:#ABCDE,stroke:#ABCDEF1
style B fill:#AB,stroke:#GGG
classDef c fill:x#ABC,stroke:#ABC-x
classDef d fill:#ABC.5,stroke:#ABC#DEF
classDef e stroke:#ABC/#DEF
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/flowchart/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
flowchart LR
  A --> B
  style A fill: #ABCDE, stroke: #ABCDEF1
  style B fill: #AB, stroke: #GGG
  classDef c fill: x#ABC, stroke: #ABC-x
  classDef d fill: #ABC.5, stroke: #ABC#DEF
  classDef e stroke: #ABC/#DEF
```

### Quotes

引用符付きの subgraph の名前は、mermaid.js の文書の例が引用符なしで 53 回、
引用符付きで 1 回書いているとおり、引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`subgraph "Group A"` は `subgraph Group A` と印字します。
mermaid.js はどちらの形の名前も同じテキストとして読み、
複数の語からなる名前の id はどちらでも生成されます。
名前が、ASCII の英字、数字、`_`、`-`、空白と、
空白文字ではない ASCII の外の文字だけでできていて、先頭にも末尾にも空白がなく、
引用符を外しても mermaid.js が同じ名前として読む場合に、引用符なしで印字します。
そのため、`"end"`、`"x end"`、`"click"`、`"x _self"`、`"_self-x"`、`"1end"`、
`"組end"`、`"default組"`、`"a--b"` は引用符を残します。
引用符を外すと mermaid.js が拒否するか、別の図を描くためです。
`my-group`、`a-`、`end組`、`call組`、`end-x`、
`call-x` は引用符なしで印字します。
`.` を含む名前、`&` や絵文字などほかの文字を含む名前、markdown 文字列は、
書かれたままにします。
ほかの文を始める語（`class`、`classDef`、`style`、`linkStyle`、`subgraph`、
`graph`、`flowchart`、`accTitle`、`accDescr`）は、そこでは名前として読まれます。
`subgraph "class"` は、
[規則 3](./printed-form.ja.md#3-綴り) のとおり `subgraph class` と印字します。
対象にする版は、
どちらの形でも名前を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

名前の語の間の、より長い空白の連なり、または角括弧の題の語の間の、
より長い空白とタブの連なりは、ここでは空白 1 つとして数え、
書かれたまま残します。
`subgraph "a  b"` は `subgraph a  b` と印字します。
対象にする版の mermaid.js は、どちらの形も同じに描きます。
語の間にタブがある名前は、引用符もタブも保ちます。
名前を囲む 1 対の記号がないので、引用符がないと、
タブは 2
つの語の間の隙間に見えるからです（[規則 3](./printed-form.ja.md#3-綴り)）。
角括弧の題は、角括弧が題の始まりと終わりを示すので、
語の間のタブに引用符は要りません。
文字の間にタブがある `subgraph T["a b"]` は `subgraph T[a b]` と印字します。
対象にする版は、どちらの形も同じに描きます。
語の間の連なりを描く場合（レーンを描く図、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図、
データブロックがある subgraph）も同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
題の先頭か末尾にあるタブは、題の端にある空白として数えるので、
そのタブは空白 1 つで印字し、題は引用符を保ちます。
フロントマターかディレクティブが `white-space` を宣言する図でも同じです。
空白の連なりのある名前は、そのような図でも引用符を外します。
名前の語の間の連なりを、その図が描くからです。

[fixture: quotes/subgraph-names-with-runs-without-quotes]
[fixture: quotes/subgraph-names-tabs-quotes-kept]
[fixture: whitespace-between-tokens/subgraph-quoted-name-runs-kept]
[fixture: quotes/subgraph-names-with-runs-in-swimlane-without-quotes]
[fixture: quotes/subgraph-names-with-runs-in-white-space-without-quotes]
[fixture: quotes/subgraph-names-tabs-kept-with-white-space]
[fixture: quotes/subgraph-names-with-runs-and-data-block-without-quotes]
[fixture: quotes/bracketed-title-tab-quotes-dropped]
[fixture: quotes/bracketed-title-tab-white-space-quotes-dropped]
[fixture: quotes/bracketed-title-tab-white-space-mixed-quotes-dropped]
[fixture: quotes/bracketed-title-tab-data-block-quotes-dropped]
[fixture: quotes/bracketed-title-tab-swimlane-quotes-dropped]
[fixture: quotes/bracketed-title-tab-at-end-white-space-quotes-kept]

flowchart の名前 `"-a"` と `"direction"`、
swimlane 図の名前 `"-S"` と `"direction"` は、
[規則 3](./printed-form.ja.md#3-綴り)の修正により引用符を残します。
`.` を含む名前（`"a.b"`、`"a.b.c"`、`".a"`、`"a."`、`"Group a.b"`）も、
flowchart と swimlane 図のどちらでも、同じ修正により引用符を残します。
引用符がないと、点が経路の区切りか余計な記号に見え、引用符は、
点が名前に属することを示すためです。
mermaid.js はどちらの形も同じ名前として読みます。
引用符なしで書かれた `.` を含む名前は、引用符なしのままです。

[fixture: quotes/subgraph-names-that-need-quotes]
[fixture: quotes/swimlane-name-starting-with-dash]
[fixture: quotes/swimlane-name-direction]
[fixture: quotes/subgraph-names-with-dots]
[fixture: quotes/swimlane-names-with-dots]

`direction` で終わる名前（`"xdirection"`、`"my xdirection"`）は、
後ろに方向の名前が続くとき、引用符を残します。
間に空白、改行、`;`、ディレクティブがあっても同じです。
字句解析器は、`direction`、空白（改行も含みます）、`TB`、`BT`、`RL`、`LR`、
`TD` を 1 行として読みます。
`subgraph xdirection` と次の行の `TB --> C` が、この 1 行になるためです。
それ以外では引用符を外します。
次の行が `A` の `subgraph "xdirection"` がその例です。
`end` などの語が `-` か `_` の後にある場合は、
名前の引用符を残す理由になりません。
対象にする mermaid.js の版は、`x-end` と `x_end` を、
引用符の有無によらず同じに描きます。
`x1click` と `x_self` も同じに描くので、
`subgraph "x_self"` は `subgraph x_self` と印字します（詳しくは
[対象にする mermaid.js の版](./compatibility.ja.md#対象にする-mermaidjs-の版) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
印字する行で、
語が接したままになる名前（`subgraph "S"accDescr {} accDescr {}`）は、
引用符なしのテキストがその語を取り込んでしまうため、引用符を保ちます。
タイトルのある subgraph の名前は id で、印字は空白の連なりを保ちます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`subgraph "A  B"[Title]` は `subgraph A  B[Title]` と印字し、id は変わりません。
このようなブロックに接する名前は、その行を書かれたまま印字する所でも、
引用符を保ちます。
ブロックがその行に残るためで、
`subgraph "S"accDescr {` の後に `};;B` と `end;%%z` が続く形がその例です。
先頭の部分が引用符の中にあり、その後に空白かタブがある名前は、
その部分と後の語が上の名前の語であるか、
後ろが `%%` で始まる場合に引用符を外します。
後者の `%%` 以降はコメントではなく名前の一部です。
`subgraph "A" B` は `subgraph A B` に、
`subgraph "C" %% note` は `subgraph C %% note` に印字します。
mermaid.js は引用符がなくても同じ名前を読むためで、
[規則 3](./printed-form.ja.md#3-綴り)が与える形です。
`"A"B` のような、ほかの一部だけが引用符の中にある名前は、書かれたままです。
名前の後の `;` やディレクティブは何も取り込まないので、
引用符なしで印字する名前は、そこでは引用符を失います。
`subgraph "D"%%{init: {}}%%` は `subgraph D%%{init: {}}%%` と印字します。
引用符を保つ名前は、そこでも保ちます。
`subgraph "f.g"%%{init: {}}%%` は書かれたままです。

[fixture: quotes/subgraph-ids-with-runs-without-quotes]
[fixture: quotes/subgraph-names-with-letters-outside-ascii]
[fixture: quotes/subgraph-names-with-a-keyword-unit-kept]
[fixture: quotes/subgraph-names-with-a-keyword-in-a-name]
[fixture: subgraph-header/name-before-kept-block-line-quotes-kept]
[fixture: subgraph-header/name-before-kept-end-line-quotes-kept]
[fixture: subgraph-header/name-inside-kept-subgraph-quotes-kept]
[fixture: subgraph-header/name-before-joined-end-line-quotes-kept]
[fixture: subgraph-header/name-before-joined-end-line-quotes-dropped]
[fixture: subgraph-header/name-inside-header-only-subgraph-quotes-dropped]
[fixture: subgraph-header/name-beside-header-only-subgraph-quotes-dropped]
[fixture: quotes/subgraph-names-without-quotes]
[fixture: quotes/subgraph-names-with-hyphens]
[fixture: quotes/swimlane-lane-names-without-quotes]
[fixture: quotes/subgraph-names-that-need-quotes]
[fixture: quotes/subgraph-names-that-look-like-keywords]
[fixture: quotes/subgraph-names-that-are-keywords-elsewhere]
[fixture: quotes/swimlane-names-that-are-keywords-elsewhere]
[fixture: quotes/subgraph-names-next-to-a-direction-line]
[fixture: quotes/direction-name-before-semicolon-kept]
[fixture: quotes/direction-name-before-other-line]
[fixture: quotes/subgraph-names-before-a-comment-mark]
[fixture: quotes/partly-quoted-names-kept]
[fixture: quotes/subgraph-names-with-dots]
[fixture: quotes/swimlane-names-with-dots]
[fixture: subgraph-header/whitespace-before-block-kept]

形のラベル、リンクのラベル、角括弧の中の subgraph のタイトルも、
例と同じく引用符なしで印字します。
例では、形のラベルを引用符なしで 109 回、引用符付きで 8 回、
リンクのラベルを引用符なしで 32 回、引用符付きで 1 回、
タイトルを引用符なしで 6 回、引用符付きでは一度も書いていないためです。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`A["Start here"]` は `A[Start here]` と、
`A -->|"Is it ready?"| B` は `A -->|Is it ready?| B` と、
`subgraph S ["Title"]` は `subgraph S[Title]` と印字します。
テキストを引用符なしで印字するのは、英字、数字、`_` のいずれかで始まり、
末尾に空白がなく、ASCII の英字、数字、空白、`_`、`-`、`.`、`,`、`:`、`!`、
`?` からなる場合です。
mermaid.js は `A["x"]` を文字列として、`A[x]` をテキストとして読み、
Db の `labelType` に前者では `string`、後者では `text` を持ちます。
ただし、描かれる図は同じです。
（[同じに描かれるラベル](./compatibility.ja.md#同じに描かれるラベル)）。
点線の矢印 2 つの間のラベル（`-. "a.b" .->`）では、
`.` がラベルを終わらせるので、`.` を含むテキストの引用符を残します。
実線の矢印 2 つの間のラベル（`-- "a--b" -->`）では、
`--` がラベルを終わらせるので、`--` を含むテキストの引用符を残します。
ラベルの外では別のトークンになるものを含むテキストも、
ほかのテキストと同じく引用符を失います。
対象にする版は、末尾の `-`（`("go-")`）、矢印（`"a---b"`、`"a.-b"`）、`:::`、
`_self`、空白が続く `click` と `call`、`accTitle` を含むテキストを、
引用符の有無によらず同じに描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
それ以外のテキスト（`"x (y)"`、`"a/b"`、`"a & b"`、`"x "`、`" x"`）と、
markdown 文字列は引用符を残します。
mermaid.js の行の規則が丸ごと読む行など、
プリンタが書かれたまま印字する行のラベルも同じです。
（[`;` を含む行](./compatibility.ja.md#-を含む行)）。
引用符なしで書かれたラベルは、引用符なしのままにします。
リンクのラベルの `%%` はコメントを始めず、
上の条件は `%%` を除いたテキストに当てます。
`A -- "x%%y" --> B` は `A -- x%%y --> B` と印字し、`"%%"` は引用符を残します。

[fixture: quotes/labels-starting-with-underscore]
[fixture: quotes/shape-labels-without-quotes]
[fixture: quotes/link-labels-without-quotes]
[fixture: quotes/subgraph-titles-without-quotes]
[fixture: quotes/labels-that-need-quotes]
[fixture: quotes/labels-next-to-trivia]
[fixture: quotes/labels-that-look-like-other-tokens]
[fixture: quotes/labels-with-two-dashes-between-arrows]
[fixture: quotes/swimlane-labels-with-two-dashes-between-arrows]
[fixture: quotes/swimlane-labels-without-quotes]
[fixture: quotes/link-labels-with-percent]

書かれたまま印字する文では、
矢印の間に残るリンクのラベルが開き矢印か閉じ矢印に接していれば、
引用符を残します。
別の行の `;` が理由で文全体を書かれたまま印字するときも同じです。
flowchart と swimlane 図では、`-- "box"-->` の引用符を外すと、ラベルが `bo` に、
閉じ矢印が `x-->` に変わるためです。
同じ flowchart でラベルの両側に空白がある `-- "box" -->` は `-- box -->`
と印字します。

[fixture: quotes/link-label-touching-closing-arrow]
[fixture: quotes/link-label-touching-both-arrows]
[fixture: quotes/link-label-touching-opening-arrow]
[fixture: quotes/link-label-before-directive-at-closing-arrow]
[fixture: quotes/link-label-spaced-from-both-arrows]
[fixture: quotes/swimlane-label-before-two-spaces]
[fixture: quotes/swimlane-label-before-line-break]

入力
([quotes/subgraph-names-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/subgraph-names-without-quotes-input.mmd)):

```mmd
flowchart TD
subgraph "One"
A --> B
end
subgraph "Group A"
C --> D
end
subgraph "g_2" [Title]
E --> F
end
subgraph "G3"[Title]
G --> H
end
subgraph 'Single'
I --> J
end
subgraph Already
K --> L
end
```

出力
([quotes/subgraph-names-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/subgraph-names-without-quotes-output.mmd)):

```mmd
flowchart TD
  subgraph One
    A --> B
  end
  subgraph Group A
    C --> D
  end
  subgraph g_2[Title]
    E --> F
  end
  subgraph G3[Title]
    G --> H
  end
  subgraph 'Single'
    I --> J
  end
  subgraph Already
    K --> L
  end
```

入力
([quotes/shape-labels-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/shape-labels-without-quotes-input.mmd)):

```mmd
flowchart LR
A["text"]
B("Is it ready?")
C(["Step 1: load"])
D[["go-on, then stop!"]]
E[("Database v2")]
F(("x.y"))
G{{"Hexagon"}}
H{"Decision"}
I[/"Input"/]
J[\"Output"\]
K[/"Trapezoid"\]
L[\"Alt trapezoid"/]
M>"Asymmetric"]
N((("Double circle")))
O["a - b"]
P[text]
```

出力
([quotes/shape-labels-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/shape-labels-without-quotes-output.mmd)):

```mmd
flowchart LR
  A[text]
  B(Is it ready?)
  C([Step 1: load])
  D[[go-on, then stop!]]
  E[(Database v2)]
  F((x.y))
  G{{Hexagon}}
  H{Decision}
  I[/Input/]
  J[\Output\]
  K[/Trapezoid\]
  L[\Alt trapezoid/]
  M>Asymmetric]
  N(((Double circle)))
  O[a - b]
  P[text]
```

入力
([quotes/link-labels-without-quotes-input.mmd](../tests/fixtures/flowchart/quotes/link-labels-without-quotes-input.mmd)):

```mmd
flowchart LR
A -->|"Is it ready?"| B
B -- "Step 1: load" --> C
C == "go-on, then stop!" ==> D
D -- "x" --- E
E -.-> F
F -. "ready?" .-> G
G -. "a.b" .-> H
H -->|"a.b"| I
I -->|plain| J
```

出力
([quotes/link-labels-without-quotes-output.mmd](../tests/fixtures/flowchart/quotes/link-labels-without-quotes-output.mmd)):

```mmd
flowchart LR
  A -->|Is it ready?| B
  B -- Step 1: load --> C
  C == go-on, then stop! ==> D
  D -- x --- E
  E -.-> F
  F -. ready? .-> G
  G -. "a.b" .-> H
  H -->|a.b| I
  I -->|plain| J
```

### スタイルの行末の空白

入力の末尾で閉じていないディレクティブが取る空白は、スタイルの末尾ではないので、
スタイルの空白は通常どおりに整えます。

[test: style trailing NBSP taken by an unclosed directive]

`style`、`classDef`、`linkStyle` の文の末尾の空白とタブは取り除きます。
行末に空白やタブを置かない Prettier と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
ただし、図がそれらに左右される所では残します。
下の段落と図種の文書が名前を挙げている文がそれです。
最後のスタイルを終えるバックスラッシュの後の空白かタブは、1 文字として残し、
空白だけのスタイルは、書かれたまま残します。
スタイルの末尾のバックスラッシュがエスケープするのは、その直後の 1 文字だけで、
残りの空白とタブはエスケープされない行末の空白です。
Prettier と同じく、残りの空白とタブを取り除く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: style-trailing-whitespace/removed]
[fixture: style-trailing-whitespace/removed-tab]
[fixture: style-trailing-whitespace/removed-after-directive]

mermaid.js はそれらを最後のスタイルの末尾に残すので、
この規則は mermaid.js が保存するものを変える規則の 1
つです（ [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください）。
テストは、CSS が空白として読む末尾の空白、タブ、
改ページを除いたスタイルを比べます。
末尾にあるノーブレークスペースなど、ほかの種類の空白は残し、
その行を書かれたままにします。
詳しくは [スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。

[test: keeps whitespace other than a space and a tab at the end of a style]

flowchart と swimlane では、同じ行で、スタイルの最後の語の後ろ、
ディレクティブを始めない `%%` の前にある空白、タブ、改ページの連続は、
別の理由で行を書かれたまま残す場合を除き、空白 1 つで印字します。
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
スタイルの 2 つの語の間の空白とタブを、空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字する形です。
`%%` とその後ろのテキストは、それを含むスタイルの語です。

[test: prints a form feed before a comment as one space]

`%%` の前のノーブレークスペースは、その連なりに入らず、書かれたまま残します。
CSS はこれを空白ではなく値の文字として数え、
Prettier は CSS の `a { fill: red\u00a0%% c; }`
のノーブレークスペースを書かれたまま印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は書かれた形を与えます。

[test: keeps a no-break space before a comment at the end of a flowchart style]

`linkStyle` の末尾の `stroke:` の後にも、空白を 1 つ残します。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
`linkStyle default stroke: ` の後に `linkStyle 0 stroke:#f00` がある場合は、
その空白を保ち、そこに空白とタブがいくつも続くときは 1 つにします。
`linkStyle default x\:stroke: ` と `linkStyle default x: stroke: ` も同じです。

[fixture: style-trailing-whitespace/link-style-blank-stroke-value-at-end-kept]
[fixture: style-trailing-whitespace/link-style-blank-stroke-value-run-at-end-one-space]
[fixture: style-trailing-whitespace/link-style-blank-stroke-value-run-before-semicolon-one-space]
[fixture: style-trailing-whitespace/link-style-blank-stroke-value-run-before-directive-one-space]
[fixture: style-trailing-whitespace/link-style-blank-stroke-value-escaped-colon-at-end-kept]
[fixture: style-trailing-whitespace/link-style-blank-stroke-value-after-colon-at-end-kept]

バックスラッシュで終わる `linkStyle` は、その後の空白も 1 文字として保ちます。
`linkStyle default stroke-width:4px\ ` の後に、
`linkStyle 0 stroke:#0f0` がある場合も、その空白を保ちます。
対象にする版の mermaid.js のすべてが、その空白を除くと違う線を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: style-trailing-whitespace/link-style-backslash-at-end-kept]

mermaid.js がその空白を、
並びの末尾の `,` の後の 1 つのスタイルとして読むときは、空白を保ちます。
取り除くと文が拒否されるからです。
`style A fill:#f00, ` と `classDef c fill:x\, ` がそうです。

[fixture: style-trailing-whitespace/whitespace-only-value-kept]
[fixture: style-trailing-whitespace/whitespace-only-value-in-link-style-kept]
[fixture: style-trailing-whitespace/whitespace-only-value-before-directive-kept]
[fixture: style-trailing-whitespace/escaped-comma-kept]

mermaid.js が無視する `;` の後の、空白だけのスタイルも同じです。
`style A fill:#f00,; ` がそうです。
`style A fill:red,%%{init: {}}%% ` の末尾の空白は保ちます。

[fixture: style-trailing-whitespace/whitespace-only-value-after-directive-kept]
[fixture: style-trailing-whitespace/whitespace-only-value-after-ignored-semicolon-kept]

空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"flowchart LR\n  A --> B\n  style A fill:#f00   \n"` は
`"flowchart LR\n  A --> B\n  style A fill: #f00\n"` と印字し、
`"flowchart LR\n  A\n  style A fill:#f00, \n"` はそのまま印字します（fixture
`removed` と `whitespace-only-value-kept` は
[フォルダー](../tests/fixtures/flowchart/style-trailing-whitespace)
にあります）。

### フロントマターの YAML

`---` の行の間の YAML は、ほかの場所の YAML と同じく、
Prettier の YAML 整形で整形します。
パーサーは YAML を読まないので、YAML として整形するのは整形器の仕事です。

[fixture: frontmatter-yaml/compat-unknown-config-formatted]

`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: frontmatter-yaml/closing-delimiter-whitespace] [fixture:
frontmatter-yaml/padded-indented-delimiters] [fixture:
frontmatter-yaml/padded-delimiters-around-kept-yaml] [fixture:
frontmatter-yaml/padded-delimiters-and-blank-lines] [fixture:
frontmatter-yaml/padded-delimiters-before-kept-text]

`---` の行の字下げは印字しません（詳しくは
[フロントマター](./compatibility.ja.md#フロントマター)を参照してください）。
Prettier が YAML として読めないときは、YAML を書かれたまま残します。
整形した YAML の行に `---` の行があって、
フロントマターを途中で終わらせるときも、書かれたまま残します。
Prettier は、
`%YAML` の指示子の後の `--- !!map` を `---` と `!!map` の 2 行に印字します。
`<` の後に英字、数字、`_` のいずれかが続く箇所を含むときも、
書かれたまま残します。
mermaid.js は YAML を読む前に、フロントマターを含むテキスト全体で、
HTML タグの中の `="..."` を書き換えます。
そうした値の引用符を変えると、mermaid.js が読むものが変わることがあります。
たとえば、対象にする版はどれも、
`title: '<a b="c">'` の属性の引用符を `'` に書き換えた後、
`YAMLException: bad indentation of a mapping entry` で拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: frontmatter-yaml/html-tag-kept]
[fixture: frontmatter-yaml/compat-tag-start-digit-kept]
[fixture: frontmatter-yaml/compat-tag-start-underscore-kept]
[fixture: frontmatter-yaml/compat-less-than-without-tag-formatted]

フロントマターの中で始まるタグがその後で終わり、
そのタグの `<` 以降のどこかに `=` があるとき、
フロントマターの後のテキストは書かれたままにします。
フロントマターに `title: <a b=` があり、
本文が `flowchart LR` と次の行の `A-->B` である場合は、本文は書かれたまま残り、
`title: <a` であれば整形します。
mermaid.js は、
そのタグの最初の `>` までの `="..."` という値の引用符を書き換えますが、
その `>` は本文の中にあることがあります。
仕様は、そのタグがないものとして本文を読みます。
詳しくは
[フロントマターの中で始まる HTML タグ](./compatibility.ja.md#フロントマターの中で始まる-html-タグ)
を参照してください。

[fixture: frontmatter-yaml/tag-open-into-body-kept]
[fixture: frontmatter-yaml/tag-open-ends-in-comment-kept]
[fixture: frontmatter-yaml/tag-open-ends-in-directive-kept]
[fixture: frontmatter-yaml/tag-second-open-kept]
[fixture: frontmatter-yaml/tag-open-no-gt-after-formatted]
[fixture: frontmatter-yaml/tag-closed-by-later-line-formatted]
[fixture: frontmatter-yaml/tag-open-no-equals-formatted]
[fixture: frontmatter-yaml/tag-open-later-equals-kept]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   'Hello'
config: {flowchart: {curve: basis}}
---
flowchart LR
A-->B
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: "Hello"
config: { flowchart: { curve: basis } }
---
flowchart LR
  A --> B
```

入力
([frontmatter-yaml/malformed-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/malformed-kept-input.mmd)):

```mmd
---
title: [unclosed
---
flowchart LR
A-->B
```

出力
([frontmatter-yaml/malformed-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/malformed-kept-output.mmd)):

```mmd
---
title: [unclosed
---
flowchart LR
  A --> B
```

入力
([frontmatter-yaml/html-tag-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/html-tag-kept-input.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
flowchart LR
A-->B
```

出力
([frontmatter-yaml/html-tag-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/html-tag-kept-output.mmd)):

```mmd
---
title: "<a b=\"c\">"
---
flowchart LR
  A --> B
```

入力
([frontmatter-yaml/delimiter-line-kept-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/delimiter-line-kept-input.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
flowchart LR
A
```

出力
([frontmatter-yaml/delimiter-line-kept-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/delimiter-line-kept-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
flowchart LR
  A
```

入力
([frontmatter-yaml/indented-delimiters-input.mmd](../tests/fixtures/flowchart/frontmatter-yaml/indented-delimiters-input.mmd)):

```mmd
  ---
  title: |
      ---
  ---
flowchart LR
A
```

出力
([frontmatter-yaml/indented-delimiters-output.mmd](../tests/fixtures/flowchart/frontmatter-yaml/indented-delimiters-output.mmd)):

```mmd
---
title: |
  ---
---
flowchart LR
  A
```

## 書かれたまま残すもの

次のものは、変えると図が変わるか、入力が拒否されるので、
いつも書かれたまま残します。

- `&` の前後に空白があるかどうか。
  `A&B` は頂点 1 つ、`A & B` は 2 つで、`A &B` は拒否されます。
  空白の連続は、トークンの間と同じく空白 1 つにします。

  [fixture: arrow-spacing/ampersand-spacing-kept]

- 矢印の長さ（`-->` と `--->`）。

  [fixture: arrow-spacing/arrow-length-kept]

- ディレクティブの中身と、
  [データブロック](#データブロック)が変える所を除く `@{ ... }` の中身。
  パーサーは読みません。

  [fixture: data-blocks/entry-spacing-unread-kept]
  [fixture: directives/content-kept]

- 複数行に書かれた文字列と Markdown 文字列の行。
  行頭の空白が値の一部です。

  [fixture: multi-line-values/markdown-string-kept]
  [fixture: multi-line-values/string-kept]
