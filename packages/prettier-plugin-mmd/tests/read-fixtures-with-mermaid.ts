/**
 * Reads every formatting fixture with the pinned mermaid.js, the input as
 * written and the output as printed, and lists the fixtures for which the two
 * texts are read differently. It draws nothing and takes no input of its own.
 * Run it when the pinned mermaid.js is updated, because the tests of the
 * formatter do not run mermaid.js: they compare the Db that the tree of each
 * text denotes, which stays as the corpus recorded it (see
 * `.claude/skills/prettier-plugin/references/updating-mermaid.md`).
 *
 * The list has two tables. The first holds the fixtures whose Db differs
 * before and after formatting and is made the same by the functions of the
 * kinds of exception of `db-comparison.ts` (docs/printed-form.md, The check,
 * and formatting that changes the Db), each with the kinds. The second holds
 * the fixtures that no kind makes the same, those that mermaid.js accepts in
 * one form and rejects in the other, those of another diagram type, those with
 * no Db summary, and those whose comparison failed.
 *
 * Run it with
 * `pnpm --filter prettier-plugin-mmd run test:read-with-mermaid`.
 */
import { mermaidVersion, runMermaid } from "@mmd-toolkit/tests/mermaid"
import type { MermaidOutcome } from "@mmd-toolkit/tests/mermaid"
import { compareReadings } from "./db-comparison.ts"
import type { ReadingDifference } from "./db-comparison.ts"
import { loadFormatFixtures } from "./fixtures.ts"

/** The diagram type of the text that mermaid.js accepted, as it detected it. */
function diagramTypeOf(
  written: MermaidOutcome,
  printed: MermaidOutcome,
): string {
  const accepted = written.accepted ? written : printed
  return accepted.accepted ? accepted.diagramType : "rejected"
}

interface Row {
  readonly id: string
  readonly diagramType: string
  readonly difference: ReadingDifference
}

const fixtures = await loadFormatFixtures()
const started = Date.now()
const rows: Row[] = []
let alike = 0
for (const [index, fixture] of fixtures.entries()) {
  if (fixture.output === null) {
    throw new Error(
      `${fixture.outputPath} is missing; run pnpm --filter prettier-plugin-mmd run test:update`,
    )
  }
  try {
    const written = await runMermaid(fixture.input)
    const printed = await runMermaid(fixture.output)
    const difference = compareReadings(
      written,
      printed,
      fixture.input,
      fixture.output,
    )
    if (difference === null) alike++
    else
      rows.push({
        id: fixture.id,
        diagramType: diagramTypeOf(written, printed),
        difference,
      })
  } catch (error) {
    throw new Error(`${fixture.id}: ${String(error)}`, { cause: error })
  }
  if ((index + 1) % 1000 === 0)
    process.stderr.write(`${index + 1} of ${fixtures.length} fixtures read\n`)
}

/** Writes a heading with a count, then each group of rows with its own count. */
function writeGroups(
  heading: string,
  groups: ReadonlyMap<string, readonly Row[]>,
): void {
  let total = 0
  for (const group of groups.values()) total += group.length
  process.stdout.write(`\n${heading}: ${total}\n`)
  for (const [name, group] of [...groups].sort(([a], [b]) =>
    a < b ? -1 : 1,
  )) {
    process.stdout.write(`\n${name}: ${group.length}\n`)
    for (const row of group)
      process.stdout.write(`  ${row.id} (${row.diagramType})\n`)
  }
}

const explained = new Map<string, Row[]>()
const unexplained = new Map<string, Row[]>()
for (const row of rows) {
  const { difference } = row
  const [groups, name] =
    difference.kind === "explained"
      ? [explained, [...new Set(difference.kinds)].join(" + ")]
      : [
          unexplained,
          difference.kind === "the comparison failed"
            ? `${difference.kind}: ${difference.message}`
            : difference.kind,
        ]
  groups.set(name, [...(groups.get(name) ?? []), row])
}

process.stdout.write(
  `mermaid.js ${mermaidVersion}: ${fixtures.length} fixtures, ` +
    `${alike} read alike, ${rows.length} read differently, ` +
    `${Math.round((Date.now() - started) / 1000)} s\n`,
)
writeGroups("Explained by a kind of exception", explained)
writeGroups("Not explained, accepted differently, or not compared", unexplained)
