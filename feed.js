const source = 'https://useunbound.ai/opencode/models.json';

export async function fetchModels(fetcher = globalThis.fetch) {
  const result = await fetcher(source, {
    redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error('Unbound catalog unavailable');
  const feed = await result.json();
  if (feed.schema !== 1 || feed.currency !== 'USD' || feed.unit !== 'per_1m_tokens' ||
      !Array.isArray(feed.data) || !feed.data.length) throw new Error('Invalid Unbound catalog');
  const seen = new Set();
  return feed.data.map(m => {
    const price = x => typeof x === 'string' && /^\d{1,7}(\.\d{1,9})?$/.test(x);
    if (!/^[a-z0-9][a-z0-9._-]{0,159}$/.test(m.id) || typeof m.id !== 'string' ||
        seen.has(m.id) || typeof m.name !== 'string' || !m.name || m.name.length > 180 ||
        !Number.isSafeInteger(m.context_length) || !Number.isSafeInteger(m.max_output_tokens) ||
        m.max_output_tokens <= 0 || m.max_output_tokens > m.context_length ||
        !Array.isArray(m.input_modalities) || !m.input_modalities.includes('text') ||
        m.input_modalities.some(x => x !== 'image' && x !== 'text') ||
        !price(m.pricing.input) || !price(m.pricing.output) ||
        (m.pricing.cached_input !== null && !price(m.pricing.cached_input)) ||
        typeof m.tools !== 'boolean' || typeof m.streaming !== 'boolean' ||
        ![true, false, null].includes(m.reasoning)) throw new Error('Invalid Unbound model');
    seen.add(m.id);
    const {id, name, input_modalities, context_length, max_output_tokens, tools, streaming, reasoning} = m;
    const {input, output, cached_input} = m.pricing;
    return {id, name, input_modalities, context_length, max_output_tokens, tools, streaming,
      reasoning, pricing: {input, output, cached_input}};
  });
}
