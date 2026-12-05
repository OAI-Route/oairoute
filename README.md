<p align="center">
  <img src="./assets/og-cover.png" alt="OAIRoute — One route, every model" width="100%">
</p>

<h1 align="center">OAIRoute</h1>

<p align="center"><strong>One OpenAI-compatible endpoint for every frontier model.</strong></p>

<p align="center">
  <a href="https://oairoute.com">Website</a> ·
  <a href="https://docs.oairoute.com">Docs</a> ·
  <a href="https://api.oairoute.com">Console</a> ·
  <a href="https://oairoute.com/#models">Model catalog</a>
</p>

---

OAIRoute is an API gateway for teams that use more than one model lab. Point an existing OpenAI client at `https://api.oairoute.com/v1`, change the model string, and the gateway handles protocol translation, channel selection, failover and billing.

No SDK to install. No request format to learn.

This repository is the public product overview: a machine-readable model catalog, agent instructions, and the changelog. The gateway source and provider credentials are private.

## Quick start

```bash
curl https://api.oairoute.com/v1/chat/completions \
  -H "Authorization: Bearer $OAIROUTE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-opus-5",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_OAIROUTE_KEY",
    base_url="https://api.oairoute.com/v1",   # only this changes
)

resp = client.chat.completions.create(
    model="claude-opus-5",
    messages=[{"role": "user", "content": "Hello"}],
)
print(resp.choices[0].message.content)
```

1. Create a key at [api.oairoute.com/keys](https://api.oairoute.com/keys).
2. Copy a model ID from [the catalog](https://oairoute.com/#models) or `catalog.json`.
3. Send the request with any OpenAI-compatible client.

Full walkthrough: [docs.oairoute.com/guide/quickstart](https://docs.oairoute.com/guide/quickstart).

## Protocols

One key reaches several request shapes. Use the one your client already speaks.

| Protocol | Endpoint | Use it when |
|---|---|---|
| OpenAI Chat Completions | `POST /v1/chat/completions` | you already use an OpenAI SDK |
| OpenAI Responses | `POST /v1/responses` | you want server-side tools and multi-turn state |
| Claude Messages | `POST /v1/messages` | you need top-level `system`, `tool_use` or thinking blocks |
| Gemini native | `POST /v1beta/models/{model}:generateContent` | you need native grounding, long video or audio input |
| OpenAI Images | `POST /v1/images/generations` | GPT Image generation and editing |
| OpenAI Videos | `POST /v1/videos`, then `GET /v1/tasks/{id}` | Veo and compatible video models |
| Midjourney | `POST /mj/submit/imagine`, then `GET /mj/task/{id}/fetch` | Midjourney jobs |
| Suno | `/suno/...` | music generation |
| Seedream / Seedance | `https://ark.oairoute.com/v1/...` | ByteDance image and video models, separate key |

A task submitted through a native path must be queried through the matching native path. Do not mix `/v1/tasks/{id}` with a task created at `/doubao/...` or `/mj/...`.

## Model catalog

**200+ model IDs are live.** The catalog changes weekly, so use the machine-readable list instead of hardcoding a snapshot:

- `GET https://api.oairoute.com/api/pricing` — public, no key required
- `GET https://api.oairoute.com/v1/models` — requires a key
- [`catalog.json`](./catalog.json) — a snapshot refreshed by GitHub Actions

Model IDs are exact strings. A 404 usually means the ID changed or belongs to a group your account cannot access.

## Two domains, two keys

| Domain | Covers | Key and balance |
|---|---|---|
| `https://api.oairoute.com/v1` | text, reasoning, vision, audio, most image and video models | api console |
| `https://ark.oairoute.com/v1` | Seedance, Seedream | ark console, separate |

Keys are **not** interchangeable. An api key will not work on the ark domain, and the ark balance is separate from the api balance.

## Pricing

Pay-as-you-go. Every model is shown at its **lowest available channel price**, not a single fixed rate. Channel availability and prices can change by model, region and load.

- Human-readable catalog: [oairoute.com/#models](https://oairoute.com/#models)
- Pricing API and group explanation: [docs.oairoute.com/api/model-pricing](https://docs.oairoute.com/api/model-pricing)
- The console lists every channel with its current rate.

## Integrations

| Client | Guide |
|---|---|
| Claude Code | [docs.oairoute.com/integrations/claude-code](https://docs.oairoute.com/integrations/claude-code) |
| Codex CLI | [docs.oairoute.com/integrations/codex-cli](https://docs.oairoute.com/integrations/codex-cli) |
| Cursor | [docs.oairoute.com/integrations/cursor](https://docs.oairoute.com/integrations/cursor) |
| Cline | [docs.oairoute.com/integrations/cline](https://docs.oairoute.com/integrations/cline) |
| OpenCode | [docs.oairoute.com/integrations/opencode](https://docs.oairoute.com/integrations/opencode) |
| Cherry Studio | [docs.oairoute.com/integrations/cherry-studio](https://docs.oairoute.com/integrations/cherry-studio) |
| LangChain | [docs.oairoute.com/integrations/langchain](https://docs.oairoute.com/integrations/langchain) |
| All integrations | [docs.oairoute.com/integrations/](https://docs.oairoute.com/integrations/) |

Runnable code for the common paths lives in [oairoute-examples](https://github.com/OAI-Route/oairoute-examples).

## For agents

- [`AGENTS.md`](./AGENTS.md) — how a coding agent should integrate OAIRoute
- [`llms.txt`](./llms.txt) — a compact index for retrieval
- [`catalog.json`](./catalog.json) — model IDs, refreshed automatically
- MCP server: `https://www.oairoute.com/mcp` — documentation search for Claude Code, Codex, Cursor and VS Code

## Data handling

Prompts and responses pass through the gateway to the selected upstream provider. Account, billing and privacy details are in the [privacy policy](https://www.oairoute.com/about/privacy-policy.html) and [user agreement](https://www.oairoute.com/about/user-agreement.html).

Do not send secrets, regulated data or anything you would not send to the upstream provider itself.

## FAQ

**Is OAIRoute an official provider?**
No. OAIRoute is an independent gateway. Requests are proxied to official provider endpoints. All trademarks belong to their owners.

**Do I need to change my code?**
Only `base_url` and `api_key`. The request and response shapes stay OpenAI-compatible on the default path.

**Can I stream, call tools and send images?**
Yes. SSE streaming, tool calling, vision inputs and prompt caching pass through on supported models.

**Why do I get 401 on the ark domain?**
The ark domain uses a separate key from [ark.oairoute.com](https://ark.oairoute.com). An api key will not work there.

**Why does a model ID return 404?**
The ID may have been retired or your account group may not include it. Check `GET /v1/models` or the live catalog.

**Do you offer an SLA?**
There is no public SLA. For availability or volume commitments, email support@oairoute.com.

## Links

- Website: [oairoute.com](https://oairoute.com)
- Docs: [docs.oairoute.com](https://docs.oairoute.com)
- Console: [api.oairoute.com](https://api.oairoute.com)
- Status: no public status page yet; email support@oairoute.com for incident updates
- Telegram: [@oairoute](https://t.me/oairoute)
- Email: support@oairoute.com

## License

The product documentation and catalog in this repository are copyright OAIRoute. No license is granted to use the OAIRoute name, logo or brand assets. See [LICENSE](./LICENSE).
