const icons = {
  'help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4m.1 3h.01"/>',
  'message-square':'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'headphones':'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/>',
  aperture:'<circle cx="12" cy="12" r="10"/><path d="m14 3-5 9m12-4H11m9 10-5-9M10 21l5-9M3 16h10M4 6l5 9"/>',
  'layout-grid':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  history:'<path d="M3 12a9 9 0 1 1 2 6m-2-6V5m0 7h7m2-5v5l3 2"/>',
  activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  'gamepad-2':'<path d="M7 8h10c3 0 4 3 5 8 .5 3-2 4-4 2l-3-2H9l-3 2c-2 2-4.5 1-4-2 1-5 2-8 5-8Zm1 2v5m-2-2.5h4m5 0h.01m3-2h.01"/>',
  'code-2':'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  settings:'<circle cx="12" cy="12" r="4"/><path d="M10 2h4l1 3 3 1 3 2-1 4 1 4-3 2-3 1-1 3h-4l-1-3-3-1-3-2 1-4-1-4 3-2 3-1z"/>',
  'shield-check':'<path d="m12 22-5-3a7 7 0 0 1-3-6V5l8-3 8 3v8a7 7 0 0 1-3 6l-5 3Zm-3-9 2 2 4-4"/>',
  'rotate-ccw':'<path d="M3 12a9 9 0 1 1 2 6M3 5v7h7"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/>',
  'mic-off':'<path d="m2 2 20 20M9 9v3a3 3 0 0 0 5 2m1-3V5a3 3 0 0 0-5-2M5 10v2a7 7 0 0 0 11 6m3-8v2a7 7 0 0 1-.5 2.5M12 19v3"/>',
  scan:'<path d="M4 7V4h4m8 0h4v3m0 10v3h-4M8 20H4v-3M3 12h18"/>',
  pointer:'<path d="m5 3 15 9-7 1-3 7-5-17Z"/>',
  'panel-right':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  'chevron-right':'<path d="m9 18 6-6-6-6"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  'arrow-up':'<path d="M12 19V5m-6 6 6-6 6 6"/>',
  monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  sparkles:'<path d="m12 2 1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2ZM5 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1zm14-3 .8 2.2 2.2.8-2.2.8L19 18l-.8-2.2-2.2-.8 2.2-.8z"/>'
};

const modes = {
  Gaming:{
    symbol:'gamepad-2', app:'War Thunder', detail:'Bf 109 E-3 · Flight practice',
    question:'Hey Parallax, why do my shots keep going low?',
    reply:'Your crosshair drifts below the target just before you fire. Try a small upward correction and hold it steady through a short burst.',
    title:'Recurring aiming mistake detected',
    coach:'Your last five shots were low. Try a small upward correction before the next burst.',
    observation:'5 practice shots landed below the target.',
    steps:['Find the center reference','Raise the crosshair slightly','Hold steady before firing'],
    guide:'Bf 109 practice walkthrough',
    walkthrough:'1. Enter Test Flight.\n2. Use the same aircraft and control preset.\n3. Pick a reference point and practice one small correction at a time.',
    points:[[48,38],[51,32],[52,35]]
  },
  Coding:{
    symbol:'code-2', app:'Code editor', detail:'score.ts · Debugging practice',
    question:'Hey Parallax, why is this returning NaN?',
    reply:'Once i equals scores.length, scores[i] is undefined. Change the condition to i < scores.length to stop at the last valid index.',
    title:'Recurring indexing error detected',
    coach:'This is the third loop that reads one element past the end of its array.',
    observation:'3 loops used an inclusive upper bound.',
    steps:['Find the loop condition','Replace <= with <','Check the empty array case'],
    guide:'Array bounds walkthrough',
    walkthrough:'1. Confirm the first index is zero.\n2. Set the loop condition to i < scores.length.\n3. Try empty and one-element arrays.',
    points:[[30,35],[42,43],[55,53]]
  },
  General:{
    symbol:'layers', app:'Project notes', detail:'Interview prep · Checklist',
    question:'Hey Parallax, what should I do next?',
    reply:'Start with the demo flow. Write the opening line, show the wake-up interaction, then finish with a coaching example.',
    title:'Demo checklist needs a first step',
    coach:'Two notes mention rehearsing the demo. Start with a short opening line.',
    observation:'2 notes mention rehearsing the demo.',
    steps:['Open the demo checklist','Choose the opening line','Rehearse the first interaction'],
    guide:'Demo preparation walkthrough',
    walkthrough:'1. Introduce the player problem.\n2. Show one simulated request.\n3. Summarize the value in a sentence.',
    points:[[34,34],[43,47],[57,52]]
  }
};

const settings = [
  ['Activation & voice', [
    ['Activation preference','Choose the demo’s activation label.', ['Wake phrase','Push to talk']],
    ['Voice','Select a sample voice.', ['Quinn','Sage','Rowan']],
    ['Wake shortcut','Works while this prototype window has focus.', 'Alt + Space']
  ]],
  ['Screen awareness', [
    ['Screen capture','Preview the capture control.', true],
    ['Capture scope','Choose which context the UI would use.', ['Active application','Selected window','Entire display']],
    ['Event-triggered analysis','Preview analysis after an in-app event.', false],
    ['Screenshot sampling interval','Set a sample interval.', ['On request','2 seconds','5 seconds','10 seconds']]
  ]],
  ['Model & inference', [
    ['AI model','Choose a sample reasoning profile.', ['Balanced','Fast','Deep']],
    ['Inference location','Preview the local and cloud control.', ['Local','Cloud']]
  ]],
  ['Privacy & permissions', [
    ['Microphone permission','Simulated permission state.', false],
    ['Retain context previews','Preview the session-history preference.', false]
  ]],
  ['Coaching & appearance', [
    ['Proactive coaching','Enable coaching in the simulated practice session.', false],
    ['Coaching frequency','Select a sample cadence.', ['Occasional','After each pattern','Off']],
    ['Overlay appearance','Adjust the toolbar’s glass finish.', ['Frosted','Solid']]
  ]]
];

const main = document.querySelector('#main');
const preferenceKey = 'parallax.preferences.v1';
const savedValues = {
  'Spoiler level': ['hint', 'next', 'full'],
  'Overlay appearance': ['Frosted', 'Solid']
};
function savedPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(preferenceKey)) || {};
    return Object.fromEntries(Object.entries(savedValues).filter(([name, values]) => values.includes(stored[name]))
      .map(([name]) => [name, stored[name]]));
  } catch { return {}; }
}
function savePreferences() {
  try {
    const prefs = Object.fromEntries(Object.entries(savedValues).filter(([name, values]) => values.includes(state.prefs[name]))
      .map(([name]) => [name, state.prefs[name]]));
    localStorage.setItem(preferenceKey, JSON.stringify(prefs));
  } catch {}
}
const fresh = () => ({
  mode:'Gaming', page:'Overview', expanded:true, aware:true, pointer:false,
  coach:false, step:0, voice:'Standby', conversations:{}, prefs:savedPreferences()
});
let state = fresh();
let timers = [];
const desktopReview = document.querySelector('#desktop-review');
const desktopApprove = document.querySelector('#desktop-approve');
let desktopChoice;

function reviewDesktopAction(id) {
  if (desktopReview.open) return;
  desktopChoice = live.info.desktopActions.find(action => action.id === id);
  if (!desktopChoice) return;
  document.querySelector('#desktop-title').textContent = desktopChoice.title + '?';
  document.querySelector('#desktop-description').textContent = desktopChoice.detail + ' Windows opens the tool for you to review.';
  document.querySelector('#desktop-result').textContent = '';
  desktopApprove.disabled = false;
  desktopReview.showModal();
}

desktopApprove.addEventListener('click', async () => {
  if (!desktopChoice || desktopApprove.disabled) return;
  desktopApprove.disabled = true;
  const outcome = document.querySelector('#desktop-result');
  outcome.textContent = 'Opening Windows tool…';
  try {
    await live.runDesktopAction(desktopChoice.id);
    outcome.textContent = 'Windows received the launch request.';
  } catch (error) {
    outcome.textContent = error.message;
    desktopApprove.disabled = false;
  }
});

function desktopButton(id, label) {
  return '<button type="button" class="outline" data-action="desktop-review" data-tool="'+escapeHtml(id)+'">'+escapeHtml(label)+'</button>';
}

function desktopTools() {
  const actions = live.info.desktopActions;
  if (!actions.length) return header('Windows tools','Open the live Windows build to use these shortcuts.');
  return header('Windows tools','Open the Windows page you need to troubleshoot a game.')+
    '<div class="preset-list">'+actions.map(({id,title,detail}) =>
      '<div class="row"><div><strong>'+escapeHtml(title)+'</strong><small>'+escapeHtml(detail)+'</small></div>'+
      desktopButton(id,'Review action')+'</div>'
    ).join('')+'</div>';
}

function svg(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function control(icon, action, label, pressed, kind='') {
  return '<button type="button" class="icon-button '+kind+'" data-action="'+action+'" title="'+label+'" aria-label="'+label+'"'+(pressed === undefined ? '' : ' aria-pressed="'+pressed+'"')+'>'+svg(icon)+'</button>';
}

function header(title, description) {
  return '<div class="page-header"><h1>'+title+'</h1><p>'+description+'</p></div>';
}

function toolbar() {
  const wave = [8,13,19,11,17,9,13].map((height,i) => '<i style="--height:'+height+'px;--delay:-'+(i*95)+'ms"></i>').join('');
  if (live.info.online) return '<div class="overlay'+(state.prefs['Overlay appearance']==='Solid'?' solid':'')+(live.micActive?' is-listening':'')+'"><div class="status" aria-live="polite"><span class="wave '+(live.micActive?'':'idle')+'" aria-hidden="true">'+wave+'</span>'+(live.phase || 'Standby')+'</div><span class="divider"></span>'+
    control('mic','hold','Hold to talk (F9)',undefined,'mic')+
    control('scan','share',live.sharing?'Stop sharing':'Share a window or display',live.sharing)+
    control('panel-right','expand',state.expanded?'Collapse conversation':'Expand conversation',state.expanded)+'</div>';
  return '<div class="overlay'+(state.prefs['Overlay appearance']==='Solid'?' solid':'')+'"><div class="status" aria-live="polite"><span class="wave '+(state.voice==='Standby'?'idle':'')+'" aria-hidden="true">'+wave+'</span>'+state.voice+'</div><span class="divider"></span>'+
    control(state.voice==='Listening'?'mic-off':'mic','voice',state.voice==='Standby'?'Simulate Hey Parallax':'Cancel voice simulation',undefined,'mic')+
    control('scan','awareness','Toggle simulated screen context',state.aware)+
    control('pointer','pointer','Toggle Parallax pointer',state.pointer)+
    control('panel-right','expand',state.expanded?'Collapse conversation':'Expand conversation',state.expanded)+'</div>';
}

function guide(mode) {
  if (!state.pointer) return '';
  const [x,y] = mode.points[state.step];
  return '<div class="guide" style="--x:'+x+'%;--y:'+y+'%"><div class="guide-tip"><span>'+ (state.step+1)+'/3 · '+mode.steps[state.step]+'</span>'+control('chevron-right','step','Next guidance step')+'</div><span class="ai-pointer">'+svg('pointer')+'<b>Parallax</b></span></div>';
}

function coaching(mode) {
  if (!state.coach) return '';
  return '<div class="coach"><span class="insight-mark">'+svg('activity')+'</span><div><strong>'+mode.title+'</strong><p>'+mode.coach+'</p><button class="text-button" data-action="review">Show me</button></div>'+control('x','dismiss','Dismiss coaching')+'</div>';
}

function scene(mode) {
  if (state.mode==='Coding') return '<div class="editor"><small>score.ts</small><pre><b>function</b> sumScores(scores: number[]) {\n  let total = 0;\n  <b>for</b> (let i = 0; i &lt;= scores.length; i++) {\n    total += scores[i];\n  }\n  return total;\n}</pre><small>Sample output · NaN</small></div>';
  if (state.mode==='General') return '<div class="editor"><small>Demo checklist</small><pre>□ Write the opening line\n□ Show the request flow\n□ Preview the coaching card</pre></div>';
  return '<div class="preview-empty">'+svg('monitor')+'<span>Demo screenshot pending</span></div>';
}

function conversation(mode) {
  if (live.info.online) return liveConversation();
  const messages = state.conversations[state.mode] || [[mode.question, mode.reply]];
  const history = messages.map(([question,answer]) =>
    '<article class="exchange"><div class="user"><small>You</small>'+escapeHtml(question)+'</div><div class="assistant"><small>Parallax</small>'+escapeHtml(answer).replace(/\n/g,'<br>')+'</div></article>').join('');
  return '<aside class="chat" aria-label="Copilot conversation"><div class="chat-head"><strong>Conversation</strong>'+control('panel-right','expand','Collapse conversation')+'</div>'+
    '<div class="messages" aria-live="polite">'+history+(state.voice==='Thinking'?'<small>Thinking…</small>':'')+'</div>'+
    '<div class="compose"><div class="quick"><button data-action="walkthrough">Find a walkthrough '+svg('chevron-right')+'</button></div><form class="composer"><input aria-label="Message Parallax" name="prompt" placeholder="Ask Parallax…" autocomplete="off">'+control('mic','voice','Simulate a voice request')+'<button type="submit" class="icon-button send" aria-label="Send message">'+svg('arrow-up')+'</button></form><small class="chat-note"><kbd>Alt</kbd> <kbd>Space</kbd> to activate</small></div></aside>';
}

function liveConversation() {
  const messages = state.conversations[state.mode] || [];
  const history = messages.map(([question, answer, sources, actionId]) => {
    const tool = live.info.desktopActions.find(({id}) => id === actionId);
    return '<article class="exchange"><div class="user"><small>You</small>'+escapeHtml(question)+'</div><div class="assistant"><small>Parallax</small>'+escapeHtml(answer).replace(/\n/g,'<br>')+researchLinks(sources)+
      (tool ? '<div class="desktop-suggestion">'+desktopButton(tool.id,tool.title)+'</div>' : '')+'</div></article>';
  }).join('');
  return '<aside class="chat" aria-label="Copilot conversation"><div class="chat-head"><strong>Conversation</strong>'+control('panel-right','expand','Collapse conversation')+'</div>'+
    '<div class="messages" aria-live="polite">'+(history || '<p class="empty-conversation">Ask a question about your game, code, or a shared window.</p>')+'</div>'+
    '<div class="compose"><form class="composer"><input aria-label="Message Parallax" name="prompt" maxlength="4000" placeholder="Ask Parallax…" autocomplete="off"><button type="submit" class="icon-button send" aria-label="Send message" '+(live.phase && live.phase!=='Listening for wake word'?'disabled':'')+'>'+svg('arrow-up')+'</button></form></div></aside>';
}

function researchLinks(sources) {
  if (!Array.isArray(sources) || !sources.length) return '';
  const links = sources.map((source, i) => {
    if (!source || typeof source.url !== 'string') return '';
    const url = URL.parse(source.url);
    if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
    return '<li><a href="'+escapeHtml(url.href)+'" target="_blank" rel="noopener noreferrer">['+(i+1)+'] '+escapeHtml(source.title || url.hostname)+'</a></li>';
  }).join('');
  return links ? '<div class="research-links"><small>Web sources</small><ul>'+links+'</ul></div>' : '';
}

function researchControls() {
  const level = state.prefs['Spoiler level'] || 'hint';
  const options = [['hint','Hint'],['next','Next step'],['full','Full solution']];
  const spoilers = state.mode === 'Gaming' ? '<label>Spoiler level <select data-pref="Spoiler level">'+
    options.map(([value,label])=>'<option value="'+value+'" '+(level===value?'selected':'')+'>'+label+'</option>').join('')+'</select></label>' : '';
  const research = live.info.research ? '<label>Web research <select data-pref="Web research" title="When on, Brave receives your question text."><option value="off">Off</option><option value="on" '+(state.prefs['Web research']==='on'?'selected':'')+'>On</option></select></label>' : '';
  const pointing = live.sharing ? '<button class="outline" data-action="locate" '+(live.phase && live.phase!=='Listening for wake word'?'disabled':'')+'>Point to it</button>' : '';
  return spoilers || research || pointing ? '<div class="research-controls">'+spoilers+research+pointing+'</div>' : '';
}

function sharedPreview() {
  const point = live.pointer;
  const halo = point ? '<span class="point-halo" style="--point-x:'+point.x+'%;--point-y:'+point.y+'%"></span>' : '';
  return '<div class="shared-viewport"><div class="shared-image" style="--frame-ratio:'+live.frameRatio+'"><img class="shared-frame" src="'+live.preview+'" alt="Latest shared frame">'+halo+'</div>'+
    (point?'<span class="point-status" role="status">Pointing · preview only</span>':'')+'</div>';
}

function sessionControls() {
  const liveControls = '<small><kbd>F9</kbd> Hold to talk</small>'+
    '<div class="voice-actions"><button class="outline" data-action="call" aria-pressed="'+live.calling+'">'+(live.calling?'End call':'Start call')+'</button><button class="outline" data-action="wake" aria-pressed="'+live.wake+'">'+(live.wake?'Turn off wake word':'Enable "Hey Parallax"')+'</button></div>'+
    '<button type="button" class="text-button speech-setup" data-action="install-speech" '+(live.installingSpeech?'disabled':'')+'>'+(live.installingSpeech?'Setting up speech.':'Enable local speech')+'</button>'+
    researchControls()+(live.notice?'<p class="live-notice" role="status">'+escapeHtml(live.notice)+'</p>':'');
  return '<section class="session-controls" aria-labelledby="session-controls-title"><h2 id="session-controls-title">Session controls</h2>'+toolbar()+
    (live.info.online?liveControls:'<small><kbd>Alt</kbd> <kbd>Space</kbd> Simulate voice</small>')+'</section>';
}

function workspace() {
  const mode=modes[state.mode];
  const active = live.info.online;
  const heading = active && live.sharing ? 'Shared window' : mode.app;
  const subtitle = active ? live.sharing ? 'Screen sharing is on' : 'Screen sharing is off' : mode.detail;
  const coachingButton = active ? '<button class="outline" data-action="share">'+(live.sharing?'Stop sharing':'Share window')+'</button>' : '<button class="outline" data-action="demo-coach" aria-pressed="'+state.coach+'">Preview coaching</button>';
  const observation = active ? '' : '<section class="observation">'+svg('activity')+'<p><strong>Last observation</strong> '+mode.observation+'</p><button class="text-button" data-action="review">Review '+svg('chevron-right')+'</button></section>';
  const preview = live.preview ? sharedPreview() : active
    ? '<div class="preview-empty">'+svg('monitor')+'<span>'+(live.sharing?'Waiting for a frame':'No window shared')+'</span></div>'
    : scene(mode);
  return '<div class="workspace '+(state.expanded?'':'collapsed')+'"><section class="frame" aria-label="Workspace"><div class="frame-bar"><div class="session-name">'+svg(mode.symbol)+'<div><h1>'+heading+'</h1><small>'+subtitle+'</small></div></div>'+coachingButton+'</div>'+
    '<div class="session-layout">'+sessionControls()+'<section class="preview-panel" aria-labelledby="preview-title"><h2 id="preview-title">'+(active?'Window preview':'Demo preview')+'</h2>'+
    '<div class="scene '+state.mode.toLowerCase()+'">'+preview+(active?'':guide(mode))+'</div>'+
    '<small>'+(active?(live.sharing?'One frame is attached to each question.':'Share the game or app you want Parallax to see.'):(state.aware?'Simulated context on':'Simulated context paused'))+'</small></section></div>'+
    (active?'':coaching(mode)+observation)+'</section>'+
    (state.expanded?conversation(mode):'')+'</div>';
}

function settingsPage() {
  if (live.info.online) return liveSettingsPage();
  return header('Settings','Preview preferences for activation, privacy, and the overlay.')+'<div class="preset-list">'+settings.map(([group, rows])=>
    '<h2>'+group+'</h2>'+rows.map(([title,description,options])=>{
      const current=state.prefs[title] ?? (Array.isArray(options)?options[0]:options);
      const widget=Array.isArray(options)?'<select aria-label="'+title+'" data-pref="'+title+'">'+options.map(option=>'<option'+(current===option?' selected':'')+'>'+option+'</option>').join('')+'</select>':
        typeof options==='boolean'?'<button class="switch" role="switch" aria-label="'+title+'" aria-checked="'+current+'" data-pref="'+title+'"></button>':'<kbd class="shortkey">'+options+'</kbd>';
      return '<div class="row"><div><strong>'+title+'</strong><small>'+description+'</small></div>'+widget+'</div>';
    }).join('')).join('')+'</div>';
}

function liveSettingsPage() {
  const {info, diagnostics} = live;
  const setup = info.setupIssues.map(issue => '<p class="setup-issue">'+escapeHtml(issue)+'</p>').join('');
  return header('Settings','Check what this installation can use before starting a session.')+
    '<div class="preset-list"><h2>Foundry</h2><div class="row"><div><strong>'+escapeHtml(info.deployment)+'</strong><small>Send a short test prompt to Azure. Screen and mic data stay out of the check.</small></div><button class="outline" data-action="check-azure" '+(!info.configured || diagnostics.checking?'disabled':'')+'>Test connection</button></div>'+
    '<div class="diagnostic-result" role="status">'+(setup || escapeHtml(diagnostics.azure))+'</div>'+
    '<h2>Web research</h2><div class="row"><div><strong>'+(info.research?'Brave Search configured':'Brave Search setup required')+'</strong><small>'+(info.research?'When enabled, Brave receives the question text. Azure receives the search snippets and any shared frame.':'Set BRAVE_SEARCH_API_KEY and restart Parallax to use web research.')+'</small></div></div>'+
    '<h2>Voice</h2><div class="row"><div><strong>On-device speech</strong><small>Required for “Hey Parallax.” Check whether this browser has English recognition installed.</small></div><div class="diagnostic-actions"><button class="outline" data-action="check-speech">Check support</button><button class="outline" data-action="install-speech" '+(live.installingSpeech?'disabled':'')+'>'+(live.installingSpeech?'Setting up speech…':'Enable local speech')+'</button></div></div>'+
    '<div class="diagnostic-result" role="status">'+escapeHtml(live.notice || diagnostics.speech || (info.transcription?'Azure transcription is configured for push-to-talk and calls.':'Push-to-talk and calls also use local speech on this installation.'))+'</div>'+
    '<h2>Screen sharing</h2><div class="row"><div><strong>'+(live.sharing?'Sharing is on':'Sharing is off')+'</strong><small>Manage sharing from the workspace. Parallax sends one frame per question while sharing is on.</small></div>'+(live.sharing?'<button class="outline" data-action="share">Stop sharing</button>':'')+'</div>'+
    '<h2>Preferences</h2><div class="row"><div><strong>Saved preferences</strong><small>Your spoiler level is saved in this browser. Conversation history clears when you close or reset the app.</small></div><button class="outline" data-action="reset-preferences">Reset preferences</button></div></div>';
}

function summaryPage(insights) {
  const page=insights?'Behavioral insights':'Session history';
  if (live.info.online) {
    if (insights) return header(page,'Live coaching is unavailable in this build.');
    const sessions = Object.keys(modes).filter(name => state.conversations[name]?.length);
    return header(page,'Conversations from this launch.')+'<div class="preset-list">'+
      (sessions.length ? sessions.map(name => '<div class="row"><div><strong>'+name+'</strong><small>'+
        state.conversations[name].length+' completed '+(state.conversations[name].length === 1 ? 'exchange' : 'exchanges')+'</small></div><button class="outline" data-mode="'+name+'">Open session</button></div>').join('') :
        '<p class="empty-conversation">Your first conversation will appear here.</p>')+'</div>';
  }
  return header(page,insights?'Patterns from the simulated practice sessions.':'Reopen a sample session to review where you left off.')+
    '<div class="preset-list">'+Object.entries(modes).map(([name, mode])=>'<div class="row"><div class="inline"><span class="insight-mark">'+svg(mode.symbol)+'</span><div><strong>'+(insights?mode.title:mode.app)+'</strong><small>'+(insights?mode.observation:mode.detail)+'</small></div></div><button class="outline" data-mode="'+name+'" '+(insights?'data-review':'')+'>'+(insights?'Review':'Open session')+'</button></div>').join('')+'</div>';
}

function render() {
  const draft=main.querySelector('input[name=prompt]')?.value;
  const focused=document.activeElement;
  const focusSelector=main.contains(focused) && focused.dataset.action
    ? '[data-action="'+focused.dataset.action+'"]'
    : main.contains(focused) && focused.dataset.pref ? '[data-pref="'+focused.dataset.pref+'"]'
    : focused?.name==='prompt' ? 'input[name=prompt]' : null;
  document.querySelectorAll('[data-page]').forEach(button=>{
    button.classList.toggle('active',button.dataset.page===state.page);
    if (button.dataset.page===state.page) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  main.innerHTML=state.page==='Windows tools'?desktopTools():state.page==='Settings'?settingsPage():
    state.page==='Session history'?summaryPage(false):
    state.page==='Behavioral insights'?summaryPage(true):workspace();
  const input=main.querySelector('input[name=prompt]');
  if (draft && input) input.value=draft;
  if (focusSelector) main.querySelector(focusSelector)?.focus({preventScroll:true});
  const messages=main.querySelector('.messages');
  if (messages) messages.scrollTop=messages.scrollHeight;
  const connection = document.querySelector('#connection');
  connection.dataset.state = live.micActive ? 'listening' : live.info.online ? (live.info.configured ? 'ready' : 'setup') : 'preview';
  connection.textContent = live.info.online
    ? live.info.configured ? (live.micActive ? 'Mic on · ' : '')+(live.phase || 'Live')+' · '+live.info.deployment : 'Azure setup required'
    : 'Simulation';
  document.querySelector('#stop-activity').hidden = !(live.calling || live.wake || live.phase);
  document.querySelector('#stop-sharing').hidden = !live.sharing;
}

function stopVoice() {
  timers.forEach(clearTimeout);
  timers=[];
  state.voice='Standby';
}

function remember(question, answer) {
  const mode=modes[state.mode];
  const history=state.conversations[state.mode] ??= [[mode.question,mode.reply]];
  history.push([question,answer]);
}

function activate() {
  if (state.voice!=='Standby') {
    stopVoice();
    render();
    return;
  }
  if (!main.querySelector('.scene')) state.page='Overview';
  state.voice='Listening';
  render();
  const mode=modes[state.mode];
  timers.push(setTimeout(()=>{
    state.voice=state.aware?'Observing':'Thinking';
    render();
  },1000),setTimeout(()=>{
    state.voice='Thinking';
    render();
  },1750),setTimeout(()=>{
    state.voice='Speaking';
    state.expanded=true;
    const answer=state.aware ? mode.reply : 'Screen context is paused. Turn on simulated context to review the current scene.';
    remember('Hey Parallax, review this moment.',answer);
    state.coach=Boolean(state.prefs['Proactive coaching'] && state.prefs['Coaching frequency']!=='Off' && state.aware);
    render();
  },2550),setTimeout(()=>{
    stopVoice();
    render();
  },5050));
}

function setMode(mode) {
  stopVoice();
  state.mode=mode;
  state.step=0;
  state.coach=false;
  state.pointer=false;
}

document.querySelectorAll('[data-icon]').forEach(element=>element.innerHTML=svg(element.dataset.icon));
document.querySelectorAll('[data-symbol]').forEach(element=>element.insertAdjacentHTML('afterbegin',svg(element.dataset.symbol)));

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button) return;
  const {page,mode,action,pref}=button.dataset;
  if (button.id==='reset') {
    stopVoice();
    live.stop({screen:true});
    state=fresh();
  }
  if (page) {
    stopVoice();
    state.page=page;
    if (modes[page]) setMode(page);
  }
  if (mode) {
    if (state.mode!==mode) setMode(mode);
    state.page=state.page==='Overview'?'Overview':mode;
    if (button.hasAttribute('data-review')) state.pointer=true;
  }
  if (pref) {
    state.prefs[pref]=button.getAttribute('aria-checked')!=='true';
    if (pref==='Screen capture') state.aware=state.prefs[pref];
  }
  const example=modes[state.mode];
  switch (action) {
    case 'hold': return;
    case 'call': void live.toggleCall(); return;
    case 'wake': void live.toggleWake(); return;
    case 'share': void live.toggleScreen(); return;
    case 'install-speech': void live.installSpeech(); return;
    case 'check-azure': void live.checkConnection(); return;
    case 'check-speech': void live.checkSpeech(); return;
    case 'desktop-review': reviewDesktopAction(button.dataset.tool); return;
    case 'locate': {
      const input = main.querySelector('input[name="prompt"]');
      const question = input?.value.trim();
      if (!question) {
        if (input) {
          input.placeholder = 'Name the control you want to locate…';
          input.focus();
        }
        return;
      }
      input.value = '';
      void live.ask(question, false, true);
      return;
    }
    case 'reset-preferences':
      delete state.prefs['Spoiler level'];
      delete state.prefs['Overlay appearance'];
      savePreferences();
      break;
    case 'stop-activity': live.stop(); render(); return;
    case 'voice': activate(); return;
    case 'awareness': state.aware=!state.aware; break;
    case 'pointer': state.pointer=!state.pointer; break;
    case 'expand': state.expanded=!state.expanded; break;
    case 'demo-coach': state.coach=!state.coach; break;
    case 'dismiss': state.coach=false; break;
    case 'step': {
      state.step=(state.step+1)%example.steps.length;
      const [x,y]=example.points[state.step];
      const highlight=main.querySelector('.guide');
      highlight.style.setProperty('--x',x+'%');
      highlight.style.setProperty('--y',y+'%');
      highlight.querySelector('.guide-tip span').textContent=(state.step+1)+'/3 · '+example.steps[state.step];
      return;
    }
    case 'review':
      state.pointer=true; state.step=0; state.coach=false; break;
    case 'walkthrough':
      remember('Find a walkthrough for this.', 'Sample search · '+example.guide+'\n'+example.walkthrough);
      break;
  }
  if (page || mode || action || pref || button.id==='reset') render();
});

main.addEventListener('change',event=>{
  const select=event.target.closest('select[data-pref]');
  if (!select) return;
  const {pref} = select.dataset;
  state.prefs[pref]=select.value;
  if (Object.hasOwn(savedValues, pref)) savePreferences();
});

main.addEventListener('submit',event=>{
  event.preventDefault();
  const input=event.target.elements.prompt;
  const question=input.value.trim();
  if (!question) return;
  if (live.info.online) {
    if (live.phase && live.phase!=='Listening for wake word') return;
    input.value='';
    void live.ask(question);
    main.querySelector('input[name=prompt]')?.focus();
    return;
  }
  const example=modes[state.mode];
  const answer=/walkthrough|guide|search/i.test(question)
    ? 'Sample search · '+example.guide+'\n'+example.walkthrough
    : state.aware ? example.reply : 'Screen context is paused. Enable simulated context to review this scene.';
  remember(question,answer);
  input.value='';
  render();
  main.querySelector('input[name=prompt]')?.focus();
});

document.addEventListener('keydown',event=>{
  if (document.querySelector('#welcome').open || desktopReview.open) return;
  if (event.code==='F9' && live.info.online) {
    event.preventDefault();
    if (!event.repeat) void live.holdStart();
    return;
  }
  if (event.altKey && event.code==='Space') {
    if (live.info.online) return;
    event.preventDefault();
    if (!event.repeat) activate();
  }
});
document.addEventListener('keyup',event=>{
  if (event.code==='F9' && live.info.online) live.holdEnd();
});
document.addEventListener('pointerdown',event=>{
  if (event.button===0 && event.target.closest('[data-action="hold"]')) {
    event.preventDefault();
    void live.holdStart();
  }
});
window.addEventListener('pointerup',()=>live.holdEnd());
window.addEventListener('pointercancel',()=>live.holdEnd());
window.addEventListener('blur',()=>live.holdEnd());
render();
void live.initialize();
