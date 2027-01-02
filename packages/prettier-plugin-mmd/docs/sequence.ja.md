# sequence 図の整形規則

英語版: [sequence.md](./sequence.md)

prettier-plugin-mmd が sequence 図をどう整形するかを説明します。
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
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、ブロックの文と `box` の参加者は、
それを開く行より 1 段深く置き、`end` は、その行と同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。
ブロックは、`loop`、`alt`、`opt`、`par`、`par_over`、`critical`、`break`、
`rect` です。
`else`、`and`、`option` は、ブロックの 1 つの本体を閉じて次の本体を開くので、
規則 1 により、その行と同じ段に置きます。
Prettier が `} else {` を `if` と同じ段に印字する形です。

[fixture: indentation/blocks] [fixture: indentation/sections]
[fixture: indentation/other-blocks-kept]

1 段は Prettier の `useTabs` と `tabWidth` のオプションが決め、
既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

通常、文の行頭の空白は mermaid.js の読みに影響しません。
そのため、字下げは図の構造から決めます。
同じ段にある同じ文は、入力の字下げによらず同じ字下げになります。
書かれたまま印字するデータブロックは例外です。

[fixture: indentation/sections]

行が参加者の id の `title`（大文字小文字は問いません）とコロンで終わると、
mermaid.js は次の行の字下げを題の始まりとして読むことがあります。
その場合は空行を印字するので（[空行](#空行)を参照）、
次の行もほかと同じに字下げできます。
`A ->> B: title:` の `title:` はメッセージの本文なので、空行を足しません。

[fixture: statements-one-per-line/title-id-semicolon-before-message]
[fixture: statements-one-per-line/title-id-mixed-case]
[fixture: indentation/title-colon-in-message-text]

入力
([indentation/blocks-input.mmd](../tests/fixtures/sequence/indentation/blocks-input.mmd)):

```mmd
sequenceDiagram
participant A
loop every minute
A->>B: ping
alt ok
B-->>A: pong
else failed
B-->>A: error
end
end
box aqua Team
participant C
end
rect rgb(0, 0, 255)
A->>C: x
end
```

出力
([indentation/blocks-output.mmd](../tests/fixtures/sequence/indentation/blocks-output.mmd)):

```mmd
sequenceDiagram
  participant A
  loop every minute
    A ->> B: ping
    alt ok
      B -->> A: pong
    else failed
      B -->> A: error
    end
  end
  box aqua Team
    participant C
  end
  rect rgb(0, 0, 255)
    A ->> C: x
  end
```

入力
([indentation/sections-input.mmd](../tests/fixtures/sequence/indentation/sections-input.mmd)):

```mmd
sequenceDiagram
      par a
  A->>B: x
    and b
A->>C: y
end
critical c
A->>B: x
option o
A->>C: y
      end
```

出力
([indentation/sections-output.mmd](../tests/fixtures/sequence/indentation/sections-output.mmd)):

```mmd
sequenceDiagram
  par a
    A ->> B: x
  and b
    A ->> C: y
  end
  critical c
    A ->> B: x
  option o
    A ->> C: y
  end
```

### 1 行に 1 文

各文は 1 行に 1 つ置きます。
文を区切る `;` は取り除きます。
mermaid.js は `;` を改行と同じに読むからです。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)
がこの削除を与えます。
[flowchart](./flowchart.ja.md#セミコロン) が文末の `;` を落とすためです。

[fixture: statements-one-per-line/semicolons-dropped]

ヘッダーの行や、`end` の後に同じ行で書かれた文は、それぞれの行に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文)と
[ER 図](./er.ja.md#1-行に-1-文)でも、ヘッダーの行やブロックの終わりの後の文は、
それぞれの行に移ります。

[fixture: statements-one-per-line/split]

mermaid.js が読まない文字 `(`、`)`、`/`、`\`、`<` は、
後ろのメッセージと同じ行に残し、2 つの間のテキストは書かれたままにします。
`(a)->>B: x` は `(a) ->> B: x` と印字します。
`((a))` のようにその文字がいくつか続くときは、まとめてその行に残します。
対象にする版の一部は、その文字と、間のテキストと、後ろの名前を、
1 つの参加者の名前と読み、その文字だけの行を拒否するからです。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`(a-|\B: x` のようにそれらの版にない矢印のメッセージは、
どちらの形も拒否されますが、どのメッセージも 1 つの形で印字するように、
同じくつなげます。

[fixture: statements-one-per-line/ignored-characters-kept-with-message]
[fixture: statements-one-per-line/ignored-character-gap-before-message-kept]
[fixture: statements-one-per-line/ignored-character-in-blocks-kept]
[fixture: statements-one-per-line/ignored-character-kept-with-half-arrow-or-semicolon-message]
[test: a U+2028 between a character that mermaid.js does not read and a sequence message]
[test: a U+2029 between a character that mermaid.js does not read and a sequence message]

後ろに続くのが同じブロックのメッセージでなくても、
それらの版が文字から後ろをメッセージと読む行では、文字を行に残します。
メッセージと読むのは、名前、矢印、活性化の記号（なくてもよい）、
もう 1 つの名前、`:` の並びです。
矢印は `->`、`-x`、`-)` のどれかを含み、大文字と小文字は問いません。
名前は `,`、`+`、`>`、`;` を含みません。
ディレクティブは除いて見ます。
`(title a->>B: x` のような `title` の前、`(else a->>B: x` のような `else`、
`and`、`option` の前、`(end C->>D: y` のような `end` の前、
`(accDescr{}a->>B: x` のような説明ブロックの前がこれに当たります。
それらの版は、キーワードの大文字と小文字、空白、ブロックの書き方と、
ブロックや `end` の後ろのコメントを、名前やテキストの一部として読みます。
そのため、それらの版がメッセージと読む所、つまり文字から次の `;` か行末までは、
書かれたまま印字します。
ただし、その終わりに図のメッセージがあり、
それらの版がそのメッセージの矢印を矢印と読むときは、
そのメッセージをほかのメッセージと同じく整形します。
`(end C->>D: y` は `(end C ->> D: y` と、
`(accDescr{}a->>B: x` は `(accDescr{}a ->> B: x` と印字します。
`(accDescr{a->>B: x} c->>D: y` の `c->>D: y` のように、
それらの版が読む矢印より後ろにあるメッセージは、
それらの版が描く名前やテキストの一部なので、整形しません。
説明ブロックが後の行まで続くときは、ブロックが終わる行も、
行全体を書かれたまま印字します。
それらの版では、メッセージは最初の改行で終わり、ブロックが終わる行は、
行の始まりから別の文になります。
たとえば `title t} c->>D: y` の行は `t} c->>D: y` という題で、
`accDescr: t};c->>D: y` の行は `t};c->>D: y` という説明です。
文字のある行で `;` の後ろに続くものは、`(else a->>B: x; else z` のように、
`;` と一緒に同じ行に残し、整形します。
ただし、同じ行に続く文がない `end` は、次の行に置きます。
区分や `end` の行は、どの行もそうであるように最初の文の位置に置くので、
前の文と同じ字下げになります。
それらの版は、名前の前の空白を名前に含めません。
`(else z` や `(title a,b->>C: x` のようにそう読まれない行は、
この理由では残しません。

[fixture: statements-one-per-line/ignored-character-kept-with-title-holding-arrow]
[fixture: statements-one-per-line/ignored-character-before-section-keyword-kept]
[fixture: statements-one-per-line/ignored-character-before-accessibility-block-kept]
[fixture: statements-one-per-line/ignored-character-before-end-kept]
[fixture: statements-one-per-line/ignored-character-before-end-with-title-kept]
[fixture: statements-one-per-line/statement-after-text-read-as-message-formatted]
[fixture: statements-one-per-line/message-after-arrow-of-text-read-as-message-kept]
[fixture: statements-one-per-line/comment-after-end-in-text-read-as-message-kept]
[fixture: statements-one-per-line/line-that-ends-a-block-read-as-message-kept]
[test: a U+2028 between a character that mermaid.js does not read and a section keyword]
[test: a U+2029 between a character that mermaid.js does not read and a section keyword]
[test: a U+2028 between a block that is read as a message and a sequence message]

それ以外では、行の文をほかの理由で残す場合を除き、その文字を 1 行に分けます。
`>` と、`;`、改行、`>` のどれかでメッセージから隔てられた文字も同じです。
それらの版は、この 3 つのどれかを含む名前を読まないからです。

[fixture: statements-one-per-line/ignored-character-before-title-without-arrow-split]
[fixture: statements-one-per-line/ignored-character-before-title-ending-in-arrow-at-end-of-text-split]
[fixture: statements-one-per-line/ignored-character-before-section-without-arrow-split]
[fixture: statements-one-per-line/ignored-character-before-semicolon-or-greater-than-split]
[fixture: statements-one-per-line/ignored-character-on-own-line-split]

mermaid.js の行単位の規則が無視する `;` のように、
閉じたディレクティブの外にあって残り、文を区切らない `;` がある行は、
flowchart と同じく、その行の文と、`;` を残します。
ただし、説明ブロックの所で分ける場合は別です。
詳しくは [1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
そのような行がヘッダーの行であるときも、文はまとめてヘッダーの下に移します。
`sequenceDiagram title: style:#c;d;` は、`sequenceDiagram` と、
次の行の `title: style:#c;d;` に印字します。
ヘッダーの直後の空白は、U+2028 と no-break space も含めて、
そこでは印字しません。
その行は、文か、文の前のディレクティブが、字下げの位置から始まります。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/semicolon-line-after-the-header-moved]
[fixture: statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]
[corpus fixture: sequence/tokens-ignored-semicolon-in-participant-id]
[corpus fixture: sequence/tokens-ignored-semicolon-in-message-id]
[fixture: statements-one-per-line/line-with-ignored-semicolon-kept]
[test: a statement of a kept sequence line without the U+2028 before it]
[test: a statement of a kept sequence line without the no-break space before it]
[test: a directive of a kept sequence line without the U+2028 before it]
[test: a statement of a kept sequence line with the U+2028 that follows a directive]
[test: a statement of a sequence line that an unclosed directive keeps, without the U+2028 before it]

値の `;` がディレクティブで残りの値から切り離されていて、その値の文を持ち、
その `;` で終わる行に印字すると行の規則がその `;` を無視するときも、
行の文は残します。
`loop style:#x%%{a}%%;;A->>B:hi;` は 1 行のままにします。
`loop style:#x%%{a}%%;` だけの行にすると、
実体参照 `#x;` の `;` が失われるからです。
前の文の `style:#x` は数えません。
その文は自分の行に移るためです。
その `;` が行を残すのは、値の後ろに、
行の中で文か分かれ目か `end` が続くときだけです。

[fixture: statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-in-a-header]
[fixture: statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-in-a-message]
[fixture: statements-one-per-line/style-word-of-a-statement-before-a-parted-semicolon-split]
[fixture: statements-one-per-line/entity-semicolon-parted-by-a-directive-kept-before-an-end]
[fixture: statements-one-per-line/parted-entity-semicolon-with-nothing-after-it-split]

入力
([statements-one-per-line/split-input.mmd](../tests/fixtures/sequence/statements-one-per-line/split-input.mmd)):

```mmd
sequenceDiagram A->>B: x; B->>A: y
loop x
A->>B: y
end A->>B: z
```

出力
([statements-one-per-line/split-output.mmd](../tests/fixtures/sequence/statements-one-per-line/split-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x
  B ->> A: y
  loop x
    A ->> B: y
  end
  A ->> B: z
```

空の説明ブロック `accDescr {}` は、それだけで 1 つの文です。
`box` の中でも同じで、参加者の間に置けます。
その後に同じ行で書かれた文や box の `end` は、それぞれの行に移し、
mermaid.js は同じ box を読みます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[XY チャート](./xychart.ja.md#1-行-1-文) の図も、空の `accDescr {}` の後の文を、
別の行に置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。

[fixture: statements-one-per-line/empty-description-block-in-box]
[fixture: statements-one-per-line/empty-description-block-moves-next-statement]
[fixture: statements-one-per-line/empty-description-block-before-semicolon-and-directive]

入力
([statements-one-per-line/empty-description-block-in-box-input.mmd](../tests/fixtures/sequence/statements-one-per-line/empty-description-block-in-box-input.mmd)):

```mmd
sequenceDiagram
box G
accDescr {} participant B
participant C
accDescr {} end
```

出力
([statements-one-per-line/empty-description-block-in-box-output.mmd](../tests/fixtures/sequence/statements-one-per-line/empty-description-block-in-box-output.mmd)):

```mmd
sequenceDiagram
  box G
    accDescr {}
    participant B
    participant C
    accDescr {}
  end
```

`autonumber` の後、または、
データブロックで終わり `as` のない `participant` と `actor` の後の、
ディレクティブに続く `;` は、
その後ろにディレクティブとコメント以外のものがあるときは残します。
`;` がないと、mermaid.js がディレクティブを取り除いた後の行末の空白が、
次の文に要る改行を隠します。
テキストの末尾では削除します。
最後の行の `autonumber %%{wrap}%%;` は、`autonumber %%{wrap}%%` と印字します。

[fixture: statements-one-per-line/autonumber-directive-kept]
[fixture: statements-one-per-line/data-block-directive-kept]
[fixture: statements-one-per-line/actor-data-block-directive-kept]
[fixture: statements-one-per-line/autonumber-two-directives-kept]
[fixture: statements-one-per-line/data-block-directive-before-end-kept]
[fixture: statements-one-per-line/data-block-directive-at-end-of-text-dropped]
[fixture: statements-one-per-line/autonumber-directive-at-end-of-text-dropped]

そのような `;` の後に同じ行で続く文と、ブロックの `end` は、別の行に置きます。
`autonumber %%{wrap}%%; A->>B: x; B->>A: y` は、`autonumber %%{wrap}%%;`、
`A ->> B: x`、`B ->> A: y` と印字します。
残す `;` に続く文を、別の行に置く形は、
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[XY チャート](./xychart.ja.md#1-行-1-文) の図と同じで、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
ブロックの `end` は別の行に置き、ディレクティブと必要な `;` は、
元の文と一緒に残します。

[fixture: statements-one-per-line/autonumber-directive-semicolon-then-statements-split]

`autonumber`、改行、`5` のように複数行に書かれた文は、通常どおりつなぎ、
ディレクティブと `;` を文と一緒に残します。

[fixture: statements-one-per-line/directive-semicolon-after-multi-line-statement-aligned]

mermaid.js はディレクティブを取り除き、行末の空白が、
文に必要な改行を隠すからです。
その文の最後の単位は、後ろの空白を読みません。
`autonumber`、空白、`%%{wrap}%%`、`;` は受理され、`;` がないと、
対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ほかの文の最後の単位、つまりテキスト、id、`as` の後の説明は、
後ろの空白を一緒に読みます（仕様の
[文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈) と、
[区切りの前の空の説明ブロック](../../spec/docs/diagrams/sequence.ja.md#区切りの前の空の説明ブロック)
を参照）。

[fixture: statements-one-per-line/closed-directive-semicolon-dropped]

入力
([statements-one-per-line/autonumber-directive-kept-input.mmd](../tests/fixtures/sequence/statements-one-per-line/autonumber-directive-kept-input.mmd)):

```mmd
sequenceDiagram
autonumber %%{wrap}%%;
A->>B: x
```

出力
([statements-one-per-line/autonumber-directive-kept-output.mmd](../tests/fixtures/sequence/statements-one-per-line/autonumber-directive-kept-output.mmd)):

```mmd
sequenceDiagram
  autonumber %%{wrap}%%;
  A ->> B: x
```

入力
([statements-one-per-line/data-block-directive-kept-input.mmd](../tests/fixtures/sequence/statements-one-per-line/data-block-directive-kept-input.mmd)):

```mmd
sequenceDiagram
participant A@{ "type": "actor" } %%{wrap}%%;
A->>B: x
```

出力
([statements-one-per-line/data-block-directive-kept-output.mmd](../tests/fixtures/sequence/statements-one-per-line/data-block-directive-kept-output.mmd)):

```mmd
sequenceDiagram
  participant A@{ "type": "actor" } %%{wrap}%%;
  A ->> B: x
```

### 空行

flowchart と同じです。
空行の連続は 1 つにし、ブロックの先頭と末尾の空行は取り除きます。
ただし、次の段落で述べる空行は除きます。
Prettier は空白だけの行も、空行として扱います。
空白とタブだけの行を空にし、文の間の空行を 1 つまでにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/collapsed]
[fixture: blank-lines/around-comments-and-directives]
[fixture: blank-lines/block-edges-dropped]

mermaid.js が `title:` で終わると読む行の後は、そのままでは次の行が題と読まれ、
図が拒否される所で、空行を 1 つ印字します。
そうした行は、参加者の id の `title`（大文字小文字は問いません）と、
テキストのないメッセージ、ノート、`link`、`links`、`properties`、
`details` の文のコロンで終わります。
mermaid.js は、`title:`、空白文字 1 つ（改行も含みます）、`#`、`;`、
改行のどれでもない文字（1 文字以上）を、
題として読みます
([文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈)の規則 14)。
空行があると、最初の改行の次の文字は改行になります。
次の行は、文、`#` コメント、ディレクティブの行、ブロックの `end`、`else`、
`and`、`option` のどれでもかまいません。

[fixture: statements-one-per-line/title-id-semicolon-before-message]
[fixture: statements-one-per-line/title-id-mixed-case]
[fixture: statements-one-per-line/title-id-separators-note]
[fixture: directives/title-id-link] [fixture: directives/title-links-directive]
[fixture: directives/title-properties-directive]
[fixture: directives/title-details-directive]
[fixture: directives/title-as-message-destination]
[fixture: comments/title-as-message-destination-before-hash]
[fixture: blank-lines/title-as-message-destination-before-end]
[fixture: statements-one-per-line/title-id-semicolon-before-else]
[fixture: blank-lines/title-id-before-and]
[fixture: statements-one-per-line/title-id-semicolon-before-option]

mermaid.js は `%% c` のようなコメント行を、
直前の空行やディレクティブだけの行と一緒に取り除きます。
こうしたコメント行が続くときは、必要な空行を最後のコメント行の後に置きます。
`%%` だけの行は mermaid.js が取り除かないので、その前に空行を置きます。

[fixture: blank-lines/title-as-message-destination-before-comment-and-end]
[fixture: statements-one-per-line/title-id-semicolon-directive-before-comment]
[fixture: blank-lines/title-id-blank-before-semicolon-and-comment]
[fixture: blank-lines/title-id-before-style-comment-and-message]
[fixture: blank-lines/title-id-before-style-comment-and-end]
[fixture: blank-lines/title-id-before-style-comment-and-blank]
[fixture: blank-lines/title-id-before-bare-percents]

空行がなくても mermaid.js が題と読まない所には、空行を足しません。
`title:` の後の同じ行に、空白か mermaid.js が読む `;` が残る所、
次の行が 1 桁目から `#` コメントか `;` で始まる所、次の行が 1 桁目から始まる、
空白を挟まないディレクティブだけの行である所、そして図の末尾です。

[fixture: statements-one-per-line/title-id-space-before-semicolon]
[fixture: blank-lines/title-before-kept-semicolon]
[fixture: blank-lines/title-id-with-two-kept-semicolons]
[fixture: blank-lines/title-before-hash-at-first-column-zero-width]
[fixture: blank-lines/title-before-semicolon-at-first-column-zero-width]
[fixture: directives/title-id-directive-before-end-zero-width]
[fixture: directives/title-id-directive-moved-from-end-zero-width]
[fixture: blank-lines/title-at-end-of-diagram]
[fixture: blank-lines/title-id-before-final-style-comment]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/sequence/blank-lines/collapsed-input.mmd)):

```mmd
sequenceDiagram


A->>B: x



B->>A: y
loop x

A->>B: z

end
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/sequence/blank-lines/collapsed-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x

  B ->> A: y
  loop x
    A ->> B: z
  end
```

### トークンの間の空白

行の中で、2 つのトークンの間の空白とタブの連続は空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードとそれが取るものの間に空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
接しているトークンは接したまま残します。
flowchart と同じです。
ただし、接頭辞やブロックのキーワードの後のテキストは、空白 1 つの後に置きます。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/tabs-collapsed]

折り返しの接頭辞 `wrap:` と `nowrap:` は、テキストに接していても、
間に空白を 1 つ置きます。
`A->>B:wrap:x` は `A ->> B: wrap: x` と印字し、ノート、参加者の別名、`details`、
`link`、`links`、`properties` のテキストも同じにします。
連なりを書かれたまま残す場所は、残したままにします。
`details A: wrap:x   y` は `details A: wrap: x   y` と印字します。
Prettier は値の前のコロンの後に、空白を 1 つ置きます。
折り返しの接頭辞 `wrap:` と `nowrap:` の後の空白とタブにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
ブロックや節のキーワード（`loop`、`alt`、`else`、`opt`、`par`、`and`、
`critical`、`option`、`break`、`rect`、`box`）の後のテキストも、
空白 1 つの後に置きます。
`loop$$x$$` は `loop $$x$$` に、
`par-:<>,;# comment` は `par -:<>,;# comment` と印字します。
この空白は Db に入りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックや節のキーワードとそのテキストの間の空白とタブに、空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。

[fixture: whitespace-between-tokens/wrap-text-spaced]
[fixture: whitespace-between-tokens/block-text-touching-spaced]
[fixture: whitespace-between-tokens/details-wrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/details-nowrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/link-wrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/link-nowrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/links-wrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/links-nowrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/properties-wrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/properties-nowrap-prefix-touching-runs-kept]
[fixture: whitespace-between-tokens/link-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/links-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/properties-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/note-nowrap-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/alias-wrap-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/alias-nowrap-prefix-mixed-run-spaced]
[fixture: whitespace-between-tokens/details-wrap-prefix-one-space]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
ディレクティブのない隙間の U+2028 と U+2029 は、空白 1 つに印字します。
ただし、[行区切り](#行区切り)が残す所は除きます。

[fixture: whitespace-between-tokens/block-text-beside-directive]
[test: U+2028 between a block keyword and its text]
[test: U+2029 between a wrap prefix and its text]
[test: U+2028 before the bracket that starts the text of a block of a sequence diagram]
[test: U+2029 before the string that starts the text of a box of a sequence diagram]

2 人の参加者にまたがるノートの id の間の `,` は、
`Note over A, B` のように前の id に接して、後ろに空白を 1 つ置きます。
`note over A , B` は `Note over A, B` になります。
mermaid.js が受け付ける書き方は、どれも同じ Db になるので、
形を強いるものはありません。
mermaid.js の文書にある、2 人の参加者にまたがるノート 5 件は、
すべて `A,B` と書かれていますが、Prettier はコンマの後ろに空白を置くので、
形を決める根拠にはなりません。
そのうち 2 件は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/sequenceDiagram.md#L49-L77)
にあります。
残る 3 件は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/sequenceDiagram.md#L445-L464)
にあります。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/comma-touching]

`,` の隣の隙間にあるものは、
[矢印の前後の空白](#矢印の前後の空白)と同じに扱います。
表にあるキーワードは、そこで示す大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`PARTICIPANT A` は `participant A`、`NOTE` は `Note`、`LOOP` は `loop` です。
mermaid.js は大文字小文字にかかわらず読み、Db は同じです。
表にないキーワードは、書かれた大文字小文字を保ちます。
例えば `PROPERTIES` です。

[fixture: whitespace-between-tokens/keyword-case-one-form]
[fixture: keyword-case/statements-one-form]
[fixture: keyword-case/blocks-one-form]

入力
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
sequenceDiagram
participant   A   as   Alice
autonumber  10   5
create   participant C
A->>C: x
note  over A ,C: n
A->>B: wrap:x
A->>B: wrap:   y
```

出力
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
sequenceDiagram
  participant A as Alice
  autonumber 10 5
  create participant C
  A ->> C: x
  Note over A, C: n
  A ->> B: wrap: x
  A ->> B: wrap: y
```

入力
([whitespace-between-tokens/keyword-case-one-form-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/keyword-case-one-form-input.mmd)):

```mmd
sequenceDiagram
PARTICIPANT A
Note LEFT OF A: x
participant B AS Bob
LOOP x
A->>B: y
END
```

出力
([whitespace-between-tokens/keyword-case-one-form-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/keyword-case-one-form-output.mmd)):

```mmd
sequenceDiagram
  participant A
  Note left of A: x
  participant B as Bob
  loop x
    A ->> B: y
  end
```

メッセージ、ノート、ブロック、`box` のテキストと `as` の後の説明の、
空白とタブの連なりは空白 1 つで印字します。
ただし、mermaid.js が折り返すテキストの、2 つの文字の間にある、
タブだけの連なりは、
書かれたまま残します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
`link` の名前と URL の中と、`links` の JSON の文字列の中にある連なりも、
書かれたまま残します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
`properties` の JSON の文字列の中にある連なりも、
書かれたまま残します（詳しくは [規則 1](./printed-form.ja.md#1-記号の横の空白)
を参照）。
`details` のテキストの中にある連なりも、
書かれたまま残します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
`link` の名前と URL の外にある連なりと、JSON の文字列の外にある連なりは、
空白 1 つで印字します（`link A: Docs   @   https://x.y` の `@` の隣など）。
`box` の色の中の連なりは、設定のセレクターが `fill` の値を比べるときは、
書かれたまま残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図のテキストも書かれたまま残します。
ただし、ブロックのテキストと `rect` の色は、宣言する図でも、
宣言のない図と同じに印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: whitespace-between-tokens/values-runs-collapsed]
[fixture: whitespace-between-tokens/values-of-other-statements-runs-collapsed]
[fixture: whitespace-between-tokens/html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/link-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/links-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/properties-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/escaped-theme-css-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-block-text-runs-collapsed]
[fixture: whitespace-between-tokens/white-space-theme-css-rect-color-runs-collapsed]
[fixture: whitespace-between-tokens/block-text-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/white-space-theme-css-block-text-html-tag-runs-collapsed]
[fixture: whitespace-between-tokens/white-space-theme-css-message-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-link-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-link-outside-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-links-outside-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-properties-outside-runs-kept]
[fixture: whitespace-between-tokens/details-id-runs-kept]
[fixture: whitespace-between-tokens/details-id-tab-runs-kept]
[fixture: whitespace-between-tokens/details-wrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/details-semicolon-runs-kept]
[fixture: whitespace-between-tokens/details-hash-comment-runs-kept]
[fixture: whitespace-between-tokens/details-percent-signs-runs-kept]
[fixture: whitespace-between-tokens/details-directive-in-text-runs-kept]
[fixture: whitespace-between-tokens/details-entity-runs-kept]
[fixture: whitespace-between-tokens/details-directive-after-text-runs-kept]
[fixture: whitespace-between-tokens/details-nowrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/link-nowrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/links-nowrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/properties-nowrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/details-html-tag-runs-kept]
[fixture: whitespace-between-tokens/white-space-theme-css-details-runs-kept]
[fixture: whitespace-between-tokens/link-name-and-url-runs-kept]
[fixture: whitespace-between-tokens/link-url-tab-runs-kept]
[fixture: whitespace-between-tokens/link-name-tab-runs-kept]
[fixture: whitespace-between-tokens/link-at-tab-runs-collapsed]
[fixture: whitespace-between-tokens/link-names-differing-by-runs-kept]
[fixture: whitespace-between-tokens/link-without-at-runs-kept]
[fixture: whitespace-between-tokens/link-at-first-runs-kept]
[fixture: whitespace-between-tokens/link-at-second-runs-collapsed]
[fixture: whitespace-between-tokens/link-character-before-at-dropped-runs-collapsed]
[fixture: whitespace-between-tokens/link-astral-character-before-at-runs-kept]
[fixture: whitespace-between-tokens/link-second-at-in-url-runs-kept]
[fixture: whitespace-between-tokens/link-wrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/link-semicolon-runs-kept]
[fixture: whitespace-between-tokens/link-percent-signs-in-url-runs-kept]
[fixture: whitespace-between-tokens/link-hash-comment-runs-kept]
[fixture: whitespace-between-tokens/link-entity-in-url-runs-kept]
[fixture: whitespace-between-tokens/link-directive-in-url-runs-kept]
[fixture: whitespace-between-tokens/link-directive-in-url-outside-runs-kept]
[fixture: whitespace-between-tokens/links-string-runs-kept]
[fixture: whitespace-between-tokens/links-keys-differing-by-runs-kept]
[fixture: whitespace-between-tokens/links-escaped-quote-and-backslash-runs-kept]
[fixture: whitespace-between-tokens/links-backslash-before-closing-quote-runs-collapsed]
[fixture: whitespace-between-tokens/links-unclosed-string-runs-collapsed]
[fixture: whitespace-between-tokens/links-unclosed-string-backslash-end-runs-collapsed]
[fixture: whitespace-between-tokens/links-tab-in-string-runs-kept]
[fixture: whitespace-between-tokens/links-key-tab-in-string-runs-kept]
[fixture: whitespace-between-tokens/links-top-level-string-runs-kept]
[fixture: whitespace-between-tokens/links-array-runs-kept]
[fixture: whitespace-between-tokens/links-quoted-text-that-is-no-json-runs-kept]
[fixture: whitespace-between-tokens/links-wrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/links-semicolon-runs-kept]
[fixture: whitespace-between-tokens/links-percent-signs-runs-collapsed]
[fixture: whitespace-between-tokens/links-hash-comment-runs-kept]
[fixture: whitespace-between-tokens/links-directive-in-string-runs-kept]
[fixture: whitespace-between-tokens/links-entity-in-string-runs-kept]
[fixture: whitespace-between-tokens/properties-string-runs-kept]
[fixture: whitespace-between-tokens/properties-tab-in-string-runs-kept]
[fixture: whitespace-between-tokens/properties-escaped-quote-and-backslash-runs-kept]
[fixture: whitespace-between-tokens/properties-backslash-before-closing-quote-runs-collapsed]
[fixture: whitespace-between-tokens/properties-unclosed-string-runs-collapsed]
[fixture: whitespace-between-tokens/properties-unclosed-string-backslash-end-runs-collapsed]
[fixture: whitespace-between-tokens/properties-quoted-text-that-is-no-json-runs-kept]
[fixture: whitespace-between-tokens/properties-top-level-string-runs-kept]
[fixture: whitespace-between-tokens/properties-array-runs-kept]
[fixture: whitespace-between-tokens/properties-wrap-prefix-runs-kept]
[fixture: whitespace-between-tokens/properties-hash-comment-runs-kept]
[fixture: whitespace-between-tokens/properties-percent-signs-runs-collapsed]
[fixture: whitespace-between-tokens/properties-entity-in-string-runs-kept]
[fixture: whitespace-between-tokens/properties-directive-in-string-runs-kept]
[fixture: whitespace-between-tokens/links-end-of-text-whitespace-dropped]
[fixture: whitespace-between-tokens/properties-end-of-text-whitespace-dropped]
[fixture: whitespace-between-tokens/block-text-tab-runs-kept]
[fixture: whitespace-between-tokens/message-wrap-prefix-tab-runs-kept]
[fixture: whitespace-between-tokens/note-wrap-prefix-tab-runs-kept]
[fixture: whitespace-between-tokens/alias-wrap-prefix-tab-runs-kept]
[fixture: whitespace-between-tokens/no-wrap-tab-runs-collapsed]

`box` のテキストは、全体を 1 つのテキストとして読みます。
最初の語が色でないとき、mermaid.js はテキスト全体を box の名前にし、
接頭辞 `wrap:` と `nowrap:` もそこから読むからです。
空白の連なりは、
ほかのテキストと同じに空白 1 つで印字します（`box aqua   Team   A` は
`box aqua Team A` になります）。
ただし、設定のセレクターが読む色の中では、
書かれたまま残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。
タブだけの連なりは、折り返されるテキストで残します。
折り返されるかどうかは、最初の語が色かどうかで変わります。
設定が図を折り返すようにしているとき、`box Purple nowrap: x` は、
`Purple` が色なので折り返されず、`box Group nowrap: x` は、
`Group` が色ではないので折り返されます（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: whitespace-between-tokens/values-runs-collapsed]
[fixture: whitespace-between-tokens/box-text-runs-collapsed]
[fixture: whitespace-between-tokens/box-text-tab-runs-kept-where-wrap-is-set]
[fixture: whitespace-between-tokens/box-wrap-prefix-tab-runs-kept]
[fixture: whitespace-between-tokens/box-color-nowrap-prefix-setting-tab-runs-collapsed]
[fixture: whitespace-between-tokens/box-word-nowrap-prefix-setting-tab-runs-kept]

参加者のデータブロック `@{ ... }` は id に接し、間に NBSP、全角空白、
BOM が書かれていても同じです。
対象にする版の一部は、
`participant A` の後に NBSP と `@{ "type": "queue" }` を置いた形を拒否し、
`participant A@{ "type": "queue" }` は受理するためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[test: no-break space between the id of a participant and its data block]
[test: byte order mark between the id of a participant and its data block]
[test: ideographic space between the id of a participant and its data block]

データブロックが 1 行でも複数行でも、後ろに `as` が続いても同じです。

[fixture: whitespace-between-tokens/data-block-space-before-removed]
[fixture: whitespace-between-tokens/data-block-space-before-removed-alias]
[fixture: whitespace-between-tokens/data-block-multi-line-space-before-removed]
[fixture: whitespace-between-tokens/data-block-space-before-removed-between-statements]

id と `@{` の間のディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
隙間に空白を置かないので、両方に接します。
`participant A %%{init: {}}%% @{ "type": "queue" }` は、
`participant A%%{init: {}}%%@{ "type": "queue" }` と印字します。

[fixture: whitespace-between-tokens/data-block-space-before-after-directive]

キーと値は保ちます。
変えるのは、
[データブロック](./flowchart.ja.md#データブロック)のとおり項目の周りで YAML
がキーや値の一部として読まない空白、[複数行の値](#複数行の値)で対象となる余白、
1 行のブロックの両端の半角空白とタブで、両端は空白 1 つずつにします。
`participant A@{"type":"queue"}` は `participant A@{ "type": "queue" }`
になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
名前と値の組を並べた波括弧と同じく、両端の内側に空白を 1 つずつ置きます。
Prettier は `x = {a:1}` を `x = { a: 1 };` と印字します。

[fixture: whitespace-between-tokens/data-block-padded]
[fixture: whitespace-between-tokens/data-block-directive-padded]
[fixture: whitespace-between-tokens/data-block-entry-spacing]

長いブロックも複数行には分けません。
mermaid.js がその位置でブロック形式のマッピングの行を拒否するためです。

[fixture: whitespace-between-tokens/data-block-long-kept]

その規則が書かれたままにする場合は、このブロックも書かれたままにします。

[fixture: whitespace-between-tokens/data-block-kept-line-kept]
[test: data blocks: sequence one line with U+2028 inside]
[test: data blocks: sequence one line with U+2029 inside]
[test: data blocks: sequence one line with no-break spaces at the ends]
[fixture: whitespace-between-tokens/data-block-padded-zero-width]
[fixture: whitespace-between-tokens/data-block-surrounding-trivia]
[fixture: whitespace-between-tokens/data-block-and-ignored-line-kept]
[fixture: whitespace-between-tokens/actor-data-block-kept]

`create` の有無にかかわらず、`participant` と `actor` のデータブロックで、`:`、
`,`、`;`、`>` のどれも含まず、改行も含まないものは、対象にする版が、
参加者の名前の一部として読みます。
ブロックの前の空白、ブロックの中の空白、その後の `%%` コメントの前の空白も、
名前に入ります。
改行以外なら、どの空白文字でも同じです。
そのため、ブロックの前の隙間、ブロック、コメントの前の隙間は、書かれたまま残し、
ブロックの両端に空白は足しません。
`participant A   @{ x }` と `actor B@{x}` はそのまま残り、
`participant C@{ y }   %% c` の `%%` の前の空白も残ります。

この空白に版の理由があるのは `participant` です。
`%%` の前を空白 1 つにすると、対象にする版のうち古い版は別の名前を描きます。
`actor` と、`create` が作る参加者も同じです。
`%%` の前を空白 1 つにすると、対象にする版のうち古い版の SVG は、
`name` 属性とラベルに別の名前を持ちます。
画素は同じですが、`%%` の前の空白は書かれたまま残します。
ブロックの前の隙間は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間) なら詰める隙間です。
[flowchart](./flowchart.ja.md#トークンの間の空白) の図は `A@{ shape: rect }` の
`@{` を id に接して書き、mermaid.js はそこの前の空白を拒否します。
ブロックの後の `#` コメントは、前を空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
mermaid.js は名前を読む前にディレクティブを除きます。
そのため、名前はその空白の中のディレクティブの上を越えて続きます。
閉じていないディレクティブでも同じで、ディレクティブの両側の空白が残ります。
`participant B@{x}   %%{init: {}}%%   %% c` がその例です。
コメントがなく、行がディレクティブで終わる場合は通常の隙間で、
`participant E@{z} %%{init: {}}%%` と印字します。
行の最後の単位の後のディレクティブは、前に空白が書かれていれば（空白、タブ、
U+2028 と U+2029 以外の空白文字）、
[規則 1](./printed-form.ja.md#1-記号の横の空白) により、
その前を空白 1 つにします。
Prettier が `x = a;   /*c*/` を `x = a; /*c*/` と印字する形です。
Prettier は、no-break space、フォームフィード、垂直タブ、U+3000、U+FEFF、
U+1680、U+202F、U+205F、U+2000 から U+200A のすべても、
`x = a;` と `/*c*/` の間では、
JavaScript のどのパーサーでも空白 1 つに印字します（スタイルシートの言語は、
その多くを拒否します）。
印字した文を、対象の版はすべて同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
これらの文字か改行を含むブロックは、上のとおりに印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/data-block-name-gap-before-kept]
[fixture: whitespace-between-tokens/data-block-name-comment-gap-kept]
[fixture: whitespace-between-tokens/data-block-name-directive-then-comment-gap-kept]
[fixture: whitespace-between-tokens/data-block-name-unclosed-directive-then-comment-gap-kept]
[fixture: whitespace-between-tokens/data-block-name-directive-at-line-end-spaced]
[fixture: whitespace-between-tokens/data-block-space-only-kept]
[fixture: whitespace-between-tokens/compat-malformed-data-block-kept]
[fixture: whitespace-between-tokens/data-block-name-end-characters-padded]
[fixture: whitespace-between-tokens/data-block-name-created-kept]
[fixture: whitespace-between-tokens/data-block-name-created-comment-gap-kept]
[fixture: whitespace-between-tokens/data-block-hash-comment-one-space]
[test: data blocks: sequence name block with a no-break space before a comment]
[test: data blocks: sequence name block with an ideographic space before a comment]
[test: data blocks: sequence name block with a form feed before a comment]
[test: sequence: the data block of a participant, a no-break space, and a directive that ends the line]
[test: sequence: the data block of a participant, U+3000, and a directive that ends the line]
[test: sequence: the data block of a participant, a form feed, and a directive that ends the line]
[test: sequence: the data block of a participant, a vertical tab, and a directive that ends the line]
[test: sequence: the data block of a participant, U+FEFF, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2002, and a directive that ends the line]
[test: sequence: the data block of a participant, two no-break spaces, and a directive that ends the line]
[test: sequence: the data block of a participant, a space and a no-break space, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2000, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2001, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2003, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2004, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2005, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2006, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2007, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2008, and a directive that ends the line]
[test: sequence: the data block of a participant, U+2009, and a directive that ends the line]
[test: sequence: the data block of a participant, U+200A, and a directive that ends the line]
[test: sequence: the data block of a participant, U+1680, and a directive that ends the line]
[test: sequence: the data block of a participant, U+202F, and a directive that ends the line]
[test: sequence: the data block of a participant, U+205F, and a directive that ends the line]
[test: sequence: the text of a message, a no-break space, and a directive that ends the line]
[test: sequence: the text of a message, U+3000, and a directive that ends the line]
[test: sequence: the text of a message, a form feed, and a directive that ends the line]
[test: sequence: the text of a message, a vertical tab, and a directive that ends the line]
[test: sequence: the text of a message, U+FEFF, and a directive that ends the line]
[test: sequence: the text of a message, U+2002, and a directive that ends the line]
[test: sequence: the text of a message, two no-break spaces, and a directive that ends the line]
[test: sequence: the text of a message, a space and a no-break space, and a directive that ends the line]
[test: sequence: the text of a message, U+2000, and a directive that ends the line]
[test: sequence: the text of a message, U+2001, and a directive that ends the line]
[test: sequence: the text of a message, U+2003, and a directive that ends the line]
[test: sequence: the text of a message, U+2004, and a directive that ends the line]
[test: sequence: the text of a message, U+2005, and a directive that ends the line]
[test: sequence: the text of a message, U+2006, and a directive that ends the line]
[test: sequence: the text of a message, U+2007, and a directive that ends the line]
[test: sequence: the text of a message, U+2008, and a directive that ends the line]
[test: sequence: the text of a message, U+2009, and a directive that ends the line]
[test: sequence: the text of a message, U+200A, and a directive that ends the line]
[test: sequence: the text of a message, U+1680, and a directive that ends the line]
[test: sequence: the text of a message, U+202F, and a directive that ends the line]
[test: sequence: the text of a message, U+205F, and a directive that ends the line]

行に単独の `)` のように、mermaid.js が何も読まない行は残し、
周りの文と同じ段に置きます。

[fixture: whitespace-between-tokens/data-block-and-ignored-line-kept]
[corpus fixture: sequence/lex-invalid-line-parenthesis]
[fixture: whitespace-between-tokens/ignored-line-in-block-kept]

入力
([whitespace-between-tokens/values-runs-collapsed-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/values-runs-collapsed-input.mmd)):

```mmd
sequenceDiagram
A->>B: x   y
box Group   1
participant C
end
links A: {"a":  "b"}
loop   every  minute
A->>B: z
end
```

出力
([whitespace-between-tokens/values-runs-collapsed-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/values-runs-collapsed-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x y
  box Group 1
    participant C
  end
  links A: {"a": "b"}
  loop every minute
    A ->> B: z
  end
```

入力
([whitespace-between-tokens/data-block-and-ignored-line-kept-input.mmd](../tests/fixtures/sequence/whitespace-between-tokens/data-block-and-ignored-line-kept-input.mmd)):

```mmd
sequenceDiagram
participant A@{ "type":   "queue" }
A->>B: x
)
```

出力
([whitespace-between-tokens/data-block-and-ignored-line-kept-output.mmd](../tests/fixtures/sequence/whitespace-between-tokens/data-block-and-ignored-line-kept-output.mmd)):

```mmd
sequenceDiagram
  participant A@{ "type": "queue" }
  A ->> B: x
  )
```

文の 2 つのトークンの間で行の規則が無視する `;` は、直前のトークンに付けます。
隙間に、`;` のどちら側でも空白が書かれていれば後ろに空白 1 つを置き、
書かれていなければ接したままにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
位置と空白を与えます。
Prettier は、`for (let i = 0 ;i < 3 ;i++) {}` の `;` の前を詰め、
後ろに空白 1 つを置きます。
印字は `for (let i = 0; i < 3; i++) {}` です。
隙間に何も書かれていないときは、空白を足しません。
対象にする版の一部は、その行を読み、空白があると違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/ignored-semicolon-before-of-attached]
[fixture: whitespace-between-tokens/ignored-semicolon-before-of-spaced-after-kept]
[fixture: whitespace-between-tokens/ignored-semicolon-tab-before-spaced-after]
[fixture: whitespace-between-tokens/ignored-semicolon-attached-kept]
[fixture: whitespace-between-tokens/ignored-semicolon-attached-after-as-kept]
[fixture: whitespace-between-tokens/ignored-semicolon-tab-after-spaced]
[fixture: whitespace-between-tokens/ignored-semicolon-run-after-spaced]
[test: a `;` that the line rule ignores after a no-break space]
[test: a `;` that the line rule ignores after a form feed]

### Keyword case

表にあるキーワードは、そこで示す大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
文の `ACTOR`、`AUTONUMBER`、`ACTIVATE`、`DEACTIVATE`、`BOX`、`CREATE`、
`DESTROY`、`LINK`、`LINKS`、`OVER`、`LEFT`、`RIGHT`、`AS`、`OF` と、
ブロックの `ALT`、`ELSE`、`OPT`、`PAR`、`AND`、`CRITICAL`、`OPTION`、`BREAK`、
`RECT`、`LOOP`、`END` は小文字で印字し、`NOTE` は `Note` と印字します。
ただし、一部の版がメッセージの一部と読むキーワードは、
大文字と小文字を保ちます（[1 行に 1 文](#1-行に-1-文)）。

[fixture: keyword-case/statements-one-form]
[fixture: keyword-case/statements-one-form-2]
[fixture: keyword-case/blocks-one-form]
[fixture: keyword-case/blocks-one-form-2]

入力（エスケープ表記）:
`"sequenceDiagram\nACTOR A AS Alice\nparticipant B\nAUTONUMBER\nACTIVATE A\nDEACTIVATE A\nBOX Group\nparticipant C\nEND\nNote OVER A,B: together\nNote RIGHT OF A: side\nLINK A: Docs @ https://example.com\nLINKS B: {\"Docs\":\"https://example.com\"}"`.

出力
([keyword-case/statements-one-form-output.mmd](../tests/fixtures/sequence/keyword-case/statements-one-form-output.mmd)):

```mmd
sequenceDiagram
  actor A as Alice
  participant B
  autonumber
  activate A
  deactivate A
  box Group
    participant C
  end
  Note over A, B: together
  Note right of A: side
  link A: Docs @ https://example.com
  links B: {"Docs":"https://example.com"}
```

### 色

`rect` のテキストや `box` の色として単独で立つ色関数は、
コンマごとの後ろに空白を 1 つ置いて印字します。
`rect rgb(191,223,255)` は `rect rgb(191, 223, 255)`、
`box hsl(10,40%,90%) Team` は `box hsl(10, 40%, 90%) Team` と印字します。
mermaid.js の文書は、`rect` の色をこの形で書いています（例の 4 個すべて）。
`box` の色は、空白を置く形と置かない形が同じ数で、
合わせると例の 8 個のうち 6 個が空白を置く形です。
`box` の色は、
テキストのうち mermaid.js がブラウザーに尋ねる部分（`color-candidate`）です。
ブラウザーが色と認めないと、mermaid.js は `box` のテキスト全体を題にするので、
空白を足すと題が変わります。
そのため、整形ツールは、どのブラウザーでも読める形の関数だけを直します。
`rgb(` は引数 3 個、`rgba(` は 4 個で（`rgb(10%,20,30)` は色ではありません）、
`hsl(` は 3 個、`hsla(` は 4 個で、`hsl` の最初は数、
2 個目と 3 個目は百分率です。
どれも小文字です。
例外は、点で終わる数（`rgb(5.,2,3)`）で、どのブラウザーも読みません。
もう 1 つの例外は、`rgb` の数のチャンネルの小数部（`rgb(1.5,2,3)`）で、
読まないブラウザーがあります。
3 つ目の例外は、`rgba` と `hsla` の透明度の百分率（`rgba(1,2,3,50%)`）で、
browser-compat-data はその最初の版を記録していません。
題を持たない `rect` では、整形ツールはこれらにも手を入れます。
`box` では、書かれたまま残します。
`box rgb(33,66,99) Team (x)` は、
mermaid.js の正規表現が最後の `)` まで読むので、書かれたままです。
`box RGB(33,66,99) Team`、`box rgb (33,66,99) Team`、
関数のほかにテキストがある `rect` も、書かれたままです。
この空白を入れる関数の、コンマの前、開き括弧 `(` の直後、
閉じ括弧 `)` の直前にある空白とタブは、取り除きます。
`rect rgb( 191 ,223,255 )` は `rect rgb(191, 223, 255)` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、そこに空白を置きません。
Prettier は `f( a , b )` を `f(a, b);` と印字します。
そこにあるディレクティブは、両側の字句に接し、コンマの後のディレクティブは、
両側に空白を 1 つずつ置きます。
詳しくは
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
を参照してください。
`rect rgb( 1 %%{init: {}}%% ,2,3)` は、
`rect rgb(1%%{init: {}}%%, 2, 3)` と印字し、`rect rgb(1,%%{init: {}}%%2,3)` は、
`rect rgb(1, %%{init: {}}%% 2, 3)` と印字します。

設定のスタイルシートに `fill` 属性の値を比べるセレクターがあるときは、
どの `rect` の色も、ブラウザーが色と読む `box` の候補も、
すべて書かれたまま残します。
セレクターは色の中の空白を読めます。
CSS は図全体に当たり、整形はセレクターを書かないので、
書かれた形と印字した形で答えは同じです。
どのブラウザーも色と読まない候補は、題の始まりです。
題は、
セレクターがない場合と同じように印字します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/rect-kept-where-css-reads-fill]
[fixture: colors/box-kept-where-css-reads-fill]
[fixture: colors/box-title-spaced-where-css-reads-fill]
[fixture: colors/rect-kept-where-css-reads-words-of-fill]
[fixture: colors/rect-spaced-where-css-asks-for-fill]

[fixture: colors/functions-spaced] [fixture: colors/function-padding-dropped]
[fixture: colors/function-padding-runs-dropped]
[fixture: directives/color-function-gaps]
[fixture: colors/function-directive-touching-comma]
[fixture: colors/function-single-tab-printed-as-one-space]
[fixture: colors/function-comma-runs-printed-as-comma-space]
[fixture: colors/function-open-paren-single-tab-dropped]
[fixture: colors/function-before-comma-single-tab-dropped]
[fixture: colors/function-close-paren-single-tab-dropped]
[fixture: colors/function-after-comma-tab-run-printed-as-one-space]
[fixture: colors/function-after-comma-space-tab-mix-printed-as-one-space]
[fixture: colors/rect-leading-and-comma-padding-dropped]
[fixture: colors/rect-open-paren-padding-dropped]
[fixture: colors/rect-close-paren-padding-dropped]
[fixture: colors/box-open-paren-padding-dropped]
[fixture: colors/box-close-paren-padding-dropped]
[fixture: colors/box-comma-padding-dropped]
[fixture: colors/functions-as-written]
[fixture: colors/box-functions-that-some-or-no-browser-reads-as-written]
[fixture: colors/box-percentages-with-a-fraction-spaced]
[fixture: colors/functions-beside-comment-marks-and-directives]

成分の中のディレクティブは、関数を認識する前に取り除かれます。
ディレクティブは書かれたまま残し、コンマの空白には通常の規則を適用します。
Prettier は呼び出しのコンマの後に、空白を 1 つ置きます。
成分にディレクティブがある色関数のコンマにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにこの形を与えます。
実行した版と Db は、
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照してください。

[fixture: colors/directive-in-channel]

入力
([colors/functions-spaced-input.mmd](../tests/fixtures/sequence/colors/functions-spaced-input.mmd)):

```mmd
sequenceDiagram
participant A
participant B
rect rgb(191,223,255)
A->>B: one
end
rect rgba(0,0,255,.1)
A->>B: two
end
rect hsl(120,100%,50%)
A->>B: three
end
rect hsla(120,100%,50%,0.5)
A->>B: four
end
rect rgb(10%,20%,30%)
A->>B: five
end
rect rgb(191,223, 255)
A->>B: six
end
rect rgb(191,  223,   255)
A->>B: seven
end
box rgb(33,66,99)
participant C
end
box rgba(33,66,99,0.5) Team
participant D
end
box hsl(10,40%,90%) Team
participant E
end
box hsla(10,40%,90%,0.5)Team
participant F
end
```

出力
([colors/functions-spaced-output.mmd](../tests/fixtures/sequence/colors/functions-spaced-output.mmd)):

```mmd
sequenceDiagram
  participant A
  participant B
  rect rgb(191, 223, 255)
    A ->> B: one
  end
  rect rgba(0, 0, 255, .1)
    A ->> B: two
  end
  rect hsl(120, 100%, 50%)
    A ->> B: three
  end
  rect hsla(120, 100%, 50%, 0.5)
    A ->> B: four
  end
  rect rgb(10%, 20%, 30%)
    A ->> B: five
  end
  rect rgb(191, 223, 255)
    A ->> B: six
  end
  rect rgb(191, 223, 255)
    A ->> B: seven
  end
  box rgb(33, 66, 99)
    participant C
  end
  box rgba(33, 66, 99, 0.5) Team
    participant D
  end
  box hsl(10, 40%, 90%) Team
    participant E
  end
  box hsla(10, 40%, 90%, 0.5)Team
    participant F
  end
```

### 矢印の前後の空白

メッセージの矢印の前後には、flowchart の辺と同じく、空白を 1 つずつ置きます。
`Alice->>Bob: hi` は `Alice ->> Bob: hi` になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、矢印の前後の空白とタブを、
空白 1 つずつにします。
Prettier が `x = a+b` を `x = a + b;` と印字する形です。

[fixture: arrow-spacing/spaced]

矢印の後の `+` と `-` は、宛先を修飾する印なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
宛先との間に空白を置きません。
Prettier が `x = - b;` を `x = -b;` と印字するのと同じです。
`A ->> + B` は `A ->> +B` になります。

[fixture: arrow-spacing/plus-and-minus-touching]
[fixture: arrow-spacing/plus-and-minus-touching-tab]

`()` の前後の空白は、接していれば接したまま、空いていれば空白の連続も含めて、
書かれたままにします。
間のディレクティブも、空白の間に残します。
`A () ->> () B` はそのまま、`A   () ->> () B` は空白 3 つのまま、
`A()->>()B` は `A() ->> ()B` と印字します。
対象にする版の一部は、`()` を空白ごと隣の名前の一部として読むためです。
詳しくは
[中央接続のある sequence のメッセージ](./compatibility.ja.md#central-接続のある-sequence-のメッセージ)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: arrow-spacing/parentheses-touching]
[fixture: arrow-spacing/parentheses-gap-run-kept]
[fixture: arrow-spacing/parentheses-gap-directive-kept]

`+` と `-` は、空白があってもなくても、
mermaid.js は同じメッセージとして読みます。
例外は、矢印として読まれる始まりの宛先の前の `-` だけです（下記）。
ほかにこの形を強いる条件はありません。
記号が矢印に接して書かれた `->>+ John` も、
`A->>+B` を `A ->> +B` にするのと同じく、記号が宛先に接する形に整形します。
空白を削るのは、隙間が空白だけでできているときに限ります。
隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
`A%%{init: {}}%%->>B: v` は `A %%{init: {}}%% ->> B: v` に、
`A ->> +%%{init: {}}%% B: v` は `A ->> +%%{init: {}}%%B: v` と印字します。
`+` は行き先に接するからです。

[fixture: arrow-spacing/directive-beside-arrow]
[fixture: arrow-spacing/directive-beside-arrow-runs]
[fixture: arrow-spacing/touching-beside-directive]

隙間の中の改行は[複数行の文](#複数行の文)と同じく 1 行に結び、
空白も改行と一緒になくなります。
コメント行があるときは行を保ちます。
mermaid.js は、`A ->> + %% c` と次の行の `B: a` を拒否するからです。

[fixture: arrow-spacing/touching-over-line-breaks-joined]
[fixture: arrow-spacing/touching-with-comment-line-kept]

1 行の隙間の中で語の前にある U+2028 と U+2029 は、
空白とタブの隙間と同じに印字します（[行区切り](#行区切り)）。
`+` は対象に接するので、`+`、U+2028、`B` は `+B` に、`Note over A ,`、U+2028、
` B` は `Note over A, B` に印字します。
`()` の隣にあるものと、注の `,` の前にあるものは、
隣の空白とともにそのまま残します。

[test: U+2028 between a `+` and an id] [test: U+2029 between a `-` and an id]
[test: U+2028 between an id and `()`] [test: U+2029 between `()` and an id]
[test: U+2029 between an id of a note and the `,`]
[test: U+2028 between the `,` of a note and an id]

`;` や空行で区切られた文も、同じように整形します。

[fixture: arrow-spacing/touching-between-semicolons]
[fixture: arrow-spacing/touching-after-blank-lines]

mermaid.js の行の規則が `;` を無視する行は、
[1 行に 1 文](#1-行に-1-文)に従います。
`A ->> + B: style:#x;` は `A ->> +B: style:#x;` になり、
`A () ->> () B: style:#x;;` は書かれたままです。

[fixture: arrow-spacing/touching-with-ignored-semicolon]

矢印は書かれたまま印字します。

[fixture: arrow-spacing/arrows-kept]

`<<->>` と `<<-->>` の前の空白は、書かれたまま残します。
対象にする版の一部にはこの矢印がなく、前の名前の一部として `<<` を読むためです。
`A<<->>B` は `A<<->> B` と印字し、`A <<->> B` と `A   <<->> B` はそのままです。
`()` が矢印の前にある `A ()   <<->> B` もそのままです。
名前が id から `<<` まで続くからです。
詳しくは
[中央接続のある sequence のメッセージ](./compatibility.ja.md#central-接続のある-sequence-のメッセージ)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: arrow-spacing/bidirectional-arrow-gap-before-kept]
[fixture: arrow-spacing/bidirectional-arrow-gap-run-kept]
[fixture: arrow-spacing/parentheses-then-bidirectional-arrow-gap-kept]

`-` は、その後ろの宛先と合わせると矢印として読まれる場合、空白を残します。
`-x`、`-X`（字句解析は大文字小文字を区別しません）、`-|\`、`-|/` は矢印なので、
`A ->> - x: b` は空白を残し、`A ->> -x: b` は拒否されます。
対象になるのは、`x`、`X`、`Xavier`、`|\y` のような宛先です。
`+` と `()` は矢印の始まりにならず、そのように始まらない宛先は `-` に接します。

[fixture: arrow-spacing/minus-before-arrow-like-target-spaced]
[corpus fixture: sequence/lex-minus-space-destination-x]

入力
([arrow-spacing/spaced-input.mmd](../tests/fixtures/sequence/arrow-spacing/spaced-input.mmd)):

```mmd
sequenceDiagram
Alice->>Bob: hi
Bob-->>+Alice: x
Alice-xBob: y
Alice()->>Bob: z
Alice->>()Bob: w
Alice Smith->>Bob: v
Bob  -)   Alice: u
```

出力
([arrow-spacing/spaced-output.mmd](../tests/fixtures/sequence/arrow-spacing/spaced-output.mmd)):

```mmd
sequenceDiagram
  Alice ->> Bob: hi
  Bob -->> +Alice: x
  Alice -x Bob: y
  Alice() ->> Bob: z
  Alice ->> ()Bob: w
  Alice Smith ->> Bob: v
  Bob -) Alice: u
```

送り元が、後に空白が続くと別の単位として読まれる id のメッセージは、
矢印の両側を空白なしで接したままにします。
ただし id の後に `()` が続くときは別で、
`1() ->> B` と `title() ->> B` には空白を置きます。
`()` が id を終わらせるためです。
このときの矢印には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与える空白を、
どの矢印とも同じに置きます。

[fixture: arrow-spacing/central-connection-after-number-or-title]

字句解析の規則のうち、
読むものの後に空白を要するものが 2 つあります（仕様の
[文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈)）。
1 つは数で、1 つ以上の数字の後に `.` と 1〜2 桁の数字が続いてもよいもの、
または `.` と 1〜2 桁の数字で、後に空白か `%%` が続く必要があります。
もう 1 つは、大文字小文字によらない `title` で、後に空白 1 文字が続きます。
そのため、`1 ->> 2: x` は拒否され、`title ->> B: x` はタイトルですが、
`1->>2: x` と `title->>B: x` はメッセージです。
`1a`、`1.234`、`titles` のような id には、ほかと同じく空白を置きます。
対象の版は、どれも `1 ->> 2: x` と `1 ->>2: x` を拒否し、
タイトルである `title ->> B: x` と `title ->>B: x` は別の図に描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
矢印の後だけの空白、つまり `1->> 2: x` と `title->> B: x` は、
対象の版のどれでも受け付けられ、同じに描かれますが、
印字しません（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
矢印の前には空白を置けず、[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
空白とタブについて、2 つのものの間にある印に両側の空白を与え、
片側だけの空白は与えません。
Prettier は `x = 1+ 2` と `x = 1 +2` を `x = 1 + 2;` に印字します。
したがって、mermaid.js が矢印の前の空白を拒否する所では、
後ろにも空白を置きません。
mermaid.js が後ろの空白を拒否するブロックの幅のコロンが、
前にも空白を置かないのと同じです。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
矢印の後のタブや空白の連なりも、同じように落とします。
矢印の後のディレクティブは、矢印に接したまま残ります。

[fixture: arrow-spacing/touching-before-read-otherwise-kept]
[corpus fixture: sequence/lex-number-as-id]
[corpus fixture: sequence/lex-number-before-space]
[fixture: arrow-spacing/number-and-title-forms-kept]
[fixture: arrow-spacing/near-misses-spaced]
[fixture: arrow-spacing/touching-before-space-after-dropped]

入力
([arrow-spacing/touching-before-read-otherwise-kept-input.mmd](../tests/fixtures/sequence/arrow-spacing/touching-before-read-otherwise-kept-input.mmd)):

```mmd
sequenceDiagram
1->>2: x
2.5-->>1: y
title->>B: z
TITLE->>+B: w
1a->>B: v
```

出力
([arrow-spacing/touching-before-read-otherwise-kept-output.mmd](../tests/fixtures/sequence/arrow-spacing/touching-before-read-otherwise-kept-output.mmd)):

```mmd
sequenceDiagram
  1->>2: x
  2.5-->>1: y
  title->>B: z
  TITLE->>+B: w
  1a ->> B: v
```

### コロン

メッセージ、ノート、`links`・`link`・`properties`・`details` の文の、
テキストの前の `:` と、`accTitle` と `accDescr` の後の `:` は、前のものに接し、
通常は後に空白を 1 つ置きます。
mermaid.js の文書の sequence 図の書き方と同じです。
例では、コロンの後に空白があるメッセージ 107 件、ノート 8 件、`links` 2 件が、
コロンの前に空白を置かず、前に空白を置くものはありません。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
ディレクティブの隣でも同じで、
ディレクティブは[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: colons/spaced] [fixture: colons/other-statements-spaced]
[fixture: colons/directive-around-colon]

参加者の id `title` (大文字小文字は問いません) の後では、メッセージ、ノート、
`link`・`links`・`properties`・`details` の文の、
コロンと本文の間に空白を足しません。
`A ->> title:hello`、`Note over title:hello`、
`link title:a @ https://x.example` のような形です。
空白を足すと、id が必要な所で mermaid.js が `title:` と本文を題として読み、
文を拒否するからです
([文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈)の規則 14 を参照)。

[fixture: colons/title-id-message] [fixture: colons/title-id-note]
[fixture: colons/title-id-link] [fixture: colons/title-id-links]
[fixture: colons/title-id-properties] [fixture: colons/title-id-details]
[fixture:
colons/title-id-mixed-case-note]

本文が `#35;` のような
[文字参照](../../spec/docs/common.ja.md#エンティティ)で始まるときも、
空白を足しません。
mermaid.js は題かどうかを判定する前に、文字参照をプレースホルダに置き換えます。
`A ->> title:%%{x}%%#35;x` のように、
コロンと文字参照の間にディレクティブが残ることがあります。
コメントを始める `#` の手前でテキストは終わるので、
`A->>title:# c` は `A ->> title: # c`
と印字します（[コメント](#コメント)を参照）。

[fixture: colons/title-id-hash-message-entity]
[fixture: colons/title-id-hash-note-entity]
[fixture: colons/title-id-hash-link-entity]
[fixture: colons/title-id-directive-before-entity]
[fixture: colons/title-id-hash-comment]

mermaid.js はテキストを両端の空白を除いて読みます。
テキストが空で `:` の後に空白があるときは、`:` の後に空白を 1 つ置き、
続けてディレクティブを置きます。
ディレクティブが 2 つあれば間に空白を 1 つ置き、ほかの空白は残しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、コロンの後の空白 1 つと、
行末に空白とタブを残さないことを与えます。
そこにあるほかの空白は、テキストの一部ではありません。
そのため、`:` の後のタブ、空白の連なり、ノーブレークスペースは、
どれも空白 1 つに印字し、`A->>B:%%{init: {}}%%` の後に空白が 2 つ続く形は、
`A ->> B: %%{init: {}}%%` と印字します。
行末の空白 1 つは残ります。
`A->>B: ` はテキストが空のメッセージですが、
対象にする版の一部は `A->>B:` を拒否するからです（その版のテキストの規則は 1
文字以上を要り、後の版の規則は要りません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ノートと `links`・`link`・`properties`・`details` の文も同じです。
Chromium で解析すると、その文字のない形を、対象にする版の一部は拒否し、
ほかの版は読みました（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: colons/spaced] [fixture: colons/empty-text]
[fixture: colons/whitespace-only-text]
[fixture: colons/semicolon-after-whitespace-kept]
[fixture: colons/directive-then-whitespace-kept]
[test: U+00A0 as the entire text of a message]
[test: U+3000 as the entire text of a note]
[test: U+FEFF as the entire text of a `links` statement]
[test: U+00A0 as the entire text of a message, with a `;` after it]
[test: U+00A0 as the entire text of a message in a block]

行を書かれたまま残すのは、次の 4 つの場合です。
1 つ目は、`:` の後の空白に U+2028 か U+2029 がある場合です。
2 つ目は、行の規則が無視する `;` が `:` の直後にある場合で、
`;` とその後の空白が一緒に残るようにします。
その空白の前のほかの位置にある、行の規則が無視する `;` は、
空白を認識する前に取り除かれます。
3 つ目は、`:` の前の id が `title` で、
`:` の後に空白もタブも挟まずにディレクティブがある場合です。
ディレクティブの前に空白を足すと、
ディレクティブを取り除いた後の `title:` の後に空白が 2 文字残ることがあり、
mermaid.js はそれを題として読みます。
4 つ目は、図の終わりで、空白とタブ以外の空白文字が `:` の直後にある場合です。
図が Markdown のコードブロックを終わらせるとき、
Prettier はそこにある空白を取り除きますが、その文字は取り除きません。

[fixture: colons/ignored-semicolon-before-empty-text-whitespace]
[fixture: directives/title-id-space-between-directives]
[fixture: directives/title-id-directive-after-a-tab]
[test: U+2029 as the entire text of a `link` statement]
[test: a space and U+2028 as the entire text of a message]
[test: U+00A0 as the entire text of a message that ends the diagram]

残した空白は、Markdown のコードブロックの最後の行の末尾では失われます。
プラグインの印字によらず、Prettier が取り除くからです。
詳しくは、
[Markdown のコードブロック](./compatibility.ja.md#markdown-のコードブロック)
を参照してください。
`mmdfmt` は残します。

`accTitle` の `:` の後の改行は、mermaid.js にとって空白なので、
次の行がそのテキストになります。
テキストのない `accTitle:` は、ほかの文の前には書けません。

[fixture: colons/acc-title-colon-line-break]

入力
([colons/spaced-input.mmd](../tests/fixtures/sequence/colons/spaced-input.mmd)):

```mmd
sequenceDiagram
A->>B:x
A->>B : y
A->>B:
note over A:n
links A:{"a": "b"}
accTitle:t
A->>B::nowrap:z
A->>B:   w
note over A:   m
```

出力
([colons/spaced-output.mmd](../tests/fixtures/sequence/colons/spaced-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x
  A ->> B: y
  A ->> B:
  Note over A: n
  links A: {"a": "b"}
  accTitle: t
  A ->> B: :nowrap: z
  A ->> B: w
  Note over A: m
```

### タイトル

`title` と `title:` の後には空白を 1 つ置き、行の残りは、
先頭の空白とタブを後の空白 1 つにまとめ、末尾の空白とタブは、
行末に置かない[規則 1](./printed-form.ja.md#1-記号の横の空白)に従って除いて、
書かれたまま残します。
`title   My diagram  ` は `title My diagram` と印字します。
テキストの中の空白とタブの連なりも、空白 1 つで印字します。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図は、
先頭の空白とタブとタイトルの中の連なりを描くので、
それらは書かれたまま残し（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）、`title    My   diagram  ` は `title    My   diagram` と印字します。
`accDescr` は、どの図でも、その宣言がない図と同じです。
ブラウザーは `accTitle` をツールチップとして示します。
その中の空白の連なりは、Db にも、対象にするどの版の SVG にも入るので、
書かれたまま残します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: title/accessibility-runs-collapsed]
[fixture: title/text-padding-dropped]
[fixture: title/text-padding-dropped-colon] [fixture: title/acctitle-runs-kept]
[test: sequence accTitle runs beside U+2028, U+2029, and U+00A0]
[fixture: title/title-white-space-start-blanks-kept]
[fixture: title/title-white-space-end-blanks-kept]
[fixture: title/title-white-space-runs-kept]

半角空白とタブだけのタイトルは、書かれたままにします。
テキストの終わりで `title` の後に空白 2 つ、タブ、空白 1 つが続く形を残すのは、
対象にする版の mermaid.js はすべて、
`title` だけの行を拒否するためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: title/title-blank-kept]

キーワードとその後の空白 1 文字の間のディレクティブは、
キーワードに接したまま残します。
`title%%{init: {}}%% U` と `title:%%{init: {}}%% V` は変えません。
その 1 文字の後のディレクティブはテキストの一部で、
テキストの先頭の空白とタブは、キーワードの後の空白 1 つに合わせ、
ディレクティブとそれ以外のテキストの間の空白とタブは、空白 1 つで印字します。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図は、
それらを描くので変えません（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`title %%{init: {}}%%  T` は `title %%{init: {}}%% T` と印字し、
そのような図では変えません。
`title %%{init: {}}%%T` も変えません。
空白を足すと、描かれる空白が増えるからです。
ディレクティブは、キーワードとテキストの間のブロックコメントで、Prettier は、
2 つのものの間のブロックコメントの両側に空白を 1 つずつ印字します。
詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照してください。

[fixture: title/directive-after-keyword-kept]
[fixture: title/title-white-space-directive-start-blanks-kept]
[fixture: title/title-white-space-directive-touching-text-kept]

mermaid.js はキーワードの後の空白 1 文字を読み、それは改行でもよく、
その後のすべてを、先頭と末尾の空白も含めてタイトルに入れ、
フロントマターもディレクティブも `white-space`
をタイトルについて宣言しない図では、先頭と末尾の空白とタブを除いて、
タイトルを描きます。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
そのため、`title`、改行、`A->>B: x` は `title A->>B: x` と印字し、
次の行がタイトルになることが見えます。
mermaid.js はそのように読みます。

[fixture: title/separator] [corpus fixture: sequence/lex-title-line-break]
[corpus fixture: sequence/db-title-next-line-indented]
[fixture: title/tab-and-colon-line-break] [fixture: title/line-break-indented]

宣言された `white-space` がタイトルに届く図のほかでは、
タイトルの末尾の空白とタブは、後ろに `;` がある場合も除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
文を終える `;` の前にも行末にも空白を置かないからです。
行のほかの文に引き金があるために、行の規則が無視する `;` も、
その後ろの空白とともに、タイトルのテキストではありません。
`accDescr {style:#x} title x;` の後に空白が 2 つ続くときは、
`accDescr: style:#x` と `title x` に印字します。
空白がないときと同じです。
宣言された `white-space` がタイトルに届く図では、その空白が描かれるので残し、
`;` だけを除きます。
行にそれ自身の別の `;` があるときは残します。
実体の `#35;` や、その前にある `;` がそうです。
文は行に残り、この `;` を落とすと、行の規則がもう一方の `;` を無視します。
`A->>B: style:#x;; title x;` の後に空白が 2 つ続くときは、
`A ->> B: style:#x;; title x;` と印字します。
残した `;` の後の空白とタブを除いても、タイトルと無視される `;` は変わりません。
Prettier も行末の空白を除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: title/trailing-whitespace-dropped]
[fixture: title/title-white-space-blanks-before-semicolon-kept]
[fixture: title/title-white-space-blanks-around-ignored-semicolon-kept]
[fixture: title/title-white-space-blanks-before-hash-kept]
[fixture: title/semicolon-after-whitespace-dropped]
[fixture: title/ignored-semicolon-after-whitespace-dropped-trigger-in-other-statement]
[fixture: title/colon-ignored-semicolon-after-whitespace-dropped-trigger-in-other-statement]
[fixture: title/ignored-semicolon-after-whitespace-kept-with-an-entity-in-the-line]
[fixture: title/ignored-semicolon-after-whitespace-kept-after-another-semicolon-of-the-line]

キーワードと次の行のテキストの間にある、行の規則が無視する `;` は、
ひとまとまりで残る行の一部として、規則の条件となる部分と同じ行に残します。
`participant A@{"style":"x:#y"};title;` と次の行の `T` は、
テキストをキーワードにつなげて、
`participant A@{"style":"x:#y"};title; T` と印字します。
[セミコロン](./compatibility.ja.md#行の規則が文の値の前で無視する-)
を参照してください。

[fixture: title/ignored-semicolon-before-text-on-next-line-kept]
[fixture: title/ignored-semicolon-before-text-on-kept-line-kept]

空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"sequenceDiagram\ntitle Kept   \nA->>B: x\n"` は
`"sequenceDiagram\n  title Kept\n  A ->> B: x\n"` と印字します。

入力
([title/separator-input.mmd](../tests/fixtures/sequence/title/separator-input.mmd)):

```mmd
sequenceDiagram
title
A->>B: x
title  Two spaces
title:	Tab
```

出力
([title/separator-output.mmd](../tests/fixtures/sequence/title/separator-output.mmd)):

```mmd
sequenceDiagram
  title A->>B: x
  title Two spaces
  title: Tab
```

キーワードと本文の間にコメント行がある title は、
改行を保ちます（詳しくは [複数行の文](#複数行の文)を参照）。
コメント行は mermaid.js がテキストを読む前に取り除かれるので、
その次の行がタイトルです。
空白 1 つの後に印字すると、コメントがキーワードの行に乗り、
次の行が文として読まれて、
対象にするどの版も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
[コメントやディレクティブの前後の構造の継続行](./compatibility.ja.md#コメントやディレクティブの前後の構造の継続行)
が字下げする title は、コメント行と本文を `title` より 1 段深く置きます。
それ以外の title は、本文の字下げを含めて原文をすべて保ちます。

[fixture: title/comment-line-indented]
[fixture: title/colon-comment-line-indented]
[fixture: title/title-comment-line-white-space-kept]

入力
([title/comment-line-indented-input.mmd](../tests/fixtures/sequence/title/comment-line-indented-input.mmd)):

```mmd
sequenceDiagram
title
%% a comment line
  The title
A->>B: x
```

出力
([title/comment-line-indented-output.mmd](../tests/fixtures/sequence/title/comment-line-indented-output.mmd)):

```mmd
sequenceDiagram
  title
    %% a comment line
    The title
  A ->> B: x
```

### コメント

行に単独のコメント（`%%`、`#`、`%`）は、周りの文と同じ段に置き、
本文は書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。

[fixture: comments/kept]
[corpus fixture: sequence/lex-single-percent-comment-line]
[fixture: comments/percent-line-kept] [fixture: comments/block-edges-kept]
[fixture: comments/text-whitespace-kept]
[fixture: comments/line-ending-ignored-semicolon-trailing-whitespace-removed]

文の後のコメントはその行に残します。
前のものに接するコメントの前にも空白 1 つを置きます。
ただし、`autonumber` の番号の後と、`title` の後の `#` は、
mermaid.js が前のものと一緒に読むので接したまま残します。
mermaid.js が読まない 1 文字だけの行の後も、接したまま残します。
`;` を無視する行の規則のために必要な所も、接したまま残します（後述）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
`(`、`)`、`/`、`<`、`>`、`\` だけの行に接するコメントは、接したまま残します。
10.9.8 と 11.7.0 がそこの空白を拒否するためです。
`autonumber` の番号の後の `%%` の前では、空白が読みを決めます。
mermaid.js は `autonumber 5%% c` を数値 5 なしで読み、
`autonumber 5 2%% c` を刻み 2 なしで読みます。
詳しくは [文字の直後のコメント](./compatibility.ja.md#文字の直後のコメント)
を参照してください。
ID に属する空白と、`accTitle` の値の中の空白は書かれたまま残します。
参加者のデータブロックの後の、名前の一部になる、
`%%` コメントの前の空白も書かれたまま残します。
詳しくは [トークンの間の空白](#トークンの間の空白) を参照してください。

[fixture: comments/ignored-line-touching-comment-kept]
[fixture: comments/ignored-unit-after-end-touching-comment-kept]
[fixture: comments/autonumber-step-touching-comment-kept]
[fixture: comments/autonumber-step-directive-touching-comment-kept]
[fixture: comments/mark-run-one-space]
[fixture: comments/mark-touching-kept-after-each-statement]
[fixture: comments/mark-run-one-space-after-each-statement]
[fixture: comments/mark-run-kept-after-an-id-and-acctitle]
[fixture: whitespace-between-tokens/data-block-name-comment-gap-kept]
[fixture: whitespace-between-tokens/data-block-name-created-comment-gap-kept]
[fixture: comments/kept]
[corpus fixture: sequence/lex-percent-comment-takes-number]
[fixture: comments/mark-whitespace-kept]
[fixture: comments/after-last-statement-without-line-break]
[fixture: comments/block-end-comment-without-line-break]

行の規則が、コメントを文字参照に変える `;` を無視している所では、
`:` の後の隙間と `#` の前の隙間を書かれたまま残します。
詳しくは [セミコロン](./flowchart.ja.md#セミコロン) を参照してください。
`style->>B:a#59;` は `style ->> B:a#59;` に印字します。
空白を入れると、
mermaid.js がコメント `#59` でなく文字参照 `#59;` を読むためです。
文字参照にならない `;` はこの読みを生まないので、
`A->>B: style:a#x-y;` は `A ->> B: style:a #x-y;` に印字します。
`A->>B: style: a#x;` のように、
`style` より後のどの `:` と `#` の間にも空白があると、
行の規則はどの `;` も無視せず、文字参照 `#x;` は書かれたまま残ります。

[fixture: comments/colon-gap-before-entity-kept]
[fixture: comments/colon-gap-with-directive-before-entity-kept]
[fixture: comments/colon-gap-of-alias-before-entity-kept]
[fixture: comments/colon-gap-of-note-before-entity-kept]
[fixture: comments/hash-after-colon-and-text-touching-kept]
[fixture: comments/hash-after-colon-and-directive-touching-kept]
[fixture: comments/hash-after-colon-in-split-keyword-touching-kept]
[fixture: comments/hash-after-colon-and-classdef-text-touching-kept]
[fixture: comments/hash-after-colon-in-note-touching-kept]
[fixture: comments/hash-after-colon-in-block-label-touching-kept]
[fixture: comments/hash-after-colon-in-box-title-touching-kept]
[fixture: comments/hash-after-colon-in-link-touching-kept]
[fixture: comments/hash-without-colon-after-style-spaced]
[fixture: comments/hash-after-colon-without-semicolon-spaced]
[fixture: comments/hash-after-colon-before-semicolon-without-entity-spaced]
[fixture: comments/hash-after-colon-and-space-entity-kept]

`:` の直後の `#` は、行の規則がその後の文字参照にならない `;` を無視する行でも、
接したまま残します。
`style->>B:#x-y;` は `style ->> B:#x-y;` に印字します。
文、`else`、`and`、`option`、`end` が自分の行に移るときは、
前の行に残る `style`、`classDef`、`;` があっても、
移った行の `:` に付いた `#` を付けたままにはしません。
（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）
`participant A;participant B as style:#x` は、
`participant A` と `participant B as style: #x` に印字します。
`participant style@{;} as x:#59;` のデータブロックの中の `;` のように、
文の中の `;` は行を分けないので、その前の `style` も数え、
`x:#59;` は付けたままです。
データブロックの `}` が自分の行に移るときも、そこから行が始まります。
`participant A@{`、`style} as x:# y;` は、`} as x: # y;` と印字します。
[データブロック](#複数行の値)が書かれたまま残るときは、
`}` の行にある `style` を数えます。
`;` と文の間の閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
その後の文は、その文だけの行として読みます。
`participant A;%%{a;}%% participant B as style:#x;` は、
行末の `;` を規則が無視するので、`style:#x;` のままです。
1 行に残る文はまとめて読むので、
`A->>B: style#59;;participant C as y:#z;` は `y:#z;` のままです。
`A->>B: style#59;;participant C as y:#z` や `A->>B: x:# y; style` のように、
`#` の後のどの `;` も無視されない所は、空白 1 つにします。
ディレクティブの中の改行も行を終えるので、`participant A as x:#y %%{a:`、改行、
`"style;"}%%` は `x: #y` に印字します。

[fixture: comments/hash-after-colon-after-separator-spaced]
[fixture: comments/hash-after-colon-after-separator-before-semicolon-kept]
[fixture: comments/hash-after-colon-after-classdef-statement-spaced]
[fixture: comments/hash-after-colon-after-description-block-spaced]
[fixture: comments/hash-after-colon-after-end-that-moves-spaced]
[fixture: comments/hash-after-colon-before-section-keyword-spaced]
[fixture: comments/hash-after-colon-after-directive-spaced]
[fixture: comments/hash-after-colon-semicolon-in-data-block-kept]
[fixture: comments/hash-after-colon-after-directive-with-semicolon-kept]
[fixture: comments/hash-after-colon-on-kept-line-kept]
[fixture: comments/hash-after-colon-without-ignored-semicolon-on-kept-line-spaced]
[fixture: comments/hash-after-colon-before-style-after-semicolon-spaced]
[fixture: comments/hash-after-colon-after-directive-before-separator-spaced]
[fixture: comments/hash-after-colon-before-directive-over-lines-spaced]
[test: sequence: a hash comment after a colon, after a separator and U+2028]
[fixture: comments/hash-after-colon-after-data-block-closing-spaced]
[fixture: comments/hash-after-colon-before-data-block-closing-with-tab-width-zero-kept]
[fixture: comments/hash-after-colon-before-data-block-closing-with-use-tabs-kept]
[fixture: comments/hash-after-colon-after-data-block-below-directive-kept]
[test: sequence: a hash comment after a data block kept for a comment after U+2028]

メッセージ、ノート、`title`、`accTitle:` と `accDescr:` の行、
ブロックのラベル（`loop`、`alt`、`else`、`opt`、`par`、`and`、`critical`、
`option`、`break`）、`box` のテキスト、`as` の後の説明の中の `%%` は、
コメントではなくテキストの文字で、テキストと一緒に残します。
`A->>B: x %% c` は、メッセージ `x %% c` です。
sequence 図のメッセージのテキストの、`%%` の前の NBSP（U+00A0）は、
書かれたまま残します。
対象にするどの版でも、NBSP（U+00A0）を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
テキストの文字ではない `%%` は 2 種類あります。
閉じたディレクティブ `%%{…}%%` は、mermaid.js がテキストを読む前に取り除きます。
`A->>B: x%%{init: {}}%%y` は、
メッセージ `xy` です（[ディレクティブ](#ディレクティブ)を参照）。
U+2028 または U+2029 の直後に始まるコメント行は、mermaid.js が取り除き、
その前のテキストとその後の行をつなぎます（[行区切り](#行区切り)を参照）。
テキストの文字と `%%` の間の空白の連なりはテキストの中の連なりで、
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
のとおりに印字します。
`A->>B: x   %% c` は `A ->> B: x %% c` と印字し、
`accTitle:` の行の連なりは残します。
テキストが `%%` で始まるとき、その前の空白は、
同じ種類のほかのテキストの前と同じように印字します。
メッセージ、ノート、`accTitle:` または `accDescr:` の行の `:` の後は、
[コロン](#コロン)のとおりで、`title`、ブロック、
`box` のテキストや `as` の後の説明の前は、
[タイトル](#タイトル)と[トークンの間の空白](#トークンの間の空白)のとおりです。
`A->>B:   %% c` は `A ->> B: %% c` と印字し、
`loop   %% c` は `loop %% c` と印字します。

[fixture: comments/percent-in-texts-kept] [fixture: directives/touching-kept]
[fixture: title/title-between-words-directive-gap-kept]
[test: a `%%` comment line after U+2028, which joins the next line]
[fixture: colons/whitespace-only-text]
[fixture: comments/percent-at-text-start-spaced]
[fixture: comments/data-block-alias-comment-mark-run-one-space]
[test: a no-break space before a comment after a message of a sequence diagram]

入力
([comments/kept-input.mmd](../tests/fixtures/sequence/comments/kept-input.mmd)):

```mmd
sequenceDiagram
%% a comment line
# a hash comment
A->>B: x # after a text
autonumber 5%% touching
loop x
    %% inside
A->>B: y
end
```

出力
([comments/kept-output.mmd](../tests/fixtures/sequence/comments/kept-output.mmd)):

```mmd
sequenceDiagram
  %% a comment line
  # a hash comment
  A ->> B: x # after a text
  autonumber 5%% touching
  loop x
    %% inside
    A ->> B: y
  end
```

コメントの直後に同じ行で置かれた `;` は残します。
それは mermaid.js の行の規則が無視する行の最後の `;` で、
コメントはその手前で終わります。

[fixture: comments/semicolon-after-comment-kept] [fixture:
comments/title-ignored-semicolon-after-hash-kept] [corpus fixture:
sequence/tokens-comment-then-ignored-semicolon] [corpus fixture:
sequence/tokens-loop-comment-then-ignored-semicolon] [fixture:
comments/semicolon-after-percent-comment-kept]

その `;` の後に空白と、さらに文字が書かれていると、`;` はコメントの中にあり、
コメントごと印字されます。

[fixture: comments/semicolon-inside-comment-kept]

片方で落とし、片方で残すと、2 回目の整形が 1 回目と違う結果になります。
`;` の後に、行の終わりまでスペースとタブだけがあるときは、それを印字せず、
行はそれがないときと同じに決めます。
`;` はその行の最後の `;` になり、行の文を一緒に残さないので、`accDescr {}` と、
`A->>B: x #style:#x;` に空白が続くメッセージは、
空白がないときと同じく 2 行に印字します。
1 回目に 1 行、2 回目に 2 行にはしません。
コメントだけの行は、`;` とその後のテキストの間の空白を、
コメントのほかのテキストと一緒に残します。
行末のスペースとタブは印字しません。

[fixture: statements-one-per-line/message-comment-ignored-semicolon-trailing-whitespace]
[fixture: statements-one-per-line/loop-comment-ignored-semicolon-trailing-whitespace]
[fixture: statements-one-per-line/autonumber-comment-ignored-semicolon-trailing-whitespace]
[test: an ignored `;` at a message comment end before U+2029 and a directive]
[test: an ignored `;` at an autonumber comment end before U+2029 and a directive]
[fixture: statements-one-per-line/comment-line-semicolon-trailing-whitespace]

行の規則が無視しない `;` は、コメントの中に残り、行も一緒に残ります。
ただし、説明ブロックの後ろでは、文はその `;` とともに自分の行に移ります。
`accDescr {} A->>B: x #a;` は、`accDescr {}` と `A ->> B: x #a;` に印字します。

[fixture: statements-one-per-line/comment-nonignored-semicolon-trailing-whitespace]

行の規則の引き金が行のほかの文にあり、コメントが文字参照で終わるときは、
mermaid.js は行の最後の `;` を取り除き、コメントとして読みます。
そのほかの文が、コメントを持つ文より前の説明ブロックであるときは、
`accDescr {style:#x} A->>B: x #a;` のように、
文はその `;`
を除いて自分の行に移り（[`;` を含む行](./compatibility.ja.md#-を含む行)）、
`accDescr: style:#x` と `A ->> B: x #a` になります。
`;` が残っていると、`style:#` のない自分の行は、文字参照 `#a;` で終わります。
すると `end` は拒否され、メッセージ、`loop` の見出し、区切り、`links` の行、
データブロックと `as` のある `participant` は描画が変わります。
読む要素がページにある `details` の行と、
`class` か `icon` を持つ `properties` の行も同じです。
行が `;` ごと 1 行に残るのは、`accDescr {style:#x;} A->>B: x #a;` のように、
mermaid.js が取り除く `;` が説明ブロックのものになる所と、
`B->>A: style:#x;; A->>B: x #a;` のように、ほかの文が説明ブロックでない所です。

[fixture: statements-one-per-line/message-comment-ignored-semicolon-trigger-in-other-statement]
[fixture: statements-one-per-line/loop-comment-ignored-semicolon-trigger-in-other-statement]
[fixture:
statements-one-per-line/comment-entity-after-a-block-with-its-own-semicolon-kept]

コメントが `#;`、`# a;` などの文字参照でない形で終わるとき、
`;` がコメント自身の `style:#x` の後にあるとき、コメントが `%%` で始まり、
`#a;` がそのコメントの文字であるときは、行を分けます。
`;` の後に空白があってもなくても分け、
メッセージは自分の行にあるときと同じに印字します。
2 回目の整形も同じ結果になります。

[fixture: statements-one-per-line/message-comment-empty-entity-trigger-in-other-statement]
[fixture: statements-one-per-line/message-comment-space-trigger-in-other-statement]
[fixture: statements-one-per-line/message-comment-own-trigger-trailing-whitespace]
[fixture: statements-one-per-line/autonumber-percent-comment-entity-trigger-in-other-statement]

文字参照の名前は、mermaid.js が読むとおりに、
その中のディレクティブを除いて読みます。
`x #a%%{init: {}}%%;` は文字参照 `#a;` で、
`x #a%%{init: {}}%%b;` は `#ab;` で終わるので、説明ブロックの後ろでは、
上のとおり、これらの `;` を除きます。
`x #%%{init: {}}%%;` は `#;` で終わり、文字参照ではないので、`;` は残ります。
`#` コメントのディレクティブを除いた形が、文字参照でない場合に、
文を別々の行に置く形は、
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[XY チャート](./xychart.ja.md#1-行-1-文) の図と同じで、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
コメントとそのディレクティブは、メッセージと一緒に残します。
ブロックの分かれ目（`else`、`and`、`option`）の行と、
ブロックを閉じる `end` の行も、同じに決めます。
コメントが別の行でも同じに読まれるとき、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従い、
[state](./state.ja.md#複合状態) の図と同じく、
分かれ目と閉じる行をそれぞれの行に置きます。

[fixture: statements-one-per-line/message-comment-entity-split-by-directive-trigger-in-other-statement]
[fixture: statements-one-per-line/message-comment-entity-name-split-in-two-by-directive-trigger-in-other-statement]
[fixture: statements-one-per-line/message-comment-directive-after-hash-trigger-in-other-statement]
[fixture: statements-one-per-line/par-and-comment-ignored-semicolon-trigger-in-other-statement]
[fixture: statements-one-per-line/alt-else-comment-ignored-semicolon-trigger-in-other-statement]
[fixture: statements-one-per-line/critical-option-comment-ignored-semicolon-trigger-in-other-statement]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement]
[fixture: statements-one-per-line/end-comment-empty-entity-trigger-in-other-statement]
[fixture: statements-one-per-line/alt-else-comment-empty-entity-trigger-in-other-statement]

ブロックを閉じる `end` は、ほかの文の行と同じに決めます。
`end` の後のコメントが、別の行にしても同じに読まれるとき、つまり `#;`、
`# a;` など文字参照でない形で終わるとき、または `%%` で始まるときは、
`;` の後に空白があってもなくても、`end` とそのコメントを別の行に印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
[flowchart](./flowchart.ja.md#1-行に-1-文) と [state](./state.ja.md#複合状態)
の図から、閉じる行を別の行にする形を取るためです。
`A->>B: style:#x;; end #;` は、`;` の後に空白 2 つやタブがあるときと同じに、
2 行に印字します。
コメントが `end #a;` のように文字参照で終わり、
`end` より前の説明ブロックに引き金がないときは、`;` の後に空白があっても、
ディレクティブが名前を分けるとき（`end #a%%{init: {}}%%;`）も、
`end` をその前のテキストの行に残します。
`end` の前の `accDescr {…}` は、`end` を別の行にするとき、
`accDescr: …` の形に印字します。
外側のブロックの `else` や `and` の前にあるブロックでも同じです。
`end` が行に残るときは、書いたままにします。
`A->>B: style:#x;;accDescr {x}; %%{init: {}}%%; end %% c;` のように、
`end` の前の行に、ブロックの後ろの行の規則が読む `;` が残るときも、
書いたままにします。
`:` の形にすると、その `;` が説明に入るためです。
引き金を持つ説明ブロックの後ろでは、上のとおり、
`end` は `;` を除いて自分の行に移ります。
`accDescr {style:#x} end #a;` は、
`accDescr: style:#x` と `end #a` に印字します。

[fixture: statements-one-per-line/description-block-before-a-semicolon-and-a-moved-end-takes-the-colon]
[fixture: statements-one-per-line/description-block-before-a-directive-and-a-moved-end-takes-the-colon]
[fixture: statements-one-per-line/description-block-before-a-semicolon-after-a-directive-takes-the-colon]
[fixture: statements-one-per-line/description-block-before-a-read-semicolon-keeps-its-braces]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch-without-whitespace]
[fixture: statements-one-per-line/end-comment-two-spaces-after-separator]
[fixture: statements-one-per-line/end-comment-tab-after-separator]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-no-gaps-in-style-rule-stretch-tab]
[fixture: statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends-without-whitespace]
[fixture: statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends]
[fixture: statements-one-per-line/end-percent-comment-ignored-semicolon-after-gaps-before-the-stretch-ends-tab]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-trailing-whitespace]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-trailing-tab]
[fixture: statements-one-per-line/end-comment-entity-split-by-directive-trigger-in-other-statement-trailing-whitespace]
[fixture: statements-one-per-line/end-comment-empty-entity-trigger-in-other-statement-before-a-divider]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-before-a-divider]
[fixture: statements-one-per-line/end-comment-own-trigger-trailing-whitespace-before-a-divider]

`end #12;` のように `#` コメントがエンティティの形で終わり、
その後に `%%{init: {}}%%` がある場合や、
`and` 区切りの前で U+2028 が続く場合も同じです。
エンティティがない `end #; %%{init: {}}%%` も自分の行に移り、
`end # %%{init: {}}%%` になります。
テキストの終わりの `accDescr {style:#x} end #12; %%{init: {}}%%` は、
`accDescr: style:#x` と `end #12 %%{init: {}}%%` に印字します。

[fixture: statements-one-per-line/end-comment-entity-before-directive]
[fixture: statements-one-per-line/end-comment-no-entity-before-directive]
[test: an ignored entity semicolon before U+2028 splits end from its description block before and]

`;` の後にディレクティブがあり、
`end # note #12; %%{init: {}}%%` のようにコメントの途中に文字参照がある場合は、
`end` を別の行に印字します。
先頭の `#` が、その行でもコメントを始めるためです。

[fixture: statements-one-per-line/end-comment-internal-entity-before-directive]

`end` は、別の理由でも、コメントとともに、その前のテキストの行に残します。
その前のテキストが、
mermaid.js の行の規則が読むかもしれない範囲に空白を含むときです。
`:` と後ろの `#` のあいだの空白は、あるかないかを保ちますが、
それは `end` の後のコメントの `#` が行にあるあいだだけです。
`end` とコメントを別の行にすると、2 回目の整形は、
その空白をほかの場所と同じに印字します。
`loop style:#x;; loop x; A->>B: body; end #;` は、
`;` の後に空白があってもなくても、`A->>B` を書いたままにして、1 行に残します。
この理由は上の理由に加わるもので、どちらもほかの理由を不要にはしません。
コメントが文字参照で終わる `end` は、
その前のテキストにその範囲の空白がなくても、行に残します。
どちらの理由も当たらないとき、
たとえばコメントにその範囲を終わらせる `#` がないとき（`%% a;`）は、
`end` とコメントを別の行に印字します。

[fixture: statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-without-whitespace]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-tab]
[fixture: statements-one-per-line/end-comment-ignored-semicolon-after-gaps-in-style-rule-stretch-body-line]
[fixture: statements-one-per-line/box-end-comment-in-style-rule-stretch-trigger-in-other-statement]

`end` がこの理由で行に残るのは、
コメントの `;` の後ろが空白とタブだけのときに限ります。
`;` の後ろにコメントかディレクティブが続くとき（`end #;  %% c`）は、
`end` とそのコメントを別の行にします。
コメントの `#` は、`end` の前のテキストの行にはもうありません。
行の規則が読む範囲はそこより前で終わるので、そのテキストは、1 回目の整形で、
ほかの場所と同じに印字します。
`loop style:#x;; loop x; A->>B: body; end #;  %% c` は、
`loop style:#x;; loop x; A ->> B: body;` と `end #;  %% c` に印字します。
これは、`;` とコメントのあいだが空白 1 つ、空白なし、タブのとき、
`;` の後ろがディレクティブのとき、`style` の `:` の後ろが空白かタブのとき、
`style` の代わりに `classDef` のとき、
メッセージの後の `;` の前に空白があるとき、`end` の前に文が 2 つあるとき、
ほかのブロック（`opt`、`break`、`rect`、`alt`、`par`、`par_over`、`critical`、
`box`）のどれのときも同じです。
書かれたとおりに空白があるメッセージも、同じに印字します。

[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-one-space]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-touching]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-tab]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-directive]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-directive-only]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-style-space-after-colon]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-style-tab-after-colon]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-classdef]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-classdef-space-after-colon]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-space-before-semicolon]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-opt]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-break]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-rect]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-par]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-par-over]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-critical]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-other-block-box]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-two-statements]
[fixture: statements-one-per-line/end-comment-moves-text-before-as-usual-already-spaced]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-with-ignored-semicolon-in-comment]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-then-comment-line]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-then-two-comment-lines]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-then-empty-line]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-then-whitespace-line]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-at-end-of-text]
[fixture: statements-one-per-line/end-comment-in-style-rule-stretch-entity-comment]

`end` が別の行になるとき、その後ろの行の規則が無視する `;` は、
`end` が自分の行にあるときと同じに、前の行に何があっても落とします。
`A->>B: style:#x;; end;` は、`A ->> B: style:#x;;` と `end` に印字します。
[フローチャート](./flowchart.ja.md#セミコロン) と
[スイムレーン図](./flowchart.ja.md#セミコロン) もこの文を終える `;`
を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
`end` の後のコメントにある `;` のためにひとまとまりで残る行で、
`end` の前のテキストに、文を区切るだけの `;` しかないときは、`end` も残します。
`A->>B: x;end #;` は `A ->> B: x; end #;` と印字します。
コメントがないと、`x` の後の `;` は 2 回目の整形で落ち、
行の文も別の行に印字するからです。
ディレクティブで残りの値から切り離された値の `;` は、
`end` の前のテキストを残す `;` に数えません。
`A->>B: style:#35%%{a}%%;; end %% c; d;` は 1 行のままです。

[fixture: statements-one-per-line/end-semicolon-dropped-where-the-end-goes-to-its-own-line]
[fixture: statements-one-per-line/end-space-semicolon-dropped-where-the-end-goes-to-its-own-line]
[fixture: statements-one-per-line/end-kept-with-the-semicolon-of-its-comment-after-a-separator-semicolon]
[fixture: statements-one-per-line/end-kept-with-the-semicolon-of-its-comment-after-two-statements]
[fixture: statements-one-per-line/end-kept-after-a-parted-value-and-a-separator]

そうした `end` や、単独の行に移る区切りの後ろの、間が空白、ディレクティブ、
ほかのそういう `;` だけの、文を区切る `;` も、
`;` の後にコメントもディレクティブも続かなければ落とします。
`A->>B: #35;; end; end` は、`A ->> B: #35;;`、`end`、`end` に印字し、
`end%%{a}%%;` は `end %%{a}%%` に、
`end; %%{a}%%;` は `end; %%{a}%%` に印字します。

[fixture: statements-one-per-line/separator-semicolon-after-an-end-before-an-end-dropped]
[fixture: statements-one-per-line/separator-semicolon-before-a-directive-after-an-end-kept]
[fixture: statements-one-per-line/separator-semicolon-after-a-directive-after-an-end-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-a-directive-with-a-semicolon-after-an-end-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-a-divider-on-its-own-line-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-a-divider-before-an-end-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-an-else-after-a-style-line-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-an-and-after-a-style-line-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-an-option-after-a-style-line-dropped]
[fixture: statements-one-per-line/separator-semicolon-after-a-kept-semicolon-before-a-directive-dropped]
[test: a form feed after the `;` that follows an `end` and a directive]
[test: a no-break space after the `;` that follows an `end` and a directive]
[test: a form feed between two `;` after an `end` and a directive]
[test: U+2028 after the `;` that follows an `end` and a directive]
[test: U+2029 after the `;` that follows an `end` and a directive]
[test: U+2028 between two `;` after an `end` and a directive]

自分の行に移る分かれ目は、間が `;` と空白だけの前の `end` を、
同じ行に残しません。
`A->>B: #35;; end; else` は、`A ->> B: #35;;`、`end`、`else` に印字します。
テキストを持つ分かれ目のように行に残るものは、`end` も残します。
`A->>B: #35;; end; else y;` は 1 行のままです。

[fixture: statements-one-per-line/end-before-a-divider-that-goes-to-its-own-line]
[fixture: statements-one-per-line/end-kept-before-a-divider-that-stays]
[fixture: statements-one-per-line/separator-semicolon-before-an-end-and-a-divider-dropped]
[fixture: statements-one-per-line/end-with-an-ignored-semicolon-before-a-divider]

`end` や分かれ目が自分の行に移るのは、印字する行でも、
どの `;` も書かれた行と同じに読まれるときだけです。
値の `;` はどれも読まれ、どの区切りの前の文も終わります。
行の規則が無視する区切りの代わりを改行がするのは、
mermaid.js がその改行を読むときだけです。
`autonumber` 文、participant や actor のデータブロック、
そのどちらかに続く空の説明ブロックの後で、ディレクティブの脇などに空白が残ると、
改行は読まれません。
そのため、値の `;` が失われる `accDescr {style:#35%%{a}%%;} end # c; x` も、
`autonumber` の後の改行が失われる
`A->>B: style:#x;;autonumber %%{b}%%; end %% c;` も、`end` を行に残します。
ほかの文の後の改行は読まれるので、
`A->>B: style:#x;;accDescr {} %%{b}%%; end %% c;` は `end` を残しません。
ディレクティブもコメントも脇にない `;` の前の空白は印字しないので、
`A->>B: style:#x;;autonumber ; end %% c;` も `end` を残しません。

[fixture: statements-one-per-line/end-kept-where-a-value-would-lose-its-semicolon]
[fixture: statements-one-per-line/end-kept-where-a-dropped-semicolon-would-lose-a-value]
[fixture: statements-one-per-line/end-kept-where-a-block-value-would-lose-its-semicolon]
[fixture: statements-one-per-line/end-kept-where-autonumber-would-not-read-the-line-break]
[fixture: statements-one-per-line/end-kept-where-a-directive-after-the-semicolon-leaves-whitespace]
[fixture: statements-one-per-line/end-moved-where-the-printed-autonumber-has-no-whitespace]
[fixture: statements-one-per-line/end-kept-where-a-directive-leaves-whitespace-after-a-data-block-or-autonumber]
[fixture: statements-one-per-line/end-moved-after-a-description-block-that-a-semicolon-parts]
[fixture:
statements-one-per-line/end-moved-after-a-participant-alias-ending-in-a-brace]
[fixture:
statements-one-per-line/autonumber-gap-before-a-comment-kept]

次の行の分かれ目（`else`、`and`、`option`）は、どの文とも同じく、
それ自身の文です。
前の行の値ではないので、その行を終わらせる `;` は、その行の最後の `;` です。
空白と `else` が次の行に続く `end #a;` は、テキストの終わりにあるときと同じく、
引き金の行に残します。
`accDescr {style:#x}` の後の `end #a;` に空白、タブ、
次の `else` 行が続くときは、`end #a;` は `;` を除いて自分の行に移ります。

[fixture: statements-one-per-line/end-comment-ignored-semicolon-trailing-whitespace-before-a-divider]

説明ブロックの `}` や、その前の `;` に接する `end` や分かれ目（`else`、`and`、
`option`）も、空白が離すときと同じに決めます。
`accDescr {style:#x}end #a;` は、`accDescr: style:#x` と `end #a` に、
コメントが別の行にしても同じに読まれる `accDescr {style: x}end #;` は、
`accDescr: style: x` と `end #;` の 2 行に印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従い、
[flowchart](./flowchart.ja.md#1-行に-1-文) と [state](./state.ja.md#1-行に-1-文)
の図と同じく、閉じた説明ブロックの後ろの文を自分の行に印字します。
分かれ目も同じで、`accDescr {style:#x}else x#a;` は、
`accDescr: style:#x` と `else x #a` に印字します。

[fixture: statements-one-per-line/end-touching-description-block-without-trigger]
[fixture: statements-one-per-line/end-touching-description-block-with-trigger-entity]
[fixture: statements-one-per-line/else-touching-description-block-with-trigger-entity]
[fixture: statements-one-per-line/end-touching-semicolon-comment-not-entity]
[fixture: statements-one-per-line/end-touching-semicolon-comment-entity]

`links A: {…} #a;`、
データブロックと `as` を持つ
`participant`（`participant C@{ "type": "boundary" } as x #a%%{init: {}}%%;`）、
`details A: https://example.com #a;`、`properties A: {…} #a;` も、
そのようなブロックの後ろでは、メッセージと同じに、
その `;` を除いて自分の行に印字します。

[fixture: statements-one-per-line/details-comment-entity-split-by-directive-trigger-in-other-statement]
[fixture: statements-one-per-line/links-comment-entity-trigger-in-other-statement]
[fixture: statements-one-per-line/properties-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/properties-class-comment-entity-trigger-in-other-statement]
[fixture:
statements-one-per-line/properties-icon-comment-entity-trigger-in-other-statement]
[fixture: statements-one-per-line/participant-data-as-comment-entity-split-by-directive-trigger-in-other-statement]

入力
([comments/semicolon-after-comment-kept-input.mmd](../tests/fixtures/sequence/comments/semicolon-after-comment-kept-input.mmd)):

```mmd
sequenceDiagram
A->>B: x #style:#x;
loop style:#x;
A->>B: y
end
```

出力
([comments/semicolon-after-comment-kept-output.mmd](../tests/fixtures/sequence/comments/semicolon-after-comment-kept-output.mmd)):

```mmd
sequenceDiagram
  A ->> B: x #style:#x;
  loop style:#x;
    A ->> B: y
  end
```

ヘッダーより前のコメント行と指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: indentation/comment-before-the-header-at-the-first-column]
[fixture: indentation/directive-before-the-header-at-the-first-column]

### 行区切り

U+2028 と U+2029 は空白ですが、
mermaid.js の読み方のいくつかがそれに左右されるため、
関係する所では書かれたまま残します。
文字が見えないので、例は、`\u2028` を U+2028、
`\n` を改行とする文字列で書きます。
`"sequenceDiagram\nbox red\u2028\nparticipant A\nend\n"` は
`"sequenceDiagram\n  box red\u2028\n    participant A\n  end\n"` と印字し、
文字は `box` のテキストの終わりに残ります。
テストも、文字をエスケープで、
書いています（[tests/line-separators.test.ts](../tests/line-separators.test.ts)
を参照）。

- `box` のテキストの末尾で、その前に空白があっても、そこまで。
  テキストにこの文字がある box は、Db で塗りが `transparent` になり、
  なければ `box red` の塗りは `red` です。
  描画の塗りは、違います。
  規則 1 は、テキストの末尾の印を挙げていないので、
  [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
  [journey](./journey.ja.md#行区切り文字) はタイトルの末尾で、
  [timeline](./timeline.ja.md#行区切り文字) はタイトルの末尾と行の最後の event
  の末尾で、U+2028 と U+2029 をテキストの文字として残し、
  その後の空白は除きます。
  最後の文字より後の空白は落とします。
  `box` 以外のブロックの見出しは、mermaid.js がテキストの両端を取り除きます。
  整形器は、テキストの末尾の空白と一緒に落とします（`loop x`、U+2028、
  ` ;` など）。

  [test: U+2028 at the end of the text of a box]
  [test: whitespace around U+2028 at the end of the text of a box]
  [test: U+2029 at the end of the text of a box]
  [test: whitespace around U+2029 at the end of the text of a box]

- コメントと、同じ行でその後ろに続くコメント行の間。
  文やブロックの見出しの終わりと、そのようなコメント行の間も同じです。
  図のコメントは、そのコメント行を越えて次の行まで続くため、
  文字の代わりに改行を置くと、その後の文が文として読まれ、空白を置くと、
  コメント行がその前のテキストに残ります。
  `A->>B: x`、U+2028、`%% c`、改行、`C->>D: y` は 1 つのメッセージで、
  U+2028 を空白 1 つか改行に替えると、
  対象にするどの版も違う図を描きます（詳しくは
  [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
  を参照）。

  [corpus fixture: sequence/lex-hash-comment-across-comment-line]

  mermaid.js はコメント行を取り除くので、その後の行は前の行の続きになります。
  `A->>B:   x`、U+2028、`%% c`、`C->>D: y` は 1 つの行で、
  メッセージのテキストは次の行まで続きます。
  文や見出しとコメント行とその後のテキストは、字下げなしで、
  間の空白も整形せずに、書かれたまま印字します。
  詳しくは
  [U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
  を参照してください。
  コメント行の次の行は字下げしません。
  mermaid.js はその行をメッセージのテキストとして読み、対象にするどの版も、
  隙間を広く描くからです（詳しくは
  [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
  を参照）。
  `#` のコメントはコメント行ではなく、行をつなぎません。
  その前の U+2028 と U+2029 は、文の後のコメントの前の空白とタブと同じく、
  空白 1 つで印字します（[コメント](#コメント)を参照）。
  ただし、次の単位の後では、mermaid.js がこの文字を、
  またはこの文字と `#` 以降を、その単位の一部として読むので、
  この文字を書かれたまま残します（`autonumber 5`、U+2028 か U+2029、
  `#` コメントは、mermaid.js は拒否し、整形しません。
  詳しくは
  [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
  を参照）。

  - 別名もデータブロックもない `participant` と `actor`（`create` の後も同じ）、
    および `destroy`、`activate`、`deactivate` の ID。
    `A`、U+2028、`# c` が 1 つの ID です。
  - `accTitle` と `accDescr` の 1 行。
    `#` とそれ以降は値の一部です。
  - `title` と、テキストのある `box`。
    テキストがこの文字を含みます。
    タイトルの末尾のこの文字は、書かれたまま残します。
    box の色のテキスト内では、空白に置き換えると、描画が変わるため、
    書かれたまま残します。
    sequence 図の `title` の末尾の、`#` のコメントの前の U+2028 は、
    書かれたまま残します。
    U+2028 を空白に置き換えても、消しても、対象にするどの版でも、
    テキストの幅と、
    アクセシビリティツリーでのテキストの名前が変わります（詳しくは
    [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
    を参照）。

  [test: a `#` comment after U+2028, which joins no lines]
  [test: a `%%` comment line after U+2028, which joins the next line]
  [test: a `%%` comment line after U+2028 after a message with one space, which joins the next line]
  [test: a `%%` comment line after U+2028 at the end of a block header]
  [test: a `%%` comment line after U+2028 at the end of a participant]
  [test: U+2029 after a comment that a comment line follows]
  [test: U+2028 after a `%%` comment that a comment line follows]
  [test: U+2029 after a `%` comment that a comment line follows]
  [test: a `#` comment and a comment line after U+2028 inside a message text]
  [test: a `#` comment after U+2028 after a note]
  [test: a `#` comment after U+2028 after a block header]
  [test: a `#` comment after U+2028 after a link]
  [test: a `#` comment after U+2028 after a participant with an alias]
  [test: a `#` comment after U+2028 after the header of the diagram]
  [test: a `#` comment after U+2028 after autonumber]
  [test: a `#` comment after U+2028 after a box without a text]
  [test: a `#` comment after U+2028 after the id of a participant]
  [test: a `#` comment after U+2028 after the id of a create]
  [test: a `#` comment after U+2028 after the id of a destroy]
  [test: a `#` comment after U+2028 after activate and deactivate]
  [test: a `#` comment after U+2028 after accTitle]
  [test: a `#` comment after U+2028 after an accDescr line]
  [test: a `#` comment after U+2028 after a title]
  [test: a `#` comment after U+2028 after a box with a text]
  [test: a `#` comment after U+2028 after an actor and a data block]
  [test: a `#` comment after U+2028 after links, properties, and details]
  [test: a `#` comment after U+2028 after block headers and end]
  [test: a `#` comment after U+2028 after an accDescr block]
  [test: a `#` comment after U+2028 after autonumber off]
  [test: a `#` comment after U+2029 after a message and a note]
  [test: a `#` comment after U+2029 where the character stays]
  [test: a `#` comment after U+2029 after an actor and a data block]
  [test: a `#` comment after U+2029 after links, properties, and details]
  [test: a `#` comment after U+2029 after block headers and end]
  [test: a `#` comment after U+2029 after an accDescr block]
  [test: a `#` comment after U+2029 after autonumber off]
  [test: a `#` comment after U+2029 after a link, an alias, and the header]
  [test: a `#` comment after U+2028 after the id of an actor]
  [test: a `#` comment after U+2029 after the id of a create and a destroy]
  [test: a `#` comment after U+2028 after autonumber 5 and a space]
  [test: a `#` comment after U+2029 after autonumber 5 and a space]
  [test: a `#` comment after U+2028 after a create with an alias]
  [test: a `#` comment after U+2029 after the id of an actor]
  [test: a `#` comment after U+2029 after autonumber]
  [test: a `#` comment after U+2029 after a box without a text]
  [test: a `#` comment after U+2028 and U+2029 after a data block
  that is read as a name] [test: autonumber 5, U+2028, and a `#` comment]
  [test: autonumber 5, U+2029, and a `#` comment]
  [test: sequence: a U+2028 at the end of the title before a # comment]

- 閉じていないディレクティブの直後。
  `%%{init: {}` のようなディレクティブの自由なテキストは、
  この文字の手前で止まります。
  文字を空白や改行で印字すると、
  その自由なテキストが残りのテキストに届いてしまいます。
  `%%{wrap foo` のように引数が語のときは、
  文字は空白や改行と同じくディレクティブにとって空白で、
  次の行はディレクティブの行に乗ります。
  整形器は、同じ行でその後ろにテキストが続くときは文字を書かれたまま残し、
  行の終わりでは落とします。
  詳しくは
  [閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
  を参照してください。
  これはすべての図種で同じです。

  [test: U+2028 after a directive that is not closed]
  [test: U+2029 after a directive that is not closed]
  [test: U+2028 after a directive that is not closed, before two lines]
  [test: a `;` after U+2029 after a directive that is not closed]
  [test: a standalone open directive before U+2028 and a semicolon]
  [test: a standalone open directive before U+2029 and a semicolon]

- `title` の後の 1 つの空白文字としての U+2028 か U+2029。
  `title`、U+2028、` ;` は、`;` ごと書かれたまま残します。
  `title ;`、`title`、U+2028、`;` の形、U+2028 で終わって `;` のない形は、
  対象の全版が拒否します。

  [test: U+2028 as the whitespace character after `title`, with a `;` after it]
  [test: U+2029 as the whitespace character after `title`]

- タイトルの末尾。
  空白やタブではなくテキストの文字なので、
  その後の空白はタイトル末尾のほかの空白と一緒に除きます。
  前の空白は、減らすと Db のタイトルも SVG も変わるので、残します。

  [test: U+2028 and spaces at the end of a title]

- ブロックの `end` の後（残しません）。
  mermaid.js は、そこでこの文字を空白として読みます。
  整形器は、それを落とし、`end`、U+2028、改行は `end` と印字します。

  [test: U+2028 after the `end` of a block of a sequence diagram]
  [test: U+2029 and whitespace around it after the last `end` of a sequence diagram]

- 文と、そのブロックの `end` か区切り（`else`、`and`、
  `option`）の間（`end` か区切りが自分の行に置かれるとき。
  そのコメントが `#;` で終わるときも同じです）。
  `accDescr {style: x}`、U+2029、`end #;` は、
  `accDescr: style: x` と `end #;` をそれぞれの行に印字し、文字は落とします。
  mermaid.js は、そこでこの文字を空白として読みます。
  整形器は、項目「ブロックの `end` の後」と、`end` にコメントがないときや、
  `%%` のコメントのときと同じに、それを落とします。

  [test: U+2029 between an accDescr block and an end whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2028 between an accDescr block and an end whose comment ends in `#;`, which goes to a line of its own]
  [test: a space and U+2029 between an accDescr block and an end whose comment ends in `#;`]
  [test: U+2029 between an accDescr block over lines and an end whose comment ends in `#;`]
  [test: U+2028 between an accDescr block over lines and an end whose comment ends in `#;`]
  [test: U+2029 between an accDescr block and an end whose comment ends in `#;`, in a block in a block]
  [test: U+2029 between an accDescr block and an end without a comment]
  [test: U+2029 between an accDescr block and an end with a `%%` comment]
  [test: U+2029 between an accDescr block and an else whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2029 between an accDescr block and an and whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2029 between an accDescr block and an option whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2028 between an accDescr block and an else whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2028 between an accDescr block and an and whose comment ends in `#;`, which goes to a line of its own]
  [test: U+2028 between an accDescr block and an option whose comment ends in `#;`, which goes to a line of its own]

- 文の 2 つの部分の間（すべての図種）。
  U+2028 か U+2029 を含み、その隣は空白、タブ、
  行を終わらせない空白だけの隙間は、後ろの部分が印字される形で記号（`[`、`]`、
  `(`、`)`、`|`、`"`、`:`）か語（ASCII の英字、ASCII の数字、`_`、
  空白でない U+007F より後の文字）で始まるとき、空白とタブの隙間と同じに印字し、
  その文字は残しません（flowchart の `A["x"`、U+2028、`]` は `A[x]` に、
  sequence の `A ->> B`、U+2028、`: x` は `A ->> B: x` に、`flowchart`、U+2028、
  `LR` は `flowchart LR` に印字します）。
  mermaid.js はこの位置の文字を空白と同じに読み、
  書かれた文を受け付ける対象の版はすべて、
  印字した文を同じに描くからです（選べるレイアウトのどれでも）。
  文字の隣が何もなくても、空白、タブ、no-break space、U+3000、
  ほかの空白文字でも同じです。
  詳しくは
  [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
  を参照してください。
  flowchart の `click` で、U+2028 か U+2029 の後にツールチップがあり、
  その文字の隣に空白、タブ、ほかの空白があるものは、
  12 より前の版が書かれた形を拒否し、印字した形を描くので、
  それらの版は書かれた形を残す理由になりません。
  文字の隣に何もない形は、それらの版も書かれた形を受け付け、
  印字した形と同じに描きます。
  この文字は編集画面で見えず、隙間がないようにも行の区切りのようにも見えるので、
  2 つの部分がくっついたり行が切れたりして見えますが、
  空白の隙間はそのとおりに読めます。
  これは、どの決まりも形を与えない所で、
  [規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)が決める、
  読みやすい形です。
  それ以外の隙間は書かれたまま残します。
  この文字は mermaid.js
  のすべての規則で空白として読まれるわけではないからです（`class A`、U+2028、
  ` direction LR` は 1 つの名前で、`class A`、改行、
  ` direction LR` は文と方向になります）。
  requirement の本体と element の本体の `{` の前の隙間は、
  ほかの隙間と同じに印字します（[本体](./requirement.ja.md#本体)を参照）。
  class の図では、注釈の `<<` の前、クラスと名前空間の `{` の前、
  どの文でも総称型の最初の `~` の前の隙間も同じです。
  詳しくは
  [トークンの間の空白](./class.ja.md#トークンの間の空白)を参照してください。
  ほかの `{` の前（class の `accDescr`、U+2028、`{ direction RL }` は、
  空白に替えると、対象の版すべてで描きが変わり、
  requirement では一部の版で変わります）、記号でも語でもないほかの文字の前、
  隙間にディレクティブがある所、
  行の規則が `;` を無視するかを決める `:` と `#` の間（timeline の `mystyle :`、
  U+2028、`x:#y;#z` は、空白に替えると、
  受け付ける対象の版すべてで描きが変わります。
  [セミコロン](./flowchart.ja.md#セミコロン)を参照）が、これに当たります。
  C4、class、state の図と、ER 図の `style` 文と `classDef` 文で、
  隙間より後ろに、ほかの U+2028 と U+2029 を挟まずに `direction`、空白、
  その図種の方向の値が続くときも、記号の前の隙間を書かれたまま残します。
  語の中にある場合と、ディレクティブが `direction` を分ける場合も同じです。
  方向の行は、`direction` より前の最後の U+2028 か U+2029 から行全体を取るので、
  その文字を空白に替えると、隙間の前の文字も方向の行に入ります。
  C4 の `accTitle`、U+2028、`: direction LR` は拒否されるようになり、`class A`、
  U+2028、`["x direction LR"]` と、`state`、U+2028、
  `"direction LR" as A` は描きが変わります。
  ER 図は `style` 文と `classDef` 文の記号を方向の行より後に読むので、
  `style A x:y,`、U+2028、`:direction LR` は、
  空白に替えると方向の行として読まれます。
  class 図か C4 図で手前の方向の行が勝つ所も、書かれたまま残します。
  class の namespace の本体の行は方向の行にならないので、
  そこの隙間はほかの隙間と同じに印字します。
  クラスと namespace の見出しの、`{` より前の隙間では、記号の前でも語の前でも、
  `{` と同じ行に残る方向の行だけを数えます（詳しくは
  [方向の行](./class.ja.md#方向の行)を参照）。
  state 図の方向の行は、U+2028 や U+2029 で区切られていなければ行の全体を取り、
  `TB`、`BT`、`RL`、`LR` の順に試されます。
  そのため、方向の行の後ろの隙間は、
  その値より先に試される値が後に続くときに残します。
  `A : direction LR`、U+2028、`: direction TB` は残り、`A : direction TB`、
  U+2028、`: direction LR` は `A : direction TB : direction LR` に印字します。
  複合状態の本体では、lexer が方向の行より先に `state` を読むので、
  そこで行の先頭にある `state` 文の引用符で囲んだ名前の前の隙間は、
  ほかの隙間と同じに印字します。
  `direction` が隙間より前にあるときと、
  ほかの U+2028 か U+2029 より後ろにあるときは、記号の前の隙間を、
  ほかの隙間と同じに印字します（state 図の `A : direction TB`、U+2028、
  `: x` は `A : direction TB : x` に印字します）。
  ER はアクセシビリティの行と属性のコメントを、
  requirement はアクセシビリティの行を、方向の行より先に読むので、
  そこの記号の前の隙間はほかと同じに印字します。
  `accDescr` ブロックの中の隙間は、これに当たりません。
  ブロックは、行が 1 桁目を保つ場合を除いて字下げした行に印字され、
  そこでは方向の行が先に読まれます。
  そのため flowchart、swimlane 図、agentflow 図、ER 図、requirement 図と、
  state 図のテキストを持つブロックでは、ブロックの中の隙間は、
  記号の前も語の前も、印字する行で、
  ほかの U+2028 か U+2029 を挟まずに方向の行が続くときに残します。
  ブロックの後ろの文は、行が文をまとめて保つ場合を除いて別の行に移るので、
  その方向の行は数えません。
  `{` より前に改行、U+2028、U+2029 がある場合も、方向の行はそれを越えないので、
  このためには残しません。
  空白にすると、ER 図の `A accDescr {`、U+2028、`"direction LR"}` は、
  数える版の一部で違う図になります。
  requirement 図で、同じ行のブロックの `}` の後にある `accDescr {`、U+2028、
  `"direction LR"}` は、空白にすると、数える版の一部で拒まれます。
  空白にすると、flowchart の `accDescr {`、U+2028、`"D;"} direction LR` と、
  `"D;"}` を `D;}` にした agentflow 図は、数えるすべての版で違う図になります。
  flowchart は、そのようなテキストを含み、方向の文でない行を、
  丸ごと書かれたまま残します（[字下げ](./flowchart.ja.md#字下げ)）。
  語の前の隙間は、C4、class、ER、flowchart、requirement の図では、
  方向の行の `direction` が同じ行で隙間より後ろにあるときに、
  書かれたまま残します。
  方向の行は、`direction`、空白、その図種の方向の値の並びで、
  語の中にある場合と、ディレクティブが `direction` を分ける場合も含みます。
  `class A`、U+2028、` direction LR` と、flowchart の `A[`、U+2028、
  ` direction TB]` は、空白に替えると、対象の版すべてで描きが変わります。
  C4 の `title`、U+2028、` direction LR` は、空白に替えると、
  対象のどの版も拒否します。
  `direction` が隙間より前にある方向の行は、後ろに別の `direction` がなければ、
  そこの空白を U+2028 や U+2029 と同じに読みます。
  そのため、`direction`、U+2028、`LR` は `direction LR` に、`direction LR`、
  U+2028、`x` は `direction LR x` に印字します。
  class、ER、flowchart、requirement の図の `accDescr` ブロックの中の隙間と、
  state 図のテキストを持つブロックの中の隙間では、印字する行だけを数えます。
  そのため ER、flowchart、requirement、state の図では、`accDescr {`、U+2028、
  `direction} direction LR` は、`accDescr: direction` と、
  次の行の `direction LR` に印字します。
  flowchart と swimlane で記号や語の前にある隙間は、
  [セミコロンの規則](./flowchart.ja.md#セミコロン)に従います。
  ほかの図で記号や語の前の隙間を書かれたまま残すのは、
  各 U+2028 と U+2029 を空白に替えるか取り除いて 1 行として読むと、
  行の規則が無視する `;` が変わる場合と、そう読んだ行から無視する `;` を除くと、
  `direction` とその値が現れる場合です。
  `class style`、U+2028、`["a:#f;b"]` は、
  空白に替えるとラベルの `;` が消えます。
  `A->>B`、U+2028、`: style x:#f00;` は、
  どちらで読んでも同じ `;` を無視するので、
  `A ->> B: style x:#f00;` と印字します。
  ただし、pie、radar、treemap、gitGraph、info、packet、architecture、Cynefin、
  Wardley、railroad、treeView の図の `title`、`accTitle:`、`accDescr:` と、
  use case 図と agentflow 図の `accTitle:`、`accDescr:` は例外です。
  このキーワードの後の隙間は、ほかの隙間と同じく印字します。
  `title`、空白、U+2029、`style:#x;` は `title style:#x` と印字します。

  [test: a separator after the keyword of a title or an accessibility line with a `;` that the line rule ignores]

  ここで見るのは、書かれた行から、整形がその末尾で落とす `;` を除いたものです。
  agentflow、sequence、quadrant、xychart の図で、`;` が行の文をまとめて残さず、
  文をそれぞれの行に印字するときは、隙間を持つ文と、
  その行でその文の後に印字するものだけを見ます。
  quadrant chart の `title`、U+2029、`style:#x;` は `title style:#x` と印字し、
  sequence 図の `A->>B`、U+2028、`: foo; C->>D: style x:#f00;` は、
  `A ->> B: foo` と `C ->> D: style x:#f00;` の 2 行に印字します。
  整形が `end` や、`else` などの区分のキーワードを別の行に置くときは、
  見る行はその前で終わります。
  loop の中の `A->>B`、U+2028、`: #35;; end # style:#x;` は、
  `A ->> B: #35;;` と、次の行の `end # style:#x;` に印字します。

  [test: quadrant drops U+2029 before the colon of a point]
  [test: quadrant drops U+2029 in a title split from the header]
  [test: xychart prints a space for U+2029 before the categories of the x-axis]
  [test: xychart drops U+2029 before the title of the y-axis]
  [test: xychart drops U+2028 before the title of a plot]
  [test: sequence drops U+2028 before a colon when the next message moves with its comment]
  [test: sequence drops U+2029 in an accTitle split from a message]
  [test: sequence prints U+2028 as a space when a semicolon in the accTitle keeps the statements together]
  [test: sequence prints a space for U+2028 before an alias when the accTitle moves to another line]
  [test: sequence prints a space for U+2028 after the comma of a note when the accDescr moves to another line]
  [test: sequence prints a space for U+2028 in a loop header split from its body]
  [test: sequence prints a space for U+2029 in a section header split from its body]
  [test: sequence prints U+2029 in a box header with a semicolon after a comment as a space]
  [test: agentflow prints a space for U+2029 after the arrow of a link]
  [test: agentflow drops U+2028 before the title of a flow]
  [test: agentflow prints a space for U+2029 after connector]
  [test: agentflow prints a space for U+2028 before the tooltip of a callback]
  [test: agentflow prints a space for U+2029 before the tooltip of a URL]
  [test: agentflow prints a space for U+2028 before the direction value]
  [test: class prints a space for U+2028 after style]
  [test: class prints a space for U+2029 between class names]
  [test: er drops U+2029 before the first style]
  [test: er prints a space for U+2028 after classDef]
  [test: block prints a space for U+2029 after style]
  [test: block prints a space for U+2028 before the first style of a classDef]
  [test: state prints U+2028 on a style line as a space]
  [test: xychart prints U+2029 as a space where a semicolon and directive follow the title]
  [test: quadrant keeps U+2029 when a semicolon and directive stay with the first point]
  [test: xychart prints U+2028 as a space before a plot title that continues after a semicolon and a line break]
  [test: sequence prints a space for U+2028 when a directive stays with the loop header]
  [test: sequence prints U+2028 before the colon of a message with a semicolon after its comment as a space]
  [test: agentflow prints a space for U+2028 in the diagram header split from a vertex]
  [test: agentflow drops U+2028 before the title of a flow split from its body]
  [test: agentflow prints a space for U+2029 when a connector name ends with a semicolon and spaces]
  [test: class prints a space for U+2029 when a directive holds a semicolon and the style loses its own]
  [test: class prints a space for U+2029 when only a directive holds a semicolon]
  [test: state prints U+2029 before the colon of a description whose semicolon stays as a space]
  [test: class prints U+2029 as a space when an empty description block keeps the line and a directive holds a semicolon]
  [test: sequence drops U+2028 before a colon when end moves with its comment]
  [test: sequence drops U+2029 before a colon when else moves with its comment]
  [test: sequence prints U+2028 before a colon as a space when the comment keeps end on the message line]
  [test: agentflow prints a space for U+2028 after the arrow when end moves with its comment]
  [test: agentflow drops U+2028 before the title of an empty flow when end moves]

  行の最初の部分より前の U+2028 と U+2029 は、2 つの部分の間にないので、
  この項目では印字しません。
  state 図では、行の U+2028 と U+2029 のどれかが、行のトークンの後で `"`、`[`、
  `:`、`:::` の前にある形でないとき、記号の前の隙間も含めて、行全体を残します。
  ただし、`{}` に詰める空の説明ブロックの中の区切りと、
  テキストを持つ閉じた `accDescr` のブロックの、
  `{` の前と波かっこの中の区切りは除きます。
  `A`、U+2028、`: a`、U+2028、` b` は、
  書かれたまま残ります（[行区切り文字](./state.ja.md#行区切り文字)）。
  class と block の図の `classDef` 文と `style` 文の、
  スタイルの中の隙間は残します。
  ただし、
  block 図の `classDef` のスタイルの `,` の横は除きます（詳しくは
  [スタイル](./block.ja.md#スタイル)を参照してください）。
  スタイルの中で空白に替えると、
  対象にする版の一部で図が変わるからです（詳しくは
  [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
  を参照してください）。
  class と block の図のこれらの文の、ほかの隙間は、ほかと同じく印字します。
  それぞれの形の節が、書かれたまま残すと述べる文、メンバー、余白、行の隙間も、
  同じく残します。
  たとえば sequence の中央接続の `(`
  の前（[矢印の前後の空白](#矢印の前後の空白)）、
  block の矢印の方向の `)` の前（[形](./block.ja.md#形)）と、flowchart、
  swimlane、agentflow の `style`、`classDef`、`linkStyle` 文の、
  `,` に続く `:` の前がそうです。
  state の `classDef` 文と `style` 文は、
  [行区切り文字](./state.ja.md#行区切り文字)が述べるとおりに印字します。

  テキストの語と語の間の隙間は、書かれたまま残します。
  どのテキストがあり、なぜ隙間を残すかは、
  図種ごとの文書にあります（例:
  [Gantt の行区切り](./gantt.ja.md#行区切り文字)）。
  文のキーワードとそのテキストの間は、語の前の隙間なので印字します。
  ただし、sequence と C4 のタイトルでは、書かれたまま残します。
  XY チャートのタイトルと軸のタイトルはこのテキストではなく、
  その語の前の隙間は印字します。
  state では、`accDescr` ブロックの外の語の前の隙間は書かれたまま残し、
  記号の前の隙間は印字します。
  timeline で、方向のあるヘッダーの行にある文は、書かれたまま残します。
  方向を読まない版が、
  その文のテキストを期間のテキストとして描くからです（`timeline TD title`、
  U+2028、`T` は、空白に替えると 10.9.8 と 11.7.0 で描きが変わります）。
  sequence の participant と actor の最後の語 `as` も、
  書かれたまま残します（`participant A`、U+2028、`as` は、
  空白に替えると 10.9.8 と 11.7.0 で描きが変わります）。

  [test: U+2028 before a direction that a directive splits, in a class diagram, stays]
  [test: U+2028 before a class name with a direction that a directive splits stays]
  [test: U+2028 before a word that starts like direction in a class diagram]
  [test: U+2028 before a word that starts like direction in a flowchart]
  [test: U+2028 before a word that starts like direction in a C4 accTitle line]
  [test: U+2028 before the colon of a C4 accTitle line with a direction past another separator]
  [test: U+2028 before the bracket of a class label with a direction that an ignored semicolon splits stays]
  [test: U+2028 before the colon of a C4 accTitle line with a direction that an ignored semicolon splits stays]
  [test: U+2028 before the bracket of a class label with a direction that a classDef semicolon splits stays]
  [test: U+2028 before the bracket of a class label whose semicolon the line rule would then ignore stays]
  [test: U+2028 before the colon of a sequence message on a line with an ignored semicolon]
  [test: U+2028 before a mark and U+2028 before a word on a line of a state stays]
  [test: U+2028 between an id and `()`]
  [test: U+2028 before the closing parenthesis of the directions of a block arrow stays]
  [test: U+2028 before a style that starts with a colon in a flowchart style stays]
  [test: U+2028 before a style that starts with a colon in a flowchart classDef stays]
  [test: U+2028 before a style that starts with a colon in a flowchart linkStyle stays]
  [test: U+2028 before a style that starts with a colon in a swimlane style stays]
  [test: U+2028 before a style that starts with a colon in an agentflow classDef stays]
  [test: state multiline Unicode interior]
  [test: U+2028 before the bracket of a class label with a direction in a namespace body]
  [test: U+2028 between direction and its value in a class diagram]
  [test: U+2028 between direction and its value in a flowchart subgraph]
  [test: U+2028 before the string of a state statement with a direction in a composite state is a space]
  [test: U+2028 before the colon of a state after a direction line that no later value changes is a space]
  [test: U+2028 before the string of a flowchart accTitle line with a direction is a space]
  [test: U+2028 before the colon of a C4 accTitle line with a direction stays]
  [test: U+2028 before the bracket of a class label with a direction stays]
  [test: U+2028 before the colon of a line of a state after its direction line]
  [test: U+2028 before the colon of an accTitle line of an ER diagram with direction and a value]
  [test: U+2028 before the colon of an accTitle line of a requirement diagram with direction and a value]
  [test: U+2028 before the comment of an ER attribute that holds direction and a value]
  [test: ER: keeps U+2028 before the colon of a style that a direction line follows]
  [test: ER: keeps U+2028 before the colon of a classDef that a direction line follows]
  [test: ER: keeps U+2029 before the colon of a first style that a direction line follows]
  [test: ER: keeps U+2028 before the colon of a style in a subgraph that a direction line follows]
  [test: ER: keeps U+2028 before the colon of a style that a direction with its value on the next line follows]
  [test: ER: prints U+2028 before the colon of a style as a space where the direction line follows U+2029]
  [test: ER: prints U+2028 before the colon of a style as a space where no direction value follows]
  [test: class: prints {} for an empty description block with U+2028 before a direction line]
  [test: class: prints {} for an empty description block with U+2029 before a direction line that starts with %%]
  [test: state: prints {} for an empty description block with U+2028 before a direction line]
  [test: U+2028 between an id and an arrow]
  [test: U+2029 between an arrow and an id]
  [test: U+2028 between an id and `as`]
  [test: U+2028 between the closing quote and the bracket of a flowchart label]
  [test: U+2028 before the `:::` of a class]
  [test: U+2028 before the string of a Gantt click statement]
  [test: U+2028 before the second colon of a task]
  [test: U+2028 before the string of the title of a quadrant chart]
  [test: U+2028 before the string of an accTitle line of a requirement diagram]
  [test: U+2028 before the bracket of a plot]
  [test: U+2028 between an id and its shape]
  [test: U+2028 before the colon of an accTitle line of a C4 diagram]
  [test: U+2028 before the comment of an ER attribute]
  [test: U+2028 before the colon of a message of a sequence diagram]
  [test: U+2028 before the bracket of a state statement]
  [test: U+2028 before the second colon of an event of a timeline]
  [test: agentflow: U+2028 inside the brackets of a flow title]
  [test: flowchart: U+2029 between the callback and the tooltip of a click without call]
  [test: U+2028 after the string of a flowchart click statement with a string over lines]
  [test: U+2028 before a style rule of a timeline stays, since the line rule cuts the rule at it]
  [test: U+2028 before a brace of an accDescr block of a class diagram stays]
  [test: U+2029 before a brace of an accDescr block of a requirement diagram stays]
  [test: U+2028 before a word after a class name stays]
  [test: U+2028 before the data block of a participant of a sequence diagram stays]
  [test: U+2028 between the flow word and the name of an agentflow]
  [test: a tab before U+2028 before the bracket of a flowchart label]
  [test: a no-break space before U+2028 before the bracket of a flowchart label]
  [test: U+3000 before U+2028 before the bracket of a flowchart label]
  [test: a vertical tab before U+2028 before the bracket of a flowchart label]
  [test: a form feed before U+2028 before the bracket of a flowchart label]
  [test: U+FEFF before U+2028 before the bracket of a flowchart label]
  [test: U+2002 before U+2028 before the bracket of a flowchart label]
  [test: a tab after U+2028 before the bracket of a flowchart label]
  [test: a no-break space after U+2028 before the bracket of a flowchart label]
  [test: U+3000 after U+2028 before the bracket of a flowchart label]
  [test: a vertical tab after U+2028 before the bracket of a flowchart label]
  [test: a form feed after U+2028 before the bracket of a flowchart label]
  [test: U+FEFF after U+2028 before the bracket of a flowchart label]
  [test: U+2002 after U+2028 before the bracket of a flowchart label]
  [test: a tab before U+2028 before the colon of a message of a sequence diagram]
  [test: a no-break space before U+2028 before the colon of a message of a sequence diagram]
  [test: U+3000 before U+2028 before the colon of a message of a sequence diagram]
  [test: a vertical tab before U+2028 before the colon of a message of a sequence diagram]
  [test: a form feed before U+2028 before the colon of a message of a sequence diagram]
  [test: U+FEFF before U+2028 before the colon of a message of a sequence diagram]
  [test: U+2002 before U+2028 before the colon of a message of a sequence diagram]
  [test: a tab after U+2028 before the colon of a message of a sequence diagram]
  [test: a no-break space after U+2028 before the colon of a message of a sequence diagram]
  [test: U+3000 after U+2028 before the colon of a message of a sequence diagram]
  [test: a vertical tab after U+2028 before the colon of a message of a sequence diagram]
  [test: a form feed after U+2028 before the colon of a message of a sequence diagram]
  [test: U+FEFF after U+2028 before the colon of a message of a sequence diagram]
  [test: U+2002 after U+2028 before the colon of a message of a sequence diagram]
  [test: U+2029 between an id and its shape of a block diagram]
  [test: U+2029 before the bar of the label of a flowchart edge]
  [test: U+2029 before the colon of a width of a block diagram]
  [test: U+2029 before the colon of an item of a requirement]
  [test: U+2028 before the tooltip of a click]
  [test: tabs beside U+2028 before the tooltip of a click]
  [test: no-break spaces beside U+2028 before the tooltip of a click]
  [test: U+2028 and a space between an id and its shape of a block diagram]
  [test: U+2028 and a space before the bar of the label of a flowchart edge]
  [test: U+2028 and spaces between the parentheses of a blank flowchart callback]
  [test: U+2029 and a space before the bracket of a flowchart label]
  [test: U+2029 and a space before the colon of a message of a sequence diagram]
  [test: a tab beside U+2029 before the tooltip of a click]
  [test: no-break spaces beside U+2029 before the tooltip of a click]
  [test: U+3000 beside U+2028 before the tooltip of a click]
  [test: U+2028 before a colon that follows a comma in a classDef line of a state]
  [test: U+2029 before the colon in a classDef line of a class diagram stays]
  [test: flowchart: U+2028 between the header and its direction]
  [test: sequence: U+2028 between the title word and its text]
  [test: c4: U+2028 between the title word and its text]
  [test: flowchart: U+2028 between an arrow and an id]
  [test: flowchart: U+2028 between a keyword and an id]
  [test: agentflow: U+2028 between the flow word and its id]
  [test: block: U+2028 between an arrow and an id]
  [test: c4: U+2028 between the colon of an accTitle line and its text]
  [test: class: U+2028 between the class word and a name]
  [test: er: U+2028 between the colon of an accDescr line and its text]
  [test: gantt: U+2028 between the title word and its text]
  [test: journey: U+2028 between the title word and its text]
  [test: quadrant: U+2028 between the title word and its text]
  [test: requirement: U+2028 between the colon of an accTitle line and its text]
  [test: sequence: U+2028 between the actor word and an id]
  [test: swimlane: U+2028 between the subgraph word and its id]
  [test: timeline: U+2028 between the title word and its text]
  [test: flowchart: U+2029 between an arrow and an id]
  [test: flowchart: U+2028 with a space before it between an arrow and an id]
  [test: flowchart: U+2028 with a space after it between an arrow and an id]
  [test: flowchart: U+2028 with a tab on each side between an arrow and an id]
  [test: flowchart: U+2028 and a no-break space between an arrow and an id]
  [test: flowchart: two U+2028 between an arrow and an id]
  [test: flowchart: U+2028 before an id that starts with a digit]
  [test: flowchart: U+2028 before an id that starts with an underscore]
  [test: flowchart: U+2028 before an id that starts with a letter that is no ASCII letter]
  [test: flowchart: U+2028 before an id that starts with a Japanese character]
  [test: sequence: U+2028 before an as that has an alias after it]
  [test: sequence: U+2028 after an as]
  [test: flowchart: U+2028 before a word, with a directive in the gap]
  [test: flowchart: U+2028 before the word that follows a directive]
  [test: class: U+2028 before the brace of an accDescr block]
  [test: block: U+2028 in a classDef line, before a declaration]
  [test: class: U+2028 on a line that holds direction]
  [test: flowchart: U+2028 before a text that holds direction]
  [test: er: U+2028 between direction and its value]
  [test: requirement: U+2028 before the brace of a requirement]
  [test: requirement: U+2028 between direction and its value]
  [test: U+2028 between the value of direction and a text in a class diagram]
  [test: U+2028 between the value of direction and a text in a flowchart subgraph]
  [test: U+2028 between the value of direction and a text in an ER diagram]
  [test: U+2028 between the value of direction and a text in a requirement diagram]
  [test: c4: U+2028 before a title that holds direction]
  [test: state: U+2028 before a string that holds direction]
  [test: state: U+2028 before a word]
  [test: state: U+2028 between an arrow and an id]
  [test: gantt: U+2028 between two words of a title]
  [test: sequence: U+2028 between two words of the text of a message]
  [test: timeline: U+2028 between two words of a title]
  [test: timeline: U+2028 in a title on the line of the header]
  [test: timeline: U+2028 between the direction and a title on the line of the header]
  [test: sequence: U+2028 before an as that ends a participant]
  [test: sequence: U+2028 before an as that ends an actor]
  [test: timeline: U+2028 before the word of a style line, where the line rule cuts the rule]
  [test: accessibility blocks: requirement ls-before-direction-string-kept]
  [test: accessibility blocks: er ps-before-direction-string-kept]
  [test: accessibility blocks: flowchart ls-before-a-direction-statement-on-its-line-kept]
  [test: accessibility blocks: agentflow ls-before-a-direction-statement-on-its-line-kept]
  [test: accessibility blocks: requirement ls-after-a-directive-before-direction-kept]
  [test: accessibility blocks: requirement ls-on-a-later-line-before-direction-kept]
  [test: accessibility blocks: er ls-before-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: er ls-before-a-word-and-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: flowchart ls-before-a-word-and-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: requirement ls-before-a-word-and-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: state ls-before-a-word-and-a-direction-statement-converted]
  [test: state: U+2028 before the brace of an accDescr block that holds a direction line stays]
  [test: state: U+2028 after the brace of an accDescr block that holds a direction line stays]
  [test: accessibility blocks: requirement ls-before-a-string-on-the-line-after-the-keyword-converted]
  [test: accessibility blocks: er ls-between-the-keyword-and-the-brace-before-a-direction-string]
  [test: accessibility blocks: er line-break-between-the-keyword-and-the-brace-before-a-direction-string]
  [test: accessibility blocks: er ls-twice-before-a-direction-statement-on-its-line]
  [test: accessibility blocks: er ls-before-a-direction-statement-on-a-line-kept-for-a-direction-text]
  [test: accessibility blocks: flowchart ls-before-a-word-on-a-line-kept-after-a-word]
  [test: accessibility blocks: er ls-before-a-word-after-a-direction-statement-that-moves-converted]
  [test: accessibility blocks: er ls-before-a-string-before-a-direction-on-the-next-line-converted]
  [test: U+2029 before a class label with a direction in a namespace body]
  [test: U+2029 between direction and its value in a class diagram]
  [test: U+2029 between direction and its value in an ER diagram]
  [test: U+2028 after the title word of a C4 diagram before a direction stays]

  [test: quadrant drops U+2028 at the start of a title before a point]
  [test: quadrant drops U+2029 at the start of a title before a point]
  [test: quadrant drops U+2029 at the start of a title]
  [test: quadrant drops U+2029 at the start of a title after a directive]
  [test: quadrant drops U+2029 after the colon of accTitle]
  [test: quadrant drops U+2029 after the colon of accDescr]
  [test: sequence drops U+2029 after the colon of accTitle]
  [test: xychart drops U+2029 after the colon of accDescr]
  [test: quadrant prints U+2029 with two semicolons as a space]
  [test: xychart drops U+2029 at the start of a title before a plot]
  [test: quadrant drops U+2029 at the start of a title after a form feed]
  [test: quadrant prints U+2029 with a semicolon in the title as a space]
  [test: quadrant prints U+2029 with a statement after the semicolon as a space]
  [test: quadrant prints U+2029 with a comment after the semicolon as a space]
  [test: quadrant keeps U+2029 before a separating semicolon that stays]
  [test: xychart prints U+2029 before a title that ends on a later line as a space]
  [test: agentflow prints U+2029 in a link before a semicolon of a string as a space]
  [test: agentflow keeps U+2029 in a link after a click word]
  [test: class prints U+2029 as a space and keeps the semicolon of accTitle]

- 行の規則が無視する `;` と、その後に U+2028 か U+2029 がある行。
  行の規則は、文字の手前までを行として読むので、その行を書かれたまま残します。
  ダイアグラムコメントの中の `;` はコメントの一部で、
  コメントを書かれたまま残し、行のほかの部分は整形します。
  文字の後の改行に続く次の行の `;` も、書かれたまま残します。
  `participant Z@{ "style": "x:#y" };`、U+2028、改行、`;`、続く文は、
  対象にする版の一部が受理し、その版は、
  続く文があって 2 つ目の `;` がない同じテキストを拒否します（詳しくは
  [対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
  を参照）。

  [test: a `;` after an ignored `;` and U+2029, which the line rule reads as the end of its line]
  [test: a `;` on the next line after an ignored `;` and U+2028, which the line rule reads as the end of its line]
  [test: statements after an ignored `;`, with a U+2029 later on the line]

- 印字処理が残す U+2028 か U+2029 の後の `;`。
  `box`、タイトル、subgraph の名前のテキストの終わりにあるものがその例です。
  mermaid.js は、U+2028 か U+2029 の直後に始まるコメント行を、
  その前の改行ごと取り除くので、間にある `;` が、
  改行とその後のコメント行が次の行をつなぐのを防ぎます。
  `box red`、U+2028、`;`、行 `%% c` では、箱のテキストは `;` で終わります。

  [corpus fixture: sequence/line-end-semicolons-2636cb4a]
  [corpus fixture: sequence/kept-semicolon-after-separator-05ce7bd7]
  [test: a `;` after U+2028 at the end of the text of a box]
  [test: a `;` after U+2028 at the end of a title]

`;` を落とすと、行の終わりか、行の規則が無視する `;` が変わる行は、
書かれたまま印字します。
閉じていないディレクティブの後の `;`、別の `;` に接する無視される `;`、
U+2028 か U+2029 の前の無視される `;` がある行です（詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照）。

[corpus fixture: sequence/ignored-semicolon-after-directive-06349fee]
[corpus fixture: sequence/ignored-semicolon-then-separator-line-15c6520f]
[fixture: statements-one-per-line/unclosed-directive-semicolon-kept]
[fixture: statements-one-per-line/ignored-semicolon-next-to-semicolon-kept]

mermaid.js は `#` か `%` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字し、
ディレクティブとコメントの間は、接して書かれていても空白 1 つにします。
`;` だけの行は U+2028 か U+2029 で終わります。
その文字の後ろは独立した行になり、同じに印字します。
空白かタブが書かれていたときの空白 1 つは、[コメント](#コメント)と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
`;` は、単独の行と同じに削除します。
[1 行に 1 文](#1-行に-1-文)で、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
[flowchart](./flowchart.ja.md#セミコロン) が文末の `;` を落とす形として、
この削除を与えます。

[test: sequence: a line of a semicolon, U+2028, and a directive at the end of the text]
[test: sequence: a percent comment line, U+2028, a directive, two spaces, and a comment]
[test: sequence: a line of a semicolon, U+2028, a directive, two spaces, and a comment]
[test: sequence: a hash comment line, U+2028, a directive, two spaces, and a comment]
[test: sequence: a percent comment line, U+2028, a directive touching a comment]
[test: sequence: a percent comment line, U+2028, a directive, a tab, and a comment]
[test: sequence: a percent comment line, U+2029, a directive, two spaces, and a comment]
[test: sequence: a line of a semicolon, U+2029, a directive, two spaces, and a comment]

### ディレクティブ

行に単独のディレクティブは周りの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、flowchart と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
`rect` と `box` の色関数の隙間も同じです（[色](#色)を参照）。
大文字の関数（`RGB(`）のように書かれたまま残す関数では、
ディレクティブも関数といっしょに書かれたまま残します。

[fixture: directives/kept] [fixture: directives/section-edges-kept]
[fixture: directives/whitespace-on-each-side]
[fixture: directives/touching-kept] [fixture: directives/block-lines-kept]
[fixture: directives/color-function-gaps]
[fixture: directives/function-as-written-directive-kept]

`end` の行などで、ディレクティブと同じ行に残る `title` や説明ブロックと、
そのディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-header-line-title-spaced]
[fixture: directives/before-description-block-after-end-spaced]

印字した行の最後の単位の後ろのディレクティブは、その単位に接している場合も、
前に空白 1 つを置いて印字します。
ただし、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
が挙げる所は除きます。
`A->>B: m%%{x}%%` は `A ->> B: m %%{x}%%` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの空白を与えます。
Prettier は、行の中で何かの後ろに続くブロックコメントの前に、
空白を 1 つ置くからです（`x = 1;/* c */` は `x = 1; /* c */` と印字されます）。

[fixture: directives/line-end-touching-spaced]
[fixture: directives/line-end-after-a-divider-on-its-own-line-spaced]
[fixture: directives/line-end-after-a-divider-on-its-own-line-before-a-semicolon-spaced]
[test: a form feed after a directive that touches an `end`]
[test: U+2028 after a directive that touches an `end`]

そのようなディレクティブの後にある、行の規則が無視する `;` は、
行を書いたまま印字するときを除いて取り除き、
ディレクティブの前には同じように空白を置きます。
独立した行に移る `end` の後では、`end%%{x}%%;` を `end %%{x}%%` と印字します。

[fixture: directives/line-end-before-ignored-semicolon-spaced] [fixture:
statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: sequence/directives/split-directive-gap]

入力
([directives/kept-input.mmd](../tests/fixtures/sequence/directives/kept-input.mmd)):

```mmd
sequenceDiagram
%%{init: {}}%%
loop x
%%{init: {}}%%
A->>B: y %%{init: {}}%%
end
```

出力
([directives/kept-output.mmd](../tests/fixtures/sequence/directives/kept-output.mmd)):

```mmd
sequenceDiagram
  %%{init: {}}%%
  loop x
    %%{init: {}}%%
    A ->> B: y %%{init: {}}%%
  end
```

ヘッダーより前の指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: indentation/directive-before-the-header-at-the-first-column]

### Quotes

印字処理は引用符を付けたり外したりしません。
sequence 図には文字列がなく、引用符はテキストの文字です。
`participant A as "Alice"` の説明は引用符を含む `"Alice"` で、
`participant B as Bob` の説明は `Bob` です。
`A->>B: "Hello"` はテキストが `"Hello"` のメッセージで、
`B-->>A: Hello` はテキストが `Hello` のメッセージです。
ノートも同じように引用符をテキストに含みます。
引用符を外すと、mermaid.js が描くテキストが変わります。

[fixture: quotes/texts-as-written]

入力
([quotes/texts-as-written-input.mmd](../tests/fixtures/sequence/quotes/texts-as-written-input.mmd)):

```mmd
sequenceDiagram
participant A as "Alice"
participant B as Bob
A->>B: "Hello"
B-->>A: Hello
Note over A: "Quoted"
Note over A: Plain
```

出力
([quotes/texts-as-written-output.mmd](../tests/fixtures/sequence/quotes/texts-as-written-output.mmd)):

```mmd
sequenceDiagram
  participant A as "Alice"
  participant B as Bob
  A ->> B: "Hello"
  B -->> A: Hello
  Note over A: "Quoted"
  Note over A: Plain
```

### フロントマターの YAML

`---` の行の間の YAML は、
ほかの場所の YAML と同じく（[規則 1](./printed-form.ja.md#1-記号の横の空白)）、
安全なときに Prettier の YAML 整形にかけます（詳しくは、
[フロントマターの YAML](./flowchart.ja.md#フロントマターの-yaml)を参照）。

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/indented-delimiters]
[fixture: frontmatter-yaml/delimiter-line-kept]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]
[fixture: frontmatter-yaml/html-tag-kept]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/sequence/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
sequenceDiagram
A->>B: x
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/sequence/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
sequenceDiagram
  A ->> B: x
```

### 複数行の文

複数行に書かれた文は、1 行にまとめて印字します。
改行だけでは文が終わるので、文の中の改行は空白の後に来ます。
字句解析は、
その空白と後に続く改行をまとめて空白として読みます（仕様の
[文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈) の規則 2）。
そのため、`Alice ->>`、空白、改行、`Bob: hi` は、
`Alice ->> Bob: hi` と印字します。
改行のあった所の空白 1 つは、2 つのものをつなぐ記号の前後、コンマの後、
続く値の間では、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、`x = a +`、改行、`b;` を `x = a + b;` と印字します。
キーワードの後の改行も空白 1 つにし、その空白を規則 1 が与えるのは、
空白とタブについてです。
規則 1 から 3 はそこの改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: multi-line-statements/joined]
[fixture: multi-line-statements/more-lines-joined]

文の各改行は、それぞれ別に判断します。
コメントかディレクティブの隣の改行は残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
構造の続きの行と間の注釈を 1 段深く置き、ほかの改行はつなぎます。
`autonumber`、改行、`5`、改行、`%%{init: {}}%% 2` は、`autonumber 5`、改行、
`%%{init: {}}%% 2` と印字します。
各隙間の最初の改行の前の空白は保ちます。
その空白によって、mermaid.js が後の行も同じ文の一部として読むためです。
値の中の空白は、1 行に書いたときと同じ規則に従います。
ノートのテキストの中の空白とタブの連なりは、
空白 1 つで印字します（[トークンの間の空白](#トークンの間の空白)を参照）。
`Note over A, %%{init: {}}%%`、改行、`B: n   m` は、
`Note over A, %%{init: {}}%% B: n m` と印字します。

[fixture: multi-line-statements/note-text-runs-collapsed]

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/comment-inside-kept]
[fixture: multi-line-statements/autonumber-comment-continuation]
[fixture: multi-line-statements/autonumber-directive-continuation]

キーワードと本文の間に注釈があるタイトルは、改行を保ちます。
列は [タイトル](#タイトル) の節が与えるものです。
その節が字下げしないタイトルは、本文の字下げも値に含むので、
全体を原文のまま残します。
コメントで結合される領域も、文全体を原文のまま残します。
mermaid.js は、`accDescr`、U+2028、`%% c`、改行、`{ D }` を受理しますが、
U+2028 を空白 1 つに替えると拒否するからです。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
コメント行が U+2028 の後にあって次の行につなぐメッセージも、
書かれたまま残します。
理由は[行区切り](#行区切り)が述べるとおりです。
改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、
最後の行の終わりを `;` が決める場合は、その改行を残します。
`style ->>`、改行、`B: x:#y;` は、つなぐと、
対象にするどの版も別のメッセージとして描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。

[fixture: multi-line-statements/semicolon-joining-changes-kept]
[test: sequence keeps a comment region before a description opener]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/semicolon-inside-joined]
[fixture: multi-line-statements/start-moves-to-own-line]

説明ブロックは[複数行の値](#複数行の値)に従い、本文の字下げをそろえます。

入力の行末に空白があるので、例は、`\n` を改行とする文字列で書きます。
`"sequenceDiagram\nAlice ->> \nBob: hi\nautonumber \n  10 5\n"` は、
`"sequenceDiagram\n  Alice ->> Bob: hi\n  autonumber 10 5\n"`
と印字します（fixture は、
[フォルダー](../tests/fixtures/sequence/multi-line-statements)にあります）。

### 複数行の値

内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
すでに空の内側は空のままです。
キーワードと開始括弧の間には空白を 1 つ置きます。
`accDescr{  }` は `accDescr {}` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにどちらも与えます。
Prettier は、何も持たない括弧の内側に何も置かず（`x = { }` は `x = {};`）、
ブロックを開く `{` の前に空白を 1 つ置きます（`class A{}` は `class A {}`）。
改行や、改行しない空白、U+2028、U+2029 のようなほかの空白文字を含む内側も、
`{}` と印字します。

[fixture: multi-line-values/empty-whitespace-interiors]
[test: sequence Unicode and tab interiors]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロック内のコメント行を説明のテキスト行と同じ段に置きます。
Prettier がコメント行をその周りの行と同じ段に印字する形です。
1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
`}` の後にコメントがある 1 行のブロックは、ブロックのまま残します。
コロンの形にすると、対象にするどの版も、
コメントを説明文の一部として読むからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: multi-line-values/block-text-on-one-line-padded]

`accDescr { ... }` の本文行は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
テキストがなく、コメントとディレクティブだけのブロックも、
頭にも終わりにも空行を置きません。
mermaid.js は説明から行送り後の字下げを除きます。
説明の途中の行末にある空白は、mermaid.js が説明の一部として Db に記録し、
整形器はそれを落とします。
この変更は
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が定める種類の例外です。

[fixture: multi-line-values/blank-line-run-collapsed]
[fixture: multi-line-values/no-text-blank-lines-at-the-ends-dropped]

[corpus fixture: sequence/db-acc-descr-block-blank-lines]

[fixture: multi-line-values/description-and-data-indented]
[fixture: multi-line-values/accdescr-block-closing-brace-after-text]
[fixture: multi-line-values/accdescr-block-blank-lines-at-the-ends-dropped-comment-aligned]
[fixture: multi-line-values/data-block-in-block-indented]

テキストがなく、コメント行だけを持つブロックは、値を持ちません。
そのコメント行は、`{` のある行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
このコメント行をブロックを開く行より 1 段深く置きます。
Prettier がブロック内のコメント行を印字する形です。
独立した行の `}` は `{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: multi-line-values/accdescr-block-comment-only]
[fixture: multi-line-values/accdescr-block-without-text-kept]

テキストの終わりで閉じる説明ブロック（`accDescr {` の後に `}` がないもの）は、
mermaid.js が受理します（詳しくは、
[文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈)を参照）。
その本文行は、閉じたブロックと同じく `{` のある行より 1 段深く置き、
`}` は足しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
本文に文字がある未完の説明ブロックも、閉じると、
アクセシビリティのテキストが変わるため、`}` は足しません。

[corpus fixture: sequence/db-acc-descr-block-unclosed]
[corpus fixture: sequence/db-acc-descr-block-after-message]

[fixture: multi-line-values/accdescr-block-unclosed-indented]

participant と actor のデータブロックには、
文字のある本文行がちょうど 1 行の場合だけ、
[データブロック](./flowchart.ja.md#データブロック)を適用します。
その行を文の 1 段内側に動かし、単独行の `}` は文の段に揃えます。
ブロックのテキストの後の `}` も、
[データブロック](./flowchart.ja.md#データブロック)のとおり、
独立した行に印字します。
ブロックの中のコメント行は、同じ節のとおり、テキストの行に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。
トップレベルと `loop` 内で適用しますが、`useTabs` のときは、
文を書かれたまま印字します。
これは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
sequence 図にもこの形を与えるのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)です。
詳しくは、[データブロック](./flowchart.ja.md#データブロック)を参照してください。
ただし、文が、その行の最初にあるものと同じ深さでない場合は別です。
`box Aqua G; participant A@{ … }` のように `box`
やブロックの見出しが先にある場合、
`else z; participant P@{ … }` のようにセクションのキーワードが先にある場合、
`participant B; end; participant A@{ … }` のように、
box やブロックの中の文が `end` の前にある場合が当たります。
書かれた字下げはその先にあるもののものなので、文は通常の字下げで印字し、
ブロックの行も文と一緒に動かします。
複数行にわたるディレクティブの残りなど、
[データブロック](./flowchart.ja.md#データブロック)
の節に挙げたもの以外で始まる行の文も同じです。
`end` が先にある文は、その行と同じ深さなので、書かれたまま印字します。

[fixture: multi-line-values/data-use-tabs-box-header-moved]
[fixture: multi-line-values/data-use-tabs-section-keyword-moved]
[fixture: multi-line-values/data-use-tabs-statement-before-end-moved]
[fixture: multi-line-values/data-use-tabs-directive-continuation-moved]
[fixture: multi-line-values/data-use-tabs-after-end-on-line]
[fixture: multi-line-values/data-zero-and-shallow]
[fixture: multi-line-values/data-comment-line-moved]
[fixture: multi-line-values/data-deep-inline-closer]
[fixture: multi-line-values/data-block-in-block-indented]
[fixture: multi-line-values/data-tab-statement-space-body]
[fixture: multi-line-values/data-closing-deeper-kept]
[fixture: multi-line-values/data-closing-equal-depth]

Mermaid はデータブロック全体の両端の空白を除くので、最初の行は余白を失いますが、
後の行は 0 桁から数えます。
キー 2 つを 0 桁に置く形は受理されますが、
字下げすると YAML が拒否される場合があります。
そのため、文字のある本文行が複数あるブロックは桁を保ちます。
共有条件により、開きの行から本文が始まる形、
複数行にわたるディレクティブやディレクティブだけの行を持つブロック、
`@{` の行より後の行全体を保つ行、`tabWidth: 0` もそのまま残します。
最初の行との相対的な余白やディレクティブのテキストを変えず、
行全体の保持を守るためです。
テキストのある行を字下げするタブや、自分だけの行にある `}` の前のタブは、
ここでは字下げなので、半角空白にします。
sequence 図はブロックをタブの後でも読むためです。
ブロックの行を読むときは、空白とタブだけの行は空の行になります。
詳しくは[データブロック](./flowchart.ja.md#データブロック)を参照してください。
`}` を自分の行に移すと、
後ろの `#` のコメントが文字参照として読まれるようになるブロックも、
書かれたまま残します。
`participant A@{`、`style} as x:#59;` では、
mermaid.js は `style` が行にある間は `;` を落とし、
行になくなると `#59;` を読むためです。
`x:#59;x` のように、後ろに文字が続いても同じです。
`x # a#59;` のようにコメントの先頭にない `#59;` は、コメントの一部のままなので、
ブロックを移します。

[fixture: multi-line-values/data-multiple-lines-kept]
[fixture: multi-line-values/data-inline-and-directive-kept]
[fixture: multi-line-values/data-kept-body-line]
[fixture: multi-line-values/data-zero-width-kept]
[fixture: multi-line-values/data-closing-before-entity-comment-kept]
[fixture: multi-line-values/data-closing-before-entity-inside-comment]
[fixture: multi-line-values/data-closing-before-entity-starting-longer-comment-kept]
[fixture: multi-line-values/data-tab-margin-moved]
[fixture: multi-line-values/data-tab-before-closer-moved]
[fixture: multi-line-values/data-tab-line-emptied]

前後のコメント、ディレクティブ、空行、
空の説明ブロックはそれぞれの規則に従います。
CRLF と CR は `endOfLine` に従い、
値内の Unicode の区切り文字は文字として保ちます。
`participant A@{ "type":`、U+2028、`"queue" }` の U+2028 を改行にすると、
mermaid.js がこのブロックを拒否します。

[fixture: multi-line-values/data-surrounding-trivia]
[test: data blocks: sequence U+2028]
[test: data blocks: sequence U+2028 between a key and its value]
[test: data blocks: sequence CR]

入力
([multi-line-values/description-and-data-indented-input.mmd](../tests/fixtures/sequence/multi-line-values/description-and-data-indented-input.mmd)):

```mmd
sequenceDiagram
loop x
accDescr {
  one
    two
      }
participant A@{
  "type": "queue"
}
end
```

出力
([multi-line-values/description-and-data-indented-output.mmd](../tests/fixtures/sequence/multi-line-values/description-and-data-indented-output.mmd)):

```mmd
sequenceDiagram
  loop x
    accDescr {
      one
      two
    }
    participant A@{
      "type": "queue"
    }
  end
```

入力
([multi-line-values/accdescr-block-comment-only-input.mmd](../tests/fixtures/sequence/multi-line-values/accdescr-block-comment-only-input.mmd)):

```mmd
sequenceDiagram
accDescr {
%% only a comment
      }
A->>B: x
```

出力
([multi-line-values/accdescr-block-comment-only-output.mmd](../tests/fixtures/sequence/multi-line-values/accdescr-block-comment-only-output.mmd)):

```mmd
sequenceDiagram
  accDescr {
    %% only a comment
  }
  A ->> B: x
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

[test: accessibility blocks: sequence runs before an ignored semicolon that text follows]
[test: accessibility blocks: sequence runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: sequence runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: sequence no-break space before a comment line stays]
[test: accessibility blocks: sequence no-break space before a directive line after text stays]
[test: accessibility blocks: sequence no-break space in a block printed with the colon is left out]
[test: accessibility blocks: sequence no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/block-trailing-whitespace]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: sequence no-break-space-at-line-ends]
[test: accessibility blocks: sequence no-break-space-before-brace-one-space]
[test: accessibility blocks: sequence line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: sequence line-separator-after-the-opening-brace]
[test: accessibility blocks: sequence whitespace-before-line-separators-kept]
[test: accessibility blocks: sequence whitespace-at-the-end-of-the-text]
[test: accessibility blocks: sequence line joined by a comment line keeps its spaces]
[test: accessibility blocks: sequence line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/brace-on-a-later-line-unclosed]
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

## 書かれたまま残すもの

[複数行の値](#複数行の値)の説明本文と対象データブロックの字下げを除き、
次のテキストは書かれたまま残します。
変えると図が変わるか、入力が拒否されるからです。

- 値のテキストと、その中の空白。
  `box` のテキストは、それを終える最後の U+2028 か U+2029 までの全体。
  ただし、空白 1 つにして印字する空白とタブの連なりは除きます。
  詳しくは
  [同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
  を参照してください。
- 参加者のデータブロックの内容。
- 数の形か `title` の綴りの送り元に、矢印が接していること。
- キーワードと本文の間に注釈があるタイトル。
  ただし、
  [タイトル](#タイトル) の節がコメント行と本文を字下げする場合を除きます。
- セミコロン行かコメントで結合される領域の保護対象の文。
  データブロックを持つ participant の行で `;` がつなぐ文は、
  分けると拒否されます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
  を参照してください。

  [fixture: statements-one-per-line/ignored-semicolon-next-to-semicolon-kept]

- 注釈を含む隙間の最初の改行の前の空白。
- `autonumber 5` の後の `%%` コメントの前に空白があるかどうかと、
  コメントとその後のコメント行の間の U+2028 か U+2029。
- 矢印。

[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)
の表にないキーワードの大文字小文字は、書かれたまま残します。
ヘッダーのキーワード `sequenceDiagram` の大文字小文字を変えると、
mermaid.js は拒否します。
コメントの前の空白とタブを空白 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
詳しくは [コメント](#コメント)を参照してください。
接するコメントの前の空白もそこに書きます。
`autonumber 5` の後の `%%` の前では空白が mermaid.js の読みも決めます。
