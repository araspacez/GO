# Local models

GO can talk to a model server running on your own machine. Nothing is sent to
a provider, no key is needed, and the conversation never leaves the machine.

## Why run models locally

- **Privacy.** The prompt, the attachments and the answer never leave your
  computer. There is no third party in the loop at all.
- **Cost.** There is no per-token charge. The electricity is the only bill.
- **Offline.** With the model already downloaded, GO works with no internet
  connection.
- **Control.** You choose the exact model and the exact weights, and you can
  swap them whenever you want.

The trade-offs are honest: local models are usually smaller and slower than
the hosted frontier models, and they need hardware - a recent laptop with
unified memory can run a 7B model comfortably; a 30B or 70B model wants a
dedicated GPU with 24 GB of memory or more.

## Supported servers

GO speaks the OpenAI-compatible HTTP API, so any server that implements
`/v1/chat/completions` works. Four are supported out of the box:

| Server | Default URL | Notes |
| ------ | ----------- | ----- |
| Ollama | `http://localhost:11434/v1` | The easiest to install and to manage. The default |
| LM Studio | `http://localhost:1234/v1` | A desktop app with a built-in model browser and a GUI server toggle |
| vLLM | `http://localhost:8000/v1` | Built for throughput on NVIDIA GPUs. Fast, but a heavier setup |
| llama.cpp | `http://localhost:8080/v1` | Runs GGUF quantisations directly. The lightest option on a CPU |

The URL is editable, so a server on another machine on your network - for
example `http://192.168.1.20:11434/v1` - works as well.

## Setting up Ollama

1. **Install it.** Download the installer from <https://ollama.com/download>
   for Windows, macOS or Linux. On Linux, the install script is
   `curl -fsSL https://ollama.com/install.sh | sh`.
2. **Start the server.** Ollama runs as a background service after
   installation. To run it in the foreground instead, use `ollama serve`.
3. **Pull a model.**

   ```bash
   ollama pull llama3.2:3b
   ollama pull qwen2.5:7b
   ollama pull mistral:7b
   ```

   The pull takes a few gigabytes and happens once.
4. **Set the server URL** in **Settings → Connection** to
   `http://localhost:11434/v1`. The Ollama preset fills this in for you.
5. **Type the model name** in **Settings → Models**, for example
   `llama3.2:3b`. The name must match what `ollama list` prints.
6. **Test the connection** with the **Test connection** button in
   Settings → Connection.

## Setting up LM Studio

1. **Install it.** Download LM Studio from <https://lmstudio.ai>.
2. **Load a model.** Open the **Discover** tab, pick a model and download it,
   or use **My Models** to load one you already have.
3. **Start the server.** Open the **Developer / Local Server** tab, load a
   model, and click **Start Server**. The default port is 1234.
4. **Set the server URL** in **Settings → Connection** to
   `http://localhost:1234/v1`.
5. **Type the model name** in **Settings → Models**. Use the identifier LM
   Studio shows next to the model, not the display name.
6. **Test the connection** with the **Test connection** button.

## Setting up vLLM

1. **Install it.** vLLM needs Python and a CUDA-capable GPU:

   ```bash
   pip install vllm
   ```

2. **Start the server** with the model you want to serve:

   ```bash
   vllm serve mistralai/Mistral-7B-Instruct-v0.2 \
     --host 127.0.0.1 \
     --port 8000 \
     --cors-origins '*'
   ```

   `--cors-origins '*'` is not optional. See [CORS](#cors) below.
3. **Set the server URL** in **Settings → Connection** to
   `http://localhost:8000/v1`.
4. **Type the model name** in **Settings → Models**, exactly as vLLM reports
   it, for example `mistralai/Mistral-7B-Instruct-v0.2`.
5. **Test the connection** with the **Test connection** button.

## Setting up llama.cpp

1. **Build or download the server.** From the
   [llama.cpp repository](https://github.com/ggerganov/llama.cpp):

   ```bash
   cmake -B build
   cmake --build build --config Release
   ```

2. **Start the server** with a GGUF model:

   ```bash
   ./build/bin/llama-server \
     -m models/model.Q4_K_M.gguf \
     --host 127.0.0.1 \
     --port 8080 \
     --cors-origins '*'
   ```

3. **Set the server URL** in **Settings → Connection** to
   `http://localhost:8080/v1`.
4. **Type the model name** in **Settings → Models**. With llama.cpp the model
   name is usually anything consistent - `local` is fine.
5. **Test the connection** with the **Test connection** button.

## CORS

**This is the single most common reason a local server does not work with GO.**
The browser refuses the request before it reaches the model server.

When GO calls `http://localhost:11434/v1/chat/completions` from a page served
on another origin, the browser attaches an `Origin` header to the request. The
server has to answer with an `Access-Control-Allow-Origin` header that permits
that origin. If it does not, the browser cancels the request and the console
reports a CORS error. The model server is fine; the browser simply refuses to
talk to it.

GO itself cannot work around this. The header has to come from the server.

### Ollama

```powershell

$env:OLLAMA_ORIGINS="*"; ollama serve
```

```bash

OLLAMA_ORIGINS="*" ollama serve
```

Set the variable in the environment before the Ollama service starts. On
Windows, if Ollama runs as a background service, stop it first, set the
variable in a terminal, and start it from that terminal.

### LM Studio

Open **Developer → Local Server → Settings** and enable **CORS**. LM Studio
ships with the option off.

### vLLM

```bash
vllm serve <model> --cors-origins '*'
```

### llama.cpp

```bash
./llama-server -m model.gguf --cors-origins '*'
```

### Reading the error

Click **Test connection** in Settings → Connection and watch the browser
console (`F12` → Console):

| Console message | Meaning |
| --------------- | ------- |
| `Access to fetch at 'http://localhost:11434/v1/models' from origin 'null' has been blocked by CORS policy` | The server is not sending the CORS header. Enable it as shown above |
| `Failed to fetch` | The server is not running, the port is wrong, or the CORS header is missing |
| `ECONNREFUSED` | Nothing is listening on that port. Check the port the server actually started on |
| `404` on `/v1/models` | The base URL is missing or has an extra path segment. It must end in `/v1` |

Note the `from origin 'null'` in the message: that is what the browser calls
the `file://` origin. It is the reason running GO from `file://` against a
local server needs the widest CORS allowance.

## API keys

A local server usually needs no API key. Leave the key field empty.

Ollama, LM Studio and llama.cpp ignore the `Authorization` header entirely.
vLLM can be started with `--api-key` if you want to protect the server, in
which case paste that value into the key field.

The key is stored in `localStorage` like any other, so treat it as a secret if
you set one.

## Performance tips

- **Start smaller.** A 3B model on a laptop is usually more pleasant to use
  than a 7B model that takes 20 seconds to produce its first token.
- **Quantise.** A `Q4_K_M` quantisation is roughly a quarter of the memory of
  the full-precision model and is close enough in quality for most work.
- **Context length costs memory.** The context window is allocated up front.
  Halving it roughly halves the KV cache, which is often the difference
  between fitting on a GPU and spilling to system memory.
- **Offload as much as possible.** In llama.cpp, more layers on the GPU means
  a higher tokens-per-second. In LM Studio, set the GPU offload in the load
  options.
- **Keep the server warm.** The first token after a model is loaded is slow;
  the rest are fast.
- **Measure the real rate.** The tokens-per-second figure in the message
  statistics is the honest measure, and it is measured in the browser.

## Troubleshooting

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `Failed to fetch` | The server is not running, or the URL or port is wrong | Start the server, check the port, and confirm the URL ends in `/v1` |
| CORS error in the console | The server does not allow the page's origin | Set the CORS option for your server as shown above, and restart it |
| `model not found` | The model name does not match what the server knows | Run `ollama list` (or the equivalent) and copy the name exactly, including the tag |
| The model list is empty | The server has no model loaded, or the fetch failed | Load a model in the server's own interface, then use the refresh button next to the model picker |
| `ECONNREFUSED` | Nothing is listening on that port | Confirm the port the server printed on startup, and make sure the firewall is not blocking it |
| The connection test passes but the first token is very slow | The model is being loaded into memory on the first request | Keep the server running between requests; the first request pays the load cost |
| The answer is empty | The server does not stream in the OpenAI format | Check the server's log for a non-OpenAI response shape, and try a different server |
| A remote machine cannot connect | The server is bound to `127.0.0.1` | Start it with `--host 0.0.0.0` and use the LAN address of the host |
