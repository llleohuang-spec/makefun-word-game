// The Vowel Burglar: boots the game, wires keyboard and mouse, runs the round
// clock, and keeps the best score on this browser.
import {
  clearWrongSlots,
  createGame,
  eraseSlot,
  fillVowel,
  moveSelection,
  nextRound,
  selectSlot,
  skipRound,
  startGame,
  tick,
  useHint,
} from './game.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { VOWELS } from './words.js';

const BEST_KEY = 'vowel-burglar.best';
const root = document.getElementById('app');

/** The best score this browser has seen (0 when none is stored). */
function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

/** Remember a new best score on this browser. */
function saveBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or blocked storage: the game plays on without it.
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

/** The one game state the page plays. A ?shot= URL stages a frozen scene instead. */
const state = shot ? stageShot(shot, seed) : createGame();
if (!shot) state.best = loadBest();
render(state, root);

/** Re-draw after any move, and save a new best score when a game ends. */
function refresh() {
  render(state, root);
  if (state.screen === 'over' && state.score > state.best) {
    state.best = state.score;
    saveBest(state.score);
    render(state, root);
  }
}

/** A wrong vowel's red flash clears after a beat so the blank can be tried again. */
function clearWrongAfterBeat() {
  setTimeout(() => {
    if (state.screen === 'play' && state.slots.some((s) => s.state === 'wrong')) {
      clearWrongSlots(state);
      render(state, root);
    }
  }, 700);
}

// The round clock: four ticks a second while a round is being played.
setInterval(() => {
  if (!shot && state.screen === 'play') {
    tick(state);
    render(state, root);
  }
}, 250);

// Mouse and touch: every button on screen says what it does in data-action.
root.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'start') {
    startGame(state);
  } else if (action === 'vowel') {
    fillVowel(state, target.dataset.letter);
    clearWrongAfterBeat();
  } else if (action === 'blank') {
    selectSlot(state, Number(target.dataset.slot));
  } else if (action === 'hint') {
    useHint(state);
  } else if (action === 'skip') {
    skipRound(state);
  } else if (action === 'next') {
    nextRound(state);
  } else if (action === 'again') {
    state.best = loadBest();
    startGame(state);
  }
  refresh();
});

// Keyboard: vowels fill the selected blank, arrows move it, Backspace clears it.
document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play' || shot) return;
  const key = event.key.toUpperCase();
  if (VOWELS.includes(key) && key.length === 1) {
    fillVowel(state, key);
    clearWrongAfterBeat();
    refresh();
  } else if (event.key === 'Backspace') {
    eraseSlot(state);
    refresh();
  } else if (event.key === 'ArrowLeft') {
    moveSelection(state, -1);
    refresh();
  } else if (event.key === 'ArrowRight') {
    moveSelection(state, 1);
    refresh();
  } else if (key === 'H') {
    useHint(state);
    refresh();
  }
});
