# Changelog

All notable changes to GO are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Rewrote the README for the public launch with the GO logo, a feature
  overview and clear deployment notes.
- Reworked the mobile interface: bottom-sheet model picker, off-canvas sidebar
  with backdrop, safe-area padding, larger touch targets and smooth press and
  entrance animations.
- Kept the Chinese model references (DeepSeek, Qwen, Kimi, GLM) available for
  the GO launch.
- Replaced the modified Tailwind browser bundle with a pristine copy of the
  upstream Tailwind CSS v3.4.17 Play CDN build at
  `assets/js/vendor/tailwind.js`, with the original licence notices intact.
- Corrected project structure maps, repository and company links, provider and
  settings labels, feature counts and the translation workflow across the
  README and all files under `docs/`.

### Added

- App version badge in Settings -> About, read from a single `CONFIG.version`
  value.
- Version badge in the README.
- `THIRD_PARTY_NOTICES.md`, listing the licences of the vendored Tailwind
  bundle and the runtime third-party services (highlight.js, Google Fonts).

## [1.0.0] - 2026-12-23

The first public release of GO: a premium, multi-model AI chat interface that
runs entirely in the browser.

### Added

- **Multi-model chat and streaming**
  - One prompt, many models. GO talks to OpenRouter, Yomi API, SiliconFlow or
    a local OpenAI-compatible server.
  - Token-by-token streaming over Server-Sent Events, with a stop button and an
    optional reading-pace throttle.
  - Temperature, maximum token limit and streaming toggles per request.

- **Conversations**
  - New, rename, pin, delete and fork chats.
  - Per-message actions: edit and resend, regenerate, continue, delete, rate
    (thumbs up or down) and copy.
  - Full-text search across chat titles and message bodies from the sidebar.
  - Find-in-chat with match counter and previous/next navigation.
  - Per-chat drafts, saved as you type and restored when you come back.
  - Cross-tab sync: a change in one tab is reflected in the others.
  - Bookmarks for the messages worth keeping.

- **Attachments**
  - Drag and drop, or pick files, to attach images and text files.
  - Up to 4 attachments per message, 8 MB per image, 150 KB per text file.
  - Images are downscaled to 1280 px on the long edge and re-encoded as JPEG at
    quality 0.85 before upload.

- **Markdown**
  - Full markdown rendering for assistant replies: headings, lists, tables,
    blockquotes, task lists, inline code and fenced code blocks.
  - Syntax highlighting through highlight.js, with a copy button on every code
    block.
  - Every HTML fragment in model output is escaped before rendering.

- **Command palette and slash commands**
  - `Ctrl`/`Cmd` + `K` opens a fuzzy command palette over every action.
  - Typing `/` in the composer opens a slash-command menu with keyboard
    navigation. See [Features](docs/FEATURES.md#prompting) for the full list.

- **Prompt library and enhancer**
  - Six starter prompts ship with GO, and you can add, edit and delete your
    own.
  - The prompt enhancer rewrites a rough prompt into a clear, specific one
    using the currently selected model.

- **Personas**
  - Eight built-in personas - Default, Coding mentor, Writer & editor,
    Translator, Data analyst, Study tutor, Interview coach and Brainstormer.
  - A persona layers one role instruction on top of the internal system prompt.

- **Focus mode**
  - `Ctrl`/`Cmd` + `Shift` + `X` hides the sidebar and chrome so only the
    conversation remains.

- **Voice input and read aloud**
  - Dictation into the composer using the browser's SpeechRecognition API.
  - Read-aloud of the last answer using speechSynthesis, with an adjustable
    rate.

- **Usage dashboard**
  - A live HUD in the top bar and a usage line in the sidebar.
  - Per-message token counts and estimated cost.
  - A dashboard with tiles, a per-day usage chart and a per-model usage chart,
    drawn on Canvas 2D.
  - Favourite models, race history and the heaviest chats.

- **GO RACE**
  - Run one prompt on several models in parallel and compare the answers.
  - Lanes with live progress, a live leaderboard, and per-lane token and
    speed figures.
  - An LLM judge that produces a scorecard across four criteria: accuracy,
    completeness, clarity and instruction-following.
  - Compare two lanes side by side with a line-level diff.
  - GO Consensus: merge every lane's answer into a single synthesised answer.
  - Presets: Duel (2 models), Panel (4) and Council (6).
  - A per-lane timeout, so one slow model cannot stall the race.
  - Auto-adopt after the race - off, fastest, longest or the judge's winner.
  - Export the whole race, scorecard and all.

- **Image generation**
  - Generate images from a prompt with a model and an aspect ratio of your
    choice.
  - The model list is fetched live and cached for 24 hours, with an offline
    fallback list.

- **Video generation**
  - Generate short videos with a model, aspect ratio and duration of 5, 10 or
    15 seconds.
  - Live model list with the same 24-hour cache and offline fallback.

- **Web search**
  - Let the model search the web when the answer depends on current
    information, using the OpenRouter server tool.

- **Sign-in**
  - OpenRouter sign-in through OAuth 2.0 Authorization Code with PKCE. No
    client secret, no backend, no callback server. It stores the issued API key
    and switches GO to OpenRouter.
  - Yomi API sign-in: the pasted key is verified, the live model list is
    fetched and a model is connected automatically.
  - SiliconFlow sign-in: the pasted key is verified, the live model list is
    fetched and a model is connected automatically.

- **Local models**
  - Connect to any OpenAI-compatible server: Ollama, LM Studio, vLLM or
    llama.cpp.
  - Preset server URLs, a connection test button and free-text model names.
  - Local servers usually need no API key.

- **Themes**
  - Nine themes: Obsidian, Graphite, Midnight, Amethyst, Emerald, Sunset,
    Crimson, Ocean and Arctic.
  - A custom accent colour override on top of any theme.
  - Three text sizes: Compact, Default and Large.

- **Export**
  - Export a conversation as Markdown.
  - Export a conversation as JSON.
  - Export a conversation as a standalone HTML file that opens in any browser
    and needs no network access.
  - A full backup of settings and chats as JSON.

- **Accessibility**
  - Full keyboard operation, visible focus rings, ARIA labels on icon buttons,
    and a live region for the message list.
  - A reduced-motion setting that disables transitions and chart animation.
  - SVG iconography throughout - no emoji.

- **Toolbox**
  - Offline utilities in Settings: JSON format and minify, Base64 encode and
    decode, UUID generator, password generator, SHA-256 hash, case converter,
    lorem ipsum, live character and word counts, and a line diff.

### Notes

- **Privacy.** GO has no server, no telemetry, no analytics, no accounts and no
  cookies. API keys and chat history live only in your browser's
  `localStorage` and are never transmitted to AraSpaceZ. Requests go directly
  from your browser to the provider you selected. See
  [Privacy](docs/PRIVACY.md) for the details and for how to verify the claims.
- **No build step.** GO is plain HTML, CSS and JavaScript. Open `index.html`
  directly or serve the folder statically.
- **Licence.** MIT. See [LICENSE](LICENSE).
