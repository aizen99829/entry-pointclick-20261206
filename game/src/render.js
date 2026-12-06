// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Everything is painted with canvas
// shapes — no image, font or sound file is loaded, so the scene is the game's own art.
// The room: dusk window, fireplace, dusty shelves, the keeper's desk, the archive cabinet,
// Anselm behind his desk, and Mira walking the rug between them.
import { FIELD, FONT, FONT_UI, HOTSPOTS, NPC, PALETTE, PLAYER } from './config.js';
import { ENDING_LINES, ENDING_TITLE } from './story.js';
import { ITEM_KEY, ITEM_LANTERN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

const DIALOG = { y: 600, height: 56 };
const STRIP = { y: 656, height: 64 };
const SLOT = { size: 48, gap: 16 };

function hash(index) {
  const s = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function wrap(value, maxWidth, size, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (context.measureText(test).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line !== '') lines.push(line);
    return lines.slice(0, 2);
  }

  function rect(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function ellipse(cx, cy, rx, ry, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  }

  function circle(cx, cy, r, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.fill();
  }

  function drawWall() {
    rect(0, 0, FIELD.width, 470, PALETTE.wall);
    rect(0, 0, FIELD.width, 470, 'rgba(0,0,0,0.12)');
    // Wainscot line and picture rail.
    rect(0, 452, FIELD.width, 18, PALETTE.woodDark);
    rect(0, 60, FIELD.width, 8, PALETTE.woodDark);
    // Framed portraits: the library's past keepers.
    for (let i = 0; i < 2; i += 1) {
      const x = i === 0 ? 250 : 1150;
      rect(x - 34, 96, 68, 88, PALETTE.brass);
      rect(x - 28, 102, 56, 76, '#1d2b3a');
      circle(x, 132, 14, PALETTE.skin);
      rect(x - 18, 148, 36, 30, '#3a2a22');
    }
    // Floor and rug.
    rect(0, 470, FIELD.width, 130, '#4a3220');
    rect(0, 470, FIELD.width, 6, PALETTE.woodLight);
    rect(180, 500, 920, 84, '#7a2e2e');
    rect(180, 500, 920, 84, 'rgba(0,0,0,0.15)');
    rect(196, 512, 888, 60, '#8a3a3a');
    rect(196, 512, 888, 4, PALETTE.brass);
    rect(196, 568, 888, 4, PALETTE.brass);
  }

  function drawWindow(state) {
    const w = HOTSPOTS.window;
    // Arch frame.
    context.fillStyle = PALETTE.woodDark;
    context.beginPath();
    context.moveTo(w.x, w.y + w.height);
    context.lineTo(w.x, w.y + 60);
    context.arc(w.x + w.width / 2, w.y + 60, w.width / 2, Math.PI, 0);
    context.lineTo(w.x + w.width, w.y + w.height);
    context.closePath();
    context.fill();
    // Dusk sky.
    const sky = context.createLinearGradient(0, w.y, 0, w.y + w.height);
    sky.addColorStop(0, PALETTE.dusk);
    sky.addColorStop(1, PALETTE.duskLight);
    context.fillStyle = sky;
    context.beginPath();
    context.moveTo(w.x + 10, w.y + w.height - 8);
    context.lineTo(w.x + 10, w.y + 64);
    context.arc(w.x + w.width / 2, w.y + 64, w.width / 2 - 10, Math.PI, 0);
    context.lineTo(w.x + w.width - 10, w.y + w.height - 8);
    context.closePath();
    context.fill();
    // Stars and the moon.
    for (let i = 0; i < 14; i += 1) {
      const sx = w.x + 14 + hash(i) * (w.width - 28);
      const sy = w.y + 20 + hash(i + 40) * 90;
      circle(sx, sy, 1.4, 'rgba(244,234,208,0.9)');
    }
    circle(w.x + w.width - 42, w.y + 52, 20, PALETTE.moon);
    circle(w.x + w.width - 48, w.y + 46, 16, PALETTE.dusk);
    // Rooftops.
    context.fillStyle = '#241a33';
    context.beginPath();
    context.moveTo(w.x + 10, w.y + w.height - 8);
    context.lineTo(w.x + 40, w.y + 158);
    context.lineTo(w.x + 80, w.y + 176);
    context.lineTo(w.x + 120, w.y + 158);
    context.lineTo(w.x + w.width - 10, w.y + w.height - 8);
    context.closePath();
    context.fill();
    // Mullions.
    rect(w.x + w.width / 2 - 3, w.y + 10, 6, w.height - 18, PALETTE.woodDark);
    rect(w.x + 10, w.y + 120, w.width - 20, 6, PALETTE.woodDark);
    void state;
  }

  function drawFireplace(state) {
    const f = HOTSPOTS.fireplace;
    rect(f.x - 8, f.y - 14, f.width + 16, 26, PALETTE.woodDark);
    rect(f.x, f.y, f.width, f.height, '#6b4a35');
    rect(f.x + 24, f.y + 60, f.width - 48, f.height - 60, '#1d1210');
    // Fire: three tongues that flicker with the clock.
    const t = state.elapsed;
    const flames = [
      { x: 0.5, h: 74, c: PALETTE.fire },
      { x: 0.36, h: 52, c: PALETTE.fireLight },
      { x: 0.64, h: 56, c: PALETTE.fireLight },
    ];
    for (const flame of flames) {
      const wobble = Math.sin(t * 7 + flame.x * 20) * 4;
      const cx = f.x + f.width * flame.x + wobble;
      const base = f.y + f.height - 8;
      context.fillStyle = flame.c;
      context.beginPath();
      context.moveTo(cx - 26, base);
      context.quadraticCurveTo(cx - 20, base - flame.h, cx, base - flame.h - 14 - Math.sin(t * 5) * 6);
      context.quadraticCurveTo(cx + 20, base - flame.h, cx + 26, base);
      context.closePath();
      context.fill();
    }
    // Logs and glow.
    rect(f.x + 40, f.y + f.height - 26, f.width - 80, 12, '#3a2416');
    rect(f.x + 52, f.y + f.height - 38, f.width - 104, 10, '#4a2c1a');
    const glow = context.createRadialGradient(f.x + f.width / 2, f.y + f.height - 40, 10, f.x + f.width / 2, f.y + f.height - 40, 190);
    glow.addColorStop(0, 'rgba(246,169,60,0.20)');
    glow.addColorStop(1, 'rgba(246,169,60,0)');
    context.fillStyle = glow;
    context.fillRect(f.x - 140, f.y - 60, f.width + 280, f.height + 160);
    // Candles on the mantel.
    for (let i = 0; i < 3; i += 1) {
      const cx = f.x + 34 + i * 58;
      rect(cx, f.y - 34, 10, 22, PALETTE.paper);
      ellipse(cx + 5, f.y - 40, 4, 7, PALETTE.fireLight);
    }
  }

  function drawShelf(state) {
    const s = HOTSPOTS.shelf;
    rect(s.x - 10, s.y - 8, s.width + 20, s.height + 16, PALETTE.woodDark);
    const bookColors = ['#7a2e2e', '#2e5a7a', '#4a7a4a', '#8a6a3f', '#6b4a8a', '#a34a2e'];
    for (let shelf = 0; shelf < 4; shelf += 1) {
      const y = s.y + 18 + shelf * 96;
      rect(s.x, y + 78, s.width, 10, PALETTE.woodLight);
      let x = s.x + 8;
      let i = 0;
      while (x < s.x + s.width - 14) {
        const bw = 14 + hash(shelf * 31 + i) * 16;
        const bh = 58 + hash(shelf * 17 + i + 5) * 18;
        const tilt = hash(shelf * 13 + i + 9) > 0.9 ? -4 : 0;
        context.save();
        context.translate(x, y + 78);
        context.rotate((tilt * Math.PI) / 180);
        rect(0, -bh, bw - 2, bh, bookColors[Math.floor(hash(shelf * 7 + i) * bookColors.length)]);
        rect(0, -bh + 8, bw - 2, 3, 'rgba(242,201,76,0.7)');
        context.restore();
        x += bw;
        i += 1;
      }
    }
    // The hidden drawer, between two books on the second shelf.
    const dx = s.x + 96;
    const dy = s.y + 18 + 96 + 78;
    if (state.flags.hasKey) {
      rect(dx, dy - 52, 58, 46, '#241608');
      rect(dx, dy - 52, 58, 46, 'rgba(0,0,0,0.4)');
    } else {
      rect(dx, dy - 52, 58, 46, PALETTE.wood);
      circle(dx + 29, dy - 29, 5, PALETTE.brass);
    }
    // Darkness until the lantern is lit.
    if (!state.flags.lanternLit) {
      context.fillStyle = 'rgba(8,6,16,0.72)';
      context.fillRect(s.x - 10, s.y - 8, s.width + 20, s.height + 16);
      text('?', s.x + s.width / 2, s.y + 60, 44, 'rgba(242,234,216,0.5)', 'center', FONT_UI);
    }
  }

  function drawDesk(state) {
    const d = HOTSPOTS.desk;
    rect(d.x - 16, d.y + 96, d.width + 32, 14, PALETTE.woodLight);
    rect(d.x, d.y + 110, d.width, 84, PALETTE.wood);
    rect(d.x, d.y + 110, d.width, 10, PALETTE.woodDark);
    rect(d.x + 12, d.y + 130, 10, 64, PALETTE.woodDark);
    rect(d.x + d.width - 22, d.y + 130, 10, 64, PALETTE.woodDark);
    // Papers, inkwell, quill.
    rect(d.x + 20, d.y + 62, 74, 36, PALETTE.paper);
    rect(d.x + 30, d.y + 70, 54, 3, '#9a8a6a');
    rect(d.x + 30, d.y + 80, 40, 3, '#9a8a6a');
    rect(d.x + 110, d.y + 70, 22, 26, '#1d2b3a');
    context.strokeStyle = PALETTE.paper;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(d.x + 150, d.y + 96);
    context.quadraticCurveTo(d.x + 170, d.y + 60, d.x + 186, d.y + 58);
    context.stroke();
    // The oil lantern, until Mira takes it.
    if (!state.flags.hasLantern) {
      const lx = d.x + 150;
      const ly = d.y + 52;
      rect(lx - 4, ly - 34, 8, 8, PALETTE.brass);
      rect(lx - 16, ly - 26, 32, 40, 'rgba(217,164,65,0.9)');
      rect(lx - 12, ly - 20, 24, 28, '#f4ead0');
      rect(lx - 18, ly + 14, 36, 6, PALETTE.brass);
      ellipse(lx, ly - 38, 12, 5, PALETTE.brass);
    }
  }

  function drawCabinet(state) {
    const c = HOTSPOTS.cabinet;
    rect(c.x - 10, c.y - 8, c.width + 20, c.height + 16, PALETTE.woodDark);
    rect(c.x, c.y, c.width, c.height, PALETTE.wood);
    // Cornice and plinth, so it reads as a cabinet, not a second bookshelf.
    rect(c.x - 6, c.y - 8, c.width + 12, 16, PALETTE.woodLight);
    rect(c.x - 6, c.y + c.height - 6, c.width + 12, 14, PALETTE.woodDark);
    if (state.flags.hasPage) {
      // Right door swung open: dark inside, the lost page glowing on velvet.
      context.fillStyle = '#120b06';
      context.fillRect(c.x + 18, c.y + 16, c.width - 56, c.height - 32);
      const glow = context.createRadialGradient(c.x + c.width / 2, c.y + 190, 4, c.x + c.width / 2, c.y + 190, 110);
      glow.addColorStop(0, 'rgba(242,201,76,0.55)');
      glow.addColorStop(1, 'rgba(242,201,76,0)');
      context.fillStyle = glow;
      context.fillRect(c.x - 40, c.y + 80, c.width + 80, 220);
      rect(c.x + c.width / 2 - 26, c.y + 150, 52, 70, PALETTE.paper);
      rect(c.x + c.width / 2 - 18, c.y + 162, 36, 3, '#9a8a6a');
      rect(c.x + c.width / 2 - 18, c.y + 174, 30, 3, '#9a8a6a');
      rect(c.x + c.width / 2 - 18, c.y + 186, 36, 3, '#9a8a6a');
      // The open door, edge-on at the right.
      rect(c.x + c.width - 30, c.y + 16, 22, c.height - 32, PALETTE.woodLight);
      // The shut left door, with its panels.
      rect(c.x + 14, c.y + 16, c.width / 2 - 26, c.height - 32, '#3a2416');
      rect(c.x + 24, c.y + 30, c.width / 2 - 46, 120, PALETTE.wood);
      rect(c.x + 24, c.y + 170, c.width / 2 - 46, 120, PALETTE.wood);
      circle(c.x + c.width / 2 - 22, c.y + 190, 7, PALETTE.brass);
    } else {
      // Two tall doors with recessed panels and brass knobs, one old lock between them.
      const mid = c.x + c.width / 2;
      rect(c.x + 14, c.y + 16, c.width / 2 - 26, c.height - 32, '#3a2416');
      rect(mid + 12, c.y + 16, c.width / 2 - 26, c.height - 32, '#3a2416');
      rect(c.x + 24, c.y + 30, c.width / 2 - 46, 120, PALETTE.wood);
      rect(c.x + 24, c.y + 170, c.width / 2 - 46, 120, PALETTE.wood);
      rect(mid + 22, c.y + 30, c.width / 2 - 46, 120, PALETTE.wood);
      rect(mid + 22, c.y + 170, c.width / 2 - 46, 120, PALETTE.wood);
      rect(mid - 3, c.y + 16, 6, c.height - 32, PALETTE.woodDark);
      circle(mid - 16, c.y + 190, 8, PALETTE.brass);
      circle(mid + 16, c.y + 190, 8, PALETTE.brass);
      circle(mid, c.y + 190, 16, PALETTE.brass);
      circle(mid, c.y + 190, 7, '#241608');
      rect(mid - 3, c.y + 190, 6, 12, '#241608');
    }
  }

  function drawAnselm(state) {
    const n = NPC;
    const bob = state.flags.ending ? 0 : Math.sin(state.elapsed * 1.2) * 1.5;
    const x = n.x + n.width / 2;
    const feet = n.y + n.height;
    // Robe.
    context.fillStyle = PALETTE.npcRobe;
    context.beginPath();
    context.moveTo(x - 34, feet);
    context.quadraticCurveTo(x - 40, feet - 110, x - 22, feet - 128);
    context.lineTo(x + 22, feet - 128);
    context.quadraticCurveTo(x + 40, feet - 110, x + 34, feet);
    context.closePath();
    context.fill();
    rect(x - 22, feet - 128, 44, 10, PALETTE.npcRobeDark);
    // Arms folded.
    ellipse(x, feet - 96, 26, 12, PALETTE.npcRobeDark);
    // Head, beard, hat.
    circle(x, feet - 148 + bob, 20, PALETTE.skin);
    context.fillStyle = PALETTE.npcBeard;
    context.beginPath();
    context.moveTo(x - 18, feet - 140 + bob);
    context.quadraticCurveTo(x - 14, feet - 104 + bob, x, feet - 100 + bob);
    context.quadraticCurveTo(x + 14, feet - 104 + bob, x + 18, feet - 140 + bob);
    context.closePath();
    context.fill();
    rect(x - 24, feet - 168 + bob, 48, 8, PALETTE.npcRobeDark);
    rect(x - 16, feet - 188 + bob, 32, 22, PALETTE.npcRobeDark);
    // Spectacles.
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x - 8, feet - 150 + bob, 6, 0, Math.PI * 2);
    context.arc(x + 8, feet - 150 + bob, 6, 0, Math.PI * 2);
    context.stroke();
    // Name tag when hovered.
    if (state.hover === 'anselm') text('Keeper Anselm', x, feet - 196 + bob, 18, PALETTE.brassLight, 'center', FONT_UI);
  }

  function drawMira(state) {
    const feet = state.y + 34;
    const x = state.x;
    const bob = state.walking ? Math.abs(Math.sin(state.elapsed * 12)) * 4 : Math.sin(state.elapsed * 2) * 1.5;
    const dir = state.facing;
    // Cloak.
    context.fillStyle = PALETTE.cloak;
    context.beginPath();
    context.moveTo(x - 20, feet);
    context.quadraticCurveTo(x - 24, feet - 58, x - 12, feet - 66);
    context.lineTo(x + 12, feet - 66);
    context.quadraticCurveTo(x + 24, feet - 58, x + 20, feet);
    context.closePath();
    context.fill();
    rect(x - 12, feet - 66, 24, 6, PALETTE.cloakDark);
    // Arm toward the facing side.
    ellipse(x + dir * 18, feet - 44, 8, 14, PALETTE.cloakDark);
    // Head and hair.
    circle(x, feet - 80 + bob * 0.4, 15, PALETTE.skin);
    context.fillStyle = PALETTE.hair;
    context.beginPath();
    context.arc(x, feet - 84 + bob * 0.4, 15, Math.PI, 0);
    context.fill();
    rect(x - 15, feet - 86 + bob * 0.4, 6, 26, PALETTE.hair);
    // Scarf.
    rect(x - 12, feet - 68, 24, 7, '#a34a2e');
    // Lantern light when lit: a warm halo that follows her.
    if (state.flags.lanternLit) {
      const glow = context.createRadialGradient(x, feet - 50, 8, x, feet - 50, 150);
      glow.addColorStop(0, 'rgba(246,169,60,0.28)');
      glow.addColorStop(1, 'rgba(246,169,60,0)');
      context.fillStyle = glow;
      context.fillRect(x - 150, feet - 200, 300, 300);
      const lx = x + dir * 26;
      rect(lx - 3, feet - 52, 6, 6, PALETTE.brass);
      rect(lx - 10, feet - 46, 20, 24, 'rgba(217,164,65,0.95)');
      rect(lx - 7, feet - 42, 14, 16, '#ffe9a8');
    }
  }

  function drawHotspotHints(state, pointer) {
    for (const name of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[name];
      const active = state.hover === name;
      const flashed = state.flash === name && state.flashTime > 0;
      if (!active && !flashed) continue;
      context.save();
      context.setLineDash([8, 6]);
      context.lineWidth = active ? 3 : 2;
      context.strokeStyle = flashed ? `rgba(242,201,76,${0.4 + state.flashTime})` : PALETTE.hotspot;
      context.strokeRect(h.x - 6, h.y - 6, h.width + 12, h.height + 12);
      context.restore();
      if (active) {
        const label = pointer && pointer.label ? pointer.label : h.label;
        const w = context.measureText(label).width + 24;
        context.font = `16px ${FONT_UI}`;
        const tw = context.measureText(label).width + 24;
        void w;
        rect(h.x + h.width / 2 - tw / 2, h.y - 34, tw, 26, 'rgba(20,12,6,0.92)');
        context.strokeStyle = PALETTE.brass;
        context.lineWidth = 1;
        context.strokeRect(h.x + h.width / 2 - tw / 2, h.y - 34, tw, 26);
        text(label, h.x + h.width / 2, h.y - 15, 16, PALETTE.brassLight, 'center', FONT_UI);
      }
    }
    if (state.hover === 'anselm' || (state.flash === 'anselm' && state.flashTime > 0)) {
      context.save();
      context.setLineDash([8, 6]);
      context.lineWidth = 3;
      context.strokeStyle = PALETTE.hotspot;
      context.strokeRect(NPC.x - 6, NPC.y - 6, NPC.width + 12, NPC.height + 12);
      context.restore();
    }
  }

  function drawDialog(state) {
    rect(0, DIALOG.y, FIELD.width, DIALOG.height, PALETTE.dialogBg);
    rect(0, DIALOG.y, FIELD.width, 3, PALETTE.dialogBorder);
    const d = state.dialog;
    if (!d) return;
    const lines = wrap(d.text, FIELD.width - 260, 21, FONT);
    const speaker = d.speaker ? `${d.speaker}: ` : '';
    text(speaker, 24, DIALOG.y + 34, 21, PALETTE.brassLight, 'left');
    const speakerWidth = context.measureText(speaker).width;
    context.font = `21px ${FONT}`;
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(lines[0] || '', 24 + speakerWidth, DIALOG.y + 34);
    if (lines[1]) context.fillText(lines[1], 24 + speakerWidth, DIALOG.y + 56);
    // A small "talking" mark on the speaker's side.
    if (d.speaker === 'Keeper Anselm') text('❝', FIELD.width - 48, DIALOG.y + 38, 26, PALETTE.muted, 'center');
  }

  function drawLanternIcon(x, y, lit) {
    rect(x + 14, y + 2, 6, 6, PALETTE.brass);
    rect(x + 4, y + 8, 26, 28, 'rgba(217,164,65,0.95)');
    rect(x + 8, y + 12, 18, 20, lit ? '#ffe9a8' : '#8a7a5a');
    rect(x + 2, y + 36, 30, 5, PALETTE.brass);
    ellipse(x + 17, y + 2, 10, 4, PALETTE.brass);
  }

  function drawKeyIcon(x, y) {
    context.strokeStyle = PALETTE.brassLight;
    context.lineWidth = 5;
    context.beginPath();
    context.arc(x + 12, y + 14, 8, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 19, y + 19);
    context.lineTo(x + 34, y + 34);
    context.stroke();
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(x + 28, y + 28);
    context.lineTo(x + 34, y + 22);
    context.moveTo(x + 32, y + 32);
    context.lineTo(x + 38, y + 26);
    context.stroke();
  }

  function drawInventory(state) {
    rect(0, STRIP.y, FIELD.width, STRIP.height, PALETTE.inventoryBg);
    rect(0, STRIP.y, FIELD.width, 3, PALETTE.dialogBorder);
    text('Inventory', 24, STRIP.y + 40, 18, PALETTE.muted, 'left', FONT_UI);
    const items = [
      { id: ITEM_LANTERN, name: state.flags.lanternLit ? 'Lit Lantern' : 'Oil Lantern' },
      { id: ITEM_KEY, name: 'Brass Key' },
    ];
    items.forEach((item, index) => {
      const x = 150 + index * (SLOT.size + SLOT.gap + 130);
      const owned = state.inventory.includes(item.id);
      const selected = state.selected === item.id;
      rect(x, STRIP.y + 8, SLOT.size, SLOT.size, owned ? PALETTE.slotBg : '#171008');
      context.strokeStyle = selected ? PALETTE.slotSelected : PALETTE.dialogBorder;
      context.lineWidth = selected ? 3 : 1;
      context.strokeRect(x, STRIP.y + 8, SLOT.size, SLOT.size);
      if (owned) {
        if (item.id === ITEM_LANTERN) drawLanternIcon(x + 7, STRIP.y + 12, state.flags.lanternLit);
        else drawKeyIcon(x + 7, STRIP.y + 14);
      } else {
        text('· · ·', x + SLOT.size / 2, STRIP.y + 38, 18, '#5a4a32', 'center', FONT_UI);
      }
      text(item.name, x + SLOT.size + 10, STRIP.y + 40, 17, owned ? PALETTE.text : '#5a4a32', 'left', FONT_UI);
    });
    const hint = state.selected
      ? `Using ${state.selected === ITEM_LANTERN ? 'the lantern' : 'the brass key'} — click a hotspot, or click the item again to put it away.`
      : 'Click a hotspot to walk to it. Click an item, then a hotspot, to use it.';
    text(hint, FIELD.width - 24, STRIP.y + 40, 15, PALETTE.muted, 'right', FONT_UI);
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const height = 150 + lines.length * 32;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2 - 40;
    context.fillStyle = 'rgba(10,6,4,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    rect(x, y, width, height, PALETTE.dialogBg);
    context.strokeStyle = PALETTE.dialogBorder;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    text(title, FIELD.width / 2, y + 66, 44, PALETTE.brassLight, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 116 + i * 32, 20, PALETTE.text, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 28, 18, PALETTE.brassLight, 'center', FONT_UI);
  }

  /** Paint one frame: the room, then the HUD for the screen the game is on. */
  function draw(state, screen, best, pointer) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWall();
    drawWindow(state);
    drawFireplace(state);
    drawShelf(state);
    drawDesk(state);
    drawCabinet(state);
    drawAnselm(state);
    drawMira(state);
    drawHotspotHints(state, pointer);
    drawDialog(state);
    drawInventory(state);

    // The clock: quiet, top-right.
    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60);
    text(`Steps ${state.steps}   ${minutes}:${String(seconds).padStart(2, '0')}`, FIELD.width - 20, 34, 17, PALETTE.muted, 'right', FONT_UI);
    text('The Last Lantern', 20, 34, 20, PALETTE.brassLight, 'left');

    if (screen === SCREEN_TITLE) {
      drawPanel('The Last Lantern', [
        'A night at the old library. One lost page, one locked cabinet,',
        'and a keeper who has waited fifty years for someone to look.',
        'Click a hotspot to walk to it. Talk to Anselm. Solve it with the story.',
      ], 'Click or press Space to begin');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The fire waits. The books wait.'], 'Press P or click to resume');
    } else if (screen === SCREEN_ENDING) {
      const bestLine = best > 0 ? `Fastest finish: ${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}` : '';
      drawPanel(ENDING_TITLE, [...ENDING_LINES, '', `Finished in ${state.steps} steps, ${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')}.`, bestLine], 'Press Space or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
