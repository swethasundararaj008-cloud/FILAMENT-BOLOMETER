"use strict";

// Initialization
const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

const GameState = Object.freeze({
  TITLE: "TITLE",
  LEVEL_INTRO: "LEVEL_INTRO",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  GAME_COMPLETE: "GAME_COMPLETE",
});

const game = {
  width: canvas.width,
  height: canvas.height,
  elapsed: 0,
  stateElapsed: 0,
  previousTime: 0,
  pointerActive: false,
  pointer: { x: 0, y: 0, inside: false },
  state: GameState.TITLE,
  level: 1,
  particles: [],
};

function initialize() {
  if (!context) {
    throw new Error("HTML5 Canvas is not supported by this browser.");
  }

  context.imageSmoothingEnabled = true;
  createParticles();
  bindInput();
  setState(GameState.TITLE);
  requestAnimationFrame(gameLoop);
}

// Update
function update(deltaTime) {
  game.elapsed += deltaTime;
  game.stateElapsed += deltaTime;

  for (const particle of game.particles) {
    particle.y -= particle.speed * deltaTime;
    particle.x += Math.sin(game.elapsed * particle.drift + particle.phase) * 3 * deltaTime;

    if (particle.y < -10) {
      particle.y = game.height + 10;
      particle.x = (particle.seed * 997) % game.width;
    }
  }

  if (
    game.state === GameState.LEVEL_INTRO &&
    game.stateElapsed >= 1.8
  ) {
    setState(GameState.PLAYING);
  }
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

  drawLaboratory(elapsed);
  drawStateOverlay(elapsed);
}

function createParticles() {
  game.particles = Array.from({ length: 34 }, (_, index) => ({
    x: (index * 193 + 47) % game.width,
    y: (index * 137 + 31) % game.height,
    radius: 1 + (index % 3) * 0.55,
    speed: 5 + (index % 7) * 2,
    drift: 0.35 + (index % 5) * 0.12,
    phase: index * 1.7,
    seed: index + 1,
  }));
}

function drawLaboratory(elapsed) {
  context.save();
  drawWallPanels();
  drawHeatVents();
  drawPipework();
  drawVacuumChambers(elapsed);
  drawControlPanel(elapsed);
  drawAtmosphere();
  context.restore();
}

function drawWallPanels() {
  const wallGradient = context.createLinearGradient(0, 0, 0, game.height);
  wallGradient.addColorStop(0, "#141a20");
  wallGradient.addColorStop(0.55, "#090d12");
  wallGradient.addColorStop(1, "#050709");

  context.fillStyle = wallGradient;
  context.fillRect(0, 0, game.width, game.height);

  context.fillStyle = "rgba(83, 103, 113, 0.18)";
  context.fillRect(0, 80, game.width, 3);
  context.fillRect(0, game.height - 116, game.width, 4);

  context.strokeStyle = "rgba(159, 181, 190, 0.09)";
  context.lineWidth = 2;
  for (let x = 0; x <= game.width; x += 160) {
    context.beginPath();
    context.moveTo(x, 84);
    context.lineTo(x, game.height - 112);
    context.stroke();
  }

  context.fillStyle = "rgba(2, 4, 6, 0.58)";
  context.fillRect(0, game.height - 110, game.width, 110);

  context.fillStyle = "rgba(120, 142, 150, 0.14)";
  for (let x = 20; x < game.width; x += 46) {
    context.fillRect(x, game.height - 80, 28, 3);
  }
}

function drawHeatVents() {
  const ventXs = [54, game.width - 178];

  for (const x of ventXs) {
    context.fillStyle = "#080b0e";
    context.fillRect(x, 112, 124, 154);
    context.strokeStyle = "rgba(138, 164, 173, 0.24)";
    context.lineWidth = 2;
    context.strokeRect(x, 112, 124, 154);

    context.fillStyle = "rgba(112, 137, 146, 0.18)";
    for (let y = 126; y < 252; y += 14) {
      context.fillRect(x + 12, y, 100, 5);
    }

    context.fillStyle = "#e69647";
    context.shadowColor = "#ff9d3d";
    context.shadowBlur = 12;
    context.fillRect(x + 54, 275, 16, 4);
    context.shadowBlur = 0;
  }
}

function drawPipework() {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  const pipes = [
    { points: [[0, 128], [330, 128], [330, 326], [430, 326]], width: 18 },
    { points: [[game.width, 142], [940, 142], [940, 340], [850, 340]], width: 22 },
    { points: [[120, game.height], [120, 500], [430, 500]], width: 14 },
    { points: [[game.width - 120, game.height], [game.width - 120, 500], [850, 500]], width: 14 },
  ];

  for (const pipe of pipes) {
    context.strokeStyle = "#07090b";
    context.lineWidth = pipe.width + 8;
    context.beginPath();
    pipe.points.forEach(([x, y], index) =>
      index === 0 ? context.moveTo(x, y) : context.lineTo(x, y),
    );
    context.stroke();

    context.strokeStyle = "#39464d";
    context.lineWidth = pipe.width;
    context.stroke();

    context.strokeStyle = "rgba(190, 210, 215, 0.16)";
    context.lineWidth = 3;
    context.stroke();
  }

  context.restore();
}

function drawVacuumChambers(elapsed) {
  const chamberData = [
    { x: 334, width: 176, height: 294, phase: 0 },
    { x: 552, width: 176, height: 342, phase: 1.8 },
    { x: 770, width: 176, height: 294, phase: 3.6 },
  ];

  for (const chamber of chamberData) {
    const centerX = chamber.x + chamber.width / 2;
    const chamberTop = game.height * 0.22;
    const chamberBottom = chamberTop + chamber.height;
    const energy = 0.5 + Math.sin(elapsed * 2.4 + chamber.phase) * 0.5;

    context.save();
    context.fillStyle = "rgba(41, 59, 67, 0.42)";
    context.strokeStyle = "rgba(176, 211, 219, 0.42)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(chamber.x + 24, chamberTop);
    context.quadraticCurveTo(chamber.x, chamberTop + 18, chamber.x, chamberTop + 52);
    context.lineTo(chamber.x, chamberBottom - 40);
    context.quadraticCurveTo(chamber.x, chamberBottom, chamber.x + 42, chamberBottom);
    context.lineTo(chamber.x + chamber.width - 42, chamberBottom);
    context.quadraticCurveTo(chamber.x + chamber.width, chamberBottom, chamber.x + chamber.width, chamberBottom - 40);
    context.lineTo(chamber.x + chamber.width, chamberTop + 52);
    context.quadraticCurveTo(chamber.x + chamber.width, chamberTop + 18, chamber.x + chamber.width - 24, chamberTop);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "rgba(198, 229, 235, 0.07)";
    context.beginPath();
    context.moveTo(chamber.x + 34, chamberTop + 30);
    context.lineTo(chamber.x + 58, chamberTop + 30);
    context.lineTo(chamber.x + 32, chamberBottom - 52);
    context.lineTo(chamber.x + 18, chamberBottom - 52);
    context.closePath();
    context.fill();

    context.fillStyle = "#1c252a";
    context.fillRect(centerX - 40, chamberTop - 18, 80, 23);
    context.fillRect(centerX - 40, chamberBottom - 5, 80, 24);

    drawFilament(centerX, chamberTop + 92, chamberBottom - 82, energy);
    context.restore();
  }
}

function drawFilament(x, top, bottom, energy) {
  context.save();
  context.strokeStyle = "#5f6b70";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x - 54, top);
  context.lineTo(x - 54, bottom);
  context.moveTo(x + 54, top);
  context.lineTo(x + 54, bottom);
  context.stroke();

  context.strokeStyle = "#9aa9ad";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x - 54, top);
  context.lineTo(x - 54, bottom);
  context.moveTo(x + 54, top);
  context.lineTo(x + 54, bottom);
  context.stroke();

  context.shadowColor = "#ff9b3d";
  context.shadowBlur = 18 + energy * 18;
  context.strokeStyle = `rgba(255, ${150 + energy * 70}, 76, 0.95)`;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(x - 54, top + 24);
  context.quadraticCurveTo(x - 28, top + 72, x - 48, top + 114);
  context.quadraticCurveTo(x - 10, top + 156, x + 48, top + 114);
  context.quadraticCurveTo(x + 28, top + 72, x + 54, top + 24);
  context.stroke();

  context.shadowBlur = 0;
  context.fillStyle = "#fff1b7";
  context.beginPath();
  context.arc(x, top + 114, 5 + energy * 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawControlPanel(elapsed) {
  const panelX = game.width / 2 - 252;
  const panelY = game.height - 92;
  const panelWidth = 504;
  const panelHeight = 72;
  const pulse = 0.5 + Math.sin(elapsed * 3) * 0.5;

  context.save();
  context.fillStyle = "#111820";
  context.strokeStyle = "rgba(160, 192, 201, 0.36)";
  context.lineWidth = 2;
  context.fillRect(panelX, panelY, panelWidth, panelHeight);
  context.strokeRect(panelX, panelY, panelWidth, panelHeight);

  context.fillStyle = "rgba(25, 42, 48, 0.85)";
  context.fillRect(panelX + 16, panelY + 13, panelWidth - 32, panelHeight - 26);

  for (let index = 0; index < 5; index += 1) {
    const switchX = panelX + 54 + index * 98;
    const active = index === game.level - 1 || index === 2;
    const hover = isPointerNear(switchX, panelY + 36, 24);

    context.fillStyle = active ? "#ff9f43" : "#33444c";
    context.shadowColor = active ? "#ff9f43" : "transparent";
    context.shadowBlur = active ? 12 + pulse * 7 : 0;
    context.beginPath();
    context.arc(switchX, panelY + 36, hover ? 16 : 12, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;

    context.strokeStyle = hover ? "#70e5ff" : "rgba(180, 210, 216, 0.46)";
    context.lineWidth = hover ? 3 : 1;
    context.beginPath();
    context.arc(switchX, panelY + 36, 22, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = active ? "#ffd69a" : "#77858b";
    context.fillRect(switchX - 2, panelY + 11, 4, 13);
  }

  context.restore();
}

function drawAtmosphere() {
  context.save();
  for (const particle of game.particles) {
    const alpha = 0.12 + (particle.seed % 4) * 0.035;
    context.fillStyle = `rgba(157, 194, 204, ${alpha})`;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function isPointerNear(x, y, radius) {
  if (!game.pointer.inside) {
    return false;
  }

  return Math.hypot(game.pointer.x - x, game.pointer.y - y) <= radius;
}

function drawStateOverlay(elapsed) {
  const stateViews = {
    [GameState.TITLE]: {
      title: "TUNGSTEN GLOW",
      detail: "RHYTHM SYSTEM ONLINE",
      instruction: "PRESS ENTER TO BEGIN",
    },
    [GameState.LEVEL_INTRO]: {
      title: `LEVEL ${game.level}`,
      detail: "CALIBRATING TUNGSTEN CORE",
      instruction: "GET READY...",
    },
    [GameState.PLAYING]: {
      title: `LEVEL ${game.level}`,
      detail: "CORE ACTIVE",
      instruction: "PRESS P OR ESC TO PAUSE",
    },
    [GameState.PAUSED]: {
      title: "PAUSED",
      detail: "SYSTEM HOLD",
      instruction: "PRESS P OR ESC TO RESUME",
    },
    [GameState.LEVEL_COMPLETE]: {
      title: "LEVEL COMPLETE",
      detail: "TUNGSTEN CORE STABLE",
      instruction: "PRESS ENTER TO CONTINUE",
    },
    [GameState.GAME_OVER]: {
      title: "GAME OVER",
      detail: "CORE SIGNAL LOST",
      instruction: "PRESS R TO RESTART",
    },
    [GameState.GAME_COMPLETE]: {
      title: "GAME COMPLETE",
      detail: "ALL CORES STABILIZED",
      instruction: "PRESS ENTER TO RETURN TO TITLE",
    },
  };

  const view = stateViews[game.state];
  if (!view) {
    throw new Error(`Unknown game state: ${game.state}`);
  }

  const glow = 14 + Math.sin(elapsed * 2) * 4;

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "700 72px Arial, Helvetica, sans-serif";
  context.fillStyle = "#eef8fb";
  context.shadowColor = "rgba(255, 177, 92, 0.72)";
  context.shadowBlur = glow;
  context.fillText(view.title, game.width / 2, game.height * 0.38);

  context.shadowBlur = 0;
  context.font = "500 18px Arial, Helvetica, sans-serif";
  context.fillStyle = "rgba(190, 214, 222, 0.72)";
  context.fillText(view.detail, game.width / 2, game.height * 0.48);

  context.font = "600 24px Arial, Helvetica, sans-serif";
  context.fillStyle = "#ffb65d";
  context.fillText(view.instruction, game.width / 2, game.height * 0.58);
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

function setState(nextState) {
  if (!Object.values(GameState).includes(nextState)) {
    throw new Error(`Invalid game state: ${nextState}`);
  }

  game.state = nextState;
  game.stateElapsed = 0;
}

function beginGame() {
  game.level = 1;
  setState(GameState.LEVEL_INTRO);
}

function restartGame() {
  game.level = 1;
  game.elapsed = 0;
  setState(GameState.LEVEL_INTRO);
}

function togglePause() {
  if (game.state === GameState.PLAYING) {
    setState(GameState.PAUSED);
  } else if (game.state === GameState.PAUSED) {
    setState(GameState.PLAYING);
  }
}

// Input
function bindInput() {
  window.addEventListener("keydown", handleKeyDown);

  canvas.addEventListener("pointermove", (event) => {
    updatePointerPosition(event);
  });

  canvas.addEventListener("pointerdown", (event) => {
    updatePointerPosition(event);
    game.pointerActive = true;
  });

  canvas.addEventListener("pointerup", () => {
    game.pointerActive = false;
  });

  canvas.addEventListener("pointerleave", () => {
    game.pointer.inside = false;
    game.pointerActive = false;
  });
}

function updatePointerPosition(event) {
  const bounds = canvas.getBoundingClientRect();
  game.pointer.x = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
  game.pointer.y = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
  game.pointer.inside = true;
}

function handleKeyDown(event) {
  if (event.repeat) {
    return;
  }

  switch (event.code) {
    case "Enter":
      if (game.state === GameState.TITLE) {
        beginGame();
      } else if (game.state === GameState.LEVEL_COMPLETE) {
        setState(GameState.LEVEL_INTRO);
      } else if (game.state === GameState.GAME_OVER) {
        restartGame();
      } else if (game.state === GameState.GAME_COMPLETE) {
        setState(GameState.TITLE);
      }
      break;
    case "KeyP":
    case "Escape":
      togglePause();
      break;
    case "KeyR":
      restartGame();
      break;
  }
}

initialize();
