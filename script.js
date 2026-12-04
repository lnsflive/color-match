import { palette } from './src/palette.js?v=1.0.0';
import { initialState, start, cycle, match, pause, resume, interval, segmentCount } from './src/game.js?v=1.0.0';
const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
let state = initialState();
let timer = null;
let deadline = 0;
let remaining = 1000;
let sound = true;
let audio;
const voices = new Set();
const paths = [];

function point(radius, angle) {
  const radians = angle * Math.PI / 180;
  return [220 + radius * Math.cos(radians), 220 + radius * Math.sin(radians)];
}
for (let index = 0; index < segmentCount; index++) {
  const begin = -110 + index * 40;
  const a = point(189, begin), b = point(189, begin + 40), c = point(72, begin + 40), d = point(72, begin);
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', `M${a} A189 189 0 0 1 ${b} L${c} A72 72 0 0 0 ${d}Z`);
  path.setAttribute('class', 'sector');
  $('sectors').append(path);
  paths.push(path);
}

function unlockAudio() {
  if (!sound) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ||= new Context();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
  } catch { /* The color labels keep the game playable without audio. */ }
}
function note(frequency, offset = 0, duration = 0.12, type = 'sine') {
  if (!sound || !audio || audio.state !== 'running') return;
  const oscillator = audio.createOscillator(), gain = audio.createGain();
  const begin = audio.currentTime + offset;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, begin);
  gain.gain.linearRampToValueAtTime(0.06, begin + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, begin + duration);
  oscillator.connect(gain).connect(audio.destination);
  voices.add(oscillator);
  oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  oscillator.start(begin);
  oscillator.stop(begin + duration + 0.01);
}
function stopSound() {
  for (const oscillator of voices) { try { oscillator.stop(); } catch { /* Already ended. */ } }
  voices.clear();
}
function cancelTimer() { if (timer !== null) clearTimeout(timer); timer = null; }
function schedule(delay) {
  deadline = performance.now() + delay;
  timer = setTimeout(() => {
    timer = null;
    if (state.phase !== 'playing') return;
    state = cycle(state, palette.length);
    render();
    note(420 + state.active * 35, 0, 0.035);
    schedule(interval(state.completed));
  }, delay);
}
function startGame() {
  cancelTimer();
  stopSound();
  unlockAudio();
  state = start(palette.length);
  remaining = interval(0);
  render();
  schedule(remaining);
}
function attemptMatch() {
  if (state.phase !== 'playing') return;
  unlockAudio();
  state = match(state);
  if (state.phase === 'lost') { cancelTimer(); stopSound(); note(130, 0, 0.32, 'triangle'); }
  else if (state.phase === 'won') {
    cancelTimer(); stopSound();
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => note(frequency, index * 0.1, 0.22));
  } else note(660, 0, 0.1);
  render();
}
function togglePause() {
  if (state.phase === 'playing') {
    remaining = Math.max(0, deadline - performance.now());
    cancelTimer(); stopSound(); state = pause(state); render();
  } else if (state.phase === 'paused') {
    unlockAudio(); state = resume(state); render(); schedule(remaining);
  }
}
function action() {
  if (state.phase === 'playing') attemptMatch();
  else if (state.phase === 'paused') togglePause();
  else startGame();
}
function render() {
  document.body.dataset.phase = state.phase;
  const target = state.target === null ? null : palette[state.target];
  const current = state.active === null ? null : palette[state.active];
  $('target-color').textContent = target?.name || 'Pick on first tap';
  $('current-color').textContent = state.phase === 'idle' ? 'Ready to play' : current?.name || (state.phase === 'won' ? 'Complete' : 'Waiting for next color');
  $('target-swatch').style.background = target?.hex || '#454b48';
  $('current-swatch').style.background = current?.hex || '#454b48';
  $('target-dot').style.fill = target?.hex || '#697465';
  $('progress').replaceChildren(document.createTextNode(String(state.completed)));
  const total = document.createElementNS(svgNS, 'tspan'); total.setAttribute('class', 'hub-total'); total.textContent = ' / 9'; $('progress').append(total);
  paths.forEach((path, index) => {
    path.setAttribute('fill', index < state.completed ? target.hex : index === state.completed && current ? current.hex : '#424945');
    path.classList.toggle('active', index === state.completed && state.phase === 'playing');
  });
  $('sectors').style.transform = `rotate(${-40 * state.completed}deg)`;
  $('wheel').disabled = state.phase !== 'playing';
  $('pause').disabled = !['playing', 'paused'].includes(state.phase);
  $('pause').textContent = state.phase === 'paused' ? 'Resume' : 'Pause';
  $('restart').disabled = state.phase === 'idle';
  const label = state.phase === 'idle' ? 'Start game' : ['won', 'lost'].includes(state.phase) ? 'Play again' : state.phase === 'paused' ? 'Resume game' : target ? `Match ${target.name}` : 'Lock this color';
  $('action').replaceChildren(document.createTextNode(label));
  const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗'; $('action').append(arrow);
  $('wheel').setAttribute('aria-label', target ? `Match ${target.name}` : 'Lock this color');
  const status = {
    idle: ['A little patience. A little timing.', 'Your first tap chooses the color you will match.'],
    playing: target ? [`${state.completed} of 9 matched.`, `Wait for ${target.name}, then tap. Each match makes it faster.`] : ['Pick your color.', 'Tap when you see a color you want to keep.'],
    paused: ['Paused. Take your time.', 'Your color and remaining time are held. Resume when ready.'],
    won: ['You filled the wheel!', 'All nine sectors matched. Ready for another color?'],
    lost: ['Not this time.', `${state.completed} of 9 matched. ${current ? `You tapped ${current.name}.` : 'The next sector had not changed color yet.'}`]
  }[state.phase];
  $('status').textContent = status[0]; $('detail').textContent = status[1];
  $('step-count').textContent = state.phase === 'idle' ? 'NINE SECTORS' : `${state.completed} / 9 MATCHED`;
  $('tempo').textContent = state.phase === 'idle' ? 'START AT YOUR OWN PACE' : `${(interval(Math.min(state.completed, 8)) / 1000).toFixed(2)}s COLOR INTERVAL`;
  $('result').hidden = !['won', 'lost'].includes(state.phase);
  $('result-eyebrow').textContent = state.phase === 'won' ? 'NINE FOR NINE' : 'RUN FINISHED';
  $('result-title').textContent = state.phase === 'won' ? 'Perfect match.' : 'Try another round.';
  $('result-copy').textContent = state.phase === 'won' ? 'One color. All nine sectors. You kept your rhythm.' : `${state.completed} of 9 matched. Your color was ${target?.name || 'not locked yet'}.`;
}
$('action').addEventListener('click', action);
$('wheel').addEventListener('click', attemptMatch);
$('pause').addEventListener('click', togglePause);
$('restart').addEventListener('click', startGame);
$('sound').addEventListener('click', () => { sound = !sound; if (!sound) stopSound(); else unlockAudio(); $('sound').textContent = sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', String(sound)); });
document.addEventListener('keydown', event => {
  if (event.repeat) {
    if (['Space', 'Enter'].includes(event.code) && event.target.closest?.('button')) event.preventDefault();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'KeyP') { event.preventDefault(); togglePause(); return; }
  if (!['Space', 'Enter'].includes(event.code) || event.target.closest?.('button, input, select, textarea, a')) return;
  event.preventDefault(); action();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && state.phase === 'playing') togglePause(); });
render();
