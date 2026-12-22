# Translating GO

Every user-facing string in GO lives in one file: `assets/js/core/i18n.js`.
Adding a language means copying that file, translating its values, and
pointing `index.html` at the copy (plus setting `<html lang>`).

- [Where the strings live](#where-the-strings-live)
- [The translation API](#the-translation-api)
- [Adding a locale](#adding-a-locale)
- [Tone of voice](#tone-of-voice)
- [Worked examples](#worked-examples)
- [Checklist](#checklist)
- [Verifying a translation](#verifying-a-translation)

## Where the strings live

`assets/js/core/i18n.js` holds every string a human reads. The file is
organised as a set of named catalogues:

| Catalogue | Contents |
| --------- | -------- |
| `STRINGS` | Interface copy, keyed by a stable string id |
| `THEME_NAMES` | The display names of the nine themes, keyed by theme id |
| `PROVIDER_NAMES` | Provider display names, keyed by provider id |
| `PERSONAS` | The eight personas |
| `QUICK_PROMPTS` | The six starter prompts on the empty state |
| `PROMPT_LIBRARY` | The six starter prompt-library entries |
| `DONATE_NOTICE` | The donation paragraph |
| `SYSTEM_PROMPTS` | The four internal prompts |

`assets/js/core/config.js` holds the *structure* - the list of theme ids, the
list of provider ids, the list of prompt-library ids, and every limit and
default value. The words behind those ids are translated here.

```js
window.I18N = (function () {
  const LOCALE = 'en';

  const STRINGS = {
    'app.title': 'GO',
    'app.tagline': 'Private multi-model AI chat.',
    'app.composerPlaceholder': 'Message GO… or type / for commands',
    'app.searchChats': 'Search chats…',
    'toast.copied': 'Copied',
    'settings.appearance.textSize': 'Text size'
  };


})();
```

Keeping the catalogue content here too is deliberate. A translator should be
able to open one file, work through it from top to bottom and finish the
language, without grepping through `config.js` and `ui.js` for strings that
happen to be stored as data.

## The translation API

```js
I18N.t('app.searchChats')
I18N.t('toast.modelsLoaded', { n: 12 })
```

- The first argument is the catalogue id. It is always present in the English
  catalogue.
- The second argument is optional. Its values replace `{placeholder}` tokens in
  the string.
- If a key is missing, the key itself is returned, so an untranslated string
  is visible and easy to find rather than rendering blank.
- A placeholder with no matching parameter is left in place, so a missing
  value is obvious instead of silently disappearing.

The signature is the same in every locale: `I18N.t(key, params)`. Do not add
locale-specific parameters, and do not change the order of the arguments.

Placeholders are named, not positional:

```js

'toast.pinned': 'Pinned · {title}'


I18N.t('toast.pinned', { title: 'Budget' })
```

Keep the placeholder names identical across locales. If a translation needs a
different word order, put the placeholder where it reads best - the
interpolation does not care about position.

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

Strings that take placeholders can pass their values from markup with
`data-i18n-params`, a JSON object. For example, the aspect-ratio option in the
image bar carries `data-i18n="app.ratioLabel"` and
`data-i18n-params='{"ratio":"16:9"}'`.

A handful of strings contain markup that has to survive translation - the
composer hint with its `<kbd>` elements, for example:

```
'app.composerHint': '<kbd>Enter</kbd> send · <kbd>Shift+Enter</kbd> new line · <kbd>/</kbd> commands · <kbd>Ctrl+K</kbd> palette · <kbd>Ctrl+N</kbd> new chat · <kbd>Esc</kbd> stop'
```

Those are set with `data-i18n-html`. Keep the `<kbd>` elements and the `·`
separators in the translated string, and keep the wording around them intact.
Everything else is set as plain text and is escaped automatically - so a
translated string can never inject markup.

Two more helpers live on the module:

```js
I18N.themeName('obsidian')  
I18N.locale                  
```

## Adding a locale

A page load uses exactly one catalogue. There is no in-app language switcher:
the catalogue is chosen by the script tag in `index.html`.

1. **Copy `assets/js/core/i18n.js`** to `assets/js/core/i18n.<locale>.js` -
   for example `assets/js/core/i18n.fr.js` - and change the `LOCALE`
   constant at the top of the copy to your locale id (`fr`).
2. **Translate the values.** Leave the keys, the catalogue identifiers
   (`STRINGS`, `THEME_NAMES`, …) and the exported object shape exactly as they
   are. Translate the text inside the values. Keep `{placeholders}`, `<kbd>`
   tags and the `·` separator intact.
3. **Swap the script tag** in `index.html` so the application loads your
   catalogue instead of the English one:

   ```html
   <script src="assets/js/core/i18n.fr.js"></script>
   ```

   Keep the tag in its position (after the vendored uxiopix bundle and before
   `util.js`, `config.js` and the rest of the app scripts). Keep the original
   `i18n.js` in the repository as the English source catalogue.
4. **Set `<html lang>`** to the locale id (for example `<html lang="fr" class="dark">`),
   so that screen readers, the browser's own translation prompt and the `lang`
   attribute in exported HTML all use the right language. Exported documents
   take their `lang` from the page.
5. **Reload the page.** `CONFIG.locale` mirrors `I18N.locale`, and every
   label, theme name, provider name, persona, quick prompt, prompt-library
   entry and internal prompt is read from your catalogue.
6. **Run `node tools/check.js`.** It validates the repository, including the
   English catalogue (`assets/js/core/i18n.js`): missing and unreferenced
   keys, empty values, the script manifest in `index.html` and local links.
   While translating, keep your copy structurally identical to the English
   file so the same checks keep passing.

The locale id follows the BCP 47 pattern: `en`, `de`, `fr`, `pt-BR`, `zh-CN`.
Use the same value for `LOCALE` and `<html lang>`.

## Tone of voice

This is the part that matters most. A literal translation produces an
interface that reads like a form filled in by a machine, and it is the single
biggest reason a localisation feels worse than the original.

### Be direct and plain

Say the thing. GO's original tone is plain and factual, and the translation
should be too.

- Good: "Send"
- Bad: "Proceed to submit the message"

### Never translate literally

If a phrase has an idiomatic equivalent in the target language, use it. If it
does not, rewrite the sentence rather than bending the words.

### Keep technical terms recognisable

Terms that developers already use in English should stay recognisable, either
unchanged or with the English in parentheses on first use in a longer piece:
token, streaming, prompt, model, API key, endpoint, context window, CORS.

Do not translate a term that would be harder to search for in a bug report.

### Use the `·` separator

Compound labels use a middle dot, not a dash, a comma or a slash:

```
Bugs, security, performance · by severity
```

Keep the separator and its spacing in translations. It is part of the visual
system, not punctuation in a sentence.

### Never use emoji

The interface is SVG-only. A translation that introduces an emoji breaks the
visual consistency and looks out of place next to the icon set.

### Keep button labels short

A button should be one to three words. If a translation is much longer, find a
shorter equivalent rather than letting the button grow and break the layout.

### Prefer native phrasing

Use the wording a native speaker would use for the idea, not the wording that
maps word for word.

### Use "你" for the reader in Chinese

In Simplified Chinese, address the reader as "你". Do not use the formal "您" in
interface strings, and do not translate the English "you" into an implied
third person.

### Keep placeholders intact

Never rename, remove or reformat a `{placeholder}`. Never translate the word
inside the braces.

### Never translate inside code or identifiers

Model ids, storage keys, setting paths, CSS class names, file names and API
endpoints are copied exactly.

```
'araspacz.go.settings.v1'      →  unchanged
'openai/gpt-4o-mini'           →  unchanged
'generation.temperature'       →  unchanged
```

### Keep the tone warm, not salesy

GO is calm and matter-of-fact. It does not celebrate, it does not apologise
for existing and it does not try to be charming. A translation should keep
that register. The donation screen in particular is written to be honest and
unhurried; a translation that turns it into a plea changes the meaning of the
product.

## Worked examples

| Key | English source | Natural translation | Literal translation | Why the literal version is wrong |
| --- | -------------- | ------------------- | ------------------- | --------------------------------- |
| `app.searchChats` | `Search chats…` | `Rechercher des discussions…` | `Chercher des conversations…` | In French UIs the standard term for this field is *rechercher*, not *chercher*. *Chercher* is the verb, and using it alone reads as broken |
| `settings.gen.enterSends` | `Enter sends the message` | `Entrée envoie le message` | `L'entrée envoie le message` | *L'entrée* means "the entrance". The key name is *entrée*, with no article |
| `common.keyStoredLocally` | `Key stored in this browser only` | `Clé stockée uniquement dans ce navigateur` | `Clé stockée seulement dans ce navigateur` | Both are understandable; *uniquement* reads more like the original register than *seulement* |
| `app.stopButton` | `Stop generation (Esc)` | `Arrêter la génération (Échap)` | `Arrêter de générer (Échap)` | The noun form names the operation rather than describing the act |
| `app.composerPlaceholder` | `Message GO… or type / for commands` | `Message à GO… ou tapez / pour les commandes` | `Message à GO… ou tapez / pour des commandes` | The article *les* is used for a known, finite set of commands |
| `pl1` (library description) | `Bugs, security, performance · by severity` | `Bugs, sécurité, performance · par gravité` | `Bugs, sécurité, performance · par sévérité` | *Gravité* is the usual term for severity in French technical writing; *sévérité* is used in security ratings |
| `settings.appearance.textSize` | `Text size` | `Taille du texte` | `Taille de texte` | The definite article is needed when referring to the text as a thing |
| `toast.copied` | `Copied` | `Copié` | `Copié au presse-papiers` | The toast confirms the copy button's action; adding "to the clipboard" is not in the source and makes a one-word confirmation long |
| `hero.signIn` | `Sign in` | `Se connecter` | `Signer` | *Signer* means to sign a document, not to authenticate |
| `settings.subtitle` | `Stored locally in this browser only` | `Stocké localement dans ce navigateur uniquement` | `Stocké localement dans ce navigateur seulement` | *Uniquement* is the natural register for a short reassurance label |

In Chinese, the same rule applies:

| Key | English source | Natural translation | Literal translation | Why the literal version is wrong |
| --- | -------------- | ------------------- | ------------------- | --------------------------------- |
| `settings.gen.enterSends` | `Enter sends the message` | `回车发送消息` | `进入发送消息` | *进入* means "enter" as a verb or "entrance". *回车* is the key name |
| `common.keyStoredLocally` | `Key stored in this browser only` | `密钥只保存在此浏览器中。` | `密钥仅被存储在这个浏览器里。` | *只保存在…中* is the natural Chinese phrasing. *仅被存储* is a passive construction Chinese does not use for this |
| `app.stopButton` | `Stop generation (Esc)` | `停止生成 (Esc)` | `停止生成中 (Esc)` | The trailing *中* adds a meaning that is not there |

## Checklist

Before you open a pull request for a translation:

- [ ] Every key in the English catalogue has an entry in the new locale.
- [ ] No key was renamed, added or removed relative to English.
- [ ] Every `{placeholder}` is present, spelled identically and in a sensible
      place in the sentence.
- [ ] The number of placeholders matches the English string exactly.
- [ ] No string contains an emoji.
- [ ] Button labels are one to three words, or the shortest natural
      equivalent.
- [ ] The `·` separator is preserved where the English string uses it.
- [ ] Model ids, storage keys, setting paths and file names are unchanged.
- [ ] Theme, persona and provider names are translated where they are
      descriptive, and left in English where they are proper nouns - a
      provider's own product name is usually not translated.
- [ ] `LOCALE`, the catalogue file name and `<html lang>` all use the same
      BCP 47 locale id, and `index.html` loads the copy in the same position as
      the English `i18n.js`.
- [ ] Long strings have been checked against the width of the element they
      appear in. The longest realistic case is a settings field label and a
      tooltip.

## Verifying a translation

There is no automated check for the quality of a translation, so this part is
manual. Walk the interface once, in the new locale, and look at everything:

1. **The empty state.** Title, subtitle, the quick prompt chips and their
   descriptions.
2. **The composer.** Placeholder text, every button tooltip, the mode bars
   for image and video, and the hint line under the composer.
3. **The sidebar.** The new chat button, the search placeholder, the
   conversation actions, the usage line and the settings and donation buttons.
4. **The model picker.** Provider names, model names, the search field and
   the empty state.
5. **The message list.** The empty assistant message, the error messages, the
   per-message action tooltips, the statistics line and the copy confirmation
   toast.
6. **Every toast.** They are short and easy to mistranslate, and they are the
   first thing a user reads after an action.
7. **Every settings tab.** Appearance, Connection, Models, GO Race, Generation,
   Web & Image, Usage, Bookmarks, Prompts, Toolbox, Data and About.
8. **The slash menu.** All 29 command names and their descriptions. They are
   shown in a narrow list, so long names need to fit.
9. **The command palette.** The same commands, grouped by category.
10. **The race grid.** The lane headers, the judge scorecard, the four
    criterion names and the consensus button.
11. **The export headers.** The Markdown, JSON and standalone HTML files carry
    a title and a subtitle.
12. **Focus mode and the overlays.** The donation notice and the about screen.

Then check the two easy-to-miss cases:

- **Long strings.** Open the settings panel at a narrow window width and check
  that no label is truncated or wrapped badly.
- **A locale with longer words.** German and Finnish run longer than English.
  If a button overflows, shorten the translation rather than changing the
  layout.
