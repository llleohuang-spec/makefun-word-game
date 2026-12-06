// Every screen of The Vowel Burglar, drawn from the game state. The renderer
// only reads state — it never changes it — so a screenshot of any state is
// exactly what a player sees.
import { finalRank } from './game.js';
import { TUNING, VOWELS } from './words.js';

/** Escape text for the page (phrases are ours, but keep the habit). */
function esc(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** One round's phrase: consonants as plain letters, vowels as blanks to fill. */
function phraseHtml(state) {
  const words = state.phrase.split(' ');
  let slotIndex = 0;
  const wordHtml = words.map((word) => {
    const chars = [...word]
      .map((ch) => {
        if (VOWELS.includes(ch)) {
          const slot = state.slots[slotIndex];
          slotIndex += 1;
          const classes = ['blank', slot.state];
          if (slotIndex - 1 === state.selected && state.screen === 'play') classes.push('selected');
          const shown = slot.filled === '' ? '&nbsp;' : esc(slot.filled);
          return `<button type="button" class="${classes.join(' ')}" data-action="blank" data-slot="${slotIndex - 1}" aria-label="blank ${slotIndex}">${shown}</button>`;
        }
        return `<span class="ch">${esc(ch)}</span>`;
      })
      .join('');
    return `<span class="word">${chars}</span>`;
  });
  return wordHtml.join('<span class="space"> </span>');
}

/** The top bar: score, round, strikes and the round clock. */
function hudHtml(state) {
  const strikes = Array.from({ length: TUNING.maxStrikes }, (_, i) =>
    `<span class="strike ${i < state.strikes ? 'used' : ''}">✖</span>`,
  ).join('');
  return `<div class="hud">
    <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value">${state.score}</span></div>
    <div class="hud-item"><span class="hud-label">ROUND</span><span class="hud-value">${Math.min(state.roundIndex + 1, state.deck.length)} / ${state.deck.length}</span></div>
    <div class="hud-item"><span class="hud-label">STRIKES</span><span class="hud-value strikes">${strikes}</span></div>
    <div class="hud-item"><span class="hud-label">TIME</span><span class="hud-value ${state.timeLeft <= 10 ? 'low-time' : ''}">${Math.ceil(state.timeLeft)}s</span></div>
  </div>`;
}

/** The vowel buttons, hint and skip controls under the phrase. */
function controlsHtml(state) {
  const vowels = VOWELS.map(
    (v) => `<button type="button" class="vowel-btn" data-action="vowel" data-letter="${v}">${v}</button>`,
  ).join('');
  return `<div class="controls">
    <div class="vowel-row">${vowels}</div>
    <div class="action-row">
      <button type="button" class="btn ghost" data-action="hint">💡 Hint −${TUNING.hintCost} pts</button>
      <button type="button" class="btn ghost" data-action="skip">Skip this phrase</button>
    </div>
  </div>`;
}

/** The title screen: story, rules, controls and the twist, all on screen. */
function titleHtml(state) {
  return `<div class="screen title-screen">
    <p class="kicker">A WORD GAME WITH A TWIST</p>
    <h1>🔎 The Vowel Burglar</h1>
    <p class="story">Overnight, a burglar stole <strong>every vowel</strong> — A, E, I, O, U —
    out of the world's famous sayings. The consonants are still there, staring at you.
    You are the detective. Put the vowels back.</p>
    <div class="howto">
      <h2>How to play</h2>
      <ul>
        <li><strong>The twist:</strong> you never guess a word — you rebuild one. Every blank is a stolen vowel; the consonants around it are your only clues.</li>
        <li><strong>8 rounds.</strong> Each round shows one famous saying with its vowels blanked out. Fill every blank to close the case.</li>
        <li><strong>Type a vowel</strong> (A E I O U) or click a vowel button to fill the selected blank. Click any blank to select it; ← → move between blanks; Backspace clears one.</li>
        <li><strong>Right vowel:</strong> +${TUNING.pointsPerVowel} points, blank turns green. <strong>Wrong vowel:</strong> −${TUNING.wrongCost} points and a strike — 3 strikes and the round is lost.</li>
        <li><strong>45 seconds a round.</strong> Finish fast: closing a round pays +${TUNING.roundBonus} plus 1 point per second left.</li>
        <li><strong>Hint</strong> reveals one vowel for −${TUNING.hintCost} points. <strong>Skip</strong> gives up the round and shows the answer.</li>
      </ul>
    </div>
    <p class="best">Best score on this browser: <strong>${state.best}</strong></p>
    <button type="button" class="btn big" data-action="start">▶ Start the investigation</button>
    <p class="foot">Keyboard and mouse. No sign-up, no network, no waiting.</p>
  </div>`;
}

/** A round in progress. */
function playHtml(state) {
  return `<div class="screen play-screen">
    ${hudHtml(state)}
    <p class="round-label">Round ${state.roundIndex + 1} — restore the vowels</p>
    <div class="phrase">${phraseHtml(state)}</div>
    <p class="message ${state.messageKind}">${esc(state.message)}</p>
    ${controlsHtml(state)}
    <p class="hint-line">Tip: say the consonants out loud — the missing vowel is usually the one your mouth wants to make.</p>
  </div>`;
}

/** The card between rounds. */
function roundEndHtml(state) {
  const solved = !state.roundFailed;
  const nextLabel = state.roundIndex + 1 >= state.deck.length ? 'See my results →' : 'Next phrase →';
  return `<div class="screen roundend-screen">
    ${hudHtml(state)}
    <div class="card">
      <h2>${solved ? '✅ Case closed!' : '❌ The burglar got away'}</h2>
      <p class="phrase answer">${esc(state.phrase)}</p>
      <p class="message ${state.messageKind}">${esc(state.message)}</p>
      <p class="score-line">Score: <strong>${state.score}</strong> &nbsp;·&nbsp; Cases closed: <strong>${state.solved} / ${state.deck.length}</strong></p>
      <button type="button" class="btn big" data-action="next">${nextLabel}</button>
    </div>
  </div>`;
}

/** The final results screen. */
function overHtml(state) {
  return `<div class="screen over-screen">
    <p class="kicker">CASE FILE CLOSED</p>
    <h1>🏆 ${esc(finalRank(state))}</h1>
    <p class="final-score">${state.score} <span>points</span></p>
    <p class="stats">You restored <strong>${state.solved} of ${state.deck.length}</strong> stolen sayings.
    ${state.score >= state.best && state.score > 0 ? 'A new best score on this browser!' : `Best score on this browser: ${state.best}.`}</p>
    <p class="story">The Vowel Burglar has been identified: it was the letter <strong>Y</strong> all along —
    pretending to be a consonant, wishing it were a vowel.</p>
    <button type="button" class="btn big" data-action="again">↻ Play again</button>
    <p class="foot">The Vowel Burglar — an original word game. No word lists were harmed.</p>
  </div>`;
}

/** Draw the whole screen for `state` into `root`. */
export function render(state, root) {
  if (state.screen === 'title') root.innerHTML = titleHtml(state);
  else if (state.screen === 'play') root.innerHTML = playHtml(state);
  else if (state.screen === 'roundEnd') root.innerHTML = roundEndHtml(state);
  else root.innerHTML = overHtml(state);
}
