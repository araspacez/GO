<div align="center">

<img src="assets/img/go.png" alt="GO" width="96">

# GO

### A powerful, browser-native multi-model AI workspace.

Chat with multiple AI providers, compare models side by side, generate media, search the web, and understand your usage - all from one lightweight interface.

[![Version](https://img.shields.io/badge/version-1.0.0-6366f1?style=flat-square)](CHANGELOG.md)
[![Platform](https://img.shields.io/badge/platform-browser-22d3ee?style=flat-square)](https://github.com/araspacez/GO)
[![Live](https://img.shields.io/badge/live-rafiultanim.github.io%2Fgo-0ea5e9?style=flat-square)](https://rafiultanim.github.io/go/)
[![Privacy](https://img.shields.io/badge/privacy-local--first-success?style=flat-square)](docs/PRIVACY.md)
[![License](https://img.shields.io/badge/license-MIT-a855f7?style=flat-square)](LICENSE)
[![Themes](https://img.shields.io/badge/themes-9-6366f1?style=flat-square)](docs/FEATURES.md)
[![Icons](https://img.shields.io/badge/icons-SVG--only-0ea5e9?style=flat-square)](docs/ARCHITECTURE.md)
[![Build](https://img.shields.io/badge/build-no%20build%20step-f59e0b?style=flat-square)](docs/ARCHITECTURE.md)

**English · Global Edition**

</div>

---

## Overview

GO is a single-page AI client designed to bring multiple language models and providers into one focused workspace.

Connect a provider, choose a model, and start a conversation. GO keeps the experience lightweight and accessible: it runs as a collection of static files, requires no build process, and does not need an application backend.

Under the surface, GO offers much more than basic chat:

- Run several models at the same time with **GO Race**.
- Let an evaluator score responses and identify a winner.
- Combine the strongest parts of multiple answers with **GO Consensus**.
- Generate images and videos through supported providers.
- Use model-assisted web search for information that may need current sources.
- Organize conversations, prompts, drafts, and model preferences.
- Track tokens, latency, and estimated usage costs.

GO is built for people who want flexibility and visibility when working with AI.

### Links

- **Live site:** <https://rafiultanim.github.io/go/>
- **Source code:** <https://github.com/araspacez/GO>
- **Company:** [AraSpaceZ](https://github.com/araspacez)
- **Developer:** [Rafiul Tanim](https://github.com/RafiulTanim) - co-founder & CEO, AraSpaceZ

## Quick start

### 1. Get GO

Clone the repository or download the ZIP archive and extract it.

```bash
git clone https://github.com/araspacez/GO.git
cd GO
```

### 2. Open the app

Open `index.html` in your browser. No installation, package manager, build command, or application server is required.

You can also use a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

### 3. Connect an AI provider

Open **Settings → Connection** and choose a provider.

| Provider | What you need | How it works |
| --- | --- | --- |
| **OpenRouter** | An OpenRouter account, or an API key | Sign in through OAuth 2.0 with PKCE, or paste an API key. |
| **Yomi API** | An API key from [Yomi API](https://console.yomiapi.com) | Connect with one key and load the available model list. |
| **SiliconFlow** | An API key from [SiliconFlow](https://cloud.siliconflow.cn) | Connect with one key and load the available model list. |
| **Local models** | A running Ollama, LM Studio, vLLM, or llama.cpp server | Connect to your own local OpenAI-compatible endpoint. |

### 4. Choose a model

Select the model picker in the top bar, choose an available model, and start chatting.

> **First launch:** GO's uxiopix CSS bundle is vendored locally (`assets/js/ui/uxiopix.js`), so it makes no network request of its own. The page loads Google Fonts and Highlight.js from public CDNs; your browser may cache these resources for later sessions. Without a network connection GO still runs, falling back to system fonts and unhighlighted code blocks.

## Features

### AI conversations

- **Streaming responses** with the ability to stop generation and adjust output pacing.
- **Markdown rendering** for headings, tables, lists, quotes, links, and syntax-highlighted code blocks.
- **Code actions** with a copy button on code blocks.
- **File attachments** through drag-and-drop or paste. Images are automatically resized before upload.
- **Conversation management** with date grouping, full-text search, rename, pin, delete, and message-level actions.
- **Message controls** for copying, editing and resending, regenerating, continuing, branching, rating, and saving responses.
- **Find in the current conversation** with `Ctrl+Shift+F`, match counts, and previous/next navigation.
- **29 slash commands** available from the `/` command menu.
- **Prompt library** for saving and quickly inserting reusable prompts.
- **Prompt refinement** to make a prompt clearer and more specific.
- **Read aloud and voice input** when supported by the browser.
- **Focus mode** with `Ctrl+Shift+X` to keep attention on the current conversation.
- **Per-conversation drafts** so unfinished messages stay with the conversation.
- **Multi-tab synchronization** for conversations, settings, and themes across open tabs.

### GO Race

Compare multiple models using the same prompt.

- **Parallel model runs:** selected models respond simultaneously, each with its own streaming output.
- **Live run metrics:** view elapsed time, token counts, and estimated cost for each model.
- **Judge evaluation:** an evaluator scores responses across accuracy, completeness, clarity, and instruction following, then selects a winner with an explanation.
- **Live leaderboard:** sort by speed, time to first token, total duration, token count, or response length.
- **Side-by-side comparison:** compare two responses and inspect their differences.
- **GO Consensus:** combine the strongest parts of the race responses into one final answer.
- **Built-in presets:** Duel (2 models), Panel (4) and Council (6) line-ups, plus configurable timeouts and automatic winner adoption.
- **Export:** save a complete race as a Markdown file.

### Media and web search

- **Image generation:** choose a supported image model and aspect ratio, describe the image, and generate it inside GO. Generated images are re-encoded before being stored with the conversation.
- **Video generation:** generate short videos with supported models, including duration and aspect-ratio controls.
- **Web search:** enable the web-search control and let the model decide when current information is needed. Responses that use search include source references.

### Providers and model management

- **OpenRouter sign-in:** use the OAuth 2.0 + PKCE flow. When GO is opened over HTTP or HTTPS, the flow can redirect back to the app. In `file://` mode, OpenRouter may provide a one-time code to paste into GO.
- **Browser-side credentials:** provider credentials are stored in the current browser and displayed in masked form.
- **Connection management:** disconnect a provider and access its key-management page when supported.
- **Model availability handling:** GO can refresh a provider's model list and switch to an available model when a selected model is no longer available.
- **Local model support:** connect to compatible local services without a hosted API key.

### Usage and productivity

- **Top-bar HUD:** monitor token usage, current-turn tokens, and estimated cost.
- **Usage dashboard:** review totals, estimated spending, average latency, frequently used models, daily activity, model distribution, race history, and high-token conversations.
- **Per-response metrics:** inspect duration, time to first token, input and output tokens, generation speed, response length, and estimated cost.
- **Built-in utilities:** JSON formatting, Base64 encoding and decoding, UUID generation, password generation, SHA-256 hashing, text case conversion, placeholder text, live character counting, and line-by-line comparison.
- **Local utility processing:** the built-in tools run in the current browser tab.

### Interface and customization

- **Nine themes:** Obsidian, Graphite, Midnight, Amethyst, Emerald, Sunset, Crimson, Ocean, and Arctic.
- **SVG-only icons:** no emoji icons, icon fonts, or text-based icon buttons.
- **Clean, precise layout:** a consistent interface designed around readability and efficient workflows.
- **Responsive navigation:** the desktop sidebar becomes a drawer on smaller screens.
- **Theme controls:** switch themes from the sidebar, command palette, or settings.

## Interface previews

| Area | Preview |
| --- | --- |
| **GO** | [<img src="docs/images/preview.png" alt="GO interface preview" width="640">](docs/images/preview.png) |

## Privacy and data

GO is designed as a browser-based client. It does not operate an application backend for storing your conversations.

- API keys, conversations, settings, and drafts are stored in your browser's `localStorage`.
- Requests are sent directly from your browser to the provider you select.
- GO does not include application telemetry, analytics tracking, cookies, or a user-account system.
- Use **Settings → Data → Factory reset** to clear the app's locally stored data (including the model caches) and reload it.

**Important:** a full backup export also includes API keys. Store exported backup files securely and do not share them publicly.

For the full explanation of data handling and ways to verify it, read the [Privacy documentation](docs/PRIVACY.md).

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` | Open command palette |
| `Ctrl+N` | Start a new conversation |
| `Ctrl+,` | Open settings |
| `Ctrl+F` | Search conversations |
| `Ctrl+Shift+F` | Find within the current conversation |
| `Ctrl+Shift+X` | Toggle focus mode |
| `Enter` / `Shift+Enter` | Send / insert a new line |
| `Esc` | Close the topmost menu, dialog or overlay; otherwise stop generation |
| `Alt+↑` / `Alt+↓` | Previous / next conversation |

See the [Keyboard Shortcuts guide](docs/KEYBOARD.md) for the complete reference.

## Project structure

```text
GO/
├── index.html
├── package.json                 
├── LICENSE
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md       
├── assets/
│   ├── css/
│   │   ├── styles.css           
│   │   ├── tokens.css           
│   │   ├── layout.css
│   │   └── components.css
│   ├── img/
│   │   ├── go.png               
│   │   ├── favicon.svg
│   │   ├── araspacez.png
│   │   └── coffee/              
│   └── js/
│       ├── core/                
│       ├── features/            
│       ├── ui/                  
│           └── uxiopix.js      
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CONFIGURATION.md
│   ├── FEATURES.md
│   ├── KEYBOARD.md
│   ├── LOCAL_MODELS.md
│   ├── PRIVACY.md
│   └── TRANSLATING.md       
├── tools/
│   ├── check.js                 
│   └── smoke.js                 
└── .github/
    ├── workflows/               
    ├── ISSUE_TEMPLATE/
    ├── FUNDING.yml
    ├── dependabot.yml
    └── pull_request_template.md
```

Hidden root files (`.editorconfig`, `.gitattributes`, `.gitignore`) set editor, line-ending and ignore rules.

The application is organised into thirteen application modules plus the vendored uxiopix bundle. Each module is loaded through a traditional script tag; most expose a single namespace on `window`, while `auth.js` also exposes the shared `KeyAuth` helper and the `Yomi` and `Silicon` sign-in controllers. This keeps the app compatible with direct `file://` usage and avoids a bundler, `node_modules`, or a build step.

`package.json` holds metadata and convenience scripts only. It has no dependencies: `npm test` runs the repository check and smoke tests with Node 18+ (nothing to install), `npm run serve` starts a local static server, and no `npm install` step is needed.

For module responsibilities, data flow, and development conventions, see the [Architecture documentation](docs/ARCHITECTURE.md).

## Documentation

| Guide | Description |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Modules, data flow, state model, security model, and extension points |
| [Features](docs/FEATURES.md) | Feature reference and slash-command list |
| [Configuration](docs/CONFIGURATION.md) | Settings, providers, themes, and internal prompt configuration |
| [Local models](docs/LOCAL_MODELS.md) | Ollama, LM Studio, vLLM, llama.cpp, and CORS guidance |
| [Privacy](docs/PRIVACY.md) | Stored data, provider requests, and data removal |
| [Keyboard shortcuts](docs/KEYBOARD.md) | Shortcut reference and send-key configuration |
| [Translating](docs/TRANSLATING.md) | Catalogue structure, translation workflow, and tone-of-voice rules |
| [Third-party notices](THIRD_PARTY_NOTICES.md) | Required third-party licence and copyright notices for bundled or externally loaded components |

## Deployment

GO is a static application and can be hosted on any static hosting service or served locally. The live site is at <https://rafiultanim.github.io/go/>.

Supported deployment options include:

- GitHub Pages
- Netlify
- Cloudflare Pages
- nginx
- Any standard static file server
- Local use from your own device

For GitHub Pages, push the project to the `main` branch and use the included `.github/workflows/deploy-pages.yml` workflow. For Netlify or Cloudflare Pages, leave the build command empty and set the publish directory to the repository root.

Using GO over HTTP or HTTPS also enables the redirect-based OpenRouter sign-in flow.

## Contributing

Bug reports, ideas, and pull requests are welcome. Please read the [contribution guidelines](CONTRIBUTING.md) before submitting changes.

Keep user-facing interface copy in `assets/js/core/i18n.js` and follow the existing project conventions when making changes. Before opening a pull request, run `npm test` (or `node tools/check.js` and `node tools/smoke.js`) - it needs only Node 18+ and no install.

## License

GO is released under the [MIT License](LICENSE). Third-party components and their licences are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<div align="center">

**GO · [AraSpaceZ](https://github.com/araspacez)**

Built with care by [Rafiul Tanim](https://github.com/RafiulTanim), co-founder & CEO of [AraSpaceZ](https://github.com/araspacez).

</div>
