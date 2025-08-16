const startBtn = document.getElementById('startBtn');
const player = document.getElementById('player');
const gameArea = document.getElementById('gameArea');
const scoreSpan = document.getElementById('score');
const levelSpan = document.getElementById('level');
const message = document.getElementById('message');

let obstacles = [];
let score = 0;
let level = 1;
let gameSpeed = 2.5;
let gameRunning = false;
let playerPos = { x: 0, y: 0 };
const playerSize = 50;
let keys = {};

const OBSTACLE_MIN_SIZE = 40;
const OBSTACLE_MAX_SIZE = 120;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Labirint shakllar uchun, har xil o'lchamdagi to'siqlar yaratamiz
function createObstacle() {
  const obstacle = document.createElement('div');
  obstacle.classList.add('obstacle');

  // Tasodifiy kenglik va balandlik
  const width = randomInt(OBSTACLE_MIN_SIZE, OBSTACLE_MAX_SIZE);
  const height = randomInt(OBSTACLE_MIN_SIZE, OBSTACLE_MAX_SIZE);

  // O'yin maydonining o'lchamlari
  const maxX = gameArea.clientWidth;
  const maxY = gameArea.clientHeight;

  // Tasodifiy boshlang'ich nuqta, maydonga to'liq sig'adigan qilib
  const x = maxX + randomInt(50, 300);
  const y = randomInt(0, maxY - height);

  obstacle.style.width = width + 'px';
  obstacle.style.height = height + 'px';
  obstacle.style.left = x + 'px';
  obstacle.style.top = y + 'px';

  gameArea.appendChild(obstacle);

  return { elem: obstacle, x, y, width, height };
}

function updateObstacles() {
  obstacles.forEach((obs, index) => {
    obs.x -= gameSpeed;
    if (obs.x + obs.width < 0) {
      obs.elem.remove();
      obstacles.splice(index, 1);
      score++;
      scoreSpan.textContent = score;
      if (score % 15 === 0) {
        levelUp();
      }
    } else {
      obs.elem.style.left = obs.x + 'px';
    }
  });
}

function levelUp() {
  level++;
  levelSpan.textContent = level;
  gameSpeed += 0.5;
  // Darajaga qarab to'siqlar ko'payadi, tezligi oshadi
  if (obstacleInterval) clearInterval(obstacleInterval);
  obstacleInterval = setInterval(() => {
    if (gameRunning) {
      obstacles.push(createObstacle());
    }
  }, Math.max(600 - level * 40, 250));
}

function rectsOverlap(r1, r2) {
  return !(
    r2.x > r1.x + r1.width ||
    r2.x + r2.width < r1.x ||
    r2.y > r1.y + r1.height ||
    r2.y + r2.height < r1.y
  );
}

function gameOver() {
  gameRunning = false;
  message.style.display = 'block';
  message.textContent = `O‘yin tugadi! Ball: ${score} Level: ${level}`;
  startBtn.disabled = false;
  clearInterval(obstacleInterval);
}

function movePlayer() {
  if (!gameRunning) return;

  const maxX = gameArea.clientWidth - playerSize;
  const maxY = gameArea.clientHeight - playerSize;

  if (keys['ArrowLeft'] || keys['a']) {
    playerPos.x -= 6;
    if (playerPos.x < 0) playerPos.x = 0;
  }
  if (keys['ArrowRight'] || keys['d']) {
    playerPos.x += 6;
    if (playerPos.x > maxX) playerPos.x = maxX;
  }
  if (keys['ArrowUp'] || keys['w']) {
    playerPos.y -= 6;
    if (playerPos.y < 0) playerPos.y = 0;
  }
  if (keys['ArrowDown'] || keys['s']) {
    playerPos.y += 6;
    if (playerPos.y > maxY) playerPos.y = maxY;
  }

  player.style.left = playerPos.x + 'px';
  player.style.top = playerPos.y + 'px';
}

function checkCollision() {
  const playerRect = {
    x: playerPos.x,
    y: playerPos.y,
    width: playerSize,
    height: playerSize,
  };

  for (const obs of obstacles) {
    const obsRect = {
      x: obs.x,
      y: obs.y,
      width: obs.width,
      height: obs.height,
    };

    if (rectsOverlap(playerRect, obsRect)) {
      gameOver();
      break;
    }
  }
}

function gameLoop() {
  if (!gameRunning) return;

  movePlayer();
  updateObstacles();
  checkCollision();

  requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', () => {
  if (gameRunning) return;

  obstacles.forEach(o => o.elem.remove());
  obstacles = [];
  score = 0;
  level = 1;
  gameSpeed = 2.5;
  scoreSpan.textContent = score;
  levelSpan.textContent = level;
  message.style.display = 'none';

  playerPos.x = gameArea.clientWidth / 2 - playerSize / 2;
  playerPos.y = gameArea.clientHeight / 2 - playerSize / 2;
  player.style.left = playerPos.x + 'px';
  player.style.top = playerPos.y + 'px';

  gameRunning = true;
  startBtn.disabled = true;

  obstacleInterval = setInterval(() => {
    if (gameRunning) {
      obstacles.push(createObstacle());
    }
  }, 1200);

  gameLoop();
});

window.addEventListener('keydown', e => {
  keys[e.key] = true;
});

window.addEventListener('keyup', e => {
  keys[e.key] = false;
});

window.addEventListener('resize', () => {
  if (!gameRunning) return;
  const maxX = gameArea.clientWidth - playerSize;
  const maxY = gameArea.clientHeight - playerSize;

  if (playerPos.x > maxX) playerPos.x = maxX;
  if (playerPos.y > maxY) playerPos.y = maxY;

  player.style.left = playerPos.x + 'px';
  player.style.top = playerPos.y + 'px';
});
