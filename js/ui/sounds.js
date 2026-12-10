// The listening page (sounds.html; Phase 8, step 2): the theme and every sound the game makes (js/audio.js), numbered so Rob can say which to
// change, and the switch that lets this device hear them in the game before they are approved.

import { SOUNDS, getSound, setSound, play, audition, listen } from '../audio.js';
import { el, btn } from './dom.js';

export function mountSounds(app) {
  audition();
  let on = false;
  const tune = btn('Play the theme', () => { on = !on; listen(on); tune.textContent = on ? 'Stop the theme' : 'Play the theme'; }, 'btn primary wide');
  const level = el('b'), volume = el('input', { type: 'range', min: 0, max: 100, step: 5, className: 'volume', attrs: { 'aria-label': 'Volume' } });
  const show = () => { level.textContent = `${volume.value}%`; };
  volume.value = Math.round(getSound().volume * 100);
  volume.oninput = () => { setSound({ volume: volume.value / 100 }); show(); };
  show();

  const trial = el('button', { type: 'button', className: 'btn switch', attrs: { role: 'switch' } }), state = el('b');
  const draw = () => { const t = getSound().trial; trial.setAttribute('aria-checked', String(t)); state.textContent = t ? 'On' : 'Off'; };
  trial.append(el('span', { textContent: 'Hear them in the game' }), state);
  trial.onclick = () => { setSound({ trial: !getSound().trial }); draw(); };
  draw();

  app.append(
    el('div', { className: 'card sound-card' },
      el('p', { className: 'sub', textContent: 'Every sound is made by the game as it plays. Turn your phone\'s sound on first: an iPhone\'s silent switch silences this page.' }),
      el('label', { className: 'volume-row' }, el('span', { textContent: 'Volume' }), volume, level)),
    el('div', { className: 'card sound-card' },
      el('h2', { textContent: 'The theme' }),
      el('p', { className: 'sub', textContent: 'Just under two minutes, then round again. Music starts switched off in the game. Leave it playing and try the sounds over it.' }),
      tune),
    el('div', { className: 'card sound-card' },
      el('h2', { textContent: 'The sounds' }),
      el('p', { className: 'sub', textContent: 'The most important first. When several things happen at once, only the one nearest the top plays.' }),
      el('ol', { className: 'sound-list' }, SOUNDS.map((s, i) => el('li', {},
        el('h3', { textContent: `${i + 1}. ${s.name}` }),
        el('p', { className: 'sub', textContent: `Plays when ${s.when}.` }),
        el('div', { className: 'row' }, btn(s.more ? (s.id === 'gear' ? 'Common' : 'Legendary') : 'Play', () => play(s.id)),
          (s.more ?? []).map(([label, size]) => btn(label, () => play(s.id, size)))))))),
    el('div', { className: 'card sound-card' },
      el('h2', { textContent: 'Try them in the game' }),
      el('p', { className: 'sub', textContent: 'The game is silent until you have approved these. Switch this on to hear them in the game on this device, with a Sound card in Settings.' }),
      trial, el('a', { className: 'btn primary wide', href: 'index.html', textContent: 'Open the game' })));
}
