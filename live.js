const live = (() => {
  const permissionOptions = {langs: ['en-US'], processLocally: true};
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const info = {online: false, configured: false, deployment: '', transcription: false, setupIssues: []};
  const diagnostics = {azure: 'Ready to test', speech: '', checking: false};
  let sharing, video, preview = '', request, mic, recognizer, listening;
  let wake = false, calling = false, pressed = false, phase = '';
  let generation = 0;
  let notice = '';

  const running = id => id === generation;
  const cancelled = () => new DOMException('Cancelled', 'AbortError');

  function update(next, message = '') {
    phase = next;
    notice = message;
    if (message) state.expanded = true;
    render();
  }

  async function initialize() {
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      const response = await fetch('/api/status');
      if (!response.ok) return;
      Object.assign(info, await response.json(), {online: true});
      render();
    } catch {}
  }

  async function post(path, body, type, signal) {
    const response = await fetch(path, {
      method: 'POST', body, signal,
      headers: {'Content-Type': type, 'X-Parallax': 'request'}
    });
    const result = await response.json().catch(() => {
      throw new Error('The local Parallax server returned an unexpected response. Relaunch the app.');
    });
    if (!response.ok) throw new Error(result.error || 'The request failed.');
    return result;
  }

  async function checkConnection() {
    if (diagnostics.checking) return;
    diagnostics.checking = true;
    diagnostics.azure = 'Checking Azure…';
    render();
    try {
      const result = await post('/api/check', '{}', 'application/json', AbortSignal.timeout(35000));
      diagnostics.azure = result.deployment + ' answered the test request.';
    } catch (error) {
      diagnostics.azure = error.name === 'TimeoutError' ? 'The connection check timed out.' : error.message;
    } finally {
      diagnostics.checking = false;
      render();
    }
  }

  async function checkSpeech() {
    try {
      await prepareLocal(false);
      diagnostics.speech = 'On-device English speech is available.';
    } catch (error) {
      diagnostics.speech = error.message;
    }
    render();
  }

  function releaseScreen() {
    sharing?.getTracks().forEach(track => track.stop());
    if (video) video.srcObject = null;
    sharing = video = undefined;
    preview = '';
  }

  async function toggleScreen() {
    if (sharing) {
      releaseScreen();
      render();
      return;
    }
    const id = generation;
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Open the local app in a browser that supports screen sharing.');
      const stream = await navigator.mediaDevices.getDisplayMedia({video: true, audio: false});
      if (!running(id) || sharing) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      sharing = stream;
      video = document.createElement('video');
      video.muted = true;
      video.srcObject = stream;
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        if (sharing !== stream) return;
        releaseScreen();
        render();
      });
      await video.play();
      if (!running(id) || sharing !== stream) return;
      preview = capture();
      update(phase);
    } catch (error) {
      if (!running(id)) return;
      releaseScreen();
      update(phase, error.name === 'NotAllowedError' ? 'Screen sharing was cancelled.' : error.message);
    }
  }

  function capture() {
    if (!video?.videoWidth || !video.videoHeight) return '';
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', .78);
  }

  function speak(answer, signal) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || signal.aborted) return Promise.resolve();
    const utterance = new SpeechSynthesisUtterance(answer.replace(/[*_`#]/g, ''));
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(item => item.localService && item.lang === 'en-US')
      || voices.find(item => item.localService && item.lang.startsWith('en'));
    if (!voice) {
      notice = 'No local English playback voice is installed. The reply is in the transcript.';
      return Promise.resolve();
    }
    utterance.voice = voice;
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timeout);
        signal.removeEventListener('abort', stop);
        resolve();
      };
      const stop = () => { speechSynthesis.cancel(); finish(); };
      const timeout = setTimeout(stop, 60000);
      utterance.onend = finish;
      utterance.onerror = finish;
      signal.addEventListener('abort', stop, {once: true});
      speechSynthesis.speak(utterance);
    });
  }

  async function ask(question, spoken = false) {
    if (request || !question.trim()) return false;
    const id = generation;
    const targetMode = state.mode;
    const current = {controller: new AbortController()};
    request = current;
    const {signal} = current.controller;
    try {
      if (!info.configured) throw new Error('Set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY, then relaunch.');
      if (sharing) {
        const image = capture();
        if (!image) throw new Error('The selected window is not ready. Try again in a moment.');
        preview = image;
      }
      const history = (state.conversations[targetMode] || []).flatMap(([user, assistant]) => [
        {role: 'user', content: user}, {role: 'assistant', content: assistant}
      ]).slice(-8);
      update('Thinking');
      const result = await post('/api/chat', JSON.stringify({question, image: sharing ? preview : '', history}), 'application/json', signal);
      if (!running(id) || signal.aborted) return false;
      (state.conversations[targetMode] ??= []).push([question, result.answer]);
      state.expanded = true;
      update(spoken ? 'Speaking' : '');
      if (spoken) await speak(result.answer, signal);
      return running(id) && !signal.aborted;
    } catch (error) {
      if (running(id) && !signal.aborted) notice = error.message;
      return false;
    } finally {
      if (request === current) request = undefined;
      if (running(id) && !signal.aborted) update('', notice);
    }
  }

  async function prepareLocal(install) {
    if (!Recognition || !('processLocally' in Recognition.prototype) || !Recognition.available) {
      throw new Error('On-device speech recognition is unavailable in this browser. Try a browser with local speech support.');
    }
    const availability = await Recognition.available(permissionOptions);
    if (availability === 'available') return;
    if (!install || availability === 'unavailable' || !Recognition.install ||
        !await Recognition.install(permissionOptions)) {
      throw new Error('Set up the English on-device speech pack with Enable local speech.');
    }
  }

  function localListen({keyword = false, hold = false} = {}) {
    return new Promise((resolve, reject) => {
      const engine = new Recognition();
      recognizer = engine;
      let result = '';
      let failure;
      let heardKeyword = false;
      engine.lang = 'en-US';
      engine.processLocally = true;
      engine.continuous = keyword || hold;
      const timeout = setTimeout(() => engine.stop(), keyword ? 60000 : 20000);
      const finish = () => {
        clearTimeout(timeout);
        if (recognizer === engine) recognizer = undefined;
        if (failure) reject(failure);
        else resolve(result.trim());
      };
      engine.onstart = () => {
        if (hold && !pressed) engine.stop();
      };
      engine.onresult = event => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const phrase = event.results[i][0].transcript.trim();
          if (!keyword) {
            result += phrase + ' ';
            continue;
          }
          const match = phrase.match(/\bhey[\s,]+parallax\b/i);
          if (!match || heardKeyword) continue;
          heardKeyword = true;
          result = 'wake:' + phrase.slice(match.index + match[0].length).replace(/^[\s,.!?]+/, '');
          engine.stop();
        }
      };
      engine.onerror = event => {
        if (!['aborted', 'no-speech'].includes(event.error)) {
          failure = new Error('Local speech recognition failed: ' + event.error + '.');
        }
      };
      engine.onend = finish;
      try { engine.start(); } catch (error) {
        failure = error;
        finish();
      }
    });
  }

  async function record(id, hold) {
    const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
    if (!running(id) || (hold && !pressed)) {
      stream.getTracks().forEach(track => track.stop());
      throw cancelled();
    }
    mic = stream;
    let audioContext;
    let interval;
    let timeout;
    let release;
    let detectedSpeech = hold;
    try {
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      const audio = await new Promise((resolve, reject) => {
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onerror = () => reject(new Error('The microphone recording failed.'));
        recorder.onstop = () => resolve(new Blob(chunks, {type: recorder.mimeType}));
        release = () => { if (recorder.state === 'recording') recorder.stop(); };
        listening = release;
        recorder.start();
        timeout = setTimeout(release, 15000);
        if (hold) return;
        audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        audioContext.createMediaStreamSource(stream).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        let lastSound = performance.now();
        interval = setInterval(() => {
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
          if (rms > .018) {
            detectedSpeech = true;
            lastSound = performance.now();
          }
          if (detectedSpeech && performance.now() - lastSound > 850) release();
          if (!detectedSpeech && performance.now() - lastSound > 8000) release();
        }, 75);
      });
      if (!running(id)) throw cancelled();
      if (!audio.size || !detectedSpeech) return '';
      const current = {controller: new AbortController()};
      request = current;
      update('Transcribing');
      try {
        return (await post('/api/transcribe', audio, audio.type, current.controller.signal)).text;
      } finally {
        if (request === current) request = undefined;
      }
    } finally {
      release?.();
      clearInterval(interval);
      clearTimeout(timeout);
      if (listening === release) listening = undefined;
      if (mic === stream) mic = undefined;
      stream.getTracks().forEach(track => track.stop());
      audioContext?.close().catch(() => {});
    }
  }

  async function voiceTurn(id, hold = false) {
    if (!info.transcription) await prepareLocal(false);
    if (!running(id) || (hold && !pressed)) return;
    update('Listening');
    const question = info.transcription ? await record(id, hold) : await localListen({hold});
    if (!running(id) || !question) return;
    if (!await ask(question, true) && running(id)) throw new Error(notice || 'The voice request did not finish.');
  }

  function stop({screen = false, keepWake = false} = {}) {
    generation++;
    pressed = calling = false;
    if (!keepWake) wake = false;
    request?.controller.abort();
    request = undefined;
    listening?.();
    try { recognizer?.abort(); } catch {}
    mic?.getTracks().forEach(track => track.stop());
    window.speechSynthesis?.cancel();
    if (screen) releaseScreen();
    phase = notice = '';
  }

  async function wakeLoop(id) {
    try {
      await prepareLocal(false);
      while (running(id) && wake) {
        update('Wake word on');
        const heard = await localListen({keyword: true});
        if (!running(id) || !wake) return;
        if (heard.startsWith('wake:')) {
          const question = heard.slice(5);
          if (question && !await ask(question, true) && running(id)) throw new Error(notice || 'The voice request did not finish.');
          if (!question) await voiceTurn(id);
        }
        if (running(id)) await new Promise(resolve => setTimeout(resolve, 250));
      }
    } catch (error) {
      if (running(id)) {
        wake = false;
        update('', error.message);
      }
    }
  }

  function toggleWake() {
    if (wake) { stop(); render(); return; }
    if (!info.configured) { update('', 'Connect Azure before enabling the wake word.'); return; }
    stop();
    wake = true;
    update('Starting wake word');
    void wakeLoop(generation);
  }

  async function toggleCall() {
    if (calling) {
      const resumeWake = wake;
      stop({keepWake: true});
      if (resumeWake) void wakeLoop(generation);
      else render();
      return;
    }
    if (!info.configured) { update('', 'Connect Azure before starting a call.'); return; }
    stop({keepWake: true});
    calling = true;
    update('Starting call');
    const id = generation;
    try {
      while (running(id) && calling) {
        await voiceTurn(id);
        if (running(id)) await new Promise(resolve => setTimeout(resolve, 250));
      }
    } catch (error) {
      if (running(id)) {
        calling = false;
        wake = false;
        update('', error.message);
      }
    }
  }

  async function holdStart() {
    if (pressed || (phase && phase !== 'Wake word on')) return;
    if (!info.configured) { update('', 'Connect Azure before recording a request.'); return; }
    stop({keepWake: true});
    pressed = true;
    const id = generation;
    try {
      await voiceTurn(id, true);
    } catch (error) {
      if (running(id) && error.name !== 'AbortError') notice = error.message;
    } finally {
      if (running(id)) {
        pressed = false;
        if (wake) void wakeLoop(id);
        else update('', notice);
      }
    }
  }

  function holdEnd() {
    if (!pressed) return;
    pressed = false;
    listening?.();
    if (recognizer) {
      try { recognizer.stop(); } catch {}
    }
  }

  async function installSpeech() {
    try {
      await prepareLocal(true);
      update(phase, 'English on-device speech is ready.');
    } catch (error) { update(phase, error.message); }
  }

  window.addEventListener('pagehide', () => stop({screen: true}));
  return {
    info, diagnostics, initialize, ask, toggleScreen, toggleWake, toggleCall, holdStart, holdEnd, stop, installSpeech, checkConnection, checkSpeech,
    get phase() { return phase; },
    get notice() { return notice; },
    get sharing() { return Boolean(sharing); },
    get preview() { return preview; },
    get calling() { return calling; },
    get wake() { return wake; }
  };
})();
