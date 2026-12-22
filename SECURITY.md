# Security Policy

## Supported Versions

GO is distributed as a single static application. There is no server to patch
and no build artifact to rebuild - an update is a new copy of the repository.
Support therefore applies to the current release only.

| Version | Supported |
| ------- | --------- |
| 1.0.x (latest release) | Yes |
| < 1.0 | No |

If you are on an older copy, pull the latest commit from `main` before
reporting anything. Because GO runs from `file://` as well as from a static
host, "updating" means replacing the files you opened.

## Reporting a Vulnerability

**Use the "Report a vulnerability" button** on the
[Security tab](https://github.com/araspacez/GO/security/advisories/new) of
this repository. That opens a private advisory that only the maintainers can
see.

Do **not** open a public issue for a vulnerability. A public issue is visible
immediately and gives an attacker the same information you just described.

Please include:

- A description of the problem and the impact you expect
- The steps to reproduce it, including the provider, browser and GO version
- Any relevant code or markup, with API keys and personal data redacted
- Whether the issue exposes data that is already stored locally, or requires a
  user to be attacked (for example a page that runs in the app's origin)
- How you would like to be credited, if at all

You will get an acknowledgement within 72 hours. You do not need to provide a
fix - a clear description is enough.

## Response Timeline

| Stage | Target |
| ----- | ------ |
| Acknowledgement of the report | Within 72 hours |
| Triage and severity assessment | Within 7 days |
| Fix or mitigation plan | Agreed with the reporter during triage |
| Public advisory | After a fix is released, with credit unless anonymity is requested |

Reports that turn out to be a duplicate of a known issue still receive an
acknowledgement, and you are told where the discussion lives.

## Security Model of the App

GO is a static, client-only application. Understanding the model is important
for judging a report correctly.

- **API keys are stored in your browser's `localStorage` only.** They are never
  transmitted to AraSpaceZ, and this repository contains no server-side code
  that could receive them.
- **Requests go directly from your browser to the provider you selected.**
  GO never proxies, relays or inspects traffic. When you use OpenRouter, your
  prompt, your attachments and your key are sent to `openrouter.ai`; when you
  use a local model, they go to `localhost`.
- **The app never sees anything it did not already hold locally.** Chats,
  drafts, settings and the API keys are read from `localStorage` on load.
- **You are responsible for your own keys.** A key stored in `localStorage` is
  readable by any script running on the same origin. Do not use GO on a shared
  or public machine, and revoke any key that may have been exposed.
- **Markdown and model output are escaped before rendering.** Model output is
  never inserted into the page as raw HTML.

Because there is no backend, the classic vulnerability classes for hosted
applications - server-side request forgery against an internal network, stored
cross-site scripting on a shared origin, session hijacking - do not apply to
the repository itself. The realistic risks are in the code that runs in the
user's browser, and they are assessed as such.

## Scope

In scope:

- Cross-site scripting in GO's own code, including the Markdown renderer
- Token handling that leaks a key to a third party
- The export and backup features producing files that execute script
- The OAuth 2.0 + PKCE flow exposing an authorization code or verifier

Out of scope:

- Vulnerabilities in a provider's own API (OpenRouter, Yomi API, SiliconFlow)
- Vulnerabilities in a locally installed model server
- The security of the machine the browser runs on
- Denial of service caused by an extremely long prompt
- Reports generated only by automated scanners without a working proof of
  concept
