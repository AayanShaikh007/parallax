const live = (() => {
  const permissionOptions = {langs: ['en-US'], processLocally: true};
  const Recognition = [window.SpeechRecognition, window.webkitSpeechRecognition].find(api =>
    api?.available && 'processLocally' in api.prototype);
  const info = {online: false, configured: false, deployment: '', transcription: false, research: false, setupIssues: []};
  const diagnostics = {azure: 'Ready to test', speech: '', checking: false};
  info.desktopActions = [];
  let sharing, video, preview = '', request, mic, recognizer, listening;
  let pointer, frameRatio = 1;
  let wake = false, calling = false, pressed = false, phase = '';
  let generation = 0;
  let notice = '';
  let feedbackAudio;
  let installingSpeech = false;
  let micActive = false;

  function unlockFeedback() {
    try {
      if (!window.AudioContext) return;
      feedbackAudio ??= new window.AudioContext();
      void feedbackAudio.resume().catch(() => {});
    } catch {}
  }

  function listeningChime() {
    if (feedbackAudio?.state !== 'running') return;
    try {
      const now = feedbackAudio.currentTime;
      const tone = feedbackAudio.createOscillator();
      const volume = feedbackAudio.createGain();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(600, now);
      tone.frequency.setValueAtTime(810, now + .055);
      volume.gain.setValueAtTime(.001, now);
      volume.gain.exponentialRampToValueAtTime(.045, now + .014);
      volume.gain.exponentialRampToValueAtTime(.001, now + .14);
      tone.connect(volume).connect(feedbackAudio.destination);
      tone.start(now);
      tone.stop(now + .15);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
    } catch {}
  }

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

  function runDesktopAction(id) {
    return post('/api/desktop-action', JSON.stringify({id, approved: true}), 'application/json', AbortSignal.timeout(10000));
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
    pointer = undefined;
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
    frameRatio = canvas.width / canvas.height;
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

  async function ask(question, spoken = false, point = false) {
    if (request || !question.trim()) return false;
    const id = generation;
    const targetMode = state.mode;
    const source = sharing;
    const current = {controller: new AbortController()};
    request = current;
    const {signal} = current.controller;
    try {
      if (!info.configured) throw new Error('Set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY, then relaunch.');
      pointer = undefined;
      if (sharing) {
        const image = capture();
        if (!image) throw new Error('The selected window is not ready. Try again in a moment.');
        preview = image;
      }
      const history = (state.conversations[targetMode] || []).flatMap(([user, assistant]) => [
        {role: 'user', content: user}, {role: 'assistant', content: assistant}
      ]).slice(-8);
      const research = info.research && state.prefs['Web research'] === 'on';
      const spoiler = targetMode === 'Gaming' ? state.prefs['Spoiler level'] || 'hint' : undefined;
      update(research ? 'Researching' : 'Thinking');
      const result = await post('/api/chat', JSON.stringify({question, image: sharing ? preview : '', history, research, spoiler, point}), 'application/json', signal);
      if (!running(id) || signal.aborted) return false;
      if (point && source && source === sharing && result.pointer) {
        const {x, y} = result.pointer;
        if ([x, y].every(value => Number.isFinite(value) && value >= 0 && value <= 100)) pointer = {x, y};
      }
      (state.conversations[targetMode] ??= []).push([question, result.answer, result.sources, result.action]);
      state.expanded = true;
      update(spoken ? 'Speaking' : '', point && source === sharing && !pointer ? 'No clear location found in the shared frame.' : '');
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
    if (!Recognition) {
      throw new Error('This browser doesn’t support on-device speech. Open http://127.0.0.1:4178 in Google Chrome and choose Enable local speech.');
    }
    const availability = await Recognition.available(permissionOptions);
    if (availability === 'available') return;
    if (availability === 'unavailable' || !Recognition.install) {
      throw new Error('This browser can’t install English on-device speech. Try Google Chrome at http://127.0.0.1:4178.');
    }
    if (!install) {
      throw new Error(availability === 'downloading'
        ? 'The English speech pack is downloading. Wait for setup to finish, then try voice again.'
        : 'English speech isn’t installed yet. Select Enable local speech below, then try voice again.');
    }
    if (!await Recognition.install(permissionOptions)) {
      throw new Error('The English speech download failed. Check your internet connection or try Google Chrome, then select Enable local speech again.');
    }
  }

  function localListen(id, {keyword = false, hold = false, cue = true} = {}) {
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
        if (recognizer === engine) {
          recognizer = undefined;
          micActive = false;
          if (running(id)) render();
        }
        if (failure) reject(failure);
        else resolve(result.trim());
      };
      engine.onstart = () => {
        if (!running(id) || (hold && !pressed)) engine.abort();
      };
      engine.onaudiostart = () => {
        if (!running(id) || (hold && !pressed)) return;
        micActive = true;
        update(keyword ? 'Listening for wake word' : 'Listening');
        if (cue) listeningChime();
      };
      engine.onaudioend = () => {
        if (!running(id) || recognizer !== engine) return;
        micActive = false;
        render();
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
          const messages = {
            'not-allowed': 'Microphone access was blocked. Allow Microphone for this site in your browser, then try again.',
            'audio-capture': 'No microphone was available. Check your Windows input device, then try again.',
            'service-not-allowed': 'On-device speech couldn’t start. Select Enable local speech and retry, or open Parallax in Google Chrome.'
          };
          failure = new Error(messages[event.error] || 'Local speech recognition failed: ' + event.error + '.');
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
        recorder.onstart = () => {
          if (!running(id) || (hold && !pressed)) return;
          micActive = true;
          update('Listening');
          listeningChime();
        };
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
      stream.getTracks().forEach(track => track.stop());
      if (mic === stream) mic = undefined;
      if (!running(id)) throw cancelled();
      micActive = false;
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
      if (mic === stream) {
        mic = undefined;
        if (running(id)) micActive = false;
      }
      stream.getTracks().forEach(track => track.stop());
      audioContext?.close().catch(() => {});
    }
  }

  async function voiceTurn(id, hold = false) {
    if (!info.transcription) await prepareLocal(false);
    if (!running(id) || (hold && !pressed)) return;
    update('Opening microphone');
    const question = info.transcription ? await record(id, hold) : await localListen(id, {hold});
    if (!running(id) || !question) return;
    if (!await ask(question, true) && running(id)) throw new Error(notice || 'The voice request did not finish.');
  }

  function stop({screen = false, keepWake = false} = {}) {
    generation++;
    pointer = undefined;
    micActive = false;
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
      let cue = true;
      while (running(id) && wake) {
        const heard = await localListen(id, {keyword: true, cue});
        cue = false;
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
    unlockFeedback();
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
    unlockFeedback();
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
    if (pressed || (phase && phase !== 'Listening for wake word')) return;
    if (!info.configured) { update('', 'Connect Azure before recording a request.'); return; }
    unlockFeedback();
    stop({keepWake: true});
    pressed = true;
    update('Preparing microphone');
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
    if (installingSpeech) return;
    installingSpeech = true;
    update(phase, 'Checking the English speech pack. If needed, the browser will download it now.');
    try {
      await prepareLocal(true);
      notice = 'English on-device speech is ready. Select Start call or Enable “Hey Parallax” to try it.';
    } catch (error) {
      notice = error.message;
    } finally {
      diagnostics.speech = notice;
      installingSpeech = false;
      update(phase, notice);
    }
  }

  window.addEventListener('pagehide', () => stop({screen: true}));
  return {
    info, diagnostics, initialize, ask, toggleScreen, toggleWake, toggleCall, holdStart, holdEnd, stop, installSpeech, checkConnection, checkSpeech, runDesktopAction,
    get phase() { return phase; },
    get notice() { return notice; },
    get installingSpeech() { return installingSpeech; },
    get micActive() { return micActive; },
    get sharing() { return Boolean(sharing); },
    get preview() { return preview; },
    get pointer() { return pointer; },
    get frameRatio() { return frameRatio; },
    get calling() { return calling; },
    get wake() { return wake; }
  };
})();
