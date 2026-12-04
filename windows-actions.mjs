import { execFile } from 'node:child_process';
import { join } from 'node:path';

const actions = new Map([
  ['graphics', {title: 'Open Graphics settings', detail: 'Choose which GPU Windows should prefer for a game.', target: 'ms-settings:display-advancedgraphics'}],
  ['display', {title: 'Open Display settings', detail: 'Find display resolution and refresh rate options.', target: 'ms-settings:display'}],
  ['game-mode', {title: 'Open Game Mode settings', detail: 'Check the current Game Mode setting.', target: 'ms-settings:gaming-gamemode'}],
  ['volume', {title: 'Open Volume mixer', detail: 'Check a game’s volume and audio routing.', target: 'ms-settings:apps-volume'}],
  ['sound', {title: 'Open Sound settings', detail: 'Check the selected speaker or microphone.', target: 'ms-settings:sound'}],
  ['controllers', {title: 'Open Game Controllers', detail: 'Check whether Windows sees your HOTAS or controller.', target: 'joy.cpl'}]
]);

export const windowsActions = Array.from(actions, ([id, {title, detail}]) => ({id, title, detail}));

export function openWindowsAction(id, {
  run = execFile, platform = process.platform, windows = process.env.SystemRoot || 'C:\Windows'
} = {}) {
  const action = actions.get(id);
  if (!action || platform !== 'win32') return Promise.reject(new Error('Windows action unavailable.'));
  const powershell = join(windows, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  return new Promise((resolve, reject) => {
    run(powershell, ['-NoProfile', '-NonInteractive', '-Command',
      "Start-Process -FilePath '" + action.target + "' -ErrorAction Stop"
    ], {windowsHide: true, shell: false, timeout: 8000}, error => {
      if (error) reject(error);
      else resolve({id, title: action.title});
    });
  });
}
