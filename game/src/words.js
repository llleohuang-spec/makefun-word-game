// The phrases the Vowel Burglar stole vowels from: well-known public-domain
// proverbs and sayings. One phrase per round; every A, E, I, O and U in it is
// blanked out and the player puts the vowels back.
export const PHRASES = [
  'THE EARLY BIRD CATCHES THE WORM',
  'ACTIONS SPEAK LOUDER THAN WORDS',
  'BETTER LATE THAN NEVER',
  "DON'T COUNT YOUR CHICKENS BEFORE THEY HATCH",
  'THE PEN IS MIGHTIER THAN THE SWORD',
  'WHEN IN ROME DO AS THE ROMANS DO',
  'ONCE IN A BLUE MOON',
  'HIT THE NAIL ON THE HEAD',
  'BREAK THE ICE',
  'THE BEST OF BOTH WORLDS',
  'A BIRD IN THE HAND IS WORTH TWO IN THE BUSH',
  'LOOK BEFORE YOU LEAP',
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** The game's tuning numbers, all in one place. */
export const TUNING = {
  roundsPerGame: 8,
  roundSeconds: 45,
  pointsPerVowel: 10,
  roundBonus: 25,
  wrongCost: 5,
  hintCost: 15,
  maxStrikes: 3,
};

/** Positions of the vowels in `phrase` (0-based character indexes). */
export function vowelSlots(phrase) {
  const slots = [];
  for (let i = 0; i < phrase.length; i += 1) {
    if (VOWELS.includes(phrase[i])) slots.push(i);
  }
  return slots;
}

/** The detective rank a final score earns. */
export function rankFor(score) {
  if (score >= 1200) return 'Grand Vowel Detective';
  if (score >= 900) return 'Senior Sleuth';
  if (score >= 600) return 'Beat Detective';
  if (score >= 300) return 'Rookie on the Case';
  return "The Burglar's Apprentice";
}

/** A tiny seeded random generator, so a screenshot seed always stages the same frame. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `list`, using `rand` for the shuffle. */
export function shuffled(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
