import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { fetchModels } from './feed.js';
import snapshot from './models.json' with { type: 'json' };

export function createUnbound({apiKey, fetch: customFetch} = {}) {
  const client = createOpenAICompatible({
    name: 'unbound',
    baseURL: 'https://api.useunbound.ai/v1',
    includeUsage: true,
    apiKey: () => {
      const key = apiKey ?? process.env.UNBOUND_API_KEY;
      if (!key?.trim()) throw new Error('Set UNBOUND_API_KEY before calling Unbound AI.');
      return key.trim();
    },
    fetch: customFetch,
  });
  const chat = id => client.chatModel(id);
  return Object.assign(chat, {languageModel:chat, chatModel:chat});
}

export const unbound = createUnbound();
export const bundledModels = structuredClone(snapshot);
export async function listModels() {
  return fetchModels();
}
