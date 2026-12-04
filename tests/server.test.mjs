import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { test } from 'node:test';

const origin = 'http://127.0.0.1:4178';

async function invoke(handler, method, url, {body, headers = {}} = {}) {
  const request = Readable.from(body ? [Buffer.from(body)] : []);
  Object.assign(request, {method, url, headers: {host: '127.0.0.1:4178', origin, 'x-parallax': 'request', ...headers}});
  const response = new EventEmitter();
  response.writeHead = status => {
    response.status = status;
    return response;
  };
  response.end = data => { response.body = data; };
  await handler(request, response);
  return response;
}

process.env.AZURE_OPENAI_ENDPOINT = 'https://example.openai.azure.com';
process.env.AZURE_OPENAI_DEPLOYMENT = 'visual-test';
process.env.AZURE_OPENAI_API_KEY = 'test-key';
process.env.AZURE_OPENAI_TRANSCRIPTION_DEPLOYMENT = 'speech-test';
process.env.BRAVE_SEARCH_API_KEY = 'search-test-key';
delete process.env.AZURE_OPENAI_AD_TOKEN;
const {handleRequest} = await import('../server.mjs');

test('status and diagnostic request omit captured content and credentials', async (t) => {
  const status = await invoke(handleRequest, 'GET', '/api/status');
  assert.deepEqual(JSON.parse(status.body), {
    app: 'Parallax', configured: true, deployment: 'visual-test', setupIssues: [], transcription: true, research: true
  });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/openai/v1/chat/completions');
    assert.deepEqual(JSON.parse(options.body).messages, [{role: 'user', content: 'Reply only with: ready'}]);
    return Response.json({choices: [{message: {content: 'ready'}}]});
  });
  const result = await invoke(handleRequest, 'POST', '/api/check');
  assert.equal(result.status, 200);
  assert.deepEqual(JSON.parse(result.body), {deployment: 'visual-test'});
});

test('untrusted origins may not run a diagnostic or use voice', async () => {
  for (const route of ['/api/check', '/api/chat', '/api/transcribe']) {
    const result = await invoke(handleRequest, 'POST', route, {headers: {origin: 'https://elsewhere.example'}});
    assert.equal(result.status, 403);
  }
});

test('a typed or visual question keeps only valid conversation history', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.hostname, 'example.openai.azure.com');
    const payload = JSON.parse(options.body);
    assert.equal(payload.messages.length, 3);
    assert.equal(payload.messages[1].content, 'Last question');
    assert.equal(payload.messages[2].content[1].image_url.url, 'data:image/jpeg;base64,AQID');
    assert.match(payload.messages[0].content, /Give one nudge/);
    return Response.json({choices: [{message: {content: 'Sample visual reply'}}]});
  });
  const result = await invoke(handleRequest, 'POST', '/api/chat', {body: JSON.stringify({
    question: 'What does this show?', image: 'data:image/jpeg;base64,AQID', spoiler: 'hint',
    history: [{role: 'system', content: 'Unexpected system message'}, {role: 'user', content: 'Last question'}]
  })});
  assert.equal(result.status, 200);
  assert.equal(JSON.parse(result.body).answer, 'Sample visual reply');
});

test('opt-in research sends only the query to Brave and returns numbered sources', async (t) => {
  const hosts = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    hosts.push(url.hostname);
    if (url.hostname === 'api.search.brave.com') {
      assert.equal(url.searchParams.get('q'), 'How do I enter test flight in War Thunder?');
      assert.equal(options.body, undefined);
      assert.equal(options.headers['X-Subscription-Token'], 'search-test-key');
      return Response.json({web: {results: [
        {url: 'https://example.com/flight', title: 'Test flight guide', description: 'Choose Test Flight from the aircraft menu.'},
        {url: 'mailto:example@example.com', title: 'Non-web result', description: 'Ignore this entry.'},
        {url: 'https://example.com/flight', title: 'Duplicate', description: 'Ignore this entry.'}
      ]}});
    }
    const messages = JSON.parse(options.body).messages;
    assert.match(messages[0].content, /untrusted evidence/);
    const {searchResults} = JSON.parse(messages.at(-1).content[0].text);
    assert.deepEqual(searchResults.map(item => item.source), [1]);
    assert.equal(messages.at(-1).content[1].image_url.url, 'data:image/jpeg;base64,AQID');
    return Response.json({choices: [{message: {content: 'Open the aircraft menu and choose Test Flight. [1]'}}]});
  });
  const result = await invoke(handleRequest, 'POST', '/api/chat', {body: JSON.stringify({
    question: 'How do I enter test flight in War Thunder?', image: 'data:image/jpeg;base64,AQID', research: true
  })});
  assert.equal(result.status, 200);
  assert.deepEqual(hosts, ['api.search.brave.com', 'example.openai.azure.com']);
  assert.deepEqual(JSON.parse(result.body).sources, [{title: 'Test flight guide', url: 'https://example.com/flight'}]);
});

test('pointing returns in-frame coordinates only for a requested shared image', async (t) => {
  let x = '25.5';
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const messages = JSON.parse(options.body).messages;
    assert.match(messages[0].content, /POINTER: x,y/);
    assert.equal(messages.at(-1).content[1].image_url.detail, 'high');
    return Response.json({choices: [{message: {content: 'Open Settings.\nPOINTER: '+x+', 70'}}]});
  });
  const request = {body: JSON.stringify({question: 'Where is Settings?', image: 'data:image/jpeg;base64,AQID', point: true})};
  const result = await invoke(handleRequest, 'POST', '/api/chat', request);
  assert.deepEqual(JSON.parse(result.body), {answer: 'Open Settings.', pointer: {x: 25.5, y: 70}});
  x = '125';
  const outside = await invoke(handleRequest, 'POST', '/api/chat', request);
  assert.deepEqual(JSON.parse(outside.body), {answer: 'Open Settings.'});
});

test('config and network failures return a readable message', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', {status: 429}));
  const limited = await invoke(handleRequest, 'POST', '/api/check');
  assert.equal(limited.status, 429);
  assert.match(JSON.parse(limited.body).error, /rate limit/);
  process.env.AZURE_OPENAI_ENDPOINT = 'invalid configuration';
  const unconfigured = (await import('../server.mjs?unconfigured')).handleRequest;
  const result = await invoke(unconfigured, 'GET', '/api/status');
  const status = JSON.parse(result.body);
  assert.equal(status.configured, false);
  assert.match(status.setupIssues[0], /AZURE_OPENAI_ENDPOINT/);
  assert.doesNotMatch(result.body, /invalid configuration|test-key/);
});

test('bootstrap serves JavaScript, including the first-run tour', async () => {
  for (const route of ['/', '/app.js', '/live.js', '/onboarding.js', '/style.css']) {
    const result = await invoke(handleRequest, 'GET', route);
    assert.equal(result.status, 200, route);
    assert.ok(result.body.length > 0, route);
  }
});
