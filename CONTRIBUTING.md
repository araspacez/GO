# Contributing to GO

Thanks for taking the time to contribute. GO is a small, dependency-free
project, so the review queue is short and every change lands quickly - as long
as it follows the conventions below.

## Welcome

You do not need to be a JavaScript expert to help. Contributions of every size
are useful, from a one-line typo fix in the docs to a new provider
implementation.

Participation in this project is governed by the
[Code of Conduct](CODE_OF_CONDUCT.md). By taking part, you agree to follow it.

## Ways to Contribute

### Report a bug

Open an issue from the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml).
Always state which provider and browser you used, and never paste an API key
into an issue.

### Improve the documentation

The `docs/` folder is the reference for every feature GO has. If a setting is
hard to find, a paragraph is unclear, or a behaviour changed and the docs were
not updated, that is a documentation bug and a good first contribution.

### Translate GO

Every user-facing string lives in the English catalogue,
`assets/js/core/i18n.js`. A translation is a copy of that file with the values
translated, loaded by pointing the `i18n` script tag in `index.html` at the
copy and setting `<html lang>`. See [Translating](docs/TRANSLATING.md) for the
full workflow and the tone-of-voice rules.

### Write code

Feature work, bug fixes, performance work and refactors are all welcome. Open
an issue first for anything that changes the shape of the app, so the design
can be discussed before you spend an evening on it.

### Sponsor the project

GO makes no money and adds no tracking. If it is useful to you and you want to
support continued work, a [GitHub Sponsors](https://github.com/sponsors/RafiulTanim)
or a coffee through the in-app donation page is enough. It is not required for
anything.

## Getting Started

```bash

git clone https://github.com/araspacez/GO.git
cd GO
git remote add upstream https://github.com/araspacez/GO.git

git checkout -b feat/prompt-bookmarks
```

Branch naming conventions:

| Prefix | Use it for |
| ------ | ---------- |
| `feat/...` | A new, user-visible capability |
| `fix/...` | A bug fix |
| `docs/...` | Documentation only |
| `chore/...` | Maintenance, CI, refactors with no behaviour change |
| `i18n/...` | Translation work |

## Development

GO has **no build step**. There is nothing to install and nothing to compile.
Open `index.html` in a browser and it runs.

Scripts load in dependency order from `index.html`:

```
assets/js/vendor/tailwind.js → vendored Play CDN bundle (in <head>, not app code)
assets/js/core/i18n.js       → the English string catalogue
assets/js/core/util.js
assets/js/core/config.js
…
assets/js/ui/app.js          → loaded last
```

If your browser blocks local file access, serve the folder over HTTP instead:

```bash
python -m http.server 8000
```

or

```bash
npx serve .
```

Then open <http://localhost:8000>.

After editing a file, hard-reload the page (`Ctrl`/`Cmd` + `Shift` + `R`) so the
browser does not serve a cached copy. There is no hot reload and no source map;
a refresh is the whole loop.

To try a change on a phone on the same network, serve on `0.0.0.0` and open
the machine's LAN address.

### Tests

There is nothing to install. With Node.js 18 or newer:

```bash
npm test               
node tools/check.js    
node tools/smoke.js    
```

- `tools/check.js` checks UTF-8 encoding, JavaScript syntax, the English
  i18n catalogue (missing, unreferenced and empty keys), the script manifest in
  `index.html`, CSS `@import` targets, required repository files, internal
  Markdown links, YAML indentation and leftover `console.log(` calls.
- `tools/smoke.js` loads the core modules (`i18n`, `util`, `config`, `store`,
  `markdown`, `icons`, `diff`) in a sandbox and checks the counts, markdown
  rendering, store operations, diff output and configuration invariants.

`npm run check` and `npm run smoke` run them individually. CI runs the same two
scripts on every push and pull request. They do not replace trying the UI in a
browser.

## Project Conventions

### JavaScript

- Two-space indentation. No tabs.
- Single quotes for strings.
- Semicolons at the end of every statement.
- `const` and `let`. Never `var`.
- ES2019 or newer syntax is fine - the target is evergreen browsers.
- Each file is an IIFE that attaches one global namespace to `window` (the
  sign-in module defines both `Auth` and the shared `KeyAuth` helper):

  ```js
  window.Store = (function () {
    // ...
    return { /* public surface */ };
  })();
  ```

  Do not use ES modules. GO is designed to run from `file://`, where module
  scripts fail the CORS check. Classic `<script>` tags in `index.html` are the
  dependency graph.
- No frameworks, no bundler, no polyfills, no runtime dependencies.
- Keep the public surface of each namespace small and documented.
- Format numbers, dates and file names with the helpers in
  `assets/js/core/util.js` rather than ad-hoc code.

### CSS

- Plain CSS with custom properties. No preprocessor.
- Colours, spacing and radii come from the tokens in
  `assets/css/tokens.css`. Do not hard-code a hex value in a component file.
- Squared surfaces. Avoid large border radii.
- Every theme must remain legible in both light and dark variants.

### User-facing copy

- **Every** user-facing string lives in `assets/js/core/i18n.js`. Never hard-code
  a label, a tooltip, a toast or an empty-state message in a component file.
- Add new English strings to `assets/js/core/i18n.js` first. Translations live
  in copies of that file; keep them in sync when you add, rename or remove a
  key. Keys are stable; the text behind them is not.
- Use `·` as the separator in compound labels ("Bugs, security, performance ·
  by severity").
- Iconography is SVG only. Do not use emoji anywhere in the UI.

### Naming

- Files: lower case, hyphen separated (`markdown.js`, `providers.js`).
- Functions and variables: `camelCase`.
- Constants and configuration objects: `UPPER_SNAKE` or `camelCase` as already
  used in `config.js`.
- DOM ids: `kebab-case` (`#send-btn`, `#model-chip`).

## Commit Messages

GO uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>
```

Types in use: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`,
`build`, `ci`, `chore`, `i18n`.

Examples:

```
feat(race): add auto-adopt option for judged races
fix(markdown): escape angle brackets inside code spans
docs(local-models): document the llama.cpp CORS flag
i18n(fr): add French locale
chore(ci): check that index.html lists every script exactly once
```

Keep the summary in the imperative mood, under 72 characters, and do not end it
with a period. Explain the *why* in the body when it is not obvious.

## Pull Request Checklist

Before you open a pull request:

- [ ] The branch is named per the conventions above.
- [ ] `git diff` contains only changes related to the issue.
- [ ] `npm test` passes (or both `node tools/check.js` and `node tools/smoke.js`
      were run and passed).
- [ ] The app was opened in a browser and the change was exercised by hand.
      The automated checks cover the core logic, not the UI, so a short
      description of what you tested in the pull request body is still
      expected.
- [ ] No `console.log` calls are left in `assets/js/`. Use `console.warn` or
      `console.error`. Vendored bundles such as
      `assets/js/vendor/tailwind.js` are exempt.
- [ ] New user-facing strings are in `assets/js/core/i18n.js`.
- [ ] Documentation under `docs/` is updated if behaviour changed.
- [ ] `CHANGELOG.md` has an entry under `## [Unreleased]` for user-visible
      changes.
- [ ] New third-party code or assets are compatible with the MIT licence and
      recorded in `THIRD_PARTY_NOTICES.md`.
- [ ] The pull request description follows the template in
      `.github/pull_request_template.md`.

## License

GO is released under the [MIT License](LICENSE). By contributing, you agree that
your contributions are licensed under the same terms.

Do not add third-party code or assets unless their licence is compatible and
the attribution is documented in `THIRD_PARTY_NOTICES.md` and the pull request.
