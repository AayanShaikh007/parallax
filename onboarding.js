(() => {
  const dialog = document.querySelector('#welcome');
  const content = document.querySelector('#welcome-content');
  const preview = document.querySelector('#welcome-preview');
  const back = document.querySelector('#welcome-back');
  const next = document.querySelector('#welcome-next');
  const skip = document.querySelector('#welcome-skip');
  const progress = document.querySelector('#welcome-progress');
  const opener = document.querySelector('#open-guide');
  const tourKey = 'parallax.tour.v1';
  let step = 0;
  let firstRun = true;

  const steps = [
    {
      title: 'Meet Parallax.',
      description: 'Ask about a game, a code editor, or whatever you’re working on. Start with a typed question and add context when you need it.',
      preview: () => '<div class="tour-scene"><div class="tour-scene-label">'+svg('message-square')+' Example conversation</div><div class="tour-message"><div>'+svg('message-square')+' <strong>You</strong></div><p>Can you help me find the right setting?</p></div><div class="tour-companion">'+svg('aperture')+' <strong>Standby</strong><span class="tour-mic">'+svg('mic')+'</span>'+svg('scan')+'</div></div>'
    },
    {
      title: 'Share just what you need.',
      description: 'Choose Share window to attach a game or app. Parallax sends one screenshot with each question while sharing is on. Select Stop sharing at any time.',
      preview: () => '<div class="tour-window-card"><div class="tour-window-title">'+svg('monitor')+' <strong>Window sharing</strong></div><div class="tour-window-image">'+svg('monitor')+'</div><div class="tour-share-label">'+svg('scan')+' <span>Selected window only</span></div></div>'
    },
    {
      title: 'Talk your way.',
      description: 'Hold the mic to ask one question. Enable “Hey Parallax” for hands-free activation, or start a call for a back-and-forth conversation.',
      note: 'The wake word needs an on-device speech pack. The mic stays off until you enable a voice mode.',
      preview: () => '<div class="tour-voice-list"><div>'+svg('mic')+'<span><strong>Push to talk</strong><small>Hold the mic or F9</small></span><kbd>F9</kbd></div><div>'+svg('activity')+'<span><strong>Wake word</strong><small>“Hey Parallax”</small></span></div><div>'+svg('headphones')+'<span><strong>Call mode</strong><small>Hands-free conversation</small></span></div></div>'
    }
  ];

  function renderTour() {
    const page = steps[step];
    content.innerHTML = '<h1 id="welcome-title">'+page.title+'</h1><p id="welcome-description">'+page.description+'</p>'+
      (page.note ? '<p class="welcome-note">'+page.note+'</p>' : '');
    preview.innerHTML = page.preview();
    preview.dataset.step = String(step);
    progress.innerHTML = steps.map(({title}, index) =>
      '<button type="button" data-tour-step="'+index+'" aria-label="Step '+(index+1)+': '+title+'"'+
      (index===step?' aria-current="step"':'')+'><span></span></button>'
    ).join('');
    back.hidden = step === 0;
    next.textContent = step === steps.length-1 ? 'Open Parallax' : 'Continue';
  }

  function openTour(isFirstRun) {
    if (dialog.open) return;
    firstRun = isFirstRun;
    step = 0;
    renderTour();
    dialog.showModal();
    next.focus();
  }

  function dismiss() {
    try { localStorage.setItem(tourKey, 'seen'); } catch {}
    dialog.close();
    if (firstRun) (document.querySelector('input[name="prompt"]') || opener).focus();
    else opener.focus();
  }

  next.addEventListener('click', () => {
    if (step === steps.length-1) {
      dismiss();
      return;
    }
    step++;
    renderTour();
  });
  back.addEventListener('click', () => {
    step--;
    renderTour();
    if (back.hidden) next.focus();
  });
  skip.addEventListener('click', dismiss);
  opener.addEventListener('click', () => openTour(false));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  progress.addEventListener('click', event => {
    const button = event.target.closest('[data-tour-step]');
    if (!button) return;
    step = Number(button.dataset.tourStep);
    renderTour();
    progress.querySelector('[aria-current]').focus();
  });

  let seen = false;
  try { seen = localStorage.getItem(tourKey) === 'seen'; } catch {}
  if (!seen) openTour(true);
})();
