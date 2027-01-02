# journey の整形規則

英語版: [journey.md](./journey.md)

prettier-plugin-mmd が journey をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
`section` の名前の両端の空白は、書かれたまま残します。
その空白のない同じ名前の section がほかにあるとき、
空白を除くと別の図が描かれるためです。
詳しくは [タイトルとセクション](./journey.ja.md#タイトルとセクション)
を参照してください。
ほかにどの空白を残すかは、各規則に書きます。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

ヘッダーの後の文は、ヘッダーより 1 段深く置き、`section` の後の文は、
次の `section` まで、さらに 1 段深く置きます。
タスクも、ほかのどの文も同じです。
`section` 自体は最初の段です。
journey の木は平らで、文のブロックがないので、文の段は、
ほかの文の中での位置で決まります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、section のタスクとそのほかのどの文も、
`section` の行より 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。

[fixture: indentation/sections-and-tasks-nested]
[fixture: indentation/statements-before-the-first-section]
[fixture: indentation/every-statement-under-a-section]
[fixture: indentation/consecutive-sections]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

入力に書かれたインデントは残しません。
ブロックの中にある、行頭に空白があっても空白とタブだけの行は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が深さを与えます。
Prettier は、`if (a) {` と `}` の間の `x();` を空白 2 つで字下げします。
行頭の空白は mermaid.js にとって無だからです。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。
先頭の空白に、改ページ、垂直タブ、U+00A0、U+3000、U+2003、
U+FEFF のどれかがある行も、同じ字下げで印字し、その文字は残しません。

[fixture: indentation/written-indentation-dropped]
[test: journey indentation written with another whitespace character]

ヘッダーは、前に空白が書かれていても 1 桁目に置きます。
1 桁目のヘッダーは、字下げしたヘッダーより見つけやすくなります。

[fixture: indentation/header-leading-whitespace]

原文を保つ値は行ごとの列を保ちます。
説明本文の行は[複数行の値](#複数行の値)に従って`{` のある行より 1 段深くします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
独立した行の `}` は、`{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: indentation/description-block-under-a-section]

入力
([indentation/sections-and-tasks-nested-input.mmd](../tests/fixtures/journey/indentation/sections-and-tasks-nested-input.mmd)):

```mmd
journey
title My working day
section Go to work
Make tea: 5: Me
Go upstairs: 3: Me
section Go home
Go downstairs: 5: Me
```

出力
([indentation/sections-and-tasks-nested-output.mmd](../tests/fixtures/journey/indentation/sections-and-tasks-nested-output.mmd)):

```mmd
journey
  title My working day
  section Go to work
    Make tea: 5: Me
    Go upstairs: 3: Me
  section Go home
    Go downstairs: 5: Me
```

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/journey/indentation/tab-width-4-input.mmd)):

```mmd
journey
title T
section S
A: 5
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/journey/indentation/tab-width-4-output.mmd)):

```mmd
journey
    title T
    section S
        A: 5
```

### 1 行に 1 文

各文は 1 行に 1 つ置きます。
journey には文を区切るものがなく（diagrams/journey.md、図と文）、
ヘッダーと `accDescr` ブロックの後ろには、同じ行に次の文を続けられます。
それらの後ろの文は、それぞれの行に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、各文をそれぞれの行に印字します。

[fixture: statements-one-per-line/header-then-title]
[fixture: statements-one-per-line/header-then-task]
[fixture: statements-one-per-line/header-then-section]
[fixture: statements-one-per-line/description-block-then-task]
[fixture: statements-one-per-line/description-blocks-adjacent]

`title`、`section`、`accTitle`、`accDescr:` は行の残りを取り、
タスクのデータも `#` までの行の残りを取ります。
`title T A: 5` はタイトルで、
`A: 5 B: 3` は 1 つのタスクです（score の部分が `5 B` です）。
その後ろには何も続きません。

[fixture: statements-one-per-line/title-takes-the-line]
[fixture: statements-one-per-line/second-task-is-data]

直前の文に接している文も、mermaid.js は同じに読むので、行を分けます。
`journey-x: 1` のヘッダーの後のタスク `-x` と、
空の説明ブロックの `}` の後のタスクが該当します。
この配置は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[flowchart](./flowchart.ja.md#1-行に-1-文)も、各文をそれぞれの行に印字します。

[fixture: statements-one-per-line/header-glued-task]
[fixture: statements-one-per-line/empty-description-block-glued-task]

空の説明ブロックは、文が始まる所ならどこでも文で、何も変えず、
自分の行に置きます。
この配置は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[flowchart](./flowchart.ja.md#1-行に-1-文)も、各文をそれぞれの行に印字します。

[fixture: statements-one-per-line/empty-description-block-then-task]

1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
指令の前にある、空でない 1 行の説明ブロックは、
[規則 3](./printed-form.md#3-a-spelling)によってコロンの形にします。
この規則は、固定された mermaid.js の例で、
ほかのどの形よりも 2 倍以上使われる綴りを選びます。
例はコロンの形を 3 回使い、1 行のブロックは使っていません。
数え方は、
[1 行の説明ブロック](./compatibility.md#a-description-block-on-one-line)
を参照してください。

[fixture: statements-one-per-line/directive-after-statement]

`;` がある行は、その文を一緒に残します。
mermaid.js の行の規則は、`style` と、
その後に空白を挟まずに並ぶ `:` と `#` を含む行の最後の `;` を取り除きます。
文を別の行に動かすと、規則が `;` を無視しなくなったり、
別の `;` を無視したりします。
ただし、説明ブロックの所で分ける行は別で、
新しい行が 1 行のときと同じに読まれる所で分けます。
`accDescr { style:#x } A;B: 5` の `A;B: 5` はタスク `AB` で、
`accDescr: style:#x` と `AB: 5` と印字します。
`accDescr { style:#x; }` の後の `A;B: 5` もタスク `AB` ですが、別の行にすると、
規則は代わりに説明の `;` を取り除き、タスクの `;` は拒否されます。
そのため、そのような行の文はその行に残し、文の間の空白はほかと同じに整形し、
`;` は書かれたまま残し、説明ブロックと後続のタスクの間は空白 1 つにします。
閉じる `}` がすでにタスクの始まりを示すので、隙間を広げても境界は増えません。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: statements-one-per-line/ignored-semicolon-line-kept]
[fixture: statements-one-per-line/protected-description-task-gap]

`accDescr { style:#x; } A ; : 5` では、`A ; : 5` を `A;: 5` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、空白とタブについて、
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 3 により、タスクの最初のコロンを前に接する形にします。
一方の形がもう一方の 2 倍以上書かれるならその形を印字するという規定で、
数えたタスクのコロン 10
個はすべて前に空白がありません（[タスクのデータ](#タスクのデータ)）。
タスクのデータが残す余白は、コロンの直前の 2 つ以上の空白かタブで、
`A ; : 5` でそこに立つのは `;` の後の空白 1 つだけなので、
このタスクは余白を持ちません。

[fixture: statements-one-per-line/ignored-semicolon-before-task-colon]
[fixture: statements-one-per-line/ignored-semicolon-before-padded-task-colon]
[fixture: statements-one-per-line/ignored-semicolon-after-two-spaces-task-colon]

入力
([statements-one-per-line/description-block-then-task-input.mmd](../tests/fixtures/journey/statements-one-per-line/description-block-then-task-input.mmd)):

```mmd
journey
accDescr { d } A: 5
```

出力
([statements-one-per-line/description-block-then-task-output.mmd](../tests/fixtures/journey/statements-one-per-line/description-block-then-task-output.mmd)):

```mmd
journey
  accDescr: d
  A: 5
```

入力
([statements-one-per-line/header-glued-task-input.mmd](../tests/fixtures/journey/statements-one-per-line/header-glued-task-input.mmd)):

```mmd
journey-x: 1
```

出力
([statements-one-per-line/header-glued-task-output.mmd](../tests/fixtures/journey/statements-one-per-line/header-glued-task-output.mmd)):

```mmd
journey
  -x: 1
```

入力
([statements-one-per-line/second-task-is-data-input.mmd](../tests/fixtures/journey/statements-one-per-line/second-task-is-data-input.mmd)):

```mmd
journey
A: 5 B: 3
```

出力
([statements-one-per-line/second-task-is-data-output.mmd](../tests/fixtures/journey/statements-one-per-line/second-task-is-data-output.mmd)):

```mmd
journey
  A: 5 B: 3
```

### 空行

連続する空行は 1 つにし、本体の先頭と末尾の空行は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルとブロックの先頭と末尾の空行を取り除きます。
Prettier は、テキストの先頭の空行を落とします。
ヘッダーの前の空行を落とす形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]

コメント行の周りの空行も同じに扱います。
この形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の「空行」の行に従います。
Prettier は、JavaScript の文の間の `// c` の後の空行 2 つを 1 つにします。

[fixture: blank-lines/around-comment-lines]

`section` の周りの空行は、1 つにして、隣の行と同じ段で残します。
Prettier は、テキスト内の連続する空行を 1 つにし、末尾の空行を落とします。
`section` の周りの空行を同じに扱う形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/around-sections]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/journey/blank-lines/collapsed-input.mmd)):

```mmd
journey
title T



section S


A: 5
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/journey/blank-lines/collapsed-output.mmd)):

```mmd
journey
  title T

  section S

    A: 5
```

入力
([blank-lines/around-sections-input.mmd](../tests/fixtures/journey/blank-lines/around-sections-input.mmd)):

```mmd
journey
title T


section S


A: 5


section U

B: 1

```

出力
([blank-lines/around-sections-output.mmd](../tests/fixtures/journey/blank-lines/around-sections-output.mmd)):

```mmd
journey
  title T

  section S

    A: 5

  section U

    B: 1
```

### タスクのデータ

タスクは、説明、コロン、score、コロン、人々、
3 つ目のコロン以降のテキストの順に印字します。
説明のテキストと最初のコロンの間の空白は、説明の末尾で、Db は持ち、
mermaid.js はなくても同じに描きます。
詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください。
各行がタスクを 1 つ足すので、このコロンはキーのコロンではありません。
mermaid.js の文書の例は、このコロンを説明に接して書きます。
タスクの行 5 行で、コロンの後に空白がある 10 個のコロンは、
前に空白を置きません。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
そのため `Make tea : 5: Me` は `Make tea: 5: Me` と印字します。

説明の中の空白とタブの連なりは、文章の 2 語の間と同じく、
空白 1 つにします（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
Db は連なりを持ちますが、mermaid.js は連なりがなくても同じタスクを描くので、
`Make   tea: 5` は `Make tea: 5` になります。
名前の中のタブも、空白 1 つにします。
ディレクティブかコメントを含む説明は、書かれたままにします。
`white-space` を宣言する journey の説明もすべて、書かれたままにします。

[fixture: task-data/description-runs-one-space]
[fixture: task-data/description-runs-directive-kept]
[fixture: task-data/description-runs-white-space-kept]
[fixture: task-data/description-runs-tab-and-semicolon-one-space]
[fixture: statements-one-per-line/ignored-semicolon-after-two-spaces-task-colon]

節のどれかのタスクの名前が、コロンの前に余白（2 つ以上の空白かタブ）を持つ節は、
Gantt 図と同じく、コロンの桁をそろえます。
これは[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与える形です。
詳しくは [桁をそろえるための余白](./printed-form.ja.md#桁をそろえるための余白)
を参照してください。
もとの桁がそろっていたかどうかにかかわらず、コロンを、
節の最長の名前の後に空白 1 つを置いた桁にそろえます。
節同士が桁を共有するのは、
Gantt 図と同じ所です（[タスクのデータ](./gantt.ja.md#タスクのデータ)）。
節の桁は、名前の連なりを空白 1 つにする前の、書かれた名前で決めます。
1 つの桁を共有する名前の幅がどれも同じなら（task が 1 つの節の名前がそうです）、
コロンは名前に付けます。
最初の `section` より前のタスクは、それで 1 つの節です。
複数行にわたるタスク（U+2028 か U+2029 で行が分かれるものも含む）、
行の中で前にディレクティブがあるタスク、説明がディレクティブで終わるタスク、
説明が `title` か `section` のタスクは、桁の対象にしません。
説明は、ディレクティブと、末尾の空白文字を除いて読みます。
`title` は後ろに空白を足すとタイトルの文になり、
`section` は後ろの空白が 2 つになると mermaid.js が拒否するためです。
桁の対象にしないタスクの余白は、節の桁をそろえる理由になりません。
ディレクティブを含む名前のように、名前にタブが残る節は、桁をそろえません。
Gantt 図と同じく、桁をそろえると行が `printWidth` を超える節も、そろえません。
こうした節で、桁の対象にするタスクのどれかに余白があれば、
桁の対象にするタスクはすべて、コロンの前の空白を書かれたままにします。

桁の対象にしないタスクは、コロンの前の空白が余白なら、書かれたままにします。
空白 1 つは除きます。
桁の対象にするタスクのどれにも余白がない節でも、空白 1 つは除きます。
ただし、途中にディレクティブを含み、ディレクティブで終わらない説明と、
空白とタブ以外の空白文字で終わる説明（`A\u3000 : 5` の U+3000）の後では、
残します。

説明の終わりのディレクティブは、ブロックコメントと同じに置きます。
前に空白 1 つを置き、コロンをディレクティブに接して置きます。
Prettier も、キーのコロンの前のブロックコメントをそう印字します。
`x = { a/* c */: 1 }` は `x = { a /* c */: 1 };`
に印字されます（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`B%%{init: {}}%% : 3` は `B %%{init: {}}%%: 3` と印字します。
説明の終わりに並ぶディレクティブは、どれも前に空白を 1 つ置きます。
空白やタブの連なりも、空白が無い所も、同じく 1 つの空白にします。
上と同じに読んだ説明が `title` か `section` のときは、
ディレクティブを書かれたまま残します。
`title` は後ろに空白を置くとタイトルの文になり、
`section` は `section %%{x}%% %%{y}%%: 3` のように後ろの空白が 2 つになると、
mermaid.js が拒否するためです。
上のとおりコロンの前の余白を残すタスクは、書かれたままです。

`white-space` を宣言する journey では、CSS が空白を描くことがあるので、
節に余白があってもなくても、どのタスクもコロンの前の空白を書かれたままにします。

[fixture: task-data/description-blank-dropped]
[fixture: task-data/description-blank-dropped-per-section]
[fixture: task-data/description-blank-directive-dropped] [fixture:
task-data/description-directive-after-keyword] [fixture:
task-data/description-two-directives] [fixture:
task-data/description-directive-inside-keyword-kept] [fixture:
task-data/description-directives-touching-colon] [fixture:
task-data/description-directives-after-keyword-kept] [fixture:
task-data/description-directive-not-ending] [fixture:
task-data/description-run-before-directive] [fixture:
task-data/whitespace-only-data-mixed-then-comment] [fixture:
task-data/column-directive-at-description-end-padded-kept]
[fixture: task-data/description-blank-over-lines-kept]
[fixture: task-data/colon-touches-description]
[fixture: task-data/description-padding-aligned]
[fixture: task-data/description-padding-space-tab-aligned]
[fixture: task-data/column-shared-across-sections]
[fixture: task-data/colon-column-shared-by-the-written-names]
[fixture: task-data/column-one-width-touching]
[fixture: task-data/column-keyword-name-kept]
[fixture: task-data/column-keyword-name-with-directive-kept]
[test: a task named section, a no-break space, and a directive]
[test: a task named section, U+3000, and a directive]
[fixture: task-data/column-directive-before-task-kept]
[fixture: task-data/column-directive-in-name-aligned]
[fixture: task-data/column-directive-at-description-end-left-out]
[fixture: task-data/column-over-lines-kept]
[test: the description of a task of a user journey with a directive that
holds a line break or a semicolon] [fixture: task-data/column-tab-in-name-kept]
[fixture: task-data/column-white-space-kept]
[fixture: task-data/column-too-wide-kept] [fixture:
task-data/colon-column-too-wide-once-printed-kept] [fixture:
task-data/colon-column-directive-touching-data-counted-kept] [fixture:
task-data/colon-column-space-before-comment-not-counted-aligned]
[fixture: task-data/column-left-out-task-padding]
[fixture: task-data/colon-white-space-one-space-kept]

説明には、引用符、タグ、`%`、キーワードを含められます。

[fixture: task-data/special-characters-in-description]
[fixture: task-data/keywords-inside]

score と人は、コロンの後でも `,` の後でも、空白 1 つの後に置き、
コロンと `,` は、前に score や人があれば、それに接します。
Prettier は、`,` の前に空白を置かず、後ろに空白 1 つを置きます。
人の名前の間の `,` も、空白とタブについて同じに印字する形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
スコアの後のコロンは、前に空白を置きません。
mermaid.js の文書の例で、コロンの後に空白を置いて書かれたコロン 10 件のうち、
前に空白を置くものはありません（手順 3 です）。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。

[fixture: task-data/colon-spacing] [fixture: task-data/people-comma-spacing]

空の score や空の人は何も印字せず、
その前後のコロンや `,` の間には空白 1 つを置きます。
Prettier は JavaScript の配列 `[a,,b]` を `[a, , b]` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
`A::Me` は `A: : Me` に、`A: 3: a,,b` は `A: 3: a, , b` に、
`A: 3: a,,` は `A: 3: a, ,` になります。
空の人は、mermaid.js が名前として読むので残します。

[fixture: task-data/empty-score] [fixture: task-data/empty-people]
[fixture: task-data/no-people-no-score]
[fixture: task-data/empty-people-before-people]

score は mermaid.js が数として読むので、
[規則 3](./printed-form.ja.md#3-綴り)が最短の形を与えます（詳しくは
[最短の形の数](./compatibility.ja.md#最短の形の数)を参照）。
`05` は `5`、`3.50` は `3.5` になります。
`1e2` のようにゼロでない指数を持つ score、15 桁を超える score、
`0x10` や `abc` のように 10 進数でない score は、書かれたままです。
人の名前の中の空白は、変えると図が変わるため、残します。
名前が空白の連なりだけ違う 2 人は 2 人で、
連なりを空白 1 つにすると 1 人になります。
対象にするどの版も、
凡例に描く人が 1 人減ります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: task-data/people-inner-whitespace-kept]
[fixture: task-data/people-differing-by-a-run-kept]
[fixture: task-data/score-number-forms]
[fixture: task-data/score-number-forms-with-trivia]
[test: U+2028 after the score of a journey task]

データの末尾の空白は落とします。
データの末尾の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により落とします。
Prettier も、`a = 1;` の末尾の空白とタブを取り除きます。

[fixture: task-data/trailing-whitespace-dropped]

データは `#` で終わり、`#` はコメントを始めます。
空白が書かれていれば前に空白 1 つを置き、
接していれば接したままにします（[コメント](#コメント)を参照）。

[fixture: task-data/hash-ends-the-data]

空白だけのデータは、空の score で人のいないタスクで、
mermaid.js はコロンの後に 1 文字を要求します。
`A: ` はタスクで、`A:` は拒否されます。
そのため、データが空白とタブだけのときは、
コロンの後にその 1 文字（書かれた最初の 1 文字）を残し、残りは落とします。
空白とタブの後ろの `#` で始まるコメントと閉じたディレクティブは、
残る 1 文字に接する形で、`B: # d` のように印字します。
図に空白の数は出ません（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
行の続きにほかの文字があるときは、空白がそれらと一緒に読まれるので、
行を書かれたまま印字します。
ディレクティブを始めない `%%` はデータなので、
`A:   %% e` は `A: %% e` と印字します。
閉じたディレクティブがコロンに接し、行の後ろに空白、タブ、
ディレクティブしかないときは、ディレクティブの前にその 1 文字の空白を置きます。
行末に空白のある `A:%%{x}%%` は `A: %%{x}%%` と印字し、
数える版はすべて同じに描きます。

[fixture: task-data/whitespace-only-data]
[fixture: task-data/whitespace-only-data-then-comment]
[fixture: task-data/whitespace-only-data-then-directive]
[fixture: task-data/whitespace-only-data-then-unclosed-directive-kept]
[fixture: task-data/whitespace-only-data-then-percent-text]
[fixture: task-data/whitespace-then-comment-mark-in-score-kept]
[fixture: task-data/whitespace-only-data-after-a-directive]

空白だけのデータが、空白でもタブでもない文字（改行なし空白、U+3000、U+2028、
U+2029 など）を持つときは、コロンの後に空白 1 つを印字します。
コロンとその文字の間にディレクティブがあるときも同じです。
空白だけで書いた同じデータと同じ形です。
そこでは、読み手に見えるものが mermaid.js の読みと違いうるためです。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
対象の全版は、2 つを同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[test: U+00A0 as the entire data of a journey task]
[test: U+2028 as the entire data of a journey task]
[test: U+2029 as the entire data of a journey task]
[test: U+00A0 followed by spaces as the entire data of a journey task]
[test: a space followed by U+00A0 as the entire data of a journey task]
[test: U+3000 followed by spaces as the entire data of a journey task]
[test: U+FEFF followed by spaces as the entire data of a journey task]
[test: U+2028 followed by spaces as the entire data of a journey task]
[test: a tab followed by U+00A0 as the entire data of a journey task]
[test: U+00A0 followed by a comment in the data of a journey task]
[test: U+00A0 and spaces as the data of a journey task at the end of the text]
[test: U+00A0 and spaces as the data of a journey task before another task]
[test:
U+00A0 on both sides of a directive as the data of a journey task] [test:
U+00A0 after a directive as the data of a journey task]
[test: U+00A0 after a directive that touches the colon as the data of a journey task]

タスクの部分の間のディレクティブは、
その位置に残します（[ディレクティブ](#ディレクティブ) を参照）。

入力
([task-data/people-comma-spacing-input.mmd](../tests/fixtures/journey/task-data/people-comma-spacing-input.mmd)):

```mmd
journey
A: 3: Me,You,Them
B: 3: Me , You ,  Them
C: 3: Me, You
```

出力
([task-data/people-comma-spacing-output.mmd](../tests/fixtures/journey/task-data/people-comma-spacing-output.mmd)):

```mmd
journey
  A: 3: Me, You, Them
  B: 3: Me, You, Them
  C: 3: Me, You
```

入力
([task-data/empty-score-input.mmd](../tests/fixtures/journey/task-data/empty-score-input.mmd)):

```mmd
journey
A: : Me
B:  : Me, You
```

出力
([task-data/empty-score-output.mmd](../tests/fixtures/journey/task-data/empty-score-output.mmd)):

```mmd
journey
  A: : Me
  B: : Me, You
```

入力
([task-data/description-padding-aligned-input.mmd](../tests/fixtures/journey/task-data/description-padding-aligned-input.mmd)):

```mmd
journey
Make tea        : 5: Me
Go upstairs      : 3: Me
Do work          : 1: Me, Cat
```

出力
([task-data/description-padding-aligned-output.mmd](../tests/fixtures/journey/task-data/description-padding-aligned-output.mmd)):

```mmd
journey
  Make tea    : 5: Me
  Go upstairs : 3: Me
  Do work     : 1: Me, Cat
```

### 無視されるデータ

3 つ目のコロン以降は、mermaid.js が読まず、木はテキストとして持ちます。
コロンも含めて書かれたまま印字し、タスクのデータのコロンと同じく、コロンは、
書かれた空白によらず、前の値に接します。

[fixture: ignored-data/third-colon-touches]
[fixture: ignored-data/text-as-written] [fixture: ignored-data/four-colons]

空のスコアや空の人の後でも同じです。
空の人の後では、そのコロンは、ほかのコロンと同じく、
前のコロンや `,` の後に空白 1 つを置きます。

[fixture: ignored-data/after-empty-people]

末尾の空白は落とします。

[fixture: ignored-data/trailing-whitespace-dropped]

入力
([ignored-data/third-colon-touches-input.mmd](../tests/fixtures/journey/ignored-data/third-colon-touches-input.mmd)):

```mmd
journey
A: 5: Me  : x
B: 5: Me:x
C: 5: Me:   x
```

出力
([ignored-data/third-colon-touches-output.mmd](../tests/fixtures/journey/ignored-data/third-colon-touches-output.mmd)):

```mmd
journey
  A: 5: Me: x
  B: 5: Me:x
  C: 5: Me:   x
```

入力
([ignored-data/text-as-written-input.mmd](../tests/fixtures/journey/ignored-data/text-as-written-input.mmd)):

```mmd
journey
A: 5: Me: x,   y : z
B: 3: a,b: c, d
```

出力
([ignored-data/text-as-written-output.mmd](../tests/fixtures/journey/ignored-data/text-as-written-output.mmd)):

```mmd
journey
  A: 5: Me: x,   y : z
  B: 3: a, b: c, d
```

### タイトルとセクション

`title` は、キーワードの後に、書かれた空白によらず空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードと値の間の空白とタブに空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
値は、先頭と末尾の空白とタブを除いて印字します。
Db はそれらを持ちますが、図では描かれません。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図では、先頭と末尾の空白とタブが描かれるので、
それらとタイトルの中の連なりは書かれたまま残します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
そのような図では、テキストの前のディレクティブがテキストに接していても、
空白を足しません（`title %%{init: {}}%%T` は変えません）。
足すと、描かれる空白が増えるからです。
`title   My trip  ` は `title My trip` と印字します。
そのような図の `title    My  trip  ` は `title    My  trip` と印字します。
そのような宣言がない図では、値の末尾の空白とタブは行末にあり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が行末の空白とタブを落とすのと同じく、そこに何も置きません。
`section` の名前は、先頭と末尾の空白も含めて書かれたまま印字します。
対象にするどの版も、その空白で名前が異なる 2 つのセクションを別々に描き、
除くと 1 つのセクションとして描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`section` の下で、コメント行の後に名前を書いた行も、そのまま残します。
その行で名前の前にある空白は名前の一部なので、
1 段下げると別のセクションの名前になるからです。
名前と同じ字下げ（字下げなしを含む）で名前の前に書いたコメント行は、
そこに残します。
[決め方 1](./printed-form.ja.md#1-記号の横の空白) は、
そのコメント行を直後の行と同じ段に置きます。
Prettier が YAML のキーと値の間のコメント行を、値の段に印字するのと同じです。
半角空白とタブだけのタイトルは、後ろに `#` が続くときも、書かれたままにします。
`title` の後ろに半角空白 2 つ、タブ、半角空白 1 つがある形では、
対象にする版の mermaid.js はすべて、
それらを取り除いた `title` だけの形を拒否し、
`title   #b c` では `title #b c` を拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。

[fixture: titles-and-sections/title-padding-dropped]
[fixture: titles-and-sections/title-blank-kept]
[fixture: titles-and-sections/title-blank-before-hash-kept]
[fixture: titles-and-sections/section-padding-kept]
[fixture: titles-and-sections/section-name-after-comment-line-kept]
[fixture: titles-and-sections/section-name-after-indented-comment-line-kept]
[fixture: titles-and-sections/title-trailing-dropped-section-kept]
[fixture: titles-and-sections/one-space-after-keyword]
[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-white-space-start-blanks-kept]
[fixture: titles-and-sections/title-white-space-end-blanks-kept]
[fixture: titles-and-sections/title-white-space-runs-kept]

後の行に書かれた値は、キーワードの後に寄せて 1 行にします。
間にコメント行があれば行を分けたままにし、タイトルは 1 段深く、
section は書かれたまま印字します（[複数行の文](#複数行の文)を参照）。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: titles-and-sections/value-on-next-line]
[fixture: titles-and-sections/comment-line-inside-title-indented]
[fixture: titles-and-sections/title-comment-lines-indented]
[fixture: titles-and-sections/title-comment-and-empty-lines-indented]
[fixture: titles-and-sections/title-comment-line-percent-text-indented]
[fixture: titles-and-sections/title-comment-line-directive-white-space-kept]
[fixture: titles-and-sections/title-comment-line-white-space-kept]

値は `:`、`%`、`%%` を文字として含み、`#` で終わります。

[fixture: titles-and-sections/special-characters-in-values]
[fixture: titles-and-sections/value-ends-at-hash]

その `#` の前の空白は値の一部です。
テキストが `#` の前にあり、宣言された `white-space` が届かない `title` では、
タイトルのほかの末尾の空白とタブと同じく除き、`#` の前に空白 1 つを置きます。
空白とタブだけの `title`（前の段落を参照）と `section` では残します。
`#` の前の no-break space は、`#` のないタイトルの末尾と同じく、
隣の空白とともに残します（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください）。
`title a`、U+00A0、`#b c` は変わりません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: titles-and-sections/title-hash-gap-one-space-section-kept]
[fixture: titles-and-sections/title-white-space-blanks-before-hash-kept]
[fixture: titles-and-sections/title-hash-gap-run-and-tab-one-space-ignored-semicolon]
[test: U+00A0 before the hash of a journey title]
[test: a space and U+00A0 before the hash of a journey title]
[test: U+00A0 and a space before the hash of a journey title]

テキストが、行の規則が無視する `;` で終わり、
宣言された `white-space` が届かない `title` は、
ほかの図種のタイトルと同じに印字します（詳しくは
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
`;` の前の空白とタブと、行末で `;` の後ろにある空白とタブは除き、
テキストの中の連なりは空白 1 つにします。
`;` の後ろにあるものは、ほかのタイトルの `;` の後ろと同じに置きます。
ディレクティブとコメントは、`;` との間に空白かタブがあれば空白 1 つで置き、
なければ `;` に触れさせます。
`style:#x` の `#` が行のコメントを始め、
そのコメントが `;` とその後ろを含むので、`;` の後ろの `%%` はコメントの一部で、
コメントを始めません。
`title a   b style:#x  ;` は `title a b style:#x;` と、
`title a   b style:#x  ;  %%{x}%%` は `title a b style:#x; %%{x}%%` と、
`title a   b style:#x  ;  %% c` は `title a b style:#x; %% c` と、
`title a   b style:#x  ;%% c` は `title a b style:#x;%% c` と、
`title a   b style:#x  ;%%{x}%%%%{y}%%` は `title a b style:#x;%%{x}%%%%{y}%%`
と印字します。
`;` を含むディレクティブも同じに置きます。
`title a   b style:#x  ;  %%{init: {"a": "b;c"}}%%` は
`title a b style:#x; %%{init: {"a": "b;c"}}%%` と印字します。
テキストと `;` の間のディレクティブは、テキストの末尾のディレクティブです。
`title a   b style:#x  %%{x}%%  ;` は `title a b style:#x %%{x}%%;`
と印字します。
テキストの中のディレクティブは、連なりを残します。
`title a   b %%{x}%% c style:#x  ;` は `title a   b %%{x}%% c style:#x;`
と印字します。
タイトルのテキストとその `#` の間の空白とタブは、
後ろに `;` が続くときも空白 1 つです。
`title a #b style:#x  ;` と `title a  #b style:#x  ;` は、
`title a #b style:#x;` と印字します。
`title` と `#` の間が空白とタブだけのときは、`;` がないときと同じく残ります。
`title   #b style:#x ;` は `title   #b style:#x;` と印字します。
行の規則が無視する `;` と別の `;` の間に空白とディレクティブしかないときは、
行を書かれたままにします。
詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照してください。
`title a   b style:#x  ;  ;  ` は変わりません。
閉じていないディレクティブも、これらのディレクティブの 1 つになります。
引数が U+2028 か U+2029 の手前で止まり、その後に `;` が続くときです。
ディレクティブはその文字を空白として取ります。
`title a   b style:#x ; %%{x A`、U+2028、`;` も変わりません。
最後の `;` の後ろに何があっても、行は変わりません。
後ろに半角空白 2 つ、タブ、` %% c`、` %%{y}%%` がある行がそうです。
`title a   b style:#x ; %%{x A;` は、U+2028 も U+2029 もなく、
`;` がディレクティブを終わらせる形です。
この形でも、同じ後ろがあって変わりません。

[fixture: titles-and-sections/title-ignored-semicolon-after-hash-blanks]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-directive]
[fixture: titles-and-sections/title-directive-before-ignored-semicolon-after-hash]
[fixture: titles-and-sections/title-directive-in-the-text-ignored-semicolon-after-hash]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-comment]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-touching-comment]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-directive-and-comment]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-directive-with-semicolon]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-touching-two-directives]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-then-multi-line-directive-and-blanks]
[fixture: titles-and-sections/title-single-space-before-hash-ignored-semicolon]
[fixture: titles-and-sections/title-ignored-semicolon-after-hash-next-to-semicolon-blanks-kept]
[fixture: titles-and-sections/title-hash-gap-run-and-tab-one-space-ignored-semicolon]
[fixture: titles-and-sections/title-unclosed-directive-semicolon-tails-kept]
[fixture: titles-and-sections/title-blank-before-hash-kept]
[test: a directive that is not closed and U+2028 between two semicolons of a journey title]
[test: a directive that is not closed and U+2029 between two semicolons of a journey title]
[test: a directive that is not closed and U+2028 between two semicolons of a journey title, with two spaces after the last]
[test: a directive that is not closed and U+2028 between two semicolons of a journey title, with a tab after the last]
[test: a directive that is not closed and U+2028 between two semicolons of a journey title, with a comment after the last]
[test: a directive that is not closed and U+2028 between two semicolons of a journey title, with a directive after the last]
[test: a directive that is not closed and U+2029 between two semicolons of a journey title, with two spaces after the last]
[test: a directive that is not closed and U+2029 between two semicolons of a journey title, with a tab after the last]
[test: a directive that is not closed and U+2029 between two semicolons of a journey title, with a comment after the last]
[test: a directive that is not closed and U+2029 between two semicolons of a journey title, with a directive after the last]

宣言された `white-space` が届くタイトルでは、
その `;` の前と後ろの空白とタブを書かれたまま残します。
mermaid.js は `;` を取り除き、その両側にあるものをタイトルの末尾として読み、
タイトルがそれを描くためです。
この宣言があるとき、`accDescr {style:#x;} title x  ;  ` は変わりません。
タイトルの中でコメントを始める `#` の後ろでは、
`;` とその横の空白はそのコメントの中にあります。
そのため、宣言がないときと同じに印字し、`#` より前の空白だけを残します。
`title a   b style:#x  ;  ` は `title a   b style:#x;` と印字します。

[fixture: titles-and-sections/title-white-space-blanks-around-ignored-semicolon-kept]
[fixture: titles-and-sections/title-white-space-ignored-semicolon-after-hash-blanks]

キーワードと値の間のディレクティブは、
その位置に残します（[ディレクティブ](#ディレクティブ)を参照）。

[fixture: titles-and-sections/directive-between-keyword-and-value]

入力
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/journey/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
journey
title a: b % c %% d
section x % y
```

出力
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/journey/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
journey
  title a: b % c %% d
  section x % y
```

入力
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/journey/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
journey
title
T
section
S
```

出力
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/journey/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
journey
  title T
  section S
```

### キーワードの大文字小文字

キーワード `section` と `title` は、mermaid.js の文書の例のとおり、
小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。

[fixture: keyword-case/keywords-one-form]

ヘッダーの `journey` は小文字だけが検出されます。

入力
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/journey/keyword-case/keywords-one-form-input.mmd)):

```mmd
journey
TITLE T
Section S
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

出力
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/journey/keyword-case/keywords-one-form-output.mmd)):

```mmd
journey
  title T
  section S
    ACCTITLE: T
    AccDescr: d
    ACCDESCR: d
```

### アクセシビリティの文

`accTitle` と `accDescr` の `:` はキーワードに接し、後ろに空白 1 つを置きます。
テキストの両端に空白は置きません。
空白とタブについてのこのコロンの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がキーのコロンに与える形です。
Prettier は、`x = {a : 1}` を `x = { a: 1 };` と印字します。

[fixture: accessibility-statements/colon-touches-keyword]
[fixture: accessibility-statements/text-whitespace-dropped]

テキストは `:`、`;`、`%`、`%%` を文字として含みます。

[fixture: accessibility-statements/special-characters-in-text]

後の行に書かれたテキストと、キーワードより後の行に書かれたコロンは、
1 行に合わせます。
キーのコロンの前の改行には規則 1 から 3 が形を与えず、そこでは、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
コロンの後の改行には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白 1 つを与えます。

[fixture: accessibility-statements/text-on-next-line-joined]
[fixture: accessibility-statements/keyword-and-colon-over-lines-joined]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-statements/block-text-on-opening-line]

本文が複数行のブロックでは、本文を`{` のある行より 1 段深くします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
mermaid.js が説明から LF 後の字下げを除くためです。
独立した行の `}` は、`{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: accessibility-statements/block-lines-kept]
[fixture: accessibility-statements/block-comment-and-empty-lines-kept]

`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

[fixture: accessibility-statements/block-inner-runs-collapsed]
[fixture: accessibility-statements/accessibility-lines-runs-collapsed]

`accTitle` の値の中の空白とタブの連なりは、書かれたまま残します。
対象にするどの版も、
ブラウザがツールチップとして表示する title にその連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-statements/acctitle-runs-kept]
[test: journey accTitle runs beside U+2028, U+2029, and U+00A0]

キーワードとコロンや波括弧の間と、その後のディレクティブはその位置に残し、
波括弧の隣にディレクティブがある 1 行のブロックは、コロンを先に書く形にします。
（[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)）。

[fixture: accessibility-statements/directive-around-colon-and-braces]

入力
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/journey/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
journey
accTitle:
T
accDescr:

d
```

出力
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/journey/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
journey
  accTitle: T
  accDescr: d
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/journey/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
journey
accDescr {
   a
  b
}
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/journey/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
journey
  accDescr {
    a
    b
  }
```

### 空の説明ブロック

何も変えない空のブロックは、文の 1 つです。
内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
すでに空の内側は空のままです。
通常のキーワードと開き括弧の間には空白 1 つを置き、
`accDescr{  }` は `accDescr {}` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がどちらも与えます。
ただし 1 つ目は空白とタブの内側について、2 つ目は空白、タブ、
改行の隙間についてです。
Prettier は、何も持たない括弧の内側に何も置かず（`x = { }` は `x = {};`）、
ブロックを開く `{` の前に空白を 1 つ置きます（`class A{}` は `class A {}`）。
改行や、改行しない空白、U+2028、U+2029 のようなほかの空白文字を含む内側も、
`{}` と印字します。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: journey Unicode and tab interiors]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/blank-lines-inside]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
説明ブロック内の単独のディレクティブ行は、開始行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この段を与えます。
Prettier が、ブロックの中の行を開始行より 1 段深く印字するためです。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

ヘッダーの後でも、自分の行に置きます。
この形は、[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[sequence](./sequence.ja.md#1-行に-1-文) と [ER](./er.ja.md#1-行に-1-文)
の図も、ヘッダーと同じ行に書かれた文を別の行へ移します。

[fixture: empty-description-blocks/after-header]

入力
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/journey/empty-description-blocks/touching-kept-input.mmd)):

```mmd
journey
accDescr{}
accDescr {}
accDescr{ }
```

出力
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/journey/empty-description-blocks/touching-kept-output.mmd)):

```mmd
journey
  accDescr {}
  accDescr {}
  accDescr {}
```

入力
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/journey/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
journey
accDescr {


}
```

出力
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/journey/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
journey
  accDescr {}
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、
字句解析器にとって改行が空白である所で 1 行に印字します。
`title`、`section`、`accTitle:`、`accDescr:` の後と、
`accTitle` と `accDescr` の `:` の前後が該当します。
`title` や `section` の後の改行と、
`accTitle` や `accDescr` のコロンの前の改行には、規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
タスクは複数行に書かれることがありません。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/value-on-next-line-joined]

`accTitle` と `accDescr:` の文では、注釈類の改行を保ち、
section の下でも後続の構造部分と独立した注釈類行を文より 1 段深くそろえます。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
各隙間の最初の行の末尾と、指令の内部全体を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
コメントやディレクティブの隣の改行は残し、その前の空白も残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
その空白は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
[sequence](./sequence.ja.md#複数行の文) は、
各隙間の最初の改行の前の空白を残します。
その空白は、後の行を同じ文の一部として mermaid.js に読ませることがあるためです。
行を動かした形を mermaid.js が拒否する所では、
ほかの規則も配置を書かれたまま残します。
`accTitle` の値の中の空白とタブの連なりは、書かれたまま残します。
詳しくは [アクセシビリティの文](./journey.ja.md#アクセシビリティの文)
を参照してください。
物理行を結ぶコメント領域は、元の配置を保ちます。
そのような領域では、mermaid.js は、`accDescr`、U+2028、`%% c`、改行、
`{ D }` を受理しますが、U+2028 を空白 1 つに替えると拒否します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
`;` があるだけでは、複数行に書かれた文をつなぐ妨げにはなりません。
journey では文の区切りに `;` を使えず、
そのような文の最初の行にはキーワードしかないので、行をつないでも、
行の規則が無視する `;` は変わりません。

[fixture: multi-line-statements/semicolon-value-joined]
[fixture: multi-line-statements/accessibility-trivia-continuations]
[test: journey keeps a comment region before a description opener]
[fixture: journey/multi-line-statements/directive-star-interior-moved]

2 行目以降に始まり、改行を残すタイトルは、アクセシビリティのタイトルと同じく、
その行と前のコメント行を 1 段深く表示します。
字下げはタイトルの先頭の空白になりますが、
図には現れません
([確かめ方と、Db を変える整形](./printed-form.ja.md#確かめ方とdb-を変える整形))。
宣言した `white-space` がタイトルに届くときは図に現れるので、
行を書かれたまま残します。
空白とタブだけのタイトルも書かれたまま残します。
section は行を書かれたまま残します。
mermaid.js は section の名前を比べるので、字下げすると別の名前になります。

[fixture: multi-line-statements/comment-line-inside-title-indented]
[fixture: multi-line-statements/directive-inside-title-indented]
[fixture: multi-line-statements/title-under-white-space-kept]
[fixture: multi-line-statements/title-of-blanks-after-comment-line-kept]
[fixture:
multi-line-statements/title-of-tabs-after-comment-line-kept] [fixture:
multi-line-statements/title-under-section-after-comment-line-indented] [test:
U+00A0 as the title of a journey after a comment line]

入力
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/journey/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
journey
title
T
section
S
accTitle:
T
```

出力
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/journey/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
journey
  title T
  section S
    accTitle: T
```

入力
([multi-line-statements/comment-line-inside-title-indented-input.mmd](../tests/fixtures/journey/multi-line-statements/comment-line-inside-title-indented-input.mmd)):

```mmd
journey
title
%% c
T
accTitle:
%% d
T
```

出力
([multi-line-statements/comment-line-inside-title-indented-output.mmd](../tests/fixtures/journey/multi-line-statements/comment-line-inside-title-indented-output.mmd)):

```mmd
journey
  title
    %% c
    T
  accTitle:
    %% d
    T
```

### 複数行の値

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
本文行は、[アクセシビリティの文](#アクセシビリティの文)に従って、
`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの行の段を与えます。
mermaid.js は、これらの行を字下げなしで読むからです。
`accDescr` ブロックでは、内部の LF 前の空白を mermaid.js が Db に保ち、
LF 後の字下げを除きます。
整形器は、その空白とタブを落とします。
詳しくは、
それらが残る所も述べる
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
を参照してください。

[corpus fixture: journey/db-acc-descr-block-spaces-before-line-feed]
[fixture: multi-line-values/description-block-inner-line-trailing-spaces-kept]

[fixture: multi-line-values/description-block-lines-kept]

そのようなブロックの中の `#` で始まる行は、テキストの一部です。

[fixture: multi-line-values/comment-line-inside-block-kept]

入力
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/journey/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
journey
accDescr {
  a
    b
}
```

出力
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/journey/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
journey
  accDescr {
    a
    b
  }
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
印字に残る U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
行末の空白、タブ、フォームフィードを残します。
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

[test: accessibility blocks: journey runs before an ignored semicolon that text follows]
[test: accessibility blocks: journey runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: journey runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: journey no-break space before a comment line stays]
[test: accessibility blocks: journey no-break space before a directive line after text stays]
[test: accessibility blocks: journey no-break space in a block printed with the colon is left out]
[test: accessibility blocks: journey no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/description-block-inner-line-trailing-spaces-kept]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: journey no-break-space-at-line-ends]
[test: accessibility blocks: journey no-break-space-before-brace-one-space]
[test: accessibility blocks: journey line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: journey line-separator-after-the-opening-brace]
[test: accessibility blocks: journey whitespace-before-line-separators-kept]
[test: accessibility blocks: journey whitespace-at-the-end-of-the-text]
[test: accessibility blocks: journey line joined by a comment line keeps its spaces]
[test: accessibility blocks: journey line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-a-later-line-directive-only]
[fixture: multi-line-values/brace-on-a-later-line-comment-inside-only]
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

### トークンの間の空白

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: whitespace-between-tokens/description-block-braces]

テキストが複数行にわたる説明ブロックは、波括弧をそれぞれ単独の行に置きます。
`accDescr {   a` と `b   }` は、`accDescr {`、`a`、`b`、
`}` の 4 行に印字します（詳しくは
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)を参照）。
波括弧を書かれた位置に残すブロックでは、
波括弧とその行のテキストの間に空白が書かれていれば空白 1 つを印字し、
書かれていなければテキストを波括弧に接したままにします。

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines]

[fixture:
whitespace-between-tokens/description-block-text-on-kept-brace-lines]

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines-directive]

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines-semicolon]

[test: journey: U+2028 after the opening brace of a description block]

[test: journey: U+2029 after the opening brace of a description block]

[test: journey: a no-break space beside the braces of a description block]

[test: journey: a tab beside the braces of a description block]

ヘッダーの行末の空白は落とします。
Prettier は、行末に空白とタブを置かずに印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この空白とタブを落とす形を与えます。
[radar](./radar.ja.md#trailing-whitespace) と
[architecture](./architecture.ja.md#trailing-whitespace)も、
ヘッダーの後ろの空白を落とします。

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

値は整形しません（[タスクのデータ](#タスクのデータ)、
[タイトルとセクション](#タイトルとセクション)を参照）。

入力
([whitespace-between-tokens/description-block-braces-input.mmd](../tests/fixtures/journey/whitespace-between-tokens/description-block-braces-input.mmd)):

```mmd
journey
accDescr  {  d  }
accDescr{e}
accDescr {f}
```

出力
([whitespace-between-tokens/description-block-braces-output.mmd](../tests/fixtures/journey/whitespace-between-tokens/description-block-braces-output.mmd)):

```mmd
journey
  accDescr: d
  accDescr: e
  accDescr: f
```

### コメント

コメントは、単位が始まる所の `#`、`%%`、`%` で始まり、行末まで続きます。
単独の行のコメントは、その次の文と同じ段に置き、
テキストと印は書かれたまま残します。
`section` の前のコメントは `section` の段、タスクの前のコメントはタスクの段、
テキストの末尾のコメントは最後の文の段です。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。

[fixture: comments/lines-at-statement-level] [fixture: comments/text-kept]
[fixture: comments/single-percent-kept] [fixture: comments/bare-percent-lines]
[fixture: comments/levels-around-sections]

ヘッダーより前のコメント行は 1 桁目に置き、テキストの末尾のコメント行は、
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
改行を足して自分の行に残します。
Prettier は、テキストの末尾に改行 1 つを置きます。
最後のコメントの後に改行 1 つを置く形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: comments/before-header] [fixture: comments/last-in-body]

文やヘッダーの後ろのコメントは、同じ行に残します。
前のものに接するコメントの前にも空白 1 つを置きます。
ただし、`title` と `section` の後の `#` は接したまま残します。
mermaid.js が前のテキストと一緒に読むためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
コメントは文の行に残す 1 つの規則にして、Gantt 図と同じにします。
`#` のコメントが後ろにある 1 行の `accDescr` ブロックは、
ブロックのまま残します。
コロンの形の `accDescr` では、
mermaid.js が後ろの `#` とコメントも説明として読み、Db も、
対象にするどの版の SVG の説明も変わるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/one-line-description-block-then-hash-comment-kept]
[fixture: comments/after-header-percent] [fixture: comments/after-statement]
[fixture: comments/after-statement-glued]
[fixture: comments/after-statement-under-a-section]

`section` の後では、`#` の前の空白は値の一部で、残ります。
宣言された `white-space` が届かない `title` の後では、空白 1 つになります。
詳しくは [タイトルとセクション](#タイトルとセクション) を参照してください。

タイトル、セクション、タスクのデータ、アクセシビリティのテキストの中の `%%` は、
コメントではなくテキストの文字で、テキストと一緒に残します。

[fixture: comments/percent-in-values-kept]

入力
([comments/after-statement-input.mmd](../tests/fixtures/journey/comments/after-statement-input.mmd)):

```mmd
journey
A: 5 # c
B: 5: Me  #d
C: 5: Me: x # e
accDescr { d } # f
```

出力
([comments/after-statement-output.mmd](../tests/fixtures/journey/comments/after-statement-output.mmd)):

```mmd
journey
  A: 5 # c
  B: 5: Me #d
  C: 5: Me: x # e
  accDescr { d } # f
```

入力
([comments/after-header-input.mmd](../tests/fixtures/journey/comments/after-header-input.mmd)):

```mmd
journey # c
title T
```

出力
([comments/after-header-output.mmd](../tests/fixtures/journey/comments/after-header-output.mmd)):

```mmd
journey # c
  title T
```

### ディレクティブ

単独の行のディレクティブは、その次の文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、flowchart と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
タスクの説明を終えるディレクティブは、前に空白 1 つを置き、
コロンを接して置きます（[タスクのデータ](#タスクのデータ)）。
行の中では、[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
通常の隙間を一度だけ使う
[flowchart のディレクティブ](./flowchart.ja.md#ディレクティブ)に従います。

[fixture: directives/kept] [fixture: directives/levels-around-sections]
[fixture: directives/before-header]
[fixture: directives/after-header-on-same-line]
[fixture: directives/after-header-touching-spaced]
[fixture: directives/whitespace-on-both-sides-collapsed]
[fixture: directives/statement-after-directive-line]

ヘッダーの行に残る `title` や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-header-line-title-spaced]

印字した行の最後の単位の後ろのディレクティブは、その単位に接している場合も、
前に空白 1 つを置いて印字します。
ただし、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
が挙げる所は除きます。
`t: 5: A%%{x}%%` は `t: 5: A %%{x}%%` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの空白を与えます。
Prettier は、行の中で何かの後ろに続くブロックコメントの前に、
空白を 1 つ置くからです（`x = 1;/* c */` は `x = 1; /* c */` と印字されます）。

[fixture: directives/line-end-touching-spaced]

元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
ヘッダーや `}` に接していても、独立した行に置きます。
`journey%%{wrap}%% title T` は、`journey`、`%%{wrap}%%`、
`title T` の 3 行に印字します。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
整形が分ける隙間のほかのディレクティブ（閉じていないものなど）は、
次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture: journey/directives/split-directive-gap]

[fixture: journey/directives/split-directive-gap-before-empty-description]
[fixture: journey/directives/split-unclosed-directive-gap]

文の単位の間の指令は元の隙間に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
構造部分の続きの列は[複数行の文](#複数行の文)に従います。
値の中の指令は、そのテキストの一部です。

[fixture: directives/between-units] [fixture: directives/inside-values-kept]
[fixture: directives/over-lines-kept]

閉じていないディレクティブは、その行に乗るテキストとともに書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
ディレクティブはその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{x`、`y`、`section S` では、セクション `S` が残ります。
`%%{init: {` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
ディレクティブはその文字を空白として取り込むので、
その後ろのテキストはディレクティブの行に乗ります。
それがなければ、引数はテキストの終わりまで続き、
ディレクティブはテキストの残りを取り込みます。
U+2028 か U+2029 が切るディレクティブは例外で、
その前の空白と行末の空白は
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
のとおりに印字します。

[fixture: directives/unclosed-at-end-of-text-kept]
[fixture: directives/unclosed-after-statement-kept]
[fixture: directives/unclosed-takes-the-next-word]
[test: journey: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: journey: U+2029 after the free-text argument of a directive that is not closed, before two lines]

入力
([directives/levels-around-sections-input.mmd](../tests/fixtures/journey/directives/levels-around-sections-input.mmd)):

```mmd
journey
%%{init: {}}%%
section S
%%{init: {}}%%
A: 5
%%{init: {}}%%
section T
```

出力
([directives/levels-around-sections-output.mmd](../tests/fixtures/journey/directives/levels-around-sections-output.mmd)):

```mmd
journey
  %%{init: {}}%%
  section S
    %%{init: {}}%%
    A: 5
  %%{init: {}}%%
  section T
```

入力
([directives/between-units-input.mmd](../tests/fixtures/journey/directives/between-units-input.mmd)):

```mmd
journey
A %%{init: {}}%%: 5
B:%%{init: {}}%% 5
C: 5%%{init: {}}%%: Me
```

出力
([directives/between-units-output.mmd](../tests/fixtures/journey/directives/between-units-output.mmd)):

```mmd
journey
  A %%{init: {}}%%: 5
  B: %%{init: {}}%% 5
  C: 5%%{init: {}}%%: Me
```

### フロントマターの YAML

`---` の行の間の YAML は、ほかの場所の YAML と同じく、
Prettier の YAML 整形で整形します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: frontmatter-yaml/formatted]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]

Prettier が読めない YAML は書かれたまま残します。

[fixture: frontmatter-yaml/malformed-kept]

Prettier は整形するテキストのコメントを消さないので、
フロントマターとヘッダーの間のコメント行は残します。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/journey/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
journey
title T
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/journey/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
journey
  title T
```

入力
([frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd](../tests/fixtures/journey/frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd)):

```mmd
---
title: T
---
%% c
journey
title T
```

出力
([frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd](../tests/fixtures/journey/frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd)):

```mmd
---
title: T
---
%% c
journey
  title T
```

### 行区切り文字

U+2028 と U+2029 は、journey の単位の間の空白であり、
テキストの文字でもあります。
文の間では、どの空白とも同じ改行として扱い、文はそれぞれの行に移ります。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)のように文が 1 行に残る所では、
2 つの文の間の隙間を空白 1 つとして印字し、
空白にすると行の規則が無視する `;` が変わる所と、ディレクティブを含む所では、
書かれたまま残します。
書かれたまま印字する行では、隙間もそのまま残します。
`accDescr {style:#x;}` の後に U+2028 と `section s` が続く行は、
書かれたまま残ります。
U+2028 か U+2029 の後のコメント行は、その行を次の行とつなぐことがあり、
文字が残る所では、その行は書かれたまま残します。
ただし `accTitle` と `accDescr` の文は、テキストの前までを整形します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: a comment beside a separator: a journey accessibility title that goes on over the comment line is formatted up to its text]
[test: a comment beside a separator: a journey accessibility description that goes on over the comment line is formatted up to its text]
[test: journey: U+2028 between statements on lines of their own]
[test: journey: U+2028 between statements of a line that holds a `;`]
[test: journey: U+2028 between statements where a space would change the ignored `;`]
[test: journey: U+2028 between statements after a directive on a line that holds a `;`]
[test: journey: U+2028 between statements of a line that a comment line joins to the next]
[test: journey: U+2028 between statements of a line printed as written]
[test: journey: U+2029 between statements of a line that holds a `;`]

文の中で、これを含む間隔は、[行区切り](./sequence.ja.md#行区切り)が、
空白とタブと同じに印字する所を除いて、書かれたまま印字し、説明、タイトル、
セクション名、無視されるデータ、
アクセシビリティのテキストの中のものも書かれたまま残します。
例は文字列で書かれていて、`\u2028` は U+2028、`\n` は改行です。

[test: U+2028 between the header and a statement]
[test: U+2028 between a description block and a task]
[test: U+2028 inside a task description]
[test: U+2028 before the colon of a task]
[test: U+2028 before the second colon of a task]
[test: U+2028 between the people of a task]
[test: U+2028 in the ignored data of a task]
[test: U+2028 after a title keyword] [test: U+2029 inside a title]
[test: U+2028 at the end of a section]
[test: U+2028 after the colon of accTitle]

タイトルの末尾では、U+2028 と U+2029 は空白やタブではなくテキストの文字なので、
その後の空白はタイトル末尾のほかの空白と一緒に除き、前の空白は残します。
区切り文字の後で行末にある空白とタブを落とす形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
user journey の `title` の末尾の、空白に続く U+2028 は、書かれたまま残します。
U+2028 を空白に置き換えても、消しても、対象にするどの版でも、テキストの幅と、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
その前の空白も残します。
その空白を消すと、対象にするどの版でも、テキストの幅と、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: U+2028 and spaces at the end of a journey title]
[test: user journey: a U+2028 at the end of the title after a space]

mermaid.js は `#` か `%` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字します。
ディレクティブとコメントの間は、書かれた形に空白があれば空白 1 つにし、
なければ空白を置きません。
Prettier は、`/*x*/  // c` を `/*x*/ // c` と印字するので、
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

[test: journey: a hash comment line, U+2028, a directive, two spaces, a comment, and a line of whitespace only after it]
[test: journey: a hash comment line, U+2028, a directive, two spaces, and a comment]
[test: journey: a percent comment line, U+2028, a directive, two spaces, and a comment]
[test: journey: a hash comment line, U+2028, a directive touching a comment]
[test: journey: a percent comment line, U+2028, a directive, a tab, and a comment]
[test: journey: a hash comment line, U+2029, a directive, two spaces, and a comment]
[test: journey: a percent comment line, U+2028, a directive, a no-break space, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+3000, and a comment]
[test: journey: a percent comment line, U+2028, a directive, a form feed, and a comment]
[test: journey: a percent comment line, U+2028, a directive, a vertical tab, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+FEFF, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2002, and a comment]
[test: journey: a percent comment line, U+2028, a directive, two no-break spaces, and a comment]
[test: journey: a percent comment line, U+2028, a directive, a space and a no-break space, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2000, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2001, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2003, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2004, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2005, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2006, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2007, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2008, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+2009, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+200A, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+1680, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+202F, and a comment]
[test: journey: a percent comment line, U+2028, a directive, U+205F, and a comment]

### 空白の文字

U+00A0 と U+FEFF は、字句解析器にとって単位の間の空白であり、
テキストの文字でもあります。
字句解析器が空白 1 文字を読む所（キーワードの後の区切りなど）には、
空白 1 つを置き、タスクの score と人の周りでは空白と同じに落とし、
タスクのコロンの前では説明が保ちます。
タスクの最初のコロンの前にある U+00A0 は、除くと図が変わるので残し、
U+FEFF も書かれたまま残します。
user journey のタスク名の末尾の U+FEFF は、書かれたまま残します。
U+FEFF を空白に置き換えても、消しても、対象にするどの版でも、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
例は文字列で書かれていて、`\u00a0` は U+00A0、`\ufeff` は U+FEFF です。

[corpus fixture: journey/lex-task-text-nbsp]
[test: user journey: a U+FEFF at the end of the name of a task]

[test: U+00A0 after a title keyword] [test: U+00A0 around the score of a task]
[test: U+00A0 around the people of a task]
[test: U+00A0 before the second colon of a task]
[test: U+00A0 before the colon of a task]
[test: U+00A0 between a description block and a task]
[test: U+FEFF before a task]
