// Every tuning number, colour and layout rectangle in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. The scene is one room: the old library at dusk, seen from the door.

export const FIELD = { width: 1280, height: 720, groundY: 596 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Where Mira walks: the rug between the desk and the shelves. */
export const WALK = { minX: 90, maxX: 1190, y: 560 };

export const PLAYER = {
  width: 46,
  height: 96,
  speed: 240,
  /** How close Mira must stand to a hotspot before she can use it. */
  reach: 150,
};

export const PALETTE = {
  backdrop: '#0d0a14',
  wall: '#3a2a22',
  wallDark: '#2c1f1a',
  wood: '#5a3d28',
  woodDark: '#41291a',
  woodLight: '#7a5636',
  brass: '#d9a441',
  brassLight: '#f2c94c',
  dusk: '#2b2350',
  duskLight: '#574a8a',
  moon: '#f4ead0',
  fire: '#e8722a',
  fireLight: '#f6a93c',
  paper: '#efe3c2',
  ink: '#2e2118',
  cloak: '#3f6d8e',
  cloakDark: '#2c4f68',
  skin: '#e8b98d',
  hair: '#4a2f1d',
  npcRobe: '#6b4a8a',
  npcRobeDark: '#4e3466',
  npcBeard: '#d8d2c4',
  text: '#f2ead8',
  muted: '#b9a98c',
  dialogBg: '#241a12',
  dialogBorder: '#8a6a3f',
  inventoryBg: '#1c130c',
  slotBg: '#2e2114',
  slotSelected: '#d9a441',
  hotspot: '#f2c94c',
  leaf: '#4a7a4a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspot rectangles in field coordinates, left to right. */
export const HOTSPOTS = {
  fireplace: { x: 36, y: 330, width: 190, height: 210, label: 'Fireplace' },
  shelf: { x: 300, y: 130, width: 250, height: 400, label: 'Dusty Bookshelf' },
  desk: { x: 640, y: 330, width: 210, height: 200, label: "Keeper's Desk" },
  cabinet: { x: 1030, y: 150, width: 210, height: 380, label: 'Archive Cabinet' },
  window: { x: 560, y: 90, width: 150, height: 210, label: 'Arched Window' },
};

/** Anselm the keeper stands behind his desk, centre-right. */
export const NPC = { x: 900, y: 330, width: 90, height: 190, label: 'Keeper Anselm' };

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'last-lantern.best-seconds';
