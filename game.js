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
  state: GameState.TITLE,
  level: 1,
};

function initialize() {
  if (!context) {
    throw new Error("HTML5 Canvas is not supported by this browser.");
  }

  context.imageSmoothingEnabled = true;
  bindInput();
  setState(GameState.TITLE);
  requestAnimationFrame(gameLoop);
}

// Update
function update(deltaTime) {
  game.elapsed += deltaTime;
  game.stateElapsed += deltaTime;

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

  drawLabDetails(elapsed);
  drawStateOverlay(elapsed);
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
