# Configuration

GO keeps everything that is not code in two files:

- `assets/js/core/config.js` - brand, themes, providers, models, personas,
  limits, prices and the internal prompts.
- `assets/js/core/i18n.js` - every user-facing string for the active locale
  catalogue.

Nothing in this document requires a build step. Edit the file, reload the page.

- [Brand](#brand)
- [Storage keys](#storage-keys)
- [Themes](#themes)
- [Providers](#providers)
- [Default settings](#default-settings)
- [Pricing](#pricing)
- [Model catalogue](#model-catalogue)
- [Image and video models](#image-and-video-models)
- [Attachments](#attachments)
- [Personas](#personas)
- [Quick prompts](#quick-prompts)
- [Donations](#donations)
- [Konami code](#konami-code)
- [Internal prompts](#internal-prompts)
- [Localisation](#localisation)

## Brand

```js
appName: 'GO',
version: '1.0.0',
company: 'AraSpaceZ',
tagline: I18N.t('app.tagline'),
locale: I18N.locale
```

`appName` is shown in the sidebar brand block and in exported documents.
`version` is shown in Settings → About; keep it in sync with `package.json`
and `CHANGELOG.md`. `company` is the organisation name used in the footer and
in export headers. `tagline` is a single line of description used on the about
screen and in the document header of an exported HTML conversation. Both
`tagline` and `locale` come from the i18n catalogue, so they are translated
like any other string.

## Storage keys

```js
storageKeys: {
  settings: 'araspacz.go.settings.v1',
  chats:    'araspacz.go.chats.v1',
  drafts:   'araspacz.go.drafts.v1'
}
```

| Key | Written by | Contents |
| --- | ---------- | -------- |
| `araspacz.go.settings.v1` | `Store.setSetting()` | The complete settings object, including API keys, theme, provider and model choices |
| `araspacz.go.chats.v1` | `Store.saveChat()` | The chat array: every conversation, its messages, attachments, ratings and statistics |
| `araspacz.go.drafts.v1` | `Store.setDraft()` | A map of chat id to unsent composer text |

Two additional keys are managed by `config.js` rather than `storageKeys`,
because they are caches rather than state:

| Key | Contents |
| --- | -------- |
| `araspacz.go.imagemodels.v1` | The live image model list and the timestamp it was fetched |
| `araspacz.go.videomodels.v1` | The live video model list and the timestamp it was fetched |

The `.v1` suffix is the schema version. If a release changes the shape of the
stored data in an incompatible way, bump the suffix rather than writing a
migration - the old data is simply left behind and the new key starts empty.

**Settings → Data → Factory reset** removes every `araspacz.go.*` key -
settings, chats, drafts and both model caches - and reloads the page.

## Themes

```js
themes: [
  { id: 'obsidian', a: '#6366f1', b: '#22d3ee',
    bg: '#030304', surface: '#0a0a11', panel: '#101019',
    text: '#e8e8f0', muted: '#8b8b9a', dark: true },
  
]
```

| id | Name | Mode | Accent A | Accent B |
| -- | ---- | ---- | -------- | -------- |
| `obsidian` | Obsidian | Dark | `#6366f1` | `#22d3ee` |
| `graphite` | Graphite | Dark | `#d4d4d8` | `#71717a` |
| `midnight` | Midnight | Dark | `#3b82f6` | `#38bdf8` |
| `amethyst` | Amethyst | Dark | `#a855f7` | `#ec4899` |
| `emerald` | Emerald | Dark | `#10b981` | `#84cc16` |
| `sunset` | Sunset | Dark | `#f59e0b` | `#f43f5e` |
| `crimson` | Crimson | Dark | `#ef4444` | `#fb923c` |
| `ocean` | Ocean | Dark | `#06b6d4` | `#818cf8` |
| `arctic` | Arctic | Light | `#4f46e5` | `#0ea5e9` |

`config.js` holds **colours only**. The display names live in
`THEME_NAMES` in `assets/js/core/i18n.js`, and the interface resolves them
with `I18N.themeName(id)`.

`a` and `b` are the two accent colours used for gradients, focus rings and the
highlight on the active provider. `dark` decides whether the `dark` class is
applied to `<html>`; the token block for the theme lives in
`assets/css/tokens.css` under a `[data-theme="<id>"]` selector.

### Adding a theme

1. Append the entry to `CONFIG.themes` with all nine colour fields.
2. Add the display name to `THEME_NAMES` in `assets/js/core/i18n.js`.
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

4. Reload. The picker in Settings → Appearance reads the list, so no other
   change is needed.

Check the new theme in both a light and a dark user-agent setting, and check
that the accent override in Settings → Appearance still applies on top of it.

## Providers

```js
providers: {
  openrouter: {
    id: 'openrouter',
    name: I18N.providerNames.openrouter.name,
    shortName: I18N.providerNames.openrouter.shortName,
    baseUrl: 'https://openrouter.ai/api/v1',
    needsKey: true,
    keysPage: 'https://openrouter.ai/settings/keys'
  },
  local: {
    id: 'local',
    name: I18N.providerNames.local.name,
    shortName: I18N.providerNames.local.shortName,
    baseUrl: 'http://localhost:11434/v1',
    needsKey: false,
    presets: [
      { name: 'Ollama', url: 'http://localhost:11434/v1' },
      { name: 'LM Studio', url: 'http://localhost:1234/v1' },
      { name: 'vLLM', url: 'http://localhost:8000/v1' },
      { name: 'llama.cpp', url: 'http://localhost:8080/v1' }
    ]
  },
  yomi: {
    id: 'yomi',
    name: I18N.providerNames.yomi.name,
    shortName: I18N.providerNames.yomi.shortName,
    baseUrl: 'https://api.yomiapi.com/v1',
    needsKey: true,
    keysPage: 'https://console.yomiapi.com/keys',
    loginPage: 'https://console.yomiapi.com/login'
  },
  siliconflow: {
    id: 'siliconflow',
    name: I18N.providerNames.siliconflow.name,
    shortName: I18N.providerNames.siliconflow.shortName,
    baseUrl: 'https://api.siliconflow.cn/v1',
    needsKey: true,
    keysPage: 'https://cloud.siliconflow.cn/user/ak',
    loginPage: 'https://cloud.siliconflow.cn/login'
  }
}
```

| id | Name | Short name | Base URL | Needs a key | Keys page |
| -- | ---- | ---------- | -------- | ----------- | --------- |
| `openrouter` | Cloud models | Cloud | `https://openrouter.ai/api/v1` | Yes | `https://openrouter.ai/settings/keys` |
| `local` | Local models | Local | `http://localhost:11434/v1` | No | - |
| `yomi` | Yomi API | Yomi | `https://api.yomiapi.com/v1` | Yes | `https://console.yomiapi.com/keys` |
| `siliconflow` | SiliconFlow | SiliconFlow | `https://api.siliconflow.cn/v1` | Yes | `https://cloud.siliconflow.cn/user/ak` |

`config.js` holds **machine-readable facts only**: ids, endpoints and flags.
The display names come from `PROVIDER_NAMES` in
`assets/js/core/i18n.js`, and the explanatory help text shown next to the key
field is an ordinary interface string in the same catalogue.

`needsKey: false` means the settings panel shows the server URL field first
and leaves the key optional. `keysPage` and `loginPage` are optional and are
used to link the "Get a key" and "Sign in" buttons in the sign-in flow.

### Local presets

```js
presets: [
  { name: 'Ollama',    url: 'http://localhost:11434/v1' },
  { name: 'LM Studio', url: 'http://localhost:1234/v1' },
  { name: 'vLLM',      url: 'http://localhost:8000/v1' },
  { name: 'llama.cpp', url: 'http://localhost:8080/v1' }
]
```

The presets fill the server URL field in Settings → Connection. They are
suggestions only - the field accepts any URL.

### Adding an OpenAI-compatible provider

1. Add the entry to `CONFIG.providers` with an `id`, a `baseUrl` ending in
   `/v1`, `needsKey: true` and, optionally, `keysPage` and `loginPage`.
2. Add the display names to `PROVIDER_NAMES` in
   `assets/js/core/i18n.js`:

   ```js
   acme: { name: 'Acme', shortName: 'Acme' }
   ```

3. Add a matching entry to `CONFIG.defaultSettings.providers`:

   ```js
   acme: { apiKey: '', enabled: true, baseUrl: 'https://api.acme.com/v1' }
   ```

4. Add a default model id to `CONFIG.defaultSettings.models`.
5. That is all. `Providers.chat()` and `Providers.listModels()` speak the
   OpenAI-compatible shape, so a new provider needs no new request code.

If the provider needs a different request or response shape - Anthropic-style
messages, a different streaming format - add a branch in
`assets/js/features/providers.js` keyed on the provider id, and document it in
the pull request.

## Default settings

`CONFIG.defaultSettings` is the baseline for every user. The persisted settings
object is deep-merged over it on every read, so a user who never touched a
setting always sees the current default, and a new key added in a release
appears without a migration. See
[Architecture → State model](ARCHITECTURE.md#state-model).

### Top level

| Key | Type | Default | Meaning |
| --- | ---- | ------- | ------- |
| `activeProvider` | string | `'openrouter'` | Which provider is in use: `openrouter`, `local`, `yomi` or `siliconflow` |
| `webSearch` | boolean | `true` | Let the model use the provider's web-search tool when the answer needs current information |
| `imageMode` | boolean | `false` | Start the composer in image generation mode |
| `imageModel` | string | `'openai/gpt-image-2.6-sunburst'` | The image model used when `imageMode` is on |
| `imageAspect` | string | `'auto'` | Image aspect ratio: `auto`, `1:1`, `16:9`, `9:16`, `4:3`, `3:4`, `3:2` or `2:3` |
| `videoMode` | boolean | `false` | Start the composer in video generation mode |
| `videoModel` | string | `'luma/dream-machine-ray-2'` | The video model used when `videoMode` is on |
| `videoAspect` | string | `'16:9'` | Video aspect ratio: `auto`, `16:9`, `9:16` or `4:3` |
| `videoDuration` | number | `5` | Video length in seconds: `5`, `10` or `15` |
| `theme` | string | `'obsidian'` | The id of the active theme |
| `accentOverride` | string | `''` | A custom accent colour, e.g. `#ff7a45`. Empty means "use the theme accent" |
| `textSize` | string | `'md'` | `sm` (Compact), `md` (Default) or `lg` (Large) |
| `persona` | string | `'default'` | The id of the active persona |
| `sendOnEnter` | boolean | `true` | When on, `Enter` sends and `Shift`+`Enter` adds a newline. When off, `Ctrl`+`Enter` sends |
| `showStats` | boolean | `true` | Show token counts and the cost estimate under each answer |
| `hud` | boolean | `true` | Show the live usage chip in the top bar |
| `sound` | boolean | `false` | Play a short sound when an answer finishes |
| `reduceMotion` | boolean | `false` | Disable transitions, chart animation and other motion |
| `voice` | boolean | `true` | Show the microphone button for dictation |
| `readAloudRate` | number | `1` | Speech rate for read-aloud, from `0.5` to `2` |
| `promptLibrary` | array | 6 entries | The saved prompt library; see below |

### `providers`

| Key | Type | Default | Meaning |
| --- | ---- | ------- | ------- |
| `providers.<id>.apiKey` | string | `''` | The API key for that provider. Stored in `localStorage`, masked in the interface |
| `providers.<id>.enabled` | boolean | `true` | Whether the provider is offered in the picker |
| `providers.<id>.baseUrl` | string | per provider | The API base URL. Editable, which is how a custom or proxied endpoint is used |

### `models`

| Key | Type | Default | Meaning |
| --- | ---- | ------- | ------- |
| `models.openrouter` | string | `'openai/gpt-4o-mini'` | The selected cloud model |
| `models.local` | string | `''` | The selected local model name |
| `models.yomi` | string | `''` | The selected Yomi model id |
| `models.siliconflow` | string | `''` | The selected SiliconFlow model id |

### `race`

| Key | Type | Default | Meaning |
| --- | ---- | ------- | ------- |
| `race.enabled` | boolean | `false` | Run every message on all race models in parallel |
| `race.mode` | string | `'judge'` | `manual` picks the winner yourself, `judge` lets the model judge |
| `race.models` | array | 6 model ids | The models that take part in the race |
| `race.timeoutSec` | number | `180` | Hard per-lane timeout in seconds. `0` means no limit |
| `race.autoAdopt` | string | `'judge'` | `off`, `fastest`, `longest` or `judge` - what happens to the winning answer after the race |
| `race.scorecard` | boolean | `true` | Show the judge's scorecard after a judged race |
| `race.compare` | boolean | `true` | Enable the lane-versus-lane compare view after a race |

### `generation`

| Key | Type | Default | Meaning |
| --- | ---- | ------- | ------- |
| `generation.temperature` | number | `0.7` | Sampling temperature, `0` to `2` |
| `generation.maxTokens` | number | `2048` | Maximum tokens per answer |
| `generation.stream` | boolean | `true` | Stream the answer token by token |
| `generation.throttle` | number | `0` | Delay in milliseconds between streamed chunks. `0` lets the network decide |

### `promptLibrary`

An array of `{ id, title, desc, text }` objects. The default value is derived
from the i18n catalogue:

```js
promptLibrary: I18N.promptLibrary.map((p) => Object.assign({}, p))
```

Six ship by default: Code review, System design, SQL expert, Debug helper,
Study plan and Tight rewrite. The user can add, edit, reorder and delete
entries in Settings → Prompts. The library is stored inside the settings
object, so it travels with a full backup.

## Pricing

```js
pricing: {
  'openai/gpt-4o': { in: 2.5, out: 10 },
  'openai/gpt-4o-mini': { in: 0.15, out: 0.6 },
  
}
```

The values are **list prices in USD per one million tokens**: `in` for prompt
tokens, `out` for completion tokens.

The estimate for a message is:

```
cost = (promptTokens / 1_000_000 * in) + (completionTokens / 1_000_000 * out)
```

Points to be clear about:

- **This is an estimate, not an invoice.** Providers change prices, offer
  volume discounts, run promotions and apply their own billing rules. The
  figure shown in GO is a rough guide.
- **Unknown models cost nothing in the estimate.** If a model id is not in the
  table, GO shows the token counts and leaves the cost blank rather than
  guessing.
- **Local models cost nothing.** They run on your hardware.
- **The estimate is not sent anywhere.** It is computed in the browser from the
  token counts the provider returned.

## Model catalogue

```js
modelCatalog: {
  openrouter: [ { id: 'openai/gpt-4o', name: 'GPT-4o' }, … ],
  local: []
}
```

The catalogue is the **offline fallback**. When GO cannot reach the provider's
`/models` endpoint - no network, no key yet, a local server that is not
running - the model picker offers the catalogue instead, so the interface stays
usable. When a live list is available it takes precedence.

The `id` is what is sent to the provider. The `name` is what the user reads in
the picker.

## Image and video models

```js
imageModels: {
  cacheKey: 'araspacz.go.imagemodels.v1',
  fallback: [
    { id: 'openai/gpt-image-2.6-sunburst', name: 'GPT Image 2.6' },
    
  ]
},
videoModels: {
  cacheKey: 'araspacz.go.videomodels.v1',
  fallback: [
    { id: 'luma/dream-machine-ray-2', name: 'Luma Ray 2' },
    
  ]
}
```

Both lists work the same way:

1. On first use, GO fetches the live model list from OpenRouter (image and
   video features always use OpenRouter) and writes it to `cacheKey` together
   with a timestamp.
2. On later loads, the cache is used if it is less than **24 hours** old.
3. If the fetch fails or the cache has expired and the network is unavailable,
   the `fallback` list is used so the picker still works offline.
4. The refresh button next to the picker forces a fresh fetch and overwrites
   the cache.

Add a new model to the `fallback` list whenever one is released. The fallback
list is the only place a new model id has to appear - the live list comes from
the provider.

## Attachments

```js
attachments: {
  maxCount: 4,
  maxImageMB: 8,
  imageMaxDim: 1280,
  imageQuality: 0.85,
  maxTextKB: 150,
  textExts: ['txt','md','json','js','ts','jsx','tsx','py','html','css','csv','log',
             'xml','yml','yaml','sql','sh','c','cpp','java','rb','go','rs','php',
             'ini','conf','gitignore','env','svg']
}
```

| Key | Meaning |
| --- | ------- |
| `maxCount` | Maximum number of attachments on one message |
| `maxImageMB` | Maximum size of one image file, in megabytes |
| `imageMaxDim` | Longest edge of an attached image after downscaling, in pixels |
| `imageQuality` | JPEG quality used when re-encoding an attached image, from `0` to `1` |
| `maxTextKB` | Maximum size of one text file, in kilobytes |
| `textExts` | File extensions accepted as text. Anything else is rejected with a message |

Text files are read with `FileReader` and sent inline. Images are decoded,
drawn onto a canvas, scaled down so the longest edge is at most `imageMaxDim`
pixels (the aspect ratio is preserved; nothing is cropped) and re-encoded as
JPEG at `imageQuality` before being sent, which cuts both upload size and
token cost.

## Personas

Personas live in `PERSONAS` in `assets/js/core/i18n.js`:

```js
{ id: 'default', name: 'Default', desc: 'Balanced, direct answers', prompt: '' }
```

Eight personas ship with GO:

| id | Name | For |
| -- | ---- | --- |
| `default` | Default | Balanced, direct answers. Adds no extra instruction |
| `coder` | Coding mentor | Code first, explanation after |
| `writer` | Writer & editor | Sharp prose, tight structure |
| `translator` | Translator | Natural, faithful translation |
| `analyst` | Data analyst | Numbers, caveats, next steps |
| `tutor` | Study tutor | Teaches, checks understanding, then advances |
| `coach` | Interview coach | Drills, honest feedback, model answers |
| `ideas` | Brainstormer | Many angles before any judgement |

A persona is layered on top of the internal system prompt, not instead of it.
`Chat.systemContent()` assembles the instruction the model actually receives:

```
[internal system prompt]
[persona prompt]        ← only if a persona other than `default` is selected
```

The internal prompt is never shown and never editable in the interface. See
[Internal prompts](#internal-prompts).

## Quick prompts

`QUICK_PROMPTS` in `assets/js/core/i18n.js`:

```js
{ icon: 'pen', title: 'Write', desc: 'Drafts, posts, announcements', text: '…' }
```

Six starters appear on the empty state: **Write**, **Explain**, **Code**,
**Compare**, **Plan** and **Decide**. Clicking one puts its text in the
composer so it can be edited before sending. The `icon` names an entry in the
icon set.

## Donations

```js
donate: {
  notice: I18N.donateNotice,
  channels: [
    { id: 'btc', name: 'Bitcoin (BTC)', address: 'bc1qq…', qr: 'assets/img/coffee/bc1qq….jpg' },
    { id: 'trx', name: 'Tron (TRX)',    address: 'TRx17…', qr: 'assets/img/coffee/TRx17….jpg' }
  ]
}
```

The notice itself is the `DONATE_NOTICE` string in
`assets/js/core/i18n.js`. Its wording matters: GO takes no cut of what you
spend with your provider, and the donation is entirely optional. Keep the tone
factual and do not add urgency or guilt.

`channels` is a list of payment methods. `address` is the text shown so it can
be copied, and `qr` is the path to the QR image. The images live in
`assets/img/coffee/`.

## Konami code

```js
KONAMI: ['ArrowUp','ArrowUp','ArrowDown','ArrowDown',
         'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']
```

The sequence is matched against key events anywhere in the application.
Completing it reveals an easter egg banner. The comparison is
case-insensitive, so `B` and `b` both work.

## Internal prompts

Four prompts live in `SYSTEM_PROMPTS` in `assets/js/core/i18n.js` and are
re-exported on `CONFIG` for convenience:

| Prompt | Exposed as | Used by | Purpose |
| ------ | ---------- | ------- | ------- |
| `system` | `CONFIG.systemPrompt` | Every chat request | The base instruction sent with every conversation. It establishes the assistant's identity and behaviour |
| `judge` | `CONFIG.judgePrompt` | The GO RACE judge | Instructs the judge model to score each candidate on accuracy, completeness, clarity and instruction-following, and to reply in a fixed format that GO parses |
| `enhancer` | `CONFIG.enhancerPrompt` | The prompt enhancer | Instructs the model to rewrite the user's prompt into a clear, specific, complete version, returning only the rewritten text |
| `consensus` | `CONFIG.consensusPrompt` | GO Consensus | Instructs the model to merge several answers into one, keeping every correct detail and dropping repetition |

**The system prompt is never shown to the user and cannot be edited in the
interface.** There is no setting for it, no field in the settings panel and no
slash command that reveals it. The same is true of the judge, enhancer and
consensus prompts: they are implementation details, not user configuration.

The judge prompt defines a strict response format, because GO parses the
judge's reply rather than displaying it as prose:

```
WINNER: <candidate number>
REASON: <one short sentence>
SCORES:
<candidate number>=<accuracy>,<completeness>,<clarity>,<instruction-following>
```

## Localisation

All user-facing text lives in `assets/js/core/i18n.js`. Each locale is one
catalogue file with a `STRINGS` object keyed by a stable string id, plus the
content catalogues (theme names, provider names, personas, prompts):

```js
window.I18N = (function () {
  const LOCALE = 'en';

  const STRINGS = {
    'app.title': 'GO',
    'app.composerPlaceholder': 'Message GO… or type / for commands',
    'toast.pinned': 'Pinned · {title}'
    // …
  };

  // …
})();
```

To add a language, copy the file, set `LOCALE`, translate the values, point
the `i18n.js` script tag in `index.html` at the copy, and set
`<html lang="…">`. There is no in-app language switcher; see
[Translating](TRANSLATING.md) for the full workflow.

### The `t` function

```js
I18N.t('app.searchChats')
I18N.t('toast.modelsLoaded', { n: 12 })
```

- `key` - the catalogue id. Always present in the English catalogue.
- `params` - optional. Values are interpolated into `{placeholder}` tokens.
- If a key is missing, the key itself is returned, so an untranslated string
  is visible and easy to spot rather than rendering blank.
- A placeholder with no matching parameter is left in place, so a missing
  value is obvious instead of silently disappearing.

The signature is `I18N.t(key, params)` in every locale and it never changes.

### How strings reach the page

The markup stays language-neutral. Every element that carries text points at
a catalogue key with a `data-i18n` attribute:

| Attribute | Sets |
| --------- | ----- |
| `data-i18n` | `textContent` |
| `data-i18n-html` | `innerHTML` - only for trusted markup such as `<kbd>` |
| `data-i18n-placeholder` | The `placeholder` attribute |
| `data-i18n-aria-label` | The `aria-label` attribute |
| `data-i18n-title` | The `title` attribute |

`data-i18n` sets `textContent`, so a translated string can never inject
markup. Only a handful of strings - the composer hint, for example - carry
trusted markup such as `<kbd>`, and those use `data-i18n-html`. Strings with
placeholders can receive their values from markup through a JSON
`data-i18n-params` attribute (for example `data-i18n-params='{"n":5}'`).

### What the module exports

| Export | Contents |
| ------ | -------- |
| `I18N.t(key, params)` | Translate a key |
| `I18N.themeName(id)` | Display name of a theme, falling back to the id |
| `I18N.locale` | The active locale identifier |
| `I18N.strings` | The raw catalogue |
| `I18N.themeNames` | Theme display names, keyed by theme id |
| `I18N.providerNames` | Provider display names, keyed by provider id |
| `I18N.personas` | The eight personas |
| `I18N.quickPrompts` | The six starter prompts |
| `I18N.promptLibrary` | The six starter prompt-library entries |
| `I18N.donateNotice` | The donation notice |
| `I18N.prompts` | The four internal prompts |

### What belongs in the catalogue

Besides buttons, labels and tooltips, the catalogue holds content that a
translator needs to touch:

- Theme names
- Persona names and their one-line descriptions
- The prompt library entries
- Provider names, key help text and sign-in links
- The donation notice
- The quick prompt titles and descriptions

Keeping all of it in one file means a translator never has to search the
codebase for user-facing strings: translate the values in a copy of `i18n.js`
and the whole interface follows. See [Translating](TRANSLATING.md) for the full
workflow, the tone-of-voice rules and worked examples.
