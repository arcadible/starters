// A blank game for Arcadible: a full-screen canvas, its loop, and Arcadible's
// start, splash, and pause, ready for your code in update() and draw().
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

const canvas = document.getElementById("main");
const ctx = canvas.getContext("2d");
let frameId = 0;
let last = 0;
let paused = false;
let player = null;

// --- Game --------------------------------------------------------------------

function update(dt) {
  // … move things on by dt seconds, check input, keep score …
}

function draw() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);
  // … draw your game, in CSS pixels …
  ctx.fillStyle = "white";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const greeting = player?.name ? `Hi, ${player.name}!` : "Hi there!";
  ctx.fillText(greeting, width / 2, height / 2);
}

// --- Loop --------------------------------------------------------------------

function frame(time) {
  frameId = 0;
  // At most a tenth of a second, so nothing jumps after a stall.
  const dt = Math.min((time - last) / 1000, 0.1);
  last = time;
  update(dt);
  draw();
  if (!paused) frameId = requestAnimationFrame(frame);
}

function start() {
  if (frameId || paused) return;
  last = performance.now();
  frameId = requestAnimationFrame(frame);
}

function stop() {
  cancelAnimationFrame(frameId);
  frameId = 0;
}

// --- Canvas ------------------------------------------------------------------

// Sharp at the screen's pixels, up to 2x; drawn in CSS pixels, as pointers are.
function fit() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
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
