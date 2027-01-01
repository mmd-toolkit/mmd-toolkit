# class 図の整形規則

英語版: [class.md](./class.md)

prettier-plugin-mmd が class 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
閉じていないバッククォートの名前が、テキストの終わりまで続く場合を除き、
末尾には改行を 1 つ置き、空行は置きません。
Prettier が印字する末尾と同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
flowchart と同じ規則はそう書き、
理由は [flowchart の整形規則](./flowchart.ja.md) にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### 字下げ

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文は、
ヘッダーより 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: indentation/written-indentation-dropped]
[fixture: indentation/header-v2-kept]

namespace の `{` は、空白 1 つの後に、その名前の行に置きます。
namespace の文は、それを開く行より 1 段深く置き、その `}` は、その行と同じ段に、
行に単独で置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
namespace の文は開く行より 1 段深く、閉じる `}` は開く行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。
`{` の前の空白 1 つは、メンバーの本体の `{` と同じで、
mermaid.js の文書の書き方でもあります。
namespace が 1 行に書かれていても同じです。

[fixture: indentation/namespaces]
[fixture: indentation/namespace-brace-after-one-space]
[fixture: indentation/namespace-closing-brace-own-line]
[fixture: member-bodies/in-namespace-indented]

1 段は Prettier の `useTabs` と `tabWidth` のオプションが決め、
既定は空白 2 つです。

[fixture: indentation/namespaces] [fixture: indentation/tab-width-4]
[fixture: indentation/use-tabs]

入力の字下げは、構造に応じた字下げに置き換えます。
本文の字下げは、`tabWidth: 0` でも最低 1 文字にします。
`[*]` のようなメンバー行は、字下げがあれば属性ですが、
列 0 では mermaid.js とパーサーが拒否するからです。
そのため、
幅 0 では `"class Zero {\n  [*]\n}"` を `" class Zero {\n  [*]\n }"`
と印字します。
メンバー行の字下げをなくすと、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`useTabs` は 1 段にタブ 1 つを使います。

[fixture: indentation/member-edge-state-zero-width]
[fixture: indentation/member-edge-state-zero-width-tabs]
[corpus fixture: class/lex-member-edge-state-indented]

桁で読みが変わる [flowchart](./flowchart.ja.md#字下げ) と同じ、
共有の下限を使います。

[fixture: indentation/namespaces]
[fixture: indentation/written-indentation-dropped]

namespace またはメンバー本体を開く行を、
U+2028 または U+2029 の後のコメント領域が分ける場合は、
書かれた行と空白を保ちます。
mermaid.js が、除いたコメントの前後の文字を結合するためです。
その文字を改行にすると、対象にするどの版も、
その開く行を拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: class: ls-comment-in-namespace-opening]
[test: class: ps-comment-in-member-opening]

入力
([indentation/namespaces-input.mmd](../tests/fixtures/class/indentation/namespaces-input.mmd)):

```mmd
classDiagram
namespace Shapes {
class Triangle
    namespace Inner {
class Square
}
}
namespace One { class A }
```

出力
([indentation/namespaces-output.mmd](../tests/fixtures/class/indentation/namespaces-output.mmd)):

```mmd
classDiagram
  namespace Shapes {
    class Triangle
    namespace Inner {
      class Square
    }
  }
  namespace One {
    class A
  }
```

### メンバーの本体

クラスのメンバーの本体の `{` は、空白 1 つの後に、クラスの行に残します。
メンバーの行は、それぞれ 1 段深く、行に単独で置きます。
`}` は、クラスと同じ段に、行に単独で置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
メンバーの行はクラスの行より 1 段深く、
独立した閉じる `}` はクラスの行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。
`{` の前の空白 1 つは、mermaid.js の文書の書き方です。
`%%{init: {}}%% }` のように、行の `}` の前にあるディレクティブは、
メンバーの行と同じく行に単独で置きます。
Prettier は、閉じる `}` の前のコメントも、行に単独で印字します。
閉じていないディレクティブの後では、ディレクティブが取る改行と字下げを、
書かれたまま印字します。
詳しくは、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。

[fixture: member-bodies/compat-unclosed-directive-joins-body-line]
[fixture: member-bodies/directive-before-closing-brace-own-line]
[fixture: member-bodies/comment-and-directives-before-closing-brace]
[fixture: member-bodies/directive-only-before-closing-brace]
[fixture: member-bodies/one-line-body-directive-before-closing-brace]
[fixture: member-bodies/split]
[fixture: member-bodies/opening-brace-after-one-space]
[fixture: member-bodies/in-namespace-indented]

`class Duck { +swim() }` のように 1 行に書かれた本体も、そのように分けます。
mermaid.js は、メンバーの行を改行、`{`、`}` で終えるので、
同じメンバーを読みます。
この分け方は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `class A { x = 1 }` を 3 行に印字します。

[fixture: member-bodies/split] [corpus fixture: class/lex-member-body-one-line]
[corpus fixture: class/lex-member-body-close-on-member-line]

括弧の間に空白しかない空の本体は、どう書かれていても、
クラスの行に `{ }` と印字します。
`{}`、`{   }`、2 行に分けた括弧は、どれもメンバーのないクラスを宣言します。
対象にする版の mermaid.js の一部は `class A {}` を拒否し、
すべてが `class A { }` を受理するので、印字する形は `{ }` です。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: member-bodies/empty-unified]
[fixture: member-bodies/empty-other-forms-unified]
[fixture: member-bodies/in-namespace-indented]

CSS クラスの後では、本体にメンバーの行が要り、空白だけの行もそれに数えるので、
対象にする版の mermaid.js はすべて、`class C:::c {}` を拒否し、
`class C:::c { }` を受理します。
`{ }` は、どこでも成り立つ形です。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: member-bodies/empty-unified]
[corpus fixture: class/gram-class-css-class-empty-body]
[corpus fixture: class/gram-class-css-class-blank-body]

CSS クラスの後の、空白だけの行を中に持つ本体も `{ }` にします。
空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"classDiagram\nclass E:::c {\n  \n\n}\n"` は
`"classDiagram\n  class E:::c { }\n"` と印字します（fixture
`empty-whitespace-line-unified` は、
[フォルダー](../tests/fixtures/class/member-bodies)にあります）。

[fixture: member-bodies/empty-whitespace-line-unified]

メンバーがなく、ディレクティブを持つ本体は、それを残します。
1 行なら本体をクラスの行に残し、それぞれの波括弧の内側に空白を 1 つ、
2 つのディレクティブの間に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
波括弧の内側の空白を与えません。
Prettier は、コメントだけを持つ 1 行の波括弧を `{/* c */}` と印字します。
mermaid.js は波括弧を読む前にディレクティブを取り除くので、
対象の一部の版は `class A {}` と同じく `class A {%%{x}%%}` を拒否し、
`class C:::c {%%{x}%%}` は対象の全版が拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これらの版は片方の波括弧の内側に空白があれば受け付けますが、
両方の内側に置きます。
Prettier は `x = { y }` のように、空白を両方の波括弧の内側に置くか、
どちらにも置かないためです。
閉じていないディレクティブは後ろの文字を取り込みます。
そのため、取り込んだ空白は書かれたまま残し、`}` の前に空白を足しません。
`class F {%%{x y}` は `class F { %%{x y}` と印字します。
コメントは単独の行に置くもので（`{` の行の `%%` はメンバーです）、
コメントだけの本体は複数行に書かれ、本体として印字します。
それだけで 1 行に立つディレクティブがある本体も、本体として印字します。
行の終わりに立つディレクティブの後の改行だけなら、つなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
次の行に `}` がある `class A {%%{x}%%` は `class A { %%{x}%% }` と印字します。

[fixture: member-bodies/empty-unified]
[fixture: member-bodies/body-with-only-directives]
[fixture: member-bodies/unclosed-directive-space-kept]
[fixture: member-bodies/unclosed-directive-no-space-added]
[fixture: member-bodies/comment-only-over-lines-kept]
[fixture: member-bodies/directive-only-over-lines-kept]
[fixture: member-bodies/empty-body-after-a-directive-at-line-end]
[fixture: member-bodies/percent-member-kept]
[corpus fixture: class/lex-member-percent]

メンバーの先頭は、行の規則が無視する `;` を取り除いた後に読みます。
`%;% c` と書かれたメンバーも `%%` で始まります。
これを `{` の次の行へ移すと、対象にするどの版でも図が変わるため、
`{` の行に残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: member-bodies/percent-member-ignored-semicolon-kept]

本体か namespace の `}` の直後の、行の規則が無視する `;` は、
その行にほかの `;` がなく、
`;` の後ろに U+2028 と U+2029 以外の空白しかなければ消し、
`}` は単独の行に置きます。
`class Alpha { +style:#x };` は `;` なしで印字します。
対象にするどの版も、2 つのテキストを同じに描きます。
`class Alpha { +style:#x }; %%{a}%%` のように、
`;` の後ろに同じ行でディレクティブ、U+2028、U+2029 が続くところでは、
`}` と `;` を行に残します。
その行に別の `;` もあるときは、ディレクティブの中のものでも、
`}` はその前のメンバーの行に残します。
`class Alpha { +style:#x %%{a;}%% };` は、`;` を付けたまま 1 行に印字します。
閉じる `}` をそれぞれ単独の行に置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、入れ子のブロックの閉じる行をそう印字します。

[fixture: member-bodies/closing-brace-before-ignored-semicolon-dropped]
[fixture: member-bodies/namespace-closing-brace-before-ignored-semicolon-dropped]
[fixture: member-bodies/nested-closing-braces-after-ignored-semicolon]
[fixture: member-bodies/closing-brace-before-ignored-semicolon-kept-beside-a-directive-with-a-semicolon]
[fixture: member-bodies/closing-brace-before-ignored-semicolon-kept-after-a-directive-before-the-class]
[fixture: member-bodies/closing-brace-before-ignored-semicolon-kept-before-a-directive-with-a-semicolon]
[fixture: member-bodies/closing-brace-before-ignored-semicolon-kept-before-a-directive]
[fixture: member-bodies/namespace-closing-brace-before-ignored-semicolon-kept-before-a-directive]
[test: a form feed after the `;` that follows the `}` of a class body]
[test: U+2028 after the `;` that follows the `}` of a class body]
[test: U+2029 after the `;` that follows the `}` of a namespace]
[test: a form feed after the `;` that follows the `}` of a namespace]
[test: U+2028 after the `;` that follows the `}` of a namespace]
[test: U+2029 after the `;` that follows the `}` of a class body]

その `;` の後に、空白だけを挟んで外側の namespace の `}` が続き、
その `}` が自分の行に移るときも、同じに落とします。
`namespace N { namespace M { class A["style:#x"] }; }` は、
`}` をそれぞれ単独の行に置いて、`;` なしで印字します。
その外側の `}` より後の `;` は別の行にあるので数えません。
`}; } %%{a;}%%` では、1 つ目の `;` を消します。

[fixture: member-bodies/namespace-closing-braces-before-a-directive-with-a-semicolon]
[fixture: member-bodies/namespace-closing-braces-around-ignored-semicolon-dropped]
[fixture: member-bodies/namespace-closing-braces-after-a-percent-member]
[fixture: member-bodies/namespace-closing-braces-after-an-empty-description-block]

入力
([member-bodies/split-input.mmd](../tests/fixtures/class/member-bodies/split-input.mmd)):

```mmd
classDiagram
class Animal{
+int age
        +isMammal()
}
class Duck { +swim() }
class Fish {+name
+swim()}
```

出力
([member-bodies/split-output.mmd](../tests/fixtures/class/member-bodies/split-output.mmd)):

```mmd
classDiagram
  class Animal {
    +int age
    +isMammal()
  }
  class Duck {
    +swim()
  }
  class Fish {
    +name
    +swim()
  }
```

入力
([member-bodies/empty-unified-input.mmd](../tests/fixtures/class/member-bodies/empty-unified-input.mmd)):

```mmd
classDiagram
class A {}
class B {   }
class C:::c { }
class D {
}
class E {

}
class F { %%{init: {}}%% }
```

出力
([member-bodies/empty-unified-output.mmd](../tests/fixtures/class/member-bodies/empty-unified-output.mmd)):

```mmd
classDiagram
  class A { }
  class B { }
  class C:::c { }
  class D { }
  class E { }
  class F { %%{init: {}}%% }
```

### 空行

空行の連続は 1 つにし、
namespace とメンバーの本体の先頭と末尾の空行は取り除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルやブロックの初めと終わりの空行を除きます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/namespace-edges-dropped]
[fixture: blank-lines/edges-around-comment-and-directive-lines-dropped]
[fixture: blank-lines/around-comment-and-directive-lines-collapsed]
[fixture: blank-lines/end-of-text-dropped]
[fixture: multi-line-statements/empty-line-inside-joined]
[fixture: empty-description-blocks/followed-by-empty-lines-collapsed]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/class/blank-lines/collapsed-input.mmd)):

```mmd
classDiagram


class A



class B {

+x


+y

}
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/class/blank-lines/collapsed-output.mmd)):

```mmd
classDiagram
  class A

  class B {
    +x

    +y
  }
```

### トークンの間の空白

行の中で、下の規則が隙間に別の形を与えない限り、
2 つのトークンの間の空白とタブの連続は空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードとそれが取るものの間に空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
続くものの間にも空白 1 つを与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
接しているトークンは flowchart と同じく接したまま残します。
下の規則が別の形を与える例は、文字列、矢印、コロン、
コールバックの `(` の前の名前、`:::` などです。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/tabs-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: generic-types/whitespace-before-collapsed-inside-kept]

クラス名の名前の部分の間も同じです。
ただし、隙間の隣に `.` があるものは除きます。
`class Foo   Bar` はクラス `FooBar` を宣言し、`class Foo Bar` と印字します。
``class A   `B C` `` は ``class A `B C` `` と印字します。
メンバーの行、関係、注釈、ノート、コールバック、リンク、
名前空間のどこに名前があっても同じです。
名前の部分は並んで続く値なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブに空白 1 つを与えます。
Prettier が CSS の `font-family: Foo   Bar;` を `font-family: Foo Bar;`
と印字するのと同じです。
対象にする版のうち、そのテキストを受け付ける版はどれも、
書かれた形と印字する形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
部分はつなぎません。
つなぐとキーワードになることがあり、`class no te` は `note` を宣言しますが、
`class note` は対象にする版のすべてが拒否するからです（同じ節を参照）。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/name-parts-spaced-once]
[fixture: whitespace-between-tokens/name-parts-keyword-kept]

クラス名と名前空間名の `.` は、横にどの空白が書かれていても両側に接して印字し、
横のディレクティブも両側に接します。
`class A . B` は `class A.B`、``class A . `b c` `` は ``class A.`b c` ``、
`class A . %%{init: {}}%% B` は `class A.%%{init: {}}%%B` と印字します。
mermaid.js はその空白を除いて名前を読み、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
メンバーアクセスのドットの横に空白を置かない形を与えます。
Prettier は `x = a . b;` を `x = a.b;` と印字します。
対象にする版のうち、そのテキストを受け付ける版はどれも、
書かれた形と印字する形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
ディレクティブのない隙間では、`.` の横の U+2028 と U+2029 も取り除きます。
[行区切り](./sequence.ja.md#行区切り)は、
記号でも語の始まりでもない文字の前のものを残しますが、`.` の前と、
`.` の後の逆引用符の前では残しません。
どちらも名前の一部だからです。
残すのは、語の前のものが残る行だけです。

[fixture: whitespace-between-tokens/dot-touching-kept]
[fixture: whitespace-between-tokens/dot-spaced]
[fixture: whitespace-between-tokens/dot-spaced-before-backquoted-name]
[fixture: whitespace-between-tokens/dot-spaced-beside-directive]
[test: class name dots: a no-break space beside a dot]
[test: U+2028 before the `.` of a class name]
[test: U+2029 after the `.` of a class name]
[test: U+2028 between the `.` of a class name and a backquoted name]
[test: U+2029 before the `.` of a namespace name]
[test: U+2028 after the `.` of a class name on a line that the line rule reads by its separators]

クラスの `:::` は、前の名前にも後ろの CSS クラスにも接します。
`class A :::c` と `class A ::: c` は `class A:::c` になります。
CSS クラスは文が 1 つのクラスを指す仕方の一部で、
`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: whitespace-between-tokens/css-class-touches-separator]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
ディレクティブのない隙間の U+2028 と U+2029 は、記号か語の前では、
空白とタブと同じに印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 before the `:::` of a class]
[test: U+2029 after the `:::` of a class]

クラスの注釈 `<<interface>>` は、
`<<` の前（クラスの前にあるときは `>>` の後）に空白を 1 つ置き、
区切りの内側には何も置きません。
`class S<<i>>` と `class S <<  i  >>` は `class S <<i>>` に、
`<<interface>>Class01` と `<< interface>>Class01` は `<<interface>> Class01`
になります。
注釈は、区切りの外に空白 1 つを置き、内側には何も置かずに印字します。
内側の空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier は、型引数を囲む記号の内側に空白を置かず、
TypeScript の `Array<  string  >` を `Array<string>` と印字します。
本体の外の注釈は mermaid.js が文字を trim するので、
どの書き方も同じ Db になります。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)が許すとおり、
この空白のほうが読みやすくなります。
名前がどこで終わり注釈がどこで始まるかを示し、
両者がそれぞれ 1 つのまとまりとして読めるからです。
`Shape<<interface>>` と `<<interface>>Shape` は、
名前が区切りの記号につながります。
対象にする版のうち、そのテキストを受け付ける版はどれも、
書かれた形と印字する形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
mermaid.js の文書は、両方の置き場所をこの空白で書いています。
`class Shape <<interface>>` は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L544)
にあります。
`<<interface>> Shape` は、
[ここ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L552)
にあります。

[fixture: whitespace-between-tokens/annotation-spaced-once]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: whitespace-between-tokens/annotation-beside-directive-runs]

注釈の `<<` の前、クラスや名前空間の `{` の前、
ジェネリック型の最初の `~` の前の U+2028 と U+2029 は、
ディレクティブのない隙間では、そこの空白やタブと同じように印字します。
[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
その文章を受け付ける数える版のすべてが、
この文字があってもなくても同じ図を描くので、`class A`、U+2028、
`~T~` は `class A~T~` と印字します。

[test: U+2029 between a class name and its generic type]
[test: U+2028 between a class name and an empty generic type]
[test: U+2028 between a class name and its generic type in a relation]
[test: U+2028 before the `<<` of a class annotation]
[test: U+2029 before the `{` of an empty class body]
[test: U+2028 before the `{` of a class body]
[test: U+2028 before the `{` of a namespace]
[test: U+2028 before the `<<` of a class annotation on a line that the line rule reads by its separators]
[test: U+2028 before the `{` of a class after a label that holds direction]
[test: U+2028 and a directive before a generic type]

本体の中の注釈の行は、この種類の注釈ではありません。
内側の余白を除くと、対象にするどの版もテキストと形状を違って描くため、
書かれたままにします。
[メンバーの行](#メンバーの行)と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

以下は、角括弧のラベル、`note for`、`click`、`style`、
`cssClass` の文の語の間も同じです。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/after-name-collapsed]
[fixture: whitespace-between-tokens/words-collapsed]
[fixture: whitespace-between-tokens/tabs-collapsed]

クラス名だけの行は何も宣言しませんが、周りの文と同じ段に残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文は、
ヘッダーより 1 段深く置きます（[字下げ](#字下げ)を参照してください）。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/tabs-collapsed]

`class`、`namespace`、`note`、`link`、`click`、`cssClass` の文では、文字列、
バッククォートで囲んだ名前、`call` キーワードが前のものに接していても、また、
文字列の直後の語がその文字列に接していても、間に空白を 1 つ置きます。
`note"n"` は `note "n"` に、`note for A"n"` は `note for A "n"` に、
`` class`C D` `` と ``namespace`N M` {`` はキーワードの後に空白を置いて、
`link A"u""t"` は `link A "u" "t"` に、
`click B href"u""t"_self` は `click B href "u" "t" _self` に、
`cssClass"A,B"c` は `cssClass "A,B" c` に、
`click C call f()"t"` は `click C call f() "t"` に、
`click C~T~call f()` は `click C~T~ call f()` と印字します。
mermaid.js はどの書き方も同じ文として読みます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
キーワードとそれが取るものの間に空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
続く値の間の空白とタブにも空白 1 つを与えます。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字するためです。
`note` の後の文字列と、`class` や `namespace` の後の、
バッククォートで囲んだ名前は、キーワードが取る値なので、
間に空白を 1 つ置きます。
`call` キーワードは、対象とコールバックの間に立つので、
両側に空白を 1 つずつ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてこれらの形を与えます。

[fixture: whitespace-between-tokens/note-and-name-strings-touching-spaced]
[fixture: whitespace-between-tokens/link-strings-touching-spaced]
[fixture: whitespace-between-tokens/call-after-generic-touching-spaced]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
ディレクティブのない隙間の U+2028 と U+2029 は、記号か語の前では、
空白とタブと同じに印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[fixture: whitespace-between-tokens/strings-beside-directive]
[test: U+2028 between the note keyword and its string]
[test: U+2029 between the class of a note and its string]
[test: U+2028 between the class keyword and a backquoted name]
[test: U+2029 between a link and its URL]
[test: U+2028 between the URL and the tooltip of a link]
[test: U+2029 between the tooltip and the target of a link]
[test: U+2028 between the cssClass keyword and its string]
[test: U+2029 between a callback and its tooltip]
[test: U+2028 between a generic type and the call of a callback]

`classDef` 文の名前を区切る `,` は、前の名前に接して、
後ろに空白を 1 つ置きます。
`classDef c1 , c2 fill:#f00` は `classDef c1, c2 fill: #f00` になります。
ER、requirement、
usecase
の一覧と同じです（[スタイルとクラス](./er.ja.md#スタイルとクラス)を参照）。
mermaid.js はどの書き方も同じ文として読むので、形を強いるものはありません。
mermaid.js の文書にある例 1 件は、空白なしで書かれていますが、
Prettier はコンマの後ろに空白を置くので、形を決める根拠にはなりません。
その例は、
[`classDef firstClassName,secondClassName`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/classDiagram.md#L761)
です。

[fixture: whitespace-between-tokens/classdef-names-touching]

隙間のディレクティブは、[ディレクティブ](#ディレクティブ)のとおりに置きます。
`,` の前の隙間には空白を置かないので、ディレクティブは名前と `,` に接し、
後ろの隙間には空白 1 つがあるので、ディレクティブはその両側に空白を置きます。

[fixture: whitespace-between-tokens/classdef-names-beside-directive]
[fixture: whitespace-between-tokens/classdef-names-beside-directive-runs]

文を終わらせる `;` や `#` は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。

[fixture: whitespace-between-tokens/classdef-names-touching-before-terminator]

`,` の後ろの U+2028 と U+2029 は、空白とタブと同じに、
空白 1 つに印字します（[行区切り](./sequence.ja.md#行区切り)）。

[test: U+2028 after the comma of a classDef statement]
[test: U+2029 after the comma of a classDef statement]

`classDef` 文と `style` 文では、各スタイルの最初の `:` の前に空白を置かず、
値が空でなければ、後ろに空白を 1 つ置きます。
スタイルの間の `,` の前に空白を置かず、後ろに空白を 1 つ置きます。
`style C fill:#f9f  ,  stroke:#333` は、
`style C fill: #f9f, stroke: #333` になります。
スタイルの語と語の間の空白とタブの連続は、空白 1 つで印字します。
`style C border:1px   solid` は `style C border: 1px solid` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてこの形を与えます。
キーのコロンは、CSS の `color: red` のように、前に空白を置かず、
後ろに空白を 1 つ置きます。
コンマは前に空白を置かず、後ろに 1 つ置きます。
Prettier は CSS の `font-family: a,b` を `font-family: a, b;` と印字します。
続けて並ぶ値の間は空白 1 つです。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
コメントの中と `url(` の括弧の中の連続は、CSS が値の一部として読むので、
書かれたまま残します。
文字列、コメント、`url(` の括弧が囲む `,` の前後の空白も同じです。
`:` を 1 つ持つスタイルの `classDef` は、
`,` の前と後ろに空白があるかどうかを残します。
ルールのセレクターを終わらせる `:` の前後にも、空白があるかどうかを残し、
空白の連続は空白 1 つにします。
ただし、`style` の最初のスタイルのうち、
`:` の後ろに空白があるものは除きます（下を参照）。
mermaid.js は余白と語の間の空白の連続を Db に残します。
下の段落が残す形を除いて、描かれる図は同じです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: whitespace-between-tokens/style-colon-spaced]
[fixture: whitespace-between-tokens/style-value-words-spaced]
[fixture: whitespace-between-tokens/style-url-runs-kept]
[fixture: whitespace-between-tokens/style-comment-runs-kept]

同じ行で、`style` の最後の語の後ろ、
ディレクティブを始めない `%%` の前にある空白、タブ、改ページの連続は、
別の理由で行を書かれたまま残す場合を除き、空白 1 つで印字します。
`classDef` は改ページを残します。
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
スタイルの 2 つの語の間の空白とタブを、空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字する形です。
`%%` の前に文の `:` があるとき、`%%` とその後ろのテキストは、
最初のその `:` を含むスタイルの語です。
mermaid.js は、そのスタイルを行の終わりまで読みます。
`%%` の前に文の `:` が 1 つもないときは、`%%` はコメントで、規則 1 が、
ほかのコメントの前と同じに、
その前の空白を 1 つにします（[コメント](#コメント) を参照）。

[test: prints a form feed before a comment as one space]
[test: keeps a form feed before a comment where a version that counts reads the text as words]

`:` のない語だけのスタイルでも、上の `:` のあるスタイルと同じく、
規則 1 が空白とタブについて、`,` の前に空白を置かず後ろに 1 つ置く形と、
語の間の空白 1 つを与えます。
mermaid.js はこれらを独立したトークンとして読み、
`style A bold ,italic` は `style A bold, italic` と印字し、
`style A fill   #f00` は `style A fill #f00` と印字します。
語と語の間に空白があるかどうかは、書かれたまま残します。
mermaid.js は語をつなぐので、`fill #f00` と `fill#f00` は同じスタイルです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの CSS に対して Prettier が印字する形を与えます。
その形は書かれたままです (`fill: fill#f00;` と `x: fill #f00;`)。
語をつなぐと、どこで語が終わるかも見えなくなります。

[fixture: whitespace-between-tokens/style-words-comma-spaced]
[fixture: whitespace-between-tokens/style-words-as-written]
[fixture: whitespace-between-tokens/style-words-run-spaced]

語の間にコメントがある文は、書かれたまま残します。
語の間のディレクティブは、文を書かれたまま残す理由になりません。
`style A fill   %%{init: {}}%%  #f00` は `style A fill %%{init: {}}%% #f00`
と印字します。

[fixture: whitespace-between-tokens/style-words-directive]

ここではバックスラッシュは `,` をエスケープしません。
`fill:a\,b ,stroke:c` は `fill: a\, b, stroke: c` と印字します。

[fixture: whitespace-between-tokens/style-backslash-before-comma]

最後のスタイルがバックスラッシュで終わる `style` は、
その後に空白があるかないかを保ち、空白の連続は最初の 1 文字にします。
文末でも同じです。
mermaid.js がクラスのスタイルを書かれたまま `;` でつなぎ、
バックスラッシュが `;` をエスケープするからです。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
`style A fill:abc\  ,stroke:green` は、
`style A fill: abc\ , stroke: green` と印字します。

[fixture: whitespace-between-tokens/style-backslash-space-kept]

`style` は、`color:` か `text-align:` で始まるスタイルの前の空白の有無を、
書かれたまま残します。
対象にする版に、直前の `,` に接してそう始まるスタイルを、
クラスのラベルのスタイルに入れるものがあるためです。
文の最初のスタイルと、前に空白があるスタイルは、
名前と `:` の間に空白があってもなくても、そのようには読まれません。
`style A color :red` は `style A color: red` と印字します。
直前の `,` に接し、名前と `:` の間に空白があるスタイルも同じです。
その前に空白を置き、`style A fill:#f00,color :red` は、
`style A fill: #f00, color: red` と印字します。
スタイルの最初の `:` は、プロパティに値を与えるので、キーのコロンとして、
前に空白を置かず、後ろに空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
この形を与えます。
`style A fill:#f00,color:white` は `style A fill: #f00,color: white`
と印字します。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/style-color-touching-kept]
[fixture: whitespace-between-tokens/style-color-touching-only-kept]
[fixture: whitespace-between-tokens/style-color-spaced]
[fixture: whitespace-between-tokens/style-text-align-touching-kept]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture: whitespace-between-tokens/style-label-name-colon-gap-first-spaced]
[fixture: whitespace-between-tokens/style-backslash-at-end-kept]

`classDef` も、最後のスタイルがバックスラッシュで終わる場合は、
その後の空白の有無を保ちます。
クラスをノードに付ける文より後に書かれていると、
mermaid.js はスタイルをクラスのスタイルへ書かれたまま足し、
例の `fill: abc\ , stroke: green` から、バックスラッシュの後の空白を取り除くと、
11.7.0、11.17.2、12.0.0、
12.3.0 で図が変わります（10.9.8 はこのテキストを拒否します）。
その文より前に書かれていると、11.7.0、11.17.2、12.0.0、
12.3.0 はクラスにスタイルを足しません。
プリンターは、どちらの順序でも空白を書かれたまま保ちます。
`classDef c fill:abc\  ,stroke:green` は、
`classDef c fill: abc\ , stroke: green` と印字します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: whitespace-between-tokens/class-def-backslash-space-kept]
[fixture: whitespace-between-tokens/class-def-backslash-at-end-kept]
[fixture: whitespace-between-tokens/class-def-before-class-backslash-space-kept]

スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがあるとき、空白だけのスタイルがあるとき、
スタイルにディレクティブの外の改行があるか、行に保つ `;` があるときは、
文のスタイルを書かれたままにします。
文の中のほかのディレクティブは、スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
最初のスタイルの前の隙間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
最後のスタイルの後ろのディレクティブは文の一部ではなく、文は普通に整形します。
`%%` の前に文の `:` があるとき、U+2028 と U+2029 より前にある、
ディレクティブを始めない `%%` は、最初のその `:` を含むスタイルの一部で、
そのスタイルの中の空白は、
ほかのスタイルと同じに印字します（`style B fill:green   %%   note` は
`style B fill: green %% note` に、
`style B fill:red %%   note,   stroke:blue` は
`style B fill: red %% note, stroke: blue` に、
`style A a:b,  fill  %%  c  d` は `style A a: b, fill %% c d` になります）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`%%` の前に文の `:` が 1 つもないときは、`%%` はコメントで、
その前の空白は空白 1 つで印字し、
その後ろのテキストは書かれたままにします（`style A fill  %%  c  #f00` は
`style A fill %%  c  #f00` に、
`:` が `%%` の後ろにある `style A fill  %%  c:d  e` は `style A fill %%  c:d  e`
になります）。
保つ `;` のある行は、書かれたまま残します。
`style A fill:#f00;color:white;` を規則 1 の空白にした
`style A fill: #f00; color: white;` は、対象にするどの版も拒否するからです。
[`;` を含む行](./compatibility.ja.md#-を含む行)も参照してください。

[fixture: whitespace-between-tokens/style-comment-mark-and-directive-after-last-style-formatted]
[fixture: whitespace-between-tokens/style-percent-text-spaced]
[fixture: whitespace-between-tokens/style-percent-earlier-colon-spaced]
[fixture: whitespace-between-tokens/style-no-colon-comment-spaced]
[fixture: whitespace-between-tokens/style-no-colon-before-comment-spaced]
[fixture: whitespace-between-tokens/style-comma-before-dropped]
[fixture: whitespace-between-tokens/style-directive-before-the-styles]

[fixture: whitespace-between-tokens/style-kept-semicolon-kept]

[fixture: whitespace-between-tokens/style-comma-beside-directive]
[fixture: whitespace-between-tokens/style-colon-and-comma-spaced]

スタイルの間に U+2028 や U+2029 があれば、文を書かれたままにします。
mermaid.js がその文字をスタイルに残し、CSS は空白として読まないためです。
その文字を残したまま規則 1 の空白にすると、
対象にする版の一部が別の図を描きます。
書かれた `style A fill:#f00`、U+2028、`,color:white` に対して、
`style A fill: #f00`、U+2028、`, color: white` の形です。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: class: U+2028 inside a style statement]
[test: class: U+2029 inside a style statement]
[test: U+2028 before the comma of a class style statement]

`:` で始まるスタイルも、ほかのスタイルと同じく、`:` の後に空白を 1 つ置き、
語と語の間の空白とタブの連続は空白 1 つで印字します。
空白とタブについては、これも上の規則 1 の形です。
`style A :  red   x` は `style A : red x` と印字します。

[fixture: whitespace-between-tokens/style-colon-first-run-spaced]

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

`style` 文のスタイルは、対象にする版の一部で、図のスタイルシートに入ります。
mermaid.js はスタイルを順に並べるので、CSS は 1 つのテキストとして読みます。
最初の `:` がルールのセレクターを終わらせるスタイルは、
名前と値の組ではなくルールです。
`style A a:hover {color:red}` は、
宣言 `color:red` を持つルール `a:hover` になり、
`style A :is(span) {color:red}` は、ルール `:is(span)` になります。
`:` の前の空白はセレクターの一部です。
対象にする版の中には、`:` の後ろに空白があるとルールを描かない版があります。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形にすると、
図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`,` の後のスタイルでは、`:` の前後の空白の有無を書かれたまま残し、
空白とタブの連続は空白 1 つで印字します。
`style A fill:red,a   :   hover {color:red}` は、
`style A fill: red, a : hover {color:red}` と印字します。

[fixture: whitespace-between-tokens/style-rule-colon-touching-kept]
[fixture: whitespace-between-tokens/style-rule-colon-spaced]

最初のスタイルでは、mermaid.js が `:` の前の空白を取り除くので、
そこにある空白はセレクターの一部ではありません。
`style A a :hover {color:red}` と `style A a:hover {color:red}` は、
対象にする版のすべてで同じに描かれます。
そのため、`:` の後ろに空白がある最初のスタイルは、ほかのスタイルと同じ形で、
`:` の前の空白なし、後ろの空白 1 つに印字し、対象にする版のすべてが、
書かれた形と同じに描きます。
`style A a :  hover {color:red}` は、
`style A a: hover {color:red}` と印字します。
`:` の後ろに空白がないときは、前の空白を残し、
空白とタブの連続は空白 1 つにします。
対象にする版の中には、`a: hover` を `a :hover` と違って描く版があるからです。
`style A a  :hover {color:red}` は、
`style A a :hover {color:red}` と印字します。

[fixture: whitespace-between-tokens/style-rule-first-style-spaced]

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
`style A fill:red,a {color  :  red}` は、
`style A fill: red, a {color: red}` と印字します。
その `:` はブロックの中にあり、空白はセレクターの一部ではないからです。
`style A fill:red,--x : {a:b}` は、
`style A fill: red, --x: {a:b}` と印字します。
CSS はカスタムプロパティの値をそのまま読むからです。
`style A content   :   "{"` は、`style A content: "{"` と印字します。
`{` を文字列が囲むからです。
`style A a:hover,b:hover {color:red}` は、
`style A a: hover, b:hover {color:red}` と印字します。
最初の `:` と `{` の間の `,` がテキストを終わらせるからです。
文字列は `:` も囲みます。
`style A fill:red,div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}`
は、文字列を書かれたまま残し、`{background: yellow}` と印字します。
波括弧の中でも `,` はスタイルを終わらせ、
その後のスタイルはほかのスタイルと同じ形で印字します。

[fixture: whitespace-between-tokens/style-rule-colon-in-block-spaced]
[fixture: whitespace-between-tokens/style-rule-comma-in-block-spaced]
[fixture: whitespace-between-tokens/style-rule-brace-before-colon-and-custom-property-spaced]
[fixture: whitespace-between-tokens/style-rule-brace-in-string-or-comment-spaced]
[fixture: whitespace-between-tokens/style-rule-brace-escaped-or-in-url-spaced]
[fixture: whitespace-between-tokens/style-rule-comma-before-brace-spaced]
[fixture: whitespace-between-tokens/style-rule-colon-in-string-kept]

文字列、コメント、`url(`、丸括弧、
角括弧が囲む `,` はテキストを終わらせないので、
セレクターはその後のスタイルへ続きます。
`style A :is(div,span):hover {color:red}` は、
`style A :is(div, span):hover {color:red}` と印字します。
`,` の後は空白 1 つで、`:hover` の `:` の前の空白は書かれたまま残ります。
`style A :is(div,a:hover) {color:red}` の `a:hover` の `:` は、
丸括弧が開いているので、書かれたまま残します。
文字列、コメント、`url(` のどれも囲まない `,` の前後の空白は、
丸括弧や角括弧が囲む場合も、ほかの `,` と同じく、前には置かず、
後に空白 1 つを置きます。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`style A :is(div ,  span) {color:red}` は、
`style A :is(div, span) {color: red}` と印字します。
文字列が囲む `,` はその文字列の文字です。
mermaid.js はその前後の空白を、
そのままスタイルシートに入れ（10.9.8 では図形の `style` 属性に入れ）、
属性セレクターの値や `content` の一部にします。
そのため、その空白は `,` の前も後も書かれたまま残します。
`style A div:not([x="a,  b  c"]) {background:yellow}` は、
`style A div:not([x="a,  b  c"]) {background: yellow}` と印字します。
`style A content:"a ,  b"` は `style A content: "a ,  b"` と印字します。
もう一方の形は、`content` を対象にする版のすべてで違って描き、
属性セレクターを 11.7.0、11.17.2、12.0.0、
12.3.0 で違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
10.9.8 は、`style` 属性がルールを持たず、
ブラウザーがどちらの形のスタイルも捨てるので、
属性セレクターの両方の形を同じに描きます。
そのようなスタイルの中のディレクティブは、文を書かれたまま残す理由になりません。
`style A div:not([x="a,  %%{init: {}}%% b  c"]) {background:yellow}` は
`style A div:not([x="a,  %%{init: {}}%% b  c"]) {background: yellow}`
と印字します。

[fixture: whitespace-between-tokens/style-rule-comma-in-selector-kept]
[fixture: whitespace-between-tokens/style-string-comma-kept]
[fixture: whitespace-between-tokens/style-comma-outside-string-spaced]
[fixture: whitespace-between-tokens/style-rule-directive-kept]

コメントと `url(` の括弧が囲む `,` は、前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b)` は、`style A fill: url(a ,  b)` と、
`style A fill:url(a,b)` は、`style A fill: url(a,b)` と、
`style A fill:red /* a ,  b */` は、
`style A fill: red /* a ,  b */` と印字します。
コメントの後ろや閉じ括弧の後ろにある `,` は、ほかの `,` と同じ形で印字します。
`style A fill:url(a ,  b:  c) ,  stroke :  blue` は、
`style A fill: url(a ,  b:  c), stroke: blue` と印字します。
`url(` の括弧の両端の空白とタブは取り除きます。
ただし、
設定の中の値を比べるセレクターがその空白の入る属性を指すときは残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
`style A fill:url( a,b )` は、
`style A fill: url(a,b)` と印字します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)を参照）。
スタイルの後ろの `%%` は、括弧の外にある最後のスタイルの一部です。
`style A fill:url(a ,  b) %% c` は、
`style A fill: url(a ,  b) %% c` と印字します。
括弧の中のディレクティブは、文を書かれたまま残す理由になりません。
`style A fill:url(a %%{init: {}}%% ,  b)` は
`style A fill: url(a %%{init: {}}%% ,  b)` と印字します。
`,` の横の空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、CSS の宣言の `url(` の中とコメントの中の `,` を、
書かれたまま印字します（`url(a ,  b)` と `url(a,b)` はそのままです）。
`rgb(` の中の `,` は、前には空白を置かず、後に空白 1 つを置いて印字します。
`,` の後に空白 1 つを置く形は、`url(a,b)` を別の書き方にしたものではありません。
`style A fill:url(a,b)` と `style A fill:url(a, b)` は、
対象にする版のすべてで違って描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
閉じていない `url(` とコメントは、スタイルの終わりまで続くので、
その後ろの `,` は、前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b` は `style A fill: url(a ,  b` と、
`style A fill:red /* a ,  b` は `style A fill: red /* a ,  b` と印字します。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形も与えます。
Prettier は、
閉じていないコメントと `url(` を構文エラーにするので（CSS の `a { fill: /*x,y }`
と `a { fill: url(x,y }`）、その形は印字しません。
同じテキストを閉じたものでは、
`,` の前後の空白を書かれたまま印字します（`/* x  ,  y */` と `url(a  ,  b)`
はそのままです）。
そのため、コメントや `url(` を閉じても、中の `,` の前後の空白は変わりません。

[fixture: whitespace-between-tokens/style-comma-in-url-or-comment-kept]
[fixture: whitespace-between-tokens/style-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a class style statement]
[test: U+2029 after the comma in the parentheses of url( of a class style statement]
[test: U+2028 before the comma in a comment of a class style statement]
[test: U+2029 after the comma in a comment of a class style statement]

文字列は、同じ種類の次の引用符で終わります。
その引用符は、バックスラッシュが打ち消していないものです。
閉じていない文字列は、スタイルの末尾まで続きます。
文字列の終わりの前にある `,` はその文字列の文字なので、書かれたまま残します。
`style A content:"a\",  b"` と `style A content:"a ,  b ,  c"` が、その例です。
閉じていない `style A content:"a ,  b` と、
文字列の中の `/*` がコメントを始めない `style A content:"a /* ,  */ b"` も、
書かれたまま残します。
文字列の終わりの後ろにある `,` は、ほかの `,` と同じ形で印字します。
`style A content:"a\\",  b:c` では、
バックスラッシュ 2 つと引用符が文字列を終わらせるので、
`style A content: "a\\", b: c` と印字します。
コメントの中の引用符は文字列を始めません。
コメントの後ろにある `,` は、ほかの `,` と同じ形で印字するので、
`style A fill:red /* "a ,  b" */,stroke:blue` は、
`style A fill: red /* "a ,  b" */, stroke: blue` と印字します。
文字列の終わりの後ろにある空白とタブの連なりは、
スタイルの 2 つの語の間にあるので、ほかの語の間の連なりと同じく、
空白 1 つで印字します。
`style A content:"a ,  b"   x   y` は、
`style A content: "a ,  b" x y` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/style-string-end-kept]
[fixture: whitespace-between-tokens/style-string-unclosed-kept]
[fixture: whitespace-between-tokens/style-string-end-spaced]
[fixture: whitespace-between-tokens/style-string-run-after-spaced]

`:` の後ろに空白がなく、閉じていない文字列が続くときは、ほかの値と同じく、
`:` の後ろに空白を 1 つ置きます。
`style A content:'a` は `style A content: 'a` と、
`classDef k content:'a` は `classDef k content: 'a` と印字します。
11.7.0 は、そのようなスタイルをスタイルシートに 2 回、
図形の分とラベルの文字の分として書きます。
1 回目の閉じていない文字列は 2 回目の引用符まで続くので、
2 回目の `:` の後ろの空白は、その文字列の文字です。
CSS はどちらの形でも宣言を捨てるので画素は同じで、
対象にするほかの版は両方の形を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/string-unclosed-after-colon-spaced]

`classDef` は、スタイルの名前と値の間の `:` のまわりの空白について、
対象にする版が受理するところでは両方の形を同じに描きます。
2 つ目の `:` を持つ `classDef` は、文字列、コメント、
`url(` のどれも囲まない `,` のまわりの空白についても同じです。
その `,` を括弧や角括弧が囲む場合も、何も囲まない場合も同じです。
10.9.8 はそのような `classDef` をどちらの形も拒否し、
ほかの対象にする版は両方の形を同じに描きます。
これらはほかのスタイルと同じ形で印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`classDef k fill  :  red,stroke:blue` は、
`classDef k fill: red, stroke: blue` と印字し、
`classDef k fill:rgb(1 ,  2,3),stroke:blue` は、
`classDef k fill: rgb(1, 2, 3), stroke: blue` と印字します。

[fixture: whitespace-between-tokens/style-colon-spaced]
[fixture: whitespace-between-tokens/style-colon-after-comma-spaced]
[fixture: whitespace-between-tokens/class-def-colon-tab-spaced]
[fixture: whitespace-between-tokens/class-def-member-comma-two-colons-spaced]

`classDef` のスタイルは、対象にする版の一部で、図のスタイルシートに入ります。
mermaid.js はスタイルを順に並べるので、CSS は 1 つのテキストとして読みます。
最初の `:` がルールのセレクターを終わらせるスタイルは、
名前と値の組ではなくルールです。
`classDef k a:hover {color:red}` は、
宣言 `color:red` を持つルール `a:hover` になり、
`classDef k :is(span) {color:red}` は、ルール `:is(span)` になります。
その `:` の前後の空白は、最初のスタイルでもほかのスタイルでも書かれたまま残し、
空白とタブの連続は空白 1 つで印字します。
`classDef k a   :   hover {color:red}` は、
`classDef k a : hover {color:red}` と印字します。
`:` の前の空白はセレクターの一部です。
対象にする版の中には、`:` の後ろに空白があるとルールを描かない版があります。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形にすると、
図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
10.9.8 は、`:` を 2 つ持つこのような `classDef` を、どちらの形も拒否します。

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
`classDef k fill:red,--x : {a:b}` は、
`classDef k fill: red, --x: {a:b}` と印字します。
CSS はカスタムプロパティの値をそのまま読むからです。
`classDef k content   :   "{"` は、`classDef k content: "{"` と印字します。
`{` を文字列が囲むからです。
`classDef k a:hover,b:hover {color:red}` は、
`classDef k a: hover, b:hover {color:red}` と印字します。
最初の `:` と `{` の間の `,` がテキストを終わらせるからです。
文字列は `:` も囲みます。
`classDef k fill:red,div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}`
は、文字列を書かれたまま残し、`{background: yellow}` と印字します。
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
`classDef k :is(div,span):hover {color:red}` は、
`classDef k :is(div, span):hover {color:red}` と印字します。
`,` の後は空白 1 つで、`:hover` の `:` の前の空白は書かれたまま残ります。
`classDef k :is(div,a:hover) {color:red}` の `a:hover` の `:` は、
丸括弧が開いているので、書かれたまま残します。
属性セレクターの値の中で文字列が囲む `,` は、`style` と同じく、
前後の空白とともに書かれたまま残します。
`classDef k div:not([x="a,  b  c"]) {background:yellow}` は、
`classDef k div:not([x="a,  b  c"]) {background: yellow}` と印字します。
もう一方の形は、属性セレクターを 11.7.0、11.17.2、12.0.0、
12.3.0 で違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
10.9.8 は、どちらの形も拒否します。
そのようなスタイルの中のディレクティブは、文を書かれたまま残す理由になりません。
`classDef k div:not([x="a,  %%{init: {}}%% b  c"]) {background:yellow}` は
`classDef k div:not([x="a,  %%{init: {}}%% b  c"]) {background: yellow}`
と印字します。

[fixture: whitespace-between-tokens/class-def-rule-comma-in-selector-kept]
[fixture: whitespace-between-tokens/class-def-rule-directive-kept]

文字列が囲む `,` は、`classDef` でも `style` と同じく、
前後の空白を書かれたまま残します。
`classDef k content:"a ,  b"` は、`classDef k content: "a ,  b"` と印字します。
11.7.0 以降の mermaid.js は、そのような `,` を、
図形の `style` 属性では `;` として、
スタイルシートでは ` !important;` として描き、
その前後の空白は書かれたまま残します。
10.9.8 は、その行をクラスとして読み、
`:` の後ろのテキストをそのメンバーとして描きます。
そのため、もう一方の形の `classDef k content: "a, b"` は、
対象にする版のすべてで文字列を違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
文字列の終わり、その後ろの `,`、その後ろの連なりは、`style` と同じに読みます。
`classDef k content:"a\",  b"` と `classDef k content:"a ,  b ,  c"`
は文字列を書かれたまま残し、
閉じていない `classDef k content: "a ,  b` も同じです。
`classDef k content:"a\\",  b:c` は、
`classDef k content: "a\\", b: c` と印字します。
`classDef k opacity  :  1 ,  content:"a ,  b" ,  stroke-width  :  1` は、
`classDef k opacity: 1, content: "a ,  b", stroke-width: 1` と印字します。
`classDef k content:"a ,  b"   x   y` は、
`classDef k content: "a ,  b" x y` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
最後のスタイルの後ろの `%% c` は、文字列の後ろにあるそのスタイルの一部なので、
`classDef k content:"a ,  b" %% c` は、
`classDef k content: "a ,  b" %% c` と印字します。
文字列の中やスタイルの間にあるディレクティブは、
文を書かれたまま残す理由になりません。
`classDef k content:"a %%{init: {}}%% ,  b"` は
`classDef k content: "a %%{init: {}}%% ,  b"` と印字します。

[fixture: whitespace-between-tokens/class-def-string-comma-kept]
[fixture: whitespace-between-tokens/class-def-string-end-kept]
[fixture: whitespace-between-tokens/class-def-string-unclosed-kept]
[fixture: whitespace-between-tokens/class-def-string-end-spaced]
[fixture: whitespace-between-tokens/class-def-comma-outside-string-spaced]
[fixture: whitespace-between-tokens/class-def-string-run-after-spaced]
[fixture: whitespace-between-tokens/class-def-string-comma-comment-mark-kept]
[fixture: whitespace-between-tokens/class-def-string-comma-directive-kept]

コメントと `url(` の括弧が囲む `,` は、`classDef` でも `style` と同じく、
前後の空白を書かれたまま残します。
`classDef k fill:url(a ,  b)` は、`classDef k fill: url(a ,  b)` と、
`classDef k fill:url(a,b)` は、`classDef k fill: url(a,b)` と、
`classDef k fill:red /* a ,  b */` は、
`classDef k fill: red /* a ,  b */` と印字します。
コメントの後ろや閉じ括弧の後ろにある `,` は、ほかの `,` と同じ形で印字します。
`style` と同じく、`url(` の括弧の両端の空白とタブは取り除きます。
ただし、設定のセレクターがその空白の入る属性の値を比べるときは、
空白とタブを残します（[色](#色)を参照）。
そのようなセレクターがなければ、
`classDef k fill:url( a,b )` は `classDef k fill: url(a,b)` と印字します。
スタイルの後ろの `%%`（最後のスタイルの一部です）と括弧の中のディレクティブは、
`style` と同じに読みます。
`,` の横の空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が `style` と同じく与える形です。
`,` の後に空白 1 つを置く形は、`url(a,b)` を別の書き方にしたものではありません。
`classDef k fill:url(a,b)` と `classDef k fill:url(a, b)` は、
対象にする版のすべてで違って描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
閉じていない `url(` とコメントは、スタイルの終わりまで続くので、
その後ろの `,` は、前後の空白とともに書かれたまま残します。
`classDef k fill:url(a ,  b` は `classDef k fill: url(a ,  b` と、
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

[fixture: whitespace-between-tokens/class-def-comma-in-url-or-comment-kept]
[fixture: whitespace-between-tokens/class-def-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a class classDef statement]
[test: U+2029 after the comma in the parentheses of url( of a class classDef statement]
[test: U+2028 before the comma in a comment of a class classDef statement]
[test: U+2029 after the comma in a comment of a class classDef statement]

`:` を 1 つ持つスタイルの `classDef` は、文字列、コメント、
`url(` のどれも囲まない `,` の前と後ろに空白があるかどうかを書かれたまま残し、
そこの空白とタブの連なりは空白 1 つで印字します。
`classDef k fill:rgb(1 ,  2,3)` は、`classDef k fill: rgb(1 , 2,3)` と、
`classDef k fill:red,x` は、`classDef k fill: red,x` と、
`classDef k content:"a ,  b" ,  c` は、
`classDef k content: "a ,  b" , c` と印字します。
10.9.8 は、そのような行をクラスとして読み、
`:` の後ろのテキストをそのメンバーとして描きます。
`,` のまわりの空白は書かれたとおりに描き、連なりは空白 1 つとして描きます。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
空白とタブについて `,` の前に空白を置かず後ろに 1 つ置く形を与えますが、
その形はメンバーに別のテキストを描きます。
`classDef k fill:rgb(1 ,  2,3)` に対する、
`classDef k fill: rgb(1, 2, 3)` がその例です。
括弧や角括弧が囲む `,` でも、ほかの `,` と同じです。
対象にするほかの版は、両方の形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
最後のスタイルの後ろの `%% c` は、そのスタイルの一部なので、
`classDef k fill:rgb(1 ,  2,3) %% c` は、
`classDef k fill: rgb(1 , 2,3) %% c` と印字します。
スタイルの中のディレクティブは、文を書かれたまま残す理由になりません。
`classDef k fill:rgb(1 ,  %%{init: {}}%% 2,3)` は
`classDef k fill: rgb(1 , %%{init: {}}%% 2,3)` と印字します。
U+2028 と U+2029 がスタイルの間にある場合も同じです。

[fixture: whitespace-between-tokens/class-def-member-comma-kept]
[fixture: whitespace-between-tokens/class-def-member-comma-gaps-kept]
[fixture: whitespace-between-tokens/class-def-member-comma-runs-collapsed]
[fixture: whitespace-between-tokens/class-def-member-comma-after-string-kept]
[fixture: whitespace-between-tokens/class-def-member-comma-trailing-comment-mark-kept]
[fixture: whitespace-between-tokens/class-def-member-comma-directive-kept]
[test: U+2028 before the comma of a classDef statement with one colon]
[test: U+2029 after the comma of a classDef statement with one colon]

クラスの本体や namespace を閉じる `}` の後の U+2028 と U+2029 は、
mermaid.js にとって空白です。
整形器は、行末の空白と一緒に落とします。

[test: U+2029 after the `}` of a class body]
[test: U+2028 after the `}` of a namespace]

入力
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/class/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
classDiagram
class   Foo   Bar
class A  <<interface>>
class B["Label"]
class C:::highlight
note for   C   "a note"
click   C   href "https://example.com"  "tip"
style   C   fill:#f9f
cssClass  "A,B"  highlight
Foo   Bar
A - B --> C
```

出力
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/class/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
classDiagram
  class Foo Bar
  class A <<interface>>
  class B["Label"]
  class C:::highlight
  note for C "a note"
  click C href "https://example.com" "tip"
  style C fill: #f9f
  cssClass "A,B" highlight
  Foo Bar
  A - B --> C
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
そこにある改行も残り、文は 2 行のままです。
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

[fixture: whitespace-between-tokens/callback-arguments-spaced]
[fixture: whitespace-between-tokens/callback-argument-runs-kept]
[fixture: whitespace-between-tokens/callback-name-middle-run-kept]
[fixture: whitespace-between-tokens/callback-name-and-argument-tabs-kept]

`callback` 文の文字列は、クリックで呼ぶ関数の名前で、その中の空白は、
両端も内側も書かれたまま残します。
`callback A "alpha  beta"` は、`alpha`、2 つの空白、
`beta` を名前とする関数を呼び、
`callback A "alpha beta"` は `alpha beta` を名前とする関数を呼びます。
文字列の先頭か末尾に空白が 2 つあるときも同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: whitespace-between-tokens/callback-string-leading-run-kept]
[fixture: whitespace-between-tokens/callback-string-middle-run-kept]
[fixture: whitespace-between-tokens/callback-string-trailing-run-kept]
[fixture: whitespace-between-tokens/callback-string-tab-and-directive-kept]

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

[fixture: whitespace-between-tokens/callback-blank-parentheses-touch]

括弧の間に改行があっても同じで、そこにあるコメント行は文より 1 段深く置き、
その下の `)` は文の段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、括弧の中の空白、タブ、
改行だけの隙間を取り除きます。
Prettier が呼び出し `f(\n);` を `f();` と印字するためです。

[fixture: whitespace-between-tokens/callback-blank-parentheses-lines]

括弧の間の U+2028 と U+2029 は、空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[test: U+2028 between the parentheses of a blank class callback]
[test: U+2029 between the parentheses of a blank class callback]

引数の先頭と末尾の改行は、そこの空白と一緒につなぎます。
引数の内側の改行は、関数がそれを受け取るので残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が JavaScript のテンプレートリテラルの中のテキストを残すのと同じく、
その行を書かれたまま残します。
2 つの引数の間か括弧の横にあるコメント行と、行を 1 つ占めるディレクティブは、
文より 1 段深く置き、その後で行頭に来る `)` は文の段に置きます。
コメントかディレクティブが引数の内側にあるか、
同じ行にほかのテキストがある引数は、`)` まで書かれたまま印字します。
つなぐと別のものに読まれる複数行の引数も、書かれたままにします。
class 図は `direction` と値を持つ行を向きの行として読むので、
`click A call f(x,`、改行、`direction TB)` は残します。
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
の一覧の場合で残す引数でも、2 つの引数の間のコメント行やディレクティブの行と、
その次の行は 1 段深く置きます。

[fixture: whitespace-between-tokens/callback-arguments-over-lines]
[fixture: whitespace-between-tokens/callback-args-comment-line-indented]
[fixture: whitespace-between-tokens/callback-arguments-comment-lines]
[fixture: whitespace-between-tokens/callback-arguments-over-lines-line-rule-kept]
[fixture: whitespace-between-tokens/callback-arguments-direction-line-kept]
[fixture: whitespace-between-tokens/callback-name-kept]
[fixture: whitespace-between-tokens/callback-name-tab-kept]
[fixture: whitespace-between-tokens/callback-name-directive-kept]
[fixture: whitespace-between-tokens/callback-name-comment-line-kept]
[corpus fixture: class/lex-callback-name-multi-line]

入力
([whitespace-between-tokens/callback-name-kept-input.mmd](../tests/fixtures/class/whitespace-between-tokens/callback-name-kept-input.mmd)):

```mmd
classDiagram
class A
class B
click A call fn  ( x )
click B call gn
(y)
click B call hn   ()
```

出力
([whitespace-between-tokens/callback-name-kept-output.mmd](../tests/fixtures/class/whitespace-between-tokens/callback-name-kept-output.mmd)):

```mmd
classDiagram
  class A
  class B
  click A call fn  (x)
  click B call gn
(y)
  click B call hn   ()
```

### 矢印の前後の空白

関係の矢印の前後と、各多重度の両側には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
2 つのものの間にあるほかの記号の両側と、続く値の間に空白を 1 つ与えるため、
空白を 1 つずつ置きます。
`Customer"1"-->"*"Ticket` は `Customer "1" --> "*" Ticket` になります。

[fixture: arrow-spacing/spaced] [fixture: arrow-spacing/cardinality-on-one-side]
[fixture: arrow-spacing/whitespace-runs-collapsed]

矢印の関係の端と線はそれぞれトークンで、間に空白を書けますが、
その間に空白やタブだけがある場合は、1 つの矢印として接した形で印字します。
`<| -- *` の中の空白は、矢印の両端を、それらが属する線から離して見せるからです。
`A <|  --  * B` は `A <|--* B` になります。

[fixture: arrow-spacing/spaced]
[fixture: arrow-spacing/end-or-line-apart-joined]
[fixture: arrow-spacing/tabs-between-arrow-tokens]
[fixture: arrow-spacing/end-and-line-at-eof]

このトークンの間のディレクティブや無視される `;` は、
[ディレクティブ](#ディレクティブ)に従います。
隙間の U+2028 と U+2029 は、
[行区切り](./sequence.ja.md#行区切り)が空白とタブと同じに印字する所を除いて、
その場所に残します。

[fixture: arrow-spacing/directive-between-arrow-tokens]
[fixture: arrow-spacing/unclosed-directive-between-arrow-tokens]
[fixture: arrow-spacing/ignored-semicolon-between-arrow-tokens]
[test: U+2028 between a class relation end and its line]
[test: U+2029 between a class relation line and its end]

入力
([arrow-spacing/spaced-input.mmd](../tests/fixtures/class/arrow-spacing/spaced-input.mmd)):

```mmd
classDiagram
Animal<|--Duck
Customer "1"-->"*" Ticket
A <|  --  * B
C..>D
```

出力
([arrow-spacing/spaced-output.mmd](../tests/fixtures/class/arrow-spacing/spaced-output.mmd)):

```mmd
classDiagram
  Animal <|-- Duck
  Customer "1" --> "*" Ticket
  A <|--* B
  C ..> D
```

矢印は、構文木が読み取ったとおりに印字します。
出力を見ると、mermaid.js が名前に接した矢印をどう解釈するか分かります。
`o` は、後に語の文字が続かないときだけ関係の端です。
`A --oB` は、矢印の終端記号を持たない、クラス `oB` への関係として扱われ、
`A -- oB` と出力します。
`A --- B` の 3 つ目の `-` はクラス `-B` の名前の部分で、
`A -- - B` と印字します。

[fixture: arrow-spacing/read-as-written]

入力
([arrow-spacing/read-as-written-input.mmd](../tests/fixtures/class/arrow-spacing/read-as-written-input.mmd)):

```mmd
classDiagram
A --o B
A --oB
A --- B
```

出力
([arrow-spacing/read-as-written-output.mmd](../tests/fixtures/class/arrow-spacing/read-as-written-output.mmd)):

```mmd
classDiagram
  A --o B
  A -- oB
  A -- - B
```

`call` の後に空白が続くとキーワードになり、字句解析は、
単位が始まる位置でそれを読みます（仕様の
[文の文脈](../../spec/docs/diagrams/class.ja.md#文の文脈) の規則 10）。
そのため、単語 `call` で終わる名前に接した矢印とラベルの `:` は、
接したまま残します。
前に空白を置くと、`A call()--> B` はクラス A のコールバックに、
`call-->C` はコールバックの始まりになるからです。

[fixture: arrow-spacing/touching-call-kept]
[fixture: class/arrow-spacing/call-directive-in-word-kept]
[fixture: class/arrow-spacing/call-directive-before-parens-kept]
[fixture: arrow-spacing/touching-call-colon-kept]
[corpus fixture: class/lex-call-prefix]

ASCII の単語の中では、英字、数字、`_` の後の `call` はキーワードを始めないので、
通常の矢印の空白を適用します。

[fixture: arrow-spacing/call-inside-ascii-word]

入力
([arrow-spacing/touching-call-kept-input.mmd](../tests/fixtures/class/arrow-spacing/touching-call-kept-input.mmd)):

```mmd
classDiagram
A call()--> B
call-->C
D call--|>E
```

出力
([arrow-spacing/touching-call-kept-output.mmd](../tests/fixtures/class/arrow-spacing/touching-call-kept-output.mmd)):

```mmd
classDiagram
  A call()--> B
  call--> C
  D call--|> E
```

### ラベル

関係やクラス名の後のラベルの `:` の両側には、空白を 1 つずつ置きます。
`A-->B:x` は `A --> B : x` に、`A:+int x` は `A : +int x` になります。
このコロンは、関係とそのラベルの間、
またはクラスとその行が足すメンバーの間に立つ記号とも読めるので、
コロンの前の空白は、mermaid.js の文書の例が、
ほかのどの形よりも 2 倍以上の頻度で書く形です。
例では、関係のラベル 26 件がコロンの前に空白を持ち、接するものはなく、
メンバーの行は 16 件が空白を持ち、2 件が接しています。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。

[fixture: labels/spaced] [fixture: labels/directive-around-colon]

sequence 図では `:` を前のものに接して書きます（詳しくは、
[sequence 図の整形規則のコロン](./sequence.ja.md#コロン) を参照）。
どちらも、その図種のドキュメントの書き方に従っています。
`accTitle` と `accDescr` の後の `:` は、キーワードに接し、
後に空白を 1 つ置きます。
キーのコロンの脇の空白とタブの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます（Prettier は
`x = {a : 1}` を `x = { a: 1 };` と印字します）。

[fixture: labels/accessibility-text-runs-collapsed]
[fixture: multi-line-statements/joined]
[fixture: multi-line-statements/acc-descr-joined]

関係の後のラベルのテキストは書かれたまま残します。
折り返すラベルは連なりを描くので、連なりは空白 1 つではないからです。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

[fixture: labels/spaced] [fixture: labels/long-text-run-kept]

`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: labels/accessibility-text-runs-collapsed]
[fixture: labels/acc-block-runs-collapsed] [fixture: labels/acctitle-runs-kept]
[test: class accTitle runs beside U+2028, U+2029, and U+00A0]

namespace のラベルの中の空白とタブの連なりは、両端のものも含めて、
空白 1 つで印字します。
mermaid.js はラベルを同じに描くからです。
`namespace N["a  b"]` は `namespace N["a b"]` と印字します。
連なりを保つタグと、
宣言された `white-space` があるときは残します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: labels/namespace-label-run-collapsed]
[fixture: labels/namespace-label-ends-run-collapsed]
[fixture: labels/namespace-label-tag-runs-kept]
[fixture: labels/namespace-label-white-space-runs-kept]
[fixture: labels/namespace-label-white-space-nested-classdef-runs-kept]
[fixture: labels/namespace-label-tabs-collapsed]

クラスや namespace の角括弧の間の文字列は、括弧との間に何も置きません。
名前と `[` の間にも何も置きません。
`namespace Auth ["x"]` は `namespace Auth["x"]` に、
`namespace Auth[ "x" ]` は `namespace Auth["x"]` に、
`class A["x" ]` は `class A["x"]` になります。
mermaid.js はどの書き方も同じラベルとして読みます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
名前のラベルを開く括弧の前に、空白を置かない形を与えます（添字の `[` が、
添字を付ける対象に接するのと同じです）。
ラベルの文字列の外の余白は、角括弧の内側の空白なので、
規則 1 が余白の空白とタブを除く形を与えます。

[fixture: labels/bracket-touches-name]

文字列の隣にディレクティブがあれば、隙間に空白を置かないので、
括弧と文字列に接します。
`class D[ %%{x}%% "x" ]` は `class D[%%{x}%%"x"]` になります。
`[` と `]` の前の U+2028 と U+2029 は空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。

[fixture: labels/bracket-directive-at-edge]
[test: U+2028 inside the brackets of a class label]
[test: U+2029 inside the brackets of a class label]
[test: U+2028 between a class name and its label]
[fixture: labels/bracket-padding-dropped]

入力
([labels/spaced-input.mmd](../tests/fixtures/class/labels/spaced-input.mmd)):

```mmd
classDiagram
A-->B:x
A --> B :x  y
A:+int x
A  :  -bar() int
```

出力
([labels/spaced-output.mmd](../tests/fixtures/class/labels/spaced-output.mmd)):

```mmd
classDiagram
  A --> B : x
  A --> B : x  y
  A : +int x
  A : -bar() int
```

空白だけのラベルは、`:` の後の空白を残します。
その空白は行末にあり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)なら空白とタブを残しませんが、
数える版のすべてが、コロンの後ろに何もない `A --> B :` と `A :` を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`A --> B : ` は関係に空の題を与えますが、`A --> B` は題を与えません。
`A : ` はクラス A を足します。
空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"classDiagram\nA --> B : \nA :  \n"` は
`"classDiagram\n  A --> B : \n  A :  \n"` と印字します（fixture `blank-kept` は
[フォルダー](../tests/fixtures/class/labels) にあります）。

[fixture: labels/blank-kept] [fixture: labels/blank-tab-kept]

残る `;` を含む行では、ラベルの `:` の後に空白が書かれているかどうかを保ちます。
mermaid.js の行単位の規則は、テキスト `style` の後の `:` に、
空白のないテキストを経て `#` が続く行で、
最後の `;` を無視します（[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照）。
`styleA fill:#f00;%%{x}%%` はクラス `styleAfill` にメンバー `#f00` を足し、
`:` の後に空白を入れると、`;` がメンバーの一部になります。
規則が行末で無視する `;` は削除し、ラベルはほかと同じに空けます。
`mystyle --> B :#z;` は `mystyle --> B : #z`
と印字します（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。

[fixture: labels/semicolon-line-kept]
[fixture: labels/semicolon-line-with-directive-kept]
[fixture: directives/ignored-semicolon-next-to-another-kept]

入力
([labels/semicolon-line-kept-input.mmd](../tests/fixtures/class/labels/semicolon-line-kept-input.mmd)):

```mmd
classDiagram
styleA fill:#f00;%%{x}%%
styleA fill: #f00;
```

出力
([labels/semicolon-line-kept-output.mmd](../tests/fixtures/class/labels/semicolon-line-kept-output.mmd)):

```mmd
classDiagram
  styleA fill :#f00;%%{x}%%
  styleA fill : #f00;
```

### メンバーの行

通常のメソッドでは、括弧の直前と内側の外周の空白を除き、
空でない戻り値型の前に空白を 1 つ置きます。
空白とタブについては、
これらの隙間は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
詳しくは
[class のラベルとメンバーの行](./compatibility.ja.md#class-のラベルとメンバーの行)
を参照してください。
可視性記号の後の空白 1 つは、名前の一部なので残します。
空白で始まる空白とタブだけが、記号とメソッドの `(` の間にあるとき、
mermaid.js はそれを空白 1 つの名前と読むので、空白 1 つを印字します。
`+   (a)` は `+ (a)` と印字します。
メソッドの中のディレクティブはその位置に残し、ディレクティブの横の隙間は、
メソッドの部分の横の隙間と同じように整えます。
可視性記号の後のタブで始まる隙間にあるディレクティブは、
その隙間の一部として扱います。
`+\t%%{x}%%m()` は `+%%{x}%%m()` と印字し、
名前のない `+\t%%{x}%%(a)` は書かれたまま残します。
記号とディレクティブの間に空白があるときは、どちらも名前の一部なので、
`+   %%{x}%%   pay()` のように、ディレクティブの横の隙間を書かれたまま残します。
無視される文字、物理・Unicode の改行（ディレクティブの中のものも含む）、
セミコロン行の保護があるメソッドは原文全体を保ちます。
ディレクティブがある属性も同じです。

[fixture: member-lines/method-padding]
[fixture: member-lines/method-without-a-name-spaces-collapsed]
[test: visibility marks: a space and a no-break space before a method without a name]
[fixture: member-lines/method-parenthesis-in-name-after-blanks]
[fixture: member-lines/method-values-and-classifiers-runs-kept]
[fixture: member-lines/method-directive-formatted]
[fixture: member-lines/method-directive-after-tab-formatted]
[fixture: member-lines/method-without-a-name-directive-after-tab-kept]
[fixture: member-lines/method-directive-after-spaces-kept]
[fixture: member-lines/method-directive-with-line-break-kept]
[fixture: member-lines/method-directive-with-semicolon-kept]
[fixture: member-lines/attribute-directive-after-tab-kept]
[fixture: member-lines/method-semicolon-kept]

属性の分類記号は、そのテキストを修飾する印なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
両者の間に空白を置きません。
Prettier が `i ++` を `i++` と印字するのと同じです。
`+attr string *` は `+attr string*` と印字します。

[fixture: member-lines/attribute-classifier-touches]
[fixture: member-lines/attribute-classifier-tab-touches]

属性の行と、メソッドの名前・引数・戻り値の型は、
語の間の空白とタブの連なりを残します。
対象にする版の mermaid.js の一部は、長いテキストを折り返すと連なりを描き、
フォーマッターは折り返す幅を知らないためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: member-lines/long-attribute-runs-kept]
[fixture: member-lines/long-method-runs-kept]
[fixture: member-lines/name-tabs-kept]
[fixture: member-lines/return-type-runs-kept]
[fixture: member-lines/long-return-type-runs-kept]
[fixture: member-lines/return-type-html-labels-false-runs-kept]
[fixture: member-lines/return-type-tabs-kept]

詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
属性と注釈の行は、本体内でもクラス名の `:` の後でも、
可視性記号の後の空白（後述）を除き、中身を書かれたまま保ちます。
注釈の行も、空白とタブの連なりを残します。
mermaid.js が HTML のタグとして読むもの（後述）は除きます。
`A : << inter   face >>` はそのまま残します。
本体内の `<< y  z >>` はそのまま残します。
`<<y z>>` では、対象にするどの版も、テキストと形状を違って描くからです。
本体内の注釈の連なりだけを詰めても、
クラス名の `:` の後の注釈のうち mermaid.js
がテキストとして描くもの（`A : << inter   face >>`）の連なりだけを詰めても、
対象にする版の一部で図が変わります。
その版は、注釈が折り返されると連なりを描き、
折り返す幅を整形器は知りません（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
この理由は、
`:` の後の注釈のうち mermaid.js が HTML のタグとして読むものには当たりません。
`<<` の直後が ASCII の英字で、中に `>` も引用符もないものです。
`<inter   face>` の連なりはタグの部分の間にあり、対象にするどの版も、
連なりがあってもなくても同じに描きます。
ここの連なりは 1 つの空白にします。
タグの部分の間には[規則 1](./printed-form.ja.md#1-記号の横の空白) が空白を 1
つ与え、Prettier は HTML をそう印字するからです。
`A : <<inter   face>>` は `A : <<inter face>>` と印字します。
`>` の後のテキストはタグに入らず、
`A : <<b title='p  q'>>` の引用符の中の連なりは、対象にするどの版も描きます。
そのため、`>` か引用符を含む注釈は、
テキストとして描かれるものと同じく連なりを残します。

[fixture: member-lines/colon-annotation-runs-collapsed]
[fixture: member-lines/colon-annotation-tabs-collapsed]
[fixture: member-lines/colon-annotation-tag-runs-collapsed]
[fixture: member-lines/colon-annotation-tag-end-or-quote-runs-kept]

[fixture: member-lines/runs-kept]
[fixture: member-lines/colon-annotation-spaced-font-size-40px-kept]
[fixture: member-lines/colon-annotation-spaced-tabs-font-size-40px-kept]
[fixture: member-lines/colon-annotation-spaced-mixed-font-size-40px-kept]
[fixture: member-lines/colon-annotation-spaced-runs-kept]
[fixture: member-lines/colon-annotation-spaced-font-size-28px-kept]
[fixture: member-lines/colon-annotation-spaced-tabs-kept]
[fixture: member-lines/colon-annotation-spaced-tabs-font-size-28px-kept]
[fixture: member-lines/colon-annotation-spaced-mixed-kept]
[fixture: member-lines/colon-annotation-spaced-mixed-font-size-28px-kept]
[fixture: member-lines/long-annotation-runs-kept]
[fixture: member-lines/annotation-runs-font-size-kept]
[fixture: member-lines/annotation-runs-html-labels-false-kept]
[fixture: member-lines/annotation-tabs-kept]

メソッドの名前・引数・戻り値の中身も、語の間の連なりを含めて保ちます。
総称型のつづりと分類記号に伴う末尾も保ちます。

[fixture: member-lines/return-type-runs-kept]

引数 `a ,  b` のコンマの前の空白は残します。
`a, b` では、対象にする版の mermaid.js はすべて、
引数のテキストと図形の形状を違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: member-lines/runs-kept] [fixture: member-lines/percent-text-runs-kept]
[fixture: member-lines/trailing-whitespace-dropped]
[fixture: member-lines/directive-inside-kept]
[corpus fixture: class/lex-member-percent]

mermaid.js はメンバーの行をそのテキストで部分に分け、
可視性の印の後の空白は名前の一部になるからです。
`+ foo()` の名前は空白の付いた ` foo` で、`+foo()` の名前は `foo` です。

[fixture: member-lines/runs-kept]
[corpus fixture: class/gram-member-visibility-whitespace-body-0184dca2]

可視性の記号の後の隙間がタブで始まるときは、member の種類で決まります。
属性の記号の後では、タブ 1 つのまま残します。
対象にする版の一部は、タブを空白と同じく名前の一部として読み、
ほかの版はタブを取り除くので、
`+\tint x` は `+int x` とも `+ int x` とも印字しません。
`+\tint x` は、
対象にする版の一部が `+ int x` と違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
メソッドの記号の後のタブは、対象にするどの版も無視するので、
`+\tm()` は `+m()` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
横の 1 つのものを修飾する記号を、それに接して印字するからです。
設定が `flowchart.htmlLabels` を false にする図でも同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
名前のないメソッドでは、`+\t(a)` のように、タブ 1 つを残します。
mermaid.js は `+(a)` を、名前が `+` のメソッドと読み、
対象にする版の一部はそれを違って描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
隙間の始めにある、
U+0020 でもタブでもない空白文字（ノーブレークスペースなど）は、
タブと同じに扱います。
ただし、名前のある属性の記号の後の、
そのような文字を含む隙間は書かれたまま残します。
対象にする版の一部がその文字を描き、
タブに変えると違って描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
空白で始まる隙間は、対象にするどの版も空白として読み、
後に何が続いても空白 1 つと印字します（`+ \tint x` は `+ int x` と印字します）。
この 2 つの図は、
対象にするどの版でも同じでした（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図では、属性の記号の後の、空白で始まる隙間を書かれたまま残します。
対象にする版の 1 つが空白 1 つと違って描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
メソッドの記号の後の隙間は空白 1 つと印字します。
対象にするどの版も同じに描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`+ \tint x` は変えず、`+  m()` は `+ m()` と印字します。
設定が
[`flowchart.htmlLabels` を false にする](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
図では、属性の記号の後の隙間は、空白で始まってもタブで始まっても、
全体を書かれたまま残します。
`flowchart.htmlLabels: false` では、対象にする版の一部が連なりを描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: member-lines/visibility-tab-kept]
[fixture: member-lines/visibility-tab-method-without-a-name-kept]
[test: visibility marks: a no-break space before an attribute]
[test: visibility marks: a tab and a no-break space before an attribute]
[test: visibility marks: a no-break space before a method]
[test: visibility marks: a no-break space before a method without a name]
[fixture: member-lines/html-labels-mark-run-attribute-kept]
[fixture: member-lines/html-labels-mixed-mark-gap-kept]
[fixture: member-lines/html-labels-comment-mark-gap-collapsed]
[fixture: member-lines/uppercase-html-labels-mark-gap-collapsed]
[fixture: member-lines/escaped-html-labels-mark-gap-kept]
[fixture: member-lines/html-labels-string-false-mark-gap-kept]
[fixture: member-lines/html-labels-top-level-mark-gap-collapsed]
[fixture: member-lines/white-space-theme-css-attribute-mark-gap-kept]
[fixture: member-lines/white-space-theme-css-method-mark-gap-collapsed]

注釈の行 `<< y z >>` は、テキストの周りの空白も Db に残ります。

[fixture: member-lines/runs-kept]

入力
([member-lines/runs-kept-input.mmd](../tests/fixtures/class/member-lines/runs-kept-input.mmd)):

```mmd
classDiagram
class A {
+ spaced  name
  +foo( a ,  b )   int$
<< y  z >>
}
A :  -  bar()
```

出力
([member-lines/runs-kept-output.mmd](../tests/fixtures/class/member-lines/runs-kept-output.mmd)):

```mmd
classDiagram
  class A {
    + spaced  name
    +foo(a ,  b) int$
    << y  z >>
  }
  A : - bar()
```

### ジェネリック型

ジェネリック型は、最初の `~` から 2 つ目の `~` まで書かれたまま残します。
`List~ T ~` の `T` の周りの空白を除くと、
対象にするどの版でも描画が変わるためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: generic-types/kept] [fixture: generic-types/class-with-body-kept]
[fixture: generic-types/in-member-and-note-kept]
[fixture: generic-types/directive-inside-kept]
[fixture: generic-types/whitespace-before-collapsed-inside-kept]
[fixture: generic-types/empty-kept]

ジェネリック型の最初の `~` は、そこにどんな空白が書かれていても、
前の名前に接します。
2 つの `~` の間に何もないときも同じです。
`class A ~T~` は `class A~T~` に、`A ~T~ --> B ~U~` は `A~T~ --> B~U~` に、
`class A ~~` は `class A~~` と印字します。
名前と `~` の間の空白は Db に入りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
型引数を開く印の前に空白を置きません。
Prettier が `Array <string>` を `Array<string>` と印字するのと同じです。

[fixture: generic-types/touches-name] [fixture: generic-types/touches-name-tab]
[fixture: generic-types/whitespace-before-collapsed-inside-kept]
[fixture: generic-types/empty-touches-name]
[fixture: generic-types/tilde-in-name-touches-name]
[test: U+2029 between a class name and its generic type]
[test: U+2028 between a class name and an empty generic type]

入力
([generic-types/kept-input.mmd](../tests/fixtures/class/generic-types/kept-input.mmd)):

```mmd
classDiagram
class Map~K, V~
class List~ T ~
Map~K, V~ --> List~ T ~
```

出力
([generic-types/kept-output.mmd](../tests/fixtures/class/generic-types/kept-output.mmd)):

```mmd
classDiagram
  class Map~K, V~
  class List~ T ~
  Map~K, V~ --> List~ T ~
```

### コメント

行に単独のコメントは、周りの文、本体の中ではメンバーの行と同じ段に置き、
本文は書かれたまま残します。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: comments/kept] [fixture: comments/before-header]
[fixture: comments/in-namespace] [fixture: comments/last-in-body]
[fixture: comments/text-kept]
[fixture: member-bodies/comment-only-over-lines-kept]

文の後のコメントはその行に残します。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: comments/kept] [fixture: comments/whitespace-run-before-collapsed]
[fixture: comments/after-header-touching-kept]
[fixture: comments/after-last-statement-without-line-break]

属性の行の中の `%%` はメンバーのテキストなので、その前の空白とタブは、
[メンバーの行](#メンバーの行)に従って連なりを保ちます。

[fixture: comments/mark-run-one-space]

入力
([comments/kept-input.mmd](../tests/fixtures/class/comments/kept-input.mmd)):

```mmd
classDiagram
%% a comment line
class A
A --> B %% after a relation
A --> C%%touching
class B {
        %% in a body
+x
}
```

出力
([comments/kept-output.mmd](../tests/fixtures/class/comments/kept-output.mmd)):

```mmd
classDiagram
  %% a comment line
  class A
  A --> B %% after a relation
  A --> C %%touching
  class B {
    %% in a body
    +x
  }
```

mermaid.js は、文の後のコメントの後の改行をコメントの一部として読み、
次の行をその文の一部として読みます。
ただし、間に空白だけの行があるときは別です。
これは既知の差異 `comment-takes-line-break` です（詳しくは、
[互換性の、コメントの後の空白だけの行](./compatibility.ja.md#コメントの後の空白だけの行)
を参照）。
そうした行は、空白 1 つの行として印字します。
空行にすると、mermaid.js が次の文をコメントのある文の一部として読むからです。
空白が行末にあるので、例は、`\n` を改行とする文字列で書きます。
`"classDiagram\nA --> B %% c\n  \nA : +int age\n"` は
`"classDiagram\n  A --> B %% c\n \n  A : +int age\n"` と印字します（fixture
`whitespace-line-kept` は [フォルダー](../tests/fixtures/class/comments)
にあります）。
ヘッダーと文を持つ行のコメントの後も同じです。
例は `classDiagram accDescr {} %% c` で、
その fixture は `comments/whitespace-line-after-header-comment-kept` です。
`classDiagram accDescr {} %% c` と `class A` の間の、
空白 2 つの行を空行にすると、対象にする版の mermaid.js はすべて、
その入力を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: comments/whitespace-line-kept]
[fixture: comments/whitespace-line-after-header-comment-kept]
[fixture: comments/whitespace-line-after-empty-line-kept]
[fixture: comments/whitespace-line-after-comment-line-kept]
[fixture: comments/whitespace-line-after-directive-line-kept]
[fixture: comments/whitespace-line-before-comment-line-kept]
[fixture: comments/whitespace-lines-run-kept-as-one]
[fixture: comments/whitespace-line-at-end-of-text-dropped]
[fixture: comments/empty-line-after-comment-kept]

ヘッダーより前のコメント行と指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/before-header] [fixture: directives/before-header]

### ディレクティブ

行に単独のディレクティブは周りの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
文の行の中では、flowchart と同じく、隙間をディレクティブがないものとして印字し、
空白がある隙間では、ディレクティブの両側に空白 1 つずつを置きます。

[fixture: directives/kept] [fixture: directives/before-header]
[fixture: directives/in-namespace]
[fixture: directives/after-header-on-same-line]
[fixture: directives/whitespace-on-both-sides]
[fixture: directives/whitespace-before-collapsed-at-end]
[fixture: directives/touching-one-side]
[fixture: directives/count-sensitive-unit]
[fixture: directives/after-braces-on-same-line]
[fixture: member-bodies/directive-only-over-lines-kept]
[fixture: arrow-spacing/directive-between-arrow-tokens]

入力
([directives/kept-input.mmd](../tests/fixtures/class/directives/kept-input.mmd)):

```mmd
classDiagram
%%{init: {}}%%
class A {
%%{init: {}}%%
+x
}
class Fo%%{init: {}}%%o
```

出力
([directives/kept-output.mmd](../tests/fixtures/class/directives/kept-output.mmd)):

```mmd
classDiagram
  %%{init: {}}%%
  class A {
    %%{init: {}}%%
    +x
  }
  class Fo%%{init: {}}%%o
```

`%%` だけの行や、ディレクティブではないのに `%%{` で始まる行は、
文の間にあっても受理されますが、
その後の空白だけの行はそれだけで 1 つの単位になり、
入力は拒否されます（[コメント](#コメント)を参照）。
そのような行の後、またはそのような行と、
mermaid.js が取り除くコメント行の後のディレクティブだけの行は、字下げせず、
書かれたまま残します。
`%% %%{x}%%` のように `%%` の後に空白がある行は、
`%%` だけの行ではなくコメント行です。

[fixture: directives/bare-marker]
[fixture: directives/bare-marker-then-comment-line]
[fixture: directives/bare-marker-then-comment-lines-and-directives]
[fixture: directives/bare-marker-several-directive-lines-unindented]
[fixture: directives/bare-marker-then-empty-line]
[fixture: directives/bare-marker-with-braces]
[fixture: directives/bare-marker-at-end-of-text]
[fixture: directives/after-comment-of-a-directive]
[corpus fixture: class/lex-bare-percent-line-between-statements]

ディレクティブは空白ではないので、mermaid.js にとって、
その行は空白だけの行ではありませんが、字下げすると空白だけの行になります。
行送りを取るコメントの後では、空白だけの行が、
コメントが取るものを終わらせます（[コメント](#コメント)を参照）。
そこにあるディレクティブだけの行は、字下げなしで書かれていれば字下げせず、
字下げがあれば文の字下げにそろえ、本文の終わりでも同じです。
字下げを加えたり除いたりすると、ディレクティブが残す空白だけの行が、できたり、
なくなったりするからです。
字下げの幅を変えても、空白だけの行のままです。

[fixture: directives/after-comment]
[fixture: directives/after-comment-indentation-aligned]
[fixture: directives/after-comment-at-end-of-text]

入力
([directives/bare-marker-input.mmd](../tests/fixtures/class/directives/bare-marker-input.mmd)):

```mmd
classDiagram
A
%%
%%{init: {}}%%
class C
```

出力
([directives/bare-marker-output.mmd](../tests/fixtures/class/directives/bare-marker-output.mmd)):

```mmd
classDiagram
  A
  %%
%%{init: {}}%%
  class C
```

入力
([directives/after-comment-input.mmd](../tests/fixtures/class/directives/after-comment-input.mmd)):

```mmd
classDiagram
A --> B %% c
%%{init: {}}%%
A : +int age
```

出力
([directives/after-comment-output.mmd](../tests/fixtures/class/directives/after-comment-output.mmd)):

```mmd
classDiagram
  A --> B %% c
%%{init: {}}%%
  A : +int age
```

`;` を落とすと、行の規則が無視する `;` が変わる行は、書かれたまま印字します。
語の引数で終わるディレクティブの後の `;`（`%%{wrap foo;`）、
別の `;` に接する無視される `;` がある行です（詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照）。

[fixture: directives/semicolon-after-word-argument-directive-kept]
[fixture: directives/ignored-semicolon-next-to-another-kept]

自由なテキストの引数を持つ閉じていないディレクティブは、
U+2028 か U+2029 で先に止まらない限り、テキストの終わりまで続き、
その後の `;` はその一部です。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
それが連れていく行は、ブロックを開かなければ、書かれたまま印字します。

[fixture: directives/semicolon-after-unclosed-directive-kept]
[fixture: directives/semicolon-on-next-line-after-unclosed-directive-kept]
[fixture: directives/unclosed-free-text-takes-the-rest]
[corpus fixture: class/unclosed-directive-separator-whitespace-5cfdfca6]

ヘッダーより前の指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: directives/before-header]

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
class 図の `style` 文のスタイルの色が対象で、
`classDef` の色は書かれたままにします。
対象にする版に、class 図の `classDef` を持たず、
語をクラスのテキストとして描くものがあり、
`#DEADBE` と `#deadbe` でテキストが異なるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
色でないテキストは小文字にしません。
その文字はテキストの文字で、
色の綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。
16 進数の色についての例外は、大小文字の変更だけを認めます。
`url(#ABC)` の `#ABC` のように要素を指す、色でない `#` は書かれたままにします。
断片を小文字にすると、ブラウザーが計算する `fill` が変わります。

[corpus fixture: class/db-style-spaces]

設定のセレクターが属性の値を比べるとき、
`style` ではその属性に入りうる色の大文字小文字を保ちます。
`style` と `classDef` のどちらでも、
その属性に入りうる括弧の中の空白を書かれたまま残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]
[fixture: colors/function-padding-kept-where-css-reads-fill]
[fixture: colors/class-def-function-padding-kept-where-css-reads-style]

[fixture: colors/colors-in-lower-case]
[fixture: class/colors/class-def-capitals-kept]
[fixture: class/colors/color-directive-after-digits-kept]
[fixture: class/colors/color-directive-before-hash-kept]
[fixture: class/colors/color-directive-in-digits-kept]
[fixture: colors/words-that-are-not-colors-as-written]
[fixture: class/colors/color-directive-with-quote-kept]
[fixture: class/colors/color-directive-with-comment-closer-kept]
[fixture: class/colors/color-directive-in-comment-opener-kept]
[fixture: class/colors/color-directive-before-url-opener-kept]
[fixture: class/colors/color-directive-in-url-name-kept]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/class/colors/colors-in-lower-case-input.mmd)):

```mmd
classDiagram
class A
class B
A --> B
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
cssClass "B" c
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/class/colors/colors-in-lower-case-output.mmd)):

```mmd
classDiagram
  class A
  class B
  A --> B
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
  classDef c fill: #DEADBE, stroke: #ABCDEF
  cssClass "B" c
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/class/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
classDiagram
class A
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
classDef d fill:"#ABC",stroke:/* #ABC */ red
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/class/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
classDiagram
  class A
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
  classDef d fill: "#ABC", stroke: /* #ABC */ red
```

### Quotes

バッククォートで囲んだクラスの名前は、バッククォートなしで印字します。
mermaid.js の文書の例は、バッククォートなしが 178 件、ありが 4 件で、
namespace の名前はバッククォートなしが 11 件です。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`` class `Animal` `` は `class Animal` と印字します。
関係、メンバー、注釈、ノート、`click` 文、
`link` 文と namespace の名前も同じです。
mermaid.js は両方の形を同じ名前として読みます。
ASCII の英字、数字、`_` からなる 1 語で、
次のいずれでもない名前からバッククォートを外します。
`_blank`、`_parent`、`_self`、`_top`、`accDescr`、`accTitle`、`call`、
`callback`、`class`、`classDef`、`classDiagram`、`click`、`cssClass`、`href`、
`link`、`namespace`、`note`、`o`、`style` です。
字句解析器は、これらが名前の位置にあると、独立した単位として読みます。
2 語の名前（`` `A B` ``）は、2 語を空白なしで結合したものになるので、
バッククォートを保ちます。
ほかの文字を含む名前（`` `a-b` ``、`` `Animal Class!` ``、`` `é` ``）と、
``note for `A` "a;b"`` のように `;` がある行の名前も、バッククォートを保ちます。
名前の横のコメントやディレクティブは、バッククォートを残す理由になりません。
mermaid.js がそこでも名前を同じに読むためです。
`` `B` --> C %% note `` は `B --> C %% note` と印字します。
名前に接するコメントも、残す理由になりません。
``A --> `B`%% note`` は `A --> B %% note` と印字します。
名前が接する閉じていないディレクティブは、バッククォートを残します。
外すと、名前がそのディレクティブの引数の一部になるためです。
メンバーのテキストの中のバッククォートは、
そのテキストの文字なので残します（``+x(`B`)`` です）。

[fixture: quotes/name-before-a-body-with-a-comment-mark-unquoted]
[fixture: quotes/name-in-a-body-line-with-a-comment-mark-as-written]
[fixture: quotes/name-before-a-comment-on-its-line-unquoted]
[fixture: quotes/names-beside-comments-unquoted]
[fixture: quotes/names-beside-empty-comments-unquoted]
[fixture: quotes/names-beside-directives-unquoted]
[fixture: quotes/names-touching-unclosed-directives-kept]
[fixture: quotes/names-beside-unclosed-directives-unquoted]

ここでの行は、書かれた行を、整形器が別の行を始める所で切ったものです。
整形器は、行自身の `;`、空の説明ブロック、
または `{` の後の `%%` で始まるメンバーがある行の文を同じ行に保ち、
その行は全体で判断します。
``namespace N[";"] { class `A` }`` は `A` のバッククォートを残します。
ほかの行では、本体の `{` の後の名前はその `{` から判断し、
独立した行に移るディレクティブの後の名前は、その名前の行から判断します。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
``namespace `A` { %%{init: {"x": ";"}}%% class `B` }`` は、
namespace の中に `%%{init: {"x": ";"}}%%` と `class B` の 2 行で印字します。
`{` の前の名前はその `{` まで判断します。
``class `A` { %%{init: {"x": ";"}}%% }`` は `class A { %%{init: {"x": ";"}}%% }`
と印字します。
本体の中の名前と、その本体の `}` の間のディレクティブは別の行に印字するので、
その中の `;` は、その名前のバッククォートを残しません。

[fixture: quotes/name-before-a-body-with-a-member-of-a-comment-mark-unquoted]
[fixture: quotes/name-after-a-namespace-brace-and-a-directive]
[fixture: quotes/name-before-a-body-with-only-a-directive]
[fixture: quotes/name-before-a-type-argument-brace-unquoted]
[fixture: quotes/name-before-a-namespace-brace-with-a-directive]
[fixture: quotes/name-after-a-namespace-brace-with-a-semicolon-kept] [fixture:
quotes/name-after-an-empty-description-block-and-a-directive-kept] [fixture:
quotes/name-before-a-namespace-brace-on-a-kept-line-kept] [test: a no-break
space between a directive and the closing of a namespace]

`direction` で終わる名前と、`TB`、`BT`、`RL`、`LR` で始まる名前も、
バッククォートを保ちます。
字句解析器は、`direction`、空白（改行も含みます）、向きの名前を 1 行として読み、
バッククォートを外した名前は、前の行か後の行と結ばれるためです。
``A --> `direction` `` の次の行が `TB --> C` なら、バッククォートを保ちます。

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/names-next-to-a-direction-line]
[fixture: quotes/names-beside-comments-and-directives-unquoted]
[test: U+2028 and a comment after a name in backquotes]
[test: U+2028, a directive, and a comment after a name in backquotes]
[test: U+2028, a directive, and a body with a comment after a name in backquotes]

空の説明ブロックの `accDescr` か、click の文の `href` が名前に接する場合も、
名前はバッククォートを残します。
残さないとその語が名前の一部になり、mermaid.js が拒否するためです。
printer は間に空白を足さず、
``A --> `B`accDescr{}`` は ``A --> `B`accDescr {}`` と印字します。

[fixture: quotes/names-that-a-word-touches-kept]
[test: U+2028 between a name in backquotes and an empty description block]

バッククォートは、``c`lass` `` のように語の途中で開くこともできます。
開きのバッククォートに接する ASCII の英字、数字、`_` は、
名前とつながって 1 語になります。
外すと mermaid.js がその語を名前として読まない所でも、
名前はバッククォートを残します。

- `_blank`、`_parent`、`_self`、`_top`、`callback`、`click`、`cssClass`、
  `href`、`link`、`note`: どこでも。
- `class`: `class` と `namespace` の直後を除く所。
- `namespace`: `class` の直後を除く所。
- `classDef`、`classDiagram`、`style`: `class` と `namespace` の直後、
  および namespace の本体を除く所。
- `accTitle` と `accDescr` は `:` の前で、
  `call` は印字した名前に `~` が接しない所で残します。
  除く所は `style` と同じです。
  printer は、ジェネリック型の最初の `~` の前に空白を置きません。
- namespace の本体の外で、`direction` で終わる語は、
  次のテキストが書いたとおりの `TB`、`BT`、`RL`、`LR` で始まる所。
  これらで始まる語は、前の印字したテキストが `direction` で終わる所。
  2 つが 1 つの direction の行として読まれるためです。
  `direction` を含むテキストがそれより前で始まり、印字でその間に U+2028、
  U+2029、改行のどれかがある場合は、そうした行になりません。
  テキストの始まりは、題では `accTitle`、説明では `accDescr`、
  クラスの文では `class`、direction の行では行の先頭、
  文の後のコメントでは `%%`、ラベルと member では `:`、
  `style` と `classDef` では `direction` より前の最後の `:` です。
  関係の中の名前や、前に `:` のない style の語のような、ほかの `direction` は、
  そこからテキストが始まるので、そうした行になります。
  ``A --> direc`tion` `` の次に行 ``T`B` --> C`` が続くと `A --> direction` と
  ``T`B` --> C`` を印字し、
  ``TB`x` --> C`` が続くと ``A --> direc`tion` `` と `TBx --> C` を印字します。

そのため ``A --> c`lass` `` はそのままで、
``A --> dir`ection` `` の次に行 `TB --> C` が続く場合も同じです。
一方、``class c`lass` `` は `class class` と印字し、
``A --> a`ccDescr` `` は `A --> accDescr` と印字します。

[fixture: quotes/names-that-complete-a-reserved-word-kept]
[fixture: quotes/names-that-complete-a-word-read-as-a-name]
[test: U+2028 between a partly backquoted class name and the `:` of its label]
[test: U+2029 between `direction` and a partly backquoted class name]
[test: U+2028 before `direction` in a label before a partly backquoted class name]
[test: U+2029 before `direction` in a title before a partly backquoted class name]
[test: U+2028 before `direction` in a description before a partly backquoted class name]
[test: U+2028 between a label's `:` and `direction` before a partly backquoted class name]
[test: U+2028 before `direction` in a member before a partly backquoted class name]
[test: U+2028 and a directive before `direction` in a label before a partly backquoted class name]
[test: U+2028 and a directive after a label's `:` before `direction` before a partly backquoted class name]
[test: U+2028 in a member on the line before `direction` before a partly backquoted class name]
[test: U+2028 in a title that a line break after a directive starts before a partly backquoted class name]
[test: U+2029 on the line of a description that a line break after a directive starts before a partly backquoted class name]
[test: U+2028 before `direction` in a `style` value before a partly backquoted class name]
[test: U+2028 before `direction` in a `classDef` value before a partly backquoted class name]
[test: U+2028 before `direction` in a member with a visibility before a partly backquoted class name]
[test: U+2029 before `direction` in a member after a method before a partly backquoted class name]
[test: U+2028 after a label's `:` on a line that holds `;` before a partly backquoted class name]
[test: U+2028 before `direction` on a direction line before a partly backquoted class name]
[test: U+2028 and a directive after a title's `:` before `direction` on the next line before a partly backquoted class name]
[test: U+2028 before a `direction` that is a word of a `style` with no `:` before a partly backquoted class name]
[test: U+2028 and a line break that is joined on a direction line before a partly backquoted class name]
[test: U+2028 before a line break that stays on a direction line before a partly backquoted class name]
[test: U+2028 in a title before a `:` that directives part from it before a partly backquoted class name]
[test: U+2028 between `accTitle` and its `:` before a partly backquoted class name]
[test: U+2028 before `direction` in a `class` statement before a partly backquoted class name]
[test: U+2028 and a directive before `direction` in a `class` statement before a partly backquoted class name]
[test: U+2028 that is printed as a space after `class` before a partly backquoted class name]
[test: U+2028 before `direction` in a comment after a statement before a partly backquoted class name]
[test: U+2029 before `direction` in a comment after a statement before a partly backquoted class name]
[test: U+2028 before the last `:` of a `style` value before a partly backquoted class name]
[fixture: quotes/name-after-a-direction-in-a-class-statement-kept]
[fixture: quotes/name-after-a-direction-in-a-comment-kept]
[fixture: quotes/name-after-a-direction-line-break-that-stays-unquoted]
[fixture: quotes/name-after-a-direction-line-break-that-stays-before-a-directive-unquoted]

printer は引用符を付けません。
文法が文字列を要求する箇所では、mermaid.js は引用符のないテキストを拒否します。
`class A["Label"]` は読まれ、`class A[Label]` は拒否されます。
`note for B Text` と引用符のない多重度（`A 1 --> * B`）も拒否されるので、
その位置の文字列を引用符なしにする選択肢はありません。

[fixture: quotes/strings-as-written]

入力
([quotes/names-without-quotes-input.mmd](../tests/fixtures/class/quotes/names-without-quotes-input.mmd)):

```mmd
classDiagram
class `Animal`
class `Duck` {
+swim()
}
class `Zebra`~T~
class `Fish`:::css
`Animal` <|-- `Duck`
`Animal` "1" --> "*" `Zebra` : eats
`Animal` : +name
<<interface>> `Animal`
note for `Animal` "text"
click `Animal` call f()
link `Animal` "https://example.com"
namespace `Zoo` {
class Cat
}
```

出力
([quotes/names-without-quotes-output.mmd](../tests/fixtures/class/quotes/names-without-quotes-output.mmd)):

```mmd
classDiagram
  class Animal
  class Duck {
    +swim()
  }
  class Zebra~T~
  class Fish:::css
  Animal <|-- Duck
  Animal "1" --> "*" Zebra : eats
  Animal : +name
  <<interface>> Animal
  note for Animal "text"
  click Animal call f()
  link Animal "https://example.com"
  namespace Zoo {
    class Cat
  }
```

入力
([quotes/strings-as-written-input.mmd](../tests/fixtures/class/quotes/strings-as-written-input.mmd)):

```mmd
classDiagram
class A["Label"]
class B
note for B "Text"
A "1" --> "*" B
```

出力
([quotes/strings-as-written-output.mmd](../tests/fixtures/class/quotes/strings-as-written-output.mmd)):

```mmd
classDiagram
  class A["Label"]
  class B
  note for B "Text"
  A "1" --> "*" B
```

### フロントマターの YAML

flowchart と同じです。
`---` の行の間の YAML は、
安全なときに Prettier の YAML 整形にかけます（詳しくは、
[フロントマターの YAML](./flowchart.ja.md#フロントマターの-yaml)を参照）。

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/indented-delimiters]
[fixture: frontmatter-yaml/delimiter-line-kept]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]
[fixture: frontmatter-yaml/html-tag-kept]
[fixture: frontmatter-yaml/less-than-before-other-formatted]
[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/class/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
classDiagram
class A
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/class/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
classDiagram
  class A
```

### 複数行の値

[flowchart のトップレベルの説明](./flowchart.ja.md#複数行の値)と同じく、
`accDescr { ... }` の本文行は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
独立した行の `}` は `{` のある行と同じ段に置きます。
文が自分の行にあるときは、
この深さは[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
コメントとディレクティブだけを持つブロックは、
見出しの行に書けます（`classDiagram accDescr {`）。
規則 1 がどのブロックにも与えるとおり、その本文行は見出しの行より 1 段深く、
`}` は見出しと同じ段に印字します。
Mermaid が説明からこの字下げを除くためです。
複数行に書かれた文字列、バッククォートの名前、ジェネリック型は、
書かれたまま残します。
`note` の文字列の中の改行は、行をつなぐと、描画が変わるため、
書かれたまま残します。
バッククォートで囲んだクラス名の中の字下げは、書かれたまま残します。
改行と字下げを含む名前がクラスを区別し、そこだけが違う 2 つのクラスを、
対象にするどの版も 2 つのクラスとして描くからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[corpus fixture: class/lex-string-multi-line]

[corpus fixture: class/db-acc-descr-block-collapse]

[fixture: multi-line-values/kept]
[fixture: multi-line-values/block-on-header-line-directive-indented]
[fixture: multi-line-values/block-directive-line-with-closer-on-header-line]
[fixture: multi-line-values/block-on-header-line-comment-indented]
[fixture: multi-line-values/block-on-header-line-after-directive-over-lines]
[fixture: multi-line-values/block-text-on-opening-line-spaced]
[fixture: multi-line-values/block-comment-line-kept]
[fixture: multi-line-values/block-empty-line-kept]
[fixture: multi-line-values/backquoted-name-kept]
[fixture: multi-line-values/label-string-kept]
[fixture: multi-line-values/generic-in-relation-kept]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: multi-line-values/block-text-on-one-line-padded]

入力
([multi-line-values/kept-input.mmd](../tests/fixtures/class/multi-line-values/kept-input.mmd)):

```mmd
classDiagram
accDescr {
  one
    two
      }
note "line one
  line two"
class A~T,
  U~
```

出力
([multi-line-values/kept-output.mmd](../tests/fixtures/class/multi-line-values/kept-output.mmd)):

```mmd
classDiagram
  accDescr {
    one
    two
  }
  note "line one
  line two"
  class A~T,
  U~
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

[test: accessibility blocks: class runs before an ignored semicolon that text follows]
[test: accessibility blocks: class runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: class runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: class no-break space on the line of the brace before a directive line]
[test: accessibility blocks: class no-break space before a comment line stays]
[test: accessibility blocks: class no-break space before a directive line after text stays]
[test: accessibility blocks: class no-break space in a block printed with the colon is left out]
[test: accessibility blocks: class no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/block-trailing-whitespace]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: class no-break-space-at-line-ends]
[test: accessibility blocks: class line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: class line-separator-after-the-opening-brace]
[test: accessibility blocks: class whitespace-before-line-separators-kept]
[test: accessibility blocks: class whitespace-at-the-end-of-the-text]
[test: accessibility blocks: class ignored-semicolon-on-the-brace-line-then-U+2028-kept]
[test: accessibility blocks: class ignored-semicolon-after-another-on-the-brace-line-kept]
[test: accessibility blocks: class ignored-semicolon-after-another-with-the-brace-on-its-own-line]
[test: accessibility blocks: class U+2029-after-an-ignored-semicolon-before-the-brace]
[test: accessibility blocks: class directive-after-an-ignored-semicolon-with-no-text-on-the-brace-line-converted]
[test: accessibility blocks: class directive-after-an-ignored-semicolon-with-text-on-the-brace-line]
[test: accessibility blocks: class line joined by a comment line keeps its spaces]
[test: accessibility blocks: class line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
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

`classDef` または `style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
この終端を削除しても Db は変わらず、スタイルが複数でも同じです。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

削除する `;` の直前の空白も一緒に削除します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
文を終える `;` の前には空白もタブも置きません。
Prettier が `a ;` を `a;` と印字するためです。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、通常の配置に従います。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

メンバーのセミコロンはスタイル文の外なので保ちます。

[fixture: semicolons-at-the-end-of-a-style-statement/member-semicolons-kept]

空の説明ブロックの後ろにある文も例外ではありません。
mermaid.js は、空の説明ブロックのトークンを読みません。
詳しくは [空の説明ブロック](#空の説明ブロック) を参照してください。
そのため `accDescr {} style A fill:#f00;` の `;` は、
単独の行のときと同じく行の規則が無視するので、落とします。
`;` を残すと、行の規則に合わなくなった `fill: #f00` の後ろに立つので、
mermaid.js は値の文字として読むか、拒否します。

[fixture: semicolons-at-the-end-of-a-style-statement/style-after-empty-block-terminator-dropped]
[fixture: semicolons-at-the-end-of-a-style-statement/classdef-after-empty-block-terminator-dropped]
[fixture: semicolons-at-the-end-of-a-style-statement/style-after-empty-block-tab-before-terminator-dropped]
[fixture: semicolons-at-the-end-of-a-style-statement/style-after-empty-block-directive-before-terminator]
[fixture: semicolons-at-the-end-of-a-style-statement/style-after-member-and-two-empty-blocks-terminator-dropped]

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
[fixture: semicolons-at-the-end-of-a-style-statement/style-after-empty-block-directive-after-terminator-dropped]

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
テキストの終わりでは、文の終わりにある値（タイトルか説明）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にするすべての版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:#f00 %%{wrap foo;` と `classDef c fill:#f00 %%{wrap foo;`。
  いずれも、文のある行の前にある形です。
  `cssClass "A" e` の後の `classDef e fill:#f00 %%{wrap foo;` も同じです。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style A fill:red %%{wrap;` と `style A fill:#f00 %%{wrap;`。
  いずれも、`class B` の行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-line-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-hex-before-line-kept]

- `classDef c fill:red %%{wrap;`。
  `class B` と `class C` の 2 行の前にある形と、
  `cssClass "A" c` の後の `class B` の行の前にある形です。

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

対象にする版の一部では、`;` を除いた文章は、次の形で違って描かれます。

- `classDef c fill:red %%{wrap;` と `classDef c fill:#f00 %%{wrap;`。
  いずれも、`class B` の行の前にあり、
  前の `cssClass` がどのノードにもそのクラスを与えていない形で、10.9.8 です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-before-line-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-class-def-hex-before-line-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `style A fill:#f00 %%{wrap foo;` と
`classDef c fill:#f00 %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

行の規則が無視する `;` のうち、U+2028 か U+2029 の直前で文を終わらせるものは、
文字の後にコメントの行が続かないときは落とします。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
そのほかの `;` は書かれたとおりに印字します。

[test: style semicolons: class before U+2028]
[test: style semicolons: class before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/class/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
classDiagram
  class A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### 複数行の文

通常の複数行の文は、1行にまとめて印字します。
class 図では、改行は文を終えます。
ただし、`direction` の後では値が次の行にあってよく、
`accTitle` と `accDescr` の `:` の後ではテキストが次の行にあってよいので、
`direction`、改行、`LR` は `direction LR` と印字します。
`accTitle` と `accDescr` の `:` は、キーに値を与えるコロンなので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白、タブ、改行について、
その後に空白を 1 つ置き、通常の次行の値をコロンの行につなげます。
`direction` は値の前のキーワードで、その次行の値も、キーワードの行につなげます。
ただし、下で述べるとおり、1 行にすると別の向きになる所、文が後の行を取り込む所、
向きの行が分かれる所、
整形ツールが書くのと違う形の向きの行ができる所では改行を残します。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: multi-line-statements/joined]
[fixture: multi-line-statements/acc-descr-joined]
[fixture: multi-line-statements/empty-line-inside-joined]
[corpus fixture: class/lex-direction-line-value-next-line]

`style:#a direction;` のように、`direction` の行が、
無視される `;` で終わるときは、`direction` と値の間にディレクティブがなく、
つないだ行でも同じ `;` が無視されるなら、値の前に空白を 1 つ置いてつなぎます。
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
[fixture: multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture: multi-line-statements/direction-value-after-an-ignored-semicolon-and-a-directive-kept]
[fixture: multi-line-statements/direction-value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture: multi-line-statements/direction-value-before-another-direction-after-a-directive-and-an-ignored-semicolon-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored `;`, in a class diagram]
[test: U+2029 in the indentation of the value after a directive and an ignored `;`, in a class diagram]
[test: U+00A0 in the indentation of the value after a directive and an ignored `;`, in a class diagram]
[test: U+00A0 before the line break after a directive and an ignored `;` of a direction line, in a class diagram]
[test: U+2028 before the line break after a directive and an ignored `;` of a direction line, in a class diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a direction line, in a class diagram]

`direction` と値の間の改行は、1 行にすると別の向きになる所では残します。
値から次の U+2028、U+2029、改行までの文字列に、`direction` と、
その行の値より先に mermaid.js が試す値が続いている所です。
2 つの間の空白に改行、U+2028、U+2029 があっても同じです。
ディレクティブと、無視される `;` は除いて読みます。
mermaid.js は `TB`、`BT`、`RL`、`LR` の順に大文字だけを試し、
図の向きは最後の向きの指定の文が決めるので、
この理由で改行を残すのはその文だけです。
`%%` で始まる文も、ここではほかの文と同じに数えます。
残した行は通常の継続の字下げにし、行末の空白とタブは付けません。
`direction`、改行、`LR direction TB` は 2 行で印字します。
`direction LR direction TB` の向きが `TB` になるからです。
後の行が `TB direction LR` なら 1 行につなぎます。

[fixture:
direction-lines/value-after-a-directive-before-an-earlier-value-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-later-joined]
[fixture: multi-line-statements/direction-value-before-the-same-value-joined]
[fixture: direction-lines/value-after-a-directive-before-an-earlier-value-that-a-direction-follows-joined]
[fixture: multi-line-statements/direction-value-before-a-lower-case-value-joined]
[fixture: multi-line-statements/direction-value-before-one-tried-first-on-a-later-line-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-after-an-empty-line-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-with-a-directive-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-with-a-directive-in-the-keyword-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-with-a-comment-line-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-with-a-semicolon-kept]
[fixture: multi-line-statements/direction-value-before-one-tried-first-with-text-before-kept]
[fixture: multi-line-statements/direction-value-before-a-later-direction-statement-joined]
[fixture: multi-line-statements/direction-value-of-the-last-direction-statement-kept]
[fixture: multi-line-statements/direction-value-before-a-percent-direction-statement-with-its-value-joined]
[fixture: multi-line-statements/percent-direction-value-before-one-tried-first-kept]
[test: U+2028 past a `direction` with a value that is tried first on the line of the value, in a class diagram]
[test: U+2029 past a `direction` with a value that is tried first on the line of the value, in a class diagram]
[test: U+2028 after the value on a later line, before a `direction` with a value that is tried first, in a class diagram]
[fixture: multi-line-statements/direction-value-before-a-split-one-tried-first-kept]

1 行にすると値の行の `direction` が後の行を取り込む所でも、
`direction` と値の間の改行は残します。
その `direction` と後の行の値との間が空白とコメント行だけで、その値が、
文の値と同じか、mermaid.js が先に試す値であり、
文の値とその `direction` の間に U+2028 も U+2029 もない所です。
ディレクティブと、無視される `;` は除いて読みます。
1 行にすると、mermaid.js は後の行の値を向きとして読み、
その行の残りも一緒に取り込むので、その行が述べる内容が失われるか、
向きが変わります。
最後でない文も含め、どの向きの指定の文も同じです。
`direction`、改行、`LR direction`、改行、`LR --> C` は改行を残します。
`LR direction` の所が `TB direction` なら 1 行につなぎます。
mermaid.js が `TB` を先に試すからです。

[fixture: multi-line-statements/direction-value-before-a-later-line-with-the-same-value-kept]
[fixture: multi-line-statements/direction-value-before-a-later-line-with-one-tried-first-that-a-direction-follows-kept]
[fixture: multi-line-statements/direction-value-before-a-later-line-with-one-tried-later-joined]
[fixture: multi-line-statements/direction-value-before-the-same-value-after-an-empty-line-kept]
[fixture: multi-line-statements/direction-value-before-the-same-value-after-a-comment-line-kept]
[fixture: multi-line-statements/direction-value-before-the-same-value-after-a-directive-line-kept]
[fixture: multi-line-statements/direction-value-before-the-same-value-after-an-ignored-semicolon-kept]
[fixture:
multi-line-statements/direction-value-before-the-same-value-after-a-direction-that-an-ignored-semicolon-splits-kept]
[fixture: multi-line-statements/direction-value-before-the-same-value-after-a-direction-that-a-directive-splits-kept]
[fixture: multi-line-statements/direction-value-before-a-later-line-with-a-lower-case-value-joined]
[fixture: multi-line-statements/direction-value-before-text-and-a-later-line-with-the-same-value-joined]
[fixture: multi-line-statements/direction-value-before-a-direction-at-the-end-of-the-text-joined]
[fixture: multi-line-statements/direction-value-before-a-later-line-with-the-same-value-in-a-percent-statement-kept]
[test: U+2028 past the `direction` that ends the line of the value, before a later line with that value, in a class diagram]
[test: U+2029 past the `direction` that ends the line of the value, before a later line with that value, in a class diagram]
[test: U+2028 before the `direction` that ends the line of the value, before a later line with that value, in a class diagram]
[test: U+2029 before the `direction` that ends the line of the value, before a later line with that value, in a class diagram]

1 行にすると、無視される `;` が `direction` か値を分ける所でも、
`direction` と値の間の改行は残します。
`style:#a` を含む行の `direc;tion` がその形です。
mermaid.js はその `;` を読み飛ばしますが、
整形ツールはそのような行を構文エラーにするので、
整形した結果をもう一度整形できなくなります。
どの向きの指定の文も同じです。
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
その `direction` か値の中にディレクティブがある所でも、
`direction` と値の間の改行は残します。
`LR direc%%{x}%%tion LR` がその形です。
整形ツールは向きの行のそのような語を構文エラーにするので、
整形した結果をもう一度整形できなくなります。
どの向きの指定の文も同じです。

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
class 図はその隙間を値の前に空白のない ` %%{x}%%` と印字するからです。
`LR direction %%{x}%%LR` はつなぎます。

[fixture: multi-line-statements/direction-value-before-a-direction-with-two-spaces-joined]
[fixture: multi-line-statements/direction-value-after-a-directive-before-two-spaces-before-a-later-direction-joined]
[test: class: U+2028 between the later `direction` and its value keeps the line break]
[test: class: a no-break space between the later `direction` and its value keeps
the line break]

コメントかディレクティブの隣の改行は残し、
構造の続きの行と間の注釈を 1 段深く置きます。
ただし、行の終わりのディレクティブの後の改行は、
方向の行が残す所を除いてつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
閉じていないディレクティブの後では、ディレクティブが取る改行と字下げを、
書かれたまま印字します。
詳しくは、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。

[fixture: multi-line-statements/unclosed-directive-line-break-kept]
[fixture: multi-line-statements/breaks-decided-one-by-one]

行をつないでも、値の中の空白は変えません。
ただし、`accDescr` のテキストの中の空白とタブの連なりは、
テキストの中にディレクティブがないときは、
空白 1 つで印字します（[ラベル](#ラベル)を参照してください）。
`accTitle` とノートのテキストの中の連なりは残り、ノートでは、
空白 2 つも変わりません（`note "a %%{init: {}}%% b"` のテキストは、`a`、
空白 2 つ、`b`）。
残す行の行末には空白とタブを置きません。
コメントで結合される領域では、文全体を原文のまま残します。
ただし、
ブロックの開始行の `{` までの部分を
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
が整形する場合は除きます。
class では文の区切りに `;` を使えません。
向きの指定のほかの文は、最初の行にキーワードしかないので、行をつないでも、
行の規則が無視する `;` は変わらず、`;` があってもつなぎます。
向きの指定の文は、上で述べたとおり、最初の行に `;` を持つことがあります。
1 行にすると行の規則が無視する `;` が変わる所では、改行を残します。
`style:#a direction;`、改行、`LR style:#b x;%%{x}%%` は 2 行のままです。
`accTitle` と `accDescr` の `:` は、キーに値を与えるコロンなので、
通常の次行の値を同じ行につなげ、`:` の後に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
値の中の `;` は、値の文字として残ります。

[test: class: a block opening before a comment region]
[fixture: multi-line-statements/comment-line-after-direction-trimmed]
[fixture: multi-line-statements/semicolon-value-joined]
[fixture: multi-line-statements/direction-value-where-one-line-changes-the-ignored-semicolon-kept]
[fixture: multi-line-statements/comment-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]
[fixture: multi-line-statements/comment-inside-title-kept]
[corpus fixture: class/lex-directive-in-string-spaces]

U+2028 か U+2029 の後のコメント行を含む文は、結合される領域です。
mermaid.js はそのコメント行を除き、
前後のテキストを 1 行として読むので（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）、その文は、
各部分の間隔と後の行のインデントも含めて書かれたまま残します。
ただし、ここでリンクした節が整形する、ブロックの開始行の部分は除きます。
その文字を改行にすると、対象にするどの版も、`class A`、U+2028、コメント行、
`B` を `AB` ではなくクラス `A` と読みます。
ラベルが次の行に立つ関係は、
対象にするどの版も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`A --> B`、U+2029、`%% keep`、改行、`: x` の U+2029 を空白にすると、
対象にするどの版も同じに描きますが、
関係の後のコメントが改行を取ります（既知の差異 `comment-takes-line-break`。
詳しくは、
[互換性の、コメントの後の空白だけの行](./compatibility.ja.md#コメントの後の空白だけの行)
を参照）。
パーサーはこれを読まないので、整形ツールはその形を印字しません。

[test: class: ls-comment-in-class-statement]
[test: class: ps-comment-in-relation-statement]
[test: class: a space in place of the U+2029 before a comment after a relation, then a label line]

入力
([multi-line-statements/joined-input.mmd](../tests/fixtures/class/multi-line-statements/joined-input.mmd)):

```mmd
classDiagram
accTitle:
A title
direction
LR
```

出力
([multi-line-statements/joined-output.mmd](../tests/fixtures/class/multi-line-statements/joined-output.mmd)):

```mmd
classDiagram
  accTitle: A title
  direction LR
```

入力
([multi-line-statements/comment-inside-kept-input.mmd](../tests/fixtures/class/multi-line-statements/comment-inside-kept-input.mmd)):

```mmd
classDiagram
direction
%% c
LR
```

出力
([multi-line-statements/comment-inside-kept-output.mmd](../tests/fixtures/class/multi-line-statements/comment-inside-kept-output.mmd)):

```mmd
classDiagram
  direction
    %% c
    LR
```

`accTitle:`と`accDescr:`の次行の値は、結合で貪欲な方向行の規則が現れる場合、
結合すると対象にするどの版でもアクセシビリティのテキストが変わるため、
改行を保ちます。
小文字の`direction`、空白、大文字のTB・BT・LR・RLの並びで、
長い文字列の一部でも同じです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
従来の複数行の配置で値を語より1段深く置き、
値が方向文として読まれるのを防ぎます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
`:` の前にディレクティブがあっても同じです。

[fixture: multi-line-statements/title-next-direction-tb]
[fixture: class/multi-line-statements/direction-directive-in-value-kept]
[fixture: class/multi-line-statements/title-next-direction-directive-in-value]
[fixture: multi-line-statements/title-next-direction-directive-before-colon]
[fixture: multi-line-statements/description-next-direction-directive-before-colon]
[fixture: multi-line-statements/title-next-direction-bt]
[fixture: multi-line-statements/title-next-direction-lr]
[fixture: multi-line-statements/title-next-direction-rl]
[fixture: multi-line-statements/description-next-direction-tb]
[fixture: multi-line-statements/description-next-direction-bt]
[fixture: multi-line-statements/description-next-direction-lr]
[fixture: multi-line-statements/description-next-direction-rl]
[fixture: multi-line-statements/direction-value-with-prefix]

TDとほかの大小文字はその方向行の規則ではないので、通常の次行の値をつなぎます。

[fixture: multi-line-statements/title-next-direction-td]
[fixture: multi-line-statements/description-next-direction-td]
[fixture: multi-line-statements/lower-case-direction-value]

`tabWidth: 0`と`useTabs`でも設定の継続幅を使い、CRも正規化後に同じ判断をします。

[fixture: multi-line-statements/direction-value-zero-width]
[fixture: multi-line-statements/direction-value-tabs]
[test: accessibility revisions: class direction-value-cr]

入力（エスケープ表記）: `"classDiagram\nclass A11y\naccTitle:\n direction LR"`。

出力
([multi-line-statements/title-next-direction-lr-output.mmd](../tests/fixtures/class/multi-line-statements/title-next-direction-lr-output.mmd)):

```mmd
classDiagram
  class A11y
  accTitle:
    direction LR
```

### 方向の行

`direction` と値のある行は、
文の文脈が読む所では方向の行で（その文脈の最初の規則で、
どの行の始まりでも試されます）、
メンバーの本体の中では `direction LR` はメンバーの行で、
namespace の本体の中では拒否されます。
mermaid.js は `direction` の前のテキストと値の後のテキストを読みません。
そのテキストの中の空白とタブの連なりは、
空白 1 つで印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
それと `direction` の間、`direction` と値の間の空白は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
2 つのものの間にあるキーワードの両側と、
キーワードとそれが取るものの間に空白を 1 つ与えるため空白 1 つにし、
値に接したテキストは接したまま残します。

[fixture: direction-lines/text-kept]
[fixture: direction-lines/text-after-value-separated]
[fixture: direction-lines/text-before-touching-kept]
[fixture: direction-lines/text-before-collapsed]
[fixture: direction-lines/in-namespace]
[fixture: direction-lines/values-and-tabs]
[fixture: direction-lines/directive-around-value]
[fixture: direction-lines/comment-mark-after-value-kept]
[corpus fixture: class/lex-direction-in-namespace]
[corpus fixture: class/lex-direction-in-member-body]

namespace の本体の行は方向の行にならないので、そこの U+2028 と U+2029 は、
ほかの行と同じに印字します。
namespace の文とクラスのメンバーは `{` の後で別の行に移ります。
そちらの行に移る方向の行は、
`{` より前の U+2028 と U+2029 を残す理由になりません。
`{` と同じ行に残る方向の行は、
ほかの行と同じに数えます（[行区切り](./sequence.ja.md#行区切り)を参照）。
`namespace`、U+2028、
`N { class A["x direction LR"] }` の 1 行目は `namespace N {` と印字し、
`class`、U+2028、`A["x direction LR"] {` の U+2028 は残します。

[test: U+2028 before the bracket of a class label with a direction in a namespace body]
[test: U+2028 before the bracket of a class label with a direction in a namespace body on one line]
[test: U+2028 before the string of a note with a direction in a namespace body]
[test: U+2028 before the label of a namespace with a direction in a namespace body]
[test: U+2028 before the name of a namespace whose line holds a direction in its body]
[test: U+2028 before the name of a namespace on a line that a semicolon keeps together with a direction]
[test: U+2028 before the name of a labeled namespace whose line holds a direction in its body]
[test: U+2028 before the name of a class whose line holds a direction in its members]
[test: U+2028 before the name of a nested namespace whose line holds a direction in its body]
[test: U+2028 before the bracket of a class label whose line holds a direction in its members]
[test: U+2028 before the string of a class label whose line holds a direction in its members]
[test: U+2028 before the closing bracket of a class label whose line holds a direction in its members]
[test: U+2028 before the bracket of a namespace label whose line holds a direction in its body]
[test: U+2028 before the string of a namespace label whose line holds a direction in its body]
[test: U+2028 before the class mark of a class whose line holds a direction in its members]
[test: U+2029 before the name of a namespace whose line holds a direction in its body]
[test: U+2028 before the name of a class with a direction in its label and in its members]
[test: U+2028 before the name of a namespace with a direction in its label and in its body]
[test: U+2028 before the bracket of a class label with a direction, before members with a direction]
[test: U+2028 before the name of a class with a direction in a member after its brace on one line]

記号の前の U+2028 と U+2029 は、`direction` の行のそばでは、
書かれたまま残ることがあります。
どこで残すかは[行区切り](./sequence.ja.md#行区切り)のとおりです。

[test: U+2028 before the bracket of a class label with a direction that an ignored semicolon splits stays]
[test: U+2028 before the bracket of a class label with a direction that a classDef semicolon splits stays]
[test: U+2028 before the bracket of a class label whose semicolon the line rule would then ignore stays]
[test: U+2028 before the label of a class namespace with a direction stays]
[test: U+2028 before the bracket of a class label with a direction stays]
[test: U+2028 before the bracket of a class label that is a direction stays]
[test: U+2028 before the bracket of a class label with a direction that a directive splits stays]
[test: U+2028 before the colon of a class accTitle line with a direction stays]
[test: U+2029 before the colon of a class accDescr line with a direction stays]
[test: U+2028 before the bracket of a class label with a lower-case direction value]

`directionLR` のように `direction` で始まり値に接している語は、
方向の行ではなくクラスの名前です。
`direction` の後ろに空白を挿入すると、図が変わるので、書かれたまま残します。

[fixture: direction-lines/no-whitespace-is-a-class-kept]

入力
([direction-lines/text-kept-input.mmd](../tests/fixtures/class/direction-lines/text-kept-input.mmd)):

```mmd
classDiagram
direction    LR
class A   direction RL
direction TBX
```

出力
([direction-lines/text-kept-output.mmd](../tests/fixtures/class/direction-lines/text-kept-output.mmd)):

```mmd
classDiagram
  direction LR
  class A direction RL
  direction TBX
```

### 空の説明ブロック

内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
すでに空の内側は空のままです。
キーワードと開始括弧の間には空白を 1 つ置きます。
`accDescr{  }` は `accDescr {}` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてどちらも与えます。
Prettier は、何も持たない括弧の内側に何も置かず（`x = { }` は `x = {};`）、
ブロックを開く `{` の前に空白を 1 つ置きます（`class A{}` は `class A {}`）。
改行や、改行しない空白、U+2028、U+2029 のようなほかの空白文字を含む内側も、
`{}` と印字します。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: class Unicode and tab interiors]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。

空の説明ブロック `accDescr {}` は、同じ行の別の文やヘッダーと並ぶとき、
その前でも後でも、文になります。
`accDescr {} class A` は A を宣言し、
`classDiagram accDescr {}` や `note for A "x" accDescr {}` も受理されますが、
行に単独の `accDescr {}` は、mermaid.js と同じく拒否されます。
そうした行は、文を一緒に残します。
その行に本体を持つクラスは、ほかのクラスと同じように印字し、
メンバーは 1 段深く、`}` はその行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
その行に本体を持つクラスのメンバーは開く行より 1 段深く、
閉じる `}` はその行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。

[fixture: empty-description-blocks/before-class-with-body-indented]
[fixture: empty-description-blocks/kept-with-statement]
[fixture: empty-description-blocks/after-statement]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/two-blocks-kept]
[fixture: empty-description-blocks/directive-between-kept]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/followed-by-empty-lines-collapsed]
[corpus fixture: class/gram-empty-description-block-alone]
[corpus fixture: class/header-empty-description-block-then-statement]

入力
([empty-description-blocks/kept-with-statement-input.mmd](../tests/fixtures/class/empty-description-blocks/kept-with-statement-input.mmd)):

```mmd
classDiagram
accDescr {}   class A
```

出力
([empty-description-blocks/kept-with-statement-output.mmd](../tests/fixtures/class/empty-description-blocks/kept-with-statement-output.mmd)):

```mmd
classDiagram
  accDescr {} class A
```

入力
([empty-description-blocks/after-statement-input.mmd](../tests/fixtures/class/empty-description-blocks/after-statement-input.mmd)):

```mmd
classDiagram accDescr {}
class A
note for A "x"   accDescr {}
```

出力
([empty-description-blocks/after-statement-output.mmd](../tests/fixtures/class/empty-description-blocks/after-statement-output.mmd)):

```mmd
classDiagram accDescr {}
  class A
  note for A "x" accDescr {}
```

複数行に書かれたブロックは、その後に続く文を、閉じ波括弧の隣に残します。
空白だけのブロックは 1 行に結合し、コメントを含むブロックは改行を保ちます。
`accDescr`、改行、`{} class A` はクラス A を宣言しますが、
`class A` を独立した行に置くと、ブロックが単独になり、入力が拒否されるからです。

[fixture: empty-description-blocks/over-lines-joined]
[fixture: empty-description-blocks/over-lines-empty-line-joined]
[fixture: empty-description-blocks/over-lines-comment-line-kept]

入力
([empty-description-blocks/over-lines-joined-input.mmd](../tests/fixtures/class/empty-description-blocks/over-lines-joined-input.mmd)):

```mmd
classDiagram
accDescr
{} class A
accDescr {
} class B
```

出力
([empty-description-blocks/over-lines-joined-output.mmd](../tests/fixtures/class/empty-description-blocks/over-lines-joined-output.mmd)):

```mmd
classDiagram
  accDescr {} class A
  accDescr {} class B
```

### 閉じていないバッククォートの名前

閉じていないバッククォートの名前はテキストの終わりまで続き、
mermaid.js はテキストの終わりの空白と改行もその一部として読みます。
その名前はテキストの終わりまで書かれたまま印字し、
後に改行を足すと対象にする版の一部で図が変わるため、改行を足しません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
要点は行末にあるものなので、例は、`\n` を改行とする文字列で書きます。
``"classDiagram\nclass A\nclass `x y  \n\n"`` は
``"classDiagram\n  class A\n  class `x y  \n\n"`` と印字し、
`y` の後の 2 つの空白と改行は残ります（fixture `kept` は
[フォルダー](../tests/fixtures/class/unclosed-backquoted-names)にあります）。

[fixture: unclosed-backquoted-names/kept]
[fixture: unclosed-backquoted-names/at-end-of-text-kept]
[fixture: unclosed-backquoted-names/over-lines-kept]
[fixture: unclosed-backquoted-names/in-relation-kept]

## 書かれたまま残すもの

[複数行の値](#複数行の値)の説明本文の字下げを除き、
次のテキストは書かれたまま残します。
変えると図が変わるか、入力が拒否されるからです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

- 値のテキスト。
  namespace のラベルでない文字列、バッククォートの名前、ラベルのテキスト、
  スタイル（最初の `:` と `,` の前後の空白と、コメント、`url(` の外で、
  バックスラッシュの後ろのエスケープでもない所の語の間の連続を除きます）、
  `accTitle` のテキスト。

  [fixture: whitespace-between-tokens/style-colon-and-comma-spaced]
  [fixture: labels/accessibility-text-runs-collapsed]

- 属性と注釈の中身、メソッドの各フィールドの中身、
  `~` から `~` までのジェネリック型。
  ただし、属性とメソッドの中身のうち、
  [メンバーの行](#メンバーの行)が述べる可視性記号の後の空白は除きます。
  mermaid.js が HTML のタグとして読む、
  クラス名の `:` の後の注釈（`A : <<inter   face>>`）も除きます（詳しくは
  [メンバーの行](#メンバーの行)を参照）。

- 空白だけのラベルの `:` の後の空白と、
  残る `;` を含む行のラベルの `:` の後に空白があるかどうか。

- 文の後のコメントの後の空白だけの行。
  空白 1 つにする。

- セミコロン行かコメントで結合される領域の保護対象の文。
  ただし、
  ブロックの開始行のうち
  [U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
  が整形する部分は除きます。

- 閉じていないバッククォートの名前。
  テキストの終わりまで。

- ヘッダーの綴り。
  `classDiagram` か `classDiagram-v2`。
  対象にする版のうち 1 つは、一方と他方で、
  別の `aria-roledescription` と別のマーカーの id を書きます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
  を参照してください。

  [fixture: indentation/header-v2-kept]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。

[fixture: comments/mark-run-one-space]
