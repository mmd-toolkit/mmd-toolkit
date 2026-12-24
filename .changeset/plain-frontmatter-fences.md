---
"prettier-plugin-mmd": minor
---

Print frontmatter whose `---` lines are indented without that indent, and format
its YAML: `title:   T` between two indented `---` lines becomes `title: T`
between two at the first column. Earlier versions never formatted it, as
formatted YAML between indented `---` lines would look broken, but mermaid.js
removes the indent before it reads the YAML.
