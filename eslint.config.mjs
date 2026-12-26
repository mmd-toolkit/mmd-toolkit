import myPlugin from "@ota-meshi/eslint-plugin"

/** Why the tests of the parser may not import the modules that run mermaid.js. */
const PARSER_TESTS_RUN_NO_MERMAID =
  "The tests of the parser compare with what the fixtures record and run no mermaid.js; what mermaid.js does with an input is recorded as a fixture by the tests package."

/** Why an array is not spread into the arguments of these calls. */
const ARGUMENT_SPREAD_LIMIT =
  "Each spread element is one argument, and V8 throws a RangeError past about 125,000 arguments; use the helper of the package (appendItems, minOf, maxOf) or a loop."

/**
 * The selector of a spread argument of a call to one of `methods`, on any
 * object or on `object` only. It matches a method named as `a.push` or as
 * `a["push"]`; `dot-notation` turns `` a[`push`] `` into `a.push`, and `a[push]`
 * names whatever the variable `push` holds.
 */
function spreadIntoCallOf(methods, object) {
  const named = methods.flatMap((method) => [
    `[callee.computed=false][callee.property.name='${method}']`,
    `[callee.computed=true][callee.property.value='${method}']`,
  ])
  const receiver =
    object === undefined ? "" : `[callee.object.name='${object}']`
  return `CallExpression${receiver}:matches(${named.join(", ")}) > SpreadElement`
}

export default [
  {
    ignores: [
      "**/node_modules/",
      "**/lib/",
      "**/coverage/",
      "**/test-results/",
      "**/playwright-report/",
      // What VitePress writes when the documentation site is built or served,
      // ignored by Git too.
      "**/.vitepress/cache/",
      "**/.vitepress/dist/",
      // The corpus and the inputs of the plugins' own tests: option files that
      // the tests read as Prettier options, and Markdown inputs of the markdown
      // tests. Their content is what a test needs, not source or documentation.
      "packages/tests/fixtures/",
      "packages/prettier-plugin-mmd/tests/fixtures/",
      "packages/eslint-plugin/tests/fixtures/",
      // This standalone demo has its own dependencies and intentional lint errors.
      "examples/eslint/",
      ".claude/worktrees/",
      // Skills that one person keeps on their own machine, which .gitignore
      // leaves out of the repository.
      ".claude/skills/local-*/",
      ".work/",
      // Candidate reports to mermaid.js, kept apart from the documents of the
      // packages and not linted.
      "tmp/report-candidate/",
      // The list of forms that the formatter does not print yet as its rules
      // give them: two documents of tables, megabytes long, with no code block.
      // This run reads a Markdown file only for its code blocks, so it has
      // nothing to check in them, and finding that out takes more memory than
      // the run has left. `lint:md` and `format:check` read them.
      "packages/prettier-plugin-mmd/claude-abandoned-format-decisions.md",
      "packages/prettier-plugin-mmd/claude-abandoned-format-decisions.ja.md",
      "!.github/",
    ],
  },
  ...myPlugin.config({
    node: true,
    ts: true,
    vue3: { withTs: true },
    json: true,
    yaml: true,
    md: true,
    prettier: true,
    packageJson: true,
  }),
  {
    files: ["packages/playground/tests/e2e/*.ts"],
    rules: {
      // page.evaluate callbacks run in the browser, including navigator access.
      "n/no-unsupported-features/node-builtins": "off",
    },
  },
  {
    files: ["packages/playground/**/*.{ts,vue}"],
    languageOptions: {
      parserOptions: { project: "./packages/playground/tsconfig.json" },
    },
  },
  {
    files: ["packages/playground/src/**/*.{ts,vue}"],
    languageOptions: {
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        performance: "readonly",
        Blob: "readonly",
        TextEncoder: "readonly",
        TextDecoder: "readonly",
        CompressionStream: "readonly",
        DecompressionStream: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
      },
    },
    rules: {
      // Browser modules use Vite's worker, CSS and workspace-source resolution.
      "n/no-missing-import": "off",
      "n/no-unsupported-features/node-builtins": "off",
      "n/no-unsupported-features/es-builtins": "off",
    },
  },
  {
    files: ["**/*.{js,ts,mjs,mts,cjs,cts}"],
    rules: {
      "n/prefer-node-protocol": "error",
      "n/file-extension-in-import": ["error", "always"],
      // Cyclomatic complexity is a poor proxy for readability here: flat
      // character-class predicates and hand-written lexers legitimately have
      // many branches. Readability is judged in review instead.
      complexity: "off",
      // Every regular expression carries the u or v flag.
      "regexp/require-unicode-regexp": "error",
      // Report missing JSDoc, but never let `eslint --fix` insert empty stubs;
      // the author writes the comment.
      "jsdoc/require-jsdoc": ["error", { enableFixer: false }],
      "jsdoc/no-blank-blocks": "error",
      "jsdoc/no-blank-block-descriptions": "error",
      // Every input of a test answers a sentence of a defining document and is
      // a fixture; none is chosen by a random source or a count (AGENTS.md,
      // Principles). A hand-written generator is caught in review.
      "no-restricted-properties": [
        "error",
        {
          object: "Math",
          property: "random",
          message:
            "Inputs are fixtures that answer a sentence, never random (AGENTS.md, Principles).",
        },
      ],
      // Never keep literal U+2028/U+2029 and other irregular whitespace in
      // source, not even inside strings, regexps or comments: write escapes.
      // The fixture inputs that need the real characters are ignored above.
      "no-irregular-whitespace": [
        "error",
        {
          skipStrings: false,
          skipComments: false,
          skipRegExps: false,
          skipTemplates: false,
          skipJSXText: false,
        },
      ],
      // The rules that carry the conventions of this repository are not
      // disabled by a comment: a place that cannot follow one is a decision
      // for this configuration, not for the line. A comment that names no
      // rule is reported too. What to do instead, rule by rule:
      "@eslint-community/eslint-comments/no-restricted-disable": [
        "error",
        // Write the JSDoc: one sentence on what the function does, and the
        // reason where one matters.
        "jsdoc/*",
        // Give the regular expression the u flag (and never the i flag); keep
        // the original flags when rebuilding one.
        "regexp/require-unicode-regexp",
        // Append or compare with the helpers of the package (`appendItems`,
        // `minOf`, `maxOf`) or a loop instead of spreading into a call.
        "no-restricted-syntax",
        // Write the input as a fixture that answers a sentence; no random
        // source.
        "no-restricted-properties",
        // Import only the types of mermaid.js and of the module that runs it
        // in the tests of the parser; the fixtures hold what mermaid.js does.
        "@typescript-eslint/no-restricted-imports",
        // Write the character as an escape; only the fixtures of the corpus
        // hold it literally.
        "no-irregular-whitespace",
      ],
    },
    settings: {
      n: {
        typescriptExtensionMap: [],
      },
    },
  },
  {
    files: ["**/*.{ts,mts,cts}"],
    rules: {
      // Node's type stripping keeps `import { type A } from "m"` as
      // `import {} from "m"`, which loads `m`; a package with types only, such
      // as @mmd-toolkit/ast, then fails to load. `import type` is erased whole.
      "@typescript-eslint/no-import-type-side-effects": "error",
    },
  },
  {
    // The build of mmdfmt publishes src/cli.ts as lib/cli.mjs, the file that
    // its `bin` names; eslint-plugin-n checks each source as the file it is
    // published as (n/hashbang requires the shebang of a `bin` file).
    files: ["packages/mmdfmt/src/**/*.ts"],
    settings: {
      n: {
        typescriptExtensionMap: [],
        convertPath: { "src/**/*.ts": ["^src/(.+)\\.ts$", "lib/$1.mjs"] },
      },
    },
  },
  {
    // The tests of the parser compare its results with what the fixtures
    // record; they neither run mermaid.js nor generate inputs. The modules
    // that load mermaid.js stay out of them, however they are named, except
    // for their types, which load nothing: mermaid.js itself and the module
    // of @mmd-toolkit/tests that runs it (mermaid).
    files: ["packages/parser/tests/**/*.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mmd-toolkit/tests/mermaid",
              allowTypeImports: true,
              message: PARSER_TESTS_RUN_NO_MERMAID,
            },
            {
              name: "mermaid",
              allowTypeImports: true,
              message: PARSER_TESTS_RUN_NO_MERMAID,
            },
          ],
          patterns: [
            {
              group: [
                "mermaid/*",
                "**/tests/src/mermaid",
                "**/tests/src/mermaid.ts",
              ],
              allowTypeImports: true,
              message: PARSER_TESTS_RUN_NO_MERMAID,
            },
          ],
        },
      ],
    },
  },
  {
    // An array spread into the arguments of a call passes one argument per
    // element, and V8 throws a RangeError past about 125,000 arguments, which
    // an input reaches. The code that reads inputs appends and takes the
    // smallest or the largest value with the helpers of its package instead
    // (`appendItems`, `minOf`, `maxOf`). This rule, not a fixture, guards these
    // failures: an input of that size cannot be recorded in the corpus.
    files: [
      "packages/*/src/**/*.{js,ts,mjs,mts,cjs,cts,jsx,tsx,vue}",
      "packages/*/tools/**/*.{js,ts,mjs,mts,cjs,cts,jsx,tsx,vue}",
      "tools/**/*.{js,ts,mjs,mts,cjs,cts,jsx,tsx,vue}",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: spreadIntoCallOf(["push", "unshift", "splice"]),
          message: ARGUMENT_SPREAD_LIMIT,
        },
        {
          selector: spreadIntoCallOf(["max", "min"], "Math"),
          message: ARGUMENT_SPREAD_LIMIT,
        },
        {
          selector: spreadIntoCallOf(
            ["fromCodePoint", "fromCharCode"],
            "String",
          ),
          message: ARGUMENT_SPREAD_LIMIT,
        },
      ],
    },
  },
  {
    // Code blocks in Markdown documents illustrate types and APIs; they are not
    // programs, so unused declarations are expected there, an example shows a
    // result by printing it, and its functions carry no JSDoc. An example is
    // written as code in its reader's project: it imports the packages that
    // the reader installs, which the package that holds the document need not
    // depend on or have built. This comes after the rules for source files,
    // which match these code blocks too.
    files: ["**/*.md/*.{js,ts,mjs,mts,cjs,cts,jsx,tsx}"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "no-unused-vars": "off",
      "no-console": "off",
      "jsdoc/require-jsdoc": "off",
      "n/no-missing-import": "off",
    },
  },
]
