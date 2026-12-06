// The screenshot scenes behind ?shot=start|play|end. Each one stages a real game
// state — the same rules, the same screens a player sees — frozen at a fixed
// moment, so the same seed always gives the same frame.
import { createGame } from './game.js';
import { PHRASES, TUNING, mulberry32, shuffled, vowelSlots } from './words.js';

/** Lay out one round of `state` without touching its score or deck order. */
function layOutRound(state) {
  state.phrase = state.deck[state.roundIndex];
  state.slots = vowelSlots(state.phrase).map((pos) => ({
    pos,
    letter: state.phrase[pos],
    filled: '',
    state: 'empty',
  }));
  state.selected = 0;
  state.strikes = 0;
  state.timeLeft = TUNING.roundSeconds;
  state.roundEndsAt = Date.now() + TUNING.roundSeconds * 1000;
  state.screen = 'play';
  state.roundFailed = false;
  state.message = 'The vowels are gone — put them back, detective.';
  state.messageKind = '';
}

/**
 * Build the state for the named scene (start, play or end; anything else is
 * start) and return it ready to render. `seed` picks the phrases.
 */
export function stageShot(name, seed = 1) {
  const state = createGame();
  state.best = 640;
  if (name !== 'play' && name !== 'end') {
    return state; // title screen, best score shown
  }

  // A fixed deck for the staged game: the same phrases every time.
  const rand = mulberry32(seed);
  state.deck = shuffled(PHRASES, rand).slice(0, TUNING.roundsPerGame);
  // The play shot uses a mid-game round with a long, readable phrase.
  state.deck[1] = 'ACTIONS SPEAK LOUDER THAN WORDS';
  state.roundIndex = 1;
  state.score = 140;
  state.solved = 1;
  layOutRound(state);

  // Fill the first six vowels correctly, as a player mid-round would have:
  // green blanks, one blank selected, one strike, 32 seconds left.
  for (let i = 0; i < 6; i += 1) {
    const slot = state.slots[i];
    slot.filled = slot.letter;
    slot.state = 'right';
  }
  state.selected = 6;
  state.strikes = 1;
  state.timeLeft = 32;
  state.roundEndsAt = Date.now() + 32000;
  state.message = 'Correct! +10 — "O" belongs there.';
  state.messageKind = 'good';

  if (name === 'end') {
    // A finished game: 7 of 8 cases closed, score 640, results screen.
    state.solved = 7;
    state.score = 640;
    state.screen = 'over';
  }
  return state;
}
