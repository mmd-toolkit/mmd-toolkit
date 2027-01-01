# state 図の整形規則

英語版: [state.md](./state.md)

prettier-plugin-mmd が state 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
flowchart と同じ規則はそう書き、
理由は [flowchart の整形規則](./flowchart.ja.md) にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### 字下げ

ヘッダーの後の文は、ヘッダーより 1 段深く置きます。
複合状態の文は、それを開く行より 1 段深く置き、その `}` は、その行と同じ段に、
行に単独で置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、複合状態の文は開く行より 1 段深く、
閉じる `}` は開く行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。

[fixture: indentation/composite-states]

1 段は Prettier の `useTabs` と `tabWidth` のオプションが決め、
既定は空白 2 つです。

[fixture: indentation/use-tabs] [fixture: indentation/tab-width-4]

入力に書かれた字下げは保ちません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行頭に空白があっても空白とタブだけの行の段を、ブロックの深さから決めます。
Prettier が `if (a) { ... }` の中の `x();` を、
書かれた字下げによらず字下げするのと同じです。
文の行頭の空白は、Mermaid による図の解釈に影響しないためです。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。
先頭の空白に、改ページ、垂直タブ、U+00A0、U+3000、U+2003、
U+FEFF のどれかがある行も、同じ字下げで印字し、その文字は残しません。

[fixture: indentation/written-tabs-dropped]
[test: state indentation written with another whitespace character]

入力
([indentation/composite-states-input.mmd](../tests/fixtures/state/indentation/composite-states-input.mmd)):

```mmd
stateDiagram-v2
[*] --> Active
state Active {
[*] --> Working
        state Working {
Step1 --> Step2
}
}
```

出力
([indentation/composite-states-output.mmd](../tests/fixtures/state/indentation/composite-states-output.mmd)):

```mmd
stateDiagram-v2
  [*] --> Active
  state Active {
    [*] --> Working
    state Working {
      Step1 --> Step2
    }
  }
```

### 複合状態

注釈を挟んで見出しが続く場合、開始括弧のある行を最初のキーワードにそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
本文はさらに 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
その行をまたぐ値や保護された原文の境界は変えません。
引用符で囲んだ別名の説明は、内側の改行と余白を Db に含みます。
注釈を挟んで見出しが続く場合も、内側の改行は、変えると図が変わるため、
書かれたまま残します。
内側の余白は書かれたまま残します。

[corpus fixture: state/lex-string-line-separator-then-comment-line]
[fixture: composite-states/brace-on-the-line-after-a-name-after-comment]

[fixture: composite-states/header-completion-after-comment]
[fixture: composite-states/multiline-alias-label-kept]

複合状態と、本体を持つ別名の定義の `{` は、空白 1 つの後に、名前の行に置きます。
次の行に書かれた `{` は、その行に移します。
見出しの改行を残す場合（[複数行の文](#複数行の文)を参照）は、
後の行の `{` はその行に残します。
名前と `{` の間にコメントがあれば、改行を残します。
行の始めのディレクティブがあるときも、
ディレクティブで終わる行に `{` の行をつなぐ場合（詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照）を除いて、改行を残します。
`{` は `state` のキーワードにそろえ、間の注釈は 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
`{` を持つブロックの行は、名前と一緒でも、自分だけの行でも、
文と同じ段に置きます。
`{` の前の空白 1 つは class 図と同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、この空白を空白、タブ、
改行に与え、次の行の `{` を名前の行に移す形も与えます。
Prettier は、`class A{}` も、`class A`、改行、`{}` も、
`class A {}` と印字します。

[fixture: composite-states/split]
[fixture: composite-states/brace-after-one-space]
[fixture: composite-states/alias-brace-on-next-line]
[fixture: composite-states/directive-before-body]
[fixture: multi-line-statements/brace-after-comment-line-kept]
[fixture: multi-line-statements/brace-after-directive-joined]

名前の行と `{` の間の空行は、その空行と `{` の間にコメント行がある場合だけ、
残します。
最後のコメント行の後と、コメント行がないときの名前の行の後には、
空行を印字しません。
そこに空白とタブだけの行がある場合も同じです。
mermaid.js はそこの空行を文の終わりと読み、`{` を拒否するからです。
ディレクティブだけの行は、ディレクティブが取り除かれると同じ空行になるので、
コメント行に数えません。
ここまでのことは、本体が空でも同じです。

[fixture: composite-states/whitespace-line-before-body-removed]
[fixture: composite-states/empty-line-before-directive-before-body-removed]
[fixture: composite-states/empty-line-after-comment-before-body-removed]
[fixture: composite-states/empty-line-before-comment-line-before-body-kept]
[fixture: composite-states/whitespace-line-before-empty-body-removed]
[fixture: composite-states/empty-line-after-comment-before-empty-body-removed]
[fixture: composite-states/empty-line-before-directive-and-empty-body-removed]
[fixture: composite-states/empty-line-before-comment-line-before-empty-body-kept]
[fixture: composite-states/empty-line-before-directive-then-comment-kept]
[fixture: composite-states/alias-comment-before-empty-body]
[fixture: composite-states/comment-after-name-before-empty-body]
[fixture: composite-states/whitespace-line-before-body-with-directive-removed]
[fixture: composite-states/nested-alias-directive-before-empty-body]
[test: U+2028 on a line before the empty body of a state]
[test: rejects an empty line after the comment on a state name before its body]

そこにディレクティブの行を印字し、
段の字下げが空のとき (`tabWidth: 0` で `useTabs` がないとき) は、
ディレクティブの前に空白を 1 つ印字します。
空白がないと、
互いに接するディレクティブの行は上の空行になるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: composite-states/directive-line-before-body-zero-width] [fixture:
composite-states/directive-line-after-comment-before-body-zero-width]
[fixture: composite-states/directive-line-before-body-zero-width-tabs]

名前の行の末尾にディレクティブがあるときは、空白とタブだけの行や、
U+2028 か U+2029 だけの行が間にあっても、`{` の行を名前の行につなぎます。
`{` と同じ行でその前に別のディレクティブがあるときも同じです。
本体が空でも、ディレクティブの周りの空白は 1 行に書いたときと同じにします。
ただし、`{` に `%%` のコメントが接するときと、
行をつなぐと mermaid.js が無視する `;` が変わるときは、
空行を取り除いても改行を残します（[複数行の文](#複数行の文)）。

[fixture: composite-states/whitespace-line-after-directive-before-body-joined]
[fixture: composite-states/whitespace-line-after-directive-before-empty-body-joined]
[fixture: composite-states/alias-tab-before-directive-joined]
[fixture: composite-states/directive-touching-name-joined]
[fixture: composite-states/directive-with-surrounding-blanks-joined]
[fixture: composite-states/whitespace-line-between-directives-joined]
[test: U+2028 on a line between a directive and an empty state body]
[test: U+2029 on a line between a directive and an empty state body]
[test: U+2028 on a line between a directive and a state body with a statement]
[fixture: composite-states/brace-touching-comment-after-whitespace-line]
[fixture: composite-states/brace-touching-comment-before-statement]
[fixture: composite-states/semicolon-after-whitespace-line-kept]

`state A { B --> C }` のように 1 行に書かれた本体は行に分け、区切りの `--` は、
周りの文と同じ段に、行に単独で置きます。
[requirement](./requirement.ja.md#本体) の本体は、空でない内容と閉じる `}` を、
それぞれ別の行に置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
1 行に書かれた複合状態の本体にも、この形を与えます。

[fixture: composite-states/split]
[fixture: composite-states/split-several-statements]
[fixture: composite-states/split-nested]
[fixture: composite-states/split-alias-body]
[fixture: composite-states/divider-on-own-line]
[fixture: composite-states/split-directive-in-body]

`}` の直後の、行の規則が無視する `;` は、その行にほかの `;` がなく、
`;` の後ろに U+2028 と U+2029 以外の空白しかなければ消し、
`}` は単独の行に置きます。
`state "style:#x" as S { B --> C };` は `;` なしで印字します。
対象にするどの版も、2 つのテキストを同じに描きます。
`state "style:#x" as S { B --> C }; %%{a}%%` のように、
`;` の後ろに同じ行でディレクティブ、コメント、文、U+2028、
U+2029 が続くところでは、`}` と `;` を行に残します。
ディレクティブの中の `;` もほかの `;` です。
その `;` が行をまとめて残すためです。
詳しくは[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。
`state "style:#x" as S { B --> C %%{a;}%% };` は `;` を残します。
後に続く閉じが自分の行に移るときは、そこで行が終わるので、
その閉じより後ろにあるものは数えません。
`}; } %%{a;}%%` では、1 つ目の `;` を消します。

[fixture: composite-states/closing-brace-before-ignored-semicolon-dropped]
[fixture: composite-states/closing-brace-before-ignored-semicolon-kept-beside-a-directive-with-a-semicolon]
[fixture: composite-states/closing-brace-before-ignored-semicolon-kept-after-a-directive-before-the-state]
[fixture: composite-states/closing-braces-before-a-directive-with-a-semicolon]
[fixture: composite-states/closing-brace-before-ignored-semicolon-kept-before-a-directive]
[fixture: composite-states/closing-brace-before-ignored-semicolon-kept-before-a-comment]
[fixture: composite-states/closing-brace-before-ignored-semicolon-kept-before-a-statement]
[test: a form feed after the `;` that follows the `}` of a composite state]
[test: U+2028 after the `;` that follows the `}` of a composite state]
[test: U+2029 after the `;` that follows the `}` of a composite state]

入力
([composite-states/split-input.mmd](../tests/fixtures/state/composite-states/split-input.mmd)):

```mmd
stateDiagram-v2
state A { B --> C }
state D
{
E
}
state F { G -- H }
```

出力
([composite-states/split-output.mmd](../tests/fixtures/state/composite-states/split-output.mmd)):

```mmd
stateDiagram-v2
  state A {
    B --> C
  }
  state D {
    E
  }
  state F {
    G
    --
    H
  }
```

括弧の間に空白しかない空の本体は、どう書かれていても、`{}` と印字します。
Prettier が `x = { }` を `x = {}` と印字するのと同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
何もない波括弧の中に空白を置きません。

[fixture: composite-states/empty-unified]
[fixture: composite-states/empty-unified-lines]

入力
([composite-states/empty-unified-input.mmd](../tests/fixtures/state/composite-states/empty-unified-input.mmd)):

```mmd
stateDiagram-v2
state A {}
state B {   }
state C {
}
state "d" as E {}
```

出力
([composite-states/empty-unified-output.mmd](../tests/fixtures/state/composite-states/empty-unified-output.mmd)):

```mmd
stateDiagram-v2
  state A {}
  state B {}
  state C {}
  state "d" as E {}
```

`{` の直前の `%%` は、`{` まで書かれたまま残します。
直前の `state X` の行に結ぶと、対象にする版の一部で図が変わり、別の一部の版は、
結んだ形を描くときにエラーで止まります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`state X` の次の行の `%%{}` は、
mermaid.js が読まない `%%` を持つ X の本体を開きます。
一方、1 行の `state X %%{}` は、X と、空の本体を持つ複合状態 `%%` です。
また、`%%` の後に空白があるとコメントになります。

[fixture: composite-states/percent-before-body-kept]
[fixture: composite-states/percent-before-body-drawn]
[fixture: composite-states/percent-space-brace-comment]

コメントより前は、ほかの場所と同じように印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行の中で何かの後に立つコメントの前に空白を 1 つ置き、
Prettier は `x = 1;   // c` を `x = 1; // c` と印字します。
行末には空白とタブを置きません。
`state   X   %%   c` と次の行の `{` は、`state X %%   c` と `{` になり、
コメント行が続く `state` の後の空白は落ちます。

[fixture: composite-states/compat-comment-after-name-before-body]
[fixture: composite-states/header-completion-after-comment]

別名の定義は例外です。
`state "d" as X` では、
id と同じ行の `%%` のコメントとの間の空白とディレクティブを、
書かれたまま印字します。
後に `{` が同じ行か後の行で続く場合も同じです。
mermaid.js 10.9.8 から 11.14.0 はそれらを id の一部として読み、
その id は SVG の状態の要素の id になります。
そのため、規則 1 が与える空白 1 つでは別の id になります。
`state "d" as X   %%   c` と次の行の `{` は、書かれたままにします。
U+2028 と U+2029 はコメントにとって行の終わりなので、
その後のコメントはほかの場所と同じように印字し、
コメントが後に無いディレクティブには空白 1 つを置きます。

[fixture: composite-states/alias-comment-gap-before-body-kept]
[fixture: composite-states/alias-comment-gap-before-same-line-brace-kept]
[fixture: composite-states/alias-comment-gap-no-body-kept]
[fixture: composite-states/alias-comment-gap-directive-kept]
[fixture: composite-states/alias-comment-touching-kept]
[fixture: composite-states/alias-comment-line-before-body]
[fixture: composite-states/alias-directive-gap-one-space]
[test: state: a no-break space before a comment after the id of an alias definition]
[test: state: U+2028 before a comment after the id of an alias definition]

行の始めにあり、`%%` のコメントが接している `{` は、その行に残します。
コメントは接したままにし、`{` の横のディレクティブも書かれたまま印字します。
`state X` の次の行の `{%% c` は、そのまま印字します。
mermaid.js 10.9.8 と 11.7.0 は、そのような `{` をコメントと一緒に読み飛ばし、
X の本体を描きません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形は、
`{` を名前の行に置くか、コメントの前に空白を置く形で、
どちらでも `{` が本体を開きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
名前の行に書かれた `{` と、コメントの前に空白がある `{` は、
対象にするどの版でも本体を開きます。
そのため、`state X {%% c` と、`state X` の次の行の `{ %% c` は、
`state X { %% c` と印字します。

[fixture: composite-states/brace-touched-by-comment-kept]
[fixture: composite-states/brace-comment-one-space]
[test: state: a U+2028 before a `{` that a comment touches]

`{` の前の空の説明ブロックも、書かれたまま残します。
`state "d" as A` の次の行の `accDescr {} {` では id は `A` ですが、
1 行に書くと id は `A accDescr {}` になり、
本体を mermaid.js は拒否するからです。

[fixture: composite-states/empty-block-before-body-kept]

mermaid.js が無視する、`{` の前の `state` も、書かれたまま残します。
`state "d" as A` と次の `state {` の行を結ぶと、SVG が変わるからです。

[fixture: composite-states/ignored-state-before-body-kept]
[corpus fixture: state/gram-ignored-state-before-alias-body-next-line]

名前のない `state` は、mermaid.js が受理して何も読まない独立した文なので、
周りの文と同じ段に印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この段を与えます。
Prettier は、ブロックの中の行を、何を持つ行でも同じ段に印字するためです。

[fixture: composite-states/state-keyword-alone]
[corpus fixture: state/lex-state-keyword-alone]

ディレクティブだけの本体は、`{` の行に書かれていればその行に残し、
波括弧の中に空白を置きません。
`state X { %%{init: {}}%% }` は `state X {%%{init: {}}%%}` と印字します。
`}` が次の行にあっても同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
Prettier は、コメントだけを持つ 1 行の波括弧を `{/* c */}` と印字するためです。
ディレクティブだけを持つ 1 行の説明ブロックにも、空白はありません。
詳しくは [1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)
を参照してください。
コメントは単独の行に置くので、コメントだけの本体は本体として印字します。

[fixture: composite-states/empty-body-directive-and-comment]

入力
([composite-states/percent-before-body-kept-input.mmd](../tests/fixtures/state/composite-states/percent-before-body-kept-input.mmd)):

```mmd
stateDiagram-v2
state X
%%{}
state Y %%{}
```

出力
([composite-states/percent-before-body-kept-output.mmd](../tests/fixtures/state/composite-states/percent-before-body-kept-output.mmd)):

```mmd
stateDiagram-v2
  state X
%%{}
  state Y %%{}
```

入力
([composite-states/empty-block-before-body-kept-input.mmd](../tests/fixtures/state/composite-states/empty-block-before-body-kept-input.mmd)):

```mmd
stateDiagram-v2
state "d" as A
  accDescr {} {
B
}
state X ""
accDescr {}{
C
}
```

出力
([composite-states/empty-block-before-body-kept-output.mmd](../tests/fixtures/state/composite-states/empty-block-before-body-kept-output.mmd)):

```mmd
stateDiagram-v2
  state "d" as A
  accDescr {} {
    B
  }
  state X ""
accDescr {}{
    C
  }
```

`state` の名前の後に続く文は、`{` を含むときは、書かれた行のまま残します。
`{` を名前の行に結ぶ形を、対象にする版の一部が拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
状態の文脈は、名前、その後の改行、次の行の `{` までを、
`{` の前の 2 つの名前として読み、mermaid.js はそれを拒否するからです。
`state foo` に `state B {` の行が続くと拒否されますが、
`state B` に `{` の行が続くと受理されます。
対象にする版の一部が結んだ形を拒否するので、`{` はその名前の行に移しません。
id を次の行に書いたノートの行も、書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: composite-states/brace-after-state-name-kept]

ディレクティブやコメントの中の `{` は本体ではないので、
そのような `{` だけを含む文は、ほかと同じように整形します。

[fixture: statements-one-per-line/directive-after-state-name-formatted]
[fixture: statements-one-per-line/comment-brace-after-state-name-formatted]

入力
([composite-states/brace-after-state-name-kept-input.mmd](../tests/fixtures/state/composite-states/brace-after-state-name-kept-input.mmd)):

```mmd
stateDiagram-v2
state foo
state B
{
X
}
state bar
note "x" as
accDescr {}
 N1
```

出力
([composite-states/brace-after-state-name-kept-output.mmd](../tests/fixtures/state/composite-states/brace-after-state-name-kept-output.mmd)):

```mmd
stateDiagram-v2
  state foo
  state B
{
    X
  }
  state bar
  note "x" as
accDescr {}
  N1
```

### Header

`stateDiagram` は `stateDiagram-v2` と印字します。
[規則 3](./printed-form.ja.md#3-綴り)が与える形で、
mermaid.js の文書の例は `stateDiagram-v2` を 17 回、`stateDiagram` を 5 回使い、
対象にするどの版も両方を同じに描きます。
テキストが `state.defaultRenderer` を `dagre-wrapper` 以外にするときは、
2 つの名前が別の描画処理を選ぶことがあるので、書かれた名前を保ちます。
`state` が対応表でも `null` でもないとき、
1 つだけの `init` ディレクティブに `config` があるとき、
整形ツールが設定を読み落とし得るときも保ちます（詳しくは
[ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)）。

[fixture: header/spellings-renamed]
[fixture: indentation/header-without-v2-renamed]
[fixture: header/state-diagram-renamed]
[fixture: header/state-diagram-kept-with-renderer]
[fixture: header/state-diagram-kept-with-list-settings]
[fixture: header/state-diagram-kept-with-directive-config]

入力（エスケープ表記）: `"stateDiagram\nSTATE \"legacy\" AS old"`.

出力
([header/spellings-renamed-output.mmd](../tests/fixtures/state/header/spellings-renamed-output.mmd)):

```mmd
stateDiagram-v2
  state "legacy" as old
```

### Keyword case

表にあるキーワードは、そこで示す大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
その中には、`<<choice>>`、`<<fork>>`、`<<join>>` と印字する `<<CHOICE>>`、
`<<FORK>>`、`<<JOIN>>`、`accTitle:`、`accDescr:` と印字する `ACCTITLE:`、
`ACCDESCR:` と、`AS`、`END`、`DIRECTION TB` があります。
向きの値の `bt` と `rl` は `BT` と `RL` と印字します。
右側のノートの位置 `RIGHT OF` は、例が書くとおりの `right of` と印字します。
mermaid.js は、位置が書かれたまま `left of` のノートだけを左に描き、
ほかのノートはすべて右に描きます。
コードは固定した版の
[dataFetcher.ts](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/state/dataFetcher.ts#L437-L440)
を参照してください。
対象にする版はすべて、`note RIGHT OF` と `note right of` を同じに描きます。
描いた結果は
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
にあります。
位置は書かれた綴りのまま持つので、整形後の文章の Db はそこだけ違いますが、
描画は変わりません。
`LEFT OF` は残します。
`state "x" AS y` の後では、対象にする版の mermaid.js のすべてが、
`note LEFT OF y: left` と `note left of y: left` の形状を違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: keyword-case/pseudo-states-one-form]
[fixture: keyword-case/accessibility-alias-direction-one-form]
[fixture: keyword-case/note-right-of-one-form]
[fixture: keyword-case/direction-values-one-form]

入力（エスケープ表記）:
`"stateDiagram-v2\nACCTITLE: title\nACCDESCR: description\nstate \"x\" AS y\nDIRECTION TB\nnote LEFT OF y: left\nnote RIGHT OF y: right\nnote left of y\nbody\nEND NOTE"`.

出力
([keyword-case/accessibility-alias-direction-one-form-output.mmd](../tests/fixtures/state/keyword-case/accessibility-alias-direction-one-form-output.mmd)):

```mmd
stateDiagram-v2
  accTitle: title
  accDescr: description
  state "x" as y
  direction TB
  note LEFT OF y : left
  note right of y : right
  note left of y
    body
  end note
```

### 1 行に 1 文

各文は 1 行に 1 つ置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[sequence](./sequence.ja.md#1-行に-1-文) の図も同じで、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
state 図には文を区切るものがなく、
`A --> B C --> D` のように 1 行に書かれた文は、それぞれの行に移します。

[fixture: statements-one-per-line/states]
[fixture: statements-one-per-line/split-then-comment]
[fixture: statements-one-per-line/split-with-directive-between]

次の 2 つは、行に書かれたまま残します。
対象にする版のうち、最も古いいくつかの版が、
行の残りをコメントや文の一部として読むからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
1 つは、最上位にあり、`%` の語で始まり、同じ行に、
`%` の語で始まらない後ろの文がある文です。
もう 1 つは、`:` を含み、同じ行に後ろの文がある `click` 文です。
`% not a comment` は、固定した版では状態 `%`、`not`、`a`、`comment` で、
`%a b` は状態 `%a` と `b` です。
対象にする版のうち古いものは、トークンが始まる所の `%` と行の残りを、
コメントとして読みます。
後ろの文が `%` の語で始まる場合は、行に単独で置いてもコメントなので、
`%a %b` は分け、`%a b %c` は残します。
語の中の `%`（`a%b c`）、複合状態の波括弧の中の `%`、
後ろに何もない `%`（`%a --> b`）は、対象にする版のどれも同じに読むので、
その文は自分の行に移します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`click A href "a:b" accDescr {}` は、
固定した版では click と空の説明ブロックです。
最も古い対象の版には click 文がなく、`:` を、
行の残りを越えて続く説明の始まりとして読みます。
`:` のない `click A href "u" accDescr {}` は、2 つに分け、
`:` がディレクティブの中にしかない場合も分けます。
行にあるディレクティブは、結果を変えません。
mermaid.js は、テキストを読む前にそれらを取り除くので、
`%%%{init: {}}%% a` は `% a` と読まれます。

[fixture: statements-one-per-line/percent-then-text-kept]
[fixture: statements-one-per-line/percent-word-then-text-kept]
[fixture: statements-one-per-line/percent-word-then-percent-word-split]
[fixture: statements-one-per-line/percent-word-text-percent-word-kept]
[fixture: statements-one-per-line/click-colon-in-directive-split]
[fixture: statements-one-per-line/percent-and-click-directive-then-text-kept]
[fixture: statements-one-per-line/percent-in-braces-split]
[fixture: statements-one-per-line/split]
[fixture: statements-one-per-line/click-without-colon-split]
[corpus fixture: state/spec-state-style-9ceea0dd]

`state` の後の名前は、`state` の行に残します。
`state a b` は 2 つの文で、`b` を行に単独で置くと状態 b を足しますが、
`state a b` は足さないからです。

[corpus fixture: state/lex-state-without-body]

`state x "" y` と `state z ""` の、mermaid.js が読まない `""` も同じです。
`state z ""` の `""` を自分の行に置くと、対象にするどの版も拒否するか、
状態として描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: statements-one-per-line/state-names-kept]

保持する `;` を含む行は、flowchart と同じく、
その行の文を残します（[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
state 図では、`;` は id の文字です。
flowchart と違って、説明ブロックの後ろに続くものは、
別の行に移ることがあります（[`;` を含む行](./compatibility.ja.md#-を含む行)
を参照）。

[fixture: statements-one-per-line/line-with-semicolon-kept]
[fixture: statements-one-per-line/line-with-ignored-semicolon-kept]

複合状態の `}` が印字した行の上でほかのテキストの後ろに続く行は（空の複合状態の
`}` は、`{` の行に続きます）、
行の規則がその行のどの `;` も無視できないときに分けます。
行をどこで改めても無視できないというのは、行に `style` か `classDef`、
その後の `:`、`#`、`;` がそろっていないことです。
そのとき mermaid.js は、新しい行のどの `;` も、1 行のときと同じように読みます。
そこで、その行は `;` のない行と同じように印字し、
各 `}` と各文を別の行に置きます。
ただし、空の複合状態の `}` は `{` の行に残ります。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間) が与える形です。

[fixture: statements-one-per-line/line-with-semicolon-split-at-closing-brace]
[fixture: statements-one-per-line/line-with-semicolon-split-at-empty-block]
[fixture:
statements-one-per-line/line-with-semicolon-split-at-closing-brace-of-an-alias]

規則が行の `;` を無視できるときは、後ろに文がある `}` を行に残します。
単独の行に移すと、文が `;` のない行に残ってしまうからです。

[fixture: statements-one-per-line/line-with-ignored-semicolon-closing-brace-kept]

入力
([statements-one-per-line/split-input.mmd](../tests/fixtures/state/statements-one-per-line/split-input.mmd)):

```mmd
stateDiagram-v2
A --> B C --> D
[*]x
A
click A href "https://example.com" accDescr {}
```

出力
([statements-one-per-line/split-output.mmd](../tests/fixtures/state/statements-one-per-line/split-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  C --> D
  [*]
  x
  A
  click A href "https://example.com" accDescr {}
```

入力
([statements-one-per-line/state-names-kept-input.mmd](../tests/fixtures/state/statements-one-per-line/state-names-kept-input.mmd)):

```mmd
stateDiagram-v2
state a b
state x "" y
state z ""
```

出力
([statements-one-per-line/state-names-kept-output.mmd](../tests/fixtures/state/statements-one-per-line/state-names-kept-output.mmd)):

```mmd
stateDiagram-v2
  state a b
  state x "" y
  state z ""
```

`direction` の前の文字が `%%` で始まる方向の文は、
説明ブロックの後やノートの `end note` の後の `%% direction LR` がその例で、
行の先頭ではコメントになり、mermaid.js が取り除きます。
そのような文は、次の 2 つのときに前の文の行に残し、
その行の文はまとめて残します。
1 つは文の中にコメント行があるときと、`direction` と値の間の改行が残るときで、
行の規則が無視する `;` より後のディレクティブに続く改行がその例です。
このとき 1 行目がコメントになると、後の文字が取り残されます。
ディレクティブの中の改行は数えません。
mermaid.js がディレクティブをコメント行より先に取り除くためです。
残らない改行は、文を単独の行に移すときも、ほかの方向の行と同じようにつなぎ、
そこにあるディレクティブは書かれたまま残します。
もう 1 つは、図で最後の方向の文であり、それがないと方向が変わるときです。
複合状態の本体にそのような文はありません。
mermaid.js は、そこの `%%` をコメントの始まりと読むからです。
ほかの所では、この決まりは何も残さず、
ほかの決まりで残らない文は 1 行に分けます。
描きは変わりません。
mermaid.js は `%%{` で始まるコメント行を取り除きません。
そのため `%%{ }%%` のように、ディレクティブを除いてもそう始まる文字は、
何もまとめて残しません。

[fixture: statements-one-per-line/percent-direction-after-empty-block-kept]
[fixture: statements-one-per-line/percent-direction-after-block-text-kept]
[fixture: statements-one-per-line/percent-direction-after-note-kept]
[fixture: statements-one-per-line/percent-direction-over-lines-kept]
[fixture: statements-one-per-line/percent-direction-line-break-beside-a-directive-joined]
[fixture: statements-one-per-line/percent-direction-last-of-two-kept]
[fixture: statements-one-per-line/percent-direction-already-given-split]
[fixture: statements-one-per-line/percent-direction-default-split]
[fixture: statements-one-per-line/percent-direction-before-later-direction-split]
[fixture: statements-one-per-line/percent-direction-directive-over-lines-split]
[fixture: statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-with-an-ignored-semicolon-and-a-directive-at-a-line-break-kept]
[fixture: statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-joined]
[fixture: statements-one-per-line/percent-brace-direction-split]
[test: state: keeps a direction line that starts with %% on the line of an empty block with U+2028]
[test: state: a %% direction statement joined after a directive and U+2028]
[test: state: keeps a %% direction statement over lines on a line with U+2028 after a description block]
[fixture: statements-one-per-line/percent-direction-before-a-direction-after-an-empty-block-kept]
[fixture: statements-one-per-line/percent-direction-before-a-direction-after-block-text-kept]

### 空行

空行の連続は 1 つにし、本体の先頭と末尾の空行は取り除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルやブロックの初めと終わりの空行を除きます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/end-of-text-dropped]
[fixture: blank-lines/around-comments-and-directives]
[fixture: blank-lines/whitespace-only-lines]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/state/blank-lines/collapsed-input.mmd)):

```mmd
stateDiagram-v2


A --> B



state C {

D


E

}
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/state/blank-lines/collapsed-output.mmd)):

```mmd
stateDiagram-v2
  A --> B

  state C {
    D

    E
  }
```

### トークンの間の空白

行の中で、2 つのトークンの間の空白とタブの連続は空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードとそれが取るものの間に空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
接しているトークンは接したまま残します。
flowchart と同じです。
（[トークンの間の空白](./flowchart.ja.md#トークンの間の空白)）。

ただし、別名の定義の語と擬似状態の印は、
空白 1 つを置きます（[別名](#別名)と[擬似状態](#擬似状態)を参照）。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/tabs-collapsed]
[fixture: whitespace-between-tokens/touching-class-kept]

遷移の中や単独の行にある状態参照の `:::` は、
前の状態にも後ろのクラスにも接します。
`A :::c` と `A ::: c` は `A:::c` になります。
クラスは文が 1 つの状態を指す仕方の一部で、`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: whitespace-between-tokens/css-class-touches-separator]

`state` 定義の `:::` は動かしません。
`state A :::c`、`state "x" as B ::: c`、`state C ::: c {` は、
空白が書かれていた隙間を空白 1 つのまま残します。
`state "y" as D:::c` は別名の規則で `state "y" as D :::c` になります。
`state A :::c` や `state C ::: c {` のような別名のない定義では、
前に空白がある `:::` とその後の語を、
mermaid.js は状態の名前の後のそれぞれの名前として読みます（仕様の
[state の文脈](../../spec/docs/diagrams/state.ja.md#state-の文脈)）。
その間の空白とタブに与える空白 1 つは、続けて並ぶ値の間の空白として、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。

[fixture: whitespace-between-tokens/css-class-in-definition-kept]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
状態参照の `:::` の前の U+2028 と U+2029 は、空白とタブと同じに、
前の状態に接して印字します。
ただし、[行区切り文字](#行区切り文字)が残す所は除きます。
`:::` の後のものは、そのまま残します。

[test: U+2028 before the `:::` of a state]
[test: U+2029 before the `:::` of a state]
[test: U+2029 after the `:::` of a state]

mermaid.js が読まない `""` も同じです。
状態に結び付けない独立したノート（`note "..." as ...`）の引用符は、
書かれたまま残します。
固定した mermaid.js は、`note "x" as N` の引用符を外した形、
`note x as N` を拒否するためです。

[fixture: whitespace-between-tokens/floating-note-quotes-kept]

`classDef` 文と `style` 文では、各スタイルの、キーのコロンの前に、空白を置かず、
値が空でなければ、後ろに空白を 1 つ置きます。
スタイルを区切る `,` は、ER と requirement と同じく、
[スタイルとクラス](./er.ja.md#スタイルとクラス)のとおり、前に空白を置かず、
後に空白 1 つを置きます。
`classDef c fill:#f00 , color:white` は、
`classDef c fill: #f00, color: white` になります。
スタイルの語と語の間の空白とタブの連続は、空白 1 つで印字し、
語と語の間に空白があるかどうかは、書かれたまま残します。
文字列、コメント、`url(` の括弧の中の連続と、
バックスラッシュの後ろのエスケープは、CSS が値の一部として読むので、
書かれたまま残します。
エスケープは、16 進数字とその直後の空白かタブ 1 文字、
または 16 進数字が続かないときの次の 1 文字です。
コメントと `url(` の括弧の中にある `,` の前後の空白も、
書かれたまま残します（下を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブにこの形を与えます。
キーのコロンは、CSS の `color: red` のように、前に空白を置かず、
後ろに空白を 1 つ置きます。
コンマは前に空白を置かず、後ろに 1 つ置きます。
Prettier は CSS の `font-family: a,b` を `font-family: a, b;` と印字します。
続けて並ぶ値の間は空白 1 つです。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: whitespace-between-tokens/style-words-run-spaced]
[fixture: whitespace-between-tokens/style-string-runs-kept]
[fixture: whitespace-between-tokens/style-url-runs-kept]
[fixture: whitespace-between-tokens/style-comment-runs-kept]
[fixture: whitespace-between-tokens/style-backslash-run-spaced]
[fixture: whitespace-between-tokens/style-hex-escape-run-spaced]

`classDef` と `style` の文の、最初のスタイルの前にあるディレクティブは、
[ディレクティブ](#ディレクティブ) のとおり両側に空白 1 つを置きます。
`style A %%{init: {}}%%fill:#f00` は `style A %%{init: {}}%% fill: #f00`
と印字します。
mermaid.js はディレクティブを取り除き、この文を読む対象の版はどれも、
2 つの形を同じに描きます。

[fixture: whitespace-between-tokens/style-directive-space-added]
[fixture: whitespace-between-tokens/style-directive-run-collapsed]
[fixture: whitespace-between-tokens/classdef-directive-space-added]

スタイルのキーのコロンは、バックスラッシュがエスケープせず、文字列、コメント、
`url(` にも含まれない最初の `:` です。
CSS は `\:` を名前の 1 文字として読み、キーのコロンとは読まず、
文字列と `url(` の括弧の中の文字は値の文字として読み、
コメントの文字は宣言の一部ではないからです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`style A --c\:d:red,fill:var(--c\:d)` は、
`style A --c\:d: red, fill: var(--c\:d)` に、`classDef k /*a:b*/fill:red` は、
`classDef k /*a:b*/fill: red` に、`style A font-family:'a','c  :  d'` は、
`style A font-family: 'a', 'c  :  d'` に、`style A fill:red,url(http://x)` は、
`style A fill: red, url(http://x)` になります。
Prettier は、CSS の文字列と `url(` の括弧の中の `:` を書かれたまま印字します。
閉じていない文字列と `url(` は、CSS の読み方でスタイルの残りを含みます。
`style A font-family:'a  :  b` は `style A font-family: 'a  :  b` になります。
`style A fill:red,url(http://x  :  y` は、
`style A fill: red, url(http://x  :  y` になります。
`classDef k font-family:'a  :  b` は `classDef k font-family: 'a  :  b` に、
`classDef k fill:url(http://x  :  y` は `classDef k fill: url(http://x  :  y`
になります。
閉じていない文字列と `url(` の形は、空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、
閉じていない文字列と `url(` を構文エラーにするので（CSS の
`a { font-family: 'a:b }` と `a { fill: url(a:b }`）、その形は印字しません。
同じテキストを閉じたものでは、
`:` の前後の空白を書かれたまま印字します（`'a  :  b'` と `url(a  :  b)`
はそのままです）。
そのため、文字列や `url(` を閉じても、中の `:` の前後の空白は変わりません。
キーの `:` の直後にある単一引用符で始まる閉じていない文字列を持つ `classDef`
は、`:` をキーのコロンとして印字した形（`classDef k font-family:'a: b`）と、
対象にするどの版でも違って描かれます。
ほかの値の後ろにある単一引用符で始まる閉じていない文字列を持つ `classDef` と、
キーの `:` の直後にある閉じていない `url(` を持つ `classDef` は、
同じく `:` をキーのコロンとして印字した形（`classDef k font-family:x,'a: b`、
`classDef k fill:url(http://x: y`）と、対象にする版の一部が違って描きます。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/class-def-colon-escaped-kept]
[fixture: whitespace-between-tokens/style-colon-escaped-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-comment-kept]
[fixture: whitespace-between-tokens/style-colon-in-string-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-string-kept]
[fixture: whitespace-between-tokens/style-colon-in-url-kept]
[fixture: whitespace-between-tokens/style-colon-in-open-url-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-open-string-after-key-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-open-url-after-key-kept]
[fixture: whitespace-between-tokens/class-def-colon-in-open-string-after-value-kept]

同じ行で、`classDef` の最後の語の後ろ、
ディレクティブを始めない `%%` の前にある空白、タブ、改ページの連続は、
別の理由で行を書かれたまま残す場合を除き、空白 1 つで印字します。
`style` は改ページを残します。
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
スタイルの 2 つの語の間の空白とタブを、空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字する形です。
`%%` とその後ろのテキストは、それを含むスタイルの語です。

[test: prints a form feed before a comment as one space]
[test: keeps a form feed before a comment where a version that counts reads the text as words]

mermaid.js は state 図では `,` の前後の空白を何もないものとして読むので、
その空白では Db は変わりませんが、`:` の前後の空白は Db に残します。
描かれる図は同じです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/style-colon-spaced]

スタイルに 2 つ目の `:` がない `style` 文は、
コンマの前後の空白を書かれたままにします。
`style A fill:rgb(1,2,3)` と `style A fill:a,b,c` と `style A fill,stroke:red`
は、`:` の後の空白を除いて、そのまま印字します。
対象にする版のうち最も古い mermaid.js は、state 図に `style` 文を持たず、
そのような行を、状態と、
その 1 つの説明として読みます（`a,b,c` は状態 `fill` の説明です）。
説明はそのまま描かれるので、コンマの後の空白はテキストを変えます。
2 つ目の `:` がある行は、
その版が拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。
文字列が囲む `,` も例外ではありません。
`style A content:"a , b"` は `style A content: "a , b"` と印字します。
対象にするほかの版は、
これを `style A content: "a, b"` と同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`,` から離れた文字列の中の空白とタブの連なりと、文字列の中の `:` は、
どちらも文字列の文字なので、
書かれたまま残します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。
`style A content:'a ,  b   c'   x   y` は、
`style A content: 'a , b   c' x y` と印字します。
`style A content:'a ,  b:c   d'   x   y` は、
`,` の後のスタイルに `:` があるので、
`style A content: 'a, b:c   d' x y` と印字します。

[fixture: whitespace-between-tokens/style-color-function-commas-kept]
[fixture: whitespace-between-tokens/style-description-commas-kept]
[fixture: whitespace-between-tokens/style-string-comma-kept]
[fixture: whitespace-between-tokens/style-string-run-after-comma-kept]

ここではバックスラッシュは `,` をエスケープしません。
`fill:a\,b ,stroke:c` は `fill: a\, b, stroke: c` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
このコンマの前後の空白とタブを、
Prettier が CSS のコンマに置く空白と同じにします。
`font-family:a\,b ,c` は `font-family: a\, b, c;` と印字します。
バックスラッシュの後で `:` の前にある空白は残します。
その空白の後ろの空白は除きます。
残る空白は、コロンの横の空白ではありません。
CSS はバックスラッシュの後の文字を、名前の文字として読むからです。
名前の末尾でエスケープされた空白は残します。
キーの `:` の前の余分な空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。

[fixture: whitespace-between-tokens/style-backslash-before-comma]

同じく、16 進のエスケープの後ろで `:` の前にある最初の空白も残し、
その後ろの空白は除きます。
16 進のエスケープは、バックスラッシュと 1〜6 桁の 16 進数字です。
`classDef k fil\6c   :red` は `classDef k fil\6c : red` と印字します。
CSS はエスケープの後ろの空白 1 つをエスケープの一部として読むので、
それは `:` の前の隙間ではなく、これを除いた `classDef` は、
対象にする版の一部が画素の同じ別の SVG に描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/class-def-colon-hex-escape-space-kept]
[fixture: whitespace-between-tokens/style-colon-hex-escape-space-kept]

ここでは、スタイルの末尾のバックスラッシュの後の空白は読まれません。
`style S1 stroke-width:3px\ ,stroke:#0f0` は、
`style S1 stroke-width: 3px\, stroke: #0f0` と印字します。
画素は同じでした（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
コンマの前の空白をなくし、後ろに空白 1 つを置きます。
Prettier が CSS の `font-family:a\ ,b` を `font-family: a\, b;`
と印字する形です。

[fixture: whitespace-between-tokens/style-backslash-space-dropped]
[fixture: whitespace-between-tokens/style-colon-escaped-space-kept]
[fixture: whitespace-between-tokens/style-colon-escaped-space-run-dropped]

スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがあるとき、空白だけのスタイルがあるとき、
スタイルにディレクティブの外の改行があるか、行に保つ `;` があるときは、
文のスタイルを書かれたままにします。
文の中のほかのディレクティブは、スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
ただし、[複数行の文](#複数行の文)のとおりに行をつなぐ文は除きます。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
最初のスタイルの前の隙間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
その隙間に改行が残るときは、そこのディレクティブを理由に、
スタイルを書かれたままにはしません（[複数行の文](#複数行の文)を参照）。
最後のスタイルの後ろのディレクティブは文の一部ではなく、文は普通に整形します。
U+2028 と U+2029 より前にある、ディレクティブを始めない `%%` は、
それを含むスタイルの一部で、そのスタイルの中の空白は、
ほかのスタイルと同じに印字します（`style A fill:green   %%   note` は
`style A fill: green %% note` に、
`classDef c fill:blue %%   note,   stroke:red` は
`classDef c fill: blue %% note, stroke: red` になります）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/style-comment-mark-and-directive-after-last-style-formatted]
[fixture: whitespace-between-tokens/style-percent-text-spaced]
[fixture: whitespace-between-tokens/comma-kept]
[fixture: whitespace-between-tokens/style-comma-spaced]
[fixture: whitespace-between-tokens/style-comma-beside-directive]
[fixture: whitespace-between-tokens/style-comma-with-kept-semicolon-kept]
[fixture: whitespace-between-tokens/style-directive-space-added]
[fixture: whitespace-between-tokens/style-directive-run-collapsed]

スタイルの間の U+2028 と U+2029 は、その場所に残します。
ただし、`classDef` 文と `style` 文の、
2 つのスタイルの間の `,` に隣り合うものは、空白とタブと同じに印字します。
文字列、コメント、`url(`、属性のために残す括弧が持つ `,` は除きます。
[行区切り文字](#行区切り文字)が残す所は除きます。

[test: U+2028 before the comma of a state classDef statement]
[test: U+2029 after the comma of a state classDef statement]
[test: U+2028 before the comma and a direction keyword of a state classDef statement]
[test: U+2028 before a comma in a string of a state classDef statement]
[test: U+2028 before the comma and at the end of a state classDef statement]
[test: U+2029 before the colon of a style that follows a comma in a style statement of a state]

`""` の前に空白が書かれているかどうかは保ちます。
`state x"" {` の `""` の前に空白を足すと、
対象にするどの版でも図が変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/quotes-before-brace-kept]

表にあるキーワードは、そこで示す大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`STATE A {` は `state A {`、`DIRECTION lr` は `direction LR`、
`<<CHOICE>>` は `<<choice>>` です。
表にないキーワード（`STYLE`、`CLASSDEF`）は、書かれた大文字小文字を保ちます。
例が書かない `scale`、`width`、`hide empty description` は、
文法の綴りの小文字で印字します。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形) を参照してください。
`STYLE` と `CLASSDEF` は、mermaid.js が独自の規則で読みます。
（[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)）。
左側のノートの位置 `LEFT OF` は、
大文字小文字を変えると対象にするどの版でも図が変わるため、書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/keyword-case-one-form]
[fixture: whitespace-between-tokens/keyword-case-more-one-form]
[fixture: keyword-case/pseudo-states-one-form]
[fixture: keyword-case/accessibility-alias-direction-one-form]

`:` で始まるスタイルと、バックスラッシュと空白の後に `:` があるスタイルも、
ほかのスタイルと同じく、`:` の後ろに空白を 1 つ置き、
語と語の間の連続は空白 1 つで印字します。
これも空白とタブに上の規則 1 が与える形です。
空でない名前がエスケープした空白で終わるときの `:` はキーのコロンなので、
値が空でなければ、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その後ろの空白とタブに空白 1 つを与えます。

`style A :  red   x` は `style A : red x` と印字します。

[fixture: whitespace-between-tokens/style-colon-first-run-spaced]
[fixture: whitespace-between-tokens/style-escaped-space-run-spaced]

`style A ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style A : :b` と印字します。
`style A :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: whitespace-between-tokens/style-colon-at-start-forms]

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
`,` と `:` の間に、周りが空白とタブだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: whitespace-between-tokens/style-colon-after-comma-touching]
[fixture: whitespace-between-tokens/style-colon-after-comma-spaced]
[fixture: whitespace-between-tokens/style-colon-after-comma-empty-value-and-double-colon]
[fixture: whitespace-between-tokens/style-colon-after-comma-directive-kept]

`classDef` のスタイルは、図のスタイルシートに入ります。
mermaid.js はスタイルを順に並べるので、CSS は 1 つのテキストとして読みます。
最初の `:` がルールのセレクターを終わらせるスタイルは、
名前と値の組ではなくルールです。
`classDef k a:hover {color:red}` は、
宣言 `color:red` を持つルール `a:hover` になり、
`classDef k :is(span) {color:red}` は、ルール `:is(span)` になります。
そのようなスタイルでは、`:` の前後の空白の有無を書かれたまま残し、
空白とタブの連続は空白 1 つで印字します。
`classDef k a :  hover {color:red}` は、
`classDef k a : hover {color:red}` と印字します。
`:` の前の空白はセレクターの一部です。
対象にする版の中には、`:` の後ろに空白があるとルールを描かない版があります。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形にすると、
図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: whitespace-between-tokens/class-def-rule-colon-touching-kept]
[fixture: whitespace-between-tokens/class-def-rule-colon-spaced]
[fixture: whitespace-between-tokens/class-def-rule-first-style-spaced]

スタイルの最初の `:` は、バックスラッシュがエスケープせず、文字列、コメント、
`url(` も囲まない最初の `:` です。
その `:` がセレクターを終わらせるのは、その後ろに、
テキストを終わらせる次の `,` より前に `{` があり、
その前に次のどれもないときだけです。
閉じていない `{`、開いている丸括弧や角括弧、
カスタムプロパティの名前（`--` で始まる名前）です。
規則の全体は
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
にあります。
最初の `:` が丸括弧や角括弧の中にない、ほかのスタイルは、
ほかのスタイルと同じ形で印字します。
`classDef k fill:red,a {color  :  red}` は、
`classDef k fill: red, a {color: red}` と印字します。
その `:` はブロックの中にあり、空白はセレクターの一部ではないからです。
`classDef k --x : {a:b}` は、`classDef k --x: {a:b}` と印字します。
CSS はカスタムプロパティの値をそのまま読むからです。
`classDef k content   :   "{"` は、`classDef k content: "{"` と印字します。
`{` を文字列が囲むからです。
`classDef k a:hover,b:hover {color:red}` は、
`classDef k a: hover, b:hover {color:red}` と印字します。
最初の `:` と `{` の間の `,` がテキストを終わらせるからです。
文字列は `:` も囲みます。
`classDef k div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` は、
文字列を書かれたまま残し、`{background: yellow}` と印字します。
波括弧の中でも `,` はスタイルを終わらせ、
その後のスタイルはほかのスタイルと同じ形で印字します。

[fixture: whitespace-between-tokens/class-def-rule-colon-in-block-spaced]
[fixture: whitespace-between-tokens/class-def-rule-comma-in-block-spaced]
[fixture: whitespace-between-tokens/class-def-rule-brace-before-colon-and-custom-property-spaced]
[fixture: whitespace-between-tokens/class-def-rule-brace-in-string-or-comment-spaced]
[fixture: whitespace-between-tokens/class-def-rule-brace-escaped-or-in-url-spaced]
[fixture: whitespace-between-tokens/class-def-rule-comma-before-brace-spaced]
[fixture: whitespace-between-tokens/class-def-rule-colon-in-string-kept]

文字列、コメント、`url(`、丸括弧、
角括弧が囲む `,` はテキストを終わらせないので、
セレクターはその後のスタイルへ続きます。
`classDef k :is(div,span)  :  hover {color:red}` は、
`classDef k :is(div, span) : hover {color:red}` と印字します。
`,` の後は空白 1 つで、
2 つ目のスタイルの `:` の周りの空白は書かれたまま残ります。
`classDef k :is(div,a:hover) {color:red}` の `a:hover` の `:` は、
丸括弧が開いているので、書かれたまま残します。
`classDef` では、mermaid.js はスタイルごとに両端の空白を取り除きます。
スタイルを終わらせる `,` を文字列が囲む場合も同じなので、
その `,` の前後の空白はスタイルシートに入りません。
そのため、ほかの `,` と同じく、前には置かず、後に空白 1 つを置き、
文字列の残りは書かれたまま残します。
`classDef k div:not([x="a,  b  c"]) {background:yellow}` は、
`classDef k div:not([x="a, b  c"]) {background: yellow}` と、
`classDef k content:"a ,  b"` は `classDef k content: "a, b"` と印字します。
どちらの形も描いて確かめ、
対象にする版のすべてが同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/class-def-rule-comma-in-selector-kept]
[fixture: whitespace-between-tokens/class-def-string-comma-spaced]

文を終わらせる `;` は落とし、その前のスタイルも同じに読みます。
`classDef k a:hover {color:red};` は、
`classDef k a:hover {color:red}` と印字します。
そのようなスタイルの中のディレクティブは、文を書かれたまま残す理由になりません。
`classDef k fill:red ,  a:hover {col%%{init: {}}%%or:red};` は
`classDef k fill: red, a:hover {col%%{init: {}}%%or:red}` と印字します。

[fixture: whitespace-between-tokens/class-def-rule-semicolon-kept]
[fixture: whitespace-between-tokens/class-def-rule-directive-kept]

`style` 文を受理する版は、対象にする版のうち、両方の形を同じに描くので、
そのスタイルはほかのスタイルと同じ形で印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`style A fill:red,a:hover {color:red}` は、
`style A fill: red, a: hover {color:red}` と印字します。

[fixture: whitespace-between-tokens/style-rule-colon-spaced]

コメントと `url(` の括弧が囲む `,` は、`style` でも `classDef` でも、
前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b)` は、`style A fill: url(a ,  b)` と、
`classDef k fill:url(a,b)` は、`classDef k fill: url(a,b)` と、
`style A fill:red /* a ,  b */` は、
`style A fill: red /* a ,  b */` と印字します。
コメントの後ろや閉じ括弧の後ろにある `,` は、ほかの `,` と同じ形で印字し、
`classDef k fill:url( a,b )` は、
括弧の両端の空白とタブを取り除いて `classDef k fill: url(a,b)` と印字し、
スタイルに 2 つ目の `:` がない `style A fill:url( a,b )` はそれを残し、
`style A fill:url( a,b ),stroke:red` は `style A fill: url(a,b), stroke: red`
と印字します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)を参照）。
ただし、設定の中の値を比べるセレクターが括弧の中の空白の入る属性を指すときは、
その空白を残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
スタイルの後ろの `%%`（最後のスタイルの一部です）と括弧の中のディレクティブは、
ほかのスタイルと同じに読みます。
`,` の横の空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、CSS の宣言の `url(` の中とコメントの中の `,` を、
書かれたまま印字します（`url(a ,  b)` と `url(a,b)` はそのままです）。
`rgb(` の中の `,` は、前には空白を置かず、後に空白 1 つを置いて印字します。
`style` では、`,` の後に空白 1 つを置く形は、
`url(a,b)` を別の書き方にしたものではありません。
10.9.8 は、その行を状態とその説明として読み、書かれたまま描くので、
そこでは `style A fill:url(a,b)` を、
`style A fill:url(a, b)` とも `style A fill:url( a,b )` とも違って描きます。
対象にするほかの版は、どちらの組も同じに描き、
`classDef` は対象にする版のすべてで両方の形を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/style-comma-in-url-or-comment-kept]
[fixture: whitespace-between-tokens/class-def-comma-in-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a state style statement]
[test: U+2029 after the comma in the parentheses of url( of a state style statement]
[test: U+2028 before the comma in a comment of a state style statement]
[test: U+2029 after the comma in a comment of a state style statement]
[test: U+2028 before the comma in the parentheses of url( of a state classDef statement]
[test: U+2029 after the comma in the parentheses of url( of a state classDef statement]
[test: U+2028 before the comma in a comment of a state classDef statement]
[test: U+2029 after the comma in a comment of a state classDef statement]

閉じられていない文字列や `url(` はスタイルの末尾まで続き、
その中の連続は残します。
閉じていない `url(` やコメントの開始より後ろの `,` も、
前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b` は `style A fill: url(a ,  b` と、
`classDef k fill:red /* a ,  b` は `classDef k fill: red /* a ,  b`
と印字します。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形も与えます。
Prettier は、
閉じていないコメントと `url(` を構文エラーにするので（CSS の `a { fill: /*x,y }`
と `a { fill: url(x,y }`）、その形は印字しません。
同じテキストを閉じたものでは、
`,` の前後の空白を書かれたまま印字します（`/* x  ,  y */` と `url(a  ,  b)`
はそのままです）。
そのため、コメントや `url(` を閉じても、中の `,` の前後の空白は変わりません。
`classDef` を終わらせる `;` は、ここでも、
ほかのスタイルの後ろと同じく落とします。
`classDef k fill:red /* a ,  b;` は `classDef k fill: red /* a ,  b`
と印字します。

[fixture: whitespace-between-tokens/style-unclosed-string-runs-kept]
[fixture: whitespace-between-tokens/style-string-run-after-comma-kept]
[fixture: whitespace-between-tokens/style-unclosed-url-runs-kept]
[fixture: whitespace-between-tokens/style-comma-in-unclosed-url-or-comment-kept]
[fixture: whitespace-between-tokens/class-def-comma-in-unclosed-url-or-comment-kept]

`class` 文の id を区切る `,` は、前の id に接して、後ろに空白を 1 つ置きます。
`class A,B c` は `class A, B c` になります。
ER、requirement、
usecase
の一覧と同じです（[スタイルとクラス](./er.ja.md#スタイルとクラス)を参照）。
mermaid.js は `A,B`、`A, B`、`A,  B` を同じ文として読みます。
mermaid.js の文書は、この文の例 2 件を `,` の後ろに空白を置いて書いています。
その 1 件は、
[`class Moving, Crash movement`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/stateDiagram.md#L397)
です。
これが印字する形です。

[fixture: whitespace-between-tokens/class-ids-touching]

`,` の前に空白が書かれていると、そこで id が終わり、残りがクラス名になります。
`class A ,B c` は状態 `A` とクラス `,B c` です。
その形は、`,` の後ろに空白があるかないかも含めて、書かれたまま残します。
そこの空白の連なりは、下で述べるクラスの名前の間と同じく、
空白 1 つで印字します。
対象にするどの版でも、`class A ,B c` の `,` の前の空白を除くと、図が変わり、
`,` の後ろに空白を足すと、
状態 `A` の class 属性が `,B` の代わりに `,` と `B` の 2 つの class
を並べるので、SVG が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/class-ids-space-before-comma-kept]
[fixture: whitespace-between-tokens/comma-kept]
[fixture: whitespace-between-tokens/class-ids-spaces-after-comma-collapsed]

`,` の後ろの改行は結ぶので、
`class A,` と次の行の `B c` は `class A, B c` になります。
`,` の前にディレクティブがあっても同じで、
`,` の後ろの id は空白 1 つの後に置きます。
一覧の `,` の後の改行は、その後ろの隙間に当たるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白 1 つの形を与えます。
`,` の前のディレクティブは、書かれた順序を保ち、その隙間を変えません。
`,` の前で同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、
図が変わります。

[fixture: whitespace-between-tokens/class-ids-line-break-and-directive]

`,` の後ろの隙間のディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
行の規則が無視する `;` のある行は、書かれたまま残します。
`style A fill:#f00;;` は残します。
`style A fill: #f00;;` では、対象にする版の mermaid.js のうちいくつかが、
構造とスタイルの違う図を描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/class-ids-beside-directive]
[fixture: whitespace-between-tokens/class-ids-beside-directive-runs]
[fixture: whitespace-between-tokens/class-ids-with-ignored-semicolon]

`class` 文のクラスはノードの `class` 属性に書かれ、
テキストとしては描かれません。
名前の間の空白とタブの連なりは、空白 1 つで印字します。
並んで続く値に[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`class A alpha  beta` は `class A alpha beta` と印字します。
タブで始まるか終わる連なりは残します。
mermaid.js は名前を空白だけで区切るので、そのタブは隣の名前の一部になり、
対象にする版の 11.7.0 以降は、その名前の `classDef` をノードに当てないからです。
図の CSS が属性の値を比べるときも、
連なりは残します（詳しくは
[CSS が読めるクラスのテキスト](./compatibility.ja.md#css-が読めるクラスのテキスト)
を参照）。

[fixture: whitespace-between-tokens/class-statement-class-run-collapsed]
[fixture: whitespace-between-tokens/class-statement-class-tab-at-name-kept]
[fixture:
whitespace-between-tokens/class-statement-class-tab-between-spaces-collapsed]
[fixture: whitespace-between-tokens/class-statement-class-run-css-kept]
[fixture: whitespace-between-tokens/class-statement-class-tab-after-space-kept]
[fixture: whitespace-between-tokens/class-statement-class-run-class-def-closes-its-rule]

`,` の後ろの U+2028 と U+2029 は、そのまま残します。

[test: U+2028 after the comma of a state class statement]
[test: U+2029 after the comma of a state class statement]

ids の後ろのクラス（`class A x,y`）と、
`style` 文の id（`style A,B fill:red`）では、
`,` の横に空白が書かれていなければ足さず、
書かれていれば少なくとも 1 つは残します。
`class A x, y` は状態に `x,` と `y` の 2 つのクラスを付けるので、
`classDef y` が当たり、`class A x,y` が付けるのは 1 つのクラス `x,y` です。
`style A, B fill:red` は `A` にスタイル `B fill:red` を付けます。
そのため、対象にするどの版でも描画が変わります。
詳しくは [コンマで区切る一覧](./compatibility.ja.md#コンマで区切る一覧)と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/comma-lists-without-space-kept]

入力
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/state/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
stateDiagram-v2
A   :::   highlight
state   f1   <<fork>>
state  ""   x
classDef  c   fill:red ,  stroke:blue
class   A,B   c
scale   350   width
hide empty description
```

出力
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/state/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
stateDiagram-v2
  A:::highlight
  state f1 <<fork>>
  state "" x
  classDef c fill: red, stroke: blue
  class A, B c
  scale 350 width
  hide empty description
```

入力
([whitespace-between-tokens/keyword-case-one-form-input.mmd](../tests/fixtures/state/whitespace-between-tokens/keyword-case-one-form-input.mmd)):

```mmd
stateDiagram-v2
STATE A {
B
}
Note Left Of A : x
HIDE EMPTY DESCRIPTION
```

出力
([whitespace-between-tokens/keyword-case-one-form-output.mmd](../tests/fixtures/state/whitespace-between-tokens/keyword-case-one-form-output.mmd)):

```mmd
stateDiagram-v2
  state A {
    B
  }
  note Left Of A : x
  hide empty description
```

### 矢印の前後の空白

遷移の矢印の前後には、空白を 1 つずつ置きます。
`A-->B` は `A --> B` になります。
Prettier は 2 つの被演算子の間の演算子に、前後 1 つずつの空白を置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
遷移の両端の間の矢印にもこの形を与えます。

[fixture: arrow-spacing/spaced] [fixture: arrow-spacing/tabs-around-arrow]

入力
([arrow-spacing/spaced-input.mmd](../tests/fixtures/state/arrow-spacing/spaced-input.mmd)):

```mmd
stateDiagram-v2
[*]-->A
A-->B
B  -->   [*]
```

出力
([arrow-spacing/spaced-output.mmd](../tests/fixtures/state/arrow-spacing/spaced-output.mmd)):

```mmd
stateDiagram-v2
  [*] --> A
  A --> B
  B --> [*]
```

`scale`、`classDef`、`class`、`style`、`state`、`note`、`stateDiagram` の語は、
大文字小文字によらず、後に空白が続くときだけキーワードで、ほかでは id です。
これらのキーワードと同じ名前の id からの遷移と、
`:::` の後のクラスがその名前の状態からの遷移は、`scale-->B` のように、
矢印の両側を接したまま残します。
`scale -->B` は scale 文の始まりになり、
対象にする版の mermaid.js のすべてが拒否するからです。
`classDef`、`class`、`note`、`stateDiagram` でも、
`:::` の後のクラスがその名前の状態でも（`A:::state --> B`）、
同じ形を拒否します。
`style --> B` は対象にする版のうち後の版が拒否し、
`state --> B` は別の文として描かれます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: arrow-spacing/touching-before-keyword-kept]
[fixture: arrow-spacing/other-keyword-ids-touching-kept]
[fixture: arrow-spacing/label-after-keyword-id-spaced]

その id の後の説明も、`:` を id に接したまま残します。
説明は、
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 3 に従います。
固定した mermaid.js の文書の例は、コロンの前を詰める形が 4 件、
空白を置く形が 1 件です。
後ろの空白とタブには、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白 1 つを与えます。
Prettier が CSS の `color:red` を `color: red;` と印字する形です。

入力
([arrow-spacing/touching-before-keyword-kept-input.mmd](../tests/fixtures/state/arrow-spacing/touching-before-keyword-kept-input.mmd)):

```mmd
stateDiagram-v2
scale-->B
A-->style:waiting
style:waiting
A:::state-->B
```

出力
([arrow-spacing/touching-before-keyword-kept-output.mmd](../tests/fixtures/state/arrow-spacing/touching-before-keyword-kept-output.mmd)):

```mmd
stateDiagram-v2
  scale-->B
  A --> style: waiting
  style: waiting
  A:::state-->B
```

### 説明とラベル

`accTitle` と `accDescr` の後の `:` は、キーワードに接し、
後に空白を 1 つ置きます。
`accTitle  :  t` は `accTitle: t` になります。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
図に 1 つのタイトルか説明を与える行なので、
`accTitle` と `accDescr` の `:` はキーのコロンです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
前は空白なし、後は空白 1 つの形を与えます。

[fixture: descriptions-and-labels/acc-text-runs-collapsed]
[fixture: descriptions-and-labels/acc-block-runs-collapsed]
[fixture: descriptions-and-labels/acctitle-runs-kept]
[test: state accTitle runs beside U+2028, U+2029, and U+00A0]

説明の `:` は、状態の id に接し、後に空白を 1 つ置きます。
ただし、次の段落のとおり、後に空白を置かない場合があります。
`A : waiting` は `A: waiting` になります。
`:` の前の空白は、mermaid.js の文書の例が、
ほかのどの形よりも 2 倍以上の頻度で書く形です。
例は、`:` の前に空白のない説明を 4 件、空白のある説明を 1 件書いています。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
遷移のラベルの `:` の両側には、空白を 1 つずつ置きます。
ラベルは遷移とそのテキストの間に立つからです。
`:` の後の空白には、説明と同じ例外があります。
`A-->B:submit` は `A --> B : submit` になります。
例は、同じ数え方で、`:` の前に空白のあるラベルを 13 件、
ないラベルを 2 件書いていて、2 倍を超える頻度なので、ラベルは空白を残します。
状態の id と説明の `:` の間のディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置き、
隙間はディレクティブがないものとして印字します。
`A %%{init: {}}%%: x` は `A%%{init: {}}%%: x` になります。

[fixture: descriptions-and-labels/spaced]
[fixture: descriptions-and-labels/directive-between-id-and-colon]

複合状態と別名の定義の本体の外では、
説明と遷移のラベルの先頭の `%%` が `:` に接しているとき、
間にディレクティブがあっても、接したままにします。
`A :%% c` は `A:%% c` に、`A --> B:%% c` は `A --> B :%% c` になります。
mermaid.js 10.9.8 と 11.7.0 は、
本体の外のこのような `%%` をコメントの始まりとして読み、文字を描きません。
`:` の後ろに空白を 1 つ置くと、`%% c` を描きます。
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
も参照してください。
`:` と `%%` の間に空白を書いたときは、1 つの空白にして印字します。
`A :  %% c` は `A: %% c` になります。
こうした本体の中 (入れ子の本体や `--` の後も含みます) では、対象にするどの版も、
接した形を空白 1 つの形と同じに描くので、
`state C {` の本体の `A :%% c` が `A: %% c` になるように、空白を足します。
ただし、
対象にする版の一部が `{` を読まない本体（`%`
の語で始まる文より後の行の残りにある `{` と、
行の先頭にあって `%%` コメントが接する `{`。
[複合状態](#複合状態)を参照）が図にあるときは、
それらの版が説明として読む行が変わるので、その図ではどこでも接した形を保ちます。

[fixture: descriptions-and-labels/percent-after-colon-touching]
[fixture: descriptions-and-labels/percent-after-label-colon-touching]
[fixture: descriptions-and-labels/percent-after-colon-and-directive]
[fixture: descriptions-and-labels/percent-after-colon-and-space]
[fixture: descriptions-and-labels/percent-after-label-colon-and-directive]
[fixture: descriptions-and-labels/percent-after-label-colon-and-space]
[fixture: descriptions-and-labels/percent-after-colon-in-composite]
[fixture: descriptions-and-labels/percent-after-colon-and-directive-in-composite]
[fixture: descriptions-and-labels/percent-after-label-colon-in-composite]
[fixture: descriptions-and-labels/percent-after-colon-in-nested-composite]
[fixture: descriptions-and-labels/percent-after-colon-in-concurrency-region]
[fixture: descriptions-and-labels/percent-after-colon-in-alias-body]
[fixture: descriptions-and-labels/percent-after-colon-in-brace-with-comment-body]
[fixture: descriptions-and-labels/percent-after-colon-in-body-nested-in-unopened-body]
[fixture: descriptions-and-labels/percent-after-colon-in-body-after-unopened-body]
[fixture: descriptions-and-labels/percent-after-label-colon-in-unopened-body]
[fixture: descriptions-and-labels/percent-after-label-colon-in-commented-body]
[fixture: descriptions-and-labels/several-descriptions-commented-composite-over-lines-runs-kept]

キーワードと同じつづりのクラスの後の説明の `:` は、接したまま残します。
`A:::style:x` は `A:::style: x` になります。
`:` の前に空白がある形は、対象にする版の一部が拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: descriptions-and-labels/class-named-style-then-description-kept]

遷移のラベルと、説明を 1 つ持つ状態の説明のテキストは、
連なりも含めて書かれたまま残します。
折り返すラベルは、
対象にする版の一部が連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
行の規則が無視する `;` の後ろの連なりも残します。
詳しくは[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。
`A : a  style:#x;  b` は `A: a  style:#x;  b` と印字し、
`C --> D : a  style:#y;  b` は変えません。

[fixture: descriptions-and-labels/text-kept]
[fixture: descriptions-and-labels/long-text-kept]
[fixture: descriptions-and-labels/text-ignored-semicolon-runs-kept]

説明を 2 つ以上持つ状態では、
説明の中の空白とタブの連なりをそれぞれ空白 1 つで印字します。
mermaid.js はそのような説明の連なりを空白 1 つに描くからで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白 1 つを与えます。
状態を説明付きで書く文は説明を 1 つ足し、本体を持たない別名の定義は、
空白だけでなければ文字列を、`:` があればその後の 2 つ目の説明を足します。
別の複合状態に書かれていても数えます。

数えて空白 1 つにするのは、対象にするどの版も説明として読むものだけです。
複合状態や別名の定義の本体の外では、次のものを除きます。
`:` に接した `%%` で始まる説明は、
mermaid.js 10.9.8 と 11.7.0 がコメントとして読むので除きます。
最上位の行で `%` の語で始まる文より後の説明は、
対象にする版の一部がその行の残りをコメントとして読むので、
その文の説明も含めて除きます。
この行は、ディレクティブの中の改行では終わりません。
同じ行で id の後に `%%` コメントが続く別名の定義の文字列も除きます。
mermaid.js 10.9.8 から 11.14.0 は、そのコメントを id の一部として読むからです。
id が `[*]` の別名の定義は、文字列と `:` の後の説明の両方を除きます。
その id の状態は複合状態と領域ごとに別にあり、整形はそれを区別しないからです。

対象にする版の一部が `{` を読まない本体（前述）が図にあるときは、
それらの版が説明として読む行が変わるので、どの説明も数えません。

テキストが `flowchart.htmlLabels` を `false` にするときは、連なりを残します。
対象にする版の一部が空白をすべて描くからです（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`classDef` か `style` が `white-space` を小文字で挙げるとき、
または `white-space` か `white-space-collapse`
を連なりを保てる値で宣言するときと、
frontmatter かディレクティブが `white-space` か `white-space-collapse`
を宣言していて、それが説明に届くときも残します。
次の説明も残します。
ディレクティブ、U+2028、U+2029 を含む説明。
`<pre>`、`<textarea>`、`<listing>`、`<xmp>`、`<plaintext>` のある説明。
リンク先のように、タグと、その後ろの `=` がある説明。
空白の 1 つずつが描かれうる、`$$…$$` の数式を含む説明。

[fixture: descriptions-and-labels/several-descriptions-runs-collapsed]
[fixture: aliases/description-string-runs-collapsed]
[fixture: descriptions-and-labels/several-descriptions-html-labels-false-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-style-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-attribute-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-equals-before-tag-runs-collapsed]
[fixture: descriptions-and-labels/several-descriptions-formula-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-percent-after-colon-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-percent-word-directive-line-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-percent-word-directive-line-alias-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-commented-composite-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-commented-composite-over-lines-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-commented-alias-body-over-lines-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-commented-composite-percent-word-inside-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-percent-word-line-split-in-unopened-body-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-start-alias-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-brace-with-comment-body-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-start-alias-second-description-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-percent-word-line-runs-kept]
[fixture: aliases/description-string-followed-by-comment-runs-kept]
[fixture: aliases/description-string-after-percent-word-runs-kept]
[fixture: aliases/blank-string-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-theme-css-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-directive-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-pre-runs-kept]
[test: a U+2028 keeps the runs of a description of a state with two]
[fixture: descriptions-and-labels/several-descriptions-textarea-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-listing-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-xmp-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-plaintext-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-white-space-collapse-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-style-statement-runs-kept]
[fixture: descriptions-and-labels/several-descriptions-frontmatter-runs-kept]
[test: a U+2029 keeps the runs of a description of a state with two]

空白だけの説明は、`:` の後の空白を残します。
`A : ` は説明を与えませんが、`A :` は拒否されるからです。

[corpus fixture: state/gram-description-blank]
[corpus fixture: state/gram-description-colon-only]
[fixture: descriptions-and-labels/blank-kept]

`:` で終わる説明やラベルも、その後の空白を残します。
`A : x: ` は受理されますが、
説明は `:` で終われないので `A : x:` は拒否されるからです。

[fixture: descriptions-and-labels/ending-colon-kept]

空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"stateDiagram-v2\nA : \n"` は `"stateDiagram-v2\n  A : \n"` と印字し、
`"stateDiagram-v2\nA : x: \nA-->B:y:  \n"` は、
`"stateDiagram-v2\n  A: x: \n  A --> B : y:  \n"` と印字します（fixture は、
[フォルダー](../tests/fixtures/state/descriptions-and-labels)の `blank-kept` と
`ending-colon-kept` です）。

入力
([descriptions-and-labels/spaced-input.mmd](../tests/fixtures/state/descriptions-and-labels/spaced-input.mmd)):

```mmd
stateDiagram-v2
A:waiting
A-->B:submit
B --> C :  approved
```

出力
([descriptions-and-labels/spaced-output.mmd](../tests/fixtures/state/descriptions-and-labels/spaced-output.mmd)):

```mmd
stateDiagram-v2
  A: waiting
  A --> B : submit
  B --> C : approved
```

残る `;` を含む行では、class 図と同じく、
`:` の後に空白が書かれているかどうかを保ちます（[ラベル](./class.ja.md#ラベル)
を参照）。
mermaid.js の行単位の規則は、`:` の直後から `#` までのテキストを読むからです。
複合状態の本体の中でも同じで、そこの `A :%% c;` は `A:%% c;` と印字します。
規則が行末で無視する `;` は削除し、`:` はほかと同じに空けます。
`mystyle --> B :#z;` は `mystyle --> B : #z`
と印字します（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。

[fixture: descriptions-and-labels/semicolon-line-kept]
[fixture: descriptions-and-labels/semicolon-line-space-after-colon-kept]
[fixture: descriptions-and-labels/percent-after-colon-on-semicolon-line-kept]

入力
([descriptions-and-labels/semicolon-line-kept-input.mmd](../tests/fixtures/state/descriptions-and-labels/semicolon-line-kept-input.mmd)):

```mmd
stateDiagram-v2
styleA :#f00;%%{x}%%
```

出力
([descriptions-and-labels/semicolon-line-kept-output.mmd](../tests/fixtures/state/descriptions-and-labels/semicolon-line-kept-output.mmd)):

```mmd
stateDiagram-v2
  styleA:#f00;%%{x}%%
```

### ノート

ブロックノートの見出しの後に無視されるセミコロンがあっても、
見出しにノートの本文があることにはなりません。
本文には通常のノートの配置を使います。

[fixture: notes/header-ignored-semicolon]

1 行のノートの id の後、つまり `:` と本文は、
mermaid.js が id の直後から最初の 2 文字を除いて読み、両端の空白を除きます。
`note left of A:hi` の本文は `i` で、
`note right of A  : two spaces` の本文は `: two spaces` です。

[fixture: notes/kept]

最初の 2 文字が、順序によらず、`:` と半角空白またはタブの組である場合は、
書かれた空白によらず、空白 1 つの後に `:` を置き、
その後の空白 1 つの後に本文を印字します。
`note right of A: x` と `note left of A\t:\tz` は、
`note right of A : x` と `note left of A : z` と印字します。
本文の中の空白は残します。
折り返すノートは、
対象にする版の一部が連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
Db と図は同じです。
ノートの本文はノートのもので、行ごとにノートが 1 つ増えるので、
この colon はキーの colon ではありません。
colon の後に空白を置いて書いた例は 1 件で、前にも空白を置いています。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。

[fixture: notes/colon-and-text-spaced] [fixture: notes/long-text-kept]
[fixture: notes/non-ascii-text-spaced]

本文の中のコメントやディレクティブはその場に残し、
コロンの空白は同じようにそろえます。
本文のないノートは、`:` の後の空白 1 つを残します。
その空白がないと、mermaid.js は行を拒否するためです。

[fixture: notes/colon-spaced-before-percent-signs]
[fixture: notes/empty-text-one-space]

それ以外の始まりは書かれたままにします。
2 行にわたるディレクティブの改行のような制御文字や、
空白とタブのほかの空白文字を含むノートも書かれたままにします。

[fixture: notes/colon-and-text-kept]

`note left of A:h` では、`:` と `h` が mermaid.js の捨てる 2 文字なので、
ノートに本文はなく、`h` の後の空白は削除します。
`note left of A:h` は、mermaid.js が `:` と `h` を捨てて、本文が空になるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が末尾の空白とタブを除きます。

[fixture: notes/one-character-text-kept]
[corpus fixture: state/lex-note-colon-then-one-character]

id の前の空白は空白 1 つにします。
`note left of%%x A` のように位置の直後にある、mermaid.js が読まないテキストは、
位置に接したまま残します。
ノートの位置から id までの通常の隙間の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従って空白 1 つにします。
mermaid.js は位置に接した `%%x` を無視して次の id を読みますが、
前に空白を入れると、id が空になり、
対象にする版の一部がこの 1 行のノートを拒否します。
そのため、無視されるテキストは位置に接したまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: state/lex-note-id-ignored-percent-after-position]
[corpus fixture: state/lex-note-id-percent-after-space]

[fixture: notes/kept]

固定版の Mermaid は、`stateDiagram-v2` のノートを Markdown として描画します。
[`dataFetcher.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/state/dataFetcher.ts#L380-L386)
で `labelType` を `markdown` に設定しています。
対応する記法は限定されています。
[`handle-markdown-text.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/handle-markdown-text.ts#L120-L145)
では、リストはリストとして配置せず、原文のテキストへ戻します。
このフォーマッターは、
mermaid.js がこれらのラベルに使う Markdown パーサー Marked でノートを読み、
本文の分かれ方だけをそこから取ります。
本文が 1 つの段落か、リスト、見出し、コードブロックなどのほかのブロックか、
段落がどの行内の形を含むかです。
ノート本文を Markdown フォーマッターへ渡さず、
以下の規則で対応する段落の余白だけをそろえ、そのほかの本文は保ちます。

[fixture: notes/markdown-code-kept]
[fixture: notes/markdown-unordered-list-kept]

mermaid.js は複数行のノートの本文の両端の空白を除くので、
本文の前後にある空白だけの行の空白とタブ、本文の最後の行の行末の空白とタブは、
何も描きません。
本文が 1 行の見出しの次の行から始まり、`end note` が自分の行にあり、
ノートにコメントがなく、ディレクティブがヘッダ行にしかないときは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がそれらを落とします。
前後の空白だけの行は空の行に印字し、最後の行は最後の文字で終えます。

[fixture: notes/over-lines-text-ends-trimmed]
[fixture: notes/over-lines-block-text-ends-trimmed]
[fixture: notes/prose-trailing-spaces] [fixture: notes/whitespace-only-body]
[fixture: notes/later-tab-margin-kept]
[fixture: notes/over-lines-semicolon-text-ends-trimmed]
[fixture: notes/over-lines-comment-text-ends-kept]
[fixture: notes/over-lines-directive-text-ends-kept]
[fixture: notes/over-lines-directive-on-header-line]

見出しが 1 行に収まり、本文がその次の行から始まり、
`end note` が行頭の字下げに続くノートでは、単一の段落の内容がある各行を、
ノートより 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、ブロックの中の行を、
それを開く行より 1 段深くするからです。
下記の描画の確認が、この余白変更でノートを保てる範囲を示します。
行頭の ASCII 空白を本文の字下げに置き換えます。
内容がある最初の行だけは、Mermaid が取り除く行頭のタブも対象です。
後続行の余白にタブがある本文は、この段落の規則から外します。
そのほかのテキストと改行、最後以外の行の末尾の空白は保ちます。
`useTabs` でも本文の余白には ASCII 空白を使います。
後続行の余白のタブは本文の一部で、
折り返すノートでは対象にする版の一部がそのタブを描くためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
1 行目の余白は、後続行と同じにします。
`tabWidth: 0` では行頭の空白をなくします。
本文の段は、ノートの階層と `tabWidth` で決まります。

[fixture: notes/payment-prose] [fixture: notes/prose-nested-four]
[fixture: notes/prose-use-tabs] [fixture: notes/long-prose-use-tabs]
[fixture: notes/prose-zero-width] [fixture: notes/prose-one-trailing-space]
[fixture: notes/prose-tab-margin-kept]
[fixture: notes/over-lines-text-ends-trimmed]
[fixture: notes/later-tab-margin-kept]

設定のスタイルシートが、
図そのものの規則でない規則で `white-space` を宣言するときは、
内容の最初の行だけをそろえます。
後ろの行の余白がラベルに届き、対象にする版の一部がそれを描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: notes/white-space-declared-margins-kept]

段落内で対象になるのは、通常のテキスト、行内の強調、
同じ物理行で閉じるバッククォートのコード、
括弧を使わず 1 つの物理行に収まる自動リンク、
行内のほかのテキストの後にある正確な `<br/>` だけです。
これらの内容は変えず、行頭の余白だけをそろえます。

[fixture: notes/inline-emphasis-margins] [fixture: notes/inline-code-margins]
[fixture: notes/inline-br-margins] [fixture: notes/autolink-margins]

Marked が通常の段落として読む `+Cash` や `#Heading` などの本文もそろえます。

[fixture: notes/plain-block-like-text]

この段落の判定には、設定された本文の字下げが空白 4 個以上なら、
原文の行頭の余白を残した本文を使います。
Marked が段落の文字どおりの続きとして読む記号の行も、対象になります。
4 個未満なら、
内容のある各行の行頭の ASCII 空白とタブを除いた入力本文で判定します。
リストや下線で示す見出しなど、対応する段落以外の構文が現れる場合は、
後続の余白を保ちます。
リストの後続の余白をそろえると、対象にする版の一部で図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: notes/markdown-unordered-list-kept]
[fixture: notes/markdown-ordered-list-kept]
[fixture: notes/markdown-ordered-parenthesis-kept]
[fixture: notes/literal-markers-zero-width]
[fixture: notes/marker-at-paragraph-boundary-kept]
[fixture: notes/literal-setext-zero-width]

この段落の規則に当てはまらない本文では、最初の物理行が空でなく、
字下げが ASCII 空白とタブだけなら、その行だけをそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
余白が除かれる先頭行を `note` より 1 段深く置きます。
Prettier が `if (a) { ... }` の中の `x();` を字下げするのと同じで、
後続の値の行は、描画に影響する余白を保ちます。
Mermaid は先頭行の余白を除きますが、後続行の余白は描画に影響する場合があります。
整列できる段落と同じく、設定された本文の段を使います。
保護する後続行から別の字下げを推測しません。
後続の余白は本文のテキストの一部で、描画に影響する場合があるためです。
この規則は、後続の内容行の有無や字下げによらず適用します。

[fixture: notes/backslash-margins-kept]
[fixture: notes/protected-tab-margins-kept]
[fixture: notes/heading-at-paragraph-boundary-kept]
[fixture: notes/markdown-code-kept] [fixture: notes/single-markup-row]
[test: U+00A0 at the start of a later note row]

後続のすべての余白は原文を保ちます。
たとえば `<pre>` の内側の字下げを変えると、描画も変わる場合があるためです。
最初の行が空か、先頭に ASCII 空白とタブ以外の空白文字がある場合は、
余白をそろえません。

[fixture: notes/html-note-kept] [fixture: notes/html-pre-first-line]
[fixture: notes/whitespace-only-body] [fixture: notes/html-break-first-line]
[fixture: notes/html-first-line-tabs]
[fixture: notes/html-first-line-zero-width]
[fixture: notes/first-tab-markup-margin]

Mermaid は余白を Db に残すので、印字したノートの Db は、
書かれたノートの Db と違いますが、同じ図を描きます。
対象になる段落の 2 行目以降は、図が余白によらず同じなので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)のブロックの中の行として、
`note` の行より 1 段深く置き、それ以外の 2 行目以降は書かれた余白を保ちます。
mermaid.js が余白を切る 1 行目は、規則 1 のブロックの中の行で、
`note` の行より 1 段深く置きます。
この節の fixture のうち、
印字したノートが書かれたものと異なる各 fixture について、
両方のテキストを固定版の mermaid.js で Chromium に描きました。
fixture が参照先の状態を宣言していない場合は、その状態を宣言してから描きました。
また、ノートの枠の線がランダムにならないように、`handDrawnSeed` を設定しました。
生成された id を除いた SVG と画素は同じでした。
ただし、`notes/over-lines-empty-id-kept` のノートは空の id を参照しており、
固定版の mermaid.js はどちらの形でも描けません。
最初の行の余白が違うノートと、後続行の余白が違うノートは、
対象にする版でも同じに描きました（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
テストは、印字したテキストの Db に、
書かれたテキストの Db からノートの余白を戻して比べます。
`tests/state-note-margins.ts` の関数、
`stateDbForFormattingComparison` を使います。
固定している mermaid.js の版を上げるときは、
各 fixture の両方のテキストを描き直してから、例外を残します。

たとえば、次のノートの先頭行には、設定された空白4個を使います。
余白が除かれる先頭行は、ブロックの中の行として、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier が `if (a) {` と `}` の間の `x();` を空白 2 つで字下げする形です。
空行で分かれた後続の段落は空白2個を保ちます。
後続行を空白4個へ動かすと、
対象にする版の一部で描画が変わるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
3行すべてを空白2個にしても描画は変わりませんが、この先頭行には、
設定された本文の段を使う書式を採用しています。

出力
([notes/over-lines-empty-lines-kept-output.mmd](../tests/fixtures/state/notes/over-lines-empty-lines-kept-output.mmd)):

```mmd
stateDiagram-v2
  A
  note right of A
    one

  two


  three
  end note
  B
```

同様に、バックスラッシュの後の行は空白12個を保ち、
余白が取り除かれる先頭行には設定された空白4個を使う場合があります。
後続行を空白4個へ動かすと描画が変わり、
その空白12個を先頭行へコピーしても字下げを深くしすぎるだけです。

[fixture: notes/backslash-margins-kept]

出力
([notes/html-note-kept-output.mmd](../tests/fixtures/state/notes/html-note-kept-output.mmd)):

```mmd
stateDiagram-v2
  Paid
  note right of Paid
    Payment<br/>confirmed
    Receipt sent
  end note
```

`note` の前や `end note` の後にある文や注釈は、通常の段落の整列を妨げません。

[fixture: notes/prose-adjacent-header] [fixture: notes/prose-adjacent-closer]
[fixture: notes/prose-closer-comment] [fixture: notes/prose-header-directive]

ノートにコメントか保護された結合領域がある場合と、
ヘッダ行より後にディレクティブがある場合は、本文全体を原文のまま保ちます。
ヘッダ行のディレクティブは、この限りではありません。
mermaid.js はノートを読む前にそれを取り除くからです。
ヘッダ行で id の後にあって本文を始めない `;` も、この限りではありません。
その `;` は id の一部であるか、行の規則で無視されます。
`;` を含む本文は、その `;` がセミコロンで終わる文字参照のものでも、
ほかの本文と同じにそろえます。
`x;y` は、余白がどうであっても、ヘッダより 1 段深く印字します。
書かれたまま残す本文の 1 行目は、余白を書かれたまま残します。

[fixture: comments/text-in-note-lines-kept]
[fixture: notes/over-lines-directive-on-header-line]
[fixture: notes/over-lines-directive-on-header-line-end-spaces]
[fixture: notes/one-line-body-with-semicolon-aligned]
[fixture: notes/several-line-body-with-semicolon-aligned]
[fixture: notes/header-line-semicolon-aligned]
[fixture: notes/header-ignored-semicolon]
[corpus fixture: state/tokens-note-block-ignored-semicolon]

上記の先頭行の余白を除き、空行で分かれた段落、ブロック構文、
囲み付きや複数行のコード、取り消し線、一般の HTML、角括弧を使うリンク、
山括弧で囲むリンク、バックスラッシュ、
内容の行内にある ASCII 空白以外の空白文字は原文を保ちます。
リストや見出しなどのブロック構文は、Marked が判別します。
Mermaid がブロックの原文を文字どおりに表示する場合は、
その余白も表示されるためです。
たとえば空行後の空白を 2 個から 4 個に増やすと、対象にする版の一部で、
表示されていた 3 つの段落が別の配置に変わります。
一般の Markdown を再整形するものではありません。

[fixture: notes/over-lines-empty-lines-kept]
[fixture: notes/list-body-margin-kept]
[fixture: notes/heading-at-paragraph-boundary-kept]
[fixture: notes/markdown-heading-kept] [fixture: notes/markdown-code-kept]
[fixture: notes/code-spanning-lines-kept]
[fixture: notes/strikethrough-spanning-lines-kept]
[fixture: notes/link-spanning-lines-kept]
[fixture: notes/backslash-margins-kept] [fixture: notes/angle-link-margins-kept]
[fixture: notes/markdown-empty-ordered-dot-kept]
[fixture: notes/markdown-empty-ordered-parenthesis-kept]
[test: U+00A0 at the start of a later note row]
[test: U+2028 on a later note row] [test: U+2029 on a later note row]

後に内容の行が続く本文行が ASCII 空白 2 個以上で終わる場合は、
Markdown の強制改行なので、その末尾空白と後続行は、
本文の末尾の空白を除いて原文を保ち、条件を満たす先頭行の余白だけをそろえます。
最後以外の本文行の末尾の空白 1 個は、本文の余白をそろえる場合も保ちます。
対象にする版の一部は、ノートの本文を折り返すとき、その空白に幅を与えます。
取り除くと、ノートの幅が変わったり、語が別の行へ移ったりするからです。
mermaid.js は仕様のとおり、本文の両端の空白だけを除きます。

[fixture: notes/prose-trailing-spaces] [fixture: notes/prose-one-trailing-space]
[fixture: notes/over-lines-wide-line-space-kept]

Mermaid は本文内部の改行の後にある行頭空白を、元の `notes[].text` 値に残します。
このため、許可する行頭の ASCII 空白変更は、描画を保つ限定的な Db の例外です。
パーサー、仕様、記録済み Mermaid の読み取りは変えません。
ほかの複数行のノート本文は、整列できる先頭行の余白を除き、書かれた列を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`end note` はノートと同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。
見出しの id の後に何も続かなければ、その後の空白は落とします。
ディレクティブが続くときは、その前の空白を残します。
その行がディレクティブで終わるときは、
後ろの空白とタブを同じ [規則 1](./printed-form.ja.md#1-記号の横の空白)
で落とします。
その行のコメントの末尾の空白とタブも、同じ規則により落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。

[fixture: notes/over-lines] [fixture: notes/over-lines-first-line-column-kept]
[fixture: notes/over-lines-text-ends-trimmed]
[fixture: notes/over-lines-directive-on-header-line]
[fixture: notes/header-directive-before-id-spaces-dropped]
[fixture: notes/header-directive-before-id-comment-body-spaces-dropped]
[fixture: notes/header-comment-line-before-id-spaces-dropped]
[fixture: notes/over-lines-end-note-indentation-set]
[fixture: notes/over-lines-in-composite]
[fixture: notes/over-lines-empty-lines-kept]

本文のない複数行のノートは、`note right of A` の次の行が `end note` の形で、
空の本文として受理され、2 行を印字します。
同じノートを 1 行で書くと `note right of A : ` になります。
mermaid.js は、行の終わりの空白がないその形を拒否します。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
行の終わりに空白を置きません。

[fixture: notes/over-lines-empty] [corpus fixture: state/lex-note-block-empty]

複数行のノートの本文が id と同じ行から始まる場合、
たとえば `note right of A text` では、本文の最初の行は id の行にあり、
Mermaid が余白を除くのはその行だけです。
後の行の余白は本文の一部なので、書かれたまま残し、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`end note` はノートと同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: notes/over-lines-text-on-id-line-kept]
[fixture: notes/header-line-semicolon-after-space-kept]

id の後の `%%` はコメントではありません。
mermaid.js はそれを本文の始まりとして読みます。
その本文の最後の行の末尾と、その後の空の行の空白とタブは、
mermaid.js が本文の両端の空白を除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により落とします。

[fixture: notes/over-lines-percent-on-id-line]

id が空の場合も同じです。
`note left of %%x` では、mermaid.js は `%%x` から本文が始まると読みます。

[fixture: notes/over-lines-empty-id-kept]
[corpus fixture: state/lex-note-id-percent-block]

本文のない 1 行のノートは、説明と同じく、`:` の後の空白を残します。
`note left of A : ` は受理され、`note left of A :` は拒否されます。
`:` の前に空白が 2 つあり、後ろに何もないノートも同じです。
その本文は `:` だけです。

[fixture: notes/blank-text-kept]

独立したノートの引用符は書かれたまま残します。
その間の本文は、空白ごと残します。
`note ""floating" as N` の本文は `floating` で、
`note "  floating   text  " as N` はそのまま残します。

[fixture: notes/floating-note-text-whitespace-kept] [fixture: notes/over-lines]

浮遊ノートの `as` とその後の id は、前のものに接していても、
それぞれ空白 1 つの後に置きます。
`note "t"as N` と `note "t" asN` は `note "t" as N` と印字します。
mermaid.js はこの 3 つの書き方を同じに読み、
別名の定義の `as` と id も同じ形で印字します（[別名](#別名)を参照）。
浮遊ノートの `as` は、引用符で囲む本文と id の間にあるキーワードです。
Prettier が 2 つのものの間のキーワードに置く空白と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が前後の空白とタブに、
空白 1 つを与えます。
隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
U+2028 と U+2029 はそのまま残します。

[fixture: notes/floating-note-as-gaps-spaced]
[fixture: notes/floating-note-as-beside-directive]
[test: U+2028 before the `as` of a floating note]
[test: U+2029 between the `as` and the id of a floating note]

入力 ([notes/kept-input.mmd](../tests/fixtures/state/notes/kept-input.mmd)):

```mmd
stateDiagram-v2
A
note left of A:hi
note right of A  : two spaces
note left of%%x   A : t
note left of    A : x
```

出力 ([notes/kept-output.mmd](../tests/fixtures/state/notes/kept-output.mmd)):

```mmd
stateDiagram-v2
  A
  note left of A:hi
  note right of A  : two spaces
  note left of%%x A : t
  note left of A : x
```

入力
([notes/payment-prose-input.mmd](../tests/fixtures/state/notes/payment-prose-input.mmd)):

```mmd
stateDiagram-v2
    note right of Paid
        Payment can be card,
            wallet, or bank transfer
    end note
```

出力
([notes/payment-prose-output.mmd](../tests/fixtures/state/notes/payment-prose-output.mmd)):

```mmd
stateDiagram-v2
  note right of Paid
    Payment can be card,
    wallet, or bank transfer
  end note
```

入力
([notes/over-lines-input.mmd](../tests/fixtures/state/notes/over-lines-input.mmd)):

```mmd
stateDiagram-v2
A
note right of A
  first line
    second line
      end note
note ""floating" as N
```

出力
([notes/over-lines-output.mmd](../tests/fixtures/state/notes/over-lines-output.mmd)):

```mmd
stateDiagram-v2
  A
  note right of A
    first line
    second line
  end note
  note ""floating" as N
```

### 別名

別名の定義の文字列、`as`、id の間は、接して書かれていても、空白 1 つにします。
Prettier は 2 つのものの間のキーワードを、前後 1 つずつの空白で離します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
別名の `as` にもこの形を与えます。

[fixture: aliases/second-description-leading-whitespace]
[fixture: aliases/tabs-between-parts] [fixture: aliases/id-kept]

文字列の前後の、mermaid.js が読まない `""` も、同じように離します。
空白とタブについては、この空白も、続けて並ぶ値の間の空白として、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は CSS の `content:"a""b"` を `content: "a" "b";` と印字します。
`asA` は `as` ではなく、拒否されます。
別名の 2 つ目の説明の前の `:` は、前後を 1 つずつの空白にします。
mermaid.js の文書の例に 2 つ目の説明を書くものがなく、
コロンは 2 つのものの間に置く記号として印字するからです。
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 3 を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その記号の前後に空白を 1 つずつ与えます。
Prettier は `y=c?d:e` を `y = c ? d : e;` と印字します。
mermaid.js は、2 つ目の説明、つまり `:` の後のテキストを、
先頭と末尾のスペースとタブを除いて描くので、先頭のものはその空白 1 つにし、
末尾のものは除きます。
`state "d" as A :two` と `state "d" as A :   two   ` は、
どちらも `state "d" as A : two` と印字します（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。
説明の先頭のディレクティブは、`:`、互い、後ろのテキストから、
空白 1 つで離します。
説明の残りは、書かれたまま残します。
ただし、説明を 2 つ以上持つ状態の説明では、
空白とタブの連なりは残しません（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
末尾のノーブレークスペースは、除くと描画が変わるので、
残します（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。
説明が、ノーブレークスペースなど、
スペースでもタブでもない空白文字で始まるときは、
`:` とその文字の間に書かれたものを残します。
2 つ目の `:` で始まって空になるときは、最初の `:` の後に書かれたものを残します。
宣言した `white-space` が説明に届くときと、
図の `classDef` か `style` のスタイルが `white-space`
を小文字で値を問わず名指すか、
連なりを残せる値で `white-space` か `white-space-collapse` を宣言するときは、
両端の空白を書かれたまま残します。
指定が説明に届くと、mermaid.js がその空白を描くためです。
行の規則が読みうる行で `:` が `#` に接するときは、
`:` の後に書かれたものを残します。
そこに空白を入れると、
mermaid.js が行末の `;` を無視するかどうかが変わるためです。
`state "d" as A style :#x;` は `#x` と描かれ、空白を入れると `&x;` になります。

[fixture: aliases/runs-of-two-states-with-one-description-each-kept]
[fixture: aliases/runs-of-an-alias-and-a-description-line-collapsed]

[fixture: aliases/second-description-leading-whitespace]
[fixture: aliases/second-description-leading-tab]
[fixture: aliases/second-description-leading-directive]
[fixture: aliases/second-description-trailing-whitespace-dropped]
[fixture: aliases/second-description-trailing-tab-dropped]
[fixture: aliases/second-description-second-colon]
[fixture: aliases/second-description-white-space-kept]
[test: a no-break space before the second description of a state with an alias]
[fixture: aliases/second-description-line-rule-colon-kept]
[fixture: aliases/second-description-white-space-classdef-kept]
[fixture: aliases/second-description-white-space-collapse-kept]
[fixture: aliases/second-description-white-space-style-kept]
[fixture: aliases/second-description-white-space-normal-kept]
[fixture: aliases/second-description-white-space-collapse-value-collapsed]
[fixture: aliases/second-description-white-space-nested-classdef-kept]
[test: a second description of an alias that a directive ends with blanks on a U+2028 line]
[test: a second description of an alias with blanks around its text and a directive on a U+2028 line]

[説明とラベル](./state.ja.md#説明とラベル)の数え方で説明を 2
つ以上持つ状態では、2 つ目の説明の中の空白とタブの連なりを、
空白 1 つで印字します。
例外は、その節が挙げるとおりです。
それより少ない状態と、数えない説明では、連なりは書かれたままです。
連なりが残るところでも、U+2028 か U+2029 が切るディレクティブの前の空白は、
図に連なりが現れなければ、
1 つで印字します（詳しくは
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
を参照）。
説明の末尾のディレクティブは、前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後ろの空白とタブは除きます。
`state "d" as A : x   %%{x}%%  ` は `state "d" as A : x %%{x}%%` と印字します。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
最後のディレクティブの後の行末の空白とタブの除去を与えます。
空白とタブだけの説明と、`;` を含む説明は、書かれたままにします。
`state "d" as A :` の後の空白 3 つからなる 2 つ目の説明は残します。
その空白を除くと、対象にする版の mermaid.js のうちいくつかが、
構造の違う図を描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: state/db-alias-colon-spaces-second]
[fixture: aliases/second-description-inner-run-collapsed]
[fixture: aliases/second-description-trailing-directive-blanks-dropped]
[fixture: aliases/second-description-two-directives-trailing-blanks-dropped]
[fixture: aliases/second-description-blank-kept]
[fixture: aliases/second-description-semicolon-kept]
[test: a no-break space at the end of the second description of a state with an alias]
[test: a run before a cut directive in a state description before a second colon]
[test: a run before a cut directive in a state description without HTML labels]

`:` の前の空白は空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
このコロンを 2 つのものの間に立つ記号として、前の空白とタブを空白 1 つにします。
Prettier が `y=c?d:e` を `y = c ? d : e;` と印字する形で、
後ろのテキストは説明です。

入力
([aliases/second-description-leading-whitespace-input.mmd](../tests/fixtures/state/aliases/second-description-leading-whitespace-input.mmd)):

```mmd
stateDiagram-v2
state "Long name"as A:short
state "d"  as   B :  two spaces
state ""  "y"""as C
state "d"as D{
E
}
state "d" as F
```

出力
([aliases/second-description-leading-whitespace-output.mmd](../tests/fixtures/state/aliases/second-description-leading-whitespace-output.mmd)):

```mmd
stateDiagram-v2
  state "Long name" as A : short
  state "d" as B : two spaces
  state "" "y" "" as C
  state "d" as D {
    E
  }
  state "d" as F
```

### 擬似状態

擬似状態の印は、`<<fork>>`、`<<join>>`、`<<choice>>` と、
`[[ ]]` で書いた同じ語です。
その前には、名前に接して書かれていても、空白を 1 つ置きます。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)が許すとおり、
この空白のほうが読みやすくなります。
名前がどこで終わり印がどこで始まるかを示し、
両者がそれぞれ 1 つのまとまりとして読めるからです。
対象にする版はどれも、接した形と空白のある形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[corpus fixture: state/lex-fork-spaced-id]
[corpus fixture: state/lex-choice-square-brackets]
[fixture: pseudostates/mark-spaced] [fixture: pseudostates/all-marks-spaced]

入力
([pseudostates/mark-spaced-input.mmd](../tests/fixtures/state/pseudostates/mark-spaced-input.mmd)):

```mmd
stateDiagram-v2
state f1<<fork>>
state   c   [[choice]]
state f 1<<join>>
```

出力
([pseudostates/mark-spaced-output.mmd](../tests/fixtures/state/pseudostates/mark-spaced-output.mmd)):

```mmd
stateDiagram-v2
  state f1 <<fork>>
  state c [[choice]]
  state f 1 <<join>>
```

### コメント

行に単独のコメント（`%%` か `#`）は、周りの文と同じ段に置き、
本文は書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。
行に単独のコメントの本文で、先頭と語の間の隙間は書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。

[fixture: comments/kept] [fixture: comments/text-kept]
[fixture: comments/before-closing-brace]

文の後のコメントはその行に残します。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: comments/kept] [fixture: comments/hash-after-statement-kept]
[fixture: comments/after-brace-kept]
[fixture: statements-one-per-line/split-then-comment]
[fixture: comments/after-last-statement-without-line-break]
[fixture: comments/header-comment-without-line-break]

説明、ラベル、ノート、スタイルの中では、`%%` と `#` はテキストの一部です。

[fixture: comments/text-in-values-kept]
[fixture: comments/text-in-note-lines-kept]

入力
([comments/kept-input.mmd](../tests/fixtures/state/comments/kept-input.mmd)):

```mmd
stateDiagram-v2
%% a comment line
A --> B %% after a transition
A --> C%%touching
# a hash comment
state D {
        %% in a body
E
}
```

出力
([comments/kept-output.mmd](../tests/fixtures/state/comments/kept-output.mmd)):

```mmd
stateDiagram-v2
  %% a comment line
  A --> B %% after a transition
  A --> C %%touching
  # a hash comment
  state D {
    %% in a body
    E
  }
```

ヘッダーより前のコメント行と指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: indentation/comment-before-the-header-at-the-first-column]
[fixture: indentation/directive-before-the-header-at-the-first-column]

### ディレクティブ

行に単独のディレクティブは周りの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、flowchart と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。

[fixture: directives/kept] [fixture: directives/before-header]
[fixture: directives/after-statement]
[fixture: directives/whitespace-on-each-side]

ヘッダー、ほかの文、または閉じ波かっこと同じ行に残る説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-description-block-after-closing-spaced]
[fixture: directives/before-description-block-after-statement-spaced]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: state/directives/split-directive-gap]

入力
([directives/kept-input.mmd](../tests/fixtures/state/directives/kept-input.mmd)):

```mmd
stateDiagram-v2
%%{init: {}}%%
state A {
%%{init: {}}%%
B
}
Foo%%{init: {}}%% --> B
```

出力
([directives/kept-output.mmd](../tests/fixtures/state/directives/kept-output.mmd)):

```mmd
stateDiagram-v2
  %%{init: {}}%%
  state A {
    %%{init: {}}%%
    B
  }
  Foo %%{init: {}}%% --> B
```

ヘッダーより前の指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: indentation/directive-before-the-header-at-the-first-column]

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
state 図の `style`、`classDef` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]
[fixture: state/colors/color-directive-in-url-name-kept]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]

スタイルに 2 つ目の `:` がない `style` 文は、
色を書かれたままにします（`style A fill:#ABC` は `style A fill: #ABC`
と印字します）。
対象にする版のうち最も古い mermaid.js が、その行を、状態の説明として、
テキストのまま描くからです（[トークンの間の空白](#トークンの間の空白)と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`classDef` 文は、上記の色の規則に従います。

[fixture: colors/style-read-as-description-kept]
[fixture: colors/style-read-as-description-kept-v1]

16 進数の色の直後に行規則が無視しない `;` がある場合、大文字と小文字を保ちます。
小文字にすると 11.7.0、11.17.2、12.0.0、
12.3.0 が図を違って描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`classDef k fill: #F9F;` と `classDef k fill:#F9F;;` は `#F9F` を保ちます。
その `;` の後に指令と行規則が無視する別の `;` が続き、
後の `;` の後に何もない場合も、スペースや改ページが続く場合も同じです。
`classDef k fill:#F9F;%%{init: {}}%%;` は `#F9F` を保ちます。

[fixture: colors/kept-entity-classdef]
[fixture: colors/kept-entity-classdef-multiple]
[fixture: colors/kept-entity-style]
[fixture: colors/kept-entity-classdef-spaced]
[fixture: colors/kept-entity-classdef-doubled-semicolons]
[fixture: colors/kept-entity-style-doubled-semicolons]
[test: state classDef entity before a directive and an ignored semicolon with a form feed]
[test: state classDef final entity before a directive and an ignored semicolon with a form feed]
[test: state style entity before a directive and an ignored semicolon with a form feed]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/state/colors/colors-in-lower-case-input.mmd)):

```mmd
stateDiagram-v2
A --> B
classDef c fill:#DEADBE,color:#C0FFEE
class B c
style A fill:#F9F,stroke:#ABCDEF
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/state/colors/colors-in-lower-case-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  classDef c fill: #deadbe, color: #c0ffee
  class B c
  style A fill: #f9f, stroke: #abcdef
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/state/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
stateDiagram-v2
A --> B
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/state/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### フロントマターの YAML

flowchart と同じです。
`---` の行の間の YAML は、
安全なときに Prettier の YAML 整形にかけます（詳しくは、
[フロントマターの YAML](./flowchart.ja.md#フロントマターの-yaml)を参照）。

[corpus fixture: state/div-frontmatter-invalid-yaml]
[corpus fixture: state/div-html-tag-starts-in-frontmatter-description]
[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/html-tag-kept]
[fixture: frontmatter-yaml/delimiter-line-kept]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]
[fixture: frontmatter-yaml/indented-delimiters]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/state/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
stateDiagram-v2
A --> B
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/state/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
stateDiagram-v2
  A --> B
```

### 複数行の値

`accDescr { ... }` の本文行は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
mermaid.js は説明から行送り後の字下げを除きます。

[fixture: multi-line-values/kept]
[fixture: multi-line-values/accdescr-block-single-line]
[fixture: multi-line-values/accdescr-block-empty-and-comment-lines-kept]

閉じたブロックに本文がなければ、内側を `{}` と印字します。
`accDescr { }` は `accDescr {}` になり、空白の連続、改行、
Unicode の空白だけの内側も同じです。
波括弧の内側の U+2028 と U+2029 も含みます。
すでに空の内側は空のままです。
キーワードと開始括弧の間には空白を 1 つ置きます。
この形は、
[flowchart のアクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)、
agentflow、usecase に合わせます。
説明ブロック `accDescr` の開始括弧は、キーワードの後に置くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が前の空白とタブに、
空白 1 つを与えます。
前の説明は Db に残ります。

[fixture: multi-line-values/empty-description-interiors]
[test: accessibility revisions: state empty-description-nbsp]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
閉じられていないブロックは開いたままにします。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: multi-line-values/empty-description-trivia-kept]
[corpus fixture: state/lex-acc-descr-block-unclosed]

閉じられていないブロックの行も、テキストの終わりまで、
閉じたブロックと同じようにそろえ、`}` は加えません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
閉じていない説明ブロックの行を、開始行より 1 段深く置きます。
Prettier が YAML の入れ子のマッピングの行を、閉じる行を設けず、
そのキーより 1 段深く印字する形です。
閉じていないブロックでは、最後の文字もテキストに含まれるので、
`accDescr {a   b style:#x  ;  ;x` の空白の連なりは、
同じテキストを持つ閉じたブロックと同じく残します。

[fixture: multi-line-values/unclosed-block-aligned]
[fixture: multi-line-values/unclosed-block-runs-before-semicolons-kept]

ブロックノートの段落は、[ノート](#ノート)の限定規則に従います。

[fixture: notes/payment-prose]

複数行に書かれた独立したノートの本文は、書かれたまま残します。

[fixture: multi-line-values/kept]
[fixture: multi-line-values/floating-note-empty-line-kept]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
`}` の後にコメントがある 1 行のブロックは、ブロックのまま残し、
それぞれの波括弧の内側に空白を 1 つ置きます。
`accDescr {a} %% c` は `accDescr { a } %% c` と印字します。
`accDescr:` のコロンの後では、
対象にする版がどれも `%% c` を説明の一部として読み、描くためです。

[fixture: multi-line-values/block-text-on-one-line-padded]
[fixture: multi-line-values/block-then-comment-kept]

入力
([multi-line-values/kept-input.mmd](../tests/fixtures/state/multi-line-values/kept-input.mmd)):

```mmd
stateDiagram-v2
accDescr {
  one
    two
      }
note "line one
  line two" as N
```

出力
([multi-line-values/kept-output.mmd](../tests/fixtures/state/multi-line-values/kept-output.mmd)):

```mmd
stateDiagram-v2
  accDescr {
    one
    two
  }
  note "line one
  line two" as N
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

[test: accessibility blocks: state runs before an ignored semicolon that text follows]
[test: accessibility blocks: state runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: state runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: state no-break space before a comment line stays]
[test: accessibility blocks: state no-break space before a directive line after text stays]
[test: accessibility blocks: state no-break space in a block printed with the colon is left out]
[test: accessibility blocks: state no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/block-trailing-whitespace]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: state no-break-space-at-line-ends]
[test: accessibility blocks: state line-separator-after-the-opening-brace]
[test: accessibility blocks: state whitespace-before-line-separators-kept]
[test: accessibility blocks: state whitespace-at-the-end-of-the-text]
[test: accessibility blocks: state line joined by a comment line keeps its spaces]
[test: accessibility blocks: state line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/brace-on-a-later-line-unclosed]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。

[fixture: multi-line-values/blank-line-run-collapsed]
[fixture: multi-line-values/blank-lines-at-the-start-dropped]
[fixture: multi-line-values/blank-lines-at-the-end-dropped]

### スタイル文の末尾のセミコロン

除かれるテキストを含むスタイルでは、コロン前後の空白を書かれたまま保ちます。
削除できる末尾のセミコロンは、`classDef` では削除し、`style` では残します。
それぞれの理由は、除かれるテキストのない文についてこの節で述べるものと同じです。
ディレクティブ内のコロンは CSS のコロンではなく、ディレクティブがあっても、
スタイルのコロンの前のエスケープは途切れません。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-colon-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/directive-escape-kept]

`classDef` または `style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

ただし、`;` だけが行の終わりの `direction` と後の行の `TB`、`BT`、`RL`、
`LR`（大文字小文字を区別しません）を 1 つの方向の行にしないでいる所では、
`classDef` の `;` を残します。
mermaid.js は `classDef c x:y,:direction;`、改行、
`LR` をクラス定義と次の状態として読み、`;` がないと方向の指定として読んで、
クラスが失われます。

[test: state: keeps the `;` of a classDef between a direction and its value]
[test: state: keeps the `;` of a classDef before a lower case direction value]

削除する `;` の直前の空白も一緒に削除します。
スタイルの終端を削除すると、直前の空白とタブは行末に残るので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従って除きます。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。
最後のスタイルの単語の間の空白とタブの連なりは、
`,` を含む文字列の後に続くスタイルでも、その文字列のすぐ後ろの連なりを含め、
それぞれ 1 つの空白にします。
`classDef c fill:red   x   y;` は `classDef c fill: red x y` に、
`classDef c content:'a ,  b'   x   y;` は `classDef c content: 'a, b' x y`
になります。
タブの連なりも、空白の連なりと同じに 1 つの空白にします。
`;` の前のディレクティブとコメント、`;` の後ろの空白があっても、
この形は変わりません。
コメントの中は書かれたままです。
`classDef c fill:red   x   y /* a   b */;` は、
`classDef c fill: red x y /* a   b */` になります。
`;` の前のディレクティブは、改行を含んでいてもかまいません。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]
[fixture: semicolons-at-the-end-of-a-style-statement/runs-outside-strings-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/runs-after-string-with-comma-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/directive-over-lines-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/runs-right-after-string-with-comma-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/runs-of-tabs-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/comment-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/whitespace-after-terminator]

文の前後の空行とコメント行は、通常の配置に従います。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

空の説明ブロックも通常の配置に従い、スタイルの終端は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

文に `#` がない場合は、`classDef` の最後のスタイルの末尾の `;` も削除します。
ただし、そのスタイルにほかの `;` がなく、
前に空白以外のテキストがある場合に限ります。
mermaid.js は各スタイルの最初の `;` を取り除くためです。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
`style` の終わりの `;` は残します。
対象にする版の 1 つが、その `;` を 1 つの状態として読むからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-terminators]
[fixture: semicolons-at-the-end-of-a-style-statement/style-text-terminator-one-property]

`classDef c fill:red;;`、`classDef c ;`、
`style A fill : #f00;` は条件を満たさないので残します。
`classDef c ;` のセミコロンは、状態にそのクラスが付いているとき、
除くと対象にするどの版でも SVG が変わるため、書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`style A fill : #f00;` では、
mermaid.js が `#` と `;` をエスケープされた文字として読むので、
Db のスタイルも描画も、`style A fill : #f00` とは違います。
この `;` も残します。
`style A fill: #f00;` も同じで、対象にするどの版も、`;` を除くと別の図を描き、
Db も別のスタイルを持ちます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: state/db-classdef-semicolon-in-each-part]
[corpus fixture: state/db-classdef-comma-only]
[corpus fixture: state/lex-classdef-without-styles]

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/style-hash-after-colon-kept]

`style A` のようにスタイルのない文には、削除する `;` がなく、
空白は通常の配置に従います。

[fixture: semicolons-at-the-end-of-a-style-statement/no-style-spacing]
[corpus fixture: state/lex-style-without-styles]

`A --> B;` などの遷移のセミコロンは、
除くと対象にするどの版でも図が変わるので保ちます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: semicolons-at-the-end-of-a-style-statement/transition-semicolon-kept]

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

無視される `;` が別の `;` の隣にある場合は、残します。
`;` を外した `classDef c fill: #f00` と `style A fill: #f00` は、
`classDef c fill:#f00;;` と `style A fill:#f00;;`
とは違う図になるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]

閉じていないディレクティブの後の `;` は、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、ディレクティブの前の文が取るものは、
次の 3 つのどれかで変わります。
`%%{wrap foo;` のように語を引数とするときは、次の行が文に乗ります。
`%%{wrap;` のように名前の後に語がなく、空白の後に語の文字が続くときは、
次の語の後に続くものが文に乗ります。
テキストの終わりでは、文の終わりにある値（タイトル、説明、`style`）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にするすべての版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red %%{wrap foo;`、`style A fill:#f00 %%{wrap foo;`、
  `classDef c fill:red %%{wrap foo;`、`classDef c fill:#f00 %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- `style A fill:red%%{wrap foo;` と `classDef c fill:#f00%%{wrap foo;`。
  いずれも、ディレクティブの前に空白を置かない形で、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red %%{wrap;` は、`B` と `C` の 2 行の前と、
  `B --> C` の行の前にある形です。
  `classDef c fill:#f00%%{wrap;` は、`B` と `C` の 2 行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-text-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-words-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-text-kept]

対象にする版の一部では、`;` を除いた文章は、次の形で違って描かれます。

- テキストの末尾の `style A fill:red %%{wrap foo;`。
  10.9.8 です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `classDef c fill:red %%{wrap foo;` と
`classDef c fill:#f00 %%{wrap;`、
1 語の前の `style A fill:red %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-before-word-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
次の形では、`;` を除いた文章は、形ごとに書いた版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- 行末かテキストの終わり、または同じ行の文の前の、
  `style A fill:red;` と U+2028 か U+2029（10.9.8 の形）。

  [test: style semicolons: state, a `;` and U+2028 or U+2029 at the end of a line or before a statement on the same line]
  [test: style semicolons: state style, U+2028 at the end of the text]
  [test: style semicolons: state style, U+2029 at the end of the text]

- `classDef c fill:red;`、U+2028 か U+2029、
  `;` の形です（対象にするすべての版）。

  [test: style semicolons: state, a `;` and U+2028 or U+2029 before a `;`]

行の規則が無視する `;` のうち、U+2028 か U+2029 の直前で文を終わらせるものは、
文字の後にコメントの行が続かないときは落とします。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
そのほかの `;` は書かれたとおりに印字します。

[test: style semicolons: state before U+2028]
[test: style semicolons: state before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
[flowchart のセミコロン](./flowchart.ja.md#セミコロン)と同じく、
この終端を削除します。
前のディレクティブには、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて、ブロックコメントと同じ空白を置きます。
Prettier が `x=a; /*c*/` を `x = a; /*c*/` と印字する形です。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

スタイルがすべて空の文（`style A ,%%{init: {}}%%` など）には、
`;` が終わらせるスタイルのテキストがないので、通常どおり整形し、
ディレクティブも残します（詳しくは、
[木](../../spec/docs/ast/state.ja.md#stateclassdefstatement)と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-styles]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/state/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
stateDiagram-v2
  A --> B
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### 複数行の文

複数行に書かれた文は、1 行にまとめて印字します。
state 図で文が次の行に続けられるのは、`state` の後、`as` の後、
ノートの位置の後、`classDef` と `style` とその名前の後、`scale` の後、
`direction` の後、`accTitle` と `accDescr` の `:` の後です。
`state`、`as`、`scale`、`direction` のような、キーワードの後の改行には、
規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[corpus fixture: state/lex-direction-value-next-line]
[fixture: multi-line-statements/joined]
[fixture: multi-line-statements/joined-after-as]
[fixture: multi-line-statements/joined-style-and-classdef]
[fixture: multi-line-statements/joined-accdescr]
[fixture: multi-line-statements/empty-line-inside-joined]

文の行をつなぐ所で、つないだ文字列に方向の文があるかを読むときは、
無視される `;` を除きます。
mermaid.js が読み飛ばすからです。
そのため、`accTitle:` か `accDescr:`、改行、
`x style:#a direc;tion TB` は改行を残します。
`classDef`、`style`、`state` の文で、
次の行にそのような文字列があるときも改行を残します。

[fixture: multi-line-statements/next-line-split-direction-title]
[fixture: multi-line-statements/next-line-split-direction-description]
[fixture: multi-line-statements/next-line-split-direction-classdef]
[fixture: multi-line-statements/next-line-split-direction-style]
[fixture: multi-line-statements/next-line-split-direction-state]

複合状態の開きの行を除き、
コメントやディレクティブの隣で残る改行の前の空白とタブも残します。
mermaid.js が改行を文の中の空白として読むために要ることがあるからです。
`A -->`、空白、コメント行、`B` は、その空白がないと拒否されます。

[fixture: multi-line-statements/space-before-a-line-break-kept] [fixture:
multi-line-statements/space-before-a-comment-line-after-an-opening-brace-dropped]

`accTitle:` や `accDescr:` の次行の値は、結合すると方向文になる場合、
改行と通常の継続行の字下げを保ちます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
判定するのは `direction`、空白の連続と、`TB`、`BT`、`RL`、`LR` のいずれかで、
大文字小文字を区別しません。
値の他のテキストの後にある場合も同じです。
対象にするどの版も、結合したテキストを方向文として読み、図をその方向に描き、
タイトルも説明もなくなります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
図の方向を変えず、タイトルや説明を保つためです。
そのため `"accTitle:\n direction LR"` は `"  accTitle:\n    direction LR"`
と印字します。
`TD` は state の方向ではなく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンの前の空白とタブを詰め、その後の空白、タブ、改行を、
キーと同じ行の空白 1 つにするので、`direction TD` は結合します。
`:` の前にディレクティブがあっても同じです。

[fixture: multi-line-statements/next-line-direction-title]
[fixture: multi-line-statements/next-line-direction-description]
[fixture: multi-line-statements/next-line-direction-lower-value]
[fixture: multi-line-statements/next-line-direction-mixed-keyword]
[fixture: multi-line-statements/next-line-direction-spaced-bt]
[fixture: multi-line-statements/next-line-direction-after-text]
[fixture: multi-line-statements/title-next-direction-directive-in-value]
[fixture: multi-line-statements/title-next-direction-directive-before-colon]
[fixture: multi-line-statements/description-next-direction-directive-before-colon]
[fixture: multi-line-statements/next-line-direction-tb]
[fixture: multi-line-statements/next-line-direction-rl]
[fixture: multi-line-statements/next-line-direction-td-joined]

値の前の CRLF と NBSP の字下げも同じ規則に従い、
設定された改行と継続行の字下げで印字します。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。

[test: accessibility revisions: state next-line-direction-crlf]
[test: accessibility revisions: state next-line-direction-nbsp]

次の行へ続くほかの文も同じです。
`classDef`、`style`、`state` の文の行をつなぐと、
文の始まる行が方向の文になるときは、通常の継続の字下げで改行を残します。
`classDef c`、改行、`direction LR` はそのまま印字します。
mermaid.js が `classDef c direction LR` を方向の文として読み、
クラスが失われるためです。
複合状態と、本体を持つ別名の定義の見出しの行も同じです。
`state`、改行、`"x direction LR" as A {` はそのまま残り、`state "x"`、改行、
`as direction LR {` も同じです。
複合状態の本体は、この段落の fixture の後に書くとおり異なります。

[test: state: keeps the line break of a classDef before a direction line]
[test: state: keeps the line break of a style before a direction line]
[test: state: keeps the line break after classDef before a direction line]
[test: state: keeps the line break after style before a direction line]
[test: state: keeps the line break after state before a direction line]
[test: state: keeps the line break after as before a direction line]
[test: state: keeps the line break before as where it would end a direction line]
[test: state: keeps the line break before a lower case direction line]
[test: state: keeps the line break before a direction whose value stands on the next line]
[fixture: multi-line-statements/next-line-direction-body-opening]
[fixture: multi-line-statements/next-line-direction-as-body-opening]
[fixture: multi-line-statements/next-line-direction-body-opening-brace-kept]

複合状態の本体では、mermaid.js は方向の文を探す前に `classDef`、`class`、
`style`、`state` を読むので、そこではこれらの文の行をつなぎます。
`classDef c`、改行、`direction LR` は `classDef c direction LR` と印字します。
`A; classDef c` のように、文をまとめて印字する行で前に別の文があるときは、
mermaid.js がその行を先頭から読むので改行を残します。
`note` は方向の文を探した後に読まれるので、同じく改行を残します。
本体の中にある `state` で始まる行では、その行の本体の `{` は別の文に数えません。
`state Parent {` の中の `state Child; { classDef c` の行と `direction LR`
の行は結合します。
どの本体の中にもない `state A; { classDef c` では、改行を残します。
mermaid.js はその `state` を、方向の文を探した後に読むからです。
複合状態の `{` までのヘッダーは、その本体の中ではありません。
どの本体の中にもない `state A ""` に続く、
`state { state B; { classDef c` の行と `direction LR` の行は、改行を残します。

[test: state: joins a classDef of a composite state on the line that opens its body with a `;`]
[test: state: joins a classDef of a composite state whose next line starts with direction]
[test: state: joins a class statement of a composite state whose next line starts with direction]
[test: state: joins a style of a composite state whose next line starts with direction]
[test: state: joins a state statement of a composite state whose next line starts with as]
[test: state: joins a classDef of a composite state after a transition on its line]
[test: state: keeps the line break of a classDef after a statement on a kept line]
[test: state: keeps the line break of a note before a direction line in a composite state]
[test: state: keeps the line break of a classDef after a state outside every body]
[test: state: keeps the line break of a style after a state outside every body]
[test: state: keeps the line break of a state statement after a state outside every body]
[test: state: keeps the line break of a classDef after a state in the header of a composite state]
[test: state: joins a classDef after a state in a header inside a composite state]
[fixture: multi-line-statements/next-line-direction-body-opening-in-body-joined]
[fixture: multi-line-statements/next-line-direction-body-opening-after-kept-line]
[fixture: multi-line-statements/next-line-direction-body-opening-after-brace-joined]
[test: state: joins a classDef after a directive and a state inside a composite state]

方向の文では、1 行にすると図か、文の立つ複合状態や領域が別の方向になる所、
次の行を取り込む所、方向の行が分かれる所、
整形ツールが書くのと違う形の方向の行ができる所で、
`direction` と値の間の改行を残し、通常の継続の字下げで印字します。
`direction`、改行、`LR direction TB` は 2 行で印字します。
mermaid.js が `direction LR direction TB` を方向 `TB` として読むためです。
mermaid.js は `TB`、`BT`、`RL`、`LR` をこの順に、大文字と小文字を区別せず、
行のどの `direction` の後にも探します。
無視される `;` は除いて読みます。
値の行が `LR direction` のように `direction` で終わり、
次の行が `LR --> C` のときは、1 行にすると、
`LR --> C` が方向の文のテキストとして取り込まれ、遷移が失われます。
`TD` は state の方向ではないので、後の行が `LR direction TD` なら結合します。

[fixture:
multi-line-statements/direction-value-after-a-directive-before-an-earlier-value-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-kept]
[fixture: multi-line-statements/direction-value-before-direction-bt-kept]
[fixture: multi-line-statements/direction-value-before-direction-rl-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-composite-state-kept]
[fixture: multi-line-statements/direction-value-before-a-lower-case-one-after-text-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-line-end-kept]
[fixture: multi-line-statements/direction-value-before-direction-td-joined]
[fixture: multi-line-statements/direction-value-tried-first-before-another-joined]
[fixture: multi-line-statements/direction-value-before-the-same-one-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-before-a-later-direction-joined]
[fixture: multi-line-statements/direction-value-after-a-directive-before-one-tried-first-before-a-later-direction-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-before-a-later-direction-in-a-composite-state-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-second-body-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-region-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-second-body-of-a-start-state-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-start-state-of-another-state-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-in-a-state-with-the-name-of-a-region-joined]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-later-direction-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-an-empty-line-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-comment-line-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-line-end-before-a-directive-line-kept]
[test: state: keeps the line break after direction where U+2028 ends the line of the value and the next line starts with one]
[fixture: multi-line-statements/direction-value-before-a-split-one-tried-first-kept]

1 行にすると、無視される `;` が `direction` か値を分ける所でも、
`direction` と値の間の改行は残します。
`style:#a` を含む行の `direc;tion` がその形です。
mermaid.js はその `;` を読み飛ばしますが、
整形ツールはそのような行を構文エラーにするので、
整形した結果をもう一度整形できなくなります。
どの方向の文も同じです。
`direction`、改行、`LR style:#a direc;tion LR` は改行を残します。
後の行が `TB style:#a direc;tion LR` なら 1 行につなぎます。
mermaid.js が `TB` を先に取るからです。
`LR style:#a direc;tion LR direction LR` もつなぎます。
mermaid.js が行の最後の `direction` を取るからです。

[fixture: multi-line-statements/direction-value-before-a-split-same-one-kept]
[fixture: multi-line-statements/direction-value-before-the-same-one-with-a-split-value-kept]
[fixture: multi-line-statements/direction-value-before-a-split-one-before-a-later-direction-statement-kept]
[fixture: multi-line-statements/direction-value-before-a-split-one-tried-later-joined]
[fixture: multi-line-statements/direction-value-before-a-split-one-before-a-whole-one-joined]
[fixture: multi-line-statements/percent-direction-value-before-a-split-one-kept]

1 行にすると mermaid.js が値の行の別の `direction` を読み、
その `direction` か値が整形ツールの書き方と違う所でも、
`direction` と値の間の改行は残します。
`LR direction lr` や `LR DIRECTION LR` のように大文字小文字が違う場合と、
`LR direc%%{x}%%tion LR` のように中にディレクティブがある場合です。
整形ツールは向きの行の `direction` を小文字で、値を大文字で印字するので、
もう一度整形すると、つないだ行が変わります。
中にディレクティブがある語は、構文エラーにします。
どの方向の文も同じです。
`direction`、改行、`LR direction lr` は改行を残します。
後の行が `LR direction LR` なら 1 行につなぎます。

[fixture: multi-line-statements/direction-value-before-a-lower-case-same-value-kept]
[fixture: multi-line-statements/direction-value-before-an-upper-case-keyword-kept]
[fixture: multi-line-statements/direction-value-before-a-lower-case-one-tried-first-before-a-later-direction-kept]
[fixture: multi-line-statements/direction-value-after-a-directive-before-a-lower-case-same-value-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-with-a-directive-inside-kept]

1 行にするとできる `direction` の行の隙間を、
整形ツールが改行を残したときと違う形で書く所でも改行を残します。
そのままつなぐと、もう一度整形したときに行が変わるからです。
その隙間は、後ろの `direction` の前の隙間、値の前の隙間、
後ろにテキストが続く値の後の隙間です。
後ろの `direction` の前の隙間は、
文の値のほかのテキストがその前にある所で当たります。
そこの空白とタブの連なりは、どちらでも空白 1 つで印字するので、
改行を残しません。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
空白が 2 つある `LR foo  direction LR`、`LR direction  LR`、
`LR direction LR  foo` は、つなぎます。
空白 1 つでない、ほかの空白文字がある隙間は改行を残します。
改行しない空白がその例です。
値の前後の U+2028 と U+2029 は空白として印字するので、
これらがある所も改行を残します。
`LR direction %%{x}%% LR` も改行を残します。
state 図はその隙間を値の前に空白のない ` %%{x}%%` と印字するからです。
`LR direction %%{x}%%LR` はつなぎます。

[fixture: multi-line-statements/direction-value-before-a-direction-with-two-spaces-joined]
[fixture: multi-line-statements/direction-value-after-a-directive-before-a-direction-with-two-spaces-joined]
[fixture: multi-line-statements/direction-value-before-a-direction-with-a-directive-before-its-value-kept]
[fixture: multi-line-statements/direction-value-before-a-direction-with-a-touching-directive-joined]
[fixture: multi-line-statements/direction-value-before-two-spaces-before-a-later-direction-joined]
[test: state: U+2028 between the later `direction` and its value keeps the line break]
[test: state: a no-break space between the later `direction` and its value keeps
the line break]

`style:#a direction;` のように、`direction` の行が、
無視される `;` で終わるときは、`direction` と値の間にディレクティブがなければ、
値の前に空白を 1 つ置いてつなぎます。
`;` を除いた `direction;LR` は `directionLR` となり、
mermaid.js が方向の行として読まないためです。

[fixture: multi-line-statements/direction-value-after-an-ignored-semicolon-spaced]

`direction` とその `;` の間に閉じたディレクティブがある所では、
`;` の後の改行を空白と同じようにつなぎ、1 行に書いたときと同じ形で印字します。
`style:#a direction %%{x}%%;`、改行、
`LR` は `style:#a direction %%{x}%%;LR` となり、
mermaid.js は `direction LR` と読みます。
改行の前の U+00A0 と、値の行の字下げにある U+2028、U+2029、U+00A0 は、
改行とともになくなります。
改行の前に U+2028 か U+2029 がある所では、書いたとおりに残します。
`;` がディレクティブの前にある所では、ディレクティブが行の終わりになり、
改行は残ります。

[fixture: multi-line-statements/direction-value-after-a-directive-and-an-ignored-semicolon-joined]
[fixture: multi-line-statements/direction-value-after-a-touching-directive-and-an-ignored-semicolon-joined]
[fixture: multi-line-statements/direction-value-after-two-directives-and-an-ignored-semicolon-joined]
[fixture: multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-an-empty-line-joined]
[fixture: multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture: multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture: multi-line-statements/direction-value-after-an-ignored-semicolon-and-a-directive-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored `;`, in a state diagram]
[test: U+2029 in the indentation of the value after a directive and an ignored `;`, in a state diagram]
[test: U+00A0 in the indentation of the value after a directive and an ignored `;`, in a state diagram]
[test: U+00A0 before the line break after a directive and an ignored `;` of a direction line, in a state diagram]
[test: U+2028 before the line break after a directive and an ignored `;` of a direction line, in a state diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a direction line, in a state diagram]

引用符の中の改行は、そこにあるディレクティブの中のものを除き、印字でも残ります。
そのため、その後の `direction` は、引用符の中でも閉じ引用符の後でも、
方向の文を作らず、改行を残す理由になりません。
`state`、改行、`"review`、改行、`direction LR" as N` は、
最初の行に `state "review` を置いて印字します。
どの本体の中にもない文では、
引用符の中の 1 行目に `direction` とその値があるとき、
または値の前の `direction` でその行が終わるときは、引用符の前の改行を残します。
複合状態の本体の中では、`state`、改行、`"x direction LR" as N` は、
上と同じく結合します。
引用符の中のディレクティブの改行は、
mermaid.js が行を読む前にディレクティブを取り除くので、数えません。
`state`、改行、`"review%%{init: {`、改行、`}}%% direction LR" as N` は、
`state` の後の改行を残します。

[test: state: joins a state before a quoted text whose second line holds a direction]
[test: state: keeps the line break before a quoted text whose first line holds a direction]
[test: state: keeps the line break before a quoted direction whose value stands on the next line]
[test: state: prints {} after a quoted text whose second line holds a direction]
[test: state: joins a floating note whose second line holds a direction]
[test: state: keeps the line break before a quoted text whose directive holds its line break]
[fixture: multi-line-statements/next-line-direction-quoted-body-opening]
[test: state: joins a state before a quoted direction inside a composite state]

`classDef c` の次の行の `fill:red` は、最初のスタイルの前に、
[flowchart](./flowchart.ja.md#トークンの間の空白) と
[treemap](./treemap.ja.md#style-gaps) の図と同じ空白 1 つを
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えるので、
`classDef c fill: red` と印字します。
`classDef a` の後の行の `B --> C` は、遷移ではなく `a` のスタイルで、
印字した結果からそれが分かります。

[fixture: multi-line-statements/joined]
[fixture: multi-line-statements/classdef-takes-next-line]

コメントか、行の始めのディレクティブを含む文は改行を残し、
構造の続きの行と間の注釈を 1 段深く置きます。
行の終わりのディレクティブの後の改行は、
上で述べた方向の行が残す所を除いてつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
テキストの中の空白は、1 行に書いたときと同じ規則に従います。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つで印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`accTitle`、説明が 1 つの状態の説明（`state "…" as` が与えるものも含みます）、
遷移のラベル、ノートのテキストの中の連なりは、書かれたまま残します。
コメントの改行か、行の先頭にあるディレクティブの改行の後の行にある style は、
そのコメントやディレクティブのない 1 行の文の style と同じに印字します。
そこの `fill:red,font-family:A   B` は `fill: red, font-family: A B`
です（[トークンの間の空白](#トークンの間の空白)を参照）。
行の終わりのディレクティブの後につなげた style は、
そのディレクティブと 1 行に書いたときと同じに印字します。
文の行に残る `;` があるときは、書かれたまま残します。
削除する `;` は数えません。
削除する条件は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。
`classDef c`、コメント行、`fill:red;` は、
最後の行を `fill: red` として印字します。
複数行のノートの段落の余白は、[ノート](#ノート)の限定規則に従います。
閉じていないディレクティブの後では、ディレクティブが取る改行と字下げを、
書かれたまま印字します。
詳しくは、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。

[fixture: multi-line-statements/unclosed-directive-line-break-kept]
[fixture: multi-line-statements/accdescr-text-runs-collapsed]
[fixture: multi-line-statements/acctitle-text-runs-kept]
[fixture: multi-line-statements/description-text-runs-kept]
[fixture: multi-line-statements/transition-label-runs-kept]
[fixture: multi-line-statements/note-text-runs-kept]
[fixture: multi-line-statements/quoted-name-runs-kept]
[fixture: multi-line-statements/classdef-runs-after-directive]
[fixture: multi-line-statements/classdef-runs-after-comment-line-formatted]
[fixture: multi-line-statements/style-runs-after-directive]
[fixture: multi-line-statements/style-runs-after-comment-line-formatted]
[fixture: multi-line-statements/style-commas-after-comment-line-formatted]
[fixture: multi-line-statements/classdef-after-comment-line-with-semicolon-kept]
[fixture: multi-line-statements/classdef-after-comment-line-with-semicolon-before-statement-kept]
[fixture: multi-line-statements/classdef-after-semicolon-and-comment-line-kept]
[fixture: multi-line-statements/classdef-after-comment-line-with-dropped-semicolon-formatted]
[fixture: multi-line-statements/classdef-after-directive-with-dropped-semicolon-joined]
[fixture: multi-line-statements/classdef-runs-after-directive-at-line-start-formatted]

[fixture: notes/payment-prose]

各隙間の最初の行末は保ちます。
コメントで結合される領域と前述の複合状態の例外では、文全体を原文のまま残します。
ただし、
複合状態の開始行の `{` までの部分を
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
が整形する場合は除きます。

[test: state: a composite state opening before a comment region]
[fixture: multi-line-statements/declaration-trivia-continuations]
[fixture: multi-line-statements/comment-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]
[fixture: multi-line-statements/brace-after-comment-line-kept]
[fixture: multi-line-statements/brace-after-directive-joined]

入力
([multi-line-statements/joined-input.mmd](../tests/fixtures/state/multi-line-statements/joined-input.mmd)):

```mmd
stateDiagram-v2
state
A
direction
LR
classDef c
fill:red
note right of
A : x
scale
350 width
accTitle:
A title
```

出力
([multi-line-statements/joined-output.mmd](../tests/fixtures/state/multi-line-statements/joined-output.mmd)):

```mmd
stateDiagram-v2
  state A
  direction LR
  classDef c fill: red
  note right of A : x
  scale 350 width
  accTitle: A title
```

入力
([multi-line-statements/comment-inside-kept-input.mmd](../tests/fixtures/state/multi-line-statements/comment-inside-kept-input.mmd)):

```mmd
stateDiagram-v2
direction
%% c
LR
```

出力
([multi-line-statements/comment-inside-kept-output.mmd](../tests/fixtures/state/multi-line-statements/comment-inside-kept-output.mmd)):

```mmd
stateDiagram-v2
  direction
    %% c
    LR
```

改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。

[corpus fixture: state/db-style-semicolons]
[corpus fixture: state/db-classdef-semicolons]
[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-joined]
[fixture: multi-line-statements/semicolon-spaced-colon-joined]

`classDef` 文や `style` 文の `:` がすべてスタイルの `:` のときは、つないだ行を、
印字する形、つまりそれぞれの `:` の後に空白がある形で読みます。
行の規則はその行のどの `;` も無視しないので、
書かれた行で `;` が 1 つも無視されなければ行をつなぎ、図は同じです。
このようにつないだ文のスタイルは、`;` のない 1 行の文と同じに整形します。
ただし、`;` が接する色は書かれたまま残します（[色](#色)を参照）。

[fixture: multi-line-statements/semicolon-spaced-colon-joined]
[fixture: multi-line-statements/colon-in-value-kept]
[fixture: multi-line-statements/semicolon-joined-styles-formatted]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/semicolon-in-id-joined]

mermaid.js の行の規則は、
1 行のテキストを読みます（仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)）。
`classDef`、改行、`c fill:#f00;` では、
規則は 2 行目に当たらないので `#f00;` はエンティティですが、
`classDef c fill:#f00;` と 1 行に書くと規則が当たり、`;` が無視されます。
つないだ行は `classDef c fill: #f00;` と印字し、この形には規則が当たらないので、
行をつないでもスタイルは変わりません。
1 行に書かれた無視される終端は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)
に従って削除します。

入力
([multi-line-statements/semicolon-spaced-colon-joined-input.mmd](../tests/fixtures/state/multi-line-statements/semicolon-spaced-colon-joined-input.mmd)):

```mmd
stateDiagram-v2
  classDef
  c fill:#f00;
```

出力
([multi-line-statements/semicolon-spaced-colon-joined-output.mmd](../tests/fixtures/state/multi-line-statements/semicolon-spaced-colon-joined-output.mmd)):

```mmd
stateDiagram-v2
  classDef c fill: #f00;
```

### 行区切り文字

行頭の区切り文字の前にディレクティブがあっても、区切り文字が隠れることはなく、
行の字下げは書かれたまま保ちます。

[test: a state line starting with a directive before U+2028]

mermaid.js は `#` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字します。
ディレクティブとコメントの間は、接して書かれていても空白 1 つにします。
`# c`、U+2028、`%%{x}%%`、空白 2 つ、`%% c` は、
`# c` と `%%{x}%% %% c` の 2 行に印字します。
`%%` コメント行と、その前のディレクティブを飛ばした次の行に、文、`#` コメント、
ディレクティブ、`;` のどれかがあり、空行を挟まないときは、
行を書かれたまま残します。
mermaid.js は `%%` コメントを改行ごと取り除くので、
そこにある文は `#` コメントの一部で、
2 行に分けると mermaid.js が読む文になります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。
ただし、行の先頭の `#` コメントでは、次の 2 つの場合に分けて印字します。
行の先頭とは、前に空白とディレクティブしかないことです。
次の行が、大文字小文字を問わず `direction` を持たず、`;`、`%%`、U+2028、
U+2029 のどれも持たない `#` コメントのときと、
閉じたディレクティブと空白だけが文書の終わりまで続くときです。
どちらにも、行を分けた後に mermaid.js が別の読み方をするものはありません。
上のどれかを持つ `#` コメントは、
単独の行にすると方向の行や別の文として読まれうるので、残します。

[test: state: a hash comment after a statement and a directive with a line break, U+2028, a comment, and a hash comment line after it]
[test: state: a hash comment line after a directive with a line break, U+2028, a comment, and a hash comment line after it]
[test: state: a hash comment line, U+2028, a comment, and a line of a `;` after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a node named End]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a statement on the next line]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and only a comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a directive after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a directive and a comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a statement after an empty line]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a directive, and a statement on the line after the directive]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a directive and a statement on one line]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line with a direction after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line that ends with a direction keyword]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a directive that is not closed after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line after it in a composite state]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line with a direction after it in a composite state]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line with a direction that a directive parts]
[test: state: a hash comment line, U+2028, a directive, two spaces, a comment, and a hash comment line with two direction keywords and no value]
[test: state: a directive, a hash comment line, U+2028, a comment, and a hash comment line after it]
[test: state: a directive with a line break, a hash comment line, U+2028, a comment, and a hash comment line after it]
[test: state: a hash comment after a statement and U+2028, a comment, and a hash comment line after it]
[test: state: a hash comment line, U+2028, a directive, two spaces, and a comment]
[test: state: a hash comment line, U+2028, a directive touching a comment]
[test: state: a hash comment line, U+2028, a directive, a tab, and a comment]
[test: state: a hash comment line, U+2029, a directive, two spaces, and a comment]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that holds direction in mixed case]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that holds a semicolon]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that holds a percent mark pair]
[test: state: a hash comment line, U+2028, a comment, and a directive before a hash comment line]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that holds U+2028]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that holds U+2029]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line with a direction before a comment line]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that the line rule reads]
[test: state: a hash comment line, U+2028, a comment, and a hash comment line that a directive that is not closed parts]
[test: state: a hash comment line, U+2028, a comment, and an empty line, a comment line, and a statement]
[test: state: a hash comment line, U+2028, a comment, and directive lines and an empty line at the end of the text]
[test: state: a hash comment line, U+2029, a comment, and a hash comment line after it]
[test: state: a statement and a hash comment, U+2028, a comment, and a hash comment line after it]

トークン、コメント、ディレクティブの中の U+2028 と U+2029 は残します。
その文字が `:`、`:::`、`[`、`"` の前にあるときは、行のほかの隙間を、
ほかの行と同じに印字します。
`A`、U+2028、`: b`、U+2028、`: c` は、`A: b`、U+2028、`: c` と印字します。
`direction` と値の間の、閉じたディレクティブの横の U+2028 と U+2029 は、
空白で印字します（詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)）。
それ以外の所にあるときは、その文字を含む行を書かれたまま残します。
ただし、その行の別名の 2 つ目の説明は、ほかの行と同じく、
先頭の空白と行末の空白を除きます（[別名](#別名)を参照）。
`state "d" as A : x`、空白 2 つ、U+2028、空白 2 つは、
U+2028 の後の空白 2 つを除いて印字します。
U+2028 とその前の空白 2 つは残します。
区切り文字を除くと、状態の説明が Db で変わり、状態の描画も変わります。

[test: the state direction takes a space for a U+2028 before its directive]
[test: the state direction takes a space for a U+2028 after its directive]
[test: U+2028 before a colon of a state is a space, and one before a colon in the text after it stays]
[test: U+2028 before a word in the text of a state keeps the U+2028 before its colon]
[test: U+2028 before a colon in a comment after the text of a state stays]
[test: U+2028 before a colon in a directive in the text of a state stays]
[test: U+2028 before a word in a directive in the text of a state keeps the U+2028 before its colon]
[test: U+2028 before a bracket in the text of a state stays]
[test: U+2028 before a quote in the text of a state stays]
[test: U+2029 before a colon in the text of a state stays]

[test: a second description of an alias with spaces after a U+2028]
[test: a second description of an alias with spaces before its text on a U+2028 line]
[test: a second description of an alias that a U+2028 starts]

テキストを持つ閉じた `accDescr` のブロックでは、`accDescr` と `{` の間か、
波かっこの中の U+2028 か U+2029 は、行を保ちません。
ブロックの印字は、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)のとおり、
ほかの図種と同じです。
`accDescr`、U+2028、`{a}` は `accDescr: a` と印字し、`accDescr {a`、U+2028、
`b}` は `accDescr: a`、U+2028、`b` と印字します。
ブロックの後の同じ行に続く direction 行は、次の行に移ります。

[test: state: U+2028 between accDescr and its block]
[test: state: U+2029 between accDescr and its block]
[test: state: U+2028 at both ends inside an accDescr block]
[test: state: U+2028 inside the text of an accDescr block]
[test: state: U+2029 before the closing brace of an accDescr block]
[test: state: U+2029 inside the text of an accDescr block at the end of the text]
[test: state: U+2028 inside an accDescr block that a semicolon follows]
[test: state: U+2028 inside an accDescr block that a comment follows]
[test: state: U+2028 in an accDescr block that a direction follows on its line]
[test: state: U+2029 in an accDescr block that a direction follows on its line]
[test: state: U+2028 before the brace of an accDescr block that a direction follows]
[test: state: U+2028 inside the text of an accDescr block that a direction follows]
[test: state: U+2028 before a direction word in an accDescr block that a direction follows]

複合状態の `{` の前に立つ U+2028 か U+2029 も、
`{` の行で `{` の前に空白とディレクティブしかないときは例外です。
ただし、本体を開く行を書いたまま残すとき（[複合状態](#複合状態)）は除きます。
整形器はその行の先頭を書き直すので、文字は出力されず、
`{` の後ろはその文字がないものとして扱います。
`state X` の次の行に U+2028 と `{ A` があれば、`state X {` と、
次の行の `A` に印字します。
コメント行の後のように `{` が自分の行に残るときも、文字は出力されません。
`state X`、U+2028、`{ A` のように名前が `{` と同じ行にあるときは、
文字は残ります。

[test: state: U+2028 at the start of the line of a `{` that moves to the name]
[test: state: U+2029 at the start of the line of a `{` that moves to the name]
[test: state: U+2028 before and after a `{` that moves to the name]
[test: state: U+2028 before a directive before a `{` that moves to the name]
[test: state: U+2028 before a `{` after a comment line]
[test: U+2028 at the start of the line of an empty state body after a comment]
[test: U+2029 at the start of the line of an empty state body after a comment]
[test: state: U+2028 before a `{` that moves to an alias definition]
[test: state: U+2028 before a `{` after a state name stays]
[test: state: U+2028 between a name and a `{` on one line stays]

U+2028 か U+2029 の後ろに立つコメント行は、後に続くのが `%%` のコメント行、
ディレクティブの行、空白だけの行に限るときは例外です。
コメント行は独立した行に移り、その前の文字は出力しません。
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおりです。
テキストの末尾の `A --> B : x`、U+2028、`%% c` は、`A --> B : x` と、
次の行の `%% c` に出力します。
`;` が保持する行は、書かれたままにします。
その文字とコメント行の間の閉じたディレクティブも、独立した行に置きます。
ディレクティブを除くと、
コメント行はその文字の直後から始まるので
([コメント行](../../spec/docs/common.ja.md#コメント行))、
その文字で行が終わります。
そのため、
[印字の形の決め方の 4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)
が文を終わらせる文字について与えるとおり、改行として印字します。
`A`、U+2028、`%%{x}%%`、改行、`%% c` は、`A`、`%%{x}%%`、
`%% c` の 3 行になります。
その文字の直後に、
ノーブレークスペースなども含めた空白文字だけを挟んで改行がある場合は、
その改行で行が終わり、空行は足しません。
`A`、U+2028、改行、`%% c` は、`A` と `%% c` の 2 行になります。
コメント行の中の U+2028 と U+2029 はコメントの文字なので、`A`、U+2028、`%% c`、
U+2028、`%% d` は、`A` と、次の行に残りを書かれたまま出力します。
そこに閉じていないディレクティブがあれば、
そのディレクティブが後の改行を取り込むので、その前の行、ディレクティブ、
コメント行は書かれたままにします。

[test: state: U+2028 before a comment line at the end of the text]
[test: state: U+2029 before a comment line at the end of the text]
[test: state: U+2028 before a directive and a comment line at the end of the text]
[test: state: U+2028 before a comment line at the end of the text after a classDef]
[test: state: U+2028 before a comment line at the end of the text after the header]
[test: state: U+2028 before a last comment line on a line that a ; keeps]
[test: state: U+2028 before a comment line that a statement follows]
[test: state: U+2028 before a comment line that a directive follows]
[test: state: U+2028 before a comment line that a directive over two lines follows]
[test: state: U+2028 before a comment line that two directives and a comment follow]
[test: state: U+2028 before a directive line and a comment line]
[test: state: U+2028 before an unclosed directive and a comment line]
[test: state: U+2028 before a comment line that an unclosed directive follows]
[test: state: U+2028 before a comment line that a number-sign comment follows]
[test: state: U+2028 and a line break before a last comment line]
[test: state: U+2029, a carriage return, and a line break before a last comment line]
[test: state: U+2028, spaces, and a line break before a last comment line]
[test: state: U+2028, a no-break space, and a line break before a last comment line]
[test: state: U+2028 and a line break before a directive and a last comment line]
[test: state: U+2028 and an empty line before a last comment line]
[test: state: U+2028 inside a last comment line after U+2028]
[test: state: U+2028 at the end of a last comment line after U+2028]

ただし、空白だけの説明ブロックの内側は保護する本文がないので縮めます。
そのようなブロックでも、1 つは書かれたまま残します。
自分の `;` を持つ行の文の後で、ブロックの中の U+2028 か U+2029 だけが、
`{}` にした行が方向の行とつながるのを止めている場合です。
`A : x; accDescr {`、U+2028、`} %% direction LR` がその例です。

[test: state Unicode and tab interiors] [test: state multiline Unicode interior]
[test: state exterior separator before a word]
[test: state separator with comment stays written]
[test: state: prints {} for an empty description block with U+2028 before a direction on a `;` line]
[test: state: keeps U+2028 inside an empty description block before a %% direction line on a `;` line]
[test: state: prints {} for an empty description block with U+2028 on a `;` line without a direction]
[test: state: prints {} for an empty description block with U+2028 after a transition]

`:`、`:::`、`[`、`"`、語の前に立つか、行末にある U+2028 と U+2029 は、
空白とタブと同じに印字します。
隣に空白、タブ、行を終わらせないほかの空白があってもかまいません。
ただし、行のそのような文字がすべてそうである場合に限ります。
理由は、
[印字の形の決め方の 4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)
が、空白でもタブでもない空白の文字について述べるとおりです。
[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
`A`、U+2028、`: a` は `A: a` に印字します。
`A -->`、U+2028、`[*]` は `A --> [*]` に、`A -->`、U+2028、
`B` は `A --> B` に印字します。
`state`、U+2028、`X {` は `state X {` に印字します。
U+2028 だけの行は空行に、U+2028 が続く `}` は `}` に印字します。
`classDef` 文は、書かれたまま残します。
ただし、2 つのスタイルの間の `,` に隣り合う U+2028 と U+2029 は、
空白とタブと同じに印字します。
文字列、コメント、`url(`、属性のために残す括弧が持つ `,` は除きます。
mermaid.js が、
各スタイルの両端の空白を取り除くためです（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。
`classDef c fill:#f00`、U+2028、
`,stroke:#00f` は `classDef c fill: #f00, stroke: #00f` と印字します。
その行のほかの場所にその文字があるときや、
行のその文字の後ろに擬似状態の印か `{` があるときや、
次に述べる direction 行がその後から始まりうるときは、書かれたまま残します。
mermaid.js は、大文字小文字を問わない `direction` の後に、空白と `TB`、`BT`、
`RL`、`LR` が続くものを、方向の行として読みます。
空白は改行やコメント行でもかまいません。
`TB` などは、もっと長い語の始まりでもかまいません。
ディレクティブが `direction` を分けていてもかまいません。
方向の行は、`direction` より前の最後の U+2028 か U+2029 から行全体を取ります。
複合状態の外の `state`、U+2028、`"direction LR" as A` と、`A`、U+2028、
`: x direction`、改行、`LR` は、空白に替えると対象の版すべてで描きが変わります。
そのような `direction` が後に続く隙間のうち、次の 2 つは、
空白に替えても同じに読まれるので、ほかと同じに印字します。
1 つは、方向の行の値より後ろのテキストの前にある隙間で、
その値より先に試される値が後に続かないものです（`TB`、`BT`、`RL`、
`LR` の順に試されます）。
`A : direction TB`、U+2028、
`: direction LR` は `A : direction TB : direction LR` に印字し、
`A : direction LR`、U+2028、`: direction TB` は残します。
ただし、そのテキストの先頭の隙間は、同じ値がその後に続き、
値のすぐ後に次の U+2028 か U+2029 があるときは残します。
間にあってよいのは、行を終わらせない空白とディレクティブだけです。
そこを空白にすると、2 回目の整形は方向の行のテキストを後の値から読み、
次の文字も空白にするためです。
そのため `A : direction TB`、U+2028、`: direction TB`、U+2028、`: x` は、
書かれたまま残ります。
もう 1 つは、複合状態の本体で、同じ行の前に空白、タブ、
ディレクティブしかない `state` 文の、引用符で囲んだ名前の前の隙間です。
そこでは、方向の行より先に `state` が読まれます。
`B : y; state`、U+2028、`"x direction LR" as A` のように、
行に別の文が先にあるときは残します。
空白にすると、行が方向の行になるためです。

記号の前の隙間は、
後ろにほかの U+2028 と U+2029 を挟まずに `direction` とその値が続かなければ、
ほかと同じに印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
`A : direction TB`、U+2028、`: x` は `A : direction TB : x` に印字します。
`A`、U+2028、`: the direction of travel` は `A: the direction of travel` に、
`A`、U+2028、`: redirection` は `A: redirection` に印字します。
`classDef` 文では、`classDef c fill:#f00,stroke`、U+2029、`:#00f` と、
`classDef c fill:`、U+2029、`#f00` は、
空白に替えると対象の版すべてで描きが変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

語の前の隙間は、方向の行を持つ行ではすべて残します。
`A --> B`、U+2028、`direction LR` を空白に替えると、
全体が 1 つの方向の行になり、矢印は描かれません。
記号か語の前の隙間は、
その文字が mermaid.js の探す文字列を終わらせる所でも残します。
そこでは、対象にする版が空白を拒否するか、別の図を描くからです。
行の後ろの擬似状態の印の前がそうです（`state a`、U+2028、
`[[fork]]` や `b <<fork>>`）。
名前が 2 つ以上前に立つ `{` の前もそうです（`state a b`、U+2028、`: x {`）。
矢印や `{` のようなほかのものの前の隙間も残します（`state a b`、U+2028、`{`）。
行末の隙間は、`%` で始まる行の前にあれば残します。

`style` 文では、最初のスタイル、`,` の後のスタイル、
行末が後ろに続く U+2028 と U+2029 は、空白とタブと同じに印字します。
スタイルの `:` の横と、2 つのスタイルの間の `,` の前にあるものも同じです。
ただし、[行区切り](./sequence.ja.md#行区切り)が行全体を残す所は除きます。
`style A`、U+2029、`fill:#f00` は `style A fill: #f00` に印字し、
`style A fill:`、U+2029、`#f00` も同じです。
`style A fill:#f00`、U+2029、
`,stroke:#00f` は `style A fill: #f00, stroke: #00f` に印字します。
mermaid.js はこの空白を取り除きます。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
自分の `;` かディレクティブを持つ文は、スタイルの中のものを残します。
そこの空白を残すのと同じです。
値の 2 つの語の間にあるものは、残します。
`style A font-family:Times`、U+2029、`New` がその例で、対象にする版の一部は、
そこを空白にすると別の図を描きます。
文字列の中の `,` の前と、`:` が 1 つ以下の行の `,` の前にあるものも残します。
行の最初の `:` より後の語の前にあり、それより後ろに `:` がないものもそうです。
`style A fill:#f00,`、U+2029、`direction` がその例です。
対象にする版の一部は、そうした行を説明の付いた状態として読み、
`:` より後ろを描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: U+2028 before the string of a state statement with a direction in a composite state is a space]
[test: U+2028 before the colon of a state after a direction line that no later value changes is a space]
[test: U+2028 before a direction line that repeats the direction right before another U+2028 stays]
[test: U+2028 before a repeated direction that a no-break space and U+2028 follow stays]
[test: U+2028 before a repeated direction that text follows before the next U+2028 is a space]
[test: U+2028 before the string of a state statement after a transition on its line in a composite state stays]
[test: U+2028 before the string of a state statement after a state description on its line in a composite state stays]
[test: U+2028 before the string of a state statement after a divider on its line in a composite state stays]
[test: U+2028 before the string of a state statement after a labeled transition on its line in a composite state stays]
[test: U+2028 before the string of a state statement after a directive on its line in a composite state is a space]
[test: U+2028 before the colon of a state that takes a direction line from an earlier one stays]
[test: U+2028 before the colon of a line of a state after its direction line]
[test: U+2029 before the colon of a line of a state after its direction line]
[test: U+2028 before the colon of a line of a state after direction and its value]
[test: U+2028 before the initial and final state mark of a state after its direction line]
[test: U+2028 before the string of a state statement with a direction that a directive splits stays]
[test: U+2029 before the colon of a state with the direction value BT stays]
[test: U+2028 before the colon of a state with direction and a value inside words stays]
[test: U+2028 before the string of a state statement]
[test: U+2028 before the bracket of a state statement]
[test: U+2028 before the colon of a state]
[test: U+2029 before the colon of a state]
[test: U+2028 before the colon of a state after an arrow]
[test: U+2028 before the bracket of a state after an arrow]
[test: U+2028 before the string after the state keyword]
[test: U+2029 before the string after the state keyword]
[test: U+2028 before the colon of a line of a state that holds direction stays]
[test: U+2028 before the string of a state statement that holds direction stays]
[test: U+2029 before a colon that follows a comma in a classDef line of a state]
[test: U+2029 before the bracket of a state after an arrow]
[test: spaces beside U+2028 before the colon of a state]
[test: tabs beside U+2028 before the colon of a state]
[test: two U+2028 before marks on a line of a state]
[test: U+2028 at the start of a line before the bracket of a state]
[test: U+2028 before a mark and U+2028 before a word on a line of a state stays]
[test: U+2028 before the comma and a pseudostate mark of a state classDef statement]
[test: U+2028 before the comma and a `{` of a state classDef statement]
[test: state: U+2028 before a word]
[test: state: U+2028 between an arrow and an id]
[test: state: U+2028 before the name of a composite state]
[test: tabs beside U+2028 before the bracket of a state after an arrow]
[test: no-break spaces beside U+2028 before the bracket of a state after an arrow]
[test: U+3000 beside U+2028 before the bracket of a state after an arrow]
[test: spaces beside U+2028 before the bracket of a state after an arrow]
[test: spaces beside U+2029 before the colon of a state]
[test: tabs beside U+2029 before the colon of a state]
[test: no-break spaces beside U+2029 before the string after the state keyword]
[test: two U+2028 before the marks of one line of a state]
[test: U+2028 before the colon of a state with a word that ends in direction]
[test: U+2028 before the colon of a state with direction as a word that no direction value follows]
[test: U+2029 before the colon of a transition of a state with direction at the end of the text]
[test: U+2029 before the colon of a style that follows a comma in a style statement of a state]
[test: U+2028 before the colon of a state with direction in a longer word]
[test: U+2028 before the string after the state keyword with a word that ends in direction]
[test: U+2028 before the bracket of a state after an arrow with direction as a word that no direction value follows]
[test: U+2028 before the colon of a state with direction and its value on the next line]
[test: U+2028 before the colon of a state with direction and its value after a comment line]
[test: U+2028 before the colon of a state with direction in capitals]
[test: U+2028 before the colon of a state with a tab between direction and its value]
[test: U+2029 before the colon in a classDef line of a state, with a colour after a comma]
[test: U+2029 after the colon in a classDef line of a state, before a colour]
[test: U+2029 after the comma of a style statement of a state]
[test: U+2029 after the colon of a style statement of a state]
[test: U+2029 before the colon of the second style of a style statement of a state]
[test: U+2029 before the colon of the first style of a style statement of a state]
[test: U+2029 after the colon of the second style of a style statement of a state]
[test: U+2029 between two words of a value of a style statement of a state]
[test: U+2029 before a comma inside a string of a style statement of a state]
[test: U+2029 before the comma of a style statement of a state with one colon]
[test: U+2029 after the colon of a style statement of a state with a directive]
[test: U+2029 beside the colon of a style on a line with a semicolon of a state]
[test: U+2029 before the comma of a style statement of a state]
[test: U+2029 before the first style of a style statement of a state]
[test: U+2029 before a word of a style statement that a version draws as a description]
[test: U+2029 at the start of a line before the bracket of a state]
[test: U+2028 before a colon that follows a comma in a classDef line of a state]
[test: a line that holds only U+2028] [test: U+2028 at the start of a line
before a mark after a transition] [test: U+2028 before a fork mark in brackets
stays] [test: U+2028 before a choice mark in brackets stays] [test: U+2028 at
the end of a style statement of a state] [test: U+2028 before an arrow of a
state] [test: U+2028 before the brace of a composite statement] [test: a
direction line after U+2028] [test: a pseudostate mark after U+2028] [test: a
second name before a brace that U+2028 separates from it]

開く行がその文字を残す composite の文は、文字を残し、
本体はほかの本体と同じように印字します。
`state a b`、U+2028、`{` は、文字を残して本体の文を字下げします。
本体には通常の字下げの規則を使います。
その行で composite の文の前にあるものも、書かれたまま残します。
`state a b`、U+2028、`: x {` は、状態 `a`、`b`、
`:` と composite state の `x` として読まれ、そのまま残ります。

[corpus fixture: state/lex-state-two-names-body]

[test: U+2028 before a colon on the opening line of a composite statement]
[test: U+2029 before a class annotation on the opening line of a composite statement]
[test: U+2028 before a word of an alias definition that opens a body]
[test: U+2028 before the brace of a composite statement]
[test: U+2028 on the closing line of a composite statement]
[test: U+2029 and whitespace before it on the closing line of a composite statement]
[test: U+2028 on the closing line of a composite statement in a body]
[test: U+2028 after the closing brace at the end of the text]
[test: U+2028 on the opening and on the closing line of a composite statement]

入れ子になった composite の文も、同じように印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は入れ子の各ブロックに適用し、
本文をそれぞれの開始行より 1 段深く置きます。
Prettier が `if (a) { ... }` の中の `x();` を字下げする形です。

[test: U+2028 on the closing lines of a composite statement and of one in its body]
[test: U+2028 on the closing lines of three nested composite statements]

閉じる行がその文字を残す複合文は、文全体を書かれたまま印字し、
本体の字下げは直しません。
別の規則が残すコメント行か `;` が、その文字の後にある場合がそうです。
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行) と、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。

[test: U+2028 on a line of the body of a composite statement]
[test: U+2028 on the closing line of a composite statement with an empty body]
[test: U+2028 after a closing brace that follows a statement on its line]
[test: U+2028 after a closing brace that follows a directive on its line]
[test: a `;` after U+2029 on the closing line of a composite statement]
[test: a comment line after U+2028 on the closing line of a composite statement]

state 図では、これらの文字が、mermaid.js が擬似状態の印、方向の行、
`{` の前の 2 つ目の名前を探す範囲を区切ります。
`state a`、U+2028、`b <<fork>>` は名前 `a` とフォーク `b` です。

[corpus fixture: state/lex-pseudostate-mark-after-line-separator]

文字が見えないので、例は、`\u2028` を U+2028、
`\n` を改行とする文字列で書きます。
`"stateDiagram-v2\nstate a\u2028b <<fork>>\n"` は
`"stateDiagram-v2\n  state a\u2028b <<fork>>\n"` と印字し、文字は残ります。
後ろに `b --> C` と `b --> D` の辺があると、文字の代わりに空白を置いた場合と、
改行を置いた場合は、対象にするどの版でも別の図を描きます。
フォーク `b` を描くのは、
文字を残したときだけだからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: a pseudostate mark after U+2028] [test: a pseudostate mark after U+2029]
[test: a direction line after U+2028] [test: a direction line after U+2029]
[test: a second name before a brace that U+2028 separates from it]
[test: a second name before a brace that U+2029 separates from it]
[test: a pseudostate mark after U+2028 in a body]
[test: a transition line with U+2028]

そのテストも、文字をエスケープで、
書いています（[tests/line-separators.test.ts](../tests/line-separators.test.ts)
を参照）。
U+2028 か U+2029 で始まる行は、最初の文の前の空白も含めて、
書かれたまま残します。
それは字句解析が読むものの一部で、それを除いて整形し直すと、
2 回目の整形はその行をほかの行と同じに読むからです。

[test: a line that starts with U+2028] [test: a line that starts with U+2029]
[test: a line that starts with whitespace and U+2028]

`;` を落とすと、行の終わりか、行の規則が無視する `;` が変わる行は、
書かれたまま印字します。
閉じていないディレクティブの後の `;`、別の `;` に接する無視される `;`、
U+2028 か U+2029 の前の無視される `;` がある行です（詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照）。

[test: a semicolon after a directive that is not closed]
[test: an ignored semicolon next to another semicolon]
[test: an ignored semicolon and a semicolon after whitespace]
[test: an ignored semicolon before U+2028]
[test: an ignored semicolon before U+2029]

## 書かれたまま残すもの

[複数行の値](#複数行の値)で定める説明本文の字下げと、
[ノート](#ノート)で定める限定的な段落の余白と、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)
で削除する終端を除き、次のテキストは書かれたまま残します。
変えると図が変わるか、入力が拒否されるからです。

- 値のテキスト。
  説明（別名の定義の 2 つ目の説明の両端のスペースとタブと、
  説明を 2 つ以上持つ状態の説明の中の連なりを除きます）、ラベル、ノート、
  `as` の後の id、擬似状態の名前、スタイル（キーのコロンと `,` の前後の空白と、
  文字列、コメント、`url(` の外で、
  バックスラッシュの後ろのエスケープでもない所の語の間の連続を除きます）、
  `accTitle` のテキスト。

  [fixture: whitespace-between-tokens/style-string-runs-kept]
  [fixture: descriptions-and-labels/acc-text-runs-collapsed]
  [fixture: aliases/id-kept]

- 1 行のノートの id の後、空白だけの説明の `:` の後の空白。

- `state` の後の名前と `""`。
  `state` の行に残す。

- `""` の前に、空白が書かれているかどうか。

- `{` の直前の `%%` と空の説明ブロック。
  `{` まで。

- 行の始めにあり、コメントが接している `{`。

- `{` を含み、`state` の名前の後に続く文の行。

- 空白でキーワードになる id に接した矢印と `:`。

- U+2028 か U+2029 を含む行。
  ただし、方向の行の mermaid.js が読まないテキストの中の空白とタブの連なり、
  空白とタブと同じに印字する隙間、
  `direction` と値の間のディレクティブの横の隙間、
  `{}` に詰める空の説明ブロックの中、
  テキストを持つ閉じた `accDescr` のブロックの、
  `{` の前と波かっこの中は除きます。
  詳しくは[行区切り文字](#行区切り文字)を参照してください。

- セミコロン行かコメントで結合される領域の保護対象の文。
  ただし、
  ブロックの開始行のうち
  [U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
  が整形する部分は除きます。

  [fixture: statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]

- 注釈を含む隙間の最初の改行の前の空白。

[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)
の表で挙げていないキーワードは、大文字小文字を保ちます。
`classDef` は書かれたままです。
`style`、`click`、`href` は、
大文字小文字を変えると対象にする版の一部で図が変わるので残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`default` は、大文字小文字を変えると対象にするどの版でも図が変わるので残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`left of` は、大文字小文字を変えると図が変わるので残します。
詳しくは [Keyword case](#keyword-case) を参照してください。
`stateDiagram` と `stateDiagram-v2` は、
大文字小文字を変えた形を mermaid.js が拒否するので残します。

[fixture: keyword-case/keywords-kept]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。

名前だけで宣言した状態、`as` で名前を付けた状態、`;` で終わる遷移、
複合状態の波括弧の中の `[*]` で終わらない遷移、`click` に接するコメントは、
接したままにします。
対象にする版の中に、
`%%` を文の一部として読む版があるからです（10.9.8 と 11.7.0 は、
`T%% c` の状態 `T` を描かず、`A --> B;%% c` では状態 `c` を、
波括弧の中の `A --> B%% c` では状態 `B%%` を描きます）。
前に空白を置くと、
その版の描くものが変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: comments/touching-after-state-kept]
[fixture: comments/touching-after-transition-kept]
[fixture: comments/touching-in-composite-kept]

[fixture: comments/mark-run-one-space]
