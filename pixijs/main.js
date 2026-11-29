// A PixiJS game for Arcadible: a full-screen canvas, a stage, its loop, and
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
import { Application, Text } from "pixi.js";

const canvas = document.getElementById("main");
const app = new Application();
let paused = false;
let player = null;
let greeting = null;

// --- Game --------------------------------------------------------------------

function update(dt) {
  // … move things on by dt seconds, check input, keep score …
}

// --- Loop --------------------------------------------------------------------

function tick(ticker) {
  // At most a tenth of a second, so nothing jumps after a stall.
  update(Math.min(ticker.deltaMS / 1000, 0.1));
}

function start() {
  if (paused) return;
  app.start();
}

function stop() {
  app.stop();
}

// --- Canvas ------------------------------------------------------------------

// Sharp at the screen's pixels, up to 2x; drawn in CSS pixels, as pointers are.
function fit() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  app.renderer.resize(width, height);
  greeting?.position.set(width / 2, height / 2);
  app.render();
}

// --- Arcadible ---------------------------------------------------------------

// Keep Arcadible's splash up until the first frame is drawn.
// As your code starts, before anything it awaits.
// https://developer.arcadible.com/build/initialization
await arcadible.init({ splash: true });

// Who's playing: a player, a guest, or `null` off Arcadible.
// https://developer.arcadible.com/build/players
player = arcadible.players.primary;

// The renderer, on the canvas, started by start() once the splash is down.
await app.init({
  canvas,
  antialias: true,
  autoStart: false,
  background: "black",
  resolution: Math.min(window.devicePixelRatio || 1, 2),
});
app.ticker.add(tick);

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
greeting = new Text({
  text: player?.name ? `Hi, ${player.name}!` : "Hi there!",
  style: {
    fill: "white",
    fontFamily: "system-ui, sans-serif",
    fontSize: 24,
    fontWeight: "600",
  },
});
greeting.anchor.set(0.5);
app.stage.addChild(greeting);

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
