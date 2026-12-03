export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 360;
export const GROUND_Y = 300;
export const PLAYER_WIDTH = 42;
export const PLAYER_HEIGHT = 38;
export const WORLD_LENGTH = 3320;

export type EntityKind = "question" | "coin" | "enemy" | "spike" | "platform";

export interface GameEntity {
  kind: EntityKind;
  x: number;
  y: number;
  width: number;
  height: number;
  used?: boolean;
  collected?: boolean;
  defeated?: boolean;
}

export interface GameInput {
  left: boolean;
  right: boolean;
  down: boolean;
  jump: boolean;
}

export interface GameModel {
  elapsed: number;
  distance: number;
  cameraX: number;
  playerX: number;
  playerY: number;
  playerVelocityX: number;
  playerVelocityY: number;
  grounded: boolean;
  crouched: boolean;
  facing: -1 | 1;
  entities: GameEntity[];
  coins: number;
  powerups: number;
  powerTimer: number;
  shieldReady: boolean;
  over: boolean;
  won: boolean;
}

export interface GroundSegment { x: number; width: number }

export const GROUND_SEGMENTS: readonly GroundSegment[] = [
  { x: 0, width: 620 },
  { x: 710, width: 530 },
  { x: 1340, width: 640 },
  { x: 2070, width: 570 },
  { x: 2740, width: 580 },
];

const START_X = 72;
const GRAVITY = 1_460;
const WALK_SPEED = 230;
const POWER_SPEED = 300;
const JUMP_SPEED = 560;
const POWER_JUMP_SPEED = 630;

const LEVEL_ENTITIES: readonly GameEntity[] = [
  { kind: "coin", x: 168, y: 216, width: 18, height: 22 },
  { kind: "question", x: 256, y: 198, width: 34, height: 34 },
  { kind: "coin", x: 340, y: 210, width: 18, height: 22 },
  { kind: "enemy", x: 442, y: GROUND_Y - 28, width: 34, height: 28 },
  { kind: "spike", x: 548, y: GROUND_Y - 21, width: 42, height: 21 },
  { kind: "coin", x: 646, y: 225, width: 18, height: 22 },
  { kind: "platform", x: 820, y: 234, width: 126, height: 14 },
  { kind: "question", x: 864, y: 184, width: 34, height: 34 },
  { kind: "coin", x: 1000, y: 174, width: 18, height: 22 },
  { kind: "enemy", x: 1088, y: GROUND_Y - 28, width: 34, height: 28 },
  { kind: "spike", x: 1166, y: GROUND_Y - 21, width: 42, height: 21 },
  { kind: "coin", x: 1264, y: 216, width: 18, height: 22 },
  { kind: "platform", x: 1462, y: 240, width: 106, height: 14 },
  { kind: "platform", x: 1590, y: 205, width: 92, height: 14 },
  { kind: "question", x: 1644, y: 158, width: 34, height: 34 },
  { kind: "coin", x: 1760, y: 198, width: 18, height: 22 },
  { kind: "enemy", x: 1850, y: GROUND_Y - 28, width: 34, height: 28 },
  { kind: "spike", x: 1920, y: GROUND_Y - 21, width: 42, height: 21 },
  { kind: "coin", x: 2000, y: 220, width: 18, height: 22 },
  { kind: "platform", x: 2184, y: 232, width: 122, height: 14 },
  { kind: "question", x: 2226, y: 178, width: 34, height: 34 },
  { kind: "coin", x: 2360, y: 188, width: 18, height: 22 },
  { kind: "enemy", x: 2464, y: GROUND_Y - 28, width: 34, height: 28 },
  { kind: "spike", x: 2540, y: GROUND_Y - 21, width: 42, height: 21 },
  { kind: "coin", x: 2676, y: 212, width: 18, height: 22 },
  { kind: "platform", x: 2868, y: 236, width: 126, height: 14 },
  { kind: "question", x: 2938, y: 184, width: 34, height: 34 },
  { kind: "coin", x: 3070, y: 198, width: 18, height: 22 },
  { kind: "enemy", x: 3110, y: GROUND_Y - 28, width: 34, height: 28 },
];

const intersects = (a: { x: number; y: number; width: number; height: number }, b: GameEntity) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

function hasGroundAt(x: number): boolean {
  return GROUND_SEGMENTS.some(segment => x >= segment.x && x <= segment.x + segment.width);
}

function supportSurface(x: number, y: number, height: number, entities: GameEntity[]): number | null {
  const centerX = x + PLAYER_WIDTH / 2;
  if (hasGroundAt(centerX) && Math.abs(y + height - GROUND_Y) < 2) return GROUND_Y;
  const platform = entities.find(entity =>
    (entity.kind === "platform" || entity.kind === "question")
    && centerX >= entity.x && centerX <= entity.x + entity.width
    && Math.abs(y + height - entity.y) < 2
  );
  return platform?.y ?? null;
}

export function createGameModel(): GameModel {
  return {
    elapsed: 0,
    distance: 0,
    cameraX: 0,
    playerX: START_X,
    playerY: GROUND_Y - PLAYER_HEIGHT,
    playerVelocityX: 0,
    playerVelocityY: 0,
    grounded: true,
    crouched: false,
    facing: 1,
    entities: LEVEL_ENTITIES.map(entity => ({ ...entity })),
    coins: 0,
    powerups: 0,
    powerTimer: 0,
    shieldReady: false,
    over: false,
    won: false,
  };
}

export function jump(model: GameModel): GameModel {
  if (model.over || model.won || !model.grounded) return model;
  const power = model.powerTimer > 0;
  return {
    ...model,
    playerVelocityY: -(power ? POWER_JUMP_SPEED : JUMP_SPEED),
    grounded: false,
    crouched: false,
  };
}

export function scoreFor(model: GameModel): number {
  return Math.floor(model.distance * 0.35) + model.coins * 100 + model.powerups * 250;
}

/** Advance one bounded simulation step; the level remains independent from React and the browser. */
export function stepGame(model: GameModel, deltaSeconds: number, input: GameInput = { left: false, right: false, down: false, jump: false }): GameModel {
  if (model.over || model.won || deltaSeconds <= 0) return model;

  const dt = Math.min(deltaSeconds, 0.05);
  const elapsed = model.elapsed + dt;
  let entities = model.entities.map(entity => ({ ...entity }));
  let coins = model.coins;
  let powerups = model.powerups;
  let powerTimer = Math.max(0, model.powerTimer - dt);
  let shieldReady = model.shieldReady && powerTimer > 0;
  let playerX = model.playerX;
  let playerY = model.playerY;
  let playerVelocityY = model.playerVelocityY;
  let playerVelocityX = 0;
  let facing = model.facing;
  const direction = Number(input.right) - Number(input.left);
  const powerActive = model.powerTimer > 0;
  const crouched = input.down && model.grounded && !input.jump;
  const playerHeight = crouched ? 27 : PLAYER_HEIGHT;
  if (direction) facing = direction < 0 ? -1 : 1;
  playerVelocityX = direction * (powerActive ? POWER_SPEED : WALK_SPEED);
  playerX = Math.max(0, Math.min(WORLD_LENGTH - PLAYER_WIDTH, playerX + playerVelocityX * dt));

  const oldHeight = model.crouched ? 27 : PLAYER_HEIGHT;
  const supportY = model.grounded ? supportSurface(playerX, model.playerY, oldHeight, model.entities) : null;
  let grounded = supportY !== null;
  if (grounded && (crouched || model.crouched)) playerY = supportY! - playerHeight;
  const startingY = playerY;
  const jumping = input.jump && grounded && !crouched;
  if (jumping) {
    playerVelocityY = -(powerActive ? POWER_JUMP_SPEED : JUMP_SPEED);
    grounded = false;
  }
  if (!grounded) {
    playerVelocityY += GRAVITY * dt;
    playerY += playerVelocityY * dt;
  } else {
    playerVelocityY = 0;
    playerY = Math.min(playerY, GROUND_Y - playerHeight);
  }

  const previousBottom = startingY + playerHeight;
  let nextBottom = playerY + playerHeight;
  const playerBox = () => ({ x: playerX + 5, y: playerY + 3, width: PLAYER_WIDTH - 10, height: playerHeight - 4 });

  for (const entity of entities) {
    if (entity.collected || entity.defeated) continue;
    const horizontalOverlap = playerX + PLAYER_WIDTH - 4 > entity.x && playerX + 4 < entity.x + entity.width;
    if (!horizontalOverlap) continue;
    if ((entity.kind === "platform" || entity.kind === "question") && playerVelocityY >= 0
      && previousBottom <= entity.y + 2 && nextBottom >= entity.y) {
      playerY = entity.y - playerHeight;
      nextBottom = entity.y;
      playerVelocityY = 0;
      grounded = true;
    } else if (entity.kind === "question" && playerVelocityY < 0
      && startingY >= entity.y + entity.height - 1 && playerY <= entity.y + entity.height) {
      playerY = entity.y + entity.height;
      playerVelocityY = 110;
      grounded = false;
      if (!entity.used) {
        entity.used = true;
        powerTimer = 8;
        shieldReady = true;
        powerups += 1;
      }
    }
  }

  const centerX = playerX + PLAYER_WIDTH / 2;
  if (!grounded && playerVelocityY >= 0 && hasGroundAt(centerX) && playerY + playerHeight >= GROUND_Y) {
    playerY = GROUND_Y - playerHeight;
    playerVelocityY = 0;
    grounded = true;
  }

  let over = false;
  for (const entity of entities) {
    if (entity.collected || entity.defeated) continue;
    const box = playerBox();
    if (!intersects(box, entity)) continue;
    if (entity.kind === "coin") {
      entity.collected = true;
      coins += 1;
      continue;
    }
    if (entity.kind !== "enemy" && entity.kind !== "spike") continue;
    const stomped = entity.kind === "enemy" && playerVelocityY > 0 && nextBottom <= entity.y + 12;
    if (stomped) {
      entity.defeated = true;
      playerY = entity.y - playerHeight;
      playerVelocityY = -300;
      grounded = false;
      continue;
    }
    if (shieldReady) {
      entity.defeated = true;
      shieldReady = false;
      playerY = Math.min(playerY, entity.y - playerHeight - 8);
      playerVelocityY = -260;
      grounded = false;
      continue;
    }
    over = true;
    break;
  }

  const won = !over && playerX >= WORLD_LENGTH - 112;
  if (playerY > GAME_HEIGHT + 40) over = true;
  const distance = Math.max(model.distance, playerX);
  const cameraX = Math.max(0, Math.min(WORLD_LENGTH - GAME_WIDTH, playerX - GAME_WIDTH * 0.39));
  return {
    ...model,
    elapsed,
    distance,
    cameraX,
    playerX,
    playerY,
    playerVelocityX,
    playerVelocityY,
    grounded,
    crouched: input.down && grounded,
    facing,
    entities,
    coins,
    powerups,
    powerTimer,
    shieldReady,
    over,
    won,
  };
}

function drawBackground(context: CanvasRenderingContext2D, model: GameModel, reducedMotion: boolean) {
  const sky = context.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, "#151214");
  sky.addColorStop(0.64, "#25181b");
  sky.addColorStop(1, "#351b21");
  context.fillStyle = sky;
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  context.fillStyle = "#eb3842";
  context.globalAlpha = 0.9;
  context.beginPath();
  context.arc(682, 72, 22, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  for (let index = 0; index < 6; index += 1) {
    const drift = reducedMotion ? 0 : model.distance * 0.12;
    const raw = index * 178 - drift;
    const x = ((raw % (GAME_WIDTH + 200)) + GAME_WIDTH + 200) % (GAME_WIDTH + 200) - 100;
    const y = 42 + (index % 3) * 34;
    context.fillStyle = "#f4efe91b";
    context.fillRect(x, y, 42, 8);
    context.fillRect(x + 8, y - 5, 23, 5);
    context.fillRect(x + 13, y + 8, 18, 4);
  }

  const farOffset = reducedMotion ? 0 : (model.cameraX * 0.17) % 420;
  for (let index = -1; index < 4; index += 1) {
    const x = index * 420 - farOffset;
    context.fillStyle = index % 2 ? "#261b20" : "#23191d";
    context.beginPath();
    context.moveTo(x - 50, GROUND_Y);
    context.lineTo(x + 110, 151);
    context.lineTo(x + 240, GROUND_Y);
    context.closePath();
    context.fill();
  }
  const nearOffset = reducedMotion ? 0 : (model.cameraX * 0.32) % 540;
  for (let index = -1; index < 3; index += 1) {
    const x = index * 540 - nearOffset;
    context.fillStyle = "#1b1618";
    context.beginPath();
    context.moveTo(x - 30, GROUND_Y);
    context.lineTo(x + 130, 205);
    context.lineTo(x + 285, GROUND_Y);
    context.closePath();
    context.fill();
  }

  context.strokeStyle = "#eb38421a";
  context.lineWidth = 1;
  for (let x = 24; x < GAME_WIDTH; x += 64) {
    context.beginPath();
    context.moveTo(x, 22);
    context.lineTo(x, GROUND_Y - 8);
    context.stroke();
  }
  context.fillStyle = "#eeeae2";
  context.font = "10px ui-monospace, SFMono-Regular, monospace";
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillText("KV DUCK QUEST", 22, 25);
  context.fillStyle = "#eb3842";
  context.textAlign = "right";
  context.fillText("IDEA / BUILD / REPEAT", GAME_WIDTH - 22, 25);
  context.strokeStyle = "#eb384277";
  context.beginPath();
  context.moveTo(22, 34);
  context.lineTo(GAME_WIDTH - 22, 34);
  context.stroke();
}

function drawGround(context: CanvasRenderingContext2D, model: GameModel) {
  context.fillStyle = "#0a0909";
  context.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
  const offset = Math.floor(model.cameraX) % 36;
  for (const segment of GROUND_SEGMENTS) {
    const left = segment.x - model.cameraX;
    const right = left + segment.width;
    if (right < -4 || left > GAME_WIDTH + 4) continue;
    context.fillStyle = "#7b1f28";
    context.fillRect(left, GROUND_Y, segment.width, 4);
    context.fillStyle = "#321b20";
    context.fillRect(left, GROUND_Y + 4, segment.width, GAME_HEIGHT - GROUND_Y - 4);
    context.fillStyle = "#eb3842";
    context.fillRect(left, GROUND_Y, segment.width, 2);
    for (let x = left - offset; x < right; x += 36) {
      context.fillStyle = "#170f11";
      context.fillRect(x, GROUND_Y + 12, 22, 3);
      context.fillRect(x + 24, GROUND_Y + 24, 9, 3);
    }
  }
  for (let x = 0; x < GAME_WIDTH; x += 14) {
    context.fillStyle = "#eb3842";
    context.globalAlpha = 0.14 + ((x / 14) % 2) * 0.06;
    context.fillRect(x, GROUND_Y + 42, 7, 3);
  }
  context.globalAlpha = 1;
}

function drawPlatform(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  context.fillStyle = "#2b191d";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#eb3842";
  context.fillRect(x, y, width, 3);
  context.strokeStyle = "#120d0e";
  context.lineWidth = 1;
  for (let mark = x + 28; mark < x + width; mark += 32) {
    context.beginPath();
    context.moveTo(mark + 0.5, y + 4);
    context.lineTo(mark + 0.5, y + height);
    context.stroke();
  }
  context.fillStyle = "#211517";
  context.fillRect(x + 12, y + 9, 5, 2);
  context.fillRect(x + 44, y + 9, 5, 2);
}

function drawQuestion(context: CanvasRenderingContext2D, entity: GameEntity, x: number, elapsed: number, reducedMotion: boolean) {
  const bob = reducedMotion || entity.used ? 0 : Math.round(Math.sin(elapsed * 4 + entity.x) * 1.5);
  const y = Math.round(entity.y + bob);
  context.fillStyle = entity.used ? "#433033" : "#98232d";
  context.fillRect(x, y, entity.width, entity.height);
  context.fillStyle = entity.used ? "#b8aaa4" : "#f4efe9";
  context.fillRect(x + 3, y + 3, entity.width - 6, 3);
  context.fillRect(x + 3, y + 3, 3, entity.height - 6);
  context.fillStyle = entity.used ? "#1c1316" : "#3b1b21";
  context.fillRect(x + 6, y + entity.height - 6, entity.width - 9, 3);
  context.fillRect(x + entity.width - 6, y + 6, 3, entity.height - 9);
  context.fillStyle = entity.used ? "#cfc4be" : "#f4efe9";
  context.font = "bold 20px ui-monospace, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(entity.used ? "·" : "?", x + entity.width / 2, y + entity.height / 2 + 1);
}

function drawCoin(context: CanvasRenderingContext2D, entity: GameEntity, x: number, elapsed: number, reducedMotion: boolean) {
  const bob = reducedMotion ? 0 : Math.round(Math.sin(elapsed * 5 + entity.x) * 2);
  const y = Math.round(entity.y + bob);
  context.fillStyle = "#681922";
  context.fillRect(x + 7, y, 5, entity.height);
  context.fillStyle = "#f4efe9";
  context.fillRect(x + 4, y + 2, 10, entity.height - 4);
  context.fillStyle = "#f4efe9";
  context.fillRect(x + 6, y + 5, 2, 8);
  context.fillStyle = "#eb3842";
  context.fillRect(x + 8, y + 5, 2, 12);
}

function drawEnemy(context: CanvasRenderingContext2D, x: number, y: number, model: GameModel) {
  const step = Math.floor(model.elapsed * 7 + x / 18) % 2;
  context.fillStyle = "#150f11";
  context.fillRect(x + 4, y + 22, 28, 6);
  context.fillStyle = "#94232c";
  context.fillRect(x + 6, y + 8, 22, 15);
  context.fillStyle = "#eb3842";
  context.fillRect(x + 10, y + 3, 14, 8);
  context.fillRect(x + 1, y + 13, 6, 6);
  context.fillRect(x + 27, y + 13, 6, 6);
  context.fillStyle = "#eeeae2";
  context.fillRect(x + 12, y + 9, 4, 5);
  context.fillRect(x + 21, y + 9, 4, 5);
  context.fillStyle = "#120d0f";
  context.fillRect(x + 14, y + 11, 2, 3);
  context.fillRect(x + 22, y + 11, 2, 3);
  context.fillStyle = "#eb3842";
  context.fillRect(x + (step ? 7 : 10), y + 22, 7, 5);
  context.fillRect(x + (step ? 23 : 19), y + 22, 7, 5);
}

function drawSpike(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const count = Math.max(1, Math.floor(width / 14));
  context.fillStyle = "#eb3842";
  for (let index = 0; index < count; index += 1) {
    const left = x + index * (width / count);
    const unit = width / count;
    context.beginPath();
    context.moveTo(left, y + height);
    context.lineTo(left + unit / 2, y);
    context.lineTo(left + unit, y + height);
    context.closePath();
    context.fill();
  }
  context.fillStyle = "#f4efe9";
  context.fillRect(x, y + height - 2, width, 2);
}

function drawDuck(context: CanvasRenderingContext2D, model: GameModel, reducedMotion: boolean) {
  const screenX = Math.round(model.playerX - model.cameraX);
  const y = Math.round(model.playerY);
  const h = model.crouched ? 27 : PLAYER_HEIGHT;
  const walkFrame = reducedMotion || !model.grounded || model.playerVelocityX === 0 ? 0 : Math.floor(model.elapsed * 10) % 2;
  const bob = reducedMotion || !model.grounded || model.crouched ? 0 : Math.round(Math.sin(model.elapsed * 15) * 1.3);

  context.fillStyle = "#05050788";
  context.fillRect(screenX + 8, GROUND_Y - 2, 28, 4);
  context.save();
  if (model.facing < 0) {
    context.translate(screenX * 2 + PLAYER_WIDTH, 0);
    context.scale(-1, 1);
  }
  const top = y + bob + (model.crouched ? 5 : 0);
  const duckBody = model.powerTimer > 0 ? "#fff9f5" : "#f4efe9";
  const duckShade = model.powerTimer > 0 ? "#d5c5be" : "#b5a8a3";
  context.fillStyle = duckShade;
  context.fillRect(screenX + 5, top + 18, 27, 14);
  context.fillRect(screenX + 13, top + 8, 19, 17);
  context.fillStyle = duckBody;
  context.fillRect(screenX + 7, top + 15, 25, 14);
  context.fillRect(screenX + 13, top + 5, 18, 18);
  context.fillRect(screenX + 18, top + 2, 11, 6);
  context.fillRect(screenX + 3, top + 18, 7, 8);
  context.fillRect(screenX + 11, top + 27, 7, 4);
  context.fillRect(screenX + 24, top + 27, 7, 4);
  context.fillStyle = "#f4efe9";
  context.fillRect(screenX + 25, top + 9, 5, 6);
  context.fillStyle = "#0a0909";
  context.fillRect(screenX + 28, top + 11, 2, 3);
  context.fillStyle = "#eb3842";
  context.fillRect(screenX + 29, top + 16, 10, 5);
  context.fillRect(screenX + 34, top + 18, 6, 3);
  context.fillStyle = "#f4efe9";
  context.fillRect(screenX + 14, top + 18, 16, 3);
  context.fillStyle = "#eb3842";
  context.fillRect(screenX + 15, top + 2, 12, 4);
  context.fillRect(screenX + 18, top, 7, 3);
  context.fillStyle = "#211517";
  context.fillRect(screenX + (walkFrame ? 13 : 16), top + 31, 7, 5);
  context.fillRect(screenX + (walkFrame ? 25 : 22), top + 31, 7, 5);
  context.fillStyle = "#f4efe9";
  context.fillRect(screenX + (walkFrame ? 10 : 13), top + 35, 10, 3);
  context.fillRect(screenX + (walkFrame ? 22 : 19), top + 35, 10, 3);
  if (model.powerTimer > 0) {
    context.strokeStyle = "#eb384299";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(screenX + PLAYER_WIDTH / 2, top + h / 2, 28 + Math.sin(model.elapsed * 6) * (reducedMotion ? 0 : 2), 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

function drawFinish(context: CanvasRenderingContext2D, cameraX: number) {
  const x = Math.round(WORLD_LENGTH - 92 - cameraX);
  if (x < -24 || x > GAME_WIDTH + 24) return;
  context.fillStyle = "#1b1618";
  context.fillRect(x + 8, GROUND_Y - 106, 5, 106);
  context.fillStyle = "#f4efe9";
  context.fillRect(x + 13, GROUND_Y - 102, 38, 22);
  context.fillStyle = "#eb3842";
  context.fillRect(x + 13, GROUND_Y - 102, 20, 11);
  context.fillRect(x + 32, GROUND_Y - 91, 19, 11);
  context.fillStyle = "#f4efe9";
  context.font = "bold 9px ui-monospace, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("KV", x + 32, GROUND_Y - 91);
}

/** Draw the current model into the fixed-size logical canvas. */
export function drawGame(canvas: HTMLCanvasElement, model: GameModel, reducedMotion = false): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground(context, model, reducedMotion);
  drawGround(context, model);

  for (const entity of model.entities) {
    if (entity.collected || entity.defeated) continue;
    const x = Math.round(entity.x - model.cameraX);
    if (x + entity.width < -8 || x > GAME_WIDTH + 8) continue;
    if (entity.kind === "question") drawQuestion(context, entity, x, model.elapsed, reducedMotion);
    else if (entity.kind === "coin") drawCoin(context, entity, x, model.elapsed, reducedMotion);
    else if (entity.kind === "platform") drawPlatform(context, x, entity.y, entity.width, entity.height);
    else if (entity.kind === "enemy") drawEnemy(context, x, entity.y, model);
    else drawSpike(context, x, entity.y, entity.width, entity.height);
  }

  drawFinish(context, model.cameraX);
  drawDuck(context, model, reducedMotion);

  if (model.powerTimer > 0) {
    context.fillStyle = "#f4efe9";
    context.font = "bold 9px ui-monospace, monospace";
    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    context.fillText("POWER / ON", 23, GAME_HEIGHT - 15);
    context.fillStyle = "#24171a";
    context.fillRect(112, GAME_HEIGHT - 23, 88, 6);
    context.fillStyle = "#eb3842";
    context.fillRect(112, GAME_HEIGHT - 23, 88 * Math.min(1, model.powerTimer / 8), 6);
  }
}
