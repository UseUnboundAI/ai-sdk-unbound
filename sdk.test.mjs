import { generateText, streamText } from 'ai';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createUnbound, bundledModels } from './index.js';
import { fetchModels } from './feed.js';

test('Catalog lookup does not send a chat key', async () => {
  const models = await fetchModels((url, options) => {
    assert.equal(options.headers,undefined);
    assert.equal(options.credentials,'omit');
    return Response.json({schema:1, unit:'per_1m_tokens', currency:'USD', data:bundledModels});
  });
  assert.deepEqual(models,bundledModels);
  await assert.rejects(fetchModels(() => Response.json({data:[]})));
});

test('All bundled models use Chat Completions', async () => {
  const apiKey = crypto.randomUUID();
  const requests = [];
  const chat = createUnbound({apiKey, fetch:async (url, options) => {
    assert.equal(String(url), 'https://api.useunbound.ai/v1/chat/completions');
    assert.equal(new Headers(options.headers).get('authorization'), 'Bearer ' + apiKey);
    const {model, stream} = JSON.parse(options.body);
    requests.push(model);
    if (stream) {
      const event = {choices:[{index:0,delta:{content:'ok'},finish_reason:'stop'}]};
      return new Response('data: '+JSON.stringify(event)+'\n\ndata: [DONE]\n\n',
        {headers:{'content-type':'text/event-stream'}});
    }
    return Response.json({model,choices:[{index:0,message:{role:'assistant',content:'ok'},finish_reason:'stop'}]});
  }});
  for (const m of bundledModels) {
    const {text} = await generateText({model:chat(m.id), prompt:'Hello', maxRetries:0});
    assert.equal(text,'ok');
  }
  assert.deepEqual(requests,bundledModels.map(m=>m.id));
  const stream = streamText({model:chat(bundledModels[0].id), prompt:'Hello', maxRetries:0});
  assert.equal(await stream.text,'ok');
});
