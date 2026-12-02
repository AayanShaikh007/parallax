import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { createContext, runInContext } from 'node:vm';

const code = await readFile(new URL('../live.js', import.meta.url), 'utf8');

async function controller(reply) {
  const engines = [];
  class Recognition {
    static async available() { return 'available'; }
    start() { engines.push(this); }
    stop() { this.onend(); }
    abort() { this.onend(); }
    say(phrase) {
      this.onresult({resultIndex: 0, results: [[{transcript: phrase}]]});
      this.stop();
    }
  }
  Recognition.prototype.processLocally = false;
  const context = createContext({
    AbortController, AbortSignal, DOMException, setTimeout, clearTimeout,
    render() {}, location: {protocol: 'http:'},
    window: {SpeechRecognition: Recognition, addEventListener() {}},
    fetch: async (route, options) => route === '/api/status'
      ? Response.json({configured: true, deployment: 'test', transcription: false})
      : reply(route, options)
  });
  runInContext('const state = {mode:"Gaming", expanded:false, conversations:{}};', context);
  runInContext(code, context);
  const run = expression => runInContext(expression, context);
  await run('live.initialize()');
  return {engines, run};
}

test('a failed model reply stops call mode instead of recording another turn', async () => {
  const {engines, run} = await controller(() => Response.json({error: 'Rate limited'}, {status: 429}));
  const call = run('live.toggleCall()');
  await nextTurn();
  engines[0].say('Hello');
  await call;
  assert.equal(run('live.calling'), false);
  assert.equal(run('live.notice'), 'Rate limited');
  assert.equal(engines.length, 1);
});

test('stopping activity aborts a pending request and discards a late reply', async () => {
  let finish;
  let signal;
  const {run} = await controller((_route, options) => {
    signal = options.signal;
    return new Promise(resolve => { finish = resolve; });
  });
  const question = run('live.ask("Hello")');
  await nextTurn();
  run('live.stop()');
  assert.equal(signal.aborted, true);
  finish(Response.json({answer: 'Late reply'}));
  assert.equal(await question, false);
  assert.equal(run('Object.keys(state.conversations).length'), 0);
  assert.equal(run('live.phase'), '');
});
