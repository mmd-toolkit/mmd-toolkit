# Ishikawa の整形規則

English version: [ishikawa.md](./ishikawa.md)

[Ishikawa の構文](../../spec/docs/diagrams/ishikawa.ja.md) と
[木](../../spec/docs/ast/ishikawa.ja.md) を整形する規則です。
Db が等しい複数の形があるときは、選ぶ理由を記します。

エスケープ例は完全な JSON 文字列です。
`\n`、`\r`、`\t`、`\u2028`、`\u2029` は文字を表します。
例は固定した版の mermaid.js で検査しています。
入力を拒否する場合（既知の差異）を除き、
mermaid.js は各入力とその出力を同じ Db として読みます。
通常のテストは Mermaid を動かさず、木と記録した結果を使います。

## Rules

### Header

見出しは 1 列目に置き、書かれた大文字小文字と名前によらず、
小文字で `-beta` のない `ishikawa` と印字します。
`IsHiKaWa-BeTa` と `ISHIKAWA` は `ishikawa` になります。
[規則 3](./printed-form.ja.md#3-綴り)が小文字の綴りを与えます。
mermaid.js の文書には小文字の `ishikawa-beta` の例が 1 つあり、
ほかの大文字小文字の例はないためです。
`-beta` のない見出しの名前も、この規則が与えます。
この図を持つ対象の版は、どれも、記録した `IsHiKaWa-BeTa`、`ISHIKAWA`、
`IsHiKaWa`、`ishikawa-beta` を読み、
`ishikawa` と同じに描くからです（詳しくは
[ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
1 列目の見出しは、字下げした見出しより見つけやすくなります。

[fixture: ishikawa/header/header-column]
[fixture: ishikawa/header/header-stable]
[fixture: ishikawa/header/header-case-alternative]
[fixture: ishikawa/header/header-lowercase]
[fixture: ishikawa/header/header-valid] [fixture: ishikawa/header/header-beta]

外側の空白は除きます。
beta の境界に合わない接尾辞は根のテキストに残します。
接するコメントとディレクティブは後の規則に従います。
Prettier は行末の空白とタブを除きます。
見出し行末の外側の空白とタブを除く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
`-beta` の境界に合わない場合、mermaid.js は短い見出しと、
その後の根のテキストとして読むので、接尾辞を除くと根の値が変わります。

[corpus fixture: ishikawa/header-beta-letter-suffix]

[fixture: ishikawa/header/header-beta-fallback]

見出しの直後に、`-beta` という語で始まる根が続く場合は、根を自分の行に移します。
間にあるのが指令だけの場合も同じで、
指令は見出しを読む前に取り除かれます（`ishikawa-beta-beta` は、
見出し `ishikawa-beta` と根 `-beta` です）。
その `-beta` の根を短い見出しに直接つなぐと、図が変わるためです。
ノードの字下げを書かれたままにするか、
閉じていないディレクティブが次の行をつなぐことで、根が見出しの行に残る場合は、
見出しも書かれたままにします。
根の `-beta` が接したまま見出しを短くすると、
対象にするどの版でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`-betax` や `-x` のような根は、この語ではないので、見出しを短くします。

[fixture: ishikawa/header/header-beta-then-beta-root]
[fixture: ishikawa/header/header-beta-then-beta-root-kept]
[fixture: ishikawa/header/header-beta-directive-then-beta-root-kept]
[fixture: ishikawa/header/beta-directive-before-word-kept]
[fixture: ishikawa/header/beta-directive-in-root-kept]
[fixture: ishikawa/header/header-beta-then-beta-root-joined-line-kept]
[fixture: ishikawa/header/header-beta-then-beta-root-joined-semicolon-line-kept]

入力（エスケープ表記）:

```json
"ishikawa-betaX\n A"
```

出力
([header/header-beta-fallback-output.mmd](../tests/fixtures/ishikawa/header/header-beta-fallback-output.mmd)):

```mmd
ishikawa
  -betaX
    A
```

### Indentation

字下げは木の深さ × 設定の 1 段です。
見出しは深さ 0、根は 1、子は親より 1 段深くします。
これは、11.13.0 が書かれた空白から同じ木を読むときに当てはまります。
この版は、節の深さを、根より右にどれだけ離れて立つかで決め、
少なくとも 1 桁とします。
見出しの行にある根は、見出しとテキストの間の空白を桁とします。
そうした字下げは、どの節も動かさずに深さで書き直せます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの深さを与えます。
見出しは、YAML の対応のキーと同じく、閉じる行のないブロックを開き、
子を持つ節点も同じです。
そのため各行は、そのブロックを開く行より 1 段深く立ちます。
Prettier が YAML の入れ子の対応の行を印字する形です。

[fixture: ishikawa/indentation/indent-flatten-unsafe]
[fixture: ishikawa/indentation/indent-sibling-causes]
[fixture: ishikawa/indentation/indent-unindented-causes]
[fixture: ishikawa/indentation/indent-zero-unclamped-unsafe]

この版が別の木を読むときは、各ノードが書かれた前の空白を残し、
見出しの行にある根もそこに残します。
深さで印字すると、11.13.0 は図を違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ノード（根を含みます）の前でコメントを終わらせる U+2028 か U+2029 は、
そのノードの前に書かれた文字の 1 つに数えます。

[test: ishikawa: ls-comment-kept-indentation-node-after-separator]
[test: ishikawa: ps-comment-kept-indentation-node-after-separator]
[test: ishikawa: ls-comment-kept-indentation-root-after-separator]
[test: ishikawa: ps-comment-kept-indentation-root-after-separator]
[test: ishikawa: ls-comment-line-kept-indentation-node-after-separator]
[test: ishikawa: ls-comment-kept-indentation-node-after-separator-directive]
[test: ishikawa: header-spaced-directive-comment-ls]
[fixture: ishikawa/indentation/indent-clamped]
[fixture: ishikawa/indentation/indent-depth]
[fixture: ishikawa/indentation/indent-relative-zero]
[fixture: ishikawa/indentation/indent-tabs-irregular-kept]
[fixture: ishikawa/root-indentation/root-deeper]
[fixture: ishikawa/root-indentation/root-zero-alternative]
[fixture: ishikawa/root-on-header-line/header-root-kept]

空白の 1 段は `Math.max(1, tabWidth)` 文字です。
`tabWidth: 0` でも 1 文字以上にします。
`useTabs` では 1 段にタブを 1 つ使います。
そのときも、行の始めのディレクティブの後ろの空白 1 文字は、
コメントの横と同じく空白です。
段の幅を 0 にすると、
対象にするどの版でも図が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: ishikawa/indentation/indent-four]
[fixture: ishikawa/indentation/indent-tabs]
[fixture: ishikawa/indentation/indent-zero]
[fixture: ishikawa/indentation/indent-zero-tabs]
[fixture: ishikawa/indentation/tabs-leading-directives]
[fixture: ishikawa/indentation/zero-kept-leading-directive]
[fixture: ishikawa/indentation/zero-leading-directive]
[fixture: ishikawa/indentation/zero-tabs-leading-directives]

入力（エスケープ表記）:

```json
"ishikawa\nR\n A\n  B"
```

出力
([indentation/indent-flatten-unsafe-output.mmd](../tests/fixtures/ishikawa/indentation/indent-flatten-unsafe-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

入力（エスケープ表記）:

```json
"ishikawa\nR\n    A\n B\n  C\n      D\n E"
```

出力
([indentation/indent-clamped-output.mmd](../tests/fixtures/ishikawa/indentation/indent-clamped-output.mmd)):

```mmd
ishikawa
R
    A
 B
  C
      D
 E
```

### Root on header line

普通の見出し行の根は、全体を深さ 1 の独立した行へ移します。
接する句読点、接尾辞、パーセントの文字列、セミコロンも一緒に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
も、見出しの行に書かれた文をそれぞれの行に印字します。
セミコロンを含む根も全体を移します。
Ishikawa の見出しは、
共有の行の規則の `style` と `classDef` の契機を加えないためです。
見出しのコメントとディレクティブの接続は、専用の規則に従います。
根に含まれる文らしいテキストは分割しません。
mermaid.js では、根の中のセミコロンは節点を分けないので、
文らしいテキストをそこで分割せず、ひと続きに保ちます。
分割すると、図が変わるためです。
これは、節を深さで印字するときです（[字下げ](#indentation)）。
節が書かれた字下げを残すときは、根は見出しの行に残ります。

[fixture: ishikawa/root-on-header-line/header-root-irregular-kept]
[fixture: ishikawa/root-on-header-line/header-root-directive-irregular-kept]
[fixture: ishikawa/root-on-header-line/header-root]
[fixture: ishikawa/root-on-header-line/header-root-kept]
[fixture: ishikawa/root-on-header-line/header-root-percent]
[fixture: ishikawa/root-on-header-line/header-root-tab]
[fixture: ishikawa/root-on-header-line/header-root-touch]

入力（エスケープ表記）:

```json
"ishikawa R\n    A\n      B"
```

出力
([root-on-header-line/header-root-output.mmd](../tests/fixtures/ishikawa/root-on-header-line/header-root-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

### Root indentation

普通の根は、節を深さで印字するとき、見出しの 1 段下に置きます。
根がすべての原因より浅いときや、原因がないときがそうです。
節が字下げを残すときは、
根も書かれた前の空白を残します（[Indentation](#indentation) を参照）。
1 段は [規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ヘッダーは閉じる行のないブロックを開き、その中の行である根は 1 段深く立ちます。
Prettier がブロックの中の行を印字する形です。

[fixture: ishikawa/root-indentation/root-alone]
[fixture: ishikawa/root-indentation/root-deeper]
[fixture: ishikawa/root-indentation/root-column-one]
[fixture: ishikawa/root-indentation/root-zero-alternative]

節を深さで印字するとき、子孫は独立して木の深さを使います。
見出しに接するディレクティブは、
見出しに付いたままです（[Standalone directives](#standalone-directives)
を参照）。
根のない本文のコメントとディレクティブも、同じ本文の深さを使います。

[fixture: ishikawa/standalone-directives/header-touching-directive]

[fixture: ishikawa/root-indentation/rootless-comment]
[fixture: ishikawa/root-indentation/rootless-directives]

入力（エスケープ表記）:

```json
"ishikawa\n     R"
```

出力
([root-indentation/root-alone-output.mmd](../tests/fixtures/ishikawa/root-indentation/root-alone-output.mmd)):

```mmd
ishikawa
  R
```

### Blank lines

普通の空行の連続は 1 つにします。
本文の端の普通の空行は除きます。
先頭の共通コメントやディレクティブだけの行の後も同じです。
空行は Ishikawa の節点も親も変えないためです。
Prettier はテキストの先頭に空行を置かず、項目間の空行は最大 1 つにします。
先頭の空行を除き、途中の普通の空行の連続を 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
図のコメントの後の空行は、そのコメントの区切りの隙間であり、
本文の端の普通の空行ではないため、区切りの空行は 1 つ保ちます。
図のコメントと次の項目の間の空行は、次がディレクティブでも、
本文の途中の空行です。
Prettier が項目間に空行を 1 つ残すのと同じ形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: ishikawa/blank-lines/blank-runs]
[fixture: ishikawa/blank-lines/blank-around-trivia]

見出しに付く図のコメントの後も同じで、見出しに接していても、
空白で離れていても変わりません（[コメント](#comments) を参照）。
コメントの前のディレクティブに mermaid.js が取り除く改行があっても同じです。
最後のコメントの後の空行は、`%%` だけの行の後でも落とします。
詳しくは [Final newline](#final-newline) を参照してください。

[fixture: ishikawa/blank-lines/blank-comment-accepted]
[fixture: ishikawa/blank-lines/blank-header-comment-accepted]
[fixture: ishikawa/blank-lines/blank-spaced-header-comment-accepted]
[fixture: ishikawa/blank-lines/header-comment-after-multiline-directive]
[corpus fixture: ishikawa/gram-last-comment-blank-line]
[fixture: ishikawa/blank-lines/header-comment-many-blanks]
[fixture: ishikawa/blank-lines/interior-comment-many-blanks]
[fixture: ishikawa/blank-lines/terminal-comment-complete-gap]

空白だけの行は空行ですが、埋め込まれた結合やディレクティブ内は保ちます。
仕様上の空行とコメントの差異は、Mermaid の組合せを修復せず整形します。

[fixture: ishikawa/blank-lines/blank-comment-div]
[fixture: ishikawa/blank-lines/blank-header-div]
[corpus fixture: ishikawa/div-beta-header-trailing-space-node]
[corpus fixture: ishikawa/div-between-comment-blank-node]
[corpus fixture: ishikawa/div-between-comment-common-gap-blank-node]
[corpus fixture: ishikawa/div-between-comment-directive-blank-node]
[corpus fixture: ishikawa/div-header-blank-indented-node]
[corpus fixture: ishikawa/div-header-blank-node]
[corpus fixture: ishikawa/div-header-common-comment-blank-node]
[corpus fixture: ishikawa/div-header-directive-blank-node]
[corpus fixture: ishikawa/div-header-several-blank-node]
[corpus fixture: ishikawa/div-header-space-directive-node]
[corpus fixture: ishikawa/div-header-spaces-line-node]
[corpus fixture: ishikawa/div-header-trailing-space-node]
[corpus fixture: ishikawa/div-header-trailing-tab-node]
[corpus fixture: ishikawa/div-header-two-comments-blank-node]
[corpus fixture: ishikawa/div-header-two-comments-common-gap]
[corpus fixture: ishikawa/div-header-whitespace-indented-node]
[corpus fixture: ishikawa/div-between-comment-blank-cr]
[corpus fixture: ishikawa/div-between-comment-blank-crlf]
[corpus fixture: ishikawa/div-header-trailing-nbsp-node]
[corpus fixture: ishikawa/div-header-two-comments-blank-cr]
[corpus fixture: ishikawa/div-header-two-comments-blank-crlf]

入力（エスケープ表記）:

```json
"ishikawa\nR\n\n %% c\n\n %%{init: {}}%%\n\n A"
```

出力
([blank-lines/blank-around-trivia-output.mmd](../tests/fixtures/ishikawa/blank-lines/blank-around-trivia-output.mmd)):

```mmd
ishikawa
  R

    %% c

    %%{init: {}}%%

    A
```

### Comments

独立したコメントは次の節点に、末尾では最後の節点に揃えます。
節点との関係を示すためです。
見出しより前のコメントは 1 列目に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックの中のコメント行を、
周りの行と同じ段に置きます。
Prettier は `root:\n # c\n child: 1\n # tail\n` のコメントと子の行を、
空白 2 つで字下げします。
見出しより前では、コメントを見出しと同じ左端に置くことで、
何の下でもないのに字下げされているように見せません。
詳しくは
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
を参照してください。

[fixture: ishikawa/comments/comments-align]
[fixture: ishikawa/comments/comment-on-separate-line]

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: ishikawa/comments/comment-header-gap]
[fixture: ishikawa/comments/comment-header-touch]

印と内容は全体を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。

[fixture: ishikawa/comments/comment-spaces]
[fixture: ishikawa/comments/comments-bare-braces]
[fixture: ishikawa/comments/header-comment-spaces]
[fixture: ishikawa/comments/kept-comment-spaces]

節点のテキスト開始後の `%%` は、引用符らしい形の中も文字列です。
`#` と単独の `%` も普通の節点テキストです。

[fixture: ishikawa/comments/comment-mark-detach-unsafe]
[fixture: ishikawa/comments/comment-inline-value]
[corpus fixture: ishikawa/div-c4-inline-percent-eof]
[corpus fixture: ishikawa/div-c4-inline-percent-ls-eof]
[corpus fixture: ishikawa/div-c4-inline-percent-ps-eof]

Unicode の終端と共通領域の結合は、[行区切り文字](#line-separators) に従います。

入力（エスケープ表記）:

```json
"ishikawa\nR %% literal"
```

出力
([comments/comment-mark-detach-unsafe-output.mmd](../tests/fixtures/ishikawa/comments/comment-mark-detach-unsafe-output.mmd)):

```mmd
ishikawa
  R %% literal
```

### Standalone directives

独立したディレクティブは内容と順序を保ち、コメントと同じように揃えます。
埋め込みデータを解釈せず、節点との関係を示すためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ディレクティブ行を周りの行と同じ段に置きます。
Prettier は `root:\n # c\n child: 1\n # tail\n` のコメントと子の行を、
空白 2 つで字下げします。
見出しより前では、ディレクティブを見出しと同じ左端に置くことで、
何の下でもないのに字下げされているように見せません。
詳しくは
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
を参照してください。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、図が変わります。

[fixture: ishikawa/standalone-directives/directives-align]

見出しに接してその前に立つディレクティブの後ろには、
行の先頭について
[ディレクティブ](./flowchart.ja.md#ディレクティブ)が述べるとおり、
空白 1 つを置きます。

[fixture: ishikawa/standalone-directives/directive-before-header-glued]

見出し行で見出しに接するディレクティブは見出し側に残し、
空白で離れた根を次の行へ移します。
根の字下げは親を決めないため、
根を見出しのディレクティブの下へ移しても読みは変わりません。
見出しの行かその下にノードがある図では、
見出しに接するディレクティブは接したままにします。
ノードの行の前で、見出しの後に空白とディレクティブを置く形を、
対象にするどの版も拒否するためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
一方、[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
末尾のディレクティブの前に空白 1 つを与えます。
Prettier は `x = 1;/*c*/` を `x = 1; /*c*/` と印字します。
ノードのない図では、この空白を置きます。

[fixture: ishikawa/standalone-directives/header-only-directive-spaced]

[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間を、ほかの図がその隙間に印字する形にします。
根は、flowchart や ER 図の見出し行の文と同じく、
見出しの下へ移します（[Root on header line](#root-on-header-line)を参照）。

[fixture: ishikawa/standalone-directives/header-touching-directive]
[fixture: ishikawa/standalone-directives/header-two-touching-directives]

見出しと空白で隔てられたディレクティブは、同じ行に続く根と一緒に移します。
ディレクティブが複数の物理行にまたがる場合も同じです。
見出し側に残すと、ディレクティブを除いた見出しの行末に空白が残り、
Mermaid が拒否するためです。
kanban が見出し行のディレクティブを節点と一緒に移すのと同じ理由です。

[fixture: ishikawa/standalone-directives/header-spaced-directive]
[fixture: ishikawa/standalone-directives/header-spaced-multiline-directive]
[fixture: ishikawa/standalone-directives/header-spaced-two-directives]
[fixture: ishikawa/standalone-directives/header-spaced-directive-comment]
[fixture: ishikawa/standalone-directives/header-beta-spaced-directive]
[fixture: ishikawa/standalone-directives/header-spaced-directive-kept]
[fixture: ishikawa/standalone-directives/header-spaced-directive-literal-percent]
[test: ishikawa: header-spaced-directive-comment-ls]

移したディレクティブの後ろの隙間は、
[同じ行のディレクティブ](#inline-directives) により根の字下げに数えます。
既定の根の深さでは、後ろの空白が 1 つなら前も 1 つです。

[fixture: ishikawa/standalone-directives/header-spaced-directive-tabs]
[fixture: ishikawa/standalone-directives/header-spaced-directive-zero]

複数のディレクティブでは、見出しに接する接頭部を見出し側に残し、
最初の区切りの空白より後を根と一緒に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間を、ほかの図がその隙間に印字する形にします。
根は、flowchart や ER 図の見出し行の文と同じく、
見出しの下へ移します（[Root on header line](#root-on-header-line)を参照）。

[fixture: ishikawa/standalone-directives/header-touching-prefix-spaced-directive]

根の本文に接するディレクティブは、根と一緒に見出しの下の行へ移します。
これは、ディレクティブがないときに根を下へ移すのと、同じ形です。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
節点の字下げを保つ図（[字下げ](#indentation)）では、根は見出しの行に残します。
その行の根の前と、各ディレクティブの後ろの空白の文字数は、書かれたままです。
mermaid.js が、そのすべてを根の字下げに数えるためです。

[fixture: ishikawa/standalone-directives/directive-header-touch-root]
[fixture: ishikawa/standalone-directives/header-directive-touching-root]
[fixture: ishikawa/standalone-directives/header-two-directives-touching-root]
[fixture: ishikawa/standalone-directives/header-touching-directive-then-directive-touching-root]
[fixture: ishikawa/standalone-directives/header-root-touching-directive-kept]
[fixture: ishikawa/standalone-directives/header-directive-touching-root-irregular-kept]
[fixture: ishikawa/standalone-directives/header-two-separated-directives-touching-root-irregular-kept]
[fixture: ishikawa/standalone-directives/header-two-touching-directives-touching-root-irregular-kept]
[fixture: ishikawa/standalone-directives/header-three-directives-touching-root-irregular-kept]
[fixture: ishikawa/standalone-directives/header-two-directives-before-root-irregular-kept]
[fixture: ishikawa/standalone-directives/header-two-separated-directives-touching-root-irregular-use-tabs-kept]

同じ行に根がなければ、ディレクティブとコメントは見出しとの接続を保ちます。
仕様の `div-` 入力も同じです。

[fixture: ishikawa/standalone-directives/directive-header-separated]
[corpus fixture: ishikawa/div-header-space-directive-node]

閉じたもの、複数行のもの、単語の引数、EOF までのものも境界を保ちます。

[fixture: ishikawa/standalone-directives/directive-open-eof]

ディレクティブの後に、テキストを挟まずに続くコメント（`%%{x}%% %% c  d`）は、
リテラルではなく、ディレクティブの行のコメントです。
コメントの中の連なりは書かれたまま残ります。

テキストのないディレクティブの行と、根が残らないヘッダーの行では、
2 つのディレクティブの間と、最後のディレクティブとコメントの間の空白文字は、
何であっても空白 1 つにして印字します（空白、タブ、改行しない空白、U+3000、
U+2028、U+2029、そのほかの仕様の空白文字）。
`%%{x}%%  %% c  d` は `%%{x}%% %% c  d` と印字し、`%%{x}%%`、U+3000、
`%% c  d` も同じで、`%%{x}%%  %%{y}%%` は `%%{x}%% %%{y}%%` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
接する 2 つのディレクティブの間にも空白を 1 つ置きます（詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)）。
ディレクティブに接するコメントも、前に空白を 1 つ置きます。
例外はヘッダーの行だけです。
隙間に U+2028 か U+2029 があり、行がコメントで終わるときは、ほかの隙間も含めて、
行全体が書かれたまま残ります（`ishikawa %%{x}%%`、空白 3 つ、`%%{y}%%`、U+2029、
`%% c` は変えません）。
行がディレクティブで終わるときは、U+2028 か U+2029 を含む隙間も、
ほかと同じに空白 1 つにします（`ishikawa %%{x}%%`、U+2029、
`%%{y}%%` は `ishikawa %%{x}%% %%{y}%%` と印字します）。

ディレクティブが 2 つ以上でコメントのないヘッダーの行と根の前の行は、
書かれたテキストも印字したテキストも mermaid.js は受け付けません。
これは既知の相違
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)
で、コーパスの fixture `ishikawa/div-header-space-directive-node` が示します。

[test: ishikawa: comment-line-after-a-directive-kept]
[test: ishikawa: comment-line-after-a-directive-gap-collapsed]
[test: ishikawa: comment-line-after-a-directive-tab-gap-collapsed]
[test: ishikawa: comment-line-touching-a-directive-spaced]
[test: a whitespace character between a directive and the comment on a line of a directive of an ishikawa diagram]
[test: spaces and tabs between a directive and the comment on a line of a directive of an ishikawa diagram, and a comment that touches the directive]
[test: a whitespace character between two directives on a line of an ishikawa diagram with no text]
[test: a whitespace character between two or three directives and the comment on a line of directives of an ishikawa diagram, in each place]
[test: mixed gaps between the directives and the comment on the header line of an ishikawa diagram]
[test: a whitespace character between two directives on the header line and on the line before the root of an ishikawa diagram]
[corpus fixture: ishikawa/div-header-space-directive-node]

入力（エスケープ表記）:

```json
"%%{init: {}}%%ishikawa\nR"
```

出力
([standalone-directives/directive-before-header-glued-output.mmd](../tests/fixtures/ishikawa/standalone-directives/directive-before-header-glued-output.mmd)):

```mmd
%%{init: {}}%% ishikawa
  R
```

入力（エスケープ表記）:

```json
"ishikawa %%{init: {}}%% R\n   A"
```

出力
([standalone-directives/header-spaced-directive-output.mmd](../tests/fixtures/ishikawa/standalone-directives/header-spaced-directive-output.mmd)):

```mmd
ishikawa
 %%{init: {}}%% R
    A
```

入力（エスケープ表記）:

```json
"ishikawa %%{init: {\n     }}%% R\n   A\n    B"
```

出力
([standalone-directives/header-spaced-multiline-directive-output.mmd](../tests/fixtures/ishikawa/standalone-directives/header-spaced-multiline-directive-output.mmd)):

```mmd
ishikawa
 %%{init: {
     }}%% R
    A
      B
```

ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、ブロックコメントの内部を書かれたまま印字します。
ただし、内部が複数行で、2 行目以降が、
閉じる記号の行も含めてすべて `*` で始まるものは別で、
その行は[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。

[fixture: ishikawa/standalone-directives/directive-star-interior-moved]

### Inline directives

ディレクティブを含むリテラルでは、ディレクティブの外の空白とタブの連なりは、
ディレクティブの隣のものも空白 1 つにして印字し、
接しているディレクティブは接したままにします。
ただし行を終えるディレクティブは、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
mermaid.js はリテラルを読む前にディレクティブを除き、
残った連なりを空白 1 つに描くためです。
ディレクティブの中身は書かれたまま残します。
`R  %%{init: {}}%%   X` は `R %%{init: {}}%% X` と、
`A %%{init: {}}%% b  c` は `A %%{init: {}}%% b c` と、
`A  b %%{init: {}}%%  %% c` は `A b %%{init: {}}%% %% c` と印字します。
そのようなリテラルでも、閉じていないディレクティブか、
末尾で除かれない U+2028 か U+2029
を含むとき（[末尾の空白](#trailing-whitespace)を参照）と、
図のフロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言するときは、連なりを書かれたままにします。
宣言がある図では、
対象にするどの版も連なりを描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
その宣言の下では、
`%%{init: {}}%% A  b  c` と `A  b %%{init: {}}%%` は変えません。
U+2028 か U+2029 が切るディレクティブの前の空白は、
`white-space` の宣言がなければ、
ここでも 1 つで印字します（詳しくは
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
を参照）。

[test: a run before a cut directive in a root of an ishikawa diagram]

[fixture: ishikawa/inline-directives/directive-gap-trim-unsafe]
[fixture: ishikawa/inline-directives/directive-single-space-gaps]
[fixture: ishikawa/inline-directives/directive-in-value]
[fixture: ishikawa/inline-directives/literal-side-whitespace]
[fixture: ishikawa/inline-directives/directive-middle-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-leading-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-then-text-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-touching-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-three-touching-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-touching-description-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-then-tab-and-comment-mark-runs-collapsed]
[test: ishikawa: directive-last-then-u3000-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-then-touching-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-then-semicolon-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-start-and-end-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-start-and-end-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-start-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-end-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-two-end-then-comment-mark-runs-collapsed]
[fixture: ishikawa/inline-directives/directive-middle-tab-runs-collapsed]
[test: ishikawa: directive-last-then-nbsp-runs-collapsed]
[test: ishikawa: directive-last-then-u2028-runs-collapsed]
[test: ishikawa: directive-last-then-u2029-runs-collapsed]
[test: ishikawa: directive-then-nbsp-and-text-collapsed]
[test: ishikawa: directive-start-then-nbsp-runs-collapsed]
[fixture: ishikawa/inline-directives/joined-line-spaces]
[fixture: ishikawa/inline-directives/white-space-theme-css-directive-leading-runs-kept]
[fixture: ishikawa/inline-directives/white-space-theme-css-directive-end-runs-kept]

先頭のディレクティブの隙間は、節点の深さによる字下げに数えます。
ディレクティブの文字自体と、取り除かれる共通コメント領域は数えません。
閉じたディレクティブの後ろには、後ろのものに接していたときも、
字下げの 1 文字を置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックコメントの横に空白 1 つを与えるのと同じです。
字下げにこれらの文字が収まらないときは、最後の隙間から順に短くします。
残りは最初のディレクティブの前に、設定の文字で置きます。
複数行の内容と継続列は保ちます。
書かれたまま印字する行（[字下げ](#indentation)）は隙間を保ち、
最初のディレクティブの前の字下げは、書かれた隙間を数えます。

[fixture: ishikawa/inline-directives/directive-leading]
[fixture: ishikawa/inline-directives/directive-leading-wide]
[fixture: ishikawa/inline-directives/directive-two-leading]
[fixture: ishikawa/inline-directives/directive-leading-semicolon-text]
[fixture: ishikawa/inline-directives/directive-multiline-join]
[test: ishikawa: ls-comment-leading-directives]
[test: ishikawa: ps-comment-leading-directive-kept-zero]
[test: ishikawa: leading-directive-in-joining-region]
[test: ishikawa: joining-region-does-not-count-indentation]
[test: ishikawa: ls-comment-kept-indentation-node-after-separator-directive]

入力（エスケープ表記）:

```json
"ishikawa\nR  %%{init: {}}%%   X"
```

出力
([inline-directives/directive-gap-trim-unsafe-output.mmd](../tests/fixtures/ishikawa/inline-directives/directive-gap-trim-unsafe-output.mmd)):

```mmd
ishikawa
  R %%{init: {}}%% X
```

### Trailing whitespace

`IshikawaLiteral` の末尾の空白とタブは、普通の行でも保持する行でも、
コロンの後でも入力の末尾でも除きます。
Mermaid がテキストの両端の空白を除くので、除いても Db と図は同じです。
Prettier は行末の空白とタブを除きます。
普通の行と保持する行のどちらでも、リテラルの行末から空白とタブを除く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
改行しない空白、バイト順マーク、Unicode の区切り文字、全角空白など、
それ以外の末尾の空白文字も除きます。
そこに空白がある同じテキストと同じに印字するほうが読みやすく、
図も同じだからです（印字の決まり、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)）。
後ろにコメントが続く U+2028 と U+2029 は、
コメントとの間にほかの空白があるときも残します。
その文字からコメントの行が始まるからです。
コメント行の後、テキストの終わりまでがコメント行と空白だけの行のときは、
残さずに落とし、コメント行は自分の行に置きます。
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
の節のとおりです。

[test: ishikawa: ls-comment-line-that-nothing-follows]
[test: ishikawa: ls-comment-line-and-a-line-of-spaces-at-the-end]
[test: ishikawa: blanks-at-the-end-of-a-joined-line]
[test: ishikawa: ps-comment-line-that-nothing-follows]
[test: ishikawa: two-comment-lines-that-nothing-follows]
[test: ishikawa: directive-before-the-ls-of-a-last-comment]
[test: ishikawa: directive-before-the-ps-of-a-last-comment]
[test: ishikawa: ls-comment-line-before-an-empty-line-and-a-node]
[test: ishikawa: blanks-before-the-separator-of-a-last-comment]
[test: ishikawa: tab-before-the-separator-of-a-last-comment]
[test: ishikawa: blanks-after-an-unclosed-directive-before-a-last-comment]

[fixture: ishikawa/trailing-whitespace/trailing-colon-dropped]
[fixture: ishikawa/trailing-whitespace/trailing-kept-semicolon]
[fixture: ishikawa/trailing-whitespace/trailing-value-dropped]
[fixture: ishikawa/trailing-whitespace/unpadded-values]
[test: ishikawa: trailing-nbsp] [test: ishikawa: trailing-unicode-separators]
[test: ishikawa: trailing-unicode-kept-line]
[test: ishikawa: separator-before-spaced-comment-kept]
[test: ishikawa: separator-before-tab-and-comment-kept]
[test: ishikawa: separator-of-root-before-spaced-comment-kept]
[test: ishikawa: two-separators-before-last-comment]

テキストの中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
ディレクティブの隣の連なりも同じです。
ただし、ディレクティブを含むテキストを書かれたまま残すときは別です。
[Inline directives](#inline-directives)を参照してください。
結合した継続列は保ちます。
ディレクティブの内容も同じで、
コメントの空白は [Comments](#comments) に従います。
最後のディレクティブの後に空白とタブだけが続くテキストを終えるディレクティブは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブは除きます。
最後のディレクティブの後に空白とタブが続くときも続かないときも、
テキストの中の連なりは空白 1 つにして印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
最後のディレクティブの後の、ほかの空白文字は除くので、あっても同じです。
`A   b style:#x ;`、ノーブレークスペース、`%%{y}%%`、ノーブレークスペースは、
`A b style:#x ;`、最初のノーブレークスペース、`%%{y}%%` と印字し、
最後のノーブレークスペースがない場合と同じです。
連なりを書かれたままにするテキストでは、
各ディレクティブの前の空白とタブも書かれたままにし、
最後のディレクティブの後の空白とタブだけを除きます。
条件は[Inline directives](#inline-directives)にあります。

[fixture: ishikawa/trailing-whitespace/directives-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/trailing-directive-gap-collapsed]
[fixture: ishikawa/trailing-whitespace/trailing-directive-continuation]
[fixture: ishikawa/inline-directives/directive-text-between-then-end-runs-collapsed]
[test: ishikawa: collapses the runs before a no-break space]
[test: ishikawa: collapses the runs before an ideographic space and a space]
[test: ishikawa: collapses the runs before two touching directives]
[test: ishikawa: collapses the runs before a comment line]
[test: ishikawa: collapses the runs before an ignored semicolon]

前にテキストのあるディレクティブの隣の、空白でもタブでもない空白文字（U+000B、
U+000C、改行しない空白、U+1680、U+2000 から U+200A、U+2028、U+2029、U+202F、
U+205F、U+3000、U+FEFF）は、同じ行の後ろに、
空白でない文字かディレクティブが続くときは、
それがないと mermaid.js が別のテキストを描くので残ります。
`A`、改行しない空白、`%%{x}%%`、空白 2 つは `A`、改行しない空白、
`%%{x}%%` になり、2 つのディレクティブの間の文字も残ります。
リテラルの末尾にある文字は、ほかの末尾の空白文字と同じく除きます。
`A %%{x}%%`、U+3000、空白 2 つは `A %%{x}%%` と印字します。
リテラルの終わりにある `%%` とその後ろのテキストの中の空白とタブの連なりは、
ディレクティブの後でも空白 1 つにして印字します。
`A %% c  d` は `A %% c d` と印字し、`A %% c`、タブ 2 つ、`d` も同じです。
改行しない空白の前でも同じです（`A %% c`、空白 2 つ、改行しない空白、`d` は、
`A %% c`、空白 1 つ、改行しない空白、`d` と印字します）。
`A %%{x}%%  %% c  d` は `A %%{x}%% %% c d` と、
`%%{x}%% A %%{y}%% b %% c  d` は `%%{x}%% A %%{y}%% b %% c d` と印字します。

[test: U+3000 after the last directive of an ishikawa literal]
[test: U+3000 between two directives of an ishikawa literal]
[test: U+3000 before the first directive of an ishikawa literal]
[test: a no-break space after the last directive of an ishikawa literal]
[test: a no-break space before the first directive of an ishikawa literal]
[test: a whitespace character that is no space or tab beside the directives of an ishikawa literal]
[test: ishikawa: comment-run-collapsed]
[test: ishikawa: comment-run-before-nbsp-collapsed]
[test: ishikawa: comment-tab-run-collapsed]
[test: ishikawa: comment-run-after-directive-collapsed]
[test: ishikawa: comment-run-after-text-and-directive-collapsed]
[test: ishikawa: comment-run-before-nbsp-after-directive-collapsed]
[test: ishikawa: comment-tab-run-after-directive-collapsed]
[test: ishikawa: comment-run-after-leading-directive-collapsed]
[test: ishikawa: comment-run-after-directive-between-words-collapsed]
[test: ishikawa: comment-run-after-leading-and-between-directives-collapsed]

行をまたぐディレクティブと `;` を含むディレクティブも、
ほかのディレクティブと同じに、テキストを終えます。
最後に置いても、後ろのディレクティブと接していても、
最後のディレクティブの後に空白とタブが続いても同じです。
`A  b %%{init: {`、改行、`}}%%`、空白とタブは、`A b %%{init: {`、改行、
`}}%%` と印字します。
空白とタブが続かない同じテキストと同じ形です。
mermaid.js が行を読む前にディレクティブを除くためです。
`A  b %%{init: {`、改行、`}}%%`、空白、`%%{x}%%` は、`A b %%{init: {`、改行、
`}}%%`、空白、`%%{x}%%` と印字します。
そのようなディレクティブの後のノーブレークスペースは、
どのテキストの末尾とも同じに除きます。

[fixture: trailing-whitespace/directive-unclosed-end-runs-collapsed]
[fixture: trailing-whitespace/directive-lines-end-of-text-blanks-dropped]
[fixture: trailing-whitespace/directive-lines-end-empty-line-blanks-dropped]
[fixture: trailing-whitespace/literal-brace-directive-lines-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-lines-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-lines-root-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-lines-touching-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-lines-gap-run-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-then-directive-lines-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directives-lines-touching-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-semicolon-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-lines-semicolon-end-blanks-dropped]
[test: ishikawa: U+00A0 after a directive over lines goes]
[fixture: ishikawa/trailing-whitespace/directive-lines-before-directive-gap-one-space]

末尾のディレクティブの前のリテラルが `;` を含んでも、何も変わりません。
`A;b  %%{z}%%  ` は `A;b %%{z}%%` と印字し、
リテラルの連なりも空白 1 つにします。
`A;  b  %%{z}%%  ` は `A; b %%{z}%%` です。
単語の間のディレクティブの隣の連なりも同じです。
`A;b  %%{x}%%  %%{z}%%  ` は `A;b %%{x}%% %%{z}%%` と印字します。
末尾で除かれない U+2028 か U+2029 を含むリテラルは、
最後のディレクティブの後の空白とタブを除くだけで、書かれたままにします。
`;` を含むリテラルが書かれたままになるとき、
つまり図のフロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言するときは、最後のディレクティブの前の空白とタブも書かれたままにします。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
ディレクティブの後に空白とタブがない同じ行と同じ形です。
その宣言があるとき、`A;  b  %%{z}%%  ` は `A;  b  %%{z}%%` と印字します。
行の規則が無視して、リテラルを終わらせる `;` の後ろでは、
ディレクティブの前と間の隙間を、書かれたままにせず、
[`;` を含む行](./compatibility.ja.md#-を含む行)が定めるとおりに印字します。
`A style:#x;  %%{x}%%  %%{z}%%  ` は `A style:#x; %%{x}%% %%{z}%%`
と印字します。
その `;` の後ろで行をまたぐディレクティブも同じに印字し、
後ろの空白とタブは除きます。
`title a   b style:#x  ;  %%{x`、改行、`}%%`、
スペース 2 つは `title a b style:#x; %%{x`、改行、`}%%` と印字します。

[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-then-multi-line-directive-and-blanks]
[fixture: ishikawa/trailing-whitespace/directives-after-ignored-semicolon-text-gaps-collapsed]
[fixture: ishikawa/trailing-whitespace/directive-after-semicolon-text-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-after-semicolon-run-text-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directive-after-inner-directive-text-end-blanks-dropped]
[fixture: ishikawa/trailing-whitespace/directives-after-semicolon-text-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-semicolon-white-space-text-gap-kept]
[test: ishikawa: U+2028 in the literal before the last directive]
[test: ishikawa: U+2029 in the literal before the last directive]

`;` を含まず書かれたままになるリテラル、
つまり図のフロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言するリテラルは、最後のディレクティブの後に空白が続かないとき、
その前の隙間を書かれたままにし、空白が続くとき、
その前の隙間を空白 1 つにします。
その宣言があるとき、`A  b  %%{z}%%` はそのままで、
`A  b  %%{z}%%  ` は `A  b %%{z}%%` と印字します。
リテラルの前にディレクティブがあるときも同じです。
`%%{x}%% A  b  %%{z}%%` はそのままで、
`%%{x}%% A  b  %%{z}%%  ` は `%%{x}%% A  b %%{z}%%` と印字します。

[fixture: ishikawa/trailing-whitespace/directive-after-white-space-text-gap-kept]
[fixture: ishikawa/trailing-whitespace/directive-after-white-space-text-blanks-gap-one-space]

リテラルは HTML ではないので、`<` は何も残しません。
`A  <b  %%{z}%%` は `A <b %%{z}%%` と印字します。

[fixture: ishikawa/trailing-whitespace/directive-after-semicolon-angle-text-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-angle-text-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-angle-text-blanks-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-before-angle-text-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-before-angle-text-blanks-gap-one-space]

[ヘッダー](#header) と [空行](#blank-lines) の規則で除くのは、
見出し行の外側の余白だけで、それはテキストの値ではありません。
Prettier は行末の空白とタブを除きます。
見出し行末の外側の空白とタブを除く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: ishikawa/trailing-whitespace/trailing-header-div]

入力と出力（エスケープ表記）:

```json
[
  {
    "input": "ishikawa\nR: \n A:  ",
    "output": "ishikawa\n  R:\n    A:\n"
  },
  {
    "input": "ishikawa\nR style:#abc;;   \n A",
    "output": "ishikawa\n  R style:#abc;;\n    A\n"
  },
  {
    "input": "ishikawa\nR   \n A\t  ",
    "output": "ishikawa\n  R\n    A\n"
  }
]
```

### Node text

節点テキストは、末尾の空白とタブを除き、
内部の空白とタブの連なりを空白 1 つにするほかは、
書かれた綴りを保ちます（[末尾の空白](#trailing-whitespace)を参照）。
引用符、バッククォート、空に見える文字列や括弧や呼び出し、閉じ忘れ、数、句読点、
実体参照、HTML、プロトタイプの名前もテキストです。
title、アクセシビリティ、style、装飾、データらしい形も同じです。
ディレクティブの隣の連なりも、空白 1 つにします。
ただし、テキストを書かれたまま残すときは別です。
[Inline directives](#inline-directives)を参照してください。

[fixture: ishikawa/node-text/values-opaque]
[fixture: ishikawa/node-text/values-quote-unsafe]
[fixture: ishikawa/node-text/unquoted-root]
[fixture: ishikawa/node-text/values-html-entities]

他の文法のトークン間隔や値変換は適用しません。
ラベルを値として再構築すると、図が変わるため、再構築しません。
mermaid.js は、句読点、引用符、数に見える綴りを、節点のテキストとして読みます。
記した空白とタブの変更を除き、他の文法のトークン間隔や値変換を適用すると、
図が変わります。

[corpus fixture: ishikawa/lex-text-punctuation]

[fixture: ishikawa/node-text/values-spacing-unsafe]
[fixture: ishikawa/node-text/value-single-space-and-colon]

C4 に見えるテキストも仕様の読みではテキストとして保ちます。
Mermaid がソース全体から C4 を検出して拒否する入力も同じです。

[corpus fixture: ishikawa/detect-c4-component-root]
[corpus fixture: ishikawa/detect-c4-container-text]
[corpus fixture: ishikawa/detect-c4-deployment-suffix]
[corpus fixture: ishikawa/detect-c4-dynamic-quoted]
[fixture: ishikawa/node-text/div-c4]

入力（エスケープ表記）:

```json
"ishikawa\nR <a x=\"y\">#amp;</a>\n A#35;#x41;"
```

出力
([node-text/values-html-entities-output.mmd](../tests/fixtures/ishikawa/node-text/values-html-entities-output.mmd)):

```mmd
ishikawa
  R <a x="y">#amp;</a>
    A#35;#x41;
```

入力（エスケープ表記）:

```json
"ishikawa\nR\n C4Container"
```

出力
([node-text/div-c4-output.mmd](../tests/fixtures/ishikawa/node-text/div-c4-output.mmd)):

```mmd
ishikawa
  R
    C4Container
```

### Line rule and kept lines

セミコロンはすべて残します。
根の `R;A` からセミコロンを落とすと、図が変わります。
共有の厳密な綴りの `style`、続く `classDef` が無視するものも残します。

[fixture: ishikawa/line-rule-and-kept-lines/semicolon-plain]
[fixture: ishikawa/line-rule-and-kept-lines/semicolon-split-unsafe]
[fixture: ishikawa/line-rule-and-kept-lines/separate-cause]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-delete-unsafe]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-single-semicolon]

共有の区間保持機構で最後のセミコロンまでの接頭部を保ち、交差するテキスト、
コメント、ディレクティブは全体を含めます。
末尾を二重に印字しません。
外側の字下げは印字処理の空白ですが、テキストの文字は、
末尾の空白とタブ（[末尾の空白](#trailing-whitespace)を参照）と、
テキストの中の空白とタブの連続を除いて書かれたまま保ちます。
連続は、ほかのテキストと同じく、
空白 1 つにします（[ノードのテキスト](#node-text)を参照）。
`style`、空白 3 つ、`A`、空白 3 つ、`fill:#abc;` は、
語の間を空白 1 つにして印字します。

[fixture: ishikawa/line-rule-and-kept-lines/line-rule-kept]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-kept-run]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-double-pass]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-directive-trigger]
[test: ishikawa: crossing-region-semicolon]
[test: ishikawa: unicode-comment-kept]

ishikawa 図はすべての `;` を印字します。
そのため、行の規則が無視する `;` と別の `;` の間に、
空白とディレクティブしかないときも、`;` を取り除ける図種のようには、
その行を書かれたまま印字しません。
詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照してください。
規則はディレクティブを先に取り除くので、2 つの `;` は規則から見て隣り合い、
規則が無視するのは行の最後の `;` だけです。
最後の `;` の後ろにスペース、タブ、ディレクティブしかないとき、
テキストはその手前で終わります。
リテラルのスペースとタブの連なりは空白 1 つで印字します。
2 つの `;` の間のスペースとタブはテキストの末尾なので、除きます。
間にあるディレクティブの前には、スペースかタブがあるとき空白 1 つを置きます。
リテラルの末尾にあるディレクティブと同じです。
詳しくは、[末尾の空白](#trailing-whitespace)を参照してください。
`title a   b style:#x  ;  ;` は `title a b style:#x ;;` と印字します。
`title a   b style:#x  ;  %%{x}%%  ;` は、
`title a b style:#x ; %%{x}%%;` と印字します。
ノードの `c   d style:#x;;` は `c d style:#x;;` と印字します。
同じ形の `accTitle:` と `accDescr:` の行も同じです。
ishikawa 図はこれらの行を、ノードとして読みます。
2 つの `;` の間のノーブレークスペースは、
2 つ目の `;` の手前のテキストの末尾なので、除きます。
`title a   b style:#x  ;`、ノーブレークスペース、`;` は、
`title a b style:#x ;;` と印字します。
ディレクティブを含むリテラルの連なりも、空白 1 つにします。
`title a   b style:#x  %%{x}%%  ;  ;` は `title a b style:#x %%{x}%% ;;` と、
`title a   b style:#x  ;  %%{x}%%   %%{y}%%  ;` は
`title a b style:#x ; %%{x}%% %%{y}%%;` と印字します。
最後の `;` の後ろにコメントが続くときは、テキストはその前で終わらないので、
連なりをそれぞれ空白 1 つにします。
`a   b style:#x  ;  ;  %% c` は `a b style:#x ; ; %% c` と印字します。
その `;` の前にディレクティブがある行は、書かれたまま残ります。
`a   b style:#x ;  %%{x}%%  ; %% c` は変わりません。
最後の `;` の後ろにノーブレークスペースとディレクティブが続く行も同じです。
行の最後の `;` の前に U+2028 か U+2029 があるときは、行を書かれたまま残します。
規則が無視する `;` が、改行か `;` を含むディレクティブの後ろにあるときは、
その間のスペースとタブを除いて、ディレクティブの直後に印字します。
`title a   b style:#x  %%{x`、改行、`}%%`、スペース 2 つ、`;` は、
`title a b style:#x %%{x`、改行、`}%%;` と印字します。
`title a   b style:#x  %%{x;}%%  ;` は、
`title a b style:#x %%{x;}%%;` と印字します。
閉じていないディレクティブも、これらのディレクティブの 1 つになります。
引数が U+2028 か U+2029 の手前で止まり、その後に `;` が続くときです。
ディレクティブはその文字を空白として取ります。
`a   b style:#x ; %%{x A`、U+2028、`;` は、そのまま残ります。
閉じていないディレクティブの後に `;` がある行は、どの図種でもそうします。
最後の `;` の後ろのスペースとタブは除きます。
どのリテラルの末尾とも同じです。
詳しくは、[末尾の空白](#trailing-whitespace)を参照してください。

[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-directive-and-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-directive-before-ignored-semicolon-next-to-semicolon-text-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/acc-title-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/acc-descr-ignored-semicolon-directive-and-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-tab-between-runs-collapsed]
[test: ishikawa: two-semicolons-no-break-space-between-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-spaced-directives-and-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-spaced-directives-tab-and-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-directive-before-ignored-semicolon-tab-between-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-tab-before-directive-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-tab-and-directive-after-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/node-ignored-semicolon-next-to-semicolon-comment-after-kept]
[test: ishikawa: two-semicolons-no-break-space-after-the-last-beside-directive-dropped]
[test: ishikawa: two-semicolons-no-break-space-then-directive-beside-directive-kept]
[test: ishikawa: two-semicolons-no-break-space-after-the-last-dropped]
[test: ishikawa: two-semicolons-u2028-after-the-last-dropped]
[test: ishikawa: two-semicolons-u2029-after-the-last-dropped]
[test: ishikawa: two-semicolons-u2028-between-kept]
[test: ishikawa: two-semicolons-u2029-between-kept]
[test: ishikawa: two-semicolons-u2028-before-the-first-kept]
[test: ishikawa: two-semicolons-u2029-before-the-first-kept]
[fixture: ishikawa/line-rule-and-kept-lines/acc-title-ignored-semicolon-next-to-semicolon-comment-tab-spaced-directives-and-directive-line-break]
[fixture: ishikawa/line-rule-and-kept-lines/acc-descr-ignored-semicolon-next-to-semicolon-comment-tab-spaced-directives-and-directive-line-break]
[fixture: ishikawa/line-rule-and-kept-lines/title-directive-line-break-before-ignored-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-directive-semicolon-before-ignored-semicolon-runs-collapsed]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-next-to-semicolon-blanks-dropped]
[fixture: ishikawa/line-rule-and-kept-lines/title-ignored-semicolon-directive-and-semicolon-blanks-dropped]
[test: ishikawa: unclosed-directive-before-u2028-between-semicolons-kept]
[test: ishikawa: unclosed-directive-before-u2029-between-semicolons-kept]

コロンとハッシュ記号の隙間、不一致、実体参照、Unicode の区間境界、
閉じていないディレクティブを止めるセミコロンの違いも保ちます。
コロンとハッシュ記号の隙間を除くと、図が変わるためです。

[fixture: ishikawa/line-rule-and-kept-lines/line-rule-colon-unsafe]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-spaced-hash]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-nonmatches]
[fixture: ishikawa/line-rule-and-kept-lines/open-directive-semicolon-stop]

入力（エスケープ表記）:

```json
"ishikawa\nR style:#abc;"
```

出力
([line-rule-and-kept-lines/line-rule-colon-unsafe-output.mmd](../tests/fixtures/ishikawa/line-rule-and-kept-lines/line-rule-colon-unsafe-output.mmd)):

```mmd
ishikawa
  R style:#abc;
```

### Physical lines

`printWidth` に合わせて節点を折り返したり結合したりしません。
節点のテキストの空白の所で折り返すと、図が変わるためです。

[fixture: ishikawa/physical-lines/long-no-wrap]
[fixture: ishikawa/physical-lines/long-wrap-unsafe]
[fixture: ishikawa/physical-lines/separate-cause-lines]
[fixture: ishikawa/physical-lines/quoted-lines-nodes]
[fixture: ishikawa/physical-lines/quoted-lines-join-unsafe]
[fixture: ishikawa/physical-lines/quoted-single-line]
[fixture: ishikawa/physical-lines/ordinary-quote-blanks]
[fixture: ishikawa/physical-lines/data-looking-lines]

一方、除去される複数行ディレクティブや共通コメント領域は、
物理行を 1 つのテキストにつなぐことがあります。
その領域全体、内部の空行、後の継続列を保ちます。
物理行を一律に節点とせず、木と値のテキストを保つためです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[test: ishikawa: joined-common-region]
[test: ishikawa: joined-deeper-continuation]

入力（エスケープ表記）:

```json
"ishikawa\nR\n A deliberately long cause remains one literal line even when printWidth is twenty"
```

出力
([physical-lines/long-no-wrap-output.mmd](../tests/fixtures/ishikawa/physical-lines/long-no-wrap-output.mmd)):

```mmd
ishikawa
  R
    A deliberately long cause remains one literal line even when printWidth is twenty
```

### Case and order

テキストの大文字小文字、入力と兄弟の順序、同じラベルで異なる子を持つものも含め、
節点の繰返しを保ちます。
見出しは書かれた大文字小文字によらず `ishikawa`
と印字します（[ヘッダー](#header) を参照）。
兄弟の順序と繰返しは、ソート、重複除去、同じラベルのまとめを行うと、
図が変わるため、書かれたまま保ちます。

[fixture: ishikawa/case-and-order/case-order-kept]
[fixture: ishikawa/case-and-order/deduplicate-unsafe]
[fixture: ishikawa/case-and-order/single-cause]

入力（エスケープ表記）:

```json
"iShIkAwA\nR\n A\n  First\n A\n  Second\n title T"
```

出力
([case-and-order/case-order-kept-output.mmd](../tests/fixtures/ishikawa/case-and-order/case-order-kept-output.mmd)):

```mmd
ishikawa
  R
    A
      First
    A
      Second
    title T
```

### Line terminators

CRLF と単独の CR は、共有の `endOfLine` で正規化し、設定の LF、CRLF、
CR で出力します。
引用符らしい形、ディレクティブ、フロントマター、コメントの隙間も同じです。
Mermaid はこれらを LF と読み、Ishikawa に文字列の引用文脈はないため、
入力の終端バイトを保つ必要はありません。

[test: ishikawa: cr-lines] [corpus fixture: ishikawa/lex-crlf-lines]
[test: ishikawa: crlf-quoted-nodes] [test: ishikawa: crlf-directive]
[test: ishikawa: eol-cr] [test: ishikawa: eol-crlf]
[test: ishikawa: cr-frontmatter-comment]

拒否される裸の見出しは拒否したままにします。
LS と PS は別の文脈による規則に従います。

入力と出力（エスケープ表記）:

```json
{
  "input": "ishikawa\rR\r A\r  B\r",
  "output": "ishikawa\n  R\n    A\n      B\n"
}
```

### Line separators

テキストやディレクティブ内の LS (`\u2028`) と PS (`\u2029`) は文字です。
テキストの末尾では、コメントが続かない限り、
ほかの空白と一緒に除きます（[末尾の空白](#trailing-whitespace)）。

[test: ishikawa: spaces after a trailing line separator]

LF は [物理行](#physical-lines) の規則で、普通の節点の行を分けます。

[fixture: ishikawa/line-separators/lf-root-and-cause]
[fixture: ishikawa/line-separators/lf-sibling-causes]
[test: ishikawa: ls-ps-values] [test: ishikawa: ls-value-split-unsafe]
[test: ishikawa: ps-value-split-unsafe] [test: ishikawa: ls-ps-line-rule]

空白だけの行は空行としてまとめ、先頭の区切り文字は字下げに直します。

[test: ishikawa: unicode-blank-lines]
[corpus fixture: ishikawa/div-header-ls-line-node]
[corpus fixture: ishikawa/div-header-ps-line-node]

図コメントを終える U+2028 と U+2029 は、改行として印字します。
コメントはそこで改行と同じに終わり、改行は目に見えます。
区切り文字は、エディタによって隙間、記号、何もなし、のどれにも表示されます。
mermaid.js は区切り文字を次の節点の字下げの 1 文字として数えるので、
節点は深さによる字下げの全体で印字します。
字下げが浅いと、直前の原因の子は、その原因の兄弟になり、
対象にするどの版でも図が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
書かれた字下げを保つ図（[字下げ](#indentation)）では、
mermaid.js が数える文字数を保ちます。
区切り文字の分として書かれた字下げの前に空白を 1 つ置き、
ディレクティブで始まる節点の前では、設定の文字で数を補います。
区切り文字の後の空行は、改行で終わるコメントの後と同じく、
1 つの空行として印字します。

[test: ishikawa: ps-comment-kept-indentation]
[test: ishikawa: ls-comment-kept-indentation-tab]
[test: ishikawa: ls-comment-kept-indentation-directive]
[test: ishikawa: ls-comment-kept-indentation-directive-tabs]
[test: ishikawa: ls-comment-kept-indentation-zero]
[fixture: ishikawa/line-separators/lf-comment-boundary]
[test: ishikawa: ls-comment-boundary] [test: ishikawa: kept-comment-ls-before]
[test: ishikawa: kept-comment-ps-after]
[test: ishikawa: selected-comment-ls-both]
[test: ishikawa: kept-comment-ps-wide]
[test: ishikawa: selected-comment-ps-shallow]
[test: ishikawa: ps-comment-boundary] [test: ishikawa: ls-comment-depth-unsafe]
[test: ishikawa: ls-comment-shallower-depth]
[test: ishikawa: ls-comment-to-lf-alternative]
[test: ishikawa: ls-comment-leading-directives]
[test: ishikawa: ps-comment-leading-directive-kept-zero]
[test: ishikawa: unicode-comment-clamped] [test: ishikawa: unicode-comment-zero]
[test: ishikawa: unicode-comment-tabs] [test: ishikawa: unicode-comment-crlf]
[test: ishikawa: unicode-comment-blank-cr]
[corpus fixture: ishikawa/div-between-comment-ls-blank-node]
[corpus fixture: ishikawa/div-between-comment-ps-blank-node]
[corpus fixture: ishikawa/div-between-two-comments-ls-node]
[corpus fixture: ishikawa/div-between-two-comments-ps-node]
[corpus fixture: ishikawa/div-header-comment-directive-marker-ls]
[corpus fixture: ishikawa/div-header-comment-directive-value-ps]
[corpus fixture: ishikawa/div-header-comment-ls-node]
[corpus fixture: ishikawa/div-header-comment-ps-node]

区切り文字と次の節点の間に、
mermaid.js が行ごと取り除くコメント（`%%` だけのものと `%%{` で始まるものを除く
`%%` のコメント）があるときは、同じ行でも後の行でも、区切り文字を残します。
mermaid.js はそのコメントを後の改行ごと取り除くので、
次の節点は区切り文字の続きになり、そこに改行を置くと、
その節点の字下げが変わります。
このときも区切り文字は字下げの 1 文字に数えられるので、
節点は深さによる字下げより 1 文字少なく印字し、
書かれた字下げを保つ図では書かれた字下げのまま印字します。

[test: ishikawa: ps-comment-before-bare-comment]
[test: ishikawa: ps-comment-before-braces-comment]
[test: ishikawa: ls-comment-line-after-separator]
[test: ishikawa: ps-comment-line-after-separator-deeper]
[test: ishikawa: ls-comment-line-after-separator-next-line]
[test: ishikawa: ls-comment-line-after-separator-directive]
[test: ishikawa: ls-comment-line-after-separator-semicolon]
[test: ishikawa: ls-comment-line-after-separator-before-root]
[test: ishikawa: ps-comment-line-after-separator-tabs]
[test: ishikawa: ls-comment-line-after-separator-zero]
[test: ishikawa: ls-comment-line-after-separator-kept-indentation]
[test: ishikawa: ls-comment-line-after-separator-kept-indentation-directive]
[test: ishikawa: ls-comment-before-bare-comment]
[test: ishikawa: ls-comment-before-braces-comment]

共通コメント領域が飲み込む接尾部と結合は、領域全体を保ちます。
mermaid.js は、そうした領域を改行まで、コメント行として取り除きます。
そのため、領域の中の U+2028 か U+2029 とその後ろはコメントの本文で、
[規則 1](./printed-form.ja.md#1-記号の横の空白)
が書いたまま印字する形を与えます。
Prettier は JavaScript と CSS のブロックコメントの中の U+2028 を残します。
領域が結合する行は、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
の節のとおりに印字します。
保持区間は実際のコメント終端と、
後ろがコメント行と空白だけの行になるコメント行の、
U+2028 か U+2029 の手前でだけ切り、
完全なテキストやディレクティブの内部の区切り文字では切りません。
そのようなコメントを終える U+2028 の代わりに改行を置くと、
そのテキストを受け付ける対象の版では、描く図が変わります。

[test: ishikawa: separator-after-a-braced-comment-before-a-last-comment]
[test: ishikawa: ls-common-swallows]
[corpus fixture: ishikawa/div-header-inline-comment-ls-node]
[corpus fixture: ishikawa/div-header-inline-comment-ps-node]
[test: ishikawa: common-joined-terminal-spaces]

[test: ishikawa: ls-comment-two-lf-before-root]
[test: ishikawa: ps-comment-two-lf-before-root]
[test: ishikawa: joining-region-does-not-count-indentation]
[test: ishikawa: leading-directive-in-joining-region]

入力と出力（エスケープ表記）:

```json
{
  "input": "ishikawa\nR\n A\n%%{}%%\u2028  B",
  "output": "ishikawa\n  R\n    A\n      %%{}%%\n      B\n"
}
```

### Whitespace characters

受理する字下げの空白は、深さに応じた設定の文字に直します。
タブ、VT、FF、NBSP、BOM、全角空白も入力の 1 文字として数えます。
タブの見かけの幅で親を決めません。
Mermaid は字下げの文字を 1 文字ずつ数えるので、
タブを見かけの幅に広げると後の行が Mermaid の読みより深くなり、
後ろの行が `A` の子になって、
対象にするどの版でも図が変わるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[corpus fixture: ishikawa/lex-space-positions]
[corpus fixture: ishikawa/lex-tab-positions]
[fixture: ishikawa/whitespace-characters/space-indentation]
[fixture: ishikawa/whitespace-characters/tab-visual-expansion-unsafe]
[corpus fixture: ishikawa/lex-bom-positions]
[corpus fixture: ishikawa/lex-em-quad-positions]
[corpus fixture: ishikawa/lex-em-space-positions]
[corpus fixture: ishikawa/lex-en-quad-positions]
[corpus fixture: ishikawa/lex-en-space-positions]
[corpus fixture: ishikawa/lex-ff-positions]
[corpus fixture: ishikawa/lex-figure-space-positions]
[corpus fixture: ishikawa/lex-four-per-em-positions]
[corpus fixture: ishikawa/lex-hair-space-positions]
[corpus fixture: ishikawa/lex-ideographic-positions]
[corpus fixture: ishikawa/lex-medium-math-space-positions]
[corpus fixture: ishikawa/lex-narrow-nbsp-positions]
[corpus fixture: ishikawa/lex-nbsp-positions]
[corpus fixture: ishikawa/lex-ogham-positions]
[corpus fixture: ishikawa/lex-punctuation-space-positions]
[corpus fixture: ishikawa/lex-six-per-em-positions]
[corpus fixture: ishikawa/lex-thin-space-positions]
[corpus fixture: ishikawa/lex-three-per-em-positions]
[corpus fixture: ishikawa/lex-vt-positions]
[test: ishikawa: unicode-indentation]

テキストの中の、空白でもタブでもない文字は、中でも末尾でも、
書かれた値として保ちます。
リテラルの途中のものを保つのは、
[テキストの中の空白文字](./printed-form.ja.md#木が丸ごと持つテキスト)は、
書かれたまま印字するからです。
テキストの中の空白とタブの連なりは、
空白 1 つで印字します（[Trailing whitespace](#trailing-whitespace)を参照）。
NEL、ゼロ幅空白、NUL、補助平面の文字もテキストです。

[test: ishikawa: unicode-value-kept] [test: ishikawa: nel-zero-width-text]

ファイル先頭の BOM と BOM とフロントマターの制限は、
互換性の文書にある Prettier の共有の処理に従います。

[test: ishikawa: leading-bom]

入力（エスケープ表記）:

```json
"ishikawa\nR\n A\n\tB\n  C"
```

出力
([whitespace-characters/tab-visual-expansion-unsafe-output.mmd](../tests/fixtures/ishikawa/whitespace-characters/tab-visual-expansion-unsafe-output.mmd)):

```mmd
ishikawa
  R
    A
    B
      C
```

### Frontmatter YAML

共有のガード付き Prettier YAML 整形で、安全な設定を整形します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: ishikawa/frontmatter-yaml/frontmatter-yaml]
[fixture: ishikawa/frontmatter-yaml/frontmatter-width-config]
[fixture: ishikawa/frontmatter-yaml/closing-delimiter-padding]
[test: ishikawa: crlf-and-bom]

YAML の字下げは `tabWidth: 0` でも最低 1 つの空白を使います。
理由は、
[フロントマター](./compatibility.ja.md#フロントマター)を参照してください。

[fixture: ishikawa/frontmatter-yaml/zero-width-block-scalar-title]
[fixture: ishikawa/frontmatter-yaml/zero-width-nested-title]
[fixture: ishikawa/frontmatter-yaml/zero-width-nested-config]

不正な YAML、HTML 処理の影響を受ける YAML、区切りの危険がある YAML は、
フロントマターの境界をまたいで始まるタグも含めて、書かれたまま保ちます。

[fixture: ishikawa/frontmatter-yaml/frontmatter-indented]
[fixture: ishikawa/frontmatter-yaml/frontmatter-malformed]
[corpus fixture: ishikawa/frontmatter-malformed]
[corpus fixture: ishikawa/frontmatter-html-title]
[fixture: ishikawa/frontmatter-yaml/frontmatter-html-guard]
[fixture: ishikawa/frontmatter-yaml/frontmatter-html-requote-unsafe]
[fixture: ishikawa/frontmatter-yaml/frontmatter-html-single-quoted]
[fixture: ishikawa/frontmatter-yaml/frontmatter-delimiter-guard]
[fixture: ishikawa/frontmatter-yaml/frontmatter-delimiter-rewrite-unsafe]
[corpus fixture: ishikawa/div-frontmatter-open-tag-bare-node]
[corpus fixture: ishikawa/div-frontmatter-open-tag-quoted-node]

根はフロントマターの title を上書きします。
根がない場合の空、null、数、空白の title は記録した読みを保ち、
アクセシビリティのメタデータは Ishikawa の文を作りません。

[fixture: ishikawa/frontmatter-yaml/frontmatter-rootless]
[corpus fixture: ishikawa/frontmatter-empty-title-rootless]
[corpus fixture: ishikawa/frontmatter-null-title-rootless]
[corpus fixture: ishikawa/frontmatter-numeric-title-rootless]
[corpus fixture: ishikawa/frontmatter-whitespace-title-rootless]

データらしい節点テキストを YAML 整形しません。
空または閉じていないフロントマターの区切りは構文エラーです。

入力（エスケープ表記）:

```json
"---\n%YAML 1.2\n--- !!map\ntitle: T\n---\nishikawa\nR"
```

出力
([frontmatter-yaml/frontmatter-delimiter-guard-output.mmd](../tests/fixtures/ishikawa/frontmatter-yaml/frontmatter-delimiter-guard-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: T
---
ishikawa
  R
```

### Final newline

普通の受理した入力は、設定の改行 1 つで終えます。
受理した根のない本文も同じです。
共有のファイルの約束に従い、末尾の任意の空行の連続を除くためです。
末尾の改行 1 つは、[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `a = 1;\n\n` を `a = 1;\n` と印字します。

[corpus fixture: ishikawa/gram-root-eof]
[corpus fixture: ishikawa/header-only-blank]
[corpus fixture: ishikawa/header-only-lf]
[fixture: ishikawa/final-newline/accepted-spaces-header]
[fixture: ishikawa/final-newline/multiple-final-lf]

拒否される裸の見出しを、改行の追加で救済しません。
最後の `%%` だけの行の後の空行は落とします。
Prettier はテキストの終わりの空行を落とします。
そこにある空白だけの行も、U+2028 や U+2029 を含むものまで、
`%%` だけの行の後でも、テキストつきのコメントの後でも落とします。
`ishikawa`、` R`、`%%` だけの行、U+3000 1 つの行は、`ishikawa`、`  R`、
`  %%` を、それぞれ改行を付けて印字します。
mermaid.js はどちらの文字列も同じに描きます。
最後のテキストつきのコメントは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
行末の空白とタブを落とします。
空白でもタブでもない仕様の空白文字（U+00A0、U+3000、U+2028、
U+2029 を含みます）、U+0085、U+180E、U+200B は、コメントだけの行では残します。
節点の行では、その文字はリテラルの末尾なので、
空白文字は除きます（[末尾の空白](#trailing-whitespace)）。
空行は落とし、改行 1 つでテキストを終えます。
語の引数を持つ閉じていないディレクティブは、その語と後ろの空白だけを取り込み、
その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`A`、`%%{x`、`y`、`B`、`C` では、`A`、`B`、`C` が残ります。
閉じていないディレクティブがテキストの終わりまで届くとき（`%%{init: {`
のように語の文字で始まらない引数を U+2028 や U+2029 が止めないときなど）は、
空白でない最後の文字までの残りを取ります。
ここでは U+2028、U+2029、U+0085、U+180E、U+200B を空白でない文字に数えます。
その文字の後ろの空白は、文の行でも落とします。
落とすのは U+0009 から U+000D（タブ、改行、垂直タブ、改ページ）、U+0020、
U+00A0、U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF と、
空行です。
改行 1 つでテキストを終えます。
テキストがその文字の直後で終わるときも同じです。
末尾のテキストの余白は、末尾の空白に従い除きます。

[fixture: ishikawa/final-newline/final-comment]
[corpus fixture: ishikawa/directive-open-root-eof]
[fixture: ishikawa/final-newline/final-value-spaces]
[fixture: ishikawa/final-newline/open-directive-trailing-blanks]
[fixture: ishikawa/standalone-directives/unclosed-takes-the-next-word]
[test: an open directive with nothing after it]
[test: an open directive followed by two spaces]
[test: an open directive followed by a tab]
[test: an open directive followed by a no-break space]
[test: an open directive followed by U+3000]
[test: an open directive followed by U+FEFF]
[test: an open directive followed by a vertical tab]
[test: an open directive followed by a form feed]
[test: an open directive followed by a line break]
[test: an open directive followed by CR and LF]
[test: an open directive followed by spaces and a line break]
[test: an open directive followed by empty lines]
[test: an open directive followed by a line break and spaces]
[test: an open directive followed by U+2028]
[test: an open directive followed by U+2029]
[test: an open directive followed by a space and U+2028]
[test: an open directive followed by U+2028 and a space]
[test: an open directive followed by U+0085]
[test: an open directive followed by U+200B]
[test: an open directive followed by U+180E]
[test: an open directive followed by U+2003]
[test: an open directive followed by U+1680]
[test: an open directive followed by U+2000]
[test: an open directive followed by U+200A]
[test: an open directive followed by U+202F]
[test: an open directive followed by U+205F]
[test: a final line of %% alone, two empty lines, and a space in an ishikawa diagram]
[test: a final line of %% alone and U+2028 in an ishikawa diagram]
[test: a final line of %% alone and a line of a no-break space in an ishikawa diagram]
[test: a final line of %% alone and a line of U+3000 in an ishikawa diagram]
[test: a final line of %% alone and a line of U+2028 in an ishikawa diagram]
[test: a final comment with text and a tab on a line of its own in an ishikawa diagram]
[test: a final comment with text and empty lines in an ishikawa diagram]
[test: a final comment with text and a no-break space on a line of its own in an ishikawa diagram]
[test: a final comment with text and U+3000 on a line of its own in an ishikawa diagram]
[test: a final comment with text and U+2028 on a line of its own in an ishikawa diagram]
[test: a final comment with text and U+2029 on a line of its own in an ishikawa diagram]
[test: a final comment with text and two spaces after a node in an ishikawa diagram]
[test: a final comment with text and each whitespace character on a line of its own in an ishikawa diagram]
[test: a final comment with text and each whitespace character after a node in an ishikawa diagram]
[test: a final comment with text and a no-break space after a node in an ishikawa diagram]

入力（エスケープ表記）:

```json
"ishikawa\nR\n%% c"
```

出力
([final-newline/final-comment-output.mmd](../tests/fixtures/ishikawa/final-newline/final-comment-output.mmd)):

```mmd
ishikawa
  R
  %% c
```

### Markdown fences

Markdown がコンテナの字下げを除いてから、
Mermaid コードブロックに同じ規則を適用します。
コードブロック、リスト、引用の字下げはホストが補います。
タブや幅 0 の設定も含め、図の深さを Markdown の入れ物から独立させ、
解析に失敗した本文は整形を辞退するためです。

[fixture: ishikawa/markdown-fences/markdown-top-payload]
[fixture: ishikawa/markdown-fences/markdown-list-payload]

プラグインが整形するコードブロックでは、ホストが最終行の空白を除きます。
プラグインも全てのテキストからその空白を除くので、
最終行のテキストはどちらも同じ終わり方になります。
（[末尾の空白](#trailing-whitespace)を参照）。

[fixture: ishikawa/markdown-fences/markdown-last-spaces]
[fixture: ishikawa/markdown-fences/markdown-unpadded-payload]

辞退したコードブロックはホストにとって普通のコードであり、
全ての行の末尾の空白とタブを除きます。

[test: ishikawa Markdown: declined-nonfinal-trailing-whitespace]

ホストの出力と、字下げを除いた図の読みを分けて検査します。

入力（エスケープ表記）:

```json
"ishikawa R\n  A\n    B"
```

出力
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/ishikawa/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
ishikawa
  R
    A
      B
```

[test: ishikawa Markdown: top-level] [test: ishikawa Markdown: list]
[test: ishikawa Markdown: quote-list-clamped]
[test: ishikawa Markdown: zero-width] [test: ishikawa Markdown: tabs]
[test: ishikawa Markdown: directives] [test: ishikawa Markdown: joined-region]
[test: ishikawa Markdown: trailing-whitespace]
[test: ishikawa Markdown: rootless]
[test: ishikawa Markdown: rejected-bare-header]
[test: ishikawa Markdown: rejected-second-header]
[test: ishikawa Markdown: spaced-header-directive]

## Rejected inputs

共通の失敗経路は、拒否する入力を構文エラーとして報告し、独立ファイルを整形せず、
Markdown コードブロックの整形を辞退します。
見出し、区切り、空または閉じていないフロントマター、
キーワードの中のディレクティブを修復しません。
たとえば、改行のない裸の `ishikawa` は構文エラーのままです。
仕様のトークン境界の差異も、拒否したままにします。

[corpus fixture: ishikawa/header-only]
[corpus fixture: ishikawa/header-beta-only]
[corpus fixture: ishikawa/detect-semicolon-in-header]
[corpus fixture: ishikawa/header-letter-suffix]
[corpus fixture: ishikawa/header-indented-second]
[corpus fixture: ishikawa/directive-in-header]
[corpus fixture: ishikawa/directive-in-beta-header]
[corpus fixture: ishikawa/div-directive-beta-prefix]
[corpus fixture: ishikawa/frontmatter-empty]
[corpus fixture: ishikawa/frontmatter-unclosed]
