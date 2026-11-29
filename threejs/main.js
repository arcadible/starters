// A Three.js game for Arcadible: a full-screen canvas, a scene, its loop, and
// Arcadible's start, splash, and pause, ready for your code in update().
//
// For the rest, recipes: small, complete examples, one feature each, to read
// or start from. https://github.com/arcadible/recipes
//
//   saves-progress    Keep the player's progress, across every new version
//   saves-reset       Let the player start over
//   pause-audio       Music that starts on a tap, and stops on a pause
//   input-keys        Keyboard, pointer, and gamepad, with no stuck keys
//   players-picture   The player's name and picture, and a guest's
//   values-daily      A daily challenge you publish, with no new release
//   links-invite      Invite a friend, straight into your game, by a link
//   wires-room        Players in one room, seeing each other, no server code
//   wires-match       A turn-based match, its moves checked by your function
//   function-hello    Server code Arcadible runs, called from your game
//   server-ticket     Your own server, sure of who's playing
//
// Each one's code: https://raw.githubusercontent.com/arcadible/recipes/main/<recipe>/.arcadible-public/main.js
// Start from one: arc init <project> -t arcadible/recipes/<recipe>

import { arcadible } from "@arcadible/sdk";
import {
  CanvasTexture,
  PerspectiveCamera,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

const canvas = document.getElementById("main");
const renderer = new WebGLRenderer({ canvas, antialias: true });
const scene = new Scene();
const camera = new PerspectiveCamera(50, 1, 0.1, 100);
let last = 0;
let running = false;
let paused = false;
let player = null;
let greeting = null;

// --- Game --------------------------------------------------------------------

function update(dt) {
  // … move things on by dt seconds, check input, keep score …
}

function draw() {
  renderer.render(scene, camera);
}

// A line of text, drawn on a sprite that stays the same size on screen.
function label(text) {
  const art = document.createElement("canvas");
  art.width = 1024;
  art.height = 128;
  const ctx = art.getContext("2d");
  ctx.fillStyle = "white";
  ctx.font = "600 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, art.width / 2, art.height / 2);
  const map = new CanvasTexture(art);
  map.colorSpace = SRGBColorSpace;
  return new Sprite(new SpriteMaterial({ map, sizeAttenuation: false }));
}

// --- Loop --------------------------------------------------------------------

function frame(time) {
  // At most a tenth of a second, so nothing jumps after a stall.
  const dt = Math.min((time - last) / 1000, 0.1);
  last = time;
  update(dt);
  draw();
}

function start() {
  if (running || paused) return;
  running = true;
  last = performance.now();
  renderer.setAnimationLoop(frame);
}

function stop() {
  running = false;
  renderer.setAnimationLoop(null);
}

// --- Canvas ------------------------------------------------------------------

// Sharp at the screen's pixels, up to 2x, and the camera fitted to its shape.
function fit() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  // The greeting's art, 1024 by 128, at half size: its text 24 CSS pixels.
  const unit = (2 * Math.tan((camera.fov * Math.PI) / 360)) / height;
  greeting?.scale.set(512 * unit, 64 * unit, 1);
  draw();
}

// --- Arcadible ---------------------------------------------------------------

// Keep Arcadible's splash up until the first frame is drawn.
// As your code starts, before anything it awaits.
// https://developer.arcadible.com/build/initialization
await arcadible.init({ splash: true });

// Who's playing: a player, a guest, or `null` off Arcadible.
// https://developer.arcadible.com/build/players
player = arcadible.players.primary;

// Arcadible pauses the game when it's hidden, covered, or closing.
// Stop the game; carry on when it resumes.
// https://developer.arcadible.com/build/pausing
arcadible.on("pause", () => {
  paused = true;
  stop();
  // … stop your timers, and silence your audio …
  // … let go of held keys and buttons …
  // … save …
  // https://developer.arcadible.com/build/saves
});
arcadible.on("resume", () => {
  paused = false;
  start();
  // … start your timers, and your audio, again …
});

// … load your files …
// … build the scene …
camera.position.z = 10;
greeting = label(player?.name ? `Hi, ${player.name}!` : "Hi there!");
scene.add(greeting);

// Fill the screen, and again on every resize. This draws the first frame.
fit();
new ResizeObserver(fit).observe(canvas);

// Keep the browser's own gestures off the canvas: no menu on a right-click,
// and no magnifier on a held second tap in iOS Safari.
// https://developer.arcadible.com/build/best-practices#feel-like-a-game-not-a-page
canvas.addEventListener("contextmenu", (event) => event.preventDefault());
canvas.addEventListener("touchstart", (event) => event.preventDefault(), {
  passive: false,
});

// Take the splash down, and start.
// https://developer.arcadible.com/references/arcadible-sdk#splash.hide
await arcadible.splash.hide();
start();
