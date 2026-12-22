# Features

GO is a multi-model AI chat interface. Everything below runs in the browser,
against the provider you choose, with no server in between.

- [Conversations](#conversations)
- [Chat](#chat)
- [Attachments](#attachments)
- [Modes](#modes)
- [Prompting](#prompting)
- [Personas](#personas)
- [Prompt library and enhancer](#prompt-library-and-enhancer)
- [Command palette](#command-palette)
- [Focus mode](#focus-mode)
- [Voice](#voice)
- [GO RACE](#go-race)
- [Image generation](#image-generation)
- [Video generation](#video-generation)
- [Web search](#web-search)
- [Usage and cost](#usage-and-cost)
- [Toolbox](#toolbox)
- [Themes](#themes)
- [Export](#export)
- [Providers](#providers)
- [Keyboard](#keyboard)
- [Easter egg](#easter-egg)
- [What is stored locally](#what-is-stored-locally)

## Conversations

| Action | How |
| ------ | --- |
| New chat | The **New chat** button at the top of the sidebar, or `Ctrl`/`Cmd` + `N` |
| Rename | The rename action in the chat menu. The title is edited in place |
| Pin | The pin action in the chat menu, or `/pin`. Pinned chats sort to the top |
| Delete | The delete action in the chat menu. Confirming removes it permanently |
| Read aloud | The read action in the chat menu reads the last answer aloud |
| Find in chat | The find action in the chat menu opens the find bar |
| Clear | The clear action in the chat menu removes every message but keeps the chat |
| Export | The chat menu exports as Markdown, JSON or standalone HTML |

### Per-message actions

Every message has its own row of actions:

| Action | Effect |
| ------ | ------ |
| Edit | Rewrites the user message and re-runs the request from that point |
| Regenerate | Asks the model again for the last answer, keeping the same prompt |
| Continue | Asks the model to carry on from where it stopped |
| Fork | Copies the conversation up to this message into a new chat and opens it |
| Delete | Removes the message |
| Rate | Marks the answer with a thumbs up or thumbs down, or clears the rating |
| Copy | Copies the raw markdown of the message |
| Copy prompt | Copies the prompt that produced the answer |
| Save | Adds the message to the bookmarks |
| Read | Reads the message aloud |

### Search

The search field at the top of the sidebar filters conversations by title and by
message content. It matches on substrings, case-insensitively, and shows a
count of the matching conversations.

### Find in chat

`Ctrl`/`Cmd` + `Shift` + `F` opens a find bar under the top bar. It searches
the current conversation only, shows the number of matches, and steps through
them with the previous and next buttons. Pressing `Enter` moves to the next
match; `Esc` closes the bar.

### Drafts

Text you have typed but not sent is saved per conversation. Switch to another
chat, come back, and the composer still holds your text. A draft is cleared
once the message is sent. Drafts are stored separately from the conversation
history and are never included in an export.

### Cross-tab sync

Open GO in two tabs and change something in one - rename a chat, change the
theme, send a message - and the other tab picks it up without a reload. GO
listens for `storage` events on the `localStorage` keys it owns.

### Bookmarks

The **Save** action on a message adds it to the bookmarks. `/saved` opens the
bookmark list, where each entry links back to the conversation and the message
it came from.

## Chat

- **Streaming.** Answers arrive token by token over Server-Sent Events. The
  send button becomes a stop button while a request is in flight.
- **Stop.** Press the stop button, or `Esc`, or `/stop`. The partial answer is
  kept.
- **Reading pace.** Settings → Generation → Reading pace adds a delay between
  streamed chunks, between 0 and 120 milliseconds. It is useful when you want
  to read along rather than watch the text pile up.
- **Markdown.** Assistant answers are rendered as markdown: headings, lists,
  tables, block quotes, task lists, inline code and fenced code blocks.
- **Code blocks.** Fenced blocks are highlighted by highlight.js and carry a
  copy button in the corner.
- **Sources.** When web search is on and the provider returns source links,
  they are listed under the answer.
- **Statistics.** Each answer can show the prompt tokens, the completion
  tokens, the total, the elapsed time and the estimated cost.

## Attachments

Attach files with the clip button in the composer, or by dragging them onto
the window.

- Up to **4** attachments per message.
- Up to **8 MB** per image, up to **150 KB** per text file.
- Text files are recognised by extension. The accepted list covers the common
  markup, config and source-code formats.
- Images are resized to at most **1280 px** on the long edge and re-encoded as
  JPEG at quality **0.85** before they are sent, which reduces upload time and
  token cost.
- Attachments appear as chips above the composer and are removed with the
  button on the chip.

## Modes

The composer starts in chat mode and has three toggles that change what
happens when you press send.

| Mode | What it does | Toggle |
| ---- | ------------ | ------ |
| **Chat** | Sends the message to the selected model | The default |
| **Image** | Generates an image from the prompt | The image button in the composer, or `/image` |
| **Video** | Generates a short video from the prompt | The play button, or `/video` |
| **Web search** | Lets the model look things up while answering | The globe button, or `/web` |

Image mode adds a bar above the composer with the model, the aspect ratio and a
refresh button for the model list. Video mode adds the video model, the aspect
ratio, the duration and its own refresh button. Web search is a separate toggle
and can be on while you chat.

## Prompting

### Slash commands

Type `/` at the start of the composer to open the command menu. Use `↑` and `↓`
to move, `Tab` to accept the highlighted suggestion, and `Enter` to run it.

| Command | Description |
| ------- | ----------- |
| `/new` | Start a new chat |
| `/race` | Toggle GO RACE |
| `/stats` | Usage dashboard |
| `/settings` | Open settings |
| `/prompts` | Prompt library |
| `/toolbox` | Toolbox |
| `/model` | Choose a model |
| `/image` | Toggle image generation mode |
| `/video` | Toggle video generation mode |
| `/web` | Toggle web search for the model |
| `/signin` | Sign in with OpenRouter |
| `/yomi` | Sign in with Yomi API |
| `/siliconflow` | Sign in with SiliconFlow |
| `/theme` | Switch to the next theme |
| `/attach` | Attach an image or file |
| `/find` | Find in this chat |
| `/read` | Read the last answer aloud |
| `/export` | Export chat as Markdown |
| `/html` | Export chat as a standalone HTML page |
| `/pin` | Pin or unpin this chat in the sidebar |
| `/persona` | Choose a persona for the model |
| `/saved` | Open your bookmarks |
| `/clear` | Clear every message in this chat |
| `/focus` | Toggle focus mode |
| `/stop` | Stop generation |
| `/cloud` | Switch to cloud models |
| `/local` | Switch to local models |
| `/coffee` | Buy AraSpaceZ a coffee (optional) |
| `/help` | About and shortcuts |

Exporting a single conversation as JSON is not a slash command - use the
export action in the chat menu.

## Personas

A persona adds one role instruction on top of GO's internal system prompt.
Choose one from the persona button in the composer or with `/persona`.

| Persona | For |
| ------- | --- |
| **Default** | Balanced, direct answers. Adds nothing extra |
| **Coding mentor** | Code first, explanation after. Calls out edge cases and complexity |
| **Writer & editor** | Sharp prose, tight structure. Keeps your voice when editing |
| **Translator** | Natural, faithful translation. Idioms translated by sense, not word for word |
| **Data analyst** | Numbers, caveats, next steps. States assumptions and quantifies uncertainty |
| **Study tutor** | Teaches from first principles, checks understanding, then advances |
| **Interview coach** | Drills you one question at a time, critiques honestly, gives a model answer |
| **Brainstormer** | Many angles before any judgement. Groups the ideas and flags the best two |

The internal system prompt is never shown and cannot be edited. See
[Configuration → Internal prompts](CONFIGURATION.md#internal-prompts).

## Prompt library and enhancer

The **prompt library** (Settings → Prompts, or `/prompts`) holds reusable
prompts. Six ship with GO:

| Prompt | What it produces |
| ------ | ---------------- |
| Code review | Bugs, security and performance issues by severity, each with a fix |
| System design | An architecture covering components, data model, scaling, failure modes and cost |
| SQL expert | A query, an explanation of the plan, and an optimised version |
| Debug helper | The most likely root cause first, then the smallest fix that works |
| Study plan | A day-by-day plan with daily goals, practice tasks and checkpoints |
| Tight rewrite | The same text at roughly half the length, without losing a fact |

You can add your own, edit the title, description and body, and delete
entries you no longer need.

The **prompt enhancer** (the wand button in the composer) rewrites a rough
prompt into a clear, specific, complete one using the model you have selected.
The result replaces the composer text so you can read it before sending.

## Command palette

`Ctrl`/`Cmd` + `K` opens the command palette. It searches every action GO
offers - navigation, modes, exports, settings, provider switching - and runs the
one you pick. Typing filters the list as you go; `↑` and `↓` move, `Enter`
runs, `Esc` closes.

## Focus mode

`Ctrl`/`Cmd` + `Shift` + `X`, or the expand button in the top bar, hides the
sidebar and the top bar so only the conversation is left. Press the same
shortcut again to bring the interface back.

## Voice

- **Voice input.** The microphone button starts dictation through the browser's
  `SpeechRecognition` API. Recognised text is inserted into the composer.
  Recognition support varies by browser; Chrome and Edge have the widest
  support. The button can be hidden in Settings → Generation.
- **Read aloud.** `/read` reads the last answer aloud using
  `speechSynthesis`. The rate is adjustable between 0.5 and 2 in
  Settings → Generation. Code blocks are skipped rather than read character by
  character.

## GO RACE

GO RACE runs one prompt on several models in parallel and then helps you pick
the answer worth keeping.

| Element | Behaviour |
| ------- | --------- |
| **Lanes** | One lane per model, each streaming its own answer side by side |
| **Live leaderboard** | The lanes are ranked as they produce tokens, with per-lane token counts and speed |
| **Judge scorecard** | A model scores every lane from 0 to 10 on four criteria: accuracy, completeness, clarity and instruction-following, and picks a single winner |
| **Compare** | Two lanes can be compared side by side with a line-level diff that marks added, removed and changed lines |
| **GO Consensus** | All the answers are merged into one synthesised answer that keeps every correct detail and drops the repetition |
| **Presets** | **Duel** (2 models), **Panel** (4), **Council** (6). Each loads a model list into the race settings |
| **Lane timeout** | A lane that takes longer than `race.timeoutSec` is cut off, so one slow model cannot stall the race. `0` disables the timeout |
| **Auto-adopt** | After the race, GO can adopt an answer automatically: the judge's winner, the fastest, the longest, or nothing at all |
| **Export** | The whole race - every lane, the scorecard and the timings - can be exported |

The race model list lives in Settings → GO RACE. Two to five models give the
most readable result.

## Image generation

Switch the composer to image mode and describe what you want. Choose a model
and an aspect ratio (`auto`, `1:1`, `16:9`, `9:16`, `4:3`, `3:4`, `3:2`,
`2:3`) and send.

Image generation always runs on OpenRouter, whichever provider is active for
chat, as long as an OpenRouter key is saved. If no OpenRouter key is present,
GO points you to **Sign in with OpenRouter**. If the active source is **Local
models**, GO asks you to switch the source to **Cloud models** first.

The model list is fetched live from OpenRouter and cached for 24 hours, with a
static fallback list so the picker still works offline. The refresh button
fetches it again. Generated images are re-encoded to WebP or JPEG before being
stored in the conversation, so a long chat does not exhaust the browser's
storage quota.

## Video generation

Switch the composer to video mode, describe the shot, pick a model, an aspect
ratio (`auto`, `16:9`, `9:16`, `4:3`) and a duration of 5, 10 or 15 seconds.
Video generation runs on OpenRouter as well, with the same rules as image
generation: it needs an OpenRouter key, and it is blocked while the active
source is **Local models**. The model list is fetched live and cached the same
way as for images.

## Web search

Turn web search on and the model can use the provider's search tool when the
question depends on information it does not have or that may be out of date.
On OpenRouter this is the server-side `openrouter:web_search` tool, which GO
enables on the request when the setting is on. Sources are collected from the
response annotations and listed under the answer, and the number of searches
the model performed is recorded with the message.

Web search is a provider capability. Other providers may ignore the setting,
in which case the model answers from its own knowledge.

## Usage and cost

| Where | What |
| ----- | ---- |
| **Top bar chip** | Live token count for the current conversation. Toggle it in Settings |
| **Sidebar line** | A running total under the chat list |
| **Per message** | Prompt tokens, completion tokens, total tokens, elapsed time, time to first token, tokens per second and estimated cost |
| **Dashboard** | Settings → Usage, or `/stats` |
| **Totals** | Total tokens with the prompt/completion split, estimated spend, chat count, total generation time and average per answer, races run, and your own thumbs-up and thumbs-down counts |
| **This chat** | Answers, words, average speed and cost for the open conversation |
| **Tokens per day** | A chart of the last 14 days in this browser |
| **Model share** | Tokens burned per model |
| **Favourites** | Your favourite models, scored from your own ratings and your race picks |
| **Recent races** | The last races run in this browser, with the winning model |
| **Heaviest chats** | The conversations with the highest token usage |

The cost figures are estimates from the list prices in
`CONFIG.pricing`, computed in the browser. They are not invoices and they are
never sent anywhere. A model with no list price is shown as "cost unknown"
rather than guessed, and local models cost nothing.

## Toolbox

Settings → Toolbox, or `/toolbox`, holds a set of utilities that work with no
network at all:

| Tool | What it does |
| ---- | ------------ |
| **JSON format** | Pretty-prints a JSON document, minifies it, and reports syntax errors |
| **Base64** | Encodes and decodes Base64 text, including Unicode |
| **UUID & password** | Generates random UUID v4 values and strong random passwords of a chosen length |
| **SHA-256** | Hashes text with SHA-256, using the browser's Web Crypto implementation |
| **Case converter** | Converts between upper case, lower case, title case, snake case, camel case and reversed |
| **Lorem ipsum** | Produces placeholder paragraphs, sentences or words |
| **Live counts** | Counts words, characters, lines and approximate tokens as you type |
| **Line diff** | Compares two texts line by line and summarises what was added, removed and left unchanged |

The line diff is the same code that powers the race compare view.

## Themes

Nine themes ship with GO. Change the theme in Settings → Appearance, pick one
from the swatches in the sidebar, or cycle through them with `/theme`.

| Theme | Mode |
| ----- | ---- |
| Obsidian | Dark |
| Graphite | Dark |
| Midnight | Dark |
| Amethyst | Dark |
| Emerald | Dark |
| Sunset | Dark |
| Crimson | Dark |
| Ocean | Dark |
| Arctic | Light |

On top of the theme you can set a **custom accent colour**, which replaces the
theme's accent without touching the rest of the palette, and pick a **text
size**: Compact, Default or Large.

## Settings

The settings panel is a rail of tabs on the left and a panel on the right.

| Tab | What it holds |
| --- | ------------- |
| **Appearance** | Theme, accent override, text size, reduced motion, sound cues, response info, token HUD |
| **Connection** | Providers, API keys, server URLs, sign-in, connection test |
| **Models** | The default model for the active provider, with a live model browser and quick picks |
| **GO Race** | Race mode, judging mode, race models, presets, timeout, auto-adopt, scorecard |
| **Generation** | Temperature, max tokens, streaming, reading pace, Enter-to-send, voice, read-aloud rate |
| **Web & Image** | Web search, image model, aspect ratio, start in image mode |
| **Usage** | The dashboard described above |
| **Bookmarks** | The saved messages |
| **Prompts** | The prompt library and the personas |
| **Toolbox** | The offline utilities |
| **Data** | Export all, import a backup, delete all chats, factory reset |
| **About** | Version, the privacy summary and the keyboard shortcut list |

## Export

| Format | What you get |
| ------ | ------------ |
| **Markdown** (`/export`) | The conversation as a `.md` file, with the model and provider noted at the top |
| **JSON** (chat menu) | The conversation as structured JSON, suitable for processing |
| **Standalone HTML** (`/html`) | A single `.html` file with the conversation rendered, including the styles. It opens in any browser and needs no network access |
| **Full backup** (Settings → Data) | Every setting and every conversation as JSON, for restoring on another machine |

A Markdown, JSON-conversation or standalone-HTML export does not contain your
API keys. The full backup does - it includes the whole settings object, and
the settings object holds the keys. GO warns about this above the export
button. Treat a backup the way you would treat a password file. See
[Privacy](PRIVACY.md#api-key-handling).

## Providers

| Provider | How to connect |
| -------- | -------------- |
| **OpenRouter** | Sign in with OAuth 2.0 and PKCE from Settings → Connection, or paste an API key. Sign-in opens a popup, exchanges the one-time code for an API key, stores it in this browser and switches to OpenRouter. On `file://` you paste the one-time code instead |
| **Yomi API** | Sign in from Settings → Connection, or paste a key from console.yomiapi.com. GO verifies the key, fetches the live model list and selects the first model |
| **SiliconFlow** | Sign in from Settings → Connection, or paste a key from cloud.siliconflow.cn. GO verifies the key, fetches the live model list and selects the first model |
| **Local** | Point GO at an OpenAI-compatible server on your own machine - Ollama, LM Studio, vLLM or llama.cpp. Local servers usually need no key |

Every provider is OpenAI-compatible at the API level, so switching provider is
mostly switching a base URL. See [Local models](LOCAL_MODELS.md) for the local
setup, including the CORS configuration that is the usual cause of a failed
connection.

## Keyboard

Every shortcut is listed in [Keyboard shortcuts](KEYBOARD.md). The most useful
ones:

| Keys | Action |
| ---- | ------ |
| `Ctrl`/`Cmd` + `K` | Command palette |
| `Ctrl`/`Cmd` + `N` | New chat |
| `Ctrl`/`Cmd` + `,` | Settings |
| `Ctrl`/`Cmd` + `F` | Search conversations |
| `Ctrl`/`Cmd` + `Shift` + `F` | Find in the current conversation |
| `Ctrl`/`Cmd` + `Shift` + `X` | Focus mode |

## Easter egg

The Konami code - `↑` `↑` `↓` `↓` `←` `→` `←` `→` `B` `A` - unlocks a banner
somewhere in the interface. It is harmless.

## What is stored locally

Everything GO knows lives in your browser's `localStorage`:

| Key | Contents |
| --- | -------- |
| `araspacz.go.settings.v1` | Settings, including API keys |
| `araspacz.go.chats.v1` | Every conversation, with attachments and statistics |
| `araspacz.go.drafts.v1` | Unsent composer text, per conversation |
| `araspacz.go.imagemodels.v1` | Cached image model list |
| `araspacz.go.videomodels.v1` | Cached video model list |

Nothing is sent to AraSpaceZ. There is no telemetry, no analytics, no account
and no cookie. The full details, including how to verify the claims in
DevTools, are in [Privacy](PRIVACY.md).
