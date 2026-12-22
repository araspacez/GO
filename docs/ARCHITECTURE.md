# Architecture

GO is a static, client-only application. There is no server, no build step and
no bundler. This document describes how the code is organised, how data flows
through it, and which conventions a change has to respect.

- [Overview](#overview)
- [Runtime model](#runtime-model)
- [Module responsibilities](#module-responsibilities)
- [Data flow](#data-flow)
- [State model](#state-model)
- [Storage layout](#storage-layout)
- [Rendering approach](#rendering-approach)
- [Security model](#security-model)
- [Extension points](#extension-points)
- [Design system](#design-system)
- [Performance notes](#performance-notes)

## Overview

GO is served as a folder of files:

```
index.html
package.json                 
assets/css/styles.css
assets/js/core/*.js
assets/js/features/*.js
assets/js/ui/*.js
assets/js/uxiopix.js 
tools/*.js                   
```

The browser loads `index.html`, the stylesheet, the vendored Tailwind bundle
(in `<head>`) and thirteen classic application scripts. That is the whole
deployment story. There is no build step, no bundler, no transpiler and no
runtime dependency; `package.json` exists only for metadata and convenience
scripts (`npm test`, `npm run check`, `npm run smoke`, `npm run serve`). No
`npm install` is needed: the tools under `tools/` use Node built-ins only
(Node 18+). Serving the folder over HTTP is convenient, but `file://` works.

Consequences of this shape, which the rest of the codebase depends on:

- **Everything the user does stays in the browser.** No network call goes to
  AraSpaceZ, because AraSpaceZ has no endpoint to receive one.
- **The application can be copied.** A user can download the folder, open
  `index.html` from a USB stick, and use it.
- **Nothing can be patched centrally.** Every user runs their own copy of the
  code. See [Security](../SECURITY.md) for how that affects the threat model.
- **There is no server-side secret.** OAuth uses PKCE precisely so that a
  client secret is never needed.

## Runtime model

### Why classic scripts

`index.html` loads each module with a plain `<script>` tag. ES modules
(`<script type="module">`) would be the modern choice, but they are blocked by
the browser's same-origin policy when the page is opened from `file://`. Since
opening `index.html` directly is a supported way to run GO, classic scripts
are used instead. The cost is that the dependency graph is implicit, which is
why load order in `index.html` is treated as part of the contract.

### The namespace pattern

Every module is an IIFE that attaches its public surface to `window`:

```js
window.Store = (function () {
  const K = CONFIG.storageKeys;



  return {
    get settings() { return settings; },
    setSetting(path, value) { /* ... */ }
  };
})();
```

Most files create exactly one global. `auth.js` is the exception: it creates
`Auth` and also defines the shared `KeyAuth` helper plus the `Yomi` and
`Silicon` sign-in controllers built from it. Their public surfaces are:

- `I18N` - `t`, `apply`, `themeName`, `locale`, `strings`, `themeNames`,
  `providerNames`, `personas`, `quickPrompts`, `promptLibrary`,
  `donateNotice`, `prompts`
- `CONFIG` - `appName`, `version`, `company`, `tagline`, `locale`,
  `storageKeys`, `providers`, `themes`, `defaultSettings`, `pricing`,
  `modelCatalog`, `imageModels`, `videoModels`, `attachments`, `donate`,
  `KONAMI` and the four internal prompts
- `Util` - `$`, `$$`, `el`, `shortNum`, `fmtTime`, `fmtSize`, `fmtCost`,
  `fmtUsd`, `clamp`, `escapeAttr`, `slug`, `download`, `makePassword`,
  `lorem`, `debounce`
- `Icons` - `get`, `paths`
- `MD` - `render`, `esc`, `safeUrl`
- `Store` - `settings`, `chats`, `updateSettings`, `setSetting`,
  `replaceSettings`, `replaceChats`, `saveChat`, `deleteChat`, `getChat`,
  `reload`, `getDraft`, `setDraft`, `exportAll`, `importAll`
- `Providers` - `providerConfig`, `ready`, `listModels`, `chat`,
  `toWireMessages`, `activeModel`, `catalog`, `generateImage`,
  `listImageModels`, `generateVideo`, `listVideoModels`, `recoverModel`
- `Auth` - `start`, `exchange`, `signOut`, `saveKey`, `finishFromUrl`,
  `hasKey`, `getKey`, `maskKey`, `mode`, `isOpen`, `closeDialog`, `KEYS_PAGE`
- `KeyAuth` - `create`, the shared factory for the key-based sign-in flows
- `Yomi`, `Silicon` - key-based sign-in controllers built with `KeyAuth.create`:
  `start`, `saveKey`, `signOut`, `hasKey`, `getKey`, `maskKey`, `isOpen`,
  `closeDialog`, `LOGIN_PAGE`, `KEYS_PAGE`
- `Chat` - `uid`, `newChat`, `active`, `setActive`, `getActiveId`, `send`,
  `race`, `adoptRace`, `rerunLane`, `generateImage`, `generateVideo`,
  `consensus`, `continueFrom`, `fork`, `rate`, `clearMessages`, `stop`,
  `regenerate`, `editAndResend`, `renameChat`, `deleteMessage`, `touch`,
  `isBusy`, `togglePin`, `toggleStar`, `systemContent`, `chatStats`,
  `globalStats`, `analyze`, `costUsd`, `estimateUsage`, `getLastRace`
- `Diff` - `lines`, `counts`
- `UI` - rendering functions
- `Settings` - settings panel, usage dashboard, toolbox
- `App` - bootstrap and wiring

### Load order is the dependency graph

The order in `index.html` is not alphabetical and not cosmetic. It is a
topological sort. The vendored Tailwind bundle loads first, in `<head>`, so
`window.tailwind` exists before the inline `tailwind.config` script and before
the page body is parsed. The thirteen application scripts follow at the end of
`<body>`:

```html
<script src="assets/js/vendor/tailwind.js"></script>   
<script src="assets/js/core/i18n.js"></script>
<script src="assets/js/core/util.js"></script>
<script src="assets/js/core/config.js"></script>
<script src="assets/js/core/store.js"></script>
<script src="assets/js/core/markdown.js"></script>
<script src="assets/js/core/icons.js"></script>
<script src="assets/js/features/diff.js"></script>
<script src="assets/js/features/providers.js"></script>
<script src="assets/js/features/auth.js"></script>
<script src="assets/js/features/chat.js"></script>
<script src="assets/js/ui/ui.js"></script>
<script src="assets/js/ui/settings.js"></script>
<script src="assets/js/ui/app.js"></script>
```

The "depends on" column of the
[module responsibilities](#module-responsibilities) table below is the same
graph in reverse.

`i18n.js` comes before `config.js` because `config.js` reads from it while it
is being evaluated: `CONFIG.tagline` is `I18N.t('app.tagline')`, the provider
names come from `I18N.providerNames`, the internal prompts from
`I18N.prompts`, and the default prompt library from `I18N.promptLibrary`.
Moving `config.js` above `i18n.js` breaks the boot with a `ReferenceError`.

`UI` and `Settings` reference each other lazily - through function calls made
after boot, not at load time - which keeps the order acyclic in practice.

If you add a file, add it in the position the graph requires and add it to
`index.html`. The CI workflow fails if a file under `assets/js/` is not
referenced exactly once, or if `index.html` references a file that does not
exist.

## Module responsibilities

| File | Namespace | Responsibility | Depends on |
| ---- | --------- | -------------- | ---------- |
| `core/i18n.js` | `I18N` | Every user-facing string for the active locale, plus the theme names, provider names, personas, quick prompts, prompt library, donation notice and internal prompts | - |
| `core/config.js` | `CONFIG` | Brand identity, themes, provider definitions, model catalogue, limits, pricing table, default settings | `I18N` |
| `core/util.js` | `Util` | DOM helpers, formatters, slug and file helpers, escaping, debouncing | - |
| `core/icons.js` | `Icons` | The SVG line-icon set, returned as markup strings | - |
| `core/markdown.js` | `MD` | Safe markdown renderer; escapes all HTML before parsing | `Util` |
| `core/store.js` | `Store` | `localStorage` persistence for settings, chats and drafts | `CONFIG` |
| `features/diff.js` | `Diff` | LCS line diff, shared by the race compare view and the toolbox | - |
| `features/providers.js` | `Providers` | OpenAI-compatible API layer, SSE streaming, image and video generation, model listing | `CONFIG`, `Util` |
| `features/auth.js` | `Auth`, `KeyAuth`, `Yomi`, `Silicon` | Sign-in flows: OpenRouter OAuth 2.0 + PKCE, plus the shared `KeyAuth` controller for the Yomi API and SiliconFlow key flows | `CONFIG`, `I18N`, `Store`, `Providers`, `UI` (lazily) |
| `features/chat.js` | `Chat` | Conversation engine, per-message statistics, GO RACE, judge, consensus | `CONFIG`, `I18N`, `Store`, `Providers`, `MD`, `Diff` |
| `ui/ui.js` | `UI` | Rendering: sidebar, message list, palette, attachments, HUD, race grid, overlays | `CONFIG`, `I18N`, `Icons`, `MD`, `Util`, `Chat` |
| `ui/settings.js` | `Settings` | Settings panel: rail and tabs, usage dashboard, toolbox, saved prompts | `CONFIG`, `I18N`, `Store`, `Providers`, `Chat` |
| `ui/app.js` | `App` | Bootstrap and wiring: composer, slash commands, shortcuts, focus mode, drag and drop | everything |
| `vendor/tailwind.js` | - | Vendored Tailwind CSS 3.4.17 Play CDN bundle (MIT). Loaded from disk instead of a CDN; exempt from the project's own debug-log check. See [Third-party notices](../THIRD_PARTY_NOTICES.md) | - |

## Data flow

### Flow 1 - sending a message

```
user
  │  presses Enter
  ▼
App.submit()
  │  reads composer text, attachments, persona, active provider
  ▼
Chat.send()
  │  builds the message array: internal system prompt + persona + history
  │  writes the user message to the chat, saves it
  ▼
Providers.chat()  ── HTTPS ──► provider API
  │                             (Server-Sent Events)
  │  ◄── data: {"choices":[{"delta":{"content":"..."}}]}
  │  appends each delta to the assistant message, marks it streaming
  ▼
Chat.finishAssistant()
  │  counts tokens, estimates cost, records duration
  │  clears the streaming flag
  ▼
Store.saveChat()
  │  writes the whole chat array back to localStorage
  ▼
UI.renderMessages()
     re-renders the message list and the sidebar row
```

In a GO RACE, `App.submit()` calls `Chat.race()` instead of `Chat.send()`.
`Chat.race()` fans the prompt out to one parallel `Providers.chat()` call per
lane through `runLanes()`, records each lane's timing, tokens and cost, runs
the judge when the race is in judge mode, and may auto-adopt one answer via
`Chat.adoptRace()`. `Chat.consensus()` is a separate step that asks a model to
merge the lane answers into one; adopted answers and consensus results go
through `finishAssistant()` before being stored in the conversation.

### Flow 2 - changing a setting

```
user
  │  changes a control in the settings panel
  ▼
Settings panel handler
  │  Store.setSetting('generation.temperature', 0.4)
  ▼
Store.setSetting()
  │  walks the dotted path inside the in-memory settings object
  │  writes the whole settings object to localStorage
  ▼
Store.settings  (getter)
  │  returns the live object
  ▼
UI re-render
     the panel redraws itself, and any component that depends on the changed
     value (theme, text size, provider, model) is refreshed
```

The in-memory object is the single source of truth. `localStorage` is a
write-through mirror, re-read only when another tab signals a change.

### Flow 3 - signing in

```
user
  │  clicks "Sign in" for OpenRouter
  ▼
Auth.start()
  │  generates a random verifier, derives challenge = BASE64URL(SHA-256(verifier))
  │  and a random state
  │  opens the authorisation popup with code_challenge, code_challenge_method=S256,
  │  and - over http(s) - callback_url and state
  ▼
provider authorisation page
  │  the user approves
  ▼
redirect back to the app with ?code=...&state=...
  │  in the popup, Auth.finishFromUrl() reads code + state, posts
  │  { source: 'go-oauth', code, state } to the opener with postMessage and closes
  │  in file:// mode the provider shows a one-time code that the user pastes in
  ▼
message listener on the opener
  │  checks the message origin and shape, then checks state against the active flow
  ▼
Auth.exchange(code)
  │  POST https://openrouter.ai/api/v1/auth/keys with code + code_verifier
  │  (no client secret)
  ▼
Auth.saveKey(key)
  │  Store.setSetting('providers.openrouter.apiKey', key)
  │  switches activeProvider to openrouter and refreshes the interface
```

Because the exchange uses PKCE, the client never holds a secret and the
provider never has to trust a redirect URI. There is no backend to run the
code exchange, which is the whole point.

The Yomi and SiliconFlow flows are built by `KeyAuth.create()` and exposed as
`Yomi` and `Silicon`. `start()` opens the provider's console login page in a
popup and shows a paste-key dialog. `saveKey(key)` stores the key, switches
`activeProvider`, verifies the key with `Providers.listModels()`, selects the
first model the provider returns and refreshes the interface; a key that fails
verification is discarded. `signOut()` clears the key and the connected model.

## State model

### `Store.settings`

`Store.settings` is a plain object held in memory. It is created by merging
the persisted object over `CONFIG.defaultSettings`:

```js
settings = merge(CONFIG.defaultSettings, read(K.settings, {}));
```

The merge is a deep merge:

- If either side is an array, the persisted value replaces the default
  outright.
- If either side is not a plain object, the persisted value wins.
- Otherwise the objects are merged key by key, recursively.

The practical consequence is that **new default keys are picked up
automatically**. When a release adds `settings.generation.presencePenalty` to
`CONFIG.defaultSettings`, an existing user who has never touched that setting
gets the new default on the next load, with no migration step and no version
bump on the storage key. Only keys the user actually changed keep their stored
value.

Reading `Store.settings` always returns the merged object, never the raw
persisted one, so no caller has to think about defaults.

### `Store.chats`

An array of chat objects. A new chat is created with this shape:

```js
{
  id: '...',                       
  title: 'New chat',             
  provider: 'openrouter',
  model: 'openai/gpt-4o-mini',
  createdAt: 1752000000000,
  updatedAt: 1752000000000,
  messages: [],
  raceHistory: []                
}
```

`chat.pinned` is added when a chat is pinned. `Store.saveChat(chat)` replaces
the matching entry by `id`, or prepends a new one with `unshift`. The order is
therefore *mostly* newest first, but `store.js` is explicit about it:
newest-first is not guaranteed, so sort on read.

A user message:

```js
{ role: 'user', content: '...', ts: 1752000000000, attachments: [ ... ] }
```

An assistant message:

```js
{
  role: 'assistant',
  content: '...',
  model: 'openai/gpt-4o-mini',
  provider: 'openrouter',
  ts: 1752000000000,
  ms: 2400,                 
  ttft: 380,                
  tps: 42,                  
  usage: { prompt, completion, total, estimated },
  stats: { ... },            
  cost: 0.0042,             
  rating: 1,               
  starred: true,          
  error: null,
  annotations: [ ... ],      
  searches: 2               
}
```

`Store.deleteChat(id)` removes a chat by id. There is no separate index - the
array is the index.

### Drafts

Drafts live in a separate map keyed by chat id, in their own storage key:

```js
{ 'c_...': 'text the user had typed but not sent' }
```

They are kept apart from the chat objects on purpose. Drafts change on every
keystroke, so keeping them out of the chats array means the main chat history
is only rewritten when a message is actually added, and drafts never leak into
an export.

## Storage layout

Everything is stored in `localStorage` under the `araspacz.go.*` namespace.

| Key | Contents | Typical size |
| --- | -------- | ------------ |
| `araspacz.go.settings.v1` | The full settings object, including API keys | 2–20 KB |
| `araspacz.go.chats.v1` | The chat array with every message and attachment | 50 KB – several MB |
| `araspacz.go.drafts.v1` | Map of chat id to unsent composer text | < 1 KB |
| `araspacz.go.imagemodels.v1` | Cached image model list plus a fetch timestamp | 2–10 KB |
| `araspacz.go.videomodels.v1` | Cached video model list plus a fetch timestamp | 1–5 KB |

The two model caches carry a 24-hour TTL. GO fetches the live list when it is
older than that, and falls back to the static list in `CONFIG.imageModels` and
`CONFIG.videoModels` when the fetch fails or the app is offline. The timestamp
lives in the same object as the list, so there is no separate expiry key.

**Settings → Data → Factory reset** removes every `araspacz.go.*` key -
settings, chats, drafts and both model caches - and reloads the page, so the
app starts again from `CONFIG.defaultSettings`.

`localStorage` is a synchronous, string-only store with a typical quota of
5–10 MB per origin. If a write fails - quota exceeded, private browsing,
storage disabled - `Store` catches the error and the write is skipped rather
than breaking the interface. A quota failure on a very large chat with many
base64 attachments is the most likely case; export the chat before it is lost.

## Rendering approach

GO does **not** use a virtual DOM and does not use a framework.

- Elements are created with `document.createElement` and appended.
- Text is written with `textContent`, never `innerHTML`.
- `innerHTML` is used in exactly two situations: setting a container to
  `''`, and inserting markup that the app itself generated (an SVG icon, a
  markdown block that has already been escaped).
- Any value that originates from a model, a file name or the user is passed
  through the escaping helper in `Util` before it reaches the DOM.

`MD.render(text)` is the single path for model output. It escapes the entire
input **before** it parses any markdown syntax, so a model that emits
`<script>alert(1)</script>` produces visible text, not an element. Links are
filtered through an allow-list that only accepts `http:` and `https:` URLs, so
`javascript:` and `data:` links become inert.

The trade-off is honest: there is no virtual DOM, so the message list is
re-rendered as a whole when it changes. With a few hundred messages this is
fast enough in practice, and the streaming path mitigates it by throttling
re-renders (see [Performance notes](#performance-notes)).

## Security model

### Cross-site scripting

Three rules, applied everywhere:

1. **Escape on interpolation.** Any string that could contain markup is
   escaped before it is written into the page.
2. **Escape before parsing.** The markdown renderer escapes the whole document
   first, then parses it.
3. **Restrict links.** Only `http://` and `https://` URLs are rendered as
   anchors. Everything else is rendered as plain text. External anchors carry
   `rel="noopener noreferrer"`.

### API keys in `localStorage`

Keys are stored in `localStorage` because there is no server to hold them and
no account system to attach them to. This is a deliberate trade-off with real
consequences:

- **Any script running on the same origin can read them.** GO loads one
  third-party script from a CDN - highlight.js from cdnjs - and web fonts from
  Google Fonts. Tailwind CSS is vendored in `assets/js/vendor/tailwind.js`
  (MIT, see [Third-party notices](../THIRD_PARTY_NOTICES.md)), so its code
  ships with the repository and is reviewable like GO's own code. The CDN
  script is a supply-chain trust decision, and it is the reason GO has no
  other third-party scripts.
- **Any local user with access to the browser profile can read them.** Do not
  use GO on a shared machine.
- **Extensions can read them.** Browser extensions with access to page storage
  can read `localStorage`.
- **Clearing site data deletes them.** There is no recovery.

Keys are masked in the interface, are never written to the console, and are
never included in a Markdown, JSON-conversation or standalone-HTML export. The
full JSON backup does include them - see [Privacy](PRIVACY.md#api-key-handling).

### Content Security Policy

GO works from `file://`, where a strict CSP with `script-src` cannot be applied
to inline scripts without breaking the page. The shipped page therefore has no
hard CSP meta tag. A host that serves GO over HTTPS should send one, and the
allow-list it needs is small:

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: blob: https:;
media-src 'self' blob: https:;
connect-src 'self' https://openrouter.ai https://api.yomiapi.com https://api.siliconflow.cn http://localhost:*;
object-src 'none';
base-uri 'none';
```

`connect-src` is the meaningful part: it is the list of hosts GO is allowed to
talk to. It is exactly the provider list, which is the same statement the
privacy documentation makes in prose. `http://localhost:*` is there for local
model servers; remove it if you do not use them. `img-src` and `media-src`
allow `https:` because generated images and videos are displayed from the
provider's URLs. Tailwind CSS needs no CSP entry: it is served from `'self'`,
and `'unsafe-inline'` in `script-src` and `style-src` covers the inline
bootstrap scripts and the styles Tailwind injects at runtime.

### OAuth without a backend

PKCE removes the need for a confidential client. The verifier never leaves the
browser, the challenge is derived locally with Web Crypto, and the token
exchange is a plain `fetch` to the provider's token endpoint. `state` is
generated randomly and checked on return, which prevents an attacker from
injecting their own authorization code. The callback is delivered through
`postMessage` from the popup to the opener; the popup addresses the message to
the app's own origin (or `*` only when the page has an opaque `file://`
origin), and the opener ignores messages from other origins, checks the message
shape, then verifies `state` against the active flow before the code is
exchanged.

## Extension points

### Adding a provider

1. Add an entry to `CONFIG.providers` in `assets/js/core/config.js`:

   ```js
   acme: {
     id: 'acme',
     name: I18N.providerNames.acme.name,
     shortName: I18N.providerNames.acme.shortName,
     baseUrl: 'https://api.acme.com/v1',
     needsKey: true,
     keysPage: 'https://acme.com/keys'
   }
   ```

2. Add the display names to `I18N.providerNames` in
   `assets/js/core/i18n.js`:

   ```js
   acme: { name: 'Acme', shortName: 'Acme' }
   ```

3. Add a matching entry to `CONFIG.defaultSettings.providers` and to
   `CONFIG.defaultSettings.models`.
4. If the provider is OpenAI-compatible, no code change is needed in
   `providers.js` - the base URL is enough.
5. If the provider needs a different request shape, add a branch in
   `Providers.chat()` and `Providers.listModels()` keyed on the provider id.

### Adding a persona

Append to `PERSONAS` in `assets/js/core/i18n.js`:

```js
{ id: 'librarian', name: 'Librarian', desc: 'Sources and citations',
  prompt: 'Act as a meticulous librarian. Cite sources by title and year, and say plainly when you do not know.' }
```

The persona prompt is layered on top of the internal system prompt. The
`default` persona has an empty prompt and therefore adds nothing.

### Adding an icon

Icons live in `assets/js/core/icons.js` as a map of name to SVG path markup.
Add the entry, then reference it with `Icons.get('name')` or the `data-ic`
attribute convention used throughout the markup. Iconography is SVG only -
never emoji.

### Adding a toolbox tool

Toolbox tools are plain cards inside `drawToolbox()` in
`assets/js/ui/settings.js`. Each card is created with `toolCard()` and uses
the shared input, action and output helpers (`outArea()`, `btn()`). All
processing happens in the browser tab; no tool makes a network request.

### Adding a theme

1. Append the entry to `CONFIG.themes` with the colour fields:

   ```js
   { id: 'mytheme', a: '#7c5cff', b: '#22c1c3',
     bg: '#05070a', surface: '#0a0e14', panel: '#10161f',
     text: '#e6edf5', muted: '#7c8899', dark: true }
   ```

2. Add the display name to `THEME_NAMES` in `assets/js/core/i18n.js`:

   ```js
   mytheme: 'Mytheme'
   ```

3. Add the matching token block to `assets/css/tokens.css`:

   ```css
   [data-theme="mytheme"] {
     --bg: #05070a;
     --surface: #0a0e14;
     --panel: #10161f;
     --text: #e6edf5;
     --muted: #7c8899;
     --accent-a: #7c5cff;
     --accent-b: #22c1c3;
   }
   ```

4. Reload. The picker in Settings → Appearance reads `CONFIG.themes` and
   resolves each name through `I18N.themeName(id)`, so no other change is
   needed.

Check the new theme in both a light and a dark user-agent setting, and check
that the accent override in Settings → Appearance still applies on top of it.

### Adding a locale

See [Translating](TRANSLATING.md). The short version: copy
`assets/js/core/i18n.js` to `assets/js/core/i18n.<locale>.js`, set `LOCALE`
in the copy, translate the values, point the `i18n.js` script tag in
`index.html` at the copy, and set `<html lang="...">` to the locale id. There
is no in-app language switcher - each page load uses one catalogue.

## Design system

- **Squared surfaces.** Corners are square or barely rounded. The interface
  should read as a panel of instruments, not as a set of floating cards.
- **Tokens.** Every colour, radius, spacing step, font size and shadow lives
  as a custom property in `assets/css/tokens.css`. Component files consume
  tokens and never hard-code values.
- **Themes.** Nine themes ship: Obsidian, Graphite, Midnight, Amethyst,
  Emerald, Sunset, Crimson, Ocean and Arctic. The active theme is applied as a
  `data-theme` attribute on `<html>`, and the token block for that theme
  redefines the custom properties. `data-theme` also sets `color-scheme`, so
  native controls and scrollbars match the theme's light or dark mode.
- **Text size.** `data-textsize` on `<html>` selects `sm`, `md` or `lg`. The
  tokens remap the base font size and the spacing scale.
- **Icons.** A single SVG line-icon set, one stroke weight, 24-pixel view box.
  No emoji anywhere in the product.
- **Separator.** `·` is the standard separator in compound labels - for
  example "Bugs, security, performance · by severity".
- **Accent override.** `settings.accentOverride` replaces the theme's accent
  colour without changing the rest of the palette.

## Performance notes

- **Streaming renders are throttled.** A provider can emit dozens of chunks
  per second. GO batches the incoming text and repaints the message list on a
  timer rather than on every chunk, so a fast stream does not spend all its
  time in the layout engine. The `Settings → Generation → Reading pace` control
  adds a deliberate delay between chunks, which is useful when you want to
  follow along.
- **Images are downscaled before upload.** Attached images are decoded, drawn
  onto a canvas at no more than 1280 px on the long edge (aspect ratio
  preserved, never cropped) and re-encoded as JPEG at quality 0.85. This cuts
  upload size and token cost considerably without a visible quality loss for
  screenshots and diagrams.
- **Generated images are re-encoded before they are stored.** Raster results
  are redrawn at no more than 1280 px on the long edge and re-encoded - as
  WebP when the source is PNG or WebP, otherwise JPEG - when that makes the
  file smaller. SVG results and results that do not shrink are kept as-is, so
  a chat does not fill the `localStorage` quota with base64 PNGs.
- **Charts are drawn on Canvas 2D inside `requestAnimationFrame`.** The usage
  dashboard redraws on a single animation frame, so it never interleaves with
  the streaming repaint.
- **Generated media is loaded lazily.** Generated images use
  `<img loading="lazy">` and generated videos use `preload="metadata"`, so a
  long conversation does not fetch every file at once.
- **Image and video model catalogues are cached for 24 hours.** The picker and
  the settings dropdown reuse the cached list instead of refetching it on every
  visit, and the offline fallback keeps the picker usable with no network at
  all. Chat model lists are fetched live when you browse them.
