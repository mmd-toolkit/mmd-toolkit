---
"prettier-plugin-mmd": minor
---

Keep one space between a directive and a form such as `%%{!x}%%` that was
written apart from it: `radar-beta %%{x}%% : %%{!x}%%` is now printed
`radar-beta %%{x}%% %%{!x}%%`, not `radar-beta %%{x}%%%%{!x}%%`. 0.11.0 began to
print the form against the directive where a header colon between the two is
left out, as the next format then printed it, which lost a space that had been
written between two separate things. The space now stays through every format,
and a form written touching a directive still touches it.
