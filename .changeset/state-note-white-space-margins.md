---
"prettier-plugin-mmd": patch
---

Keep the margins of the later lines of a `state` note where the settings declare
`white-space` for its label, as `themeCSS: ".nodeLabel { white-space: pre; }"`
does: aligning them changed the drawing. In such a note, `      text two` below
`    text one` now stays as written instead of becoming `    text two`.
