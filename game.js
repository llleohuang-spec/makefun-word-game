// The rules of The Vowel Burglar: one state object, and the moves a player can
// make on it. The renderer only reads this state; it never changes it.
import { PHRASES, TUNING, rankFor, shuffled, vowelSlots } from './words.js';

/** A fresh game state, sitting on the title screen. */
export function createGame() {
  return {
    screen: 'title', // title | play | roundEnd | over
    deck: [],
    roundIndex: 0,
    phrase: '',
    slots: [], // one per vowel: { pos, letter, filled, state: 'empty'|'right'|'wrong' }
    selected: 0,
    score: 0,
    strikes: 0,
    timeLeft: TUNING.roundSeconds,
    roundEndsAt: 0,
    message: '',
    messageKind: '',
    solved: 0,
    best: 0,
    lastBonus: 0,
    roundFailed: false,
  };
}

/** Pick this game's 8 phrases and open round 1. */
export function startGame(state, rand = Math.random) {
  state.deck = shuffled(PHRASES, rand).slice(0, TUNING.roundsPerGame);
  state.score = 0;
  state.solved = 0;
  state.roundIndex = 0;
  startRound(state);
}

/** Lay out round `state.roundIndex`: blank every vowel, reset the clock and strikes. */
export function startRound(state) {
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
  state.message = 'The vowels are gone — put them back, detective.';
  state.messageKind = '';
  state.screen = 'play';
  state.roundFailed = false;
}

/** The slot the player is currently typing into. */
export function selectedSlot(state) {
  return state.slots[state.selected];
}

/** Move the selection to the next empty slot (wrapping around). */
function advanceSelection(state) {
  for (let step = 1; step <= state.slots.length; step += 1) {
    const next = (state.selected + step) % state.slots.length;
    if (state.slots[next].state !== 'right') {
      state.selected = next;
      return;
    }
  }
}

/**
 * Type a vowel into the selected blank. A right vowel scores and turns green;
 * a wrong one flashes red, costs points and a strike. Three strikes in a round
 * end the round with the answer revealed.
 */
export function fillVowel(state, letter) {
  if (state.screen !== 'play') return;
  const slot = selectedSlot(state);
  if (!slot || slot.state === 'right') {
    advanceSelection(state);
    return;
  }
  if (slot.letter === letter) {
    slot.filled = letter;
    slot.state = 'right';
    state.score += TUNING.pointsPerVowel;
    state.message = `Correct! +${TUNING.pointsPerVowel} — "${letter}" belongs there.`;
    state.messageKind = 'good';
    if (state.slots.every((s) => s.state === 'right')) {
      finishRound(state, true);
    } else {
      advanceSelection(state);
    }
  } else {
    slot.filled = letter;
    slot.state = 'wrong';
    state.score = Math.max(0, state.score - TUNING.wrongCost);
    state.strikes += 1;
    state.message = `Nope — "${letter}" is not the vowel there. Strike ${state.strikes} of ${TUNING.maxStrikes}.`;
    state.messageKind = 'bad';
    if (state.strikes >= TUNING.maxStrikes) {
      revealAnswer(state);
      finishRound(state, false);
    }
  }
}

/** Clear the selected blank (only if it is not already right). */
export function eraseSlot(state) {
  if (state.screen !== 'play') return;
  const slot = selectedSlot(state);
  if (slot && slot.state !== 'right') {
    slot.filled = '';
    slot.state = 'empty';
    state.message = 'Blank cleared.';
    state.messageKind = '';
  }
}

/** Select a blank by its slot number. */
export function selectSlot(state, index) {
  if (state.screen !== 'play') return;
  if (index >= 0 && index < state.slots.length) state.selected = index;
}

/** Move the selection one blank left (-1) or right (+1). */
export function moveSelection(state, direction) {
  if (state.screen !== 'play') return;
  const next = state.selected + direction;
  if (next >= 0 && next < state.slots.length) state.selected = next;
}

/** Reveal one still-empty vowel for a price. */
export function useHint(state) {
  if (state.screen !== 'play') return;
  const open = state.slots.find((s) => s.state !== 'right');
  if (!open) return;
  open.filled = open.letter;
  open.state = 'right';
  state.score = Math.max(0, state.score - TUNING.hintCost);
  state.message = `Hint: that blank is "${open.letter}". −${TUNING.hintCost} points.`;
  state.messageKind = 'hint';
  if (state.slots.every((s) => s.state === 'right')) {
    finishRound(state, true);
  } else {
    advanceSelection(state);
  }
}

/** Clear wrong guesses back to empty blanks (called a beat after the red flash). */
export function clearWrongSlots(state) {
  if (state.screen !== 'play') return;
  for (const slot of state.slots) {
    if (slot.state === 'wrong') {
      slot.filled = '';
      slot.state = 'empty';
    }
  }
}

/** Give up on this round: show the answer, score nothing for it. */
export function skipRound(state) {
  if (state.screen !== 'play') return;
  revealAnswer(state);
  state.message = 'Skipped — the burglar keeps those vowels.';
  state.messageKind = 'bad';
  finishRound(state, false);
}

/** Fill every blank with its true vowel so the answer can be read. */
function revealAnswer(state) {
  for (const slot of state.slots) {
    if (slot.state !== 'right') {
      slot.filled = slot.letter;
      slot.state = 'revealed';
    }
  }
}

/** Close a round: pay the completion bonus, then show the round-end card. */
function finishRound(state, solved) {
  const bonus = solved
    ? TUNING.roundBonus + Math.max(0, Math.ceil(state.timeLeft))
    : 0;
  state.lastBonus = bonus;
  state.score += bonus;
  if (solved) state.solved += 1;
  state.roundFailed = !solved;
  state.screen = 'roundEnd';
  if (solved) {
    state.message = `Case closed! +${bonus} bonus (${TUNING.roundBonus} + ${Math.max(0, Math.ceil(state.timeLeft))} for speed).`;
    state.messageKind = 'good';
  }
}

/** Move on to the next round, or to the results screen after the last one. */
export function nextRound(state) {
  if (state.screen !== 'roundEnd') return;
  state.roundIndex += 1;
  if (state.roundIndex >= state.deck.length) {
    state.screen = 'over';
  } else {
    startRound(state);
  }
}

/** The final rank for this game, from the score. */
export function finalRank(state) {
  return rankFor(state.score);
}

/** Tick the round clock. Returns 'timeout' when the round runs out of time. */
export function tick(state) {
  if (state.screen !== 'play') return null;
  state.timeLeft = Math.max(0, (state.roundEndsAt - Date.now()) / 1000);
  if (state.timeLeft <= 0) {
    revealAnswer(state);
    state.message = "Time's up — the burglar got away with this one.";
    state.messageKind = 'bad';
    finishRound(state, false);
    return 'timeout';
  }
  return null;
}
