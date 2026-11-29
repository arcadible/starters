// A Phaser game for Arcadible: a full-screen canvas, a scene, its loop, and
// Arcadible's start, splash, and pause, ready for your code in the scene.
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
import * as Phaser from "phaser";

const canvas = document.getElementById("main");
let game = null;
let scene = null;
let paused = false;
let player = null;
let greeting = null;

// --- Game --------------------------------------------------------------------

// The game's scene: Phaser calls preload(), then create(), then update() on
// every frame.
class Main extends Phaser.Scene {
  preload() {
    // … load your files …
  }

  create() {
    scene = this;
    // … build the scene …
    greeting = this.add
      .text(0, 0, player?.name ? `Hi, ${player.name}!` : "Hi there!", {
        color: "white",
        fontFamily: "system-ui, sans-serif",
        fontSize: "24px",
        fontStyle: "600",
      })
      .setOrigin(0.5);
    fit();
  }

  update(time, delta) {
    // At most a tenth of a second, so nothing jumps after a stall.
    update(Math.min(delta / 1000, 0.1));
  }
}

function update(dt) {
  // … move things on by dt seconds, check input, keep score …
}

// --- Loop --------------------------------------------------------------------

function start() {
  if (paused) return;
  game?.resume();
}

function stop() {
  game?.pause();
}

// --- Canvas ------------------------------------------------------------------

// Sharp at the screen's pixels, up to 2x; drawn in CSS pixels, as pointers are.
// Phaser sizes the canvas itself, so this measures the page around it.
function fit() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = document.body.clientWidth;
  const height = document.body.clientHeight;
  game.scale.resize(width * ratio, height * ratio);
  game.scale.setZoom(1 / ratio);
  scene?.cameras.main.setZoom(ratio).centerOn(width / 2, height / 2);
  greeting?.setPosition(width / 2, height / 2).setResolution(ratio);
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

// The game, on the canvas: its scene loads and builds it, and draws the first
// frame. Then fill the screen again on every resize.
game = new Phaser.Game({
  type: Phaser.WEBGL,
  canvas,
  backgroundColor: "#000000",
  scale: { mode: Phaser.Scale.NONE, width: 1, height: 1 },
  scene: Main,
});
await new Promise((resolve) => game.events.once("postrender", resolve));
stop(); // still, behind the splash, until start()
new ResizeObserver(fit).observe(document.body);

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
