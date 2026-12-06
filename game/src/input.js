// Keyboard and pointer input for a point-and-click game. The pointer is the main verb:
// hovering a hotspot names it (the cursor says what will answer), clicking one walks Mira
// there and acts; clicking the floor only walks. The keyboard walks with arrows or A/D,
// Enter/Space acts on the nearest hotspot, 1/2 select inventory, P pauses, M mutes.
// One-shot presses are queued as bit flags and taken once by the loop.
import { FIELD, HOTSPOTS, NPC } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

/** The inventory strip's slots, in field coordinates (must match render.js). */
const SLOT = { size: 48, y: 664 };
const SLOT_X = [150, 344];

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Which target, if any, a field point touches: hotspot, Anselm, or an inventory slot. */
export function targetAt(x, y) {
  for (const name of Object.keys(HOTSPOTS)) {
    if (pointInRect(x, y, HOTSPOTS[name])) return { kind: 'hotspot', name };
  }
  if (pointInRect(x, y, NPC)) return { kind: 'hotspot', name: 'anselm' };
  for (let i = 0; i < SLOT_X.length; i += 1) {
    if (x >= SLOT_X[i] && x <= SLOT_X[i] + SLOT.size && y >= SLOT.y && y <= SLOT.y + SLOT.size) {
      return { kind: 'slot', index: i };
    }
  }
  return null;
}

export function createInput(canvas, world) {
  let left = false;
  let right = false;
  let actions = 0;
  /** The pointer's field coordinates, or null when it has never moved. */
  let pointer = null;
  /** A click the loop has not consumed yet: { kind, name?, index?, x? }. */
  let click = null;

  /** Window point -> field point, through the renderer's letterbox transform. */
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = rect.width * ratio;
    const height = rect.height * ratio;
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    const ox = (width - FIELD.width * scale) / 2;
    const oy = (height - FIELD.height * scale) / 2;
    const px = (event.clientX - rect.left) * ratio;
    const py = (event.clientY - rect.top) * ratio;
    return { x: (px - ox) / scale, y: (py - oy) / scale };
  }

  function updateHover(event) {
    const p = toField(event);
    pointer = p;
    const hit = targetAt(p.x, p.y);
    world.state.hover = hit && hit.kind === 'hotspot' ? hit.name : null;
    if (hit && hit.kind === 'hotspot') {
      const label = hoverLabel(world, hit.name);
      canvas.style.cursor = 'pointer';
      pointer.label = label;
    } else if (hit && hit.kind === 'slot') {
      canvas.style.cursor = 'pointer';
      pointer.label = null;
    } else {
      canvas.style.cursor = 'default';
      pointer.label = null;
    }
  }

  /** What the cursor promises: the plain name, or the use the selected item makes of it. */
  function hoverLabel(world, name) {
    const selected = world.state.selected;
    const titles = {
      fireplace: 'Fireplace',
      shelf: 'Dusty Bookshelf',
      desk: "Keeper's Desk",
      cabinet: 'Archive Cabinet',
      window: 'Arched Window',
      anselm: 'Keeper Anselm',
    };
    if (!selected) return titles[name];
    const item = selected === 'lantern' ? 'Lantern' : 'Brass Key';
    return `Use ${item} on ${titles[name]}`;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (event.code === 'Digit1' || event.code === 'Digit2') {
      const index = event.code === 'Digit1' ? 0 : 1;
      const item = index === 0 ? 'lantern' : 'key';
      if (world.state.inventory.includes(item)) world.selectItem(item);
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });
  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', (event) => {
    updateHover(event);
    const p = toField(event);
    const hit = targetAt(p.x, p.y);
    if (hit && hit.kind === 'hotspot') click = { kind: 'hotspot', name: hit.name };
    else if (hit && hit.kind === 'slot') click = { kind: 'slot', index: hit.index };
    else click = { kind: 'floor', x: p.x };
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The unconsumed click, or null; taking it clears it. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    /** The pointer's field coordinates and hover label, for the renderer. */
    pointer() {
      return pointer;
    },
  };
}
