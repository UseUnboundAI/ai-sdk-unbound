[![Unbound AI](https://avatars.githubusercontent.com/u/369492360?s=96)](https://useunbound.ai)

# Unbound AI for the AI SDK

Use Unbound AI chat models in server-side JavaScript or TypeScript. Requires Node 22.12+ and AI SDK 7. This package uses Chat Completions for text, streaming, image inputs on vision models and function calling on models that support tools.

## Install from GitHub

```sh
npm install ai@7 zod@4 github:UseUnboundAI/ai-sdk-unbound
```

[Create a key](https://useunbound.ai/settings/api/keys) and set `UNBOUND_API_KEY` in your server environment. Never embed it in browser code.

```ts
import { generateText } from 'ai'
import { unbound } from 'unbound-ai-sdk-provider'

const { text } = await generateText({
  model: unbound('deepseek-v4-1-flash-1214-uncensored'),
  prompt: 'Write a short release note for a new search feature.',
})
console.log(text)
```

Use `streamText` with the same model for streaming. For separate server credentials, use `createUnbound({ apiKey })`.

## Choose models at runtime

```ts
import { listModels, bundledModels } from 'unbound-ai-sdk-provider'

const models = await listModels().catch(() => bundledModels)
const agentModels = models.filter(m => m.tools)
console.table(agentModels.map(m => ({ id: m.id, ...m.pricing })))
```

Each `listModels()` call reads the [public chat catalog](https://useunbound.ai/opencode/models.json) without a key. Prices are decimal USD per million tokens. The bundled list is an offline snapshot. Model IDs are strings, so new models work without reinstalling the package. Generation uses your Unbound account and may incur charges.

Run `npm test` for offline request, streaming and catalog tests.

[Model library](https://useunbound.ai/models) · [API docs](https://useunbound.ai/docs)
