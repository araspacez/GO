# Privacy

GO has no server, no telemetry, no analytics, no accounts and no cookies.
Your API keys and your chat history live only in your browser's `localStorage`
and never reach AraSpaceZ.

## Summary

GO is a set of static files. When you open it, the browser downloads HTML,
CSS and JavaScript and runs them on your machine. Those files contain no
tracking code, no analytics beacon, no identifier generator and no network
call to any AraSpaceZ domain. The only network requests GO makes are the ones
you ask for: a chat completion, a model list, an image, a video, or a sign-in
exchange. Each of those goes directly from your browser to the provider that
serves it - OpenRouter, Yomi API, SiliconFlow, or a server on your own
machine. Signing out makes no network request; it only clears the stored key.
GO is never in the middle of that connection.

The only third-party code the page fetches at runtime is the Highlight.js
syntax highlighter (from cdnjs) and the Google Fonts stylesheets and font
files. uxiopix CSS is bundled inside the repository in
`assets/js/ui/uxiopix.js`, so it is served from the same origin as the
app and makes no third-party request. See
[Third-party notices](../THIRD_PARTY_NOTICES.md).

## Data flow

```
   you
    │
    │  type a prompt, attach a file, press Enter
    ▼
┌──────────────┐
│   browser    │   GO's code runs here.
│              │   Keys and chats are read from localStorage
│  ┌────────┐  │   and written back to it.
│  │  GO    │  │
│  └────────┘  │
└──────┬───────┘
       │
       │  HTTPS request:
       │    POST /v1/chat/completions
       │    Authorization: Bearer <your key>
       │    body: { model, messages, … }
       ▼
┌──────────────┐
│  provider    │   openrouter.ai
│  (your key)  │   api.yomiapi.com
│              │   api.siliconflow.cn
│              │   http://localhost:11434/v1
└──────────────┘
```

There is no arrow from the browser to AraSpaceZ. There is no relay, no proxy,
no queue and no log.

## What is stored in your browser

| Key | Contents | Purpose |
| --- | -------- | ------- |
| `araspacz.go.settings.v1` | Every setting, including your API keys, provider URLs, selected models, theme, persona and prompt library | Restores your configuration when you come back |
| `araspacz.go.chats.v1` | Every conversation: titles, messages, attachments, ratings, statistics and race results | Your history |
| `araspacz.go.drafts.v1` | Unsent composer text, keyed by conversation | Keeps half-written prompts when you switch conversations |
| `araspacz.go.imagemodels.v1` | The cached image model list and the time it was fetched | Avoids refetching the list on every visit |
| `araspacz.go.videomodels.v1` | The cached video model list and the time it was fetched | The same |

That is the complete list. There is no session cookie, no user id, no
fingerprint, no behavioural history and no crash reporting.

## What leaves your browser

Only requests you trigger, and always directly to a provider. Chat and chat
model-list requests go to the provider you selected. Image, video and their
model-list requests always go to OpenRouter.

| Request | When | What it contains |
| ------- | ---- | ---------------- |
| Chat completion | When you send a message | Your prompt, the conversation history, the system and persona instructions, your attachments, your API key, the model id and the generation settings |
| Chat model list | When you open the model picker, browse or test a provider in Settings, or sign in to Yomi API or SiliconFlow | Your API key |
| Image model list | When the image picker opens and the cached list is missing or older than 24 hours, or when you refresh it | Your OpenRouter API key |
| Video model list | When the video picker opens and the cached list is missing or older than 24 hours, or when you refresh it | Your OpenRouter API key |
| Image generation | When you generate an image | Your prompt, the model id, the aspect ratio, the resolution, your OpenRouter API key |
| Video generation | When you generate a video | Your prompt, the model id, the aspect ratio, the duration, your OpenRouter API key |
| Sign-in exchange | When you finish OpenRouter sign-in | The authorization code and the PKCE verifier |
| Sign-in page | When you click Sign in | For OpenRouter: the PKCE challenge, a state value and, over http(s), a callback URL; Yomi API and SiliconFlow: a popup to their console login page |

Signing out makes no network request: it only clears the stored key from
`localStorage`. Requests to OpenRouter also carry two attribution headers:
`HTTP-Referer` (your page's origin) and `X-Title` (`AraSpaceZ GO`).

If you use a **local** provider for chat, chat requests never leave the
machine. Image and video features are still served by OpenRouter, so using
them sends requests - and your OpenRouter key, if one is stored - to
`openrouter.ai`.

Loading the page also requests Highlight.js from `cdnjs.cloudflare.com` and
web fonts from `fonts.googleapis.com` / `fonts.gstatic.com`. Those requests
carry your IP address and user agent like any web request, but never your
prompts, keys or history. uxiopix CSS is served from the app's own origin.

Two consequences worth stating plainly:

- **Your provider sees your prompts.** Whatever you send to OpenRouter,
  Yomi API or SiliconFlow is visible to them, subject to their own privacy
  policy and retention rules. Read it before you rely on it.
- **Your provider sees your key.** It travels in the `Authorization` header on
  every request. That is how authentication works; the key goes to the party
  that needs to check it, and to nobody else.

## API key handling

- **Where it is stored.** `localStorage`, under `araspacz.go.settings.v1`, in
  plain text. There is no encryption, because there is no key to encrypt it
  with and no server to hold one.
- **How it is displayed.** Masked in the interface. The field shows dots until
  you reveal it deliberately.
- **Whether it is logged.** Never. GO does not write keys to the console, and
  CI rejects any `console.log` left in GO's own scripts (the vendored uxiopix
  bundle in `assets/js/ui/uxiopix.js` is exempt).
- **Where it is sent.** Only to the provider whose key it is, in the
  `Authorization` header.
- **In exports.** A Markdown export, a JSON export of a single conversation and
  a standalone HTML export **do not** contain your keys. The **full backup
  does** - it includes the whole settings object, and the settings object
  holds the keys.

  Treat a full backup the way you would treat a password file. Store it
  somewhere private, do not attach it to a bug report, and delete it when you
  no longer need it.

## Browser features GO uses

| Feature | Used for | When it is used |
| ------- | -------- | --------------- |
| `navigator.clipboard` | Copying message text, code blocks, wallet addresses and generated UUIDs | Only when you click a copy button |
| `SpeechRecognition` | Voice input into the composer | Only while the microphone button is active. The recognised text goes into the composer; nothing else is recorded |
| `speechSynthesis` | Reading an answer aloud | Only when you ask for it. The text is passed to the browser's speech engine |
| `storage` events | Cross-tab sync | Fires when another tab on the same origin writes to one of GO's keys |
| `crypto.subtle` | SHA-256 hashing and the PKCE challenge | Only the PKCE exchange and the toolbox hash tool |
| `canvas` | Downscaling attached images, re-encoding generated images, drawing charts | Locally, on your machine |

The microphone is only requested when you press the microphone button. If you
never use voice input, the permission prompt never appears.

## Known limitations

- **`localStorage` is per origin and per browser profile.** Your chats in
  Chrome on this computer are not visible in Firefox, not visible in a private
  window, and not visible on another computer. They are also not visible if
  you open GO from a different path - `file://` copies of the app have
  different origins per location in some browsers.
- **Clearing site data deletes everything.** "Clear cookies and site data" in
  the browser removes the chats and the keys. There is no copy anywhere else
  unless you exported one.
- **Shared machines are a risk.** Anyone who can open the browser profile can
  read the chats and the keys from DevTools. Do not use GO on a shared or
  public machine, and do not use a personal key there.
- **Browser extensions can read the storage.** Any extension with permission
  to access page storage can read the keys. Use extensions you trust.
- **Third-party code and CDNs are part of the trust boundary.** GO loads
  Highlight.js 11.9.0 from the cdnjs CDN, so its code runs with full page
  access, and it loads web fonts from Google Fonts. Those requests are what
  make syntax highlighting and the intended typography work without a build
  step; Highlight.js, Google Fonts and cdnjs are subject to their own privacy
  policies for the requests themselves. uxiopix CSS is vendored locally in
  `assets/js/ui/uxiopix.js` (MIT) and makes no third-party request; see
  [Third-party notices](../THIRD_PARTY_NOTICES.md).
- **Your provider still sees your data.** GO being local does not change what
  OpenRouter, Yomi API or SiliconFlow do with what they receive.
- **The donation addresses are public.** The BTC and TRX addresses in the
  donation screen are, by necessity, published. They are visible to anyone
  who opens the app.

## How to erase everything

1. **In GO.** Settings → Data → **Factory reset**. This clears the settings,
   the chats, the drafts and the model caches, and reloads the page.
2. **In the browser.** Open DevTools → Application → Storage → **Clear site
   data**. Or use the browser's own "Clear cookies and site data" command.
   Do this if you shared the machine, if a key was exposed, or if you simply
   want to be certain.
3. **Rotate the key.** If you think a key was exposed, revoke it at the
   provider. Clearing local storage does not revoke a key that was copied
   somewhere else.

## How to verify these claims

You do not have to take this document on trust.

### Check the network

1. Open DevTools → **Network**.
2. Reload GO and interact with it: send a message, open the model picker,
   generate an image.
3. Look at the request list.

You will see requests to the provider you selected - `openrouter.ai`,
`api.yomiapi.com`, `api.siliconflow.cn`, `localhost` - with image and video
requests always going to `openrouter.ai`, plus the Highlight.js
script from `cdnjs.cloudflare.com` and the Google Fonts files from
`fonts.googleapis.com` / `fonts.gstatic.com`. uxiopix CSS is served from the
app's own origin, so it adds no third-party request. You will **not** see a
single request to an AraSpaceZ domain, and there is no beacon, no analytics
request and no `/collect`-style endpoint anywhere in the list.

### Check the storage

1. Open DevTools → **Application** → **Local Storage**.
2. Select the origin GO is running on.
3. You will see the five keys listed in the table above, and nothing else.

### Check the code

Open `assets/js/` (excluding the vendored `assets/js/ui/uxiopix.js`
bundle, which makes no network calls) and search for `fetch(`,
`XMLHttpRequest`, `sendBeacon` or `WebSocket`. Every call site is in
`assets/js/features/providers.js` or `assets/js/features/auth.js`, and every
one of them targets a provider URL that comes from `CONFIG.providers` or the
OpenRouter sign-in endpoints.
