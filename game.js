"use strict";

// Initialization
const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

const game = {
  width: canvas.width,
  height: canvas.height,
  elapsed: 0,
  previousTime: 0,
  pointerActive: false,
};

function initialize() {
  if (!context) {
    throw new Error("HTML5 Canvas is not supported by this browser.");
  }

  context.imageSmoothingEnabled = true;
  bindInput();
  requestAnimationFrame(gameLoop);
}

// Update
function update(deltaTime) {
  game.elapsed += deltaTime;
}

// Render
function render() {
  const { width, height, elapsed } = game;

  context.clearRect(0, 0, width, height);

  const vacuumGradient = context.createRadialGradient(
    width * 0.5,
    height * 0.46,
    20,
    width * 0.5,
    height * 0.46,
    width * 0.62,
  );
  vacuumGradient.addColorStop(0, "#192330");
  vacuumGradient.addColorStop(0.48, "#0b1119");
  vacuumGradient.addColorStop(1, "#030407");

  context.fillStyle = vacuumGradient;
  context.fillRect(0, 0, width, height);

  drawLabDetails(elapsed);
  drawTitle(elapsed);
}

function drawLabDetails(elapsed) {
  const pulse = 0.5 + Math.sin(elapsed * 1.8) * 0.5;

  context.save();
  context.strokeStyle = "rgba(128, 170, 188, 0.12)";
  context.lineWidth = 1;

  for (let x = 0; x <= game.width; x += 80) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, game.height);
    context.stroke();
  }

  for (let y = 0; y <= game.height; y += 80) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(game.width, y);
    context.stroke();
  }

  context.fillStyle = `rgba(255, 180, 88, ${0.16 + pulse * 0.12})`;
  context.beginPath();
  context.arc(game.width / 2, game.height / 2, 8 + pulse * 4, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawTitle(elapsed) {
  const glow = 14 + Math.sin(elapsed * 2) * 4;

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "700 72px Arial, Helvetica, sans-serif";
  context.fillStyle = "#eef8fb";
  context.shadowColor = "rgba(255, 177, 92, 0.72)";
  context.shadowBlur = glow;
  context.fillText("TUNGSTEN GLOW", game.width / 2, game.height * 0.42);

  context.shadowBlur = 0;
  context.font = "500 20px Arial, Helvetica, sans-serif";
  context.fillStyle = "rgba(190, 214, 222, 0.72)";
  context.fillText("RHYTHM SYSTEM ONLINE", game.width / 2, game.height * 0.54);
  context.restore();
}

function gameLoop(timestamp) {
  const deltaTime = game.previousTime
    ? Math.min((timestamp - game.previousTime) / 1000, 0.1)
    : 0;

  game.previousTime = timestamp;
  update(deltaTime);
  render();
  requestAnimationFrame(gameLoop);
}

// Input
function bindInput() {
  window.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      game.pointerActive = true;
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.code === "Space") {
      game.pointerActive = false;
    }
  });

  canvas.addEventListener("pointerdown", () => {
    game.pointerActive = true;
  });

  canvas.addEventListener("pointerup", () => {
    game.pointerActive = false;
  });

  canvas.addEventListener("pointerleave", () => {
    game.pointerActive = false;
  });
}

initialize();
