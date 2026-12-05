# AGENTS.md

Instructions for coding agents that help a user integrate OAIRoute.

## What this service is

OAIRoute is an OpenAI-compatible API gateway. A request goes to `https://api.oairoute.com/v1` with a bearer key. The `model` field decides which upstream provider handles it.

- Do not describe OAIRoute as an official OpenAI, Anthropic or Google product.
- Do not invent prices, rate limits, SLAs or uptime numbers. Read the live catalog and the docs.
- Do not claim a model exists until it appears in `GET /v1/models` or the public catalog.

## Connection

```text
Base URL: https://api.oairoute.com/v1
Auth:     Authorization: Bearer $OAIROUTE_API_KEY
```

For Claude Messages, the base URL is `https://api.oairoute.com` and the path is `/v1/messages`.
For Gemini native, the path is `/v1beta/models/{model}:generateContent`.

For Seedance and Seedream:

```text
Base URL: https://ark.oairoute.com/v1
Auth:     Authorization: Bearer $ARK_API_KEY
```

The two domains do not share keys or balances. Never send an api key to the ark domain or the reverse.

## Choosing a model

1. Fetch `https://api.oairoute.com/api/pricing` (public, no key).
2. Pick a `model_name` from the response.
3. Use the exact string. Model IDs change; do not hardcode a list into generated code.

If the user has a preferred lab, choose a current model from that lab. If they have no preference, ask whether they want a low-latency or a high-reasoning model before picking one.

## Writing code

- Prefer the official OpenAI SDK with `base_url` over hand-written HTTP.
- Read the key from an environment variable. Never inline a key, even in an example.
- Use `stream: true` only if the caller can consume SSE.
- Preserve the upstream `usage` object; it is the billing record.
- Handle `400`, `401`, `402` and `429` explicitly. Do not retry `401` or `402`.
- For asynchronous tasks, poll `GET /v1/tasks/{id}` only for tasks created by `POST /v1/videos`. Native paths have their own query endpoints.

## Verifying

- A successful call returns `choices[0].message.content` on the chat path.
- `GET /v1/models` is the fastest way to confirm a key works.
- If a model returns 404, check the live catalog before changing the code.

## Documentation lookup

Use the MCP server at `https://www.oairoute.com/mcp` when the client supports MCP. It exposes `list_docs`, `get_doc` and `search_docs` over the documentation site. Otherwise fetch `https://docs.oairoute.com/llms.txt` or the page's `.md` URL directly.

## Safety

Do not put customer data, keys or regulated information into an issue, a commit or a public example. Do not run load tests against production.
