// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world by calling the same actOn() a player would reach by clicking, so the
// frame is what a real game looks like and the same seed always gives the same frame.
// start: the title over the room, Anselm's opening line showing. play: mid-puzzle, lantern
// lit, brass key in the inventory, Mira at the bookshelf, a line of dialogue showing.
// end: the cabinet open, the page given, the ending panel up.
import { STEP } from './config.js';
import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;

/** Walk Mira to a target and let her act, the way a click would. */
function goTo(world, target) {
  world.clickTarget(target);
  for (let i = 0; i < 600; i += 1) {
    world.step(STEP);
    if (world.state.walkTarget === null && world.state.pending === null) break;
  }
}

function settle(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) world.step(STEP);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best time to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    settle(world, START_SECONDS);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    goTo(world, 'desk');
    goTo(world, 'fireplace');
    if (world.state.selected !== 'lantern') world.selectItem('lantern');
    goTo(world, 'shelf');
    // Mira stands at the shelf, key found, dialogue showing, both items in the strip.
    world.state.x = 425;
    world.state.facing = 1;
    settle(world, 2);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  // end: the whole chain, then the page handed to Anselm.
  goTo(world, 'desk');
  goTo(world, 'fireplace');
  if (world.state.selected !== 'lantern') world.selectItem('lantern');
  goTo(world, 'shelf');
  if (world.state.selected !== 'key') world.selectItem('key');
  goTo(world, 'cabinet');
  goTo(world, 'anselm');
  settle(world, 1);
  return { screen: SCREEN_ENDING, best: 187 };
}
