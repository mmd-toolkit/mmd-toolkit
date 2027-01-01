# Gantt 図の整形規則

英語版: [gantt.md](./gantt.md)

prettier-plugin-mmd が Gantt 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
`section` の名前の両端の空白は、書かれたまま残します。
その空白のない同じ名前の section がほかにあるとき、
空白を除くと別の図が描かれるためです。
詳しくは [タイトルとセクション](./gantt.ja.md#タイトルとセクション)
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
タスク、click 文、設定など、どの文も同じです。
`section` 自体は最初の段です。
Gantt 図の木は平らで、文のブロックがないので、文の段は、
ほかの文の中での位置で決まります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、section のタスク、click 文、設定など、
どの文も `section` の行より 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。

[fixture: indentation/sections-and-tasks-nested]
[fixture: indentation/statements-before-the-first-section]
[fixture: indentation/every-statement-under-a-section]
[fixture: indentation/consecutive-sections]
[fixture: indentation/click-statement-over-lines-under-a-section]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

入力に書かれたインデントは残しません。
Prettier は `function f(){\na();\n}` の `a();` を関数より 1 段深く印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
行頭に空白があっても空白とタブだけの行の各段は、構造が決めます。
行頭の空白は mermaid.js にとって無だからです。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。
先頭の空白に、改ページ、垂直タブ、U+00A0、U+3000、U+2003、U+FEFF、U+2028、
U+2029 のどれかがある行も、同じ字下げで印字し、その文字は残しません。

[fixture: indentation/written-indentation-dropped]
[test: gantt indentation written with another whitespace character]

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
([indentation/sections-and-tasks-nested-input.mmd](../tests/fixtures/gantt/indentation/sections-and-tasks-nested-input.mmd)):

```mmd
gantt
title T
section One
a : a1, 2024-01-01, 2d
click a1 href "u"
section Two
    b : 2d
```

出力
([indentation/sections-and-tasks-nested-output.mmd](../tests/fixtures/gantt/indentation/sections-and-tasks-nested-output.mmd)):

```mmd
gantt
  title T
  section One
    a : a1, 2024-01-01, 2d
    click a1 href "u"
  section Two
    b : 2d
```

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/gantt/indentation/tab-width-4-input.mmd)):

```mmd
gantt
title T
section S
a : 1d
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/gantt/indentation/tab-width-4-output.mmd)):

```mmd
gantt
    title T
    section S
        a : 1d
```

### 1 行に 1 文

各文は 1 行に 1 つ置きます。
Gantt 図には文を区切るものがなく（`diagrams/gantt.md`、図と文）、ヘッダー、
`inclusiveEndDates`、日つきの `weekday` と `weekend`、`accDescr` ブロック、
click 文の後ろには、同じ行に次の文を続けられます。
これらの後ろの文は、それぞれの行に移します。
[flowchart](./flowchart.ja.md#1-行に-1-文)、
[sequence](./sequence.ja.md#1-行に-1-文)、
[state](./state.ja.md#1-行に-1-文) の図も 1 行に 1 つの文を印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。

[fixture: statements-one-per-line/header-then-statement]
[fixture: statements-one-per-line/header-then-task]
[fixture: statements-one-per-line/keyword-statements]
[fixture: statements-one-per-line/weekday-then-task]
[fixture: statements-one-per-line/weekday-then-weekend]
[fixture: statements-one-per-line/inclusive-then-title]
[fixture: statements-one-per-line/description-block-then-task]
[fixture: statements-one-per-line/click-then-task]
[fixture: statements-one-per-line/description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/inclusive-then-blank-list-with-directive]
[fixture: statements-one-per-line/header-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekday-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekend-then-blank-list-with-directive]
[fixture: statements-one-per-line/click-then-blank-list-with-directive]
[fixture: statements-one-per-line/empty-description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/directive-then-blank-list-with-directive]

`title`、`section`、`accTitle`、`accDescr:` は行の残りを取るので、
その後ろには何も続きません。
`todayMarker` の値は `;` で終わり、ほかの設定、タスクのデータ、
リストは `#` か `;` で終わり（`diagrams/gantt.md`、文の文脈）、
その後ろは次の文です。
`a : 1d#b : 2d` はタスク `a ` と `#b ` です。
その文は、説明の最初の文字である `#` と一緒に、自分の行に移します。
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
後ろのタスクも自分の行に置き、`#` は説明の一部として残します。

[fixture: statements-one-per-line/setting-then-task-at-hash]
[fixture: statements-one-per-line/task-data-then-task-at-hash]
[fixture: statements-one-per-line/list-then-task-at-hash]
[fixture: statements-one-per-line/today-marker-takes-hash]
[fixture: statements-one-per-line/today-marker-then-task-at-semicolon-line-kept]

空白だけのリストも `#` で終わります。
mermaid.js が必要とする空白 2 文字は、
その前や間にあるディレクティブとともにキーワードの後ろに残し、
次の文は自分の行に移します（[リスト](#リスト)を参照）。
その 2 文字の後ろの閉じたディレクティブは、次の文の前の独立した行に置き、
ほかのディレクティブは次の文の行に移します。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
`#` の前のそのほかの空白は、no-break space や U+2028 も含めてリストの一部で、
次の文を同じ行に留める理由になりません。
2 文字の前や間のディレクティブが改行を含むときは、
`includes` や `excludes` の文から後ろを、書かれたまま残します。

[fixture: statements-one-per-line/blank-list-then-task-at-hash]
[fixture: statements-one-per-line/blank-excludes-list-with-spaces-then-task-at-hash]
[fixture: statements-one-per-line/header-then-blank-list-then-task-at-hash]
[fixture: statements-one-per-line/blank-list-then-directive-and-task-at-hash]
[fixture: statements-one-per-line/blank-list-then-directive-space-and-task-at-hash]
[fixture: statements-one-per-line/blank-list-with-directive-between-the-whitespace-then-task-at-hash]
[fixture: statements-one-per-line/blank-excludes-list-with-directive-before-the-whitespace-then-task-at-hash]
[test: U+00A0 as the first whitespace of a blank list before a task at a hash]
[test: U+00A0 after the two whitespace characters of a blank list before a task at a hash]
[test: U+3000 after the two whitespace characters of a blank list before a task at a hash]
[test: U+2028 as the second whitespace of a blank list before a task at a hash]
[test: U+00A0 after a directive after a blank list before a task at a hash]
[test: a directive after U+00A0 after a blank list before a task at a hash]

[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおりに書かれたまま残る行では、その行の上にある文は、同じ行に残ります。

[test: a gantt statement after a list on a joined line]

直前の文に接している文も、mermaid.js は同じに読むので、行を分けます。
`gantt-x : 1d` のヘッダーの後のタスク `-x `、
`inclusiveEndDates{ : 1d` の `{` の後、空の説明ブロックの `}` の後、
リンクの `"` の後、呼び出しの `)` の後が該当します。
mermaid.js が 2 つの文を読んだ所では、
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
それぞれに自分の行を与えます。

[fixture: statements-one-per-line/header-glued-task]
[fixture: statements-one-per-line/inclusive-glued-brace-task]
[fixture: statements-one-per-line/empty-description-block-glued-task]
[fixture: statements-one-per-line/click-glued-task]
[fixture: statements-one-per-line/call-glued-task]

空の説明ブロックは、文が始まる所ならどこでも文で、何も変えず、
自分の行に置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
文である空の説明ブロックも、このように置きます。

[fixture: statements-one-per-line/empty-description-block-then-task]
[fixture: statements-one-per-line/empty-description-blocks-adjacent]
[fixture: statements-one-per-line/description-block-between-statements]
[fixture: statements-one-per-line/description-block-after-click]

1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: statements-one-per-line/directive-after-statement]

`;` がある行は、その文を一緒に残します。
文の間の空白はほかと同じに整形し、`;` は書かれたまま残します。
ただし、
説明ブロックの所で分ける場合は別です（詳しくは
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。
行の 2 つの文の間の空白とタブは、空白 1 つにします。
続けて並ぶ値の間の空白として、
[規則 1](./printed-form.ja.md#1-記号の横の空白) が与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
そのため、`accDescr { style:#x; } a : 1d;` はそのまま印字し、
空白が 2 つある `accDescr { style:#x; }  a : 1d;` は、空白 1 つで印字します。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/ignored-semicolon-line-kept]
[fixture: statements-one-per-line/ignored-semicolon-click-line-kept]

タスクのデータ、設定、リストを終わらせる `;` の後ろの文も、
`;` を含む行にあるので、その行に残ります。

[fixture: statements-one-per-line/setting-then-task-at-semicolon-line-kept]

入力
([statements-one-per-line/keyword-statements-input.mmd](../tests/fixtures/gantt/statements-one-per-line/keyword-statements-input.mmd)):

```mmd
gantt
weekday monday inclusiveEndDates
weekend friday   inclusiveEndDates
```

出力
([statements-one-per-line/keyword-statements-output.mmd](../tests/fixtures/gantt/statements-one-per-line/keyword-statements-output.mmd)):

```mmd
gantt
  weekday monday
  inclusiveEndDates
  weekend friday
  inclusiveEndDates
```

入力
([statements-one-per-line/click-then-task-input.mmd](../tests/fixtures/gantt/statements-one-per-line/click-then-task-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u" b : 1d
```

出力
([statements-one-per-line/click-then-task-output.mmd](../tests/fixtures/gantt/statements-one-per-line/click-then-task-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u"
  b : 1d
```

入力
([statements-one-per-line/header-glued-task-input.mmd](../tests/fixtures/gantt/statements-one-per-line/header-glued-task-input.mmd)):

```mmd
gantt-x : 1d
```

出力
([statements-one-per-line/header-glued-task-output.mmd](../tests/fixtures/gantt/statements-one-per-line/header-glued-task-output.mmd)):

```mmd
gantt
  -x : 1d
```

入力
([statements-one-per-line/ignored-semicolon-line-kept-input.mmd](../tests/fixtures/gantt/statements-one-per-line/ignored-semicolon-line-kept-input.mmd)):

```mmd
gantt
accDescr { style:#x; } a : 1d;
inclusiveEndDates weekday monday
```

出力
([statements-one-per-line/ignored-semicolon-line-kept-output.mmd](../tests/fixtures/gantt/statements-one-per-line/ignored-semicolon-line-kept-output.mmd)):

```mmd
gantt
  accDescr { style:#x; } a : 1d;
  inclusiveEndDates
  weekday monday
```

### 空行

連続する空行は 1 つにし、本体の先頭と末尾の空行は落とします。
Prettier は、文の間の空行を多くても 1 つにし、
ブロックの先頭と末尾には残しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
本体の空行にも同じ形を与えます。
他の図種と同じ規則です。
ヘッダーの前の空行も落とします。
Prettier は、テキストの先頭に空行を残さず、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
Gantt 図のテキストの先頭にも同じ形を与えます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]
[fixture: blank-lines/before-the-header-dropped]

文の間の空行は、1 つにして残します。
Prettier は `a();\n\n\nb();` を空行 1 つで印字するように、
文の間の空行を 1 つ残すので、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ここでも同じ間隔を与えます。

[fixture: blank-lines/between-statements-kept-as-one]

コメント行の周りの空行も同じに扱います。
Prettier は、コメントの周りでも、連続する空行を 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
Gantt 図のコメント行の周りにも、同じ空行の上限を与えます。

[fixture: blank-lines/around-comment-lines]
[fixture: lists/blank-next-line-after-empty-lines-and-comment]
[fixture: lists/blank-next-line-after-separated-comments]

`section` の周りの空行は、1 つにして残し、空白は入れません。
Prettier は YAML の `root:\n a: 1\n\n\n b: 2` を空の行 1 つで印字するように、
構造上の項目の間の空行を多くても 1 つにし、中に空白を置かないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
セクションの周りにも同じ間隔を与えます。

[fixture: blank-lines/around-sections]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/gantt/blank-lines/collapsed-input.mmd)):

```mmd
gantt
title T



section S


a : 1d
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/gantt/blank-lines/collapsed-output.mmd)):

```mmd
gantt
  title T

  section S

    a : 1d
```

入力
([blank-lines/body-edges-dropped-input.mmd](../tests/fixtures/gantt/blank-lines/body-edges-dropped-input.mmd)):

```mmd
gantt



title T


```

出力
([blank-lines/body-edges-dropped-output.mmd](../tests/fixtures/gantt/blank-lines/body-edges-dropped-output.mmd)):

```mmd
gantt
  title T
```

### タスクのデータ

タスクは、説明、コロン、項目の順に印字します。
説明のテキストは書かれたまま印字し、コロンの前の空白は以下のとおりに整形します。
その空白がどう書かれていても同じ図を描くので、次の段落のとおり、
その空白を整えます。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。

[fixture: task-data/description-padding-tightened]

`#` や `;` で始まる説明も、ほかと同じタスクのテキストです。

[fixture: task-data/hash-and-semicolon-descriptions]

名前がコロンに接しているタスクは、コロンの前に空白を 1 つ置いて印字します。
`Short:a1` は `Short : a1` になります。
タスクのコロンは、名前とデータの間に立つ記号とも読めるので、コロンの前の空白は、
mermaid.js の文書の例が、ほかのどの形よりも 2 倍以上の頻度で書く形です。
例では、コロンの後に空白がある 22 行のすべてが、コロンの前に空白を持ち、
コロンに接する行はありません。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
この空白は、セクションのコロンをそろえるかどうか（後述）によらず置きます。
コロンをそろえるセクションでは、その桁までの空白になり、
それ以外のセクションでは空白 1 つです。
そろえた行が `printWidth` より長くなるために残すセクションや、
名前の中にタブがあるために残すセクションでも、同じです。
空白 1 つはほかのコロンを動かさず、幅にも頼らないからです。
空白とタブ以外の空白文字（U+00A0 など）で終わる名前も、
コロンに接しているとみなし、その文字の後に空白を置きます。
行の中で文の後にあり、プラグインが別の行に移すタスクも、ほかと同じに空白か、
セクションの桁を得ます（`axisFormat %m #a: 1d` は 2 行になり、
2 行目は `#a : 1d` です）。

[fixture: task-data/colon-touching-name-spaced]
[fixture: task-data/colon-touching-name-aligned-with-padded]
[fixture: task-data/colon-touching-name-too-wide-kept]
[fixture: task-data/colon-touching-name-tab-in-name]
[fixture: task-data/colon-touching-name-style-rule-line]
[fixture: task-data/colon-touching-task-after-hash-ended-statement]
[fixture: task-data/colon-touching-task-after-statement-with-directive-moved]
[test: U+2028 before the colon of a task]
[test: U+00A0 before the colon of a task]

セクションの名前のどれかで、
コロンの前に桁そろえの空白（空白が 2 文字以上かタブ）があるときは、
コロンがすでに 1 つの桁にそろっているかどうかによらず、
セクションのコロンを最長の名前の後に空白 1 つを置いた所にそろえます。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
桁は、どの名前の後にも空白が 1 つ残る最小の桁で、
それより後ろの空白は何も運ばないので、その桁は残しません。
作者は長い名前を足し、ほかの名前の空白を整形に任せられます。
名前の幅は Prettier がテキストに与える幅で、
Prettier が Markdown の表のセルを詰める幅と同じです。
そのため全角文字は 2 と数え、整える空白には半角空白を使い、タブも置き換えます。

[fixture: task-data/colon-column-new-longest-name]
[fixture: task-data/description-padding-tightened]
[fixture: task-data/colon-column-wide-characters]
[fixture: task-data/colon-column-use-tabs]

桁そろえの空白があり、コロンがすべて同じ 1 つの桁にあるセクションどうしは、
桁を共有し続けます。
セクションごとにそろえると、
作者がセクションをまたいで 1 つの桁にそろえたコロンが、
セクションを移るたびに別の桁へ動き、整形する前より読みにくくなるためです。
mermaid.js の文書の例は、3 つのセクションのコロンを、
`Completed task in the critical line` の後の 1 つの桁にそろえています。
セクションごとにそろえると、後の 2 つのセクションのコロンは、
最初のセクションのコロンより 3 桁左に並びます。
それぞれの最長の名前の中で最も長い名前の後に空白 1 つを置いた桁にし、
余分な空白だけを除きます。
桁は名前の先頭から数えます。
すべてのセクションのタスクを同じように字下げし、
図を印字したときにコロンが並ぶのが、その桁だからです。
コロンがすべて同じ桁にはないセクションは、それだけで、
自分の最長の名前から桁を決めます。
すべての名前の後ろに空白が 1 つあり、
コロンが桁を共有する組と同じ桁にあるセクションは、
その組の最長の名前を決める対象に含め、書かれたまま残します。
最初の `section` より前のタスクは、1 段浅い所にあるので、
それだけで 1 つのセクションとし、ほかのセクションと桁を共有しません。

[fixture: task-data/colon-column-sections-share-one-column]
[fixture: task-data/colon-column-one-task-sections]
[fixture: task-data/colon-column-uniform-section-shares]
[fixture: task-data/colon-column-sections-in-one-column-and-others]
[fixture: task-data/colon-column-sections-not-sharing]
[fixture: task-data/colon-column-sections-in-different-columns]
[fixture: task-data/colon-column-before-first-section]
[fixture: task-data/colon-column-sections-and-preamble]
[corpus fixture: gantt/docs-syntax-gantt-b854a6f4]

U+2028 か U+2029 の後のコメント行が次の行につなぐタスクの行を、
書かれたまま印字するタスクがあるセクションは、
そのタスクのコロンが組の桁にないとき、それだけで桁を決めます。
ほかのタスクのコロンは動かし、そのタスクは動かさないので、
セクションのコロンが複数の桁に分かれ、
2 回目の整形ではそれだけのセクションとして扱われるからです。
ディレクティブに接するコロンなど、ほかの理由で書かれたまま残るタスクは、
上のとおりセクションのタスクから外れ、セクションを組から外しません。

[test: Gantt: a task that a comment after U+2028 joins to the next line, and a section with padding after it]
[test: Gantt: a task that a comment only after U+2028 joins to the next line, and a section with padding after it]
[test: Gantt: a section with padding, and a section whose task a comment after U+2028 joins to the next line]
[test: Gantt: a task that a comment after U+2028 joins to the next line, and two sections with padding after it]
[test: Gantt: a task that a comment after U+2029 joins to the next line, and a section with padding after it]
[test: Gantt: a task that a comment after U+2028 joins to the next line, with its colon at the column of the group]
[test: Gantt: a task that stays as written for another reason does not take its section out of the group]
[test: Gantt: a task that a comment after U+2028 joins to a directive that is not closed, and a section with padding after it]
[test: Gantt: a task that a comment after U+2028 joins to a second comment line, and a section with padding after it]
[test: Gantt: a task that a comment after U+2028 joins to a line of whitespace, and a section with padding after it]
[test: Gantt: a task that a comment after U+2028 joins to an empty line, and a section with padding after it]
[test: Gantt: a task that a comment after U+2028 joins to the end of the text, in the last section]
[test: Gantt: a task that a comment after U+2028 joins to the next line, under a title with an ignored semicolon]
[test: Gantt: a task that a comment that ends in a semicolon after U+2028 joins to the next line, and a section with padding after it]

次の場合は、コロンをその位置に残します。
どの名前もコロンの前の空白が 1 つ以下のセクションは、どのコロンも動かさず、
コロンに接する名前にだけ上の空白 1 つを置きます。
そろえた行が `printWidth` より長く、元の行よりも長くなるセクションは、
そのままにします。
`printWidth` は Prettier が行を収めようとする長さで、
揃える空白だけで行がその長さを超えるためです。
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図は、図の CSS が名前の末尾の空白を描くことがあり、
そのときは空白で図が変わるので、コロンに接する名前も含めて、
そのままにします（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
コメントの中の語は設定ではなく、そのような図のコロンはそろえます。

[fixture: task-data/colon-touching-name-escaped-white-space-kept]

名前の中にタブがあるセクションも、そのままにします。
タブはエディターの次のタブ位置まで進むので、
Prettier が数えるどの幅でもコロンをそろえられないからです。
動くディレクティブの行の先頭のタブは、プリンターが置き換えるので、
これに含めません（[ディレクティブ](./flowchart.ja.md#ディレクティブ)を参照）。

[fixture: directives/directive-star-interior-tab-in-name-aligned]

[fixture: task-data/colon-column-tab-in-name-kept]
[fixture: task-data/colon-column-single-space-kept]
[fixture: task-data/colon-column-too-wide-kept]
[fixture: task-data/colon-column-white-space-kept]
[fixture: task-data/colon-touching-name-white-space-kept]
[fixture: task-data/colon-column-white-space-comment-aligned]

名前の中のディレクティブは、改行を含むことがあります。
そのようなタスクのコロンは、名前の最後の行の上で、
ほかのタスクと同じ列に置きます。
名前の幅は、印字したその行の幅から、
タスクの 1 行目の字下げの分を引いたものです。
その行は、ディレクティブの行を動かすか残すかした後の行です。
詳しくは、[ディレクティブ](./flowchart.ja.md#ディレクティブ)を参照してください。
コロンを動かさない節では、この形の名前がコロンに接していれば、
ほかの名前と同じく空白を 1 つ入れます。

[fixture: directives/directive-star-interior-in-name-before-text-aligned]
[fixture: directives/directive-star-interior-two-in-name-aligned]
[fixture: task-data/colon-column-task-directive-over-lines-aligned]
[fixture: task-data/colon-column-task-directive-over-lines-touching-aligned]
[fixture: task-data/colon-column-task-directive-over-lines-padded-aligned]
[fixture: task-data/colon-touching-task-directive-over-lines-spaced]

同じ行の前にディレクティブがあるタスク（間に文がないとき）と、
名前がディレクティブで終わるタスクも、ほかと同じく節のタスクです。
ディレクティブは元の位置に残り、コロンは本文の上でそろうので、
その幅は名前の幅に入ります。
`%%{init: {}}%% A task:a2,after a1,2d` は
`%%{init: {}}%% A task : a2, after a1, 2d` になります。
ディレクティブに接するコロンは、接したままにします。
ディレクティブの横の空白は書かれたまま残すからです（`b%%{init: {}}%%:1d` は
`b%%{init: {}}%%: 1d` になります）。
このタスクは、ほかのタスクがそろえる対象に含めません。
前のディレクティブが改行を含むタスクも含めず、
コロンの前の空白は書かれたまま残します。

次の場合、タスクはデータも含めて全体を書かれたまま残します。
その行が変わらないからです。

- 行を書かれたまま印字するとき（[1 行に 1 文](#1-行に-1-文)と、
  後述する空白だけのデータを参照）。
- まとまったままの行で、その前に文があるとき。

それ以外の行でその前にある文は、周りのディレクティブとともに、
別の行に印字されるので、タスクは行頭になります。
タスクが行頭にならないとき、名前が行頭から始まらないので、
ほかのタスクとコロンがそろいません。
また、コロンの前の空白が、行の規則の読む所に入りえます。
規則は、`style` や `classDef` の後の `:` より後ろの空白を読み、
名前は `:` を含まないので、タスクのコロンより前の `:` は、
その前にある文からしか来ないからです（[1 行に 1 文](#1-行に-1-文)を参照）。

[fixture: task-data/colon-column-line-as-written-kept]
[fixture: task-data/colon-column-task-after-statement-kept]
[fixture: task-data/colon-column-name-ending-with-directive]
[fixture: task-data/colon-column-directive-before-counted]
[fixture: task-data/colon-touching-name-line-as-written-kept]
[fixture: task-data/colon-touching-task-after-statement-kept]
[fixture: task-data/colon-touching-task-after-directive]
[fixture: task-data/colon-touching-name-ending-with-directive-kept]

空白が後ろに続くと文を始める語を名前とするタスクも、
コロンの前の空白を書かれたまま残し、ほかのタスクもそれにそろえません。
`title:T` はタスクで、`title :T` は title です。
コロンの前に空白を加えると対象にするどの版でも図が変わるので、空白を置きません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
データはほかのタスクと同じように印字します（`title:T` は `title: T`
になります）。
語は、`dateFormat`、`axisFormat`、`tickInterval`、`includes`、`excludes`、
`todayMarker`、`title`、`accDescription`、`section`、`click`、`call` で、
大文字小文字は問わず、名前の中のディレクティブは、
mermaid.js が読むとおり除いて比べます（`ti%%{init: {}}%%tle:T` はタスク `title`
です）。
詳しくは、
[キーワードとその後に続くもの](../../spec/docs/diagrams/gantt.ja.md#文の文脈)
を参照してください。

[fixture: task-data/colon-column-keyword-and-directive]
[fixture: task-data/colon-touching-keyword-name-kept]
[fixture: task-data/colon-touching-keyword-name-with-directive-kept]

行にあるそれ以外のものは、タスクをそろえる妨げになりません。
名前の中やほかの場所にある `;`、名前の中やデータの後の `%%` のテキスト、
名前の中やデータの後のディレクティブ、行の規則が読む行があっても、
タスクはそろえます。
行頭から始まるタスクの桁そろえの空白は、その行の最初の `:` より前にあり、
規則が読むのは、その後ろの空白だけだからです。
名前の幅は印字した幅です。
コロンをテキスト上でそろえるので、名前の中のディレクティブも幅に数えます。
タスクのコロンから後ろの行の幅も、印字した幅です。
`:` や `,` の後に足す空白を数え、データの後のコメントやディレクティブは、
前に印字する空白とともに数え、次の文は同じ行に印字される場合に数えます。
改行を含むディレクティブは、その行にある分だけを数えます。
行末の空白のように印字しない空白は数えません。
プラグインが数えるのは、図の行だけです。
リストや引用の中の Markdown のコードブロックでは、
Prettier は行の前にあるものの幅を引かずに `printWidth` をそのまま渡すので、
そこでは行が画面で `printWidth` より広くなることがあります。
`mmdfmt` は、各行の前に書くものの幅を引いた幅を渡します。
詳しくは、
[コードブロックの詳細](../../mmdfmt/README.ja.md#コードブロックの詳細)
を参照してください。

[test: Gantt in a list item: the width is that of the diagram alone]
[fixture: task-data/colon-column-name-with-semicolon]
[fixture: task-data/colon-column-statement-after-task-moves]
[fixture: task-data/colon-column-width-of-following-statement-ignored] [fixture:
task-data/colon-column-too-wide-once-printed-kept] [fixture:
task-data/colon-column-narrower-once-printed-aligned] [fixture:
task-data/colon-column-directive-touching-data-counted-kept] [fixture:
task-data/colon-column-space-before-directive-not-counted-aligned] [fixture:
task-data/colon-column-statement-on-the-line-counted-kept] [fixture:
task-data/colon-column-directive-over-lines-after-data-aligned] [fixture:
task-data/colon-column-name-over-lines-at-print-width-aligned] [fixture:
task-data/colon-column-name-continued-by-star-line-kept] [test: U+2028
that ends a task line of a column as wide as the print width]
[fixture: task-data/colon-column-style-rule-line]
[fixture: task-data/colon-column-directive-inside-name]
[fixture: task-data/colon-column-comment-mark-after-data]
[fixture: task-data/colon-column-percent-text-in-name]

コロンの後ろは空白 1 つを置いて始め、`,` は前の項目に接して、
後ろに項目があれば空白 1 つを置きます。
コロンと `,` の周りの空白は Db に入らないので、残しません。
コロンはタスクの名前に続くので、
Prettier が名前やキーに続くコロンの後ろに印字する空白 1 つを置きます。
`,` も、空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形で、前に空白を置かず、
後ろに空白 1 つを置きます。
Prettier は `f(a ,b)` を `f(a, b);` と印字します。
mermaid.js の行の規則が読む範囲では、コロンの後ろと `,` の前後の空白を保ちます。
接していれば接したままにし、空白の連続は空白 1 つにします。
規則は、`style` か `classDef` の後の最初の `:` から、
行の最後の `;` の前の最後の `#` までを読み、そこに空白を置くと、
規則が無視する `;` が変わることがあるからです。
`classDef it:a1,2024-01-01,2d;#y:3d;z:2d` は、
タスク `classDef it` とタスク `#y` の 2 つです。
最初のコロンの後ろに空白を置くと、タスクは 3 つになります。
mermaid.js は規則を当てる前にディレクティブを取り除くので、
ディレクティブで割れた `style`（`sty%%{init: {}}%%le a:x#y;b:1d`）も `style`
です。
コロンと最初の項目の間のディレクティブは、両側に空白 1 つずつを置きます。
`a:%%{init: {}}%%1d` は `a : %%{init: {}}%% 1d` と印字します。

[fixture: task-data/colon-space-line-rule-kept]
[fixture: task-data/colon-line-rule-keyword-split-by-directive]
[fixture: task-data/colon-directive-before-first-item]
[fixture: task-data/colon-touches-first-item] [fixture: task-data/comma-spacing]
[fixture: task-data/tab-around-items]

データの末尾の空白は落とします。
Prettier は、行末の空白とタブを落とすので、タスクのデータの末尾にも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: task-data/trailing-whitespace-dropped]

タグと項目は、依存の指定の中の空白の連なりを除き、書かれたまま印字します。
項目の中の空白は項目の一部で、タグの大文字小文字もそうです。
`my  id` はそのまま id であり、`Done` はタグではありません。
開始の `after` と終了の `until` では、
mermaid.js はキーワードと id を空白で区切って読むので、そこの空白の連なりと、
キーワードの後のタブを含む連なりは同じタスクを指し、
文章の 2 語の間と同じ空白 1
つにします（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`after   a1   b1` は `after a1 b1` になります。
2 つの id の間のタブを含む連なりは、タブが id の区切りではないので残します。
後ろに id がないキーワードの後の連なりも残します。
id の文字は、ASCII の英字と数字、`_`、`-` です。
`after   !` はどのタスクも指さない依存で、`after !` は日付として読まれます。

[fixture: task-data/inner-whitespace-kept] [fixture: task-data/tags]
[fixture: task-data/after-until-forms] [fixture: task-data/dependency-runs]
[fixture: task-data/dependency-runs-directive]
[fixture: task-data/dependency-ids-tab-kept]
[fixture: task-data/dependency-without-id-kept]
[fixture: keyword-case/tags-case-kept]

空の項目は、そのコンマを除くと SVG が変わるので残します。
`,` は残り、空の項目は何も印字せず、
その前後のコロンや `,` の間には空白 1 つを置きます。
Prettier は JavaScript の配列 `[a,,b]` を `[a, , b]`
と印字します（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`a :,1d` は `a : , 1d` に、`a : a1,,1d` は `a : a1, , 1d` になり、
`a : 1d,` は `,` を保ちます。

[fixture: task-data/empty-items]

空白だけのデータは空の項目 1 つで、
mermaid.js はコロンの後に 1 文字を要求します。
`a : ` はタスクで、`a :` は拒否されます。
そのため、コロンの後に空白 1 文字（書かれた最初の 1 文字）を残し、
残りは落とします。
mermaid.js は、コロンの後に文字のないタスクを拒否するので、
空白だけのデータにも 1 文字を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行末の余分な空白とタブを落とす形を与えます。
空白とタブの後ろの閉じたディレクティブは、残る最初の 1 文字に接する形になり、
`a : %%{init: {}}%%` のように印字します。
図に空白の数は出ません（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
行の続きにほかの文字があるときは、空白がそれらと一緒に読まれるので、
行を書かれたまま印字します。
`;` によって分割せずに残す行の末尾にあるタスクも、その空白 1 文字を残します。
閉じたディレクティブがコロンに接し、行の後ろに空白、タブ、
ディレクティブしかないときは、
空白の後ろにディレクティブがある場合と同じに印字します。
行末に空白のある `a:%%{x}%%` は `a : %%{x}%%` と印字し、
数える版はすべて `a: %%{x}%%` と同じに描きます。

[fixture: task-data/whitespace-only-data]
[fixture: task-data/whitespace-only-data-then-directive] [fixture:
task-data/whitespace-only-data-then-unclosed-directive-kept] [fixture:
task-data/whitespace-only-data-run-then-directive] [fixture:
task-data/whitespace-only-data-directive-then-semicolon-kept]
[fixture: task-data/whitespace-only-data-on-kept-line]
[fixture: task-data/whitespace-only-data-after-a-directive]

タスクの部分の間のディレクティブは、
その位置に残します（[ディレクティブ](#ディレクティブ) を参照）。

入力
([task-data/description-padding-tightened-input.mmd](../tests/fixtures/gantt/task-data/description-padding-tightened-input.mmd)):

```mmd
gantt
Completed task            :done,    des1, 2014-01-06,2014-01-08
Active task               :active,  des2, 2014-01-09, 3d
Future task               :         des3, after des2, 5d
```

出力
([task-data/description-padding-tightened-output.mmd](../tests/fixtures/gantt/task-data/description-padding-tightened-output.mmd)):

```mmd
gantt
  Completed task : done, des1, 2014-01-06, 2014-01-08
  Active task    : active, des2, 2014-01-09, 3d
  Future task    : des3, after des2, 5d
```

入力
([task-data/colon-column-sections-in-one-column-and-others-input.mmd](../tests/fixtures/gantt/task-data/colon-column-sections-in-one-column-and-others-input.mmd)):

```mmd
gantt
  section A
    Task A                    :a1, 2014-01-01, 3d
    Task B long               :a2, after a1, 2d
  section B
    Other                     :a3, after a2, 1d
  section C
    Single   :a4, after a3, 1d
    Quite a long name :a5, after a4, 1d
  section D
    Alone :a6, after a5, 1d
    Brief :a7, after a6, 1d
```

出力
([task-data/colon-column-sections-in-one-column-and-others-output.mmd](../tests/fixtures/gantt/task-data/colon-column-sections-in-one-column-and-others-output.mmd)):

```mmd
gantt
  section A
    Task A      : a1, 2014-01-01, 3d
    Task B long : a2, after a1, 2d
  section B
    Other       : a3, after a2, 1d
  section C
    Single            : a4, after a3, 1d
    Quite a long name : a5, after a4, 1d
  section D
    Alone : a6, after a5, 1d
    Brief : a7, after a6, 1d
```

入力
([task-data/colon-touching-name-spaced-input.mmd](../tests/fixtures/gantt/task-data/colon-touching-name-spaced-input.mmd)):

```mmd
gantt
Before:a0, 2014-01-01, 3d
Before long name:a9, after a0, 1d
  section A
    Short:a1, 2014-01-01, 3d
    A longer name:a2, after a1, 2d
  section B
    Compact:b1, 2014-01-01, 3d
    Single space :b2, after b1, 2d
    Without id:3d
    First item empty:, 2014-02-01, 3d
    日本語:b5, 2014-02-01, 3d
```

出力
([task-data/colon-touching-name-spaced-output.mmd](../tests/fixtures/gantt/task-data/colon-touching-name-spaced-output.mmd)):

```mmd
gantt
  Before : a0, 2014-01-01, 3d
  Before long name : a9, after a0, 1d
  section A
    Short : a1, 2014-01-01, 3d
    A longer name : a2, after a1, 2d
  section B
    Compact : b1, 2014-01-01, 3d
    Single space : b2, after b1, 2d
    Without id : 3d
    First item empty : , 2014-02-01, 3d
    日本語 : b5, 2014-02-01, 3d
```

入力
([task-data/colon-touches-first-item-input.mmd](../tests/fixtures/gantt/task-data/colon-touches-first-item-input.mmd)):

```mmd
gantt
A task :a1, 2014-01-01, 30d
B task : a2, 2014-01-01, 30d
C task :    a3 , 2014-01-01
```

出力
([task-data/colon-touches-first-item-output.mmd](../tests/fixtures/gantt/task-data/colon-touches-first-item-output.mmd)):

```mmd
gantt
  A task : a1, 2014-01-01, 30d
  B task : a2, 2014-01-01, 30d
  C task : a3, 2014-01-01
```

入力
([task-data/tags-input.mmd](../tests/fixtures/gantt/task-data/tags-input.mmd)):

```mmd
gantt
a : done, 1d
b : active,crit, 2d
c : Done, 1d
d : milestone , m1, 2024-01-01, 0d
```

出力
([task-data/tags-output.mmd](../tests/fixtures/gantt/task-data/tags-output.mmd)):

```mmd
gantt
  a : done, 1d
  b : active, crit, 2d
  c : Done, 1d
  d : milestone, m1, 2024-01-01, 0d
```

### 設定

`dateFormat` と `axisFormat` は、キーワードの後に空白を 1 つ置き、その後に値を、
先頭と末尾の空白とタブを除いて印字します。
mermaid.js はそれらを Db に残しますが、それらがなくても同じ図を描きます。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`dateFormat   YYYY-MM-DD  ` は `dateFormat YYYY-MM-DD` と印字します。
宣言された `white-space` が軸の目盛りのテキストに届く図では、
`axisFormat` の値の両端の空白とタブは、目盛りのテキストに描かれて、
その位置をずらすので、
残します（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
取るものの前に置くキーワードの後の空白 1 つと、
行末に空白を置かない形を与えます。
Prettier は `return  x;` と空白 3 つを `return x;` と印字します。

[fixture: settings/format-padding-dropped]
[fixture: settings/axis-format-white-space-padding-kept]

日付書式の中の半角空白とタブの連なりは、書かれたままにします。
mermaid.js の
[`getStartDate`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttDb.js#L305-L359)
は、タスクの日付を、連なりも含めた日付書式で読みます。
空白を 2 つずつ置いた `dateFormat DD  MM  YYYY` は、
`13  01  2024` に始まるタスクを読みます。
連なりを空白 1 つずつにすると、mermaid.js はその図を拒否します。
日付書式の行の `%%` は、コメントではなく値の文字です（[コメント](#コメント)）。
そのため、その前の連なりと、
U+2028 か U+2029 がディレクティブから残す `}}%%` の前の連なりも、
日付書式の中にあり、書かれたままになります。

[fixture: settings/date-format-runs-kept]
[fixture: settings/date-format-tab-kept]
[fixture: settings/date-format-runs-around-directive-kept]
[test: U+2028 inside a Gantt date format with a run on each side]
[test: U+2029 inside a Gantt date format with a run on each side]
[fixture: settings/date-format-runs-around-multiline-directive-kept]
[fixture: settings/date-format-runs-around-semicolon-directive-kept]
[fixture: settings/date-format-runs-around-ignored-semicolon-directive-kept]
[test: U+2028 in a directive inside a Gantt date format with a run on each side]
[test: U+2029 in a directive inside a Gantt date format with a run on each side]
[fixture: settings/date-format-run-before-percent-kept]
[fixture: settings/format-runs-kept-before-directives]
[test: the date format of a Gantt chart with a directive that holds a line break or a semicolon]

半角空白とタブだけの日付書式は、書かれたままにします。
後ろに何もない `dateFormat` は、対象にする版のどれもが拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: settings/format-blank-kept]

`D` の日付書式は、前後に空白がないときだけ日単位の軸を描くので、
書かれたままにします。
`tickInterval` も、値全体を読んでいて、
前か後に空白があると目盛りが既定のものになるので、書かれたままにします。

[fixture: settings/format-padding-kept-where-drawn-differently]
[fixture: gantt/settings/date-format-directive-after-value-kept]
[fixture: gantt/settings/date-format-directive-before-value-kept]

`todayMarker` の値 `off` は、両端の空白も含めて書かれたまま印字します。
末尾に空白 2 つがある `todayMarker off` は別のマーカーで、今日の線を描きます。
ほかの `todayMarker` の値は線のスタイルです。
mermaid.js は両端の空白とタブがあってもなくても同じに適用するので、除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードの後に空白 1 つを置き、行の終わりには何も置かないからです。
空白とタブだけの値は、書かれたままです。
空白とタブを除くと `todayMarker` が次の行を値として読み、
空行の前とテキストの末尾では対象の全版が拒否するためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: settings/trailing-whitespace-by-setting]
[fixture: settings/today-marker-other-value-blanks-dropped]
[fixture: settings/today-marker-blank-value-kept]
[fixture: settings/today-marker-unclosed-directive]
[fixture: settings/today-marker-value-on-next-line]
[fixture: settings/today-marker-before-comment-line]
[fixture: settings/today-marker-at-end-of-text]
[fixture: settings/today-marker-before-an-empty-line]
[fixture: settings/today-marker-tab-before-value]
[fixture: settings/today-marker-declared-white-space]
[test: U+00A0 after the off of a today marker]
[fixture: settings/today-marker-blank-value-directive-kept]
[fixture: settings/today-marker-blank-value-at-end-kept]

`todayMarker` の値は `#` を含み、どの値も `%%` をテキストの文字として含みます。
`todayMarker` の値は `;` で終わり、`dateFormat`、`axisFormat`、
`tickInterval` の値は、
`#` か `;` で終わります（[1 行に 1 文](#1-行に-1-文)を参照）。

[fixture: settings/hash-semicolon-percent-in-values]

キーワードと値を区切る空白 1 文字は、タブや改行で書かれていても、
空白 1 つにします。
軸の書式で U+2028 か U+2029 が切るディレクティブの前の空白も、空白 1 つにし、
その行末の空白は落とします（詳しくは
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
を参照）。

[fixture: settings/one-space-after-keyword]
[fixture: settings/value-on-next-line]

キーワードと値の間のディレクティブは、
その位置に残します（[ディレクティブ](#ディレクティブ)を参照）。

[fixture: settings/directive-between-keyword-and-value]

入力
([settings/value-on-next-line-input.mmd](../tests/fixtures/gantt/settings/value-on-next-line-input.mmd)):

```mmd
gantt
dateFormat
YYYY-MM-DD
axisFormat
 %m
```

出力
([settings/value-on-next-line-output.mmd](../tests/fixtures/gantt/settings/value-on-next-line-output.mmd)):

```mmd
gantt
  dateFormat YYYY-MM-DD
  axisFormat %m
```

入力
([settings/hash-semicolon-percent-in-values-input.mmd](../tests/fixtures/gantt/settings/hash-semicolon-percent-in-values-input.mmd)):

```mmd
gantt
todayMarker stroke-width:5px,#fff
dateFormat X %% c
```

出力
([settings/hash-semicolon-percent-in-values-output.mmd](../tests/fixtures/gantt/settings/hash-semicolon-percent-in-values-output.mmd)):

```mmd
gantt
  todayMarker stroke-width:5px,#fff
  dateFormat X %% c
```

### タイトルとセクション

`title` も設定と同じに印字します。
キーワードの後の区切りは空白 1 つで、値の先頭と末尾の空白とタブは除きます。
Db はそれらを持ちますが、図では描かれません。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図は、それらとタイトルの中の連なりを描くので、
タイトルの両端の空白と中の連なりは書かれたまま残します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
そのような図では、テキストの前のディレクティブがテキストに接していても、
空白を足しません（`title %%{init: {}}%%T` は変えません）。
足すと、描かれる空白が増えるからです。
`title   Plan  ` は `title Plan` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
取るものの前に置くキーワードの後の空白 1 つと、
行末に空白を置かない形を与えます。
Prettier は `return  x;` と空白 3 つを `return x;` と印字します。
その宣言がない図では、中の空白とタブの連なりも空白 1 つで印字するので、
`title Plan  of   work` は `title Plan of work` と印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
宣言がある図では、`title    Plan  of   ` を変えません。
その図では、タイトルの末尾にある、行の規則が無視する `;` の前の空白とタブも、
その後ろの空白とタブも、書かれたまま残します。
`title Plan style:#x` と空白 3 つと `;` は、
`title Plan style:#x` と空白 3 つに印字し、
`title Plan style:#x;` と空白 3 つも同じです。
`;` の後ろにディレクティブが続くときも、`;` の両側の空白とタブは残ります。
`title Plan style:#x  ;  %%{x}%%` は `title Plan style:#x    %%{x}%%`
と印字します。
対象にするどの版も、それらのないタイトルを違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
宣言がない図では、
それらを印字しません（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
`section` の名前は、先頭と末尾の空白も含めて書かれたまま印字します。
対象にするどの版も、その空白で名前が異なる 2 つのセクションを別々に描き、
除くと 1 つのセクションとして描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`section A` の後の `section  A` は、そのまま残します。
`section` の下で、コメント行の後に書いた名前は、
その行とコメント行を 1 段内側に印字します。
字下げは名前の先頭の空白で、描画には現れず、
タスクは前と同じようにセクションを分け合います。
タスクを持ち、先頭の空白とタブを除くと同じ名前を持つセクションは、
まとめて字下げするか、どれも字下げしません。
それぞれが字下げでき、同じ名前だった 2 つは同じ名前のままで、
違う名前だった 2 つは違う名前のままになる場合を除き、行を書かれたままにします。
mermaid.js はタスクを名前でまとめるので、
そうしないと 2 つのセクションが 1 つになるか、1 つが分かれて、
別の図になるからです。
名前がディレクティブで始まる場合、字下げはその前に入り、
ディレクティブの後の空白は名前の一部のまま残ります。
宣言された `white-space` が名前に届く場合と、読み込めない frontmatter のように、
ここで読まない設定を mermaid.js が読むかもしれない場合も、
字下げが描画に現れることがあるので、書かれたままにします。
半角空白とタブだけのタイトルは、書かれたままにします。
後ろに何もない `title` は、対象にする版のどれもが拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: titles-and-sections/title-padding-dropped]
[fixture: titles-and-sections/title-blank-kept]
[fixture: titles-and-sections/section-padding-kept]
[fixture: titles-and-sections/section-name-after-comment-line-indented]
[fixture: titles-and-sections/section-name-after-indented-comment-line-indented]
[fixture: titles-and-sections/section-name-of-a-section-without-tasks-after-comment-line-indented]
[fixture: titles-and-sections/section-names-written-alike-after-comment-lines-indented]
[fixture: titles-and-sections/section-name-that-another-section-has-after-comment-line-kept]
[fixture: titles-and-sections/section-names-written-apart-after-comment-lines-kept]
[fixture: titles-and-sections/section-name-after-comment-line-white-space-kept]
[fixture: titles-and-sections/section-names-alike-but-read-apart-once-indented-kept]
[fixture: titles-and-sections/section-name-after-comment-line-under-unread-settings-kept]
[fixture: titles-and-sections/section-name-after-comment-line-under-a-list-of-theme-css-in-a-directive-kept]
[test: a Gantt section name on a later line beside one of the same name whose lines a comment line joins]
[fixture: titles-and-sections/title-trailing-dropped-section-kept]
[fixture: titles-and-sections/one-space-after-keyword]
[fixture: titles-and-sections/value-on-next-line]
[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-white-space-start-blanks-kept]
[fixture: titles-and-sections/title-white-space-end-space-kept]
[fixture: titles-and-sections/title-white-space-end-spaces-kept]
[fixture: titles-and-sections/title-white-space-end-tab-kept]
[fixture: titles-and-sections/title-white-space-runs-kept]
[fixture: titles-and-sections/title-white-space-semicolon-before-spaces-kept]
[fixture: titles-and-sections/title-white-space-semicolon-after-spaces-kept]
[fixture: titles-and-sections/title-white-space-semicolon-before-tab-kept]
[fixture: titles-and-sections/title-white-space-semicolon-after-tab-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-before-spaces-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-after-spaces-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-before-tab-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-after-tab-kept]
[fixture: titles-and-sections/title-white-space-semicolon-then-directive-kept]
[fixture: titles-and-sections/title-white-space-semicolon-tabs-then-directive-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-then-directive-kept]
[fixture: titles-and-sections/title-blanks-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-blanks-after-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-after-ignored-semicolon-at-line-end]

値は `:`、`#`、`;`、`%%` を文字として含みます。

[fixture: titles-and-sections/special-characters-in-values]

キーワードと値の間のディレクティブは、
その位置に残します（[ディレクティブ](#ディレクティブ)を参照）。

[fixture: titles-and-sections/directive-between-keyword-and-value]

後の行に書かれた値は、キーワードの後に寄せて 1 行にします。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

キーワードと値の間にコメント行があれば、文は改行を保ち、
コメント行だけを値の列に移して、
ほかは書かれたまま印字します（詳しくは[複数行の文](#複数行の文)を参照）。
ただし、
[コメントやディレクティブの前後の構造の継続行](./compatibility.ja.md#コメントやディレクティブの前後の構造の継続行)
が字下げする title は、コメント行と本文を `title` より 1 段深く置きます。
[複数行の文](#複数行の文)が字下げする `dateFormat`、`axisFormat`、
section の名前も同じです。
ここで読まない設定を mermaid.js が読むかもしれない場合、title は行を保ちます。

[fixture: titles-and-sections/comment-line-inside-indented]
[fixture: titles-and-sections/title-comment-line-white-space-kept]
[fixture: multi-line-statements/title-after-comment-line-white-space-kept]
[fixture: multi-line-statements/title-after-comment-line-under-unread-settings-kept]
[fixture: multi-line-statements/title-after-comment-line-under-a-list-of-theme-css-kept]
[fixture: multi-line-statements/indented-title-after-comment-line-stable]
[fixture: multi-line-statements/title-starting-with-hash-after-comment-line-indented]
[fixture: multi-line-statements/title-of-blanks-after-comment-line-kept]

入力
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/gantt/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
gantt
title a: b # c ; d %% e
section #x:y;z
```

出力
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/gantt/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
gantt
  title a: b # c ; d %% e
  section #x:y;z
```

入力
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/gantt/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
gantt
title
T
section
S
```

出力
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/gantt/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
gantt
  title T
  section S
```

### リスト

`includes` と `excludes` の項目は、キーワードの後に空白 1 つを置いて続けます。
空白がいくつ書かれていても同じです。
この節がリストの中と前の空白について述べることは、最初の項目の始まりから、
最後の項目か `,` の終わりまでの間に U+FEFF があるリストには当てはまりません。
そのリストは、後で述べるとおり、空白とコンマを書かれたまま残し、
語はこの節の大文字小文字で印字します。
Prettier は `return    x` を `return x;` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとリストの間の空白とタブに空白 1 つを与えます。

[fixture: lists/space-after-keyword] [fixture: lists/on-next-line]

一覧が項目を `,` で区切っていても、空白でも、両方でも、
項目の間は空白 1 つにします。
mermaid.js はどちらでも同じように一覧を分けて同じに描くので、形を 1 つにします。
mermaid.js の文書の例で項目が 2 つ以上ある一覧は、
Gantt 構文のページと例のページに 1 つずつの 2 つで、
どちらも項目を空白で区切っていて、`,` を持つ一覧はありません。
空白はこの綴りです（[規則 3](./printed-form.ja.md#3-綴り)）。
項目の間の複数の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により空白 1 つにします。
Prettier が `margin: 1px    2px;` を `margin: 1px 2px;` と印字するのと同じです。

`;` を持つ行（その行の文は 1 行にまとめたままです。
[1 行に 1 文](#1-行に-1-文)を参照）の一覧と、書かれたまま印字する行の一覧は、
2 つの項目を区切る `,` を残します。
書かれたまま印字する行では `,` の代わりの空白が入らないので、
`a,b` が 1 つの項目 `ab` になってしまうためです。
また、[行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)は、
`:` と後の `#` の間に空白がないときにだけ当たるので、空白を入れると、
無視される `;` が変わることがあります。
そのため `excludes classDef:a,b#t: 2024-01-05, 1d;` は、そのまま印字します。
閉じていないディレクティブのすぐ後に `,` がある一覧も、`,` を残します。
`,` がなければ、ディレクティブが後の項目を取り込むためです。
`excludes a,b %%{x` と次の行の `c,d` では、ディレクティブは `c` で終わります。
この `,` は、`excludes %%{x c,b` のように 2 つの項目を区切らない所でも残します。
行を整形するときは、残した `,` は前の項目に接し、後に空白を 1 つ置きます。
Prettier が `f(a,b)` を `f(a, b);` と印字するのと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
行の規則が当たる行の `:` と後の `#` の間では、上と同じ理由で、
`,` の後の空白を書かれたまま残します。
`;` を持たず、書かれたまま印字することもない行は、印字で分かれる場合も、
このどちらでもありません。
`click style href "u" excludes a,b` は、
`click style href "u"` と `excludes a b` に印字します。

[fixture: lists/separators-as-written] [fixture: lists/dates-and-days]
[fixture: lists/mixed-separators-one-space]
[fixture: lists/mixed-separators-beside-empty-items]
[fixture: lists/mixed-separators-beside-a-directive] [fixture:
lists/mixed-separators-touching-on-a-style-line-kept] [fixture:
lists/mixed-separators-on-a-line-printed-as-written-kept]
[test: gantt: a list on a line printed as written for a no-break space after a colon]
[fixture:
lists/mixed-separators-on-a-line-with-a-semicolon-kept] [fixture:
lists/mixed-separators-on-a-line-without-a-semicolon]
[fixture: lists/mixed-separators-after-an-unclosed-directive-kept]
[fixture: lists/first-separator-after-an-unclosed-directive-kept]
[fixture: lists/last-separator-after-an-unclosed-directive-kept]

項目の `weekends` と 7 つの曜日の名前は小文字で印字します。
mermaid.js はリストを小文字にしてから読みます。
ドキュメントの例は、`weekends`、`monday`、
`friday` を小文字でしか書きません（[規則 3](./printed-form.ja.md#3-綴り)）。
ほかの曜日はこの 2 つと 1 組の語なので、同じ形にします。
詳しくは、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
ほかの項目は、例に綴りがないので、大文字小文字を残します。

[fixture: lists/items-case-one-form] [fixture: lists/items-other-days-one-form]

キーワードと最初の項目の間と、項目の間のディレクティブは、その位置に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: lists/directive-after-keyword]
[fixture: lists/directive-between-items] [fixture: lists/directive-in-list-runs]

空の項目の `,` は、
何も区切らないので除きます（詳しくは
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照）。
`includes ,a,` は `includes a`、`excludes a,,b` は `excludes a b` になります。
`,` だけのリストは、文にリストが要るので 1 つ残します。
閉じていないディレクティブを終わらせる `,` は残します。
除くと、ディレクティブが次の項目を取り込むためです。
`excludes a,%%{x y,b` は `excludes a,%%{x y, b` になります。
除く `,` の横のディレクティブは、その位置に残ります。
横にある U+2028 と U+2029 は、`,` と一緒に除きます。
隙間を 1 回目で最後の形（空白 1 つ、行末なら何もなし）にするためです。

[test: U+2028 between two commas of a list, the second left out]
[test: U+2029 between two commas of a list, the second left out]
[test: U+2028 before a comma that is left out at the end of a list]
[test: U+2028 between the commas of a list of commas only]
[test: U+2028 before a directive between two commas of a list]

[fixture: lists/empty-items-left-out]
[fixture: lists/empty-items-beside-directives]
[fixture: lists/empty-items-beside-unclosed-directives]
[fixture: lists/empty-first-item-before-an-unclosed-directive]

リスト全体が空白だけの場合を除き、リストの末尾の空白は落とします。
Prettier は、行末の空白とタブを落とすので、
includes と excludes のリストの末尾にも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: lists/trailing-whitespace-dropped]

空白だけのリストは項目を持ちません。
mermaid.js はキーワードの後に空白 1 文字、
リストのテキストにさらに 1 文字以上を必要とします。
リストがキーワードと同じ行にあるときは、空白 2 文字を書かれたまま残します。
末尾に空白がある `includes %%{init: {}}%% ` のように、
ディレクティブがその前や間にある場合も同じです。
ディレクティブが空白の後に続く場合も同じです。
`includes`、空白 2 個、`%%{init: {}}%%` を残すのは、
mermaid.js がリストを読む前にディレクティブを取り除き、
対象にする版の mermaid.js のすべてが、空白 1 個の形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
Prettier が `return  x` を `return x;` と印字するのと同じく、
キーワードとそのテキストの間の空白とタブを、空白 1 個とします。
空白 1 個の形が拒否されるので、この 2 個の空白は残ります。

[fixture: lists/whitespace-only] [fixture: lists/whitespace-only-then-directive]

空白だけのリストの後ろに、`#` で始まる文が同じ行で続かず、
残す空白 2 文字の後ろにディレクティブか、U+0020 とタブ以外の空白があるか、
その 2 文字のどちらかが U+2028 か U+2029 であるときは、
`includes` や `excludes` の文から後ろを、書かれたまま残します。
`includes` や `excludes` の文より前にある文は、
ほかの所と同じく自分の行に移します（[1 行に 1 文](#1-行に-1-文)を参照）。
ただし、`;` が行を残すときは別です。
行にあるタスクが、
行を残すときも別です（[タスクのデータ](#タスクのデータ)を参照）。
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおりに mermaid.js が行を次の行とつなげて読むときも別です。

[fixture: statements-one-per-line/description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/inclusive-then-blank-list-with-directive]
[fixture: statements-one-per-line/header-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekday-then-blank-list-with-directive]
[fixture: statements-one-per-line/weekend-then-blank-list-with-directive]
[fixture: statements-one-per-line/click-then-blank-list-with-directive]
[fixture: statements-one-per-line/empty-description-block-then-blank-list-with-directive]
[fixture: statements-one-per-line/directive-then-blank-list-with-directive]
[fixture: statements-one-per-line/comment-and-empty-line-around-blank-list-with-directive]
[fixture: statements-one-per-line/description-block-then-blank-list-at-end]
[fixture: statements-one-per-line/semicolon-line-before-blank-list-kept]
[test: U+2028 before a blank Gantt list with a directive]
[fixture: statements-one-per-line/blank-list-then-blank-task-with-directive-kept]
[test: a gantt statement before a blank list on a joined line stays]
[test: U+00A0 at the end of a blank list at the end of its line stays]
[test: U+2028 and a space at the end of a blank list at the end of its line stay]

mermaid.js が `includes` や `excludes` の後の改行を区切りとして読むときは、
空白だけのリストでは、その改行とリストの最初の空白 1 文字を残します。

[fixture: lists/blank-next-line-includes]
[fixture: lists/blank-next-line-excludes]
[fixture: lists/blank-next-line-at-end]
[fixture: lists/blank-next-line-then-empty-lines]
[fixture: lists/blank-next-line-after-empty-description]
[fixture: lists/blank-next-line-before-hash]
[fixture: lists/blank-next-line-before-semicolon]
[test: a tab as the list on the next line]
[test: U+00A0 as the list on the next line]
[test: U+2028 as the list on the next line]
[test: U+2029 as the list on the next line]

キーワードの行やリストの行にあるディレクティブと、
キーワードの後で行の規則が無視する `;` は、元の位置に残します。
mermaid.js は区切りとリストのテキストを読む前にこれらを取り除きます。

[fixture: lists/blank-next-line-after-directive]
[fixture: lists/blank-next-line-between-directives]
[fixture: lists/blank-next-line-before-directive]
[fixture: lists/blank-next-line-after-ignored-semicolon]

改行とリストの最初の 1 文字の間にある[コメント行](#コメント)と、
[ディレクティブ](#ディレクティブ)だけの行は、次の文と同じ段に置きます。
連続する[空行](#空行)は 1 つにします。
mermaid.js はコメント行を、
その直前の空行やディレクティブだけの行と一緒に取り除きます。

[fixture: lists/blank-next-line-after-comment]
[fixture: lists/blank-next-line-after-directive-line]
[fixture: lists/blank-next-line-after-directive-and-comment]
[fixture: lists/blank-next-line-after-empty-lines-and-comment]
[fixture: lists/blank-next-line-after-separated-comments]
[fixture: lists/blank-next-line-before-section]
[fixture: lists/blank-next-line-comment-at-end]

mermaid.js は、U+2028 か U+2029 の後のコメント行を、
行の改行も含めて取り除きます
([U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行))。
その U+2028 か U+2029 が、キーワードと、
テキストの終わりにある空白だけのリストを区切るときは、
末尾に改行があってもなくても、区切りとリストの最初の空白 1 文字を残します。

[test: a blank Gantt list at EOF after U+2029 and a comment]
[test: a blank Gantt list of a tab and a space at EOF after U+2028 and a comment]
[test: a blank Gantt list before the final LF after U+2028 and a comment]
[test: a blank Gantt list after a comment on a line of its own]
[test: a blank Gantt list after a directive line between comments]

後ろに文があるときは、キーワードからリストまでの行は書かれたまま残ります。

[test: a blank Gantt list between a comment and the next statement]

U+2028 か U+2029 自体がリストの最初の文字なら、
コメントの後にあるテキスト末尾の空白は落とします。

[test: a blank Gantt list starting with U+2029 before the comment]

mermaid.js はリストのテキスト全体の大文字小文字を、分ける前に小文字にします。
大文字のシグマは、その前の、変換が無視しない文字が文字で終わり、
後ろに文字が続かないとき、語末の `ς` になり、U+FEFF は無視されます。
`ΑΒ`、U+FEFF、`Σ` は `ς` で終わりますが、空白など、
ほかの空白なら `Σ` は単独で `σ` になります。
そのため、項目の間に U+FEFF があるリストは、空白とコンマを書かれたまま残し、
その前の空白も残して、末尾の空白だけを除きます。
語は、この節が小文字にするものを小文字で印字します。
最初の項目の始まりから、最後の項目か `,` の終わりまでの間に U+FEFF があれば、
リストを終える `,` の前や、その終わりより前のディレクティブの内側でも同じです。
`includes`、U+00A0、`a`、U+FEFF、`b` は U+00A0 が残り、`includes   a`、U+FEFF、
`b` は空白 3 つが残ります。
ほかのリストでは、項目の間のほかの空白は空白 1 つに整形します。

[test: U+FEFF between the items of a list]
[test: U+00A0 between the items of a list]
[test: U+00A0 before a list with U+FEFF between its items]
[test: spaces before a list with U+FEFF between its items]
[test: a comma list with U+FEFF between its items]
[test: U+FEFF before a comma that ends a list]
[test: U+FEFF in a directive inside a list]
[test: U+FEFF at the end of a list's line]
[test: U+FEFF before the first item of a list]
[test: U+FEFF before a directive that follows a list]
[test: U+FEFF in a directive that follows a list]
[test: U+FEFF in a directive before the first item of a list]

入力
([lists/separators-as-written-input.mmd](../tests/fixtures/gantt/lists/separators-as-written-input.mmd)):

```mmd
gantt
excludes weekends,2024-01-01
excludes weekends ,  2024-01-01
includes 2024-01-01   2024-01-02
excludes a , b   c,d
```

出力
([lists/separators-as-written-output.mmd](../tests/fixtures/gantt/lists/separators-as-written-output.mmd)):

```mmd
gantt
  excludes weekends 2024-01-01
  excludes weekends 2024-01-01
  includes 2024-01-01 2024-01-02
  excludes a b c d
```

入力
([lists/dates-and-days-input.mmd](../tests/fixtures/gantt/lists/dates-and-days-input.mmd)):

```mmd
gantt
excludes   weekends,   2024-01-01,   saturday
includes sunday   2024-02-02
```

出力
([lists/dates-and-days-output.mmd](../tests/fixtures/gantt/lists/dates-and-days-output.mmd)):

```mmd
gantt
  excludes weekends 2024-01-01 saturday
  includes sunday 2024-02-02
```

### weekday と weekend

`weekday` と `weekend` の文は、キーワード、空白 1 つ、日の順に印字します。
間の空白や改行がどれだけ書かれていても同じです。
規則 1 から 3 はそこの改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
曜日は小文字で印字します。
mermaid.js の文書の例は `monday` と `friday` を小文字で書き、
ほかの曜日も同じ形にします。
詳しくは、次の節を参照してください。
[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)

[fixture: weekday-and-weekend/one-space]
[fixture: weekday-and-weekend/day-case-one-form]
[fixture: weekday-and-weekend/other-days-one-form]
[fixture: weekday-and-weekend/day-on-next-line]

行末の空白は落とします。
`inclusiveEndDates` の後も同じです。
Prettier は、行末の空白とタブを落とすので、`weekday` と `weekend` の文や、
`inclusiveEndDates` の後の行末にも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: weekday-and-weekend/trailing-whitespace-dropped]

キーワードと日の間のディレクティブはその位置に残します。

[fixture: weekday-and-weekend/directive-between-keyword-and-day]

入力
([weekday-and-weekend/day-case-one-form-input.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-case-one-form-input.mmd)):

```mmd
gantt
weekday MONDAY
weekend Friday
WEEKDAY Tuesday
```

出力
([weekday-and-weekend/day-case-one-form-output.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-case-one-form-output.mmd)):

```mmd
gantt
  weekday monday
  weekend friday
  weekday tuesday
```

入力
([weekday-and-weekend/day-on-next-line-input.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-on-next-line-input.mmd)):

```mmd
gantt
weekday
monday
weekend

friday
```

出力
([weekday-and-weekend/day-on-next-line-output.mmd](../tests/fixtures/gantt/weekday-and-weekend/day-on-next-line-output.mmd)):

```mmd
gantt
  weekday monday
  weekend friday
```

### キーワードの大文字小文字

キーワード `axisFormat`、`dateFormat`、`excludes`、`section`、`tickInterval`、
`title`、`todayMarker`、`weekday`、`weekend`、`click`、`call`、`href`、
`accTitle`、`accDescr` は、mermaid.js の文書の例が使う大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
mermaid.js はどの大文字小文字でも読み、Db は同じです。
例が書かない `includes` と `inclusiveEndDates` は、文法の綴りで印字します。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形) を参照してください。

[fixture: keyword-case/keywords-one-form]
[fixture: keyword-case/click-keywords-one-form]

ヘッダーの `gantt` は小文字だけが検出され、タスクのタグは `active`、`done`、
`crit`、`milestone`、`vert` の大文字小文字のとおりに読まれるので、
`Done` はタグではなく、書かれたまま保ちます。
`done` に変えると図が変わるためです。
詳しくは
[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)
を参照してください。

[fixture: keyword-case/tags-case-kept]

入力
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/gantt/keyword-case/keywords-one-form-input.mmd)):

```mmd
gantt
DATEFORMAT YYYY
AxisFormat %m
TICKINTERVAL 1week
TodayMarker off
TITLE T
Section S
EXCLUDES weekends
Includes monday
INCLUSIVEENDDATES
WEEKDAY Monday
WEEKEND FRIDAY
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

出力
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/gantt/keyword-case/keywords-one-form-output.mmd)):

```mmd
gantt
  dateFormat YYYY
  axisFormat %m
  tickInterval 1week
  todayMarker off
  title T
  section S
    excludes weekends
    includes monday
    inclusiveEndDates
    weekday monday
    weekend friday
    accTitle: T
    accDescr: d
    accDescr: d
```

### click 文

click 文は、`click`、ID、部分の間に空白 1 つを置いて 1 行に印字します。
空白が多く書かれていたり、タブや改行で書かれていたりしても同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
キーワードの横の隙間を与えます。
`click` とその ID の間は、キーワードとそれが取るものの間として、
空白 1 つです（Prettier は `return  x` を `return x;` と印字します）。
`href` と `call` の両側は、2 つのものの間のキーワードとして、
空白 1 つずつです（Prettier は `a  in   b` を `a in b` と印字します）。

[fixture: click-statements/one-space-between-parts]
[fixture: click-statements/parts-over-lines-joined]

ID の間の `,` は両側の ID に接します。
コンマの後に空白を加えた形は、対象にするどの版も拒否するためです。
空の ID は残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
click 呼び出しの ID のテキストにある空の項目は、除くと図が変わるので残します。
空の ID は、ID が空のタスクを指すこともあります。

[corpus fixture: gantt/db-click-call-ids-empty-id]
[corpus fixture: gantt/db-click-empty-id]

[fixture: click-statements/ids-touch-commas]

部分は書かれた順序のままです。

[fixture: click-statements/part-order-kept]

文の末尾の空白は落とします。
Prettier は、行末の空白とタブを落とすので、click 文の末尾にも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: click-statements/trailing-whitespace-dropped]

文は、ID が指すタスクに依存しません。

[fixture: click-statements/ids-unknown-and-duplicate]

呼び出しの名前は、中の空白と改行も含めて書かれたまま印字します。
（[トークンの間の空白](#トークンの間の空白)を参照）。
`f ()` の名前は `f` と空白です。
クリックはその名前の関数を呼ぶので、`click t1 call fn  ()` は、
`fn` と 2 つの空白を名前とする関数を呼び、
`click t1 call fn()` は `fn` を呼びます。
`click t1 call alpha  beta()` は、`alpha`、2 つの空白、
`beta` を名前とする関数を呼び、
`click t1 call alpha beta()` は `alpha beta`
を名前とする関数を呼びます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
名前の中にディレクティブがあっても同じです。
mermaid.js はディレクティブを取り除き、その両側の空白を残すので、
`click t1 call a  %%{x}%%  b()` は、`a`、4 つの空白、
`b` を名前とする関数を呼び、`click t1 call a %%{x}%% b()` は、`a`、2 つの空白、
`b` を名前とする関数を呼びます。
`click t1 call a  %%{x}%%()` は `a` と 2 つの空白を名前とする関数を呼び、
`click t1 call a %%{x}%%()` は `a` と 1
つの空白を名前とする関数を呼びます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
コメント行の後のように、名前と `(` の間に改行がある場合は、
名前から `(` までの行も書かれたまま残します。
そこの行頭の空白は名前の一部で、行を字下げすると名前が変わるからです。
引数の両端と `,` の前には空白を置かず、後ろに空白を 1 つ置きます。
`f( 1,2 )` は `f(1, 2)` と印字します。
mermaid.js は引用符の外の `,` で引数を分け、各部分の両端の空白を除き、
同じ引数で関数を呼ぶからです。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。
Prettier は、`,` の前に空白を置かず、後ろに空白を 1 つ置きます。
呼び出しの引数の `,` の前後の空白とタブにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
空の部分も、引数の末尾を除いて、前の `,` の後ろの空白を置きます。
`click A call f(x,,y)` は `click A call f(x, , y)`、
`f(x, )` は `f(x,)` になります。
引用符の中の空白は残します。
空の引数は、なくさずに空のまま残します。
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

[fixture: click-statements/call-name-comment-line-kept]
[fixture: click-statements/call-name-kept-arguments-spaced]
[fixture: click-statements/call-name-middle-run-kept]
[fixture: click-statements/call-name-and-argument-tabs-kept]
[fixture: click-statements/call-name-runs-around-directive-kept]
[fixture: click-statements/call-name-run-before-directive-and-parenthesis-kept]
[fixture: click-statements/call-arguments-spaced]
[fixture: click-statements/call-argument-runs-kept]
[fixture: click-statements/call-name-and-argument-tabs-kept]

mermaid.js の行の規則が読むかもしれない引数の間の隙間は、
空白があるかないかを保ちます。
`click t1 call f(style:x,#b;c)` は書かれたまま残します。
`,` の後に空白を置くと、規則が無視する最後の `;` が変わるからです。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。

[fixture: click-statements/call-arguments-line-rule-kept]

リンクの文字列も書かれたままです。

[fixture: click-statements/href-string-kept]

複数行に書かれた文字列と、改行を含む引数は、
書かれたまま印字します（[複数行の値](#複数行の値)を参照）。
引数の先頭と末尾の改行は、そこの空白と一緒につなぎます。
`call f(1,`、改行、`2)` は `call f(1, 2)` と印字します。
mermaid.js は、リンクの文字列の中の改行を、Db の URL に記録します。
行をつなぐとリンクが変わるので、リンクの文字列の中の改行は残します。

[corpus fixture: gantt/gram-click-href-line-feed-inside]

[fixture: click-statements/string-over-lines-kept]

部分の間にコメント行か、行の始めのディレクティブがあると、その改行を保ち、
[複数行の文](#複数行の文)に従って構造部分の続きの列をそろえます。
行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。

[fixture: click-statements/comment-line-between-parts-kept]
[fixture: click-statements/directive-between-parts]

入力
([click-statements/ids-touch-commas-input.mmd](../tests/fixtures/gantt/click-statements/ids-touch-commas-input.mmd)):

```mmd
gantt
a : id1, 1d
b : id2, 1d
click id1,id2 href "u"
click id1,,id2 href "u"
click id1, href "u"
click , href "u"
click   ,id1,   href "u"
```

出力
([click-statements/ids-touch-commas-output.mmd](../tests/fixtures/gantt/click-statements/ids-touch-commas-output.mmd)):

```mmd
gantt
  a : id1, 1d
  b : id2, 1d
  click id1,id2 href "u"
  click id1,,id2 href "u"
  click id1, href "u"
  click , href "u"
  click ,id1, href "u"
```

入力
([click-statements/part-order-kept-input.mmd](../tests/fixtures/gantt/click-statements/part-order-kept-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u" call f()
click id1 call f() href "u"
```

出力
([click-statements/part-order-kept-output.mmd](../tests/fixtures/gantt/click-statements/part-order-kept-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u" call f()
  click id1 call f() href "u"
```

入力
([click-statements/call-name-kept-arguments-spaced-input.mmd](../tests/fixtures/gantt/click-statements/call-name-kept-arguments-spaced-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f ()
click id1 call f( 1, 2 )
click id1 call f(1,2)
click id1 call f(  )
click id1 call   f()
```

出力
([click-statements/call-name-kept-arguments-spaced-output.mmd](../tests/fixtures/gantt/click-statements/call-name-kept-arguments-spaced-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f ()
  click id1 call f(1, 2)
  click id1 call f(1, 2)
  click id1 call f()
  click id1 call f()
```

### アクセシビリティの文

`accTitle` と `accDescr` の `:` はキーワードに接し、後ろに空白 1 つを置きます。
テキストの両端に空白は置きません。
Prettier は `x = {a   :   1}` を `x = { a: 1 };` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
これらのキーのコロンの前に空白を置かず、後ろに空白 1 つを置く形を与えます。
行末の形により、末尾の空白とタブを除きます。

[fixture: accessibility-statements/colon-touches-keyword]
[fixture: accessibility-statements/text-whitespace-dropped]

テキストは `:`、`#`、`;`、`%%` を文字として含みます。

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
`}` の後ろの単独の `%` はブロックの後ろに残します。
`accDescr {d}%c` は `accDescr { d } %c` と印字します。
コロンの形の `accDescr: d%c` は、`%c` を説明の中に持ち、
数える版はどれも SVG に別の説明のテキストを書くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: accessibility-statements/block-text-on-opening-line]
[fixture: accessibility-statements/block-then-percent-kept]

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

`accTitle` の値の中の連なりは、書かれたまま残します。
対象にするどの版も、
ブラウザがツールチップとして表示する title にその連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-statements/title-runs-kept]
[test: gantt accTitle runs beside U+2028, U+2029, and U+00A0]

キーワードとコロンや波括弧の間と、その後のディレクティブはその位置に残し、
波括弧の隣にディレクティブがある 1 行のブロックは、コロンを先に書く形にします。
（[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)）。

[fixture: accessibility-statements/directive-around-colon-and-braces]

入力
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/gantt/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
gantt
accTitle:
T
accDescr:

d
```

出力
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/gantt/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
gantt
  accTitle: T
  accDescr: d
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/gantt/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
gantt
accDescr {
   a
  b
}
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/gantt/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
gantt
  accDescr {
    a
    b
  }
```

### 空の説明ブロック

何も変えない空のブロックは、文の 1 つです。
内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
空白とタブの内側については、
Prettier が `x = { }` を `x = {}` と印字するのと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
すでに空の内側は空のままです。
通常のキーワードと開き括弧の間には空白 1 つを置き、
`accDescr{  }` は `accDescr {}` にします。
Prettier は、
ブロックを開く `{` の前に空白を 1 つ置いて印字する（`class A{}` を `class A {}`
と印字する）ので、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにこの空白を与えます。

[fixture: gantt/empty-description-blocks/touching-comment-body]
[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: gantt Unicode and tab interiors]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/blank-lines-inside]

ディレクティブやコメント行の内容は保ち、
本文の字下げは [アクセシビリティの文](#アクセシビリティの文)に従います。
空行の形は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、これらのコメント行を、
Db が字下げを持たないブロックの中の行として、ブロックの内側に 1 段深く置きます。
説明ブロック内の単独のディレクティブ行は、開始行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この段を与えます。
Prettier が、ブロックの中の行を開始行より 1 段深く印字するためです。
独立した閉じ括弧は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

ヘッダーの後でも、自分の行に置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
空の説明ブロックも、ヘッダーの後を含めて、そのように置きます。

[fixture: empty-description-blocks/after-header]

入力
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/gantt/empty-description-blocks/touching-kept-input.mmd)):

```mmd
gantt
accDescr{}
accDescr {}
accDescr{ }
```

出力
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/gantt/empty-description-blocks/touching-kept-output.mmd)):

```mmd
gantt
  accDescr {}
  accDescr {}
  accDescr {}
```

入力
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/gantt/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
gantt
accDescr {


}
```

出力
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/gantt/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
gantt
  accDescr {}
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、
字句解析器にとって改行が空白である所で 1 行に印字します。
`title`、`section`、設定、`weekday`、`weekend`、`includes`、`excludes`、
`accTitle:`、`accDescr:` の後、click 文の部分の間、
`accTitle` と `accDescr` の `:` の前後が該当し、そこの空行も落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
キーワードとそれが取るものの間に空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するのと同じです。
後の行にあった値は、キーワードの後に空白 1 つで印字します。
取るものの前のキーワードの後の改行と、
`accTitle` や `accDescr` のコロンの前の改行には、規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
ただし、[空白だけのリスト](#リスト)の前の改行は残します。

[fixture: multi-line-statements/value-on-next-line-joined]
[fixture: multi-line-statements/blank-lines-between-keyword-and-day]
[fixture: lists/blank-next-line-includes]
[fixture: lists/blank-next-line-excludes]

click、weekday/weekend、includes/excludes、アクセシビリティの行の文では、
注釈類の改行を保ちます。
ただし、
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
のとおりにつなぐ改行は残しません。
後続の構造部分と、その前の独立したコメント行や指令行は、section の下でも、
その文より 1 段深くそろえます。
空白だけのリストの前にあるコメント行と指令行は、
[リスト](#リスト)で述べる段に置きます。
各隙間の最初の行の末尾と指令の内部全体は保ち、引用符付き文字列、呼び出し名、
引数はひとまとまりのままです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: multi-line-statements/structural-trivia-continuations]
[fixture: click-statements/trivia-continuation-under-section]
[fixture: click-statements/blank-before-a-comment-line-in-spaced-arguments-kept]

`dateFormat` と `axisFormat` の値がキーワードより後の行にあり、
コメント行を挟む場合のように改行が残るときは、その行と前のコメント行を、
accTitle の行と同じく 1 段深く印字します。
字下げは値の先頭の空白で、
描画には現れません（詳しくは
[確かめ方と、Db を変える整形](./printed-form.ja.md#確かめ方とdb-を変える整形)
を参照）。
値は、前に書かれた空白を除いて印字します。
行がどう書かれていても、字下げが同じになるようにするためです。
値がディレクティブで始まる場合も同じです。
値の行が、U+00A0 やフォームフィードのような、
空白とタブ以外の空白文字で始まる場合は、行を書かれたままにします。
その行の字下げを決める規則がないためです。
section の名前の行も同じです。
宣言された `white-space` が届くか、
ここで読まない設定を通じて届くかもしれない axisFormat は、
字下げが描画に現れるので、行を書かれたままにします。
空白だけの値も、字下げするテキストがないので、書かれたままにします。
`D` の dateFormat も行を書かれたままにします。
前に空白があると別の形式として読み、11.17.2 以降では別の軸を描くからです。

[fixture: multi-line-statements/date-format-after-comment-line-indented]
[fixture: multi-line-statements/axis-format-after-comment-line-indented]
[fixture: multi-line-statements/axis-format-after-comment-line-white-space-kept]
[fixture: multi-line-statements/date-format-d-after-comment-line-kept]
[test: keeps a date format that starts with a no-break space]
[test: keeps a date format that starts with a form feed]
[test: keeps a Gantt section name that starts with a no-break space]

キーワードと値の間にコメント行がある `todayMarker` の文も、書かれたままにし、
値を 1 段内側に置きません。
前に空白があると、`off` は今日の印を消さなくなるからです。

[fixture: multi-line-statements/today-marker-after-comment-line-kept]

section の名前は [タイトルとセクション](#タイトルとセクション)
のとおりに印字し、タスクは複数行の注釈類を含む配置を元のまま保ちます。
ただし、下に述べるコメント行の列は変わります。
title は [タイトルとセクション](#タイトルとセクション)のとおりに印字します。
click 文などの注釈類行を整形する文では、改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。
click 文では、この改行がリンク先を保ちます。
`click style`、改行、`href "x:#y;#z"` は、task `style` を、
`#y;` が符号化されたままのテキストにリンクします。
同じ文を 1 行にすると、`x:#y#z` にリンクします。
対象にする版はどれも同じです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
最終行の別の文にある `;` も、同じ判定をします。
物理行を結ぶコメント領域も、結んだ行で後ろに本文が続くときは、
元の配置を保ちます。
リスト区切りの U+FEFF も、元の配置を保ちます。
物理行を結ぶコメント領域では、mermaid.js は、`accDescr`、U+2028、`%% c`、改行、
`{ D }` を受理しますが、U+2028 を空白 1 つに替えると拒否します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/semicolon-joining-changes-kept]
[fixture: multi-line-statements/semicolon-joining-changes-link-kept]
[fixture: multi-line-statements/comment-line-inside-indented]
[fixture: multi-line-statements/directive-inside-kept]
[test: gantt keeps a comment region before a description opener]

書かれたままにする文の中で、コメントとディレクティブだけの行は、
ほかのものを持つ次の行か、文の最後の行と同じ列に置きます。
`;` のために書かれたまま残る文でも同じです。
ディレクティブの 2 行目からは、
[ディレクティブ](#ディレクティブ)のとおりに印字します。
その最後の行でディレクティブの後に値が続くときは、
ディレクティブが始まる行の桁を変えません。
その行頭の空白は値の一部だからです。
mermaid.js はそのような行を前の空白ごと取り除きますが、
値の前の空白は値の一部として残るので、値の列は変えず、
[規則 1](./printed-form.ja.md#1-記号の横の空白) がその行を次の行の段に置きます。
Prettier が YAML のキーと値の間のコメント行を、値の段に印字するのと同じです。

[fixture: multi-line-statements/comment-line-at-value-column]
[fixture: multi-line-statements/comment-after-a-directive-at-value-column]
[fixture: multi-line-statements/directive-line-between-comment-lines-at-value-column]
[fixture: multi-line-statements/comment-line-before-a-directive-with-a-semicolon-at-its-column]
[fixture: multi-line-statements/directive-over-lines-before-a-value-at-its-column]
[fixture: multi-line-statements/directive-over-lines-before-a-value-on-its-last-line-at-its-column]
[fixture: multi-line-statements/comment-line-beside-a-kept-semicolon]
[fixture: multi-line-statements/comment-lines-before-a-later-value]
[test: gantt puts a comment line after a form feed at the column of the value]

`tickInterval` の値がコメント行の後の行にあるときは、
値の前の半角空白とタブを書かれたまま残します。
`weekday` の値のように 1 段内側には置きません。
`tickInterval` は全体で 1 つとして読まれ、1 段内側に置くと値の前に付く空白で、
目盛りの線が既定のものになるからです（[設定](#設定)を参照）。

[fixture: multi-line-statements/tick-interval-comment-continuation-kept]
[fixture: multi-line-statements/tick-interval-indented-comment-continuation-kept]
[test: gantt keeps a comment region between a tickInterval and its value]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/semicolon-inside-joined]

入力
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/gantt/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
gantt
title
T
section
S
dateFormat
YYYY
weekday
monday
excludes
weekends
```

出力
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/gantt/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
gantt
  title T
  section S
    dateFormat YYYY
    weekday monday
    excludes weekends
```

入力
([multi-line-statements/comment-line-inside-indented-input.mmd](../tests/fixtures/gantt/multi-line-statements/comment-line-inside-indented-input.mmd)):

```mmd
gantt
title
%% c
T
weekday
%% c
monday
```

出力
([multi-line-statements/comment-line-inside-indented-output.mmd](../tests/fixtures/gantt/multi-line-statements/comment-line-inside-indented-output.mmd)):

```mmd
gantt
  title
    %% c
    T
  weekday
    %% c
    monday
```

### 複数行の値

呼び出しの名前と、引数の 1 つ 1 つと、リンクの文字列は、値の一部なので、
中の改行と空白も含めて書かれたまま残します。
引数の先頭と末尾の改行は値の一部ではないので、
つなぎます（[click 文](#click-文)を参照）。
説明本文の行は、
[アクセシビリティの文](#アクセシビリティの文)に従って `{` のある行より 1
段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
説明の内側の行の末尾の空白とタブは落とします。
詳しくは、
それらが残る所も述べる
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
を参照してください。

[fixture: multi-line-values/call-arguments-kept]
[fixture: multi-line-values/call-name-kept]
[fixture: multi-line-values/href-string-kept]
[fixture: multi-line-values/call-arguments-over-lines-joined]
[fixture: multi-line-values/description-block-lines-kept]
[fixture: multi-line-values/description-line-trailing-spaces-kept]

そのような文字列の中のコメント行は、文字列の一部です。

[fixture: multi-line-values/comment-line-inside-string-kept]

入力
([multi-line-values/call-arguments-kept-input.mmd](../tests/fixtures/gantt/multi-line-values/call-arguments-kept-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f(1
  2)
```

出力
([multi-line-values/call-arguments-kept-output.mmd](../tests/fixtures/gantt/multi-line-values/call-arguments-kept-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f(1
  2)
```

入力
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/gantt/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
gantt
accDescr {
  a
    b
}
```

出力
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/gantt/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
gantt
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

[test: accessibility blocks: gantt runs before an ignored semicolon that text follows]
[test: accessibility blocks: gantt runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: gantt runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: gantt no-break space before a comment line stays]
[test: accessibility blocks: gantt no-break space before a directive line after text stays]
[test: accessibility blocks: gantt no-break space in a block printed with the colon is left out]
[test: accessibility blocks: gantt no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/description-line-trailing-spaces-kept]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: gantt no-break-space-at-line-ends]
[test: accessibility blocks: gantt no-break-space-before-brace-one-space]
[test: accessibility blocks: gantt line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: gantt line-separator-after-the-opening-brace]
[test: accessibility blocks: gantt whitespace-before-line-separators-kept]
[test: accessibility blocks: gantt whitespace-at-the-end-of-the-text]
[test: accessibility blocks: gantt line joined by a comment line keeps its spaces]
[test: accessibility blocks: gantt line joined by a comment line before the brace]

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
[fixture: multi-line-values/blank-lines-at-the-end-dropped]

### トークンの間の空白

引数が空白だけの呼び出しの括弧は互いに接します。
括弧の内側の空白とタブについて、空白を置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます（Prettier は `f( )` を
`f();` と印字します）。
そのため `f(    )` は `f()` になります。
mermaid.js はどちらも同じ呼び出しとして読みます。
括弧の間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおり、
両側の括弧に接します。
括弧の間に改行があっても同じで、そこにあるコメント行は文より 1 段深く置き、
その下の `)` は文の段に置きます。
Prettier は `f(\n)` の空の括弧を `f()` のように詰め、
括弧の中の `//` コメントはその行に残すので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの形を与えます。

[fixture: whitespace-between-tokens/blank-arguments]
[fixture: click-statements/callback-blank-parentheses-touch]
[fixture: click-statements/callback-blank-parentheses-lines]

括弧の間の U+2028 と U+2029 は、空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 between the parentheses of a blank Gantt callback]
[test: U+2029 between the parentheses of a blank Gantt callback]

呼び出しの 2 つの引数の間か括弧の横にあるコメント行と、
行を 1 つ占めるディレクティブは、文より 1 段深く置き、
その後で行頭に来る `)` は文の段に置きます。
コメントかディレクティブが引数の内側にあるか、
同じ行にほかのテキストがある引数は、`)` まで書かれたまま印字します。
つないだ行の別の `;` を行の規則が無視するようになる複数行の引数も、
書かれたままにします。
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
の一覧の場合で書かれたままにする引数でも、
2 つの引数の間のコメント行やディレクティブの行と、
その次の行は 1 段深く置きます。

[fixture: click-statements/callback-args-comment-line-indented]
[fixture: click-statements/call-arguments-comment-lines]
[fixture: click-statements/call-arguments-over-lines]
[fixture: click-statements/call-arguments-over-lines-line-rule-kept]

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

[test: gantt: U+2028 after the opening brace of a description block]

[test: gantt: U+2029 after the opening brace of a description block]

[test: gantt: a no-break space beside the braces of a description block]

[test: gantt: a tab beside the braces of a description block]

ヘッダーの行末の空白は落とします。
Prettier は、行末に空白とタブを置かずに印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この空白とタブを落とす形を与えます。
[radar](./radar.ja.md#trailing-whitespace) と
[architecture](./architecture.ja.md#trailing-whitespace)も、
ヘッダーの後ろの空白を落とします。

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

値は整形しません（[タスクのデータ](#タスクのデータ)、[設定](#設定)、
[タイトルとセクション](#タイトルとセクション)を参照）。

入力
([whitespace-between-tokens/blank-arguments-input.mmd](../tests/fixtures/gantt/whitespace-between-tokens/blank-arguments-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 call f(    )
click id1 call f()
```

出力
([whitespace-between-tokens/blank-arguments-output.mmd](../tests/fixtures/gantt/whitespace-between-tokens/blank-arguments-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 call f()
  click id1 call f()
```

### コメント

コメントは、単位が始まる所の `%%` か `%` で始まり、行末まで続きます。
単独の行のコメントは次の文と同じ段に置き、テキストと印は書かれたまま残します。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
コメントの印 `%` は書かれたまま印字します。

[fixture: comments/lines-at-statement-level]
[fixture: comments/directive-before-comment-line] [fixture: comments/text-kept]
[fixture: comments/single-percent-kept] [fixture: comments/bare-percent-lines]

コメント行は、その次の文と同じ段に置きます。
`section` の前のコメントは `section` の段、タスクの前のコメントはタスクの段、
テキストの末尾のコメントは最後の文の段です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。

[fixture: comments/levels-around-sections]
[fixture: directives/levels-around-sections]
[fixture: lists/blank-next-line-after-comment]
[fixture: lists/blank-next-line-after-empty-lines-and-comment]

書かれたまま残る行の中のコメント行とディレクティブの行は、書かれた桁のままです。
そういう行は、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
と[リスト](#リスト)で述べます。

[test: a blank Gantt list between a comment and the next statement]
[test: a gantt directive line in a joined line]

ヘッダーより前のコメント行は 1 桁目に置き、テキストの末尾のコメント行は、
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
改行を足して自分の行に残します。

[fixture: comments/before-header] [fixture: comments/last-in-body]

`%%{` で始まりディレクティブでないコメント行は、段によらず、
空白 1 文字（`useTabs` ならタブ 1 つ）の後に置きます。
そのような行の直前にある、印が `%` のコメント行も同じです。
mermaid.js は、その `%%{` を、前の空白が 1 文字か、
改行の後に 1 文字のときだけ読み、それより多いときや、
空行の後で空白がないときは拒否します（既知の差異 `percent-brace-after-unit`）。
また、テキストを読む前にディレクティブを取り除くので、
ディレクティブだけの行の空白も `%%{` の前の空白に数えます。
そのため、その前のディレクティブだけの行は、間に空行があってもなくても、
1 桁目に置き、`%%{` 自体の行では、その前のディレクティブと、
その間の空白も数えて、コメントの前の空白が全体で 1 文字になるようにします。
間に空白がなければ、行頭に空白 1 つ（`useTabs` ならタブ 1 つ）を置きます。
また、印が `%` のコメントが直接に読まれると、後ろの改行を取るので、
その後ろの `%%{` も直接に読まれます（既知の差異 `comment-takes-line-break`）。

[fixture: comments/percent-brace-line-after-one-whitespace]
[fixture: comments/percent-brace-line-after-blank-line]
[fixture: comments/percent-brace-line-under-a-section]
[fixture: comments/percent-brace-line-with-tabs]
[fixture: comments/percent-brace-line-at-the-end]
[fixture: comments/percent-comment-then-percent-brace-line]
[fixture: comments/percent-comment-line-not-before-percent-brace]
[fixture: comments/percent-brace-line-after-directive-line]
[fixture: comments/percent-brace-line-after-directive-line-at-the-start]
[fixture: comments/percent-brace-line-after-two-directive-lines-under-a-section]
[fixture: comments/percent-brace-line-after-directive-over-lines]
[fixture: comments/percent-brace-line-after-directive-and-blank-lines]
[fixture: comments/percent-brace-line-after-comment-and-directive-lines]
[fixture: comments/percent-brace-line-after-directive-on-its-line]
[fixture: comments/percent-brace-line-after-directive-touching]
[fixture: comments/percent-brace-line-after-directive-with-tabs]

印を構成する文字の間のディレクティブは、`%%{` を認識する前に取り除きます。
ディレクティブを書かれたまま残し、同じ 1 文字の字下げを適用します。

[fixture: comments/directive-in-percent-brace-marker]

文やヘッダーの後ろのコメントは、その行に残します。
空白が書かれていれば空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
前のものに接するコメントの前にも空白 1 つを置きます。
ただし、指令に接する `%%{` は接したまま残します。
前に空白を置くと mermaid.js が拒否するためです。

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/after-keyword-statement]
[fixture: comments/after-keyword-statement-glued] [fixture: comments/after-day]
[fixture: comments/after-description-block] [fixture: comments/after-click]
[fixture: comments/after-directive-kept]
[fixture: comments/after-statement-under-a-section]
[fixture: comments/then-statement-on-next-line]
[fixture: lists/blank-next-line-after-directive-and-comment]

そのような文の次の文は、次の行に置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。

ヘッダー、`inclusiveEndDates`、`weekday` と `weekend` の文、`click` の文、
波括弧を残す説明ブロックの `}` に接したディレクティブは、
ディレクティブでない `%%{` が空白をはさんで後に続く所では、接したままにします。
`%%{` が同じ行にあっても、間にディレクティブ、コメント行、
空行だけがある後の行にあっても同じです。
これらの後では空白を受け取る値がないので、
mermaid.js は置いた空白を後に続く空白とまとめて読み、
その後の `%%{` を拒否します。
そのため `gantt%%{x}%% %%{!y}%%` は書かれたまま印字します。

[fixture: comments/percent-brace-apart-after-directive-on-header]
[fixture: comments/percent-brace-apart-after-directive-on-keyword]
[fixture: comments/percent-brace-apart-after-directive-on-weekday]
[fixture: comments/percent-brace-apart-after-directive-on-weekend]
[fixture: comments/percent-brace-apart-after-directive-on-click-href]
[fixture: comments/percent-brace-apart-after-directive-on-click-call]
[fixture: comments/percent-brace-apart-after-directive-on-empty-block]
[fixture: comments/percent-brace-apart-after-directive-on-block-of-lines]
[fixture: comments/percent-brace-apart-after-two-directives]
[fixture: comments/percent-brace-on-line-after-header-directive]
[fixture: comments/percent-brace-after-comment-line-after-header-directive]
[fixture: comments/percent-brace-after-empty-line-after-header-directive]

ほかの所では、どの行の終わりとも同じく、ディレクティブの前に空白を置きます。
`excludes weekends%%{x}%%` のように値の後では、値がその空白を受け取ります。
`%%` だけの行の前でも同じで、mermaid.js はこの行を取り除かないので、
空白の並びがそこで切れます。
`%%` と空白だけの行は、この行として印字します。

[fixture: comments/percent-brace-spaced-after-directive-on-value]
[fixture: comments/percent-brace-spaced-on-line-after-value]
[fixture: comments/percent-brace-spaced-on-line-after-block-printed-as-line]
[fixture: comments/percent-brace-spaced-before-bare-percents]
[fixture: comments/percent-brace-spaced-before-percents-and-a-space]

タイトル、セクション、設定、タスクのデータ、
アクセシビリティのテキストの中の `%%` は、コメントではなくテキストの文字で、
テキストと一緒に残します。

[fixture: comments/percent-in-values-kept]

入力
([comments/single-percent-kept-input.mmd](../tests/fixtures/gantt/comments/single-percent-kept-input.mmd)):

```mmd
gantt
% c
   %x
inclusiveEndDates
```

出力
([comments/single-percent-kept-output.mmd](../tests/fixtures/gantt/comments/single-percent-kept-output.mmd)):

```mmd
gantt
  % c
  %x
  inclusiveEndDates
```

入力
([comments/after-day-input.mmd](../tests/fixtures/gantt/comments/after-day-input.mmd)):

```mmd
gantt
weekday monday%c
weekend   friday   % d
```

出力
([comments/after-day-output.mmd](../tests/fixtures/gantt/comments/after-day-output.mmd)):

```mmd
gantt
  weekday monday %c
  weekend friday % d
```

入力
([comments/after-click-input.mmd](../tests/fixtures/gantt/comments/after-click-input.mmd)):

```mmd
gantt
a : id1, 1d
click id1 href "u"%% c
click id1 call f()  %% d
```

出力
([comments/after-click-output.mmd](../tests/fixtures/gantt/comments/after-click-output.mmd)):

```mmd
gantt
  a : id1, 1d
  click id1 href "u" %% c
  click id1 call f() %% d
```

### ディレクティブ

単独の行のディレクティブは周りの文と同じ段に置きます。
ただし、書かれたまま残る行の中では動かしません（[コメント](#コメント)を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、[flowchart](./flowchart.ja.md#ディレクティブ) と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
`section`、`todayMarker off`、空白とタブだけの `todayMarker`、
`tickInterval` の行以外では、行の最後の単位の後ろのディレクティブは、
その単位に接している場合も、前に空白 1 つを置いて印字し、
最後のディレクティブの後の空白とタブは除きます。
`weekday monday   %%{x}%%  ` は `weekday monday %%{x}%%` と、
`axisFormat %d%%{x}%%` は `axisFormat %d %%{x}%%` と印字します。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、その形を与えます。
`section` の行、`tickInterval` の行、
値が `off` か空白とタブだけの `todayMarker` の行は、
ディレクティブの前後の空白とタブを書かれたまま残します。
`section S   %%{x}%%  ` はそのままです。
名前が空白で終わるセクションは、空白のない同じ名前のセクションとは別に描かれ、
空白が付いた `tickInterval 1week` は既定の目盛りを描き、
空白が付いた `todayMarker off` は今日の線を描くからです。
詳しくは[タイトルとセクション](#タイトルとセクション)と、
[設定](#設定)を参照してください。
行にテキストのないキーワードは、
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
が改行を残さないかぎり、ディレクティブの後に次の行をつなぎます。
`dateFormat` の `D` では、接したディレクティブは接したままにします。
詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照してください。

[fixture: directives/line-end-touching-spaced]
[fixture: directives/line-end-date-format-d-touching-kept]
[fixture: directives/keyword-before-next-line-joined]

[fixture: directives/after-statement-blanks-dropped]
[fixture: directives/line-end-section-run-kept]
[fixture: directives/line-end-tick-interval-run-kept]
[fixture: directives/line-end-today-marker-run-kept]
[fixture: directives/line-end-today-marker-other-value-run-dropped]

[fixture: directives/kept] [fixture: directives/before-header]
[fixture: directives/after-header-on-same-line]
[fixture: directives/after-header-touching-spaced]
[fixture: directives/whitespace-on-both-sides-collapsed]
[fixture: directives/touching-one-side]
[fixture: directives/after-statement-at-end-of-line]
[fixture: directives/statement-after-directive-line]
[fixture: lists/blank-next-line-after-directive-line]

ヘッダーの行に残る `title` や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-header-line-title-spaced]
[fixture: directives/before-header-line-description-block-tab-spaced]

元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
ヘッダーや `}` に接していても、独立した行に置きます。
`gantt%%{wrap}%% dateFormat YYYY-MM-DD` は、`gantt`、`%%{wrap}%%`、
`dateFormat YYYY-MM-DD` の 3 行に印字します。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
整形が分ける隙間のほかのディレクティブ（閉じていないものなど）は、
次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。

[fixture: gantt/directives/split-directive-gap]

[fixture: gantt/directives/split-directive-gap-before-empty-description]
[fixture: gantt/directives/split-unclosed-directive-gap]

文の単位の間の指令は元の隙間に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
構造部分の続きの列は[複数行の文](#複数行の文)に従います。
値の中の指令は、そのテキストの一部です。

[fixture: directives/between-units]
[fixture: directives/between-task-parts-kept]
[fixture: directives/inside-values-kept] [fixture: directives/over-lines-kept]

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
[test: Gantt: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: Gantt: U+2029 after the free-text argument of a directive that is not closed, before two lines]

入力
([directives/kept-input.mmd](../tests/fixtures/gantt/directives/kept-input.mmd)):

```mmd
gantt
%%{init: {}}%%
   %%{init: {}}%%
title T
   %%{init: {}}%%
```

出力
([directives/kept-output.mmd](../tests/fixtures/gantt/directives/kept-output.mmd)):

```mmd
gantt
  %%{init: {}}%%
  %%{init: {}}%%
  title T
  %%{init: {}}%%
```

入力
([directives/touching-one-side-input.mmd](../tests/fixtures/gantt/directives/touching-one-side-input.mmd)):

```mmd
gantt
weekday monday %%{init: {}}%%
title%%{init: {}}%% T
```

出力
([directives/touching-one-side-output.mmd](../tests/fixtures/gantt/directives/touching-one-side-output.mmd)):

```mmd
gantt
  weekday monday %%{init: {}}%%
  title %%{init: {}}%% T
```

入力
([directives/between-units-input.mmd](../tests/fixtures/gantt/directives/between-units-input.mmd)):

```mmd
gantt
weekday  %%{init: {}}%%  monday
a : id1, 1d
click %%{init: {}}%%id1 href "u"
click id1 call f%%{init: {}}%%()
```

出力
([directives/between-units-output.mmd](../tests/fixtures/gantt/directives/between-units-output.mmd)):

```mmd
gantt
  weekday %%{init: {}}%% monday
  a : id1, 1d
  click %%{init: {}}%% id1 href "u"
  click id1 call f%%{init: {}}%%()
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

フロントマターとヘッダーの間のコメント行は残します。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/gantt/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
gantt
title T
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/gantt/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
gantt
  title T
```

入力
([frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd](../tests/fixtures/gantt/frontmatter-yaml/comment-after-frontmatter-before-header-input.mmd)):

```mmd
---
title: T
---
%% c
gantt
title T
```

出力
([frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd](../tests/fixtures/gantt/frontmatter-yaml/comment-after-frontmatter-before-header-output.mmd)):

```mmd
---
title: T
---
%% c
gantt
  title T
```

### 行区切り文字

U+2028 と U+2029 は、Gantt 図の単位の間の空白であり、
テキストの文字でもあります。
文の間では、どの空白とも同じ改行として扱い、文はそれぞれの行に移ります。
この文字が文を区切る所では、
[flowchart](./flowchart.ja.md#1-行に-1-文) が各文をそれぞれの行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
各文にそれぞれの行を与えます。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)のように文が 1 行に残る所では、
2 つの文の間の隙間を空白 1 つとして印字し、
空白にすると行の規則が無視する `;` が変わる所と、ディレクティブを含む所では、
書かれたまま残します。
書かれたまま印字する行では、隙間もそのまま残します。
`accDescr {style:#x;}` の後に U+2028 と `section s` が続く行は、
書かれたまま残ります。
U+2028 か U+2029 の後のコメント行は、その行を次の行とつなぐことがあり、
その行は書かれたまま残します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: gantt: U+2028 between statements on lines of their own]
[test: gantt: U+2028 between statements of a line that holds a `;`]
[test: gantt: U+2028 between statements where a space would change the ignored `;`]
[test: gantt: U+2028 between statements after a directive on a line that holds a `;`]
[test: gantt: U+2028 between statements of a line that a comment line joins to the next]
[test: gantt: U+2028 between statements of a line printed as written]
[test: gantt: U+2029 between statements of a line that holds a `;`]

文の中で、これを含む間隔は、[行区切り](./sequence.ja.md#行区切り)が、
空白とタブと同じに印字する所を除いて、書かれたまま印字し、説明、タイトル、
セクション名、アクセシビリティのテキストの中のものも書かれたまま残します。
例は文字列で書かれていて、`\u2028` は U+2028、`\n` は改行です。

[test: U+2028 between the header and a statement]
[test: U+2028 between two statements]
[test: U+2028 and whitespace at the end of a statement]
[test: U+2028 inside a task description]
[test: U+2028 before the colon of a task]
[test: U+2028 between the items of task data]
[test: U+2028 after a title keyword] [test: U+2029 inside a title]
[test: U+2028 between the items of a list]
[test: U+2028 between weekday and its day]
[test: U+2028 after the colon of accTitle]
[test: U+2028 between a click id and its part]

タイトルと軸の書式の末尾では、
U+2028 と U+2029 は空白やタブではなくテキストの文字なので、
その後の空白はテキスト末尾のほかの空白とタブと一緒に除き、前の空白は残します。
末尾の U+2028 や U+2029 の後の空白とタブは、
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
に従って除いても、図が変わらないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、行末から落とす形を与えます。
Gantt 図の `title` と軸の書式の末尾の U+2028 は、書かれたまま残します。
U+2028 を空白に置き換えても、消しても、
対象にするどの版でも描画が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
タイトルと軸の書式の末尾の U+2028 や U+2029 の前の空白 1 つは、
除くと図が変わるので残します。

日付書式の行がそこで終わるとき、末尾の U+2028 と U+2029 は、
周りの空白とタブと一緒に除きます。
除いても図は同じに描かれ、読み手にはその文字が見えないので、
[ないほうが読みやすい行になります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
行の後ろにコメントや別の文が続くときは残します。
ただし、後に文もディレクティブもないコメント行の前では除き、
コメント行は単独の行に移します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
`#` で始まるタスクはこの「別の文」に当たりません。
そのタスクは[次の行に移る](#1-行に-1-文)ので、日付書式の行はその前で終わります。
ただし、`;` や、空白だけのタスクのデータなどのために行が書かれたまま残るときは、
この限りではありません。
行を終えるディレクティブは、日付書式の後ろに空白 1 つで残します。
日付書式が `D` のときも、後ろに空白があると別の読みになるので、残します。
日付書式として空白とディレクティブしか書かれていないときも残します。
除くと、mermaid.js が次の行を日付書式として読むからです。
ただし、そのようなコメント行の前で 2 つ目の空白かタブがあるときは除きます。
mermaid.js がその空白を日付書式として読むからです。

[test: U+2028 and spaces at the end of a title]
[test: U+2029 and spaces at the end of a date format]
[test: Gantt: a U+2028 at the end of the title]
[test: Gantt: a U+2028 at the end of the axis format]
[test: Gantt: U+2028 alone as the date format]
[test: Gantt: U+2028 alone as the date format before a task]
[test: Gantt: a directive and U+2028 alone as the date format]
[test: Gantt: U+2028 before a directive that ends the date format]
[test: Gantt: U+2028 before two directives that end the date format]
[test: Gantt: U+2028 after a directive that ends the date format]
[test: Gantt: a U+2028 at the end of the date format D]
[test: Gantt: U+2028 after a directive that touches the date format]
[test: Gantt: U+2028 between two directives after the date format]
[test: Gantt: U+2028 before a task at a hash after the date format]
[test: Gantt: U+2029 before a task at a hash after the date format]
[test: Gantt: U+2028, a directive, and a task at a hash after the date format]
[test: Gantt: U+2028 before a task at a hash on a line that keeps its semicolon]
[test: Gantt: U+2028 before a task at a hash whose data is whitespace only]
[test: Gantt: U+2028 before a task at a hash on a line that a comment joins]
[test: Gantt: U+2028, a directive over two lines, and a task at a hash]
[test: Gantt: U+2028, an unclosed directive, and a task at a hash]

mermaid.js は `%` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字します。
ディレクティブとコメントの間は、接して書かれていても空白 1 つにします。
Prettier は `/*x*/  // c` を `/*x*/ // c` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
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

[test: gantt: a percent comment line, U+2028, a directive, two spaces, and a comment at the end of the text]
[test: gantt: a percent comment line, U+2028, a directive, two spaces, and a comment]
[test: gantt: a percent comment line, U+2028, a directive touching a comment]
[test: gantt: a percent comment line, U+2028, a directive, a tab, and a comment]
[test: gantt: a percent comment line, U+2029, a directive, two spaces, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, a no-break space, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+3000, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, a form feed, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, a vertical tab, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+FEFF, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2002, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, two no-break spaces, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, a space and a no-break space, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2000, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2001, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2003, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2004, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2005, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2006, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2007, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2008, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+2009, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+200A, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+1680, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+202F, and a comment]
[test: gantt: a percent comment line, U+2028, a directive, U+205F, and a comment]

### 空白の文字

U+00A0 と U+FEFF は、字句解析器にとって単位の間の空白であり、
テキストの文字でもあります。
字句解析器が空白 1 文字を読む所（キーワードの後の区切りなど）には、
空白 1 つを置きます。
ただし、空白だけのリストと、U+FEFF があるため書かれたまま残すリストの前では、
書かれた文字を残します（[リスト](#リスト)を参照）。
タスクのデータの項目の周りでは空白と同じに落とし、
タスクのコロンの前では説明が保ち、
リストでは項目の間の U+FEFF を書かれたまま残します（[リスト](#リスト)を参照）。
例は文字列で書かれていて、`\u00a0` は U+00A0、`\ufeff` は U+FEFF です。

[test: U+00A0 after a title keyword] [test: U+00A0 between weekday and its day]
[test: U+00A0 between two statements] [test: U+00A0 around an item of task data]
[test: U+00A0 between the items of task data]
[test: U+00A0 before the colon of a task]
[test: U+00A0 between the items of a list] [test: U+FEFF before a task]
[test: U+FEFF between the items of a list]
[test: U+00A0 before a list of whitespace only]
