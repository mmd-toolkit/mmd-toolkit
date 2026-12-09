# When mermaid.js is updated (prettier-plugin)

Section numbers below are those of [SKILL.md](../SKILL.md).

1. Updating the pin of mermaid.js, regenerating the fixtures, and classifying
   the differences come first, with the tests-mermaid-update SKILL. Their
   results are the input.
2. Run the regular tests.
3. Classify the failures:
   - The Db of a corpus input or fixture differs before and after formatting:
     mermaid.js's lexing or grammar changed, and the premise of a printer rule
     (a section of the specification) changed. Fix the specification first (the
     spec SKILL), then the rule.
   - The acceptance or the Db of the input before formatting changed: not a
     printer problem. Write the fixture outputs again and read the diff.
   - An exception or a non-idempotent output: a missing printer rule.
4. When a rule changes, write it into the documents as in section 5, and bring
   the fixtures, the rules document, `docs/compatibility.md`, and the README
   along.
5. Check that the sections of the specification and the mermaid.js links that
   the rules' comments point to still match the new version.
6. Compute the versions that count for each diagram type again (the table in
   `docs/compatibility.md`, Versions of mermaid.js that count) and go through
   the table Forms kept for versions of mermaid.js that count, row by row, one
   diagram type of the row at a time. For a diagram type added during the
   period, its first minor version replaces the smallest minor version of its
   major version for that diagram type only.
   - A row that says "every version that counts" and does not name a version
     that counts now: take the words out of the row, and change "every version
     that counts" to "some of the versions that count" in the reason of the
     section that the row links to. Draw nothing for this; the row is drawn in
     that version only when it is about to be taken out, as the next point says.
   - A diagram type none of whose named versions counts any longer: draw the two
     forms in every version that counts for it before anything is taken out.
     Where a version needs the form, name it and keep the row, with the reason
     saying "some of the versions that count" or "every version that counts" as
     the drawings show. Where none does, take the rule out: the form that the
     rules of `docs/printed-form.md` give is printed, the reason in the section
     that the row linked to is taken out or states the printed form, and a
     changeset goes with it, since the published output changes. Where the rule
     column of the row says none, the rules give no form: the form is decided as
     section 4 of `docs/printed-form.md` says, and the row stays until it is
     decided.

   Write only the versions that still count for each diagram type into the rows
   that stay, and add a row, in the same change, for each new kind that the
   drawings of the new versions show. Then go through the records of the
   drawings that the sentences of the rules documents point to, each of which
   names the versions that its text was drawn in: a record that lacks a version
   that counts now is drawn again in that version before its names change, and
   where that version draws the two forms differently, the form is kept as
   written and gets a row.
