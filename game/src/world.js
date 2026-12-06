// The game's rules and state, with no drawing and no browser in it: Mira's walk, the three
// hotspots and the desk, the two-object inventory, Anselm's memory, and the puzzle chain.
// interact() is the one verb: the caller names a target, the world decides what the story
// says and what changes. Nothing here allocates after createWorld returns.
import { HOTSPOTS, NPC, PLAYER, WALK } from './config.js';
import {
  LOOK_LINES,
  SUCCESS_LINES,
  WRONG_USE,
  anselmLine,
  INTRO_LINE,
} from './story.js';

export const ITEM_LANTERN = 'lantern';
export const ITEM_KEY = 'key';

export const EVENT_PICKUP = 1;
export const EVENT_SUCCESS = 2;
export const EVENT_ENDING = 4;
export const EVENT_TALK = 8;

const TARGETS = ['fireplace', 'shelf', 'desk', 'cabinet', 'window', 'anselm'];

/** The stand-to point for each target: where Mira walks before she acts. */
const STAND_X = {
  fireplace: 220,
  shelf: 425,
  desk: 745,
  cabinet: 1085,
  window: 635,
  anselm: 900,
};

function clampWalk(x) {
  return Math.min(WALK.maxX, Math.max(WALK.minX, x));
}

export function createWorld() {
  const state = {
    /** Mira's feet, in field coordinates. */
    x: 300,
    y: WALK.y,
    facing: 1,
    walking: false,
    /** Where she is walking to, or null when standing still. */
    walkTarget: null,
    /** A target queued behind the walk: acted on when she arrives. */
    pending: null,
    /** Story flags — Anselm's memory lives here. */
    flags: { hasLantern: false, lanternLit: false, hasKey: false, hasPage: false, ending: false },
    /** Inventory in strip order: at most the lantern and the key. */
    inventory: [],
    /** The selected inventory item, or null. */
    selected: null,
    /** The one line of dialogue showing now. */
    dialog: INTRO_LINE,
    /** Steps taken and seconds played, shown on the ending. */
    steps: 0,
    elapsed: 0,
    /** Which hotspot the pointer is over, for the cursor label (set by input). */
    hover: null,
    /** A short-lived glow on the hotspot that just answered. */
    flash: null,
    flashTime: 0,
  };

  function reset() {
    state.x = 300;
    state.y = WALK.y;
    state.facing = 1;
    state.walking = false;
    state.walkTarget = null;
    state.pending = null;
    state.flags = { hasLantern: false, lanternLit: false, hasKey: false, hasPage: false, ending: false };
    state.inventory = [];
    state.selected = null;
    state.dialog = INTRO_LINE;
    state.steps = 0;
    state.elapsed = 0;
    state.hover = null;
    state.flash = null;
    state.flashTime = 0;
  }

  /** Walk toward `x`; when she arrives, act on `then` (a target name) if one was given. */
  function walkTo(x, then) {
    state.walkTarget = clampWalk(x);
    state.pending = then || null;
  }

  function say(line) {
    state.dialog = line;
  }

  function flash(target) {
    state.flash = target;
    state.flashTime = 0.6;
  }

  /** The puzzle's heart: what using the selected item (or bare hands) on a target does. */
  function actOn(target) {
    const flags = state.flags;
    const item = state.selected;
    let events = 0;
    state.steps += 1;
    flash(target);

    if (target === 'anselm') {
      if (flags.hasPage && !flags.ending) {
        flags.ending = true;
        say(SUCCESS_LINES.givePage);
        state.selected = null;
        return EVENT_SUCCESS | EVENT_ENDING;
      }
      if (item === ITEM_KEY) { say(WRONG_USE.keyOnAnselm); return EVENT_TALK; }
      if (item === ITEM_LANTERN) { say(WRONG_USE.lanternOnAnselm); return EVENT_TALK; }
      say({ speaker: 'Keeper Anselm', text: anselmLine(flags) });
      return EVENT_TALK;
    }

    if (target === 'desk') {
      if (!flags.hasLantern) {
        flags.hasLantern = true;
        state.inventory.push(ITEM_LANTERN);
        state.selected = ITEM_LANTERN;
        say(SUCCESS_LINES.takeLantern);
        return EVENT_PICKUP | EVENT_SUCCESS;
      }
      if (item === ITEM_KEY) { say(WRONG_USE.keyOnDesk); return 0; }
      if (item === ITEM_LANTERN) { say(WRONG_USE.lanternOnDesk); return 0; }
      say(flags.hasLantern ? LOOK_LINES.deskTaken : LOOK_LINES.desk);
      return 0;
    }

    if (target === 'fireplace') {
      if (item === ITEM_LANTERN && !flags.lanternLit) {
        flags.lanternLit = true;
        say(SUCCESS_LINES.lightLantern);
        return EVENT_SUCCESS;
      }
      if (item === ITEM_LANTERN && flags.lanternLit) { say(WRONG_USE.lanternOnFireplace); return 0; }
      if (item === ITEM_KEY) { say(WRONG_USE.keyOnFireplace); return 0; }
      say(LOOK_LINES.fireplace);
      return 0;
    }

    if (target === 'shelf') {
      if (item === ITEM_LANTERN && flags.lanternLit && !flags.hasKey) {
        flags.hasKey = true;
        state.inventory.push(ITEM_KEY);
        state.selected = ITEM_KEY;
        say(SUCCESS_LINES.findKey);
        return EVENT_PICKUP | EVENT_SUCCESS;
      }
      if (item === ITEM_LANTERN && !flags.lanternLit) { say(WRONG_USE.lanternOnShelfDark); return 0; }
      if (item === ITEM_KEY) { say(WRONG_USE.keyOnShelf); return 0; }
      if (flags.hasKey) { say(LOOK_LINES.shelfKeyTaken); return 0; }
      say(flags.lanternLit ? LOOK_LINES.shelfLit : LOOK_LINES.shelfDark);
      return 0;
    }

    if (target === 'cabinet') {
      if (item === ITEM_KEY && !flags.hasPage) {
        flags.hasPage = true;
        say(SUCCESS_LINES.openCabinet);
        return EVENT_SUCCESS;
      }
      if (item === ITEM_LANTERN) { say(WRONG_USE.lanternOnCabinet); return 0; }
      if (flags.hasPage) { say(LOOK_LINES.cabinetOpen); return 0; }
      say(LOOK_LINES.cabinetLocked);
      return 0;
    }

    if (target === 'window') {
      if (item === ITEM_KEY) { say(WRONG_USE.keyOnWindow); return 0; }
      if (item === ITEM_LANTERN) { say(WRONG_USE.lanternOnWindow); return 0; }
      say(LOOK_LINES.window);
      return 0;
    }
    return events;
  }

  /**
   * A click on a target: Mira walks to it first, then acts. A click on the floor walks there
   * with nothing queued. Returns 0; the action's events surface when she arrives.
   */
  function clickTarget(target) {
    if (!TARGETS.includes(target)) return;
    walkTo(STAND_X[target], target);
  }

  function clickFloor(x) {
    state.pending = null;
    walkTo(x, null);
  }

  /** Keyboard: start walking left (-1) or right (1), or stop (0). */
  function setWalkDirection(direction) {
    if (direction === 0) {
      if (state.walkTarget === null) state.walking = false;
      return;
    }
    state.pending = null;
    state.walkTarget = null;
    state.walking = true;
    state.facing = direction;
    state.x = clampWalk(state.x + direction * PLAYER.speed * (1 / 60));
  }

  function selectItem(item) {
    state.selected = state.selected === item ? null : item;
  }

  /** The nearest target Mira can reach from where she stands, for Enter/Space. */
  function nearestTarget() {
    let best = null;
    let bestDistance = Infinity;
    for (const target of TARGETS) {
      const rect = target === 'anselm' ? NPC : HOTSPOTS[target];
      const centre = rect.x + rect.width / 2;
      const distance = Math.abs(centre - state.x);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = target;
      }
    }
    return bestDistance <= PLAYER.reach + 220 ? best : null;
  }

  /** One fixed step: walk, arrive, and act on whatever was queued. */
  function step(dt) {
    let events = 0;
    if (state.flashTime > 0) state.flashTime = Math.max(0, state.flashTime - dt);
    if (state.flags.ending) return events;
    state.elapsed += dt;

    if (state.walkTarget !== null) {
      const distance = state.walkTarget - state.x;
      const stride = PLAYER.speed * dt;
      state.walking = true;
      if (Math.abs(distance) <= stride) {
        state.x = state.walkTarget;
        state.walkTarget = null;
        state.walking = false;
        if (state.pending !== null) {
          const target = state.pending;
          state.pending = null;
          events |= actOn(target);
        }
      } else {
        state.facing = distance > 0 ? 1 : -1;
        state.x += Math.sign(distance) * stride;
      }
    } else if (!state.walking) {
      state.walking = false;
    }
    return events;
  }

  reset();
  return { state, reset, step, clickTarget, clickFloor, setWalkDirection, selectItem, nearestTarget, actOn };
}
