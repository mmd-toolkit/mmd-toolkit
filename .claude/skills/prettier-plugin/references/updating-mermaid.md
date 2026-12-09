# When mermaid.js is updated (prettier-plugin)

Section numbers below are those of [SKILL.md](../SKILL.md).

1. Before the pin is raised, run the script of step 3 and keep its output: the
   pinned mermaid.js is then the old one. Then updating the pin of mermaid.js,
   regenerating the fixtures, and classifying the differences come first, with
   the tests-mermaid-update SKILL. Their results are the input.
2. Run the regular tests.
3. Read the formatting fixtures with the new mermaid.js:

   ```sh
   pnpm --filter prettier-plugin-mmd run test:read-with-mermaid
   ```

   The regular tests run no mermaid.js: they compare the Db that the tree of
   each text denotes, and the fixtures of the formatter are not in the corpus,
   so a new mermaid.js can read the written text and the printed text of a
   fixture differently with no test failing. The script reads both texts of
   every fixture with the pinned mermaid.js, draws nothing, and lists the
   fixtures that it reads differently, in two tables:
   - The first table: the Db differs, and the kinds of exception that
     `dbForFormattingComparison` (`tests/db-comparison.ts`) applies make it the
     same, with the kinds named. These are the exceptions that
     [The check, and formatting that changes the Db](../../../../packages/prettier-plugin-mmd/docs/printed-form.md#the-check-and-formatting-that-changes-the-db)
     says to check again by drawing, and the kinds say which.
   - The second table, in groups that the script names by the kind of
     difference:
     - `not explained by a kind of exception`, `only the input is accepted`,
       `only the output is accepted`, and `another diagram type`: the Db differs
       and no kind makes it the same, or only one of the two texts is accepted,
       or the diagram type differs, which is the first case of step 4, except a
       written text that the new mermaid.js rejects and the old one accepted,
       which is the second. A fixture whose written text mermaid.js rejects and
       whose printed text it accepts (`only the output is accepted`) is listed
       too, since the formatter prints some rejected texts in a form that
       mermaid.js accepts.
     - `no Db summary`: mermaid.js accepted both texts and one gave no summary,
       so there is nothing to compare. Draw the pair as step 7 says.
     - `the comparison failed`, with its message, in a group for each message:
       the script or `tests/db-comparison.ts` has a defect, which is fixed
       before the list is read.

   A pair that is on the output kept in step 1 as well is not new.

   The script does not find a pair that is read alike and drawn differently,
   since it draws nothing. It does not find a text that is in no fixture file
   either: the texts that a test passes from its code (such as
   `tests/line-separators.test.ts`), and the printed side of the inputs of the
   corpus, which the corpus does not record. Read such a text with `runMermaid`,
   as the probe in section 4 of the skill [tests](../../tests/SKILL.md) does,
   and draw it as step 7 says.

4. Classify the failures:
   - The Db of a corpus input or fixture differs before and after formatting:
     mermaid.js's lexing or grammar changed, and the premise of a printer rule
     (a section of the specification) changed. Fix the specification first (the
     spec SKILL), then the rule.
   - The acceptance or the Db of the input before formatting changed: not a
     printer problem. Write the fixture outputs again and read the diff.
   - An exception or a non-idempotent output: a missing printer rule.
5. When a rule changes, write it into the documents as in section 5, and bring
   the fixtures, the rules document, `docs/compatibility.md`, and the README
   along.
6. Check that the sections of the specification and the mermaid.js links that
   the rules' comments point to still match the new version.
7. Compute the versions that count for each diagram type again (the table in
   `docs/compatibility.md`, Versions of mermaid.js that count) and go through
   the table Forms kept for versions of mermaid.js that count, row by row. A row
   that names the pinned version is run again with the new pinned version: the
   other form that it names, and the written form; where the new pinned version
   still rejects, reads, or draws the other form differently, the row names the
   new pinned version in place of the old one, and otherwise the old pinned
   version is taken out of the row; a row that then names no version that counts
   is taken out. For a diagram type added during the period, its first minor
   version replaces the smallest minor version of its major version for that
   diagram type only. A rule none of whose named versions counts any longer for
   its diagram type is taken out, and the form that the rules of
   `docs/printed-form.md` give is printed, checked as step 3 of section 3 of
   [SKILL.md](../SKILL.md) says: the text before and after formatting, in every
   version that counts. The published output changes, so a changeset goes with
   it. Write only the versions that still count for each diagram type into the
   rows that stay, and add a row, in the same change, for each new kind that the
   drawings of the new versions show.
