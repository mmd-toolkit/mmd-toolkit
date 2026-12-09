# mermaid.js の更新のとき（prettier-plugin）

以下の節の番号は、[SKILL.ja.md](../SKILL.ja.md) の節の番号である。

1. pin を上げる前に、手順 3 のスクリプトを走らせて出力を残す。
   このとき固定している mermaid.js は古いほうである。
   そのあと、mermaid.js の pin の更新、fixture の再生成、差分の分類は、
   tests-mermaid-update の SKILL の手順で先に行う。
   その結果を入力にする。
2. 通常のテスト一式を回す。
3. 整形の fixture を、新しい mermaid.js に読ませる:

   ```sh
   pnpm --filter prettier-plugin-mmd run test:read-with-mermaid
   ```

   通常のテストは mermaid.js を走らせず、
   それぞれのテキストの木が表す Db を比べる。
   整形の fixture はコーパスに入っていないので、
   新しい mermaid.js が fixture の書いた形と印字した形を違って読んでも、
   失敗するテストはない。
   このスクリプトは、すべての fixture の 2 つのテキストを、
   固定した mermaid.js に読ませる。
   描かずに、違って読んだ fixture を 2 つの表に挙げる:
   - 1 つ目の表：Db が違い、例外の種類で同じになる fixture。
     種類は `dbForFormattingComparison`（`tests/db-comparison.ts`）が当て、
     表に挙げる。
     これらは、もう一度描いて確かめる例外で、種類がどれかを示す。
     例外は、
     [確かめ方と、Db を変える整形](../../../../packages/prettier-plugin-mmd/docs/printed-form.ja.md#確かめ方とdb-を変える整形)
     に挙げてある。
   - 2 つ目の表：スクリプトが差の種類で名付けた群に分かれる。
     - `not explained by a kind of exception`、`only the input is accepted`、
       `only the output is accepted`、`another diagram type` の群。
       Db が違い、どの種類でも同じにならない fixture、
       2 つのテキストの一方しか受理されない fixture、図種が違う fixture。
       手順 4 の最初の場合に当たる。
       ただし、前の mermaid.js が受理し、
       新しい mermaid.js が拒否する書いたテキストは、2 番目の場合に当たる。
       書いたテキストを mermaid.js が拒否し、
       印字したテキストを受理する
       fixture（`only the output is accepted`）も挙がる。
       整形が、拒否されるテキストを、
       mermaid.js が受理する形で印字することがあるからである。
     - `no Db summary` の群。
       mermaid.js は両方を受理したが、一方が要約を返さず、比べるものがない。
       手順 7 のとおりに、その組を描く。
     - `the comparison failed` の群。
       メッセージごとに群が分かれる。
       スクリプトか `tests/db-comparison.ts` の欠陥なので、一覧を読む前に直す。

   手順 1 で残した出力にもある組は、新しくない。

   このスクリプトは描かないので、読みが同じで描画が変わる組を見つけない。
   fixture のファイルにないテキストも見つけない。
   テストがコードの中から渡すテキスト（`tests/line-separators.test.ts`
   など）と、コーパスの入力の印字した側で、コーパスは後者を記録しない。
   そのようなテキストは、
   skill [tests](../../tests/SKILL.ja.md) の 4 節の probe のように `runMermaid`
   で読み、手順 7 のとおりに描く。

4. 失敗を分類する:
   - コーパスや fixture の Db が、
     整形の前後で違う: mermaid.js の字句や文法が変わり、
     printer の規則の前提（仕様の節）が変わった。
     仕様を先に直し（spec の SKILL）、それから規則を直す。
   - 整形の前の入力の受理や Db が変わった: printer の問題ではない。
     fixture の出力を書き出し直し、差分を読む。
   - 例外や冪等でない出力: printer の欠け。
5. 規則を変えるときは 5 節のとおり文書に書き、fixture、規則の文書、
   `docs/compatibility.md`、README を合わせる。
6. 規則のコメントが指す仕様の節と mermaid.js のリンクが、
   新しい版でも合っているかを確かめる。
7. 図種ごとに対象にする版（`docs/compatibility.md` の「対象にする mermaid.js
   の版」の表）を計算し直し、
   「対象にする版の mermaid.js のために残す形」の表を 1 行ずつ見る。
   固定している版を挙げた行は、行が書く別の形と書かれた形を、
   新しく固定する版で走らせ直す。
   新しい版も別の形を拒否するか、違って読むか、違う図に描くときは、
   行の前の固定版を新しい版に置き換え、そうでなければ行から前の固定版を外す。
   そのうえで、対象にする版を 1 つも挙げなくなった行は外す。
   期間の途中で加わった図種では、その図種に限り、
   同じメジャー版の最小マイナー版を最初に読めるマイナー版に置き換える。
   挙げた版がその図種について 1 つも対象に残っていない規則は外し、
   `docs/printed-form.md` の決まりが与える形で印字する。
   その形は、[SKILL.ja.md](../SKILL.ja.md) の 3 節の手順 3 のとおり、
   整形の前後のテキストを、対象にするすべての版で描いて確かめる。
   公開済みの出力が変わるので、変更票を付ける。
   残る行には、図種ごとに対象の版のうちその形が要る版の名前だけを書く。
   新しい版の描画で見つかった新しい種類は、同じ変更で行を足す。
