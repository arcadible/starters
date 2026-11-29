// A Babylon.js game for Arcadible: a full-screen canvas, a scene, its loop, and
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
// Each module is imported from its own path, so the build includes only what
// the game uses: importing from "@babylonjs/core" pulls in all of it.
import { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { Engine } from "@babylonjs/core/Engines/engine";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { Scene } from "@babylonjs/core/scene";

const canvas = document.getElementById("main");
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
const camera = new UniversalCamera("camera", new Vector3(0, 0, -10), scene);
let running = false;
let paused = false;
let player = null;
let greeting = null;

// --- Game --------------------------------------------------------------------

function update(dt) {
  // … move things on by dt seconds, check input, keep score …
}

function draw() {
  scene.render();
}

// A line of text, on a plane facing the camera.
function label(text) {
  const art = new DynamicTexture("label", { width: 1024, height: 128 }, scene);
  art.hasAlpha = true;
  const ctx = art.getContext();
  ctx.fillStyle = "white";
  ctx.font = "600 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 512, 64);
  art.update();
  const material = new StandardMaterial("label", scene);
  material.diffuseTexture = art;
  material.emissiveColor = Color3.White();
  material.disableLighting = true;
  material.useAlphaFromDiffuseTexture = true;
  const plane = CreatePlane("label", { width: 8, height: 1 }, scene);
  plane.material = material;
  return plane;
}

// --- Loop --------------------------------------------------------------------

function frame() {
  // At most a tenth of a second, so nothing jumps after a stall.
  update(Math.min(engine.getDeltaTime() / 1000, 0.1));
  draw();
}

function start() {
  if (running || paused) return;
  running = true;
  engine.runRenderLoop(frame);
}

function stop() {
  running = false;
  engine.stopRenderLoop();
}

// --- Canvas ------------------------------------------------------------------

// Sharp at the screen's pixels, up to 2x, and the camera fitted to its shape.
function fit() {
  engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 2));
  engine.resize();
  // The greeting's art, 1024 by 128, at half size: its text 24 CSS pixels.
  const unit = (2 * 10 * Math.tan(camera.fov / 2)) / canvas.clientHeight;
  greeting?.scaling.set(64 * unit, 64 * unit, 1);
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
scene.clearColor = new Color4(0, 0, 0, 1);
camera.setTarget(Vector3.Zero());
greeting = label(player?.name ? `Hi, ${player.name}!` : "Hi there!");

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
