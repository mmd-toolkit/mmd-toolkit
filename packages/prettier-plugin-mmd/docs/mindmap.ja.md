# mindmap の整形規則

英語版: [mindmap.md](./mindmap.md)

prettier-plugin-mmd が mindmap をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
ER 図または Gantt 図と同じ規則はそう書き、理由はそれらの規則にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

空白の設定の1段は `tabWidth: 0` でも1文字以上にします。
`useTabs` はタブのままです。
段の文字がないと、ノードが根と同じ桁に立ち、
対象にするどの版もそのテキストを拒否します（根は 1 つしかありえません）。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
根にはこの設定の段を使います。
自身も兄弟も下にノードを持たないノードは、親より 1 段深く置きます。
ほかのノードは、根との書かれた文字数の差を保ちます。

[fixture: mindmap/indentation/tab-width-0]
[fixture: mindmap/indentation/tab-width-0-kept]
[fixture: mindmap/indentation/tab-width-0-leading-directive]
[fixture: mindmap/indentation/tab-width-0-use-tabs]

あるノードのどの子も下にノードを持たないとき、印字はその子たちを、
ノードより 1 段深く置きます。
子への線の太さは、子ではなくそのノードの字下げで決まります。
mermaid.js の
[`generateEdges`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/mindmap/mindmapDb.ts#L310-L346)
がそうします。
対象の全版は、2 つの形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
そこで、ブロックの中の行と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が 1 段を与えます。
子は全部まとめて動かします。
1 つだけ動かすと、次のノードの親が変わりうるからです。
ディレクティブで始まる行の子が 1 つでもあれば、どの子も幅を保ちます。
その字下げは、ディレクティブの後の空白も数えるためです。

[fixture: indentation/leaf-children-at-one-level]
[fixture: indentation/leaf-beside-a-directive-kept] [test:
mindmap: a child of a root after a directive, on a line of its own after U+2028]

ほかの段の幅は、書かれたまま残します。
子を持つノードより上の段の幅を変えると、
数える版のうちいくつかは違う絵を描きます。
そのノードから子への線を、そのノードの字下げで決まる太さで描くためです。
どの版かは、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

[fixture: indentation/step-widths-kept]
[fixture: indentation/tree-from-the-indentation]
[fixture: indentation/siblings-after-deeper-nodes]

根の字下げは Db に入りません。
根は、どの図種の文とも同じく、ヘッダーより 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、根の段を与えます。
ヘッダーは閉じる行のないブロックを開き、その中の行は 1 段深く立ちます。
Prettier がブロックの中の行を印字する形です。
段の幅を残すノードは、根より書かれた文字数だけ深く置くので、
level は変わりません。
それ以上に、入力に書かれた字下げは残しません。

[fixture: indentation/root-shifted-to-one-level]
[fixture: indentation/root-at-the-first-column]
[fixture: indentation/written-indentation-dropped]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。

[fixture: indentation/tab-width-4]

ノードの前の空白文字は、タブ、U+00A0、U+3000 も含め、どれも字下げの 1 文字で、
数だけが意味を持ちます。
印字は、字下げの文字をオプションの文字（空白、`useTabs` ならタブ）にし、
幅を保つ段では文字数も変えません。
`useTabs` では、そのような n 文字の段は n 個のタブになります。
これで、1 行の字下げが、オプションの指定する 1 種類の文字になります。
行の始めの閉じたディレクティブの後ろの空白と、
2 つのディレクティブの間にそれだけで立つ空白は別で、`useTabs` でも空白です。
詳しくは [ディレクティブ](#ディレクティブ) を参照してください。

[fixture: indentation/use-tabs] [fixture: indentation/characters-replaced]

入力
([indentation/step-widths-kept-input.mmd](../tests/fixtures/mindmap/indentation/step-widths-kept-input.mmd)):

```mmd
mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
            Creative techniques
            Strategic planning
            Argument mapping
    Tools
      Pen and paper
      Mermaid
```

出力
([indentation/step-widths-kept-output.mmd](../tests/fixtures/mindmap/indentation/step-widths-kept-output.mmd)):

```mmd
mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
          Creative techniques
          Strategic planning
          Argument mapping
    Tools
      Pen and paper
      Mermaid
```

入力
([indentation/root-shifted-to-one-level-input.mmd](../tests/fixtures/mindmap/indentation/root-shifted-to-one-level-input.mmd)):

```mmd
mindmap
      root((mindmap))
          Origins
             Long history
          Research
```

出力
([indentation/root-shifted-to-one-level-output.mmd](../tests/fixtures/mindmap/indentation/root-shifted-to-one-level-output.mmd)):

```mmd
mindmap
  root((mindmap))
      Origins
        Long history
      Research
```

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/mindmap/indentation/tab-width-4-input.mmd)):

```mmd
mindmap
  root
    a
      b
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/mindmap/indentation/tab-width-4-output.mmd)):

```mmd
mindmap
    root
      a
          b
```

### ヘッダーの行の根

最初のノードである根は、ヘッダーと同じ行に書けます。
その字下げは、ヘッダーの後ろの空白の文字数で、`mindmap((x))` では 0 です。
根は自分の行に、ヘッダーより 1 段深く置き、その下のノードは、
[インデント](#インデント)の節のとおりに根から字下げします。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、ヘッダーの行に書かれた文をそれぞれの行に印字します。
この 1 段は、[規則 1](./printed-form.ja.md#1-記号の横の空白)の段です。
詳しくは [インデント](#インデント) を参照してください。

[fixture: root-on-header-line/moved-to-its-own-line]
[fixture: root-on-header-line/touching-directives-moved-spaced]
[fixture: root-on-header-line/shape-glued-to-the-header]
[fixture: root-on-header-line/text-after-spaces]
[fixture: root-on-header-line/after-a-tab]

ヘッダーの行の `;` やディレクティブは、根をその行に残す理由になりません。
`mindmap` というキーワードには mermaid.js の行の規則が読むものがないので、
根は `;` と一緒に動きます (`mindmap r;` は `mindmap` と `  r;` になります)。
閉じていないディレクティブは [ディレクティブ](#ディレクティブ)
の節のとおりに印字し、根につながる行は書かれたままです。

[fixture: root-on-header-line/semicolon]
[fixture: root-on-header-line/semicolon-touching-the-header]
[fixture: root-on-header-line/semicolon-ignored-by-the-line-rule]
[fixture: root-on-header-line/semicolon-and-directive]
[fixture: root-on-header-line/unclosed-directive-in-the-root]
[fixture: root-on-header-line/unclosed-directive-before-a-word]
[fixture: root-on-header-line/unclosed-directive-joining-two-lines]
[test: mindmap: U+2028 after an ignored semicolon of a root on the header line]

U+2028 か U+2029 の直後の `%%` のコメント行は、
ヘッダーの行と次の行を 1 行にします。
そうして 1 行になった行は、`;` やディレクティブがあっても、
書かれたまま残します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
そのような行の根をその行に残すのは、次のどちらかのときです。
下にノードがないときと、キーワードと根の間の空白の幅が、
出力での根の字下げと同じで、整形してもその空白の幅が変わらないときです。
詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)
を参照してください。
この空白は、mermaid.js がコメント行を除いて読んだものです。
それ以外では、ヘッダーの行のほかの根と同じく、自分の行に移します。
そこに残すと、下のノードは根からの段の幅を保てず、
もう一度整形すると字下げが変わるか、mermaid.js が拒否する文章になるためです。
そのときヘッダーの行に残るディレクティブは、キーワードに接して印字します。
ディレクティブを除くと空白で終わるヘッダーの行を、
mermaid.js は拒否するためです。

[test: mindmap: a root that a comment line joins to the header line, with no node below it]
[test: mindmap: a root that a comment line joins to the header line, at the indentation of the root, with a node below it]
[test: mindmap: a root that a comment line joins to the header line, at another indentation, with a node below it]
[test: mindmap: U+2029 and a comment line before a root with a `;`]
[test: mindmap: a directive on the header line before U+2028, a comment line, and the root]
[test: mindmap: U+2028 and a comment line inside the text of a root on the header line]
[test: mindmap: U+2028 and a comment line inside the text of a root on the header line, with a node below it]
[test: mindmap: a root that a comment line joins to the header line, with an icon]
[test: mindmap: a root that a comment line joins to the header line, at the indentation that a line with a directive gives it]
[test: mindmap: a directive spaced from the header keyword before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a directive touching the header keyword before U+2028, a comment line, and a root with a node below it]
[test: mindmap: two spaced directives on the header line before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a directive after U+00A0 on the header line before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a joined root with no indentation and a node below it]
[test: mindmap: U+2029 and a comment line before a root with a node below it]
[test: mindmap: two comment lines before a joined root with a node below it]
[test: mindmap: a joined root with a `;` and a node below it]
[test: mindmap: a comment line after a joined root with a node below it]
[test: mindmap: an unclosed directive in a joined root with a node below it]
[test: mindmap: an unclosed directive in a joined root with no node below it]
[test: mindmap: a joined root that starts with a `;`, with no node below it]
[test: mindmap: two directives that touch on the header line before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a directive after two spaces on the header line before U+2028, a comment line, and a root with a node below it]
[test: mindmap: a directive after one space on the header line before U+2028, a comment line, and a root with a node below it]

根のテキストの後ろの `%%` は、コメントではなくテキストの一部です。

[fixture: root-on-header-line/text-with-percent]

入力
([root-on-header-line/moved-to-its-own-line-input.mmd](../tests/fixtures/mindmap/root-on-header-line/moved-to-its-own-line-input.mmd)):

```mmd
mindmap root((x))
   a
```

出力
([root-on-header-line/moved-to-its-own-line-output.mmd](../tests/fixtures/mindmap/root-on-header-line/moved-to-its-own-line-output.mmd)):

```mmd
mindmap
  root((x))
    a
```

入力
([root-on-header-line/shape-glued-to-the-header-input.mmd](../tests/fixtures/mindmap/root-on-header-line/shape-glued-to-the-header-input.mmd)):

```mmd
mindmap((x))
 a
```

出力
([root-on-header-line/shape-glued-to-the-header-output.mmd](../tests/fixtures/mindmap/root-on-header-line/shape-glued-to-the-header-output.mmd)):

```mmd
mindmap
  ((x))
    a
```

### 飾り行

アイコンの行と class の行は、飾る先のノードと同じ列に置きます。
mermaid.js の文書の例の書き方と同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)も、この列を与えます。
飾り行は飾る先のノードを含むブロックの中の行で、ブロックの中の行は、
何を持っていても周りの行と同じ段に立つからです。

[fixture: decorations/at-the-column-of-the-node]
[fixture: decorations/before-and-after-children]

2 つ目のクラスの行（アイコンの行も同じ）は、最初の行とともに、
書かれたまま残します。

[fixture: decorations/second-class-kept]

アイコンと class のテキストは、両端の空白とタブを除いて印字します。
`::icon( fa fa-book )` は `::icon(fa fa-book)`、
`::: big red ` は `:::big red` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
括弧の内側に空白を置かず (Prettier は `f( a )` を `f(a);` と印字します)、
ノードを修飾する記号 `:::` とクラスの間にも置かず (`! a` は `!a`
と印字されます)、行末にも置きません。
mermaid.js は両端の空白を Db に残しますが、
図の CSS が `class` 属性の値を読める場合を除いて、同じノードを描きます。
（[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)）。
どちらも、語の間の空白とタブの連なりは空白 1 つにします。
空白 2 つの `:::big  red` は `:::big red` と印字します。
ディレクティブで始まる行では、語の間の連なりも両端の空白とタブも残します。
（[ディレクティブ](#ディレクティブ)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
空白の連なりがあっても同じに描かれるテキストの 2 語の間に、空白 1 つを与えます。
Prettier が Markdown の段落の `A   B` を `A B` と印字するのと同じです。
空白とタブだけのアイコンは、空白 1 つで印字します。
これが、アイコンを保つ最小の空白です。
`::icon()` は、対象にするどの版でも `::icon( )` と違う SVG を描き、
mermaid.js は空白とタブの数によらず、同じテキストを読むからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
空白とタブだけの class は、`:::` と空白 1 つで印字します。

[fixture: decorations/word-runs-joined]
[fixture: decorations/whitespace-kept-after-leading-directive]
[fixture: decorations/padding-in-icon-and-class-dropped]
[fixture: decorations/blank-icon-and-class-one-space]

図の CSS が `class` 属性の値を読める場合は、アイコンと class のテキストを、
語の間の空白の連なりも、両端の空白とタブも、空白とタブだけのテキストも、
書かれたまま残します。
mermaid.js がそれを属性に書き（アイコンは対象にする版の一部で）、
CSS が区別できるからです。
詳しくは
[CSS が読めるクラスのテキスト](./compatibility.ja.md#css-が読めるクラスのテキスト)
を参照してください。
ノードのテキストと形のテキストは、そのような CSS がない図と同じに印字します。

[fixture: decorations/word-runs-kept-where-css-reads-class]
[fixture: decorations/icon-padding-kept-where-css-reads-class]
[fixture: decorations/icon-tabs-kept-where-css-reads-class]
[fixture: decorations/class-padding-kept-where-css-reads-class]
[fixture: decorations/class-tabs-kept-where-css-reads-class]
[fixture: decorations/blank-icon-kept-where-css-reads-class]
[fixture: decorations/blank-class-kept-where-css-reads-class]
[fixture: decorations/shape-text-padding-kept-where-css-reads-class]
[fixture: decorations/node-and-shape-padding-where-css-reads-class]
[fixture: decorations/class-padding-kept-where-css-reads-class-after-comment-start-in-line-comment]

アイコンの閉じ括弧の後ろの空白は落とします。

[fixture: decorations/trailing-whitespace-after-icon-dropped]
[fixture: decorations/trailing-whitespace-after-icon-dropped-where-css-reads-class]

入力
([decorations/at-the-column-of-the-node-input.mmd](../tests/fixtures/mindmap/decorations/at-the-column-of-the-node-input.mmd)):

```mmd
mindmap
  root
      a
  ::icon(fa fa-book)
          :::big
      b
```

出力
([decorations/at-the-column-of-the-node-output.mmd](../tests/fixtures/mindmap/decorations/at-the-column-of-the-node-output.mmd)):

```mmd
mindmap
  root
    a
    ::icon(fa fa-book)
    :::big
    b
```

入力
([decorations/before-and-after-children-input.mmd](../tests/fixtures/mindmap/decorations/before-and-after-children-input.mmd)):

```mmd
mindmap
  root
  ::icon(x)
    a
      b
    ::icon(y)
  :::c
```

出力
([decorations/before-and-after-children-output.mmd](../tests/fixtures/mindmap/decorations/before-and-after-children-output.mmd)):

```mmd
mindmap
  root
  ::icon(x)
    a
      b
      ::icon(y)
      :::c
```

### ノードのテキスト

形の前の id は、末尾の空白とタブを除いて印字し、形の前の空白も一緒に除きます。
`a (x)` は `a(x)` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
呼び出しの `(` と添字の `[` の前に空白を置かず、
Prettier は `f (a)` を `f(a);` と、`x [ 0 ];` を `x[0];` と印字します。
id と、`(` か `[` で始まる形の間の空白が、これに当たります。
Db はその空白を id の一部として持ちますが、下の 2 つの場合を除いて、
描かれるノードは同じです。
形がある場所では、
id を描かないからです（詳しくは
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)
を参照）。

[fixture: node-text/space-before-a-shape-dropped]

id と形をつなげて書くと別の単位が始まるノードは、形の前に空白を 1 つ残します。
id が `::icon` のノード (大文字小文字は問いません) は、
`(` で始まる形の前に残します。
`::icon(` はアイコンの行を始めるので、`::icon (x)` はノードですが、
`::icon(x)` は上のノードのアイコン `x` になります。
id が `-` のノードは、`)` で始まる形の前に残します。
`-)` は開き記号なので、`- )x(` は形 `)x(` を持つノード `-` ですが、
`-)x(` は id のない別の形になります。
そこに続く空白とタブは、その 1 つの空白として印字します。
コメント、ディレクティブ、改行を含む行では、
id と形の間の空白とタブは書いたままです。

[fixture: node-text/space-before-a-shape-of-an-icon-node-kept]
[fixture: node-text/space-before-a-shape-of-a-root-icon-node-kept]
[fixture: node-text/space-before-a-shape-of-an-icon-node-on-header-line-kept]
[fixture: node-text/space-before-a-shape-of-an-icon-node-at-end-of-text-kept]
[fixture: node-text/space-before-a-shape-of-a-dash-node-kept]
[fixture: node-text/space-before-a-shape-of-a-root-dash-node-kept]
[fixture: node-text/space-before-a-shape-on-a-line-with-a-comment-kept]
[fixture: node-text/space-before-a-shape-on-a-line-with-a-directive-kept]
[fixture: node-text/space-before-a-shape-on-a-line-with-a-line-break-kept]

id と形の間の、mermaid.js の行の規則が無視する `;` は、
それがないと行の規則が行のほかの `;` を無視する所では残します。
形を持つノードの id は描かれないので、形の前の空白と同じく、
両側の空白とタブを除きます。
詳しくは
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)
を参照してください。
`style:#a;b ; [x]` は `style:#a;b;[x]` と印字します。
mermaid.js は `style:#` を持つ行の最後の `;` を無視するので（仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)）、
その `;` を除いた行 `style:#a;b[x]` の id は `style:#ab` です。

[fixture: node-text/ignored-semicolon-before-shape-kept]
[fixture: node-text/ignored-semicolon-before-shape-kept-at-end-of-text]

そのほかの所では、`;` をまわりの空白とともに除き、
`style:#a ;[x]` は同じノードの `style:#a[x]` と印字します。
`[x]` の前の空白と `;` は、id とその形の間に切れ目があるように見せます。
形はその id に属するので、そこに切れ目はありません。

[fixture: node-text/ignored-semicolon-before-shape-dropped]
[fixture: node-text/ignored-semicolon-before-shape-dropped-at-end-of-text]

形のないノードのテキストの中と末尾の空白とタブは、
末尾を終えるディレクティブのまわりの空白とともに残します。
`root` の後ろに空白 3 つがあっても変えません。
最大の幅に達したノードのテキストは折り返され、
空白の連なりと両端の空白をそのまま描きます。
折り返すかどうかはフォントで決まり、整形器はそれを知らないので、
短いテキストでも残します。
詳しくは
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)
を参照してください。

[fixture: node-text/inner-whitespace-kept]
[fixture: node-text/long-text-run-kept] [fixture: node-text/long-text-runs-kept]
[fixture: node-text/trailing-whitespace-kept]
[fixture: node-text/directives-end-blanks-kept]

ノードのテキストは、`]`、`:`、`#`、`"`、`%%`、`:::` を文字として含み、
単独の `%` で始まる行はコメントではなくノードのテキストです。

[fixture: node-text/special-characters] [fixture: node-text/percent-in-text]
[fixture: node-text/keywords-in-text]

入力
([node-text/special-characters-input.mmd](../tests/fixtures/mindmap/node-text/special-characters-input.mmd)):

```mmd
mindmap
  root
    a: b # c
    a]b
    a:::b
    ::x
    -x
```

出力
([node-text/special-characters-output.mmd](../tests/fixtures/mindmap/node-text/special-characters-output.mmd)):

```mmd
mindmap
  root
    a: b # c
    a]b
    a:::b
    ::x
    -x
```

入力
([node-text/space-before-a-shape-dropped-input.mmd](../tests/fixtures/mindmap/node-text/space-before-a-shape-dropped-input.mmd)):

```mmd
mindmap
  root
    a (x)
    b  [y]
```

出力
([node-text/space-before-a-shape-dropped-output.mmd](../tests/fixtures/mindmap/node-text/space-before-a-shape-dropped-output.mmd)):

```mmd
mindmap
  root
    a(x)
    b[y]
```

### 形

形の開きと閉じは、一致させると、mermaid.js が別の図を描くので、
書かれたまま印字します。
`b(z]` と `b(z)` は別の形に描かれ、Db では型 `4` と型 `1` です。
閉じは開きに合わなくてよく、`[text)` は長方形、`((x)` は円です。

[fixture: shapes/openers-and-closers-kept]
[fixture: shapes/mismatched-closers-kept]

形はノードのテキストなしに単独でも書けます。

[fixture: shapes/shape-alone]

形のテキストは、両端の空白とタブを含め、書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
角括弧の内側に余白を置かない形を与えますが、`a[ x ]` は変えません。
mermaid.js はその余白を Db に残し、テキストが最大の幅に達すると描きます。
達するかどうかは、フォントで決まり、
整形器はそれを知りません（詳しくは
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)
を参照）。
テキストの先頭のタブは、テキストが短くても、それがないときと違って描かれます。
文字列は開きの直後だけが文字列で、
`a[ "x" ]` のテキストは引用符を含む `"x"` です。
`a["x"]` と `a[x]` のテキストは同じで、テキストが平易な文字列は、
引用符なしで印字します（[引用符](#quotes)を参照）。
markdown 文字列、平易でない文字列、複数行にまたがるテキストは、
書かれたままにします（markdown 文字列の理由は[引用符](#quotes)にあります）。
空白とタブだけのテキストは、
対象にするどの版も空の形のテキスト（`a[]`）を拒否し、
空白とタブがいくつあっても空白 1 つと同じに描くので、空白 1 つで印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: shapes/inner-padding-kept] [fixture: shapes/text-and-string-forms]
[fixture: shapes/markdown-string] [fixture: shapes/quote-and-line-padding-kept]
[fixture: shapes/blank-text-one-space]

形の後ろの空白は落とします。

[fixture: shapes/trailing-whitespace-dropped]

入力
([shapes/mismatched-closers-kept-input.mmd](../tests/fixtures/mindmap/shapes/mismatched-closers-kept-input.mmd)):

```mmd
mindmap
  root((x)
    a[y)
    b(z]
    c)w(
```

出力
([shapes/mismatched-closers-kept-output.mmd](../tests/fixtures/mindmap/shapes/mismatched-closers-kept-output.mmd)):

```mmd
mindmap
  root((x)
    a[y)
    b(z]
    c)w(
```

入力
([shapes/text-and-string-forms-input.mmd](../tests/fixtures/mindmap/shapes/text-and-string-forms-input.mmd)):

```mmd
mindmap
  root
    a[x y]
    b["x y"]
    c[ "x" ]
    d["x"]
```

出力
([shapes/text-and-string-forms-output.mmd](../tests/fixtures/mindmap/shapes/text-and-string-forms-output.mmd)):

```mmd
mindmap
  root
    a[x y]
    b[x y]
    c[ "x" ]
    d[x]
```

### Quotes

引用符で囲んだ形のテキストは、mermaid.js の文書の例のとおり、
引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`a["x y"]` は `a[x y]`、`c(("x"))` は `c((x))`、
`d))"x"((` は `d))x((` と印字します。
引用符を外すとテキストが途中で終わるか、閉じや開きとして読まれる場合は、
引用符を残します。
これに当たるのは、`)`、`]`、`(`、`}` を含むテキスト、
`-` で始まるテキスト（`a("-x")` で、`(-` が別の形の開きになり、
`)` の前の `-` が閉じになるため）、
ダッシュの形のダッシュに接する文字列（`f(-"x"-)` で、
閉じの `-)` は文字列の後ろだけに続く形）、余白か改行のあるテキスト、
空の文字列です。
開きの `(-` の後の文字列は、引用符を外します。
mermaid.js は `f(-x)` を `f(-"x")` と同じに読むからです。
markdown 文字列は書かれたまま残します。
``a["`z`"]`` の引用符を外すと、markdown 文字列でなくなるため、
対象にするどの版でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
文字列とダッシュの間にディレクティブがあっても、変わりません。
mermaid.js は、テキストを読む前にそれらを取り除くので、
`f("x"%%{init: {}}%%-)` は引用符を残し、
`f(-%%{init: {}}%%"y z")` は引用符を外します。

[fixture: quotes/labels-without-quotes]
[fixture: quotes/labels-that-need-quotes]
[fixture: quotes/dash-closer-after-a-directive-kept]
[fixture: quotes/dash-opener-string-unquoted]

閉じたディレクティブを含むテキストも、ほかのテキストと同じく引用符を外します。
`a["x%%{init: {}}%%y"]` は `a[x%%{init: {}}%%y]` と印字します。
mermaid.js はディレクティブを取り除いてからテキストを読むので、
上の条件はディレクティブを除いたテキストに当てはめ、
ディレクティブは書かれた位置に残します。
``"%%{init: {}}%%`x`"`` のように、
除くと markdown 文字列になるテキストは引用符を保ちます。

[fixture: directives/inside-a-text] [fixture: directives/texts-that-need-quotes]

入力
([quotes/labels-without-quotes-input.mmd](../tests/fixtures/mindmap/quotes/labels-without-quotes-input.mmd)):

```mmd
mindmap
  root["Root text"]
    a["x y"]
    b("x")
    c(("x"))
    d))"x"((
    e{{"x"}}
    f)"x"(
    g[x]
```

出力
([quotes/labels-without-quotes-output.mmd](../tests/fixtures/mindmap/quotes/labels-without-quotes-output.mmd)):

```mmd
mindmap
  root[Root text]
    a[x y]
    b(x)
    c((x))
    d))x((
    e{{x}}
    f)x(
    g[x]
```

### 複数行のテキスト

形のテキスト、文字列、markdown 文字列、アイコンは、複数行にまたがれます。
テキストの行は書かれたまま印字します。
対象の全版は、テキストの中の改行を空白とは違う描き方をし、
後の行の行頭の空白は字下げではなくテキストの一部です。
長いテキストは端の空白も描くので、端の改行も空白にしません。
その下のノードは、上の規則のとおり段の幅を保ちます。

アイコンの行は、語を空白 1 つで区切った 1 行にします。
`::icon(x`、改行、`y)` は `::icon(x y)` と印字します。
語はクラスの並びとして読まれるので、改行は空白 1 つと同じに描かれ、
1 行の中の連なりと同じく、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
語の間に空白 1 つを与えます（[飾り行](#飾り行) を参照）。
`%%` を持つアイコンは、その行がアイコンのクラスになるので残します。
U+2028 か U+2029 を持つアイコンと、図の CSS が `class` 属性を読めて、
版がアイコンをそこに書く場合も残します。
行をつなぐと mermaid.js が無視する `;` が変わるアイコンと（`::icon(style:#x`、
改行、`;y)` がそうです）、
`)` の後にコメントやディレクティブがあるアイコンも残します。
詳しくは、
[CSS が読めるクラスのテキスト](./compatibility.ja.md#css-が読めるクラスのテキスト)
を参照してください。

[fixture: multi-line-texts/shape-text] [fixture: multi-line-texts/string]
[fixture: multi-line-texts/markdown-string] [fixture: multi-line-texts/icon]
[fixture: multi-line-texts/rest-of-the-tree-shifted] [fixture:
multi-line-texts/icon-semicolon-kept] [fixture:
multi-line-texts/icon-uppercase-keyword] [fixture:
multi-line-texts/icon-percent-signs-kept] [fixture:
multi-line-texts/icon-before-a-comment-kept] [fixture:
multi-line-texts/icon-before-a-directive-kept] [fixture:
multi-line-texts/icon-kept-where-css-reads-class]
[test: mindmap: U+2028 in an icon over lines]
[test: mindmap: U+2029 in an icon over lines]

入力
([multi-line-texts/shape-text-input.mmd](../tests/fixtures/mindmap/multi-line-texts/shape-text-input.mmd)):

```mmd
mindmap
  root
    a[x
 y]
    b
```

出力
([multi-line-texts/shape-text-output.mmd](../tests/fixtures/mindmap/multi-line-texts/shape-text-output.mmd)):

```mmd
mindmap
  root
    a[x
 y]
    b
```

入力
([multi-line-texts/rest-of-the-tree-shifted-input.mmd](../tests/fixtures/mindmap/multi-line-texts/rest-of-the-tree-shifted-input.mmd)):

```mmd
mindmap
      root[x
  y]
          a[p
   q]
```

出力
([multi-line-texts/rest-of-the-tree-shifted-output.mmd](../tests/fixtures/mindmap/multi-line-texts/rest-of-the-tree-shifted-output.mmd)):

```mmd
mindmap
  root[x
  y]
    a[p
   q]
```

### 空行

連続する空行は 1 つにし、本体の先頭と末尾の空行は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルやブロックの初めと終わりの空行を除きます。
Prettier は、JavaScript、CSS、YAML、Markdown の先頭の空行を落とします。
mindmap のテキストの先頭でも、ヘッダーの前の空行を落とす形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]
[fixture: blank-lines/before-a-comment]
[fixture: blank-lines/around-comment-lines-and-directives]

仕様は受理しても mermaid.js が拒否する入力があります。
mermaid.js の字句解析器は、
図のコメントを前の空白と一緒に読むからです（既知の差異
`blank-line-after-header-or-comments`）。
ヘッダーの後の空行と、差異が挙げる場所の図のコメントの後の空行がそうです。
印字は、2 つ目の種類を直しません。
ヘッダーの後の空行は、ヘッダーの行末の空白と同じく落とします。
ヘッダーの直後に空行を残した形は、
対象にするどの版でも拒否されるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: blank-lines/after-the-header-dropped]
[fixture: blank-lines/header-trailing-whitespace-dropped]
[fixture: blank-lines/whitespace-line-dropped-at-the-start]

ノードの間の図のコメントの後や、ヘッダーの後のコメントの後の空行は、
1 つに畳んで残します。
mermaid.js は、入力を拒否したのと同じく、出力も拒否します。

[fixture: blank-lines/after-two-comments-after-the-header]
[fixture: blank-lines/after-a-comment-between-nodes-kept]
[fixture: blank-lines/after-a-comment-between-nodes-collapsed]
[fixture: blank-lines/after-a-trailing-comment-kept]

mermaid.js が空行を受理する形では、出力も受理します。

[fixture: blank-lines/after-one-comment-after-the-header]
[fixture: blank-lines/after-two-comments-between-nodes]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/mindmap/blank-lines/collapsed-input.mmd)):

```mmd
mindmap
  root


    a



    b
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/mindmap/blank-lines/collapsed-output.mmd)):

```mmd
mindmap
  root

    a

    b
```

入力
([blank-lines/after-the-header-dropped-input.mmd](../tests/fixtures/mindmap/blank-lines/after-the-header-dropped-input.mmd)):

```mmd
mindmap

  root
    a
```

出力
([blank-lines/after-the-header-dropped-output.mmd](../tests/fixtures/mindmap/blank-lines/after-the-header-dropped-output.mmd)):

```mmd
mindmap
  root
    a
```

入力
([blank-lines/after-a-comment-between-nodes-kept-input.mmd](../tests/fixtures/mindmap/blank-lines/after-a-comment-between-nodes-kept-input.mmd)):

```mmd
mindmap
  root
    a
%%

    b
```

出力
([blank-lines/after-a-comment-between-nodes-kept-output.mmd](../tests/fixtures/mindmap/blank-lines/after-a-comment-between-nodes-kept-output.mmd)):

```mmd
mindmap
  root
    a
    %%

    b
```

### コメント

コメント行、`%%` だけの行、`%%{ }%%` の行は、後ろの行と同じ段に置き、
本体の末尾では最後の行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックの中のコメント行を、
周りの行と同じ段に置きます。
Prettier がブロックの中の行を印字する形です。
テキストと印は書かれたまま残します。

[fixture: comments/lines-at-the-level-of-the-next-line]
[fixture: comments/at-the-end] [fixture: comments/bare-and-brace-lines]
[fixture: comments/only-comments]

ヘッダーの前のコメント行は 1 桁目に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/before-the-header]

ヘッダーや形やアイコンの後ろのコメントはその行に残します。
その前の空白とタブの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。

[fixture: comments/after-the-header]
[fixture: comments/after-the-header-touching] [fixture: comments/after-a-shape]
[fixture: comments/after-an-icon]
[fixture: comments/inline-gap-run-before-comment]

ノードのテキストの後ろと class の中の `%%` は、テキストの文字です。

[fixture: comments/in-text-is-text] [fixture: comments/single-percent-is-text]

入力
([comments/lines-at-the-level-of-the-next-line-input.mmd](../tests/fixtures/mindmap/comments/lines-at-the-level-of-the-next-line-input.mmd)):

```mmd
mindmap
%% c1
  root
          %% c2
    a
 %% c3
      ::icon(x)
```

出力
([comments/lines-at-the-level-of-the-next-line-output.mmd](../tests/fixtures/mindmap/comments/lines-at-the-level-of-the-next-line-output.mmd)):

```mmd
mindmap
  %% c1
  root
    %% c2
    a
    %% c3
    ::icon(x)
```

入力
([comments/after-a-shape-input.mmd](../tests/fixtures/mindmap/comments/after-a-shape-input.mmd)):

```mmd
mindmap
  root
    a[x] %% c
    b[y]%% d
    c((z))   %%  e
```

出力
([comments/after-a-shape-output.mmd](../tests/fixtures/mindmap/comments/after-a-shape-output.mmd)):

```mmd
mindmap
  root
    a[x] %% c
    b[y] %% d
    c((z)) %%  e
```

### ディレクティブ

単独の行のディレクティブは、後ろの行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がここに置きます。
ブロックの中の行は、何を持っていても周りの行と同じ段に立つからです。
形、アイコン、クラスのある行のディレクティブは、
両側に空白が書かれているかを残します。
あれば空白 1 つを置き、接していれば接したままにします。
行を終えるディレクティブは、接していても前に空白 1 つを置きます。
ただし、図の CSS が読めるクラスの後ろなど、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
が挙げる所は除きます。
アイコンのテキストの先頭のディレクティブは、下で述べるとおり、
接していても後ろに空白 1 つを置きます。
形の開きの直後か閉じの直前のディレクティブは、行の単位ではなく、
形のテキストの一部として働きます。
そこで何が残るかは、後ろの段落に書きます。
形、アイコン、クラスのテキストを終えるディレクティブは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブは除きます。
行末の空白とタブの有無で印字は変わりません。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
最後のディレクティブの後の空白とタブの除去を与えます。
mermaid.js は、U+2028 か U+2029 が切るディレクティブを、mindmap では、
形のテキストの中で文字の後にあるときと、
クラスの行のほかでは拒否します（`a[t %%{init: {`、U+2028、
`}}%% u]` は変えません。形のテキストは書かれたまま残るので、`a[  t %%{init: {`、
U+2028、`}}%% u  ]` の中の空白も変えません。[形](#形)を参照）。
クラスの行では、最初のディレクティブの前の空白とタブを空白 1 つにして、
行末の空白とタブを落とします。
どちらも `class` 属性の空白でしかないためです。
`:::c`、空白 2 つ、`%%{init: {`、U+2028、`}}%%`、空白 2 つは、
`:::c %%{init: {`、U+2028、`}}%%` と印字します。
形かアイコンの後では、最後のディレクティブの後の、
空白でもタブでもない空白文字（U+000B、U+000C、改行しない空白、U+1680、
U+2000 から U+200A、U+2028、U+2029、U+202F、U+205F、U+3000、U+FEFF）も除き、
最初のディレクティブの前のそれは空白 1 つにして印字します（`a[t]`、
改行しない空白、`%%{x}%%` は `a[t] %%{x}%%` と印字し、`::icon(fa)`、U+2003、
`%%{x}%%` も同じです）。
形かアイコンの後の改行しない空白を空白にするのは、空白に見えて、
別の文字であることを読み手が見分けられないためです。
クラスの後では、最後のディレクティブの後のそのような文字と、
ディレクティブの後の `%%` は書かれたまま残し、行末の空白とタブは落とします。
`:::c`、`%%{x}%%`、U+3000、空白 2 つは、空白 2 つを除いて印字します。
`:::c`、空白 2 つ、`%%{x}%%`、空白 2 つ、`%% c`、空白 2 つは、
`:::c %%{x}%% %% c` と印字します。
U+3000 を残すのは、ノードのテキストがそれを持つからで、空白に替えると、
対象にするどの版でも、
別の図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
class の 2 つの語の間にディレクティブがあるときは、
ディレクティブのない class の後と同じく、行末の空白とタブを落とします。
`:::c`、`%%{x}%%`、`d`、空白 2 つは `:::c %%{x}%% d` と印字します。
形のないノードは、ルートも含め、
行全体を書かれたまま残します（[ノードのテキスト](#ノードのテキスト)を参照）。
`a`、空白 2 つ、`%%{x}%%`、空白 2 つは変えず、`a`、`%%{x}%%`、U+3000、
空白 2 つも変えません。
形の後でも、同じ理由で、ディレクティブの前の連なりを空白 1 つにします。
最後のディレクティブの後のコメントの前の連なりも空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
`a[t]  %%{x}%%  %% c` は `a[t] %%{x}%% %% c` と印字します。

ルートも含めて形のないノードは、行のディレクティブのどれかに改行、`;`、U+2028、
U+2029 があるときも、書かれたまま残ります。
対象にする版の一部は、折り返すほど長いノードのテキストを、
最後のディレクティブの後の空白とタブがあるときとないときで違って描きます。
それらがあるときは、ディレクティブの前が空白の連なりのときと空白 1 つのときも、
違って描きます。
最後のディレクティブの後にタブがあるときとないときで違って描く版は、
それより多くあります。
ほかの版ではどの形も同じに描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

最後のディレクティブに接するコメントも、前に空白を 1 つ置きます。
`a[t] %%{x}%%%% c` は `a[t] %%{x}%% %% c` になります。

[fixture: decorations/class-directive-between-words-end-blanks-dropped]
[fixture: shapes/directives-end-blanks-dropped]
[fixture: decorations/directives-end-blanks-dropped] [fixture: directives/kept]
[fixture: directives/between-nodes] [fixture: directives/before-the-header]
[fixture: directives/after-the-header-on-the-same-line]
[fixture: directives/after-the-header-touching]
[fixture: directives/after-a-shape]
[test: U+2003 after the directive that follows a shape of a mindmap node]
[test: a no-break space after the directive that follows an icon of a mindmap node]
[test: U+2003 after the directive of a bare mindmap node]
[test: U+2002 after the directive of a bare mindmap node]
[test: U+2028 after the directive of a bare mindmap node]
[test: a no-break space after the directive of the root text of a mindmap]
[test: a comment and spaces after the directive of a bare mindmap node]
[test: a comment and spaces after the directive that follows a shape of a mindmap node]
[test: U+3000 after the directive that follows a shape of a mindmap node]
[test: U+3000 between two directives of a bare mindmap node]
[test: text between two directives of a bare mindmap node, with spaces at the end]
[test: U+3000 after the directive of a bare mindmap node with ::: in its text]
[test: U+3000 and spaces after the directive of a bare mindmap node with ::: in its text]
[test: U+3000 between two directives of a bare mindmap node with ::: in its text]
[test: U+3000 after the directive of a mindmap node with a class]
[test: U+3000 and spaces after the directive of a mindmap node with a class]
[test: U+3000 between two directives of a mindmap node with a class]
[test: a whitespace character that is no space or tab after the directive that follows a shape of a mindmap node]
[test: a whitespace character that is no space or tab after the directive that follows an icon of a mindmap node]
[test: a whitespace character that is no space or tab after the directive of a bare mindmap node, a class, and the root text]
[test: a comment that touches the directive that follows a shape of a mindmap node]
[test: a whitespace character that is no space or tab before the directive that follows a shape or an icon of a mindmap node]
[test: a whitespace character that is no space or tab before the directive of a bare mindmap node and of the root text]
[test: a directive that holds a U+2028 on a class line of a mindmap node]
[test: a directive that holds a U+2029 on a class line of a mindmap node]
[test: a directive that holds a U+2028 in the text of a shape of a mindmap node]
[test: a directive that holds a U+2029 in the text of a shape of a mindmap node]
[test: U+3000, spaces, and U+2028 after the directive of a class line]
[test: U+3000, spaces, and U+2029 after the directive of a class line]
[test: %% text, spaces, and U+2028 after the directive of a class line]
[test: spaces and U+2028 after a directive cut by U+2028 on a class line]
[test: spaces and U+2028 that end the text after the directive of a class line]
[test: U+2028 before the spaces after the directive of a class line]
[test: spaces, U+2028, and a comment after the directive of a class line]
[fixture: directives/line-end-class-line-text-after-a-directive-trimmed]
[fixture: directives/line-end-class-line-semicolon-before-a-directive-spaced]

2 つの単位の間のディレクティブは、その場に残します。
テキストの中のディレクティブは、テキストの一部です。

[fixture: directives/between-units] [fixture: directives/inside-a-text]

アイコンのテキストの先頭のディレクティブと、
それに接する語の間には空白を 1 つ置きます（`::icon(%%{init: {}}%%x)` は
`::icon(%%{init: {}}%% x)` と印字します）。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は `x = [/*c*/1];` を `x = [/*c*/ 1];` と印字するからです。
図の CSS がクラスのテキストを読める場合、行は書かれたまま残します。

[fixture: directives/directive-at-the-start-of-an-icon-spaced]
[fixture: directives/directive-at-the-start-of-an-icon-with-a-run-spaced]

形の開きの直後か閉じの直前のディレクティブは、形の裸のテキストに接したまま残し、
ディレクティブとテキストの間の空白とタブも、空白の連なりやタブを含め、
書かれたまま残します。
ディレクティブが 2 つ続くときも同じで、その間と、
最後のディレクティブとテキストの間の空白とタブも残します。
mermaid.js はディレクティブをテキストより先に取り除くので、
それらの空白とタブは、形のテキストの先頭か末尾の空白とタブになります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ディレクティブとテキストの間に空白 1 つを与えます（Prettier は `x = [/*c*/1];`
を `x = [/*c*/ 1];` と、`x = [1  /*c*/];` を `x = [1 /*c*/];` と印字します）。
しかし、折り返す長さのテキストは、対象にする版の一部で、
空白の連なりやタブがあるときは空白 1 つのときと、
ディレクティブが接するときは間に空白 1 つがあるときと、違って描かれます。
テキストが幅に達するかどうかはフォントで決まり、整形器はそれを知らないので、
短いテキストでも残します。
詳しくは
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: directives/shape-text-directive-touching-kept]
[fixture: directives/shape-text-directive-run-kept]
[fixture: directives/shape-text-directive-short-kept]
[fixture: directives/shape-text-directive-other-shapes-kept]
[fixture: directives/shape-text-directive-tab-kept]
[fixture: directives/shape-text-two-directives-kept]
[fixture: directives/shape-text-directive-multiline-kept]
[fixture: directives/shape-text-directive-semicolon-kept]
[fixture: directives/shape-text-directives-touching-each-other-kept]
[test: U+00A0 before the directive that closes the shape of a mindmap shape text]
[test: U+00A0 after the directive that opens the shape of a mindmap shape text]
[test: U+2028 before the directive that closes the shape of a mindmap shape text]
[test: U+2028 after the directive that opens the shape of a mindmap shape text]
[test: U+2029 before the directive that closes the shape of a mindmap shape text]
[test: U+2029 after the directive that opens the shape of a mindmap shape text]

閉じていないディレクティブは、その行に乗るテキストとともに書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
ディレクティブはその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`    %%{x` の行、`y` の行、`    b` の行では、ノード `b` が残り、
ディレクティブの前の空白がその字下げになります。
`%%{init: {` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
ディレクティブはその文字を空白として取り込むので、
その後ろのテキストはディレクティブの行に乗ります。
それがなければ、引数はテキストの終わりまで続き、
ディレクティブはテキストの残りを取り込みます。

[fixture: directives/unclosed] [fixture: directives/unclosed-after-a-node]
[fixture: directives/unclosed-takes-the-next-word]
[test: mindmap: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: mindmap: U+2029 after the free-text argument of a directive that is not closed, before two lines]

ディレクティブで始まる行では、テキストの前の閉じたディレクティブの後ろに、
後ろのものに接していたときも、空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックコメントの横に与える空白と同じです。
行はテキストから書かれたまま印字し、最初のディレクティブの前の空白は、
その段の幅に必要な字下げの文字数になるよう印字が決めます。
ディレクティブの後ろの空白がその幅より多いときは、木の全体を深く置きます。
アイコンとクラスの行の字下げは Db に入らないので、
そのときのその行は行頭から始め、ノードは動かしません。
その段の幅に必要な字下げの文字数になるよう印字が決めます。
ディレクティブの後ろの空白がその幅より広いときは、木の全体を深く置きます。
アイコンとクラスの行の字下げは Db に入らないので、
そのときのその行は行頭から始め、ノードは動かしません。

[fixture: directives/before-a-node-on-its-line]
[fixture: directives/before-a-node-after-spaces]
[fixture: directives/before-the-root]
[fixture: directives/icon-line-after-a-directive-shifts-no-node]
[fixture: directives/before-a-node-that-starts-with-a-semicolon]
[test: mindmap: an icon line after more directives than its node has indentation]

mermaid.js はディレクティブを除いて行を読むので、テキストの前にある、
ディレクティブの後ろの空白も字下げです。
[空白の文字](#空白の文字)がノードの前の空白について述べるとおりで、
カンバンの[ディレクティブ](./kanban.ja.md#ディレクティブ)とも同じです。
閉じたディレクティブの後ろの空白 1 つは、そこにどの空白文字が書かれていても、
その字下げの 1 文字です。
`%%{x}%%`、NBSP（U+00A0）、`A  b` は、
`useTabs` でも `%%{x}%% A  b` と印字します。

[fixture: directives/whitespace-after-as-indentation-use-tabs]
[test: a tab after a directive at the start of the text of a mindmap node]
[test: a no-break space after a directive at the start of the text of a mindmap node]
[test: a U+2028 after a directive at the start of the text of a mindmap node]
[test: a U+2029 after a directive at the start of the text of a mindmap node]
[test: a no-break space after a directive before the root of a mindmap on the header line]
[test: a tab after a directive at the start of an icon line of a mindmap]
[test: a no-break space after a directive at the start of a class line of a mindmap]
[test: no-break spaces after two directives at the start of the text of a mindmap node]
[test: a no-break space after two touching directives at the start of the text of a mindmap node]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a mindmap node]

ヘッダーの行でディレクティブの後ろに書かれた根も、同じように印字します。
根は自分の行に移ります ([ヘッダーの行の根](#ヘッダーの行の根) を参照)。

[fixture: directives/root-on-header-line-spaced] [fixture:
directives/root-on-header-line-touching] [fixture:
directives/root-on-header-line-wide-space]
[fixture: directives/root-on-header-line-keyword-touching]
[fixture: directives/root-on-header-line-two]
[fixture: directives/root-on-header-line-unclosed]
[fixture: directives/root-on-header-line-comment]

入力
([directives/between-nodes-input.mmd](../tests/fixtures/mindmap/directives/between-nodes-input.mmd)):

```mmd
mindmap
  root
      %%{wrap}%%
    a
          %%{init: {}}%%
    b
```

出力
([directives/between-nodes-output.mmd](../tests/fixtures/mindmap/directives/between-nodes-output.mmd)):

```mmd
mindmap
  root
    %%{wrap}%%
    a
    %%{init: {}}%%
    b
```

入力
([directives/before-a-node-on-its-line-input.mmd](../tests/fixtures/mindmap/directives/before-a-node-on-its-line-input.mmd)):

```mmd
mindmap
root
 %%{init: {}}%% a
```

出力
([directives/before-a-node-on-its-line-output.mmd](../tests/fixtures/mindmap/directives/before-a-node-on-its-line-output.mmd)):

```mmd
mindmap
  root
   %%{init: {}}%% a
```

ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、ブロックコメントの内部を書かれたまま印字します。
ただし、内部が複数行で、2 行目以降が、
閉じる記号の行も含めてすべて `*` で始まるものは別で、
その行は[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。

[fixture: directives/directive-star-interior-moved]

### キーワードの大文字小文字

`::icon(` は、mermaid.js の文書の例のとおり、小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
ヘッダーは小文字でだけ検出されます。

[fixture: keyword-case/icon-keyword]

入力
([keyword-case/icon-keyword-input.mmd](../tests/fixtures/mindmap/keyword-case/icon-keyword-input.mmd)):

```mmd
mindmap
  root
  ::ICON(x)
  ::Icon(y)
```

出力
([keyword-case/icon-keyword-output.mmd](../tests/fixtures/mindmap/keyword-case/icon-keyword-output.mmd)):

```mmd
mindmap
  root
  ::icon(x)
  ::icon(y)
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

Prettier が YAML を読めないときは、書かれたまま残します。

[fixture: frontmatter-yaml/malformed-kept]

Prettier は整形するテキストのコメントを消さないので、
フロントマターとヘッダーの間のコメント行は残します。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/mindmap/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    theme:   dark
---
mindmap
  root
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/mindmap/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  theme: dark
---
mindmap
  root
```

### 行区切り文字

mindmap の図のコメントは U+2028 か U+2029 で終わり、その後ろのテキストは、
この文字から字下げが始まる新しい行です。
印字は、そこに改行を書き、その後ろの行を、
区切り文字を 1 文字と数えて字下げします。
エディタはこの区切りを、広い隙間や記号で表示することも、
何も表示しないこともあり、読み手にはコメントの終わりが見えません。
改行を置いて印字した方が読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
区切り文字のある文を mermaid.js が受理する場合、
mermaid.js はそこで改行を読みます。
そこにコメントか空行がある文の一部を、mermaid.js は、
書いた形か印字する形で拒否します。
どれを拒否するかは、
宣言済みの相違
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)
が定めます。
ノードのテキスト、形のテキスト、アイコンの中では、U+2028 と U+2029 は文字で、
そのまま残します。
mindmap のノードのテキストの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
例は文字列で書かれていて、`\u2028` は U+2028、`\n` は改行です。

[test: U+2028 after a comment on the header line]
[test: U+2028 after a comment after a shape]
[test: U+2028 before a line feed after a comment after a shape]
[test: U+2028 after a comment after an icon]
[test: U+2028 after a bare comment between nodes]
[test: U+2028 inside a node text] [test: U+2029 inside a shape text]
[test: U+2028 inside an icon] [test: U+2028 after the header]
[test: mindmap: a U+2028 inside the text of a node]

区切り文字のそばの `;` は、これらを何も変えません。
行の規則が無視する `;` はコメントの末尾に残ります。
この `;` はコメントのほかの文字と同じく `%%` の後ろにあり、
mermaid.js が読まないのもほかの文字と同じです。
消すと読み手がコメントから読むものが欠けるだけなので、
欠けずにある方が読みやすくなります（詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照）。
区切り文字の後ろのノードのテキストにある `;` は、アイコンの後ろでも残します。
これはテキストの文字で、[規則 3](./printed-form.ja.md#3-綴り)は、
文字を書かれたまま残します。
区切り文字の後ろの広い字下げは、段の幅に書き直します。
タブ幅 0 のときもタブを使うときも、その行は他の行と同じに字下げします。

[test: mindmap: selected-comment-ls-kept]
[test: mindmap: comment-ps-semicolon-after]
[test: mindmap: comment-ls-semicolon-both] [test: mindmap: icon-comment-ps-kept]
[test: mindmap: selected-comment-ps-wide]
[test: mindmap: selected-comment-ls-zero] [test: mindmap: icon-comment-ls-tabs]

区切りの前後のノードは、そのノードを印字した行だけで決めて印字します。
その行に閉じたディレクティブの外の `;` がなく、ディレクティブで始まらず、
コメント領域やディレクティブが取り除く改行もなければ、
元の行のほかの所の `;` やディレクティブは、何も書いたまま残しません。
そのノードの引用符、空白、行区切りのうち、どれを除いてどれを残すかは、
ほかの決まりが定めます。
`mindmap` に続く `R[x] %% style:#x;`、U+2028、` a["y"]` と U+2028 は、
コメントの次の行に `a[y]` と印字します。

[test: mindmap: quoted-text-after-ignored-semicolon-ls] [test: mindmap:
quoted-text-before-ps-and-semicolon-line] [test: mindmap:
quoted-text-after-directive-line-ls] [test: mindmap:
quoted-text-beside-closed-directive-semicolon] [test: mindmap:
quoted-text-kept-by-semicolon-after-ls] [test: mindmap:
quoted-text-kept-by-directive-after-ls]
[test: mindmap: line-end-ls-after-a-split] [test: mindmap:
line-end-ps-after-a-split] [test: mindmap:
quoted-text-line-end-after-a-split] [test: mindmap:
icon-line-end-after-a-split] [test: mindmap:
line-end-kept-by-semicolon-after-a-split] [test: mindmap:
shape-padding-after-a-directive-line] [test: mindmap:
quoted-text-before-a-joining-region] [test: mindmap:
icon-words-before-a-directive-line] [test: mindmap:
comment-space-before-a-directive-line]
[test: mindmap: padded-quoted-text-after-a-split]
[test: mindmap: shapeless-text-separator-after-a-split]

区切り文字の後ろの行頭にあるディレクティブは、
他の行と同じ行頭のディレクティブです（[ディレクティブ](#ディレクティブ)
を参照）。
その行は、[ディレクティブ](#ディレクティブ)が、
ディレクティブで始まる行について述べるとおりに印字します。
区切り文字と、ディレクティブの後ろの空白は、ノードの字下げの文字で、
ディレクティブは字下げの文字ではありません。
そのためディレクティブの前の空白は、段の幅が求める字下げから、
ディレクティブの後ろの空白を引いた分になり、
区切り文字そのものは改行として書きます。
`R[x] %% c`、U+2028、`%%{init: {}}%% C` は、`R` が 2 文字で段の幅が 2 なので、
`C` を字下げ 4 文字で印字します。
ディレクティブの前の 3 文字と、後ろの 1 文字です。
区切り文字とディレクティブの間や、ディレクティブとテキストの間に空白があるか、
テキストがディレクティブに接しているか、2 つ目のディレクティブ、アイコン、
クラス、行の規則が無視する `;` があるか、行がどれだけ深いか、
どのオプションを指定したかは、結果を変えません。
このようなノードのコメントの後ろの区切り文字も同じように次の行を始め、
その後ろの行は、これまでどおり字下げします。

[test: U+2028 before a directive that starts the line]
[test: U+2029 before a directive that touches the text]
[test: U+2028 and whitespace before and after a directive]
[test: U+2028 before two directives]
[test: U+2028 before a directive and an icon]
[test: U+2028 before a directive and a class]
[test: U+2028 before a directive in a deeper line]
[test: U+2028 after a selected semicolon before a directive]
[test: U+2028 before a directive with a tab width of 0]
[test: U+2028 before a directive with tabs]
[test: U+2028 and U+2029 before two directives in two lines]
[test: U+2028 before a directive and a sibling]

mermaid.js は、区切り文字の後ろのコメント行を、
その前の空白とディレクティブごと取り除きます。
ノードの行はその後ろから続くので（`common.md` のコメント）、
コメント行が持つものは、ノードの字下げの数に入りません。
コメント行の後ろのディレクティブは、上と同じくノードの行を始めます。
コメント行は、その前のディレクティブとともに、
ノードの段に独立した行として置きます（[コメント](#コメント)を参照）。

[test: U+2028 before a comment line and a directive]
[test: U+2028 before a comment line and an indented directive]
[test: U+2028 before a directive, a comment line, and a directive]
[test: U+2028 before two comment lines and a directive]

区切り文字の後ろの単独の行のディレクティブや空行は、
コメントの後ろの空白だけの行で、他の場所の同じ行と同じに印字します。
ディレクティブは後ろの行と同じ段に置き（[ディレクティブ](#ディレクティブ)
を参照）、空行は 1 つの空行にします（[空行](#空行) を参照）。
Prettier は、2 つのものの間に書かれた空行を残し、連続する空行は 1 つにします。
区切り文字で終わる図のコメントと、後ろのノードの間に空行を 1 つ残す形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
mermaid.js はどちらの置き方も拒否します（既知の差異
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)）。
印字はそれを直しません。

[test: U+2028 before a directive line of its own]
[test: U+2028 before an empty line]

### 空白の文字

U+00A0、U+3000、U+FEFF は、字句解析器にとって空白です。
ノードの前では（行の先頭のディレクティブの後ろも含みます）、
どれも字下げの 1 文字で、印字は、[インデント](#インデント)の節のとおりに、
オプションの字下げ文字を置きます（2
つのディレクティブの間では[ディレクティブ](#ディレクティブ)のとおりです）。
形の後ろでは落とし、コメントの前では空白 1 つにします。
ノードのテキストと形のテキストの中では、テキストの文字なので残します。
mindmap のノードのテキストの中の NBSP（U+00A0）は、書かれたまま残します。
対象にするどの版でも、NBSP（U+00A0）を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
例は文字列で書かれていて、`\u00a0` は U+00A0、`\u3000` は U+3000、
`\ufeff` は U+FEFF です。

[test: U+00A0 in the indentation] [test: U+3000 in the indentation]
[test: U+FEFF in the indentation] [test: U+00A0 after the header]
[test: U+00A0 inside a node text] [test: U+00A0 inside a shape text]
[test: U+00A0 and U+3000 after a shape]
[test: U+00A0 before a comment after a shape]
[test: mindmap: a no-break space inside the text of a node]

形やアイコンの後ろに、その行で空白しか続かないときは、
U+2028 や U+2029 を含めてその空白を落とし、それがない行と同じように整形します。
`a (x)` の後ろに U+2028 か no-break space があるものは `a(x)` に、
`::icon( fa )` の後ろにあるものは `::icon(fa)` になります。
クラスの後ろの U+2028 と U+2029 も同じように落とします。
空白とタブは[飾り行](#飾り行)の規則に従います。
no-break space などのほかの空白文字はクラス名の一部なので、残します。
U+2028 か U+2029 の後ろから始まるコメント行は次の行に印字し、その前の行は、
コメント行がないときと同じように整形します。
`a (x)`、U+2028、`%% c` は、`a(x)` と、次の行の `%% c` になります。

[test: U+2028 after a shape with a space before it]
[test: U+2029 after a shape with a space before it]
[test: U+00A0 after a shape with a space before it]
[test: U+2028 after a shape at the end of the text]
[test: U+2028 after a shape of an icon node] [test: U+2028 after a padded icon]
[test: U+2028 after a padded class] [test: U+2028 after a blank shape]
[test: U+2028 after a directive after a shape]
[test: U+2028 after an ignored semicolon after a shape]
[test: U+00A0 at the end of a mindmap class name]
[test: U+3000 at the end of a mindmap class name]
[test: U+2028 between a shape and a comment]
[test: U+2029 between a shape and a comment]
[test: U+2028 and spaces between a shape and a comment]
[test: U+2028 between a blank shape and a comment]
[test: U+2028 between an icon and a comment]
[test: U+2028 between a class and a comment]
[test: U+2028 between a shape and a comment that starts with a directive]
[test: U+2028 between a shape and a directive]
[test: a shape and a comment without a separator]
