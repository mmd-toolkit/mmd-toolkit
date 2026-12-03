// The Markdown documents of the repository that the document checks cover.
// Files under node_modules/, lib/, .changeset/, .git/, .work/ (the pinned
// mermaid.js checkout), fixtures/, .claude/worktrees/, the skills under
// .claude/skills/ whose names start with local- (one person's, left out of the
// repository by .gitignore), tmp/report-candidate/
// (candidate reports to mermaid.js, kept apart from the documents) and generated
// browser test reports are exempt.
import { readdirSync, statSync } from "node:fs"
import path from "node:path"

const skipDirs = new Set([
  "node_modules",
  "lib",
  ".work",
  ".changeset",
  ".git",
  "fixtures",
  "test-results",
  "playwright-report",
])
const skipPaths = new Set([
  path.join(".claude", "worktrees"),
  path.join("tmp", "report-candidate"),
])
// Changesets writes the CHANGELOG.md of each published package at release; it
// has no Japanese version.
const skipFiles = new Set(["CHANGELOG.md"])
// The folders of skills: .agents/skills is a link to .claude/skills, and both
// are walked.
const skillDirs = new Set([
  path.join(".claude", "skills"),
  path.join(".agents", "skills"),
])

/**
 * Collects the Markdown files under `dir`, as paths relative to `root`,
 * skipping the exempt directories.
 */
function walk(root, dir, out) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) {
      const relative = path.relative(root, full)
      const localSkill =
        skillDirs.has(path.dirname(relative)) && name.startsWith("local-")
      if (!skipDirs.has(name) && !skipPaths.has(relative) && !localSkill)
        walk(root, full, out)
    } else if (name.endsWith(".md") && !skipFiles.has(name)) {
      out.push(path.relative(root, full))
    }
  }
  return out
}

/**
 * The Markdown documents under `root`, as paths relative to it.
 */
export function markdownFiles(root) {
  return walk(root, root, [])
}
