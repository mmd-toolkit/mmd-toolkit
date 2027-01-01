# Gitgraph formatting rules

English version: [gitgraph.md](./gitgraph.md)

決定した 26 項目を、書かれた AST から実装する整形規則です。
実行時に Mermaid を呼ばず、出力を再解析しません。
不可視文字はエスケープした固定テストに置きます。

## Rules

### Header

正確な `gitGraph` は、変えると拒否されるので保持し、書かれた方向は、
変えると図が変わるので保持します。
通常の隙間は `gitGraph LR:` または `gitGraph` とし、
キーワードと取るものの間の空白 1
つは[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブに与えます（Prettier は `return  x;` を `return x;` と印字します）。
見出し上の最初の文を次行へ移します。
方向のない見出しのコロンは、mermaid.js の文書の書き方に合わせて除きます。
文書は、コロンのない見出しを 30 回、コロンつきを 2 回書いています。
`gitGraph:` は `gitGraph` と印字し、対象にする版はどれも、
この 2 つの形を同じに読み、
同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
方向の後のコロンは残します。
mermaid.js はコロンのない `gitGraph LR` を拒否するためです。
コロンは方向に接し、`gitGraph LR :` は `gitGraph LR:` と印字します。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)が許すとおり、
接したコロンのほうが読みやすくなります。
見出しの語の終わりとして読め、離れたコロンは行末の前で 1 つだけ浮くからです。
対象にする版はどれも、二つの形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
ディレクティブが前にあるコロンも、方向の後のコロンと同じく残します。
対象にする版のうち、コロンのない見出しの次の行に文が続くと拒否し、
コロンがあれば受理するものがあるためです。
詳しくは [ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン)
を参照してください。
残す版は
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。
ディレクティブは、それがないときの隙間の空白の後に置きます。
コロンの前の隙間に空白はないので、
`gitGraph %%{x}%%:` は `gitGraph%%{x}%%:` と印字します。
[ディレクティブ](./flowchart.ja.md#ディレクティブ)の規則に従います。

[fixture: gitgraph/header/header-directive-before-colon-kept]

閉じていないディレクティブが後にあるコロンも、次の行に文が続く場合は残します。
`gitGraph:%%{x y` と次の行の `commit` は書かれたまま残します。

[fixture: gitgraph/header/header-colon-unclosed-directive-joins-next-line-kept]

そのディレクティブの後にコメントが先に来るときは、
ヘッダーにつながる文がないので、コロンを除きます。
`gitGraph:%%{x y`、`%% c`、`commit` の 3 行は、
最初の行を `gitGraph%%{x y` と印字します。

[fixture: gitgraph/header/header-colon-unclosed-directive-comment-removed]
[fixture: gitgraph/header/header-colon-unclosed-directive-blank-and-comment-removed]
[test: a header colon after a directive that is not closed, before a comment
with U+2028 in a gitGraph] [test: a header colon after a directive that is not
closed, before a comment with U+2029 in a gitGraph]

ヘッダーの `:` より前にある閉じていないディレクティブはヘッダーの行に残り、
`:` の後の文は次の行に移るので、文に接するコメントの前には空白を 1 つ置きます。
`gitGraph%%{x y:title a }%% b` は `gitGraph%%{x y:` と、
次の行の `title a } %% b` に印字します。
ほかの閉じていないディレクティブは文と同じ行に置くので、
`%%{x y commit%% b` のコメントは接したままです。
`accTitle:` と `accDescr:` の行では、
下に書くとおりコメントは接したままです（[Comments](#comments)を参照）。

[fixture: gitgraph/header/comment-after-statement-after-unclosed-directive-spaced]
[fixture: gitgraph/comments/comment-after-unclosed-directive-of-its-line-touching]

隠れた YAML ブロックが前にあるコロンは、通常は除きます。
`gitGraph ---`、ブロック、`--- :` は、
`---` のままコロンなしで印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
この形では、対象の版はコロンの有無で同じに読むか、両方を拒否します。
見出しの綴りは、[規則 3](./printed-form.ja.md#3-綴り)が与える形です。
mermaid.js の文書の例は、コロンなしで 30 回、コロンつきで 2 回書いています。

[fixture: gitgraph/header/header-yaml-before-colon]

10.9.8 は、コロン前の隠れた YAML を図のテキストとして読む場合があります。
アクセシビリティの題と説明の最後の値を比べます。
ブロックの中で開き、その中で閉じない文字列も比べます。
開いたままの節ごとに、その終わりより後の本文も比べます。
最初の文の前では、何も開いていなくてもブロックからの本文すべてを比べます。
後の 2 つの比較には、整形の表記の書き換えを先に適用します。
`options` の外のアクセシビリティ文とコメントを除きます。
`options` の中では、文字列内も含め空白をすべて除きます。
その外では、文字列の外の空白を除きます。
ブロック以降の文字列の中身も比べます。
表記を書き換えた後の中身が、元の文字列の中に同じ順で現れるかを比べます。
現れないものがあれば、違いに数えます。
gitGraph の commit のメッセージは比べません。
比較に違いがあれば、コロンを含めて図全体を書かれたまま残します。

[fixture: gitgraph/header/header-yaml-open-id-colon-kept]
[fixture: gitgraph/header/header-yaml-open-tag-colon-kept]
[fixture: gitgraph/header/header-yaml-empty-title-inline-commit-colon-kept]
[fixture: gitgraph/header/header-yaml-empty-title-before-first-commit-kept]
[fixture: gitgraph/header/header-yaml-empty-description-inline-commit-colon-kept]
[fixture: gitgraph/header/header-yaml-open-description-block-colon-kept]
[fixture: gitgraph/header/header-yaml-overwritten-title-inline-commit-colon-kept]
[fixture: gitgraph/header/header-colon-open-yaml-later-string-switch-kept]
[fixture: title-and-common-values/open-yaml-later-message-switch]
[fixture: title-and-common-values/open-yaml-later-bare-message-switch]

どの比較にも違いがなければ、方向のない見出しのコロンを除きます。

[fixture: gitgraph/header/header-yaml-options-colon-removed]
[fixture: gitgraph/header/header-yaml-options-string-spaces-colon-removed]
[fixture: gitgraph/header/header-yaml-closed-title-colon-removed]

ブロックの後の、単独の行にあるコロンは、その前の改行と一緒に除くので、
空の行は残りません。
コロンだけを除くと本文の先頭に空行が残りますが、
Prettier はブロックの先頭に空行を残さないので、
この形は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ブロックとそのコロンの間のコメントやディレクティブは、ブロックへの接続か、
最初の文の前での通常の字下げを保ちます。
コロンを除いても空行は残りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)の形で、Prettier はコメント行、
`;` だけの行、`x();` を、コメント行と `x();` の 2 行に印字します。
閉じていないディレクティブや、
その引数内のディレクティブがコロンの前にある場合も同じです。

[fixture: gitgraph/header/yaml-colon-after-comment]
[fixture: gitgraph/header/yaml-colon-after-inline-directive]
[fixture: gitgraph/header/yaml-colon-after-directive]
[fixture: gitgraph/header/yaml-colon-after-nested-directive]
[fixture: gitgraph/header/yaml-colon-after-unclosed-directive]
[fixture: gitgraph/header/yaml-colon-after-unclosed-directive-and-argument]
[fixture: gitgraph/header/yaml-colon-after-unclosed-directive-and-argument-at-end]
[fixture: gitgraph/header/header-yaml-colon-on-its-own-line]
[corpus fixture: gitgraph/header-hidden-before-colon]
[fixture: gitgraph/header/header-yaml-read-as-text-colon-on-its-own-line]

隠れた形の隙間と、
[`;` を含む行](./compatibility.ja.md#-を含む行)が残す行の境界は保持します。
そのような形がヘッダーの行に残す最初の文に、除くコロンが接していたときは、
`gitGraph` の後ろに空白を 1 つ置きます。
詳しくは [ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン)
を参照してください。

`gitGraph` と方向の間にある隠れた形の後の改行は、
改行の後の空白を改行の前に移した形を、mermaid.js が拒否するため、
保持します（詳しくは、
[隠れた DIRECTIVE と行末](../../spec/docs/diagrams/gitgraph.ja.md#隠れた-directive-と行末)
を参照）。
その前の隙間は通常の隙間で、空白 1 つになります。
形の後の同じ行の空白とタブの連なりも、
空白 1 つになります（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
`gitGraph  %%{}%%  LR:` は `gitGraph %%{}%% LR:` と印字します。

[fixture: gitgraph/header/hidden-before-direction]
[corpus fixture: gitgraph/header-hidden-before-direction]
[fixture: gitgraph/header/header-absent] [fixture: gitgraph/header/header-colon]
[fixture: gitgraph/header/header-colon-comment]
[fixture: gitgraph/header/header-colon-hidden-statement]
[fixture: gitgraph/header/header-colon-directive-line]
[fixture: gitgraph/header/header-colon-tab-blank-lines]
[fixture: gitgraph/header/header-hidden-before-colon]
[fixture: gitgraph/header/header-lr] [fixture: gitgraph/header/header-tb]
[fixture: gitgraph/header/header-bt]
[corpus fixture: gitgraph/spec-git-graph-851bf4f9]
[fixture: gitgraph/header/hidden-touching]

入力（エスケープ表記）: `"  gitGraph\t\ncommit\n"`

出力
([header/header-absent-output.mmd](../tests/fixtures/gitgraph/header/header-absent-output.mmd)):

```mmd
gitGraph
  commit
```

### Indentation

見出しは第 1 列に置きます。
第 1 列の見出しは、字下げした見出しより見つけやすくなります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
通常の本文の文・独立コメント・大域的なディレクティブは、
設定した 1 段下に置きます。
Prettier がブロックの中の行をそう印字するためです。
履歴は平坦なので branch の後に段を増やしません。
gitgraph の列に文法上の意味がないため、`tabWidth: 0` は空白 0 個、
`useTabs` は幅 0 でもタブ 1 個です。
その他の値の続きの列・隠れた形の閉じ・保護部分は変えません。

[fixture: gitgraph/indentation/indent-two]
[fixture: gitgraph/indentation/indent-four]
[fixture: gitgraph/indentation/indent-zero]
[fixture: gitgraph/indentation/tabs-normal]
[fixture: gitgraph/indentation/zero-tabs]

入力（エスケープ表記）:
`"gitGraph\ncommit\n      branch b\ncommit\nswitch main\n"`

出力
([indentation/indent-two-output.mmd](../tests/fixtures/gitgraph/indentation/indent-two-output.mmd)):

```mmd
gitGraph
  commit
  branch b
  commit
  checkout main
```

### Statements one per line

通常の本文の文は、1 行ずつ印字します。
[flowchart](./flowchart.ja.md#1-行に-1-文) が文をそれぞれの行に印字する、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形を、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がここに与えます。
見出しの行に書かれた文も、
flowchart と [ER 図](./er.ja.md#1-行に-1-文) と同じく、それぞれの行に移します。
共通の行値に見かけの操作語やセミコロンがあっても値のままです。
引用符内のセミコロンも文字です。
gitgraph に区切りのセミコロンはありません。
不正な隣接文やブロック後のセミコロンはコーパスで拒否を検査し、修復しません。

ヘッダーの行に `;` があることだけでは、文はその行に残りません。
文字列の中の `;` も同じです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]

[fixture: gitgraph/statements-one-per-line/eol-header-inline]
[fixture: gitgraph/statements-one-per-line/eol-title-owns-text]
[fixture: gitgraph/statements-one-per-line/eol-values-semicolon]

入力（エスケープ表記）: `"gitGraph:commit id:\"a\"\n"`

出力
([statements-one-per-line/eol-header-inline-output.mmd](../tests/fixtures/gitgraph/statements-one-per-line/eol-header-inline-output.mmd)):

```mmd
gitGraph
  commit id: "a"
```

### Blank lines

通常の連続空行は 1 行にし、文書と本文の端の通常空行は削除します。
コメントの前後にも同じ規則を使います。
Prettier は、空白とタブだけの行を空行として扱い、項目の間は最大 1 行にし、
ブロックや文書の先頭と末尾には残しません。
コメントの前後を含む通常の空行には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
引用値と、ディレクティブと隠れた形の内部の空行は、
値や字句上の役割に属するため保持します。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
隠れた形が LF を消費した後は、次の文に必要なときだけ予備の LF 1 つを保ちます。
文と文の間の予備の LF を除いた形は、拒否されます。
文書の終わりは設定の終端改行1つにし、見出しの直後の空行は削除します。
見出しと最初の文の間に EOL は必要ありません。
これらの端の形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の空行と本文末尾の行が与えます。
Prettier はブロックの先頭と末尾の空行を除き、本文の終わりに改行 1 つを置きます。
それ以外は予備の LF の後に通常の空行の規則を適用し、連続空行を1行、
空白だけの行を空行にします。
予備の LF は文法の要件です。

隠れた形の境界やセミコロンの保護で文が見出しの行に残っても、
その文の後置隠れた形の後は文と文の間として扱います。

[fixture: gitgraph/blank-lines/hidden-following-blanks]
[fixture: gitgraph/blank-lines/directive-star-interior-moved]

[fixture: gitgraph/blank-lines/header-statement-hidden]

[fixture: gitgraph/blank-lines/header-statement-semicolon]

[fixture: gitgraph/blank-lines/hidden-document-end]

[fixture: gitgraph/blank-lines/hidden-body-end]

[fixture: gitgraph/blank-lines/hidden-header-blanks]

[fixture: gitgraph/blank-lines/blank-collapse]
[fixture: gitgraph/blank-lines/blank-comment]
[fixture: gitgraph/blank-lines/blank-string-kept]
[fixture: gitgraph/blank-lines/block-and-directive]

入力（エスケープ表記）: `"\ngitGraph\n\n\ncommit\n \t\n\ncommit\n\n"`

出力
([blank-lines/blank-collapse-output.mmd](../tests/fixtures/gitgraph/blank-lines/blank-collapse-output.mmd)):

```mmd
gitGraph
  commit

  commit
```

### Operation spacing

通常の操作語・参照・オプションの間は、接していても空白 1 個にします。
Prettier は `return x;` のように、キーワードとその値の間に空白 1 個を置きます。
CSS 宣言の値が続く場合も、値の間は空白 1 個です。
操作語の後と通常の参照・オプションの部品の間の空白 1 個は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブに与える形です。
桁揃えはしません。
その理由は、
[桁をそろえるための余白](./printed-form.ja.md#桁をそろえるための余白)
にあります。
引用符なしの名前に必要な境界は残します。
これらの部品の 2 つの間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
コメントか隠れた形を含む隙間は、接触と物理境界を保持します。

[corpus fixture: gitgraph/gram-commit-glued-options]
[fixture: gitgraph/operation-spacing/gap-branch-quoted]
[fixture: gitgraph/operation-spacing/gap-branch-bare]
[fixture: gitgraph/operation-spacing/gap-merge]
[fixture: gitgraph/operation-spacing/touching-message-tag]
[fixture: gitgraph/operation-spacing/lined-up-tags]
[fixture: operation-spacing/directive-between-components]

入力（エスケープ表記）: `"gitGraph commit\"note\"tag:\"v\"\n"`

出力
([operation-spacing/touching-message-tag-output.mmd](../tests/fixtures/gitgraph/operation-spacing/touching-message-tag-output.mmd)):

```mmd
gitGraph
  commit msg: "note" tag: "v"
```

### Option colons

`id: "A"`、`msg: "M"`、`tag: "T"`、`type: NORMAL`、`parent: "A"`、
`order: 2` と印字します。
コロンは語に接し、通常の値の前は空白 1 個です。
このコロンはキーのコロンで、オプションが語に値を 1 つ与え、
繰り返したオプションは値を置き換えます。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 2 を参照してください。
オプションの語とコロンの間の注釈は、
大域的なディレクティブや選ばれたセミコロンも含めて残します。
その位置の通常の空白は不正です。
コロンの後のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
コロンの後の隠れた形（yaml ブロックやディレクティブ）の前にも、
同じ空白 1 個を置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が与える形で、
Prettier はキーのコロンの後のコメントをそのように印字します（`{ a:/* c */1 }` は
`{ a: /* c */ 1 }` になります）。
`commit id:---` の下の行にブロックがある形は、`commit id: ---` と印字します。
行の規則が無視する `;` がコロンとの間にあれば、隠れた形は `;` に接したままです。
`id:;%%{!}%%` はそのままです。

[fixture: gitgraph/hidden-yaml/option-consumed-lf]
[fixture: gitgraph/hidden-directives/option-consumed-lf]
[fixture: gitgraph/option-colons/semicolon-before-hidden-form-touching]
[fixture: gitgraph/option-colons/semicolon-in-directive-before-hidden-form]

[fixture: gitgraph/option-colons/colon-commit]
[fixture: gitgraph/option-colons/colon-order]
[corpus fixture: gitgraph/lex-option-global-before-colon]
[corpus fixture: gitgraph/lex-selected-semicolon-option-word-colon]
[fixture: option-colons/directive-beside-colon]

入力（エスケープ表記）:
`"gitGraph\ncommit id:\"A\" msg:\t\"M\" tag:  \"T\" type:HIGHLIGHT\n"`

出力
([option-colons/colon-commit-output.mmd](../tests/fixtures/gitgraph/option-colons/colon-commit-output.mmd)):

```mmd
gitGraph
  commit id: "A" msg: "M" tag: "T" type: HIGHLIGHT
```

### Order and repetitions

上書きされた id・type・メッセージ、反復や空の tag を含め、
オプションと文のすべての出現を原順序で印字します。
並べ替えたりスカラーを最終値だけに減らしたりしません。
スカラーか tag のオプションの順序を変えると、図が変わります。
`commit`、`branch`、`merge`、`cherry-pick` の文 2 つを入れ替えると、
図が変わります。
`cherry-pick` の `tag` オプション 2 つ、
または `id` オプション 2 つを入れ替えると、図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、
または `accDescr` ブロック 2 つを入れ替えると、
アクセシビリティのテキストが変わります。
`title` の代入 2 つを入れ替えると、図が変わります。

[fixture: gitgraph/order-and-repetitions/order-reverse-id]
[fixture: gitgraph/order-and-repetitions/order-reverse-type]
[fixture: gitgraph/order-and-repetitions/order-reverse-tags]
[fixture: gitgraph/order-and-repetitions/order-dedup-tags]
[corpus fixture: gitgraph/gram-merge-repeated-options]
[corpus fixture: gitgraph/db-overwritten-invalid-merge-id]
[fixture: gitgraph/order-and-repetitions/order-statements]
[fixture: gitgraph/order-and-repetitions/order-statements-branch]
[fixture: gitgraph/order-and-repetitions/order-statements-merge]
[fixture: gitgraph/order-and-repetitions/order-statements-cherry-pick]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-tags]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-ids]

入力（エスケープ表記）: `"gitGraph\ncommit tag:\"x\" tag:\"x\"\n"`

出力
([order-and-repetitions/order-dedup-tags-output.mmd](../tests/fixtures/gitgraph/order-and-repetitions/order-dedup-tags-output.mmd)):

```mmd
gitGraph
  commit tag: "x" tag: "x"
```

### Messages

素の文字列で書いたメッセージは `msg:` の後に印字し、
空のものや繰り返したものも含めて、どのメッセージも残します。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)のとおり、
`commit "fix"` は `commit msg: "fix"` と印字します。
書かれたまま印字する行では、素の文字列のままです。
`msg:` を足すと、mermaid.js がその行で無視する `;` が変わる行でも、
素の文字列のままにします。
`commit "style:""#x"id:"a;"` の id は `a` ですが、
`msg:` を足すと `a;` になります。
`;` のために何を書かれたまま残すかは、足す `msg:` と、
整形が足すすべての空白を含めた文で判定します。
2 回目の整形で何も変わらないようにするためです。

[fixture: gitgraph/messages/message-forms]
[fixture: gitgraph/messages/message-empty]
[fixture: gitgraph/messages/message-line-printed-as-written]
[fixture: gitgraph/title-and-common-values/open-yaml-later-bare-message-switch]
[fixture: gitgraph/messages/message-line-rule-kept]
[fixture: gitgraph/messages/message-lines-read-with-the-keyword]
[fixture: gitgraph/messages/message-lines-read-with-a-spaced-hidden-form]
[fixture: gitgraph/messages/message-lines-read-with-a-spaced-value]
[fixture: gitgraph/messages/message-lines-read-with-a-spaced-value-after-directive]
[fixture: gitgraph/messages/message-lines-read-without-a-touching-gap]
[fixture: gitgraph/messages/message-lines-read-without-a-gap-of-the-line-rule]

入力（エスケープ表記）:
`"gitGraph\ncommit \"bare\" msg:\"explicit\" \"last\"\n"`

出力
([messages/message-forms-output.mmd](../tests/fixtures/gitgraph/messages/message-forms-output.mmd)):

```mmd
gitGraph
  commit msg: "bare" msg: "explicit" msg: "last"
```

### Quotes

`StringLiteral` は完全な原文の範囲で印字し、エスケープを変えません。
`'` で囲まれた文字列は、内容に `'`、`"`、改行、バッククォート、`#`、
`<` がない限り、`"` で囲んで印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`singleQuote` は読みません。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
それ以外の再エンコードは行いません。

[fixture: gitgraph/quotes/quotes-one-form]
[corpus fixture: gitgraph/lex-string-escapes]
[fixture: gitgraph/quotes/single-quote-option]
[fixture: gitgraph/quotes/single-quote-sensitive-kept]

入力（エスケープ表記）: `"gitGraph\ncommit id:'A' msg:\"a'b\" tag:'a\"b'\n"`

出力
([quotes/quotes-one-form-output.mmd](../tests/fixtures/gitgraph/quotes/quotes-one-form-output.mmd)):

```mmd
gitGraph
  commit id: "A" msg: "a'b" tag: 'a"b'
```

### References

branch・checkout・merge の引用符で囲んだ参照は、
対象にするすべての版の字句解析器が引用符なしでも全体を読む場合、
mermaid.js の文書の例と同じく引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照）。
`branch "dev"` は `branch dev` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符なしで読める参照は、ASCII の英字、数字、`_` と、その間の `-`、`.`、
`/` からなり、ASCII の英字か `_` で始まるもので、
対象にする版のどれかが別のものとして読む名前を除きます。
その名前は次のとおりです。
`gitGraph`、`HIGHLIGHT`、`REVERSE`、`NORMAL`、`LR`、`TB` は、
大文字小文字を問わず、それだけの場合と、
語の一部でない文字の前の場合です（`lr-x`）。
`commit`、`branch`、`merge`、`cherry-pick`、`checkout`、`options` は、
大文字小文字を問わず、名前の全体がそれである場合です。
`switch` と `BT` は書かれたとおりの場合で、`title` で始まる名前も除きます。
そのため、`"commit-x"`、`"Title"`、`"bt"` は引用符を除き、`"Merge"`、`"lr-x"`、
`"switch"`、`"title1"` は引用符を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ほかの参照は引用符を残します。
文字列は引用符のとおり `"` で囲んで印字します。
空・空白のみ・Unicode・予約語・数字風の引用名もそのままです。

[fixture: references/plain-names-without-quotes]
[fixture: references/names-next-to-a-keyword-without-quotes]
[fixture: references/names-that-need-quotes]
[fixture: gitgraph/references/reference-forms]
[corpus fixture: gitgraph/lex-reference-reserved-quoted]
[corpus fixture: gitgraph/lex-reference-integer-quoted]
[fixture: gitgraph/references/reference-empty]

入力（エスケープ表記）:
`"gitGraph\nbranch a_b-c/d.e\nbranch \"titleA\"\ncheckout a_b-c/d.e\n"`

出力
([references/reference-forms-output.mmd](../tests/fixtures/gitgraph/references/reference-forms-output.mmd)):

```mmd
gitGraph
  branch a_b-c/d.e
  branch "titleA"
  checkout a_b-c/d.e
```

### Authored values

文字列と参照の両端・内部の空白、タブ、物理改行、Unicode、大小文字、エスケープ、
HTML、entity を保持します。
空値も leaf のままです。
tag の中の空白とタブの連なりは、空白 1 つで印字します。
tag は何からも参照されず、
mermaid.js は同じに描くからです（詳しくは
[同じに描かれる、テキストの中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
それ以外の綴りは、同一性と参照による検索に影響します。
id が空白の連なりだけ違う 2 つの commit は 2 つで、連なりを空白 1 つにすると、
対象にするどの版も 1 つしか描きません（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
commit の id の U+FEFF は、書かれたまま残します。
commit の id の U+2028、U+2029、NBSP は、変えると図が変わるので残します。
文字列や参照の値は変換後の Db から再構築せず、
エスケープを JavaScript として解釈しません。
物理 CR の変換は別途埋め込み先が行います。

[fixture: gitgraph/authored-values/tag-runs-collapsed]
[fixture: gitgraph/authored-values/tag-runs-css-kept]
[fixture: gitgraph/authored-values/inner-padding-change]
[fixture: gitgraph/authored-values/ids-differing-by-a-run-kept]
[fixture: gitgraph/authored-values/inner-runs-change]
[fixture: gitgraph/authored-values/inner-case-change]
[fixture: gitgraph/authored-values/inner-escape-spelling]
[corpus fixture: gitgraph/html-all-texts]
[corpus fixture: gitgraph/entity-all-fields]
[corpus fixture: gitgraph/db-compare-whitespace-id-lookups]

入力（エスケープ表記）: `"gitGraph\ncommit id:\" A \" tag:\" T \"\n"`

出力
([authored-values/inner-padding-change-output.mmd](../tests/fixtures/gitgraph/authored-values/inner-padding-change-output.mmd)):

```mmd
gitGraph
  commit id: " A " tag: " T "
```

### Order numbers

order の符号なし整数は、0、精度を失う整数、桁あふれも書かれた桁を保持します。
`9007199254740993` のような大きい数は、先頭の 0 も区切りもなく、
数の桁について
[規則 3](./printed-form.ja.md#3-綴り)が与える形にすでになっているので、
桁はそのままです。
変換後の倍精度浮動小数点数でなく `NumericLiteral` の原文を印字します。
order を使って branch を並べ替えません。
不正な符号・先頭 0・小数・指数形はコーパスの拒否例です。

[corpus fixture: gitgraph/number-zero]
[corpus fixture: gitgraph/number-precision]
[corpus fixture: gitgraph/number-overflow]
[fixture: gitgraph/order-numbers/precision-digits]

入力（エスケープ表記）: `"gitGraph:branch release order:9007199254740993\n"`

出力
([order-numbers/precision-digits-output.mmd](../tests/fixtures/gitgraph/order-numbers/precision-digits-output.mmd)):

```mmd
gitGraph
  branch release order: 9007199254740993
```

### Keyword case

操作語・見出しと `NORMAL`・`REVERSE`・`HIGHLIGHT` を正確な綴りで保持します。
他の大小文字は拒否されるので、別名を作りません。

[fixture: gitgraph/keyword-case/type-uppercase]

入力（エスケープ表記）:
`"gitGraph\ncommit type:NORMAL\ncommit type:REVERSE\ncommit type:HIGHLIGHT\n"`

出力
([keyword-case/type-uppercase-output.mmd](../tests/fixtures/gitgraph/keyword-case/type-uppercase-output.mmd)):

```mmd
gitGraph
  commit type: NORMAL
  commit type: REVERSE
  commit type: HIGHLIGHT
```

### Checkout aliases

`switch` は、後続 commit との位置を保ち、`checkout` と印字します。
履歴への効果は同じで、mermaid.js の文書の例では `checkout` を 160 回使い、
`switch` は一度も使っていないためです。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
未知の branch はどちらの語でも拒否します。

[fixture: gitgraph/checkout-aliases/alias-one-form]

入力（エスケープ表記）: `"gitGraph\nbranch b\nswitch main\ncheckout b\n"`

出力
([checkout-aliases/alias-one-form-output.mmd](../tests/fixtures/gitgraph/checkout-aliases/alias-one-form-output.mmd)):

```mmd
gitGraph
  branch b
  checkout main
  checkout b
```

### Cherry pick options

cherry-pick の id・parent・tag を原順序で残し、
通常の操作語とコロンの空白規則を適用します。
`cherry-pick` の `tag` オプション 2 つ、
または `id` オプション 2 つを入れ替えると、図が変わります。
上書き前の不正参照、空 parent、反復や空の tag も残します。
`id` は元コミットを指し、空 tag の削除は既定 tag を復活させ描画を変えます。
マージ元のコミットの `parent` の条件は受理側の責務です。

[fixture: gitgraph/cherry-pick-options/cherry-spacing]
[corpus fixture: gitgraph/gram-cherry-pick-repeated-options]
[corpus fixture: gitgraph/gram-cherry-pick-merge-parent]
[corpus fixture: gitgraph/gram-cherry-pick-empty-parent]
[corpus fixture: gitgraph/gram-cherry-pick-tags]
[corpus fixture: gitgraph/db-overwritten-invalid-source]
[corpus fixture: gitgraph/db-cherry-pick-only-empty-tags]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-tags]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-ids]

入力（エスケープ表記）:
`"gitGraph\ncommit id:\"A\"\nbranch b\ncommit id:\"B\"\ncheckout main\ncherry-pick tag:\"x\"id:\"B\"parent:\"A\"tag:\"\"\n"`

出力
([cherry-pick-options/cherry-spacing-output.mmd](../tests/fixtures/gitgraph/cherry-pick-options/cherry-spacing-output.mmd)):

```mmd
gitGraph
  commit id: "A"
  branch b
  commit id: "B"
  checkout main
  cherry-pick tag: "x" id: "B" parent: "A" tag: ""
```

### Title and common values

`title` は空白 1 個と外端だけ両端の空白を除いた非空値を印字します。
値の中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
空や空白のみなら裸の `title` です。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[fixture: title-and-common-values/title-directives-end-blanks-dropped]

`accTitle: value` と `accDescr: value` は、空白とタブについて、
キーのコロンの形で印字します（[規則 1](./printed-form.ja.md#1-記号の横の空白)。
Prettier は `x = {a : 1}` を `x = { a: 1 };` と印字します）。
空ブロックは、内側が空白とタブだけの波括弧に規則 1 が与えるとおり、
`{}` と印字します（Prettier は `x = { }` を `x = {};` と印字します）。
これらの行の値のテキストの後にディレクティブだけが続くときは、
題の場合と同じように印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。

[fixture: title-and-common-values/acc-directives-end-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-empty-directive-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-title-unclosed-empty-directive-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-descr-empty-directive-gap-printed]
[test: a whitespace character that is no space or tab before an empty directive after the accTitle line of a gitGraph]
[test: a whitespace character that is no space or tab before an empty directive after the accDescr line of a gitGraph]

gitGraph の `accDescr` の値の後の `%%` か、`%%{` の後ろに、
空白を除いて語の文字が続かないもの（`%%{}%%` など）の前の、
空白でもタブでもない空白文字は、その場に残します。
pie 図の [Accessibility lines](./pie.ja.md#accessibility-lines) と同じです。
その両側の空白とタブは、それぞれ空白 1 つにして印字します。
gitGraph の `title` は、後ろの `%%` の前に何があっても、
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
のとおりに印字します。
対象にする版のうち最も古い版が、
それを拒否するからです（詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: a no-break space before a comment after the accDescr line of a gitGraph]
[test: U+3000 before a comment after the accDescr line of a gitGraph]
[test: U+2003 before a comment after the accDescr line of a gitGraph]
[test: a whitespace character that is no space or tab before a comment after the accDescr line of a gitGraph]
[test: a no-break space before a directive and two spaces before a comment after the accDescr line of a gitGraph]
[test: a no-break space before a comment after the title of a gitGraph]

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックは、通常の隙間では、
接して書かれていても `accDescr` と `{` の間に空白 1 つを置きます。
1 行の中でその 2 つの間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
そこのコメントやディレクティブの横の改行と、セミコロンの配置は保ちます。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
Prettier は、
ブロックを開く `{` の前に空白を 1 つ置いて印字する（`class A{}` を `class A {}`
と印字する）ので、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブに、中身のあるブロックでもこの空白を与えます。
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
Db で LF 後の字下げが取り除かれるためです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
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
テキストの行末の、空白、タブ、
フォームフィードでない空白文字（たとえば no-break space）を、
書かれたまま残します。
ほかのところでは、空白やタブがその位置にあるときと同じ形で印字します。
最後でない行の行末の no-break space を空白に替えると、
対象にする版の一部は図の説明を別のものにして描くので、
その文字を残します（詳しくは
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
ディレクティブと共有の除去対象となるコメント領域は原文全体を保ちます。
空白だけの内側は、囲む空白を要する本文がないため `{}` と印字します。
タブ、改行、Unicode の空白も同じです。
空白とタブの内側については、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が `{}` を与えます。
Prettier は、何も入っていない波括弧を、
中に何も置かずに印字します（`x = { }` は `x = {};` と印字します）。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[test: accessibility blocks: gitgraph runs before an ignored semicolon that text follows]
[test: accessibility blocks: gitgraph runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: gitgraph runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: gitgraph no-break space before a comment line stays]
[test: accessibility blocks: gitgraph no-break space before a directive line after text stays]
[test: accessibility blocks: gitgraph no-break space in a block printed with the colon is left out]
[test: accessibility blocks: gitgraph no-break space on the line of the brace before a comment line]
[fixture: gitgraph/title-and-common-values/block-run-before-ignored-semicolon]
[fixture: gitgraph/title-and-common-values/blank-lines-at-the-ends-dropped]
[fixture: gitgraph/title-and-common-values/brace-on-a-later-line]
[fixture: gitgraph/title-and-common-values/description-opener-directive]
[test: accessibility blocks: gitgraph line joined by a comment line keeps its spaces]
[test: accessibility blocks: gitgraph line joined by a comment line before the brace]

[fixture: title-and-common-values/block-touching-with-text-fixed]
[fixture: title-and-common-values/empty-whitespace-interiors]
[test: gitgraph Unicode and tab interiors]
[fixture: title-and-common-values/block-trailing-whitespace]
[fixture: title-and-common-values/block-trailing-whitespace-closer-on-the-text-line]
[fixture: title-and-common-values/block-trailing-tab]
[fixture: title-and-common-values/block-trailing-before-comment-line]
[fixture: title-and-common-values/block-trailing-before-directive-line]
[fixture: title-and-common-values/block-trailing-before-closed-directive]
[fixture: title-and-common-values/block-trailing-semicolon]
[fixture: title-and-common-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: gitgraph no-break-space-at-line-ends]
[test: accessibility blocks: gitgraph line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: gitgraph line-separator-after-the-opening-brace]
[test: accessibility blocks: gitgraph no-break-space-before-brace-one-space]
[test: accessibility blocks: gitgraph whitespace-before-line-separators-kept]
[fixture: gitgraph/title-and-common-values/blank-line-kept]
[fixture: gitgraph/title-and-common-values/blank-line-run-collapsed]
[test: accessibility blocks: gitgraph whitespace-at-the-end-of-the-text]

コメントやディレクティブだけのブロックも注釈類を残します。
フロントマターの代替の扱いを含む反復・空値・出現位置を保持します。
固定した文法では、空行・コメント・ディレクティブを挟んでも、
行形式は次の物理行を取り込みません。
対象にする版のうち最も古い版は、空の `accTitle:` または `accDescr:` の後の、
空行・コメント行・ディレクティブを除いた次の行を値として読みます。
そのため、文のその行の部分と、
`accTitle` の値の後の `%%` か `%%{}%%` の前の空白、そうした `%%` が続くときの、
値の終わりの、行の規則が無視する `;` の両側の空白は、書かれたまま残します。
詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コロン後の波括弧は行値のままです。
同じ意味の外端だけを詰め、説明の内容と字句上の所有は変えません。

[fixture: gitgraph/title-and-common-values/title-trim]
[fixture: gitgraph/title-and-common-values/acc-value-on-next-line-kept]
[fixture: gitgraph/option-colons/statement-after-unread-acc-descr-and-space-kept]
[fixture: gitgraph/title-and-common-values/acc-title-percent-gap-kept]
[fixture: gitgraph/title-and-common-values/block-then-comment-kept]
[corpus fixture: gitgraph/title-next-line]
[fixture: gitgraph/title-and-common-values/common-repeats-empty]
[fixture: gitgraph/title-and-common-values/a11y-fixed]
[fixture: gitgraph/title-and-common-values/a11y-no-next-line]
[fixture: gitgraph/title-and-common-values/common-literal-not-string]
[fixture: gitgraph/title-and-common-values/common-move-front]
[corpus fixture: gitgraph/accdescr-block]
[fixture: gitgraph/title-and-common-values/block-asymmetric-fixed]
[corpus fixture: gitgraph/lex-description-block-only-comment]
[corpus fixture: gitgraph/lex-description-block-only-directive]
[fixture: gitgraph/title-and-common-values/title-next-trivia]
[fixture: gitgraph/title-and-common-values/block-opener-trivia]
[corpus fixture: gitgraph/common-title-only-whitespace]
[test: gitgraph/title-and-common-values/block-opener-join-fixed]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-comment-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-and-comment-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-no-final-newline-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-blanks-before-ignored-semicolon-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-spaced-directive-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-dash-directive-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-directive-and-empty-directive-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-and-directive-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-empty-directive-and-comment-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-comment-no-final-newline-blanks-kept]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-two-directives-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-unclosed-directive-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-ignored-semicolon-then-bare-opening-directive-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-title-tab-before-ignored-semicolon-then-comment-kept]
[fixture: gitgraph/title-and-common-values/acc-title-tab-before-ignored-semicolon-then-directive-blanks-dropped]

10.9.8 は `accTitle:%% note` の `%% note` を題として読みます。
そのため次の行の `accDescr:` は説明を始めます。
その次の `commit  id:"c"` は行全体が説明になるので、`id` の前の空白 2 つを残し、
引用符をコロンに接したままにします。

[fixture: title-and-common-values/acc-descr-after-inline-comment-keeps-commit]
[fixture: title-and-common-values/acc-title-after-unread-line-keeps-commit]

gitGraph は、次の 3 つの場所のうち最初のものから、その前の文との間にある空行、
コメント、ディレクティブも含めて、テキストの末尾までを書かれたまま残します。
そこでは、どの後続行が値になるか、除去でどの文が消えるかは判断しません。

- ディレクティブを取り除いた後にディレクティブが残る場合。
  `%%{%%{x}%%y}%%` の `%%{y}%%` がその例です。
  それがある行から残します。
  `%%{}%%` はディレクティブではないので、何も残しません。

  [test: gitgraph: unparsed removal after an empty accessibility line]
  [test: gitgraph: later statements after an unparsed removal]
  [test: gitgraph: a statement the second removal takes]
  [test: gitgraph: a statement the second removal takes over a line feed]

- 10.9.8 が隠れた YAML のブロックを図の本文として読む場合。
  その中で文字列が開いたままになることがあります。
  `accDescr {` がブロックの終わりでも開いていることもあります。
  `options` の区間も同じです。
  コメントの中の `"` と、アクセシビリティの文の値の中の `"` は、
  文字列を開きません。
  `options` から `end` までの中の `"` も開きません。
  その版がそう読むのは、そのブロックか上のブロックの開きの `---` を、
  目印として読まない場合です。
  値のない `accTitle:` か `accDescr:` の `:` の後で、
  その版が最初に読む行に `---` がある場合で、
  `accTitle:%%{}%% ---` のように `:` と同じ行も含みます。
  `%%{}%% ---` のように行の `---` の前に `%%` が残る場合も、
  その版はコメントとして読みます。

  [fixture: title-and-common-values/quoted-yaml-kept]
  [fixture: title-and-common-values/quoted-yaml-on-a-directive-line-kept]
  [fixture: title-and-common-values/quoted-yaml-quote-in-a-comment-spaced]
  [fixture: title-and-common-values/quoted-yaml-after-options-string-kept]
  [fixture: title-and-common-values/quoted-yaml-quote-in-options-spaced]
  [fixture: title-and-common-values/quoted-yaml-quote-after-endless-in-options-spaced]
  [fixture: title-and-common-values/quoted-yaml-after-name-with-options-kept]

  ブロックは、最初に本文として読むものから一続きに読みます。
  後のブロックの先頭から読み直しません。
  文字列や区間が開いたままなら、次の比較で違いがないときだけ、
  通常の配置を印字します。
  違いがあれば、その版の図が変わりうるためです。
  同じでなければ、何かが開いたままの最初のブロックから末尾まで残します。
  その範囲の説明ブロックは、`accDescr:` に書き換えません。

  - アクセシビリティの題と説明。
    題は最後の `accTitle`、説明はテキストのある最後の `accDescr` で、
    図に出るのはこの 2 つです。
    両端の空白を除き、空白の連続を空白 1 つにして比べます。

    [fixture: title-and-common-values/open-yaml-drawn-common-values-formatted]
    [fixture: title-and-common-values/open-yaml-description-before-later-description-spaced]

  - 開いたままの区間ごとの、区間の終わりより後の部分。
    アクセシビリティの文、コメント、文字列の外の空白は除いて比べます。
    ブランチ名のように、整形が変える表記は違いに数えません。

    [fixture: title-and-common-values/open-yaml-description-later-block-kept]
    [fixture: title-and-common-values/open-yaml-description-closed-before-later-block-spaced]
    [fixture: title-and-common-values/quoted-yaml-after-open-description-block-spaced]
    [fixture: title-and-common-values/quoted-yaml-after-open-description-block-later-block-kept]
    [fixture: title-and-common-values/open-yaml-description-branch-respelled]
    [fixture: title-and-common-values/open-yaml-options-later-end-kept]
    [fixture: title-and-common-values/quoted-yaml-after-open-options-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-in-string-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-inside-value-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-before-present-end-spaced]
    [fixture: title-and-common-values/open-yaml-options-end-after-colon-directive-kept]
    [fixture: title-and-common-values/open-yaml-options-end-after-brace-directive-kept]
    [fixture: title-and-common-values/open-yaml-options-end-in-description-kept]

  - ブロックの中で開き、その中で閉じない文字列。

    [fixture: title-and-common-values/quoted-yaml-kept]

  - そのブロック以降で読む文字列の中身。
    後で開く文字列も含みます。
    表記を書き換えた後の中身が、元の文字列の中に同じ順で現れるかを比べます。
    現れないものがあれば、違いに数えます。
    gitGraph の commit のメッセージは描かれないので、比べません。

    [fixture: title-and-common-values/open-yaml-later-string-switch-kept]

- 空の `accTitle:` か `accDescr:` の行が、改行を含むラベルや文字列など、
  ディレクティブを取り除いた後も複数行にわたる文の、1 行目を値に取る場合。
  その行の後から残します。
  10.9.8 はその後を別の区切りで読むので、閉じの引用符が文字列を開いたり、
  行の途中で `accTitle:` が始まったりします。

  [fixture: title-and-common-values/string-acc-title-continuation-kept]
  [fixture: title-and-common-values/string-acc-title-continuation-colon-on-next-line-kept]
  [fixture: title-and-common-values/string-acc-descr-block-continuation-brace-on-next-line-kept]
  [fixture: title-and-common-values/string-acc-descr-continuation-kept]
  [fixture: title-and-common-values/string-acc-descr-block-continuation-kept]
  [fixture: title-and-common-values/string-acc-descr-line-continuation-kept]
  [fixture: title-and-common-values/string-acc-title-in-mid-line-kept]
  [fixture: title-and-common-values/switch-in-kept-rest-as-written]

詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
を参照してください。

`accTitle:` か `accDescr:` の行で、値が U+2028 か U+2029 で終わり、
コメントの領域が続き、その後に `%%` だけの行があるものは、
その `%%` まで書かれたまま印字します。
mermaid.js はコメントの領域を、それを終える改行と一緒に取り除くので、
その後の行は値の行に続き、数える版のうち最も古い版は、`%%` の行を、
描画に出る値に取り込みます。
固定した文法はそれをコメントと読みます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
領域の後に空行かディレクティブの行が続くとき、またはテキストが終わるときは、
これまでどおり、その行と領域を独立した行に移します。
gitGraph の title はそう読まれません。
数える版のうち最も古い版が拒否するからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: gitgraph/title-and-common-values/accdescr-ls-comment-at-end-moved]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-kept]
[test: gitgraph/title-and-common-values/acctitle-ps-comment-then-percent-line-kept]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-at-end-kept]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-comment-lines-then-percent-line-kept]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-two-percent-lines-kept]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-percent-line-crlf-kept]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-blank-line-moved]
[test: gitgraph/title-and-common-values/acctitle-ls-comment-then-unclosed-directive-line-moved]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-kept]
[test: gitgraph/title-and-common-values/accdescr-ps-comment-then-percent-line-kept]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-at-end-kept]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-comment-lines-then-percent-line-kept]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-two-percent-lines-kept]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-percent-line-crlf-kept]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-blank-line-moved]
[test: gitgraph/title-and-common-values/accdescr-ls-comment-then-unclosed-directive-line-moved]

入力（エスケープ表記）: `"gitGraph\ntitle\t  A  B\t C  \n"`

出力
([title-and-common-values/title-trim-output.mmd](../tests/fixtures/gitgraph/title-and-common-values/title-trim-output.mmd)):

```mmd
gitGraph
  title A B C
```

### Escaped quotes

10.9.8 は文字列の中の逃がしを読みません。
10.9.8 は、逃がした `"` も含めて最初の `"` で文字列を閉じます。
後ろは別の区切りで読みます。
そこで空白を変えると、描くものが変わることがあります。
10.9.8 が開き、逃がした引用符で閉じる最初の文字列を探します。
その後が行の終わり、コメント、項目の名前なら、後ろを書かれたまま残します。
残す範囲は、10.9.8 がその文字列を開く文からです。
項目名は `id:`、`msg:`、`tag:`、`type:`、`parent:`、`order:` です。
大文字小文字は問いません。
引用符は、隠れた YAML とディレクティブとコメント行を除いた本文で探します。

[fixture: gitgraph/escaped-quotes/line-end-kept]
[fixture: gitgraph/escaped-quotes/comment-after-kept]
[fixture: gitgraph/escaped-quotes/comment-then-escaped-quote-kept]
[fixture: gitgraph/escaped-quotes/option-after-kept]
[fixture: gitgraph/escaped-quotes/option-in-capitals-kept]
[fixture: gitgraph/escaped-quotes/quote-joined-by-a-removal-kept]
[fixture: gitgraph/escaped-quotes/name-with-options-kept]
[fixture: gitgraph/escaped-quotes/quote-opened-in-an-earlier-statement-kept]

次の場合、この文字列は飛ばします。
後の行で 2 つの読みが一致するためです。
引用符の後で 10.9.8 がコメントを読み、木の文字列が同じ行の 1 つの `"` で閉じて、
後にコメントしかない場合。
引用符の後の同じ行に何もないか、`"` のないコメントだけが続き、
木の文字列が後の行の 1 つの `"` で閉じて、その行の `"` の後に何もなく、
そこまでを 10.9.8 がアクセシビリティの文とコメントだけとして読む場合。
どちらも、`"` は逃がしがなく、前に `%%` がないものに限ります。

[fixture: gitgraph/escaped-quotes/comment-after-quote-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-quote-spaced]
[fixture: gitgraph/escaped-quotes/percent-comment-before-accessibility-line-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-empty-line-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-another-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-block-spaced]
[fixture: gitgraph/escaped-quotes/accessibility-line-after-statement-kept]

`"` の前に `%%` がある場合は、整形後も同じ図でも残します。

[fixture: gitgraph/escaped-quotes/comment-mark-before-quote-kept]

10.9.8 がその先を拒否する場合は、必要より多く残します。

その引用符の後の同じ行にほかのものが続く場合もあります。
その場合、10.9.8 は整形の前も後も図を拒否します。
どの文字列も何も残しません。

[fixture: gitgraph/escaped-quotes/word-after-spaced]

入力（エスケープ表記）:
`"gitGraph\ncommit   id:\"a\"\ncommit   id:\"F\\\"\ncommit   id:\"\ncheckout main\ncommit   id:\"\naccDescr: \"\n"`。

出力
([escaped-quotes/line-end-kept-output.mmd](../tests/fixtures/gitgraph/escaped-quotes/line-end-kept-output.mmd)):

```mmd
gitGraph
  commit id: "a"
commit   id:"F\"
commit   id:"
checkout main
commit   id:"
accDescr: "
```

### Multiline values

`printWidth` で操作語・オプション・値を折り返しません。
オプションを次の行に折り返した形は、拒否されるためです。
引用値の物理行、続きの列、内部の空行を保持します。
説明本文は前述の共有の字下げを使い、
隠れた形が消費した LF の隙間は専用の保持規則に従います。

[fixture: gitgraph/multiline-values/long-kept]
[fixture: gitgraph/multiline-values/multiline-string]
[fixture: gitgraph/multiline-values/block-columns-fixed]

入力（エスケープ表記）:
`"gitGraph\ncommit id:\"a-very-long-identifier-that-stays-written\" msg:\"long authored message with several words\" tag:\"release-with-a-long-tag\" type:HIGHLIGHT\n"`
({"printWidth": 20})

出力
([multiline-values/long-kept-output.mmd](../tests/fixtures/gitgraph/multiline-values/long-kept-output.mmd)):

```mmd
gitGraph
  commit id: "a-very-long-identifier-that-stays-written" msg: "long authored message with several words" tag: "release-with-a-long-tag" type: HIGHLIGHT
```

### Comments

通常の独立コメントは本文 1 段、見出し前は第 1 列へ揃えます。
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
mark と本文を保持します。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
その行の終わりの空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
図固有のコメントの LS/PS は内容です。
文字列とブロックはパーセント記号 2 つで始まるテキストを自身の内容として持ち、
行値はその前で終わります。
共通の削除領域は完全な原文の範囲を保持します。

[fixture: gitgraph/comments/comment-text-as-written]
[fixture: gitgraph/comments/comment-placement]
[fixture: gitgraph/comments/comment-bare-triple]
[fixture: gitgraph/comments/comment-in-values]
[corpus fixture: gitgraph/comment-string]
[corpus fixture: gitgraph/comment-between-mark-characters]
[corpus fixture: gitgraph/comment-native-ls-content]

`accTitle:` と `accDescr:` の行のテキストに接するコメントは、
接したままにします。
10.9.8 が行の終わりまでを読むので、`%%` の前の空白は、
その版が描くテキストの一部になるためです（詳しくは
[最も古い版が末尾まで読むアクセシビリティの行](./compatibility.ja.md#最も古い版が末尾まで読むアクセシビリティの行)
を参照）。

[fixture: comments/comment-after-accessibility-line-kept]

10.9.8 は、値のない `accTitle:` と `accDescr:` の次の行を値として読むので、
その行のコメントも、手前に書かれた間隔を保ちます。

[fixture: comments/comment-on-value-line-kept]
[fixture: comments/comment-spaced-on-value-line-kept]
[fixture: comments/brace-comment-on-value-line-kept]

入力（エスケープ表記）:
`"  %% before\ngitGraph %% header\ncommit%% glued\ncommit  %% apart\n    %% last\n"`

出力
([comments/comment-placement-output.mmd](../tests/fixtures/gitgraph/comments/comment-placement-output.mmd)):

```mmd
%% before
gitGraph %% header
  commit %% glued
  commit %% apart
  %% last
```

[fixture: gitgraph/comments/hidden-comment-indentation]

### Global directives

大域的なディレクティブの内容と順序を保持します。
同じ設定を指定する大域的な `init` ディレクティブ 2 つを入れ替えると、
図が変わります。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
元は同じ行で、見出しと文の間か 2 つの文の間にある閉じたディレクティブは、
独立した行に置きます。
`gitGraph%%{wrap}%% commit` の `%%{wrap}%%` は、
`gitGraph` と `commit` の間の行になります。
詳しくは [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください。
ディレクティブが閉じていない場合と、コメントと並ぶ場合は、
ディレクティブを次の単位に付け、右側の接触・分離は保ち、左側の接触は切ります。
通常の独立した開始位置だけ本文 1 段へ揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したディレクティブ行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
文字列内部、語とコロンの間、EOF に達する未閉鎖の形も保持します。
中身を解析しない本文と独立した設定効果を再構築しません。
語の単位の途中での分断は仕様どおり拒否します。

[fixture: gitgraph/global-directives/header-to-body]

[fixture: gitgraph/global-directives/directive-sides]
[fixture: gitgraph/global-directives/directive-lines]
[corpus fixture: gitgraph/directive-commit-id]
[corpus fixture: gitgraph/directive-in-string]
[corpus fixture: gitgraph/directive-open-after-header]
[fixture: gitgraph/global-directives/directive-order-change]

入力（エスケープ表記）:
`"gitGraph\ncommit id%%{wrap}%%:\"A\"\ncommit id:%%{wrap}%% \"B\"\n"`

出力
([global-directives/directive-sides-output.mmd](../tests/fixtures/gitgraph/global-directives/directive-sides-output.mmd)):

```mmd
gitGraph
  commit id%%{wrap}%%: "A"
  commit id: %%{wrap}%% "B"
```

### Hidden yaml

yaml-ブロックの `GitgraphIgnoredText` は、
見出し・オプション・名前・`textAfter`・本文の所有位置に、
内部の共通注釈類を含む完全な原文の範囲で保持します。
隠れた `---` ブロックを開く行の末尾の空白とタブは除きます（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
範囲外の消費 LF は残し、閉じの余白は、
文に必要なときに残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
範囲外の予備の LF と端の空行は [空行](#blank-lines) に従います。
直前に LF を足しません。
本文の開始記号は 1 段にでき、内部と閉じの列は変えません。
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
空の本文・3 本の区切り行・後の有効な閉じ記号・複数の形も、中身を解析しません。
先に始まった文字列・ブロック・行値の所有も変えません。
境界の移動や両端の空白の除去は受理を失わせるためです。

[corpus fixture: gitgraph/lex-yaml-invalid-body]
[corpus fixture: gitgraph/lex-hidden-yaml-before-option-value]
[fixture: gitgraph/hidden-yaml/yaml-close-indent-invalid]
[corpus fixture: gitgraph/lex-hidden-yaml-commit-closing-space]
[corpus fixture: gitgraph/lex-yaml-empty-body]
[corpus fixture: gitgraph/lex-yaml-three-adjacent-fences]
[corpus fixture: gitgraph/lex-yaml-two-nonempty-in-gap]
[corpus fixture: gitgraph/lex-yaml-block]
[corpus fixture: gitgraph/lex-yaml-common-init-effect]
[corpus fixture: gitgraph/lex-hidden-yaml-closer-skips-nonboundary]
[corpus fixture: gitgraph/lex-hidden-yaml-commit-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-commit-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-branch-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-branch-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-branch-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-checkout-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-checkout-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-checkout-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-switch-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-switch-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-switch-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-merge-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-merge-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-merge-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-cherry-pick-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-cherry-pick-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-cherry-pick-eof]
[corpus fixture: gitgraph/lex-hidden-yaml-block-closing-space]
[corpus fixture: gitgraph/lex-hidden-yaml-block-spare-lf]
[corpus fixture: gitgraph/lex-hidden-yaml-block-eof]
[corpus fixture: gitgraph/header-hidden-before-colon]
[corpus fixture: gitgraph/header-hidden-before-direction]
[corpus fixture: gitgraph/header-two-hidden-forms]
[corpus fixture: gitgraph/lex-hidden-yaml-before-branch-name]
[corpus fixture: gitgraph/lex-hidden-yaml-before-type]
[corpus fixture: gitgraph/lex-hidden-yaml-before-order]
[corpus fixture: gitgraph/lex-yaml-string]
[corpus fixture: gitgraph/lex-hidden-yaml-global-comment-body]
[corpus fixture: gitgraph/lex-hidden-yaml-opener-tab]
[corpus fixture: gitgraph/lex-yaml-empty-then-nonempty]
[fixture: gitgraph/hidden-yaml/standalone-closing-padding]
[fixture: gitgraph/hidden-yaml/option-consumed-lf]

入力（エスケープ表記）: `"gitGraph commit id:---\nopaque\n---\n\"root\"\n"`

出力
([hidden-yaml/option-consumed-lf-output.mmd](../tests/fixtures/gitgraph/hidden-yaml/option-consumed-lf-output.mmd)):

```mmd
gitGraph
  commit id: ---
opaque
---
"root"
```

### Hidden directives

ディレクティブの `GitgraphIgnoredText` は隠れた YAML
と同じく原文と境界を保持し、9 種すべての文の後置部分でも同じです。
次行に `commit` が続く `commit%%{}%% ` の末尾の空白は残します。
空白を除く [決まり 1](./printed-form.ja.md#1-記号の横の空白) の形 `commit%%{}%%`
を、対象にする版の mermaid.js のうちいくつかが拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これは、mermaid.js が規則 1 の空白を許さない所の 1 つです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
図固有の形は大域的なディレクティブと別です。
空・記号・複数行の内容と、先行する文字列やブロックの所有を残します。
不成立の閉じ記号は後の閉じ記号まで内容になるか、図固有のコメントとして扱います。
分類を変える境界は足しません。
必須部品が欠けた入力は拒否します。
2 行目以降がすべて `*` で始まるものは、
行を[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。

[fixture: gitgraph/hidden-directives/hidden-directive-body]

[fixture: gitgraph/hidden-directives/body-star-interior-moved]
[corpus fixture: gitgraph/lex-option-before-type-value-hidden]
[corpus fixture: gitgraph/lex-hidden-directive-commit-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-commit-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-closer-skips-nonboundary]
[corpus fixture: gitgraph/lex-hidden-directive-common-init-effect]
[corpus fixture: gitgraph/lex-hidden-directive-unknown-content]
[corpus fixture: gitgraph/lex-hidden-directive-string]
[corpus fixture: gitgraph/lex-hidden-directive-commit-eof]
[corpus fixture: gitgraph/lex-hidden-directive-branch-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-branch-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-branch-eof]
[corpus fixture: gitgraph/lex-hidden-directive-checkout-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-checkout-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-checkout-eof]
[corpus fixture: gitgraph/lex-hidden-directive-switch-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-switch-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-switch-eof]
[corpus fixture: gitgraph/lex-hidden-directive-merge-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-merge-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-merge-eof]
[corpus fixture: gitgraph/lex-hidden-directive-cherry-pick-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-cherry-pick-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-cherry-pick-eof]
[corpus fixture: gitgraph/lex-hidden-directive-title-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-title-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-title-eof]
[corpus fixture: gitgraph/lex-hidden-directive-acctitle-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-acctitle-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-acctitle-eof]
[corpus fixture: gitgraph/lex-hidden-directive-accdescr-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-accdescr-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-accdescr-eof]
[corpus fixture: gitgraph/lex-hidden-directive-block-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-block-spare-lf]
[corpus fixture: gitgraph/lex-hidden-directive-block-eof]
[corpus fixture: gitgraph/lex-hidden-directive-before-branch-name]
[corpus fixture: gitgraph/lex-hidden-directive-before-checkout-name]
[corpus fixture: gitgraph/lex-hidden-directive-before-merge-name]
[corpus fixture: gitgraph/lex-option-between-options-hidden]
[corpus fixture: gitgraph/lex-option-before-message-hidden]
[corpus fixture: gitgraph/lex-branch-between-name-order-hidden]
[corpus fixture: gitgraph/lex-hidden-directive-block]
[corpus fixture: gitgraph/lex-hidden-directive-fallback-complete-statement]
[corpus fixture: gitgraph/lex-hidden-directive-between-option-value]
[fixture: gitgraph/hidden-directives/hidden-add-boundary-invalid]
[fixture: gitgraph/hidden-directives/standalone-closing-padding]
[test: gitgraph/hidden-directives/hidden-physical-multiline]
[fixture: gitgraph/hidden-directives/option-consumed-lf]
[fixture: gitgraph/hidden-directives/commit-closing-padding]

入力（エスケープ表記）: `"gitGraph commit id:%%{!}%%\n'root'\n"`

出力
([hidden-directives/option-consumed-lf-output.mmd](../tests/fixtures/gitgraph/hidden-directives/option-consumed-lf-output.mmd)):

```mmd
gitGraph
  commit id: %%{!}%%
"root"
```

### Semicolons

すべてのセミコロンを残します。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形します。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]

ヘッダーと最初の文の間で改行すると、行の規則が無視する `;` が変わる場合は、
2 つを 1 行に残します。
style・classDef の走査、コロンとハッシュ記号の空白、大小文字、反復、
ディレクティブが再結合する条件を満たす語と LS/PS の境界を残します。
選ばれたセミコロンの削除は別の選択を起こして描画を変えます。
単位の途中での分断は拒否します。

[fixture: gitgraph/semicolons/native-commit-value]
[fixture: gitgraph/semicolons/semicolon-header-moved]
[corpus fixture: gitgraph/style-both-words]
[corpus fixture: gitgraph/style-colon-space]
[corpus fixture: gitgraph/style-tag-three-semicolons]
[corpus fixture: gitgraph/style-directive-rejoins]
[fixture: gitgraph/semicolons/semicolon-cross-trigger]
[fixture: gitgraph/semicolons/semicolon-remove-selected]
[corpus fixture: gitgraph/style-ls-segment]

入力（エスケープ表記）: `"gitGraph title style:#a;b\n"`

出力
([semicolons/semicolon-header-moved-output.mmd](../tests/fixtures/gitgraph/semicolons/semicolon-header-moved-output.mmd)):

```mmd
gitGraph
  title style:#a;b
```

### Trailing whitespace

通常の見出しと完成したオプション・名前・数値・ブロックの外側にある、
無害な ASCII 行末空白を削除します。
共通の行値には外端の規則を使います。
文字列・ディレクティブと隠れた形の内部、保護部分、続きの行の末尾は原文を保持し、
コメントは [Comments](#comments) に従います。
隠れた形の後の空白とタブは、
文に必要なときだけ残します（詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照）。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: gitgraph/trailing-whitespace/trailing-safe]
[fixture: gitgraph/trailing-whitespace/trailing-string-kept]
[corpus fixture: gitgraph/lex-hidden-directive-commit-eof]
[fixture: gitgraph/trailing-whitespace/hidden-eof-padding]

入力（エスケープ表記）:
`"gitGraph \t\ncommit id:\"A\"  \nbranch b order:2\t\naccDescr {D}\t"`

出力
([trailing-whitespace/trailing-safe-output.mmd](../tests/fixtures/gitgraph/trailing-whitespace/trailing-safe-output.mmd)):

```mmd
gitGraph
  commit id: "A"
  branch b order: 2
  accDescr: D
```

### Line terminators and unicode

共通の埋め込み先の改行規則を使い、
物理 CR/CRLF を LF にして `endOfLine` で出力します。
値・ブロック・隠れた形の内部も同じです。
内容の LS/PS/NBSP/BOM は保持し、共通の行値の外端からだけ共通空白を除きます。
gitGraph のコミットの id の末尾の U+FEFF は、書かれたまま残します。
U+FEFF を空白に置き換えても、消しても、対象にするどの版でも、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
通常のブロック開始記号の空白は結合できます。
構造上の非 ASCII 区切りは拒否を保ちます。
先頭 BOM は埋め込み先の Prettierの扱いに従い、バイト同一は保証しません。

[test: gitgraph/line-terminators-and-unicode/eol-cr]
[test: gitgraph/line-terminators-and-unicode/eol-crlf]
[test: gitgraph/line-terminators-and-unicode/eol-string-crlf]
[test: gitgraph/line-terminators-and-unicode/eol-block-cr]
[test: gitgraph/line-terminators-and-unicode/eol-hidden-crlf]
[test: gitgraph/line-terminators-and-unicode/eol-output-crlf]
[test: gitgraph/line-terminators-and-unicode/eol-output-cr]
[test: gitgraph/line-terminators-and-unicode/unicode-values]
[test: gitgraph/line-terminators-and-unicode/unicode-line-trim]
[test: gitgraph/line-terminators-and-unicode/unicode-leading-bom]
[corpus fixture: gitgraph/div-detect-bare-before-header-ls]
[test: gitgraph/line-terminators-and-unicode/unicode-to-lf-change]
[test: gitGraph: a U+FEFF at the end of the id of a commit]

入力（エスケープ表記）: `"gitGraph\rcommit id:\"A\"\r"`

出力（エスケープ表記）: `"gitGraph\n  commit id: \"A\"\n"`

### Frontmatter yaml

安全な実フロントマターだけ既存の YAML 整形処理に渡します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正・HTML の危険がある YAML、区切りを作る出力は書かれたままです。
フロントマターに `title: <a` があり、
`gitGraph` の下に `accTitle: b="c">d` がある場合、
アクセシビリティ行は書かれたまま印字します。
フロントマターの中で始まるタグは、
その下の読みを変えることがあるためです（詳しくは
[フロントマターの中で始まる HTML タグ](./compatibility.ja.md#フロントマターの中で始まる-html-タグ)
を参照）。
YAML は `tabWidth` 0 でも共有の正の最小字下げを使います。
見出し前に保持する隠れたテキストがあれば、コメント、単独行の注釈類、
`---` の行の前の先頭 LF、再走査で読む形、
実際の形と隠れた形の順序を含む前置部分を残します。
そのまわりの行の整え方は、
[隠れた形のあるヘッダーより前の行](./compatibility.ja.md#隠れた形のあるヘッダーより前の行)
にあります。
`title: Ignored` を含む前置部分の先頭 LF を削除すると、対象にする版はどれも、
書かれた形では描かないタイトル `Ignored` を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
隠れた形は YAML 整形処理に渡しません。

[fixture: gitgraph/frontmatter-yaml/frontmatter-safe]
[fixture: gitgraph/frontmatter-yaml/prefix-promote-change]
[fixture: gitgraph/frontmatter-yaml/prefix-malformed-yaml-kept]
[fixture: gitgraph/frontmatter-yaml/prefix-retained]
[corpus fixture: gitgraph/detect-block-after-real-frontmatter]
[corpus fixture: gitgraph/lex-hidden-directive-second-scan]
[corpus fixture: gitgraph/frontmatter-html]
[corpus fixture: gitgraph/div-frontmatter-invalid-yaml]
[corpus fixture: gitgraph/div-frontmatter-cross-title-value]
[fixture: gitgraph/frontmatter-yaml/frontmatter-zero-minimum]
[fixture: gitgraph/frontmatter-yaml/frontmatter-zero-invalid]
[fixture: gitgraph/frontmatter-yaml/frontmatter-delimiter-padding]
[fixture: gitgraph/frontmatter-yaml/frontmatter-indented]

入力（エスケープ表記）:
`"---\ntitle:   T\nconfig: {gitGraph: {mainBranchName: trunk, mainBranchOrder: 3}}\n---\ngitGraph\ncommit\n"`

出力
([frontmatter-yaml/frontmatter-safe-output.mmd](../tests/fixtures/gitgraph/frontmatter-yaml/frontmatter-safe-output.mmd)):

```mmd
---
title: T
config: { gitGraph: { mainBranchName: trunk, mainBranchOrder: 3 } }
---
gitGraph
  commit
```

### Final newline

通常の受理ファイルは設定した終端改行 1 個で終えます。
見出しのみ、最後の操作文、通常のコメント、空ブロックも同じです。
Prettier は、文書を改行 1 個で終え、末尾に空行を残しません。
通常の末尾空行列は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従って除きます。
保持する前置部分の境界は残し、
閉じた隠れた形にも閉じていないディレクティブの後にも、終端 LF を足します。
共通のファイル終端を使いながら、消費 LF の境界を守ります。

[corpus fixture: gitgraph/header-eof]
[fixture: gitgraph/final-newline/final-commit]
[fixture: gitgraph/final-newline/final-comment]
[fixture: gitgraph/final-newline/final-block]
[fixture: gitgraph/trailing-whitespace/hidden-eof-padding]
[fixture: gitgraph/final-newline/final-open-global]
[corpus fixture: gitgraph/div-detect-c4container-comment-eof]

入力（エスケープ表記）: `"gitGraph\naccDescr{}"`

出力
([final-newline/final-block-output.mmd](../tests/fixtures/gitgraph/final-newline/final-block-output.mmd)):

```mmd
gitGraph
  accDescr {}
```

### Specified readings

既知の差異は仕様の受理と Db の読みを使います。
単独ファイルの解析失敗は構文エラーを報告し、
Markdown は埋め込みを辞退して図の本文を埋め込み先に返します。
語内のディレクティブと選ばれたセミコロンを結合して修復しません。
フロントマターの HTML は本文だけの読み、
中身を解析しない不正な YAML は架空の設定や素の mermaid.js の Db
を補わない扱いです。
C4 検出と単独のパーセントの行の差異も新設せず既存の識別子に従います。
素の mermaid.js による拒否には素の mermaid.js の Db がありません。
空の引用符付きオプションと空の説明ブロックは受理したままです。

[corpus fixture: gitgraph/div-directive-in-commit]
[corpus fixture: gitgraph/div-style-semicolon-in-order-number]
[corpus fixture: gitgraph/div-frontmatter-cross-title-value]
[corpus fixture: gitgraph/div-frontmatter-invalid-yaml]
[corpus fixture: gitgraph/div-detect-c4container-comment-eof]
[corpus fixture: gitgraph/div-detect-bare-before-header-ls]
[corpus fixture: gitgraph/gram-commit-empty-values]
[corpus fixture: gitgraph/common-block-only-whitespace]

たとえば `gitGraph\ncom%%{wrap}%%mit id:"A"` は構文エラーです。
修復した出力は作らず、Markdown は図の本文を埋め込み先に返します。

### Markdown fences

共通の Markdown 経路で外側の字下げを除いた図の本文に同じ規則を使います。
ヘッダーと同じ行の文は、
[ER 図](./er.ja.md#1-行に-1-文)と
[Gantt チャート](./gantt.ja.md#1-行に-1-文)と同じく、自分の行に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
[Statements one per line](#statements-one-per-line)を参照してください。
囲み・リスト・引用の字下げと改行は埋め込み先が担います。
図の本文の最終行の余白は、最後の隠れた形の境界の空白も含めて、
埋め込み先が取り除きます。
図の本文の途中の隠れた形の後の空白とタブは、文に必要なときだけ残します。
詳しくは
[隠れた形の後の空白とタブ](./compatibility.ja.md#隠れた形の後の空白とタブ)
を参照してください。
Markdown の埋め込み先は、最終行の末尾の空白とタブの余白を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の形にします。
Prettier は、囲みの本文が `commit%%{}%% ` で終わるとき、
隠れた形の後の空白を除いて印字します。
埋め込み先の出力と冪等性、図の本文の Db・木・原文を別々に検査します。

[test: gitgraph Markdown: top-level] [test: gitgraph Markdown: list]
[test: gitgraph Markdown: quote] [test: gitgraph Markdown: zero]
[test: gitgraph Markdown: tabs] [test: gitgraph Markdown: hidden-gap]
[test: gitgraph Markdown: hidden-boundary] [test: gitgraph Markdown: preheader]
[test: gitgraph Markdown: frontmatter]
[test: gitgraph Markdown: global-and-semicolons]
[test: gitgraph Markdown: final-comment]
[test: gitgraph Markdown: final-hidden-padding]
[test: gitgraph Markdown: rejected]

入力（エスケープ表記）:

````json
"```mermaid\ngitGraph:commit id:\"Fence\"\n```\n"
````

出力（エスケープ表記）:

````json
"```mermaid\ngitGraph\n  commit id: \"Fence\"\n```\n"
````
