---
"prettier-plugin-mmd": minor
---

Print the root of an `ishikawa` diagram below the header also where a directive
touches it: `ishikawa %%{init: {}}%%R` is printed with `%%{init: {}}%%R` on the
next line. Earlier versions kept the header line whole so that the directive
stayed touching the root, which left the root beside the header, hard to tell
from it. The directive still touches the root, which it now moves with, and both
stay on the header line where the written indentation is kept.
