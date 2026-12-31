---
"prettier-plugin-mmd": patch
---

Fix formatting that changed again on a second run: in a `radar`, `cynefin`, or
`gitGraph` diagram, `radar-beta%%{x y:title a }%% b` now gets its space before
the comment on the first run, and so does `axis a["%%{x y"] axis b%% c`.
