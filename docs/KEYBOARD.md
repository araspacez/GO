# Keyboard shortcuts

Every shortcut works without leaving the keyboard. On macOS, `Ctrl` is `Cmd`
wherever this page says `Ctrl`.

## Shortcut table

| Keys | Action | Scope | Notes |
| ---- | ------ | ----- | ----- |
| `Ctrl` + `K` | Open the command palette | Global | Type to filter, `↑` `↓` to move, `Enter` to run |
| `Ctrl` + `N` | New chat | Global | Some browsers reserve this for a new window; GO intercepts it where it can |
| `Ctrl` + `,` | Open settings | Global | Same shortcut as "Preferences" on macOS |
| `Ctrl` + `F` | Search conversations | Global | Focuses the search field in the sidebar |
| `Ctrl` + `Shift` + `F` | Find in the current conversation | Global | Opens the find bar under the top bar |
| `Ctrl` + `Shift` + `X` | Toggle focus mode | Global | Hides the sidebar and the top bar |
| `Enter` | Send the message | Composer | Only when "Enter sends the message" is on. While the slash menu is open, accepts the highlighted command instead |
| `Shift` + `Enter` | New line | Composer | Always available |
| `Ctrl` + `Enter` | Send the message | Composer | Works whether "Enter sends the message" is on or off |
| `Esc` | Close the topmost dialog, menu or overlay | Global | Closes the palette, compare view, settings, donate dialog, model picker, chat menu, persona menu, slash menu and find bar before it stops a generation |
| `Esc` | Stop the current generation | Global | Applies while an answer is streaming and nothing is open on top |
| `Alt` + `↑` | Previous conversation | Global | Moves the selection in the sidebar |
| `Alt` + `↓` | Next conversation | Global | Moves the selection in the sidebar |
| `↑` | Navigate the slash menu up | Composer | Only while the slash menu is open |
| `↓` | Navigate the slash menu down | Composer | Only while the slash menu is open |
| `Tab` | Accept the highlighted slash suggestion | Composer | Only while the slash menu is open |
| `/` | Open the slash menu | Composer | When the composer starts with `/`, with no newline |
| `↑` `↑` `↓` `↓` `←` `→` `←` `→` `B` `A` | Easter egg | Global | The Konami code, typed anywhere |

## Customising

### What Enter does

**Settings → Generation → "Enter sends the message"** decides how the composer
behaves:

| Setting | `Enter` | `Shift` + `Enter` | `Ctrl` + `Enter` |
| ------- | ------- | ----------------- | ----------------- |
| On | Sends the message | Inserts a newline | Sends the message |
| Off | Inserts a newline | Inserts a newline | Sends the message |

Turn it off if you write multi-line prompts often and would rather press
`Ctrl` + `Enter` to send. The hint under the composer updates to match.

### Text size

**Settings → Appearance → Text size** offers three options:

| Option | Effect |
| ------ | ------ |
| Compact | Smaller base font and tighter spacing. More messages fit on screen |
| Default | The standard size |
| Large | Larger base font and more generous spacing |

The choice is stored with the rest of your settings and applied immediately.
It changes the reading size of the conversation and of the interface controls.

### Other settings worth knowing

| Setting | Location | Effect |
| ------- | -------- | ------ |
| Reading pace | Settings → Generation | Adds a delay between streamed chunks. `0` lets the network decide |
| Reduce motion | Settings → Appearance | Disables animations and transitions across the interface |
| Voice input button | Settings → Generation | Shows or hides the microphone in the composer |
| Response info under answers | Settings → Appearance | Shows or hides latency, first-token time, tokens in and out, speed, length and cost |
| Token HUD in the header | Settings → Appearance | Shows or hides the live token counter in the top bar |
| Sound cues | Settings → Appearance | Plays a soft tone when a message is sent and when an answer finishes |

## Notes

- The global shortcuts are handled at the document level, so they also work
  while a text field has focus. The composer shortcuts apply only while the
  message box is focused.
- `Esc` always closes the topmost layer first: an open dialog or overlay
  (palette, compare, settings, donate, model picker), then the chat menu, the
  persona menu, the slash menu, then the find bar. It only stops a generation
  when nothing is open.
- The browser keeps its own shortcuts. `Ctrl` + `T`, `Ctrl` + `W` and
  `Ctrl` + `L` are the browser's, and GO does not touch them.
