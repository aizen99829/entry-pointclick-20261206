// Boot and the one loop: clicks and keys are read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and ending. Clicking is the main verb — Mira walks to what was clicked
// and acts when she arrives — and the keyboard walks her and acts on the nearest hotspot.
//
// ?seed=N fixes the dust and book pattern. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createWorld, EVENT_ENDING, EVENT_PICKUP, EVENT_SUCCESS, EVENT_TALK } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Talk to Keeper Anselm. Find the lost page.');
  }

  function playEvents(events) {
    if (events & EVENT_ENDING) {
      screen = SCREEN_ENDING;
      audio.ending();
      const seconds = Math.floor(world.state.elapsed);
      if (best === 0 || seconds < best) {
        best = seconds;
        saveBest(best);
      }
      announce(`The library breathes again. Finished in ${world.state.steps} steps.`);
    } else if (events & EVENT_SUCCESS) audio.success();
    else if (events & EVENT_PICKUP) audio.pickup();
    else if (events & EVENT_TALK) audio.talk();
    if (events !== 0) announce(world.state.dialog.text);
  }

  function handleClick() {
    const click = input.takeClick();
    if (click === null) return;
    audio.unlock();
    if (screen === SCREEN_TITLE || screen === SCREEN_ENDING) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (click.kind === 'slot') {
      const item = click.index === 0 ? 'lantern' : 'key';
      if (world.state.inventory.includes(item)) {
        world.selectItem(item);
        audio.click();
      }
      return;
    }
    if (click.kind === 'hotspot') {
      world.clickTarget(click.name);
      audio.click();
      return;
    }
    if (click.kind === 'floor') world.clickFloor(click.x);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_ENDING) startGame();
      else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (screen === SCREEN_PLAY) {
        const target = world.nearestTarget();
        if (target !== null) {
          world.clickTarget(target);
          audio.click();
        }
      }
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    if (screen === SCREEN_PLAY) {
      const direction = input.direction();
      if (direction !== 0) world.setWalkDirection(direction);
      else world.setWalkDirection(0);
      const events = world.step(STEP);
      playEvents(events);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClick();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, input.pointer());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Last Lantern. Press Space or click to start.');
  requestAnimationFrame(frame);
}

void seed;
if (shot) runShot(shot);
else runGame();
