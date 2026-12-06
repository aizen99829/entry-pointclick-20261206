// The story in data: every line the game can say, and the puzzle's chain. Anselm remembers
// what Mira has done: his line changes with the story flags, so the same click says something
// new after each step. Wrong combinations answer with a reason, never with silence — the
// puzzle is solved from the story, not by trying everything on everything.

export const SPEAKER_MIRA = 'Mira';
export const SPEAKER_ANSELM = 'Keeper Anselm';
export const SPEAKER_NONE = '';

/** The opening line, and the one line the cover screenshot shows. */
export const INTRO_LINE = {
  speaker: SPEAKER_ANSELM,
  text: 'The lost page is somewhere in this room — and the archive door stays shut until it is found.',
};

/** What Anselm says when Mira talks to him, by story state. He remembers everything. */
export function anselmLine(flags) {
  if (flags.ending) return 'The library breathes again. Thank you, Mira — you kept the light.';
  if (flags.hasPage) return 'You found it! Bring the lost page here, quickly — the door is waiting.';
  if (flags.hasKey) return 'A brass key! The cabinet has waited fifty years for it. Open it, child.';
  if (flags.lanternLit) return 'Ah, light! Now the dark shelves will give up their secrets. Look closely.';
  if (flags.hasLantern) return 'That lantern has not burned since my master died. The fireplace can wake it.';
  return 'The lost page is somewhere in this room — and the archive door stays shut until it is found.';
}

/** One-line answers for looking at, or misusing, each hotspot. */
export const LOOK_LINES = {
  fireplace: { speaker: SPEAKER_MIRA, text: 'The fire has burned here for a hundred years. It never goes out.' },
  shelfDark: { speaker: SPEAKER_MIRA, text: 'Too dark to read the spines. The corner swallows the light.' },
  shelfLit: { speaker: SPEAKER_MIRA, text: 'Row after row of sleeping books. Something glints between two of them.' },
  shelfKeyTaken: { speaker: SPEAKER_MIRA, text: 'Only dust and bookworms now. The drawer hangs open, empty.' },
  desk: { speaker: SPEAKER_MIRA, text: "The keeper's desk. Ink, a quill, and an oil lantern, cold and dark." },
  deskTaken: { speaker: SPEAKER_MIRA, text: "The keeper's desk. Ink, a quill — and a ring where the lantern stood." },
  cabinetLocked: { speaker: SPEAKER_MIRA, text: 'The archive cabinet. Locked, and the lock is older than the keeper.' },
  cabinetOpen: { speaker: SPEAKER_MIRA, text: 'The cabinet stands open. Inside, on velvet: the lost page, glowing faintly.' },
  window: { speaker: SPEAKER_MIRA, text: 'Dusk over the rooftops. The moon is already up, watching the library.' },
};

/** What happens when the selected item is used on the wrong thing — a reason, not a shrug. */
export const WRONG_USE = {
  lanternOnShelfDark: { speaker: SPEAKER_MIRA, text: 'The lantern is cold. It needs a flame before it can show me anything.' },
  lanternOnCabinet: { speaker: SPEAKER_MIRA, text: 'The cabinet is locked, not dark. Light will not open it.' },
  lanternOnFireplace: { speaker: SPEAKER_MIRA, text: 'The fireplace is already burning. The lantern is what needs the flame.' },
  keyOnShelf: { speaker: SPEAKER_MIRA, text: 'The key fits no book. Locks, not stories, are what it opens.' },
  keyOnFireplace: { speaker: SPEAKER_MIRA, text: 'I am not throwing the only key into the fire. The keeper would end me.' },
  keyOnDesk: { speaker: SPEAKER_MIRA, text: 'Nothing on the desk is locked. The key belongs to something older.' },
  keyOnWindow: { speaker: SPEAKER_MIRA, text: 'The window opens with a latch, not a key.' },
  lanternOnDesk: { speaker: SPEAKER_MIRA, text: 'The lantern already sat here. It needs a flame, not a desk.' },
  lanternOnWindow: { speaker: SPEAKER_MIRA, text: 'Moonlight is pretty, but it will not light this lantern.' },
  keyOnAnselm: { speaker: SPEAKER_ANSELM, text: 'Keep it, child. A key is only useful in the lock it was made for.' },
  lanternOnAnselm: { speaker: SPEAKER_ANSELM, text: 'Do not wave that at me — light it first, then let it work.' },
};

/** The chain's successes, in order. */
export const SUCCESS_LINES = {
  takeLantern: { speaker: SPEAKER_MIRA, text: 'An oil lantern, cold and dark. The fireplace can wake it.' },
  lightLantern: { speaker: SPEAKER_MIRA, text: 'The wick catches! Warm light spills across my hands.' },
  findKey: { speaker: SPEAKER_MIRA, text: 'Between two sleeping books — a brass key, hidden in a drawer!' },
  openCabinet: { speaker: SPEAKER_MIRA, text: 'The lock turns like it was oiled yesterday. Inside: the lost page!' },
  givePage: { speaker: SPEAKER_ANSELM, text: 'The lost page! Fifty years I searched. The archive door — open it, Mira.' },
};

export const ENDING_TITLE = 'The Last Lantern';
export const ENDING_LINES = [
  'Mira lifts the great lantern. Light runs down every shelf like sunrise.',
  'The archive door swings open — and the library breathes again.',
];
