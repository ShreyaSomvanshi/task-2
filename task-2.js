const gameContainer = document.getElementById('game-container');
const scoreDisplay = document.getElementById('score');
const livesDisplay = document.getElementById('lives');
const paddle = document.getElementById('paddle');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
let GAME_WIDTH = gameContainer.offsetWidth;
let GAME_HEIGHT = gameContainer.offsetHeight;
const PADDLE_RELATIVE_HEIGHT = 0.03;
const PADDLE_RELATIVE_WIDTH = 0.25;
const BLOB_RELATIVE_SIZE = 0.10;
let PADDLE_HEIGHT = GAME_HEIGHT * PADDLE_RELATIVE_HEIGHT;
let BLOB_SIZE = GAME_WIDTH * BLOB_RELATIVE_SIZE;
const PADDLE_COLORS = ['#e91e63', '#4fc3f7', '#8bc34a', '#ffeb3b'];
let score = 0;
let lives = 3;
let blobs = [];
let FALL_SPEED = 2;
let gameOver = false;
let difficultyLevel = 0;
let lastBlobTime = 0;
let BLOB_SPAWN_INTERVAL = 700;
let currentPaddleColorIndex = 0;
let currentPaddleColor = PADDLE_COLORS[currentPaddleColorIndex];
let paddleX = 0; 
let movingLeft = false;
let movingRight = false;
let gameInterval;
const FRAME_RATE = 1000 / 60; 
const Score_sound = new Audio('\sound\coin-collision-sound-342335.mp3')
function Dimensions() {
    GAME_WIDTH = gameContainer.offsetWidth;
    GAME_HEIGHT = gameContainer.offsetHeight;
    PADDLE_HEIGHT = GAME_HEIGHT * PADDLE_RELATIVE_HEIGHT;
    BLOB_SIZE = GAME_WIDTH * BLOB_RELATIVE_SIZE;
    paddle.style.height = `${PADDLE_HEIGHT}px`;
    paddle.style.width = `${GAME_WIDTH * PADDLE_RELATIVE_WIDTH}px`;
    paddleX = Math.max(0, Math.min(GAME_WIDTH - paddle.offsetWidth, paddleX));
    paddle.style.left = `${paddleX}px`;
}
function createBlob() {
    const blobElement = document.createElement('div');
    blobElement.classList.add('blob');
    const randomColorIndex = Math.floor(Math.random() * PADDLE_COLORS.length);
    const blobColor = PADDLE_COLORS[randomColorIndex];
    blobElement.style.backgroundColor = blobColor;
    blobElement.style.width = `${BLOB_SIZE}px`;
    blobElement.style.height = `${BLOB_SIZE}px`;
    const randomX = Math.random() * (GAME_WIDTH - BLOB_SIZE);
    blobElement.style.left = `${randomX}px`;
    blobElement.style.top = `0px`;
    gameContainer.appendChild(blobElement);
    blobs.push({
        element: blobElement,
        color: blobColor,
        x: randomX,
        y: 0,
        size: BLOB_SIZE,
    });
}
function updatePaddle() {
    if (movingLeft) {
        paddleX = Math.max(0, paddleX - 5);
    }
    if (movingRight) {
        paddleX = Math.min(GAME_WIDTH - paddle.offsetWidth, paddleX + 5);
    }
    paddle.style.left = `${paddleX}px`;
}
function updateBlobs() {
    for (let i = blobs.length - 1; i >= 0; i--) {
        const blob = blobs[i];
        blob.y += FALL_SPEED;
        blob.element.style.top = `${blob.y}px`;
        const paddleLeft = paddle.offsetLeft;
        const paddleTop = paddle.offsetTop;
        const paddleRight = paddleLeft + paddle.offsetWidth;
        const blobLeft = blob.x;
        const blobRight = blob.x + blob.size;
        const blobTop = blob.y;
        const blobBottom = blob.y + blob.size;
        const isCollidingWithPaddle =
            blobBottom >= paddleTop &&
            blobTop <= (paddleTop + PADDLE_HEIGHT) &&
            blobRight >= paddleLeft &&
            blobLeft <= paddleRight;
        if (isCollidingWithPaddle) {
            blob.element.style.transition = 'opacity 0.2s ease-out, transform 0.2s ease-out';
            blob.element.style.opacity = '0';
            blob.element.style.transform = 'scale(0)';
            setTimeout(() => {
                blob.element.remove();
            }, 200);
            blobs.splice(i, 1);
            if (blob.color === currentPaddleColor) {
                score += 10;
                scoreDisplay.textContent = `Score: ${score}`;
                Score_sound.currentTime = 0;
                Score_sound.play();
            } else {
                lives--;
                livesDisplay.textContent = `Lives: ${lives}`;
                if (lives <= 0) {
                    gameOver = true;
                }
            }
        } else if (blob.y > GAME_HEIGHT) {
            blob.element.style.transition = 'opacity 0.2s ease-out, transform 0.2s ease-out';
            blob.element.style.opacity = '0';
            blob.element.style.transform = 'translateY(20px)';
            setTimeout(() => {
                blob.element.remove();
            }, 200);
            blobs.splice(i, 1);
            lives--;
            livesDisplay.textContent = `Lives: ${lives}`;
            if (lives <= 0) {
                gameOver = true;
            }
        }
    }
}
function gameLoop() {
    const currentTime = performance.now(); 
    if (gameOver) {
        clearInterval(gameInterval);
        gameOverScreen.style.display = 'flex';
        finalScoreDisplay.textContent = `Your Score: ${score}`;
        return;
    }
    updatePaddle();
    if (currentTime - lastBlobTime > BLOB_SPAWN_INTERVAL) {
        createBlob();
        lastBlobTime = currentTime;
    }
    updateBlobs();
    increaseDifficulty
}
function startGame() {
    Dimensions(); 
    paddleX = GAME_WIDTH * 0.5 - (paddle.offsetWidth * 0.5);
    paddle.style.left = `${paddleX}px`;
    paddle.style.backgroundColor = currentPaddleColor; 
    scoreDisplay.textContent = `Score: ${score}`; 
    livesDisplay.textContent = `Lives: ${lives}`; 
    gameOverScreen.style.display = 'none'; 
    gameInterval = setInterval(gameLoop, FRAME_RATE);
}
function increaseDifficulty() {
    if (score > 0 && Math.floor(score / 100) > difficultyLevel) {
        difficultyLevel = Math.floor(score / 100);
        FALL_SPEED = Math.min(2 + difficultyLevel * 0.5, 7);
        BLOB_SPAWN_INTERVAL = Math.max(300, 700 - difficultyLevel * 50);
    }
}
function resetGame() {
    clearInterval(gameInterval); 
    gameOverScreen.style.display = 'none';
    blobs.forEach(blob => blob.element.remove());
    blobs = [];
    score = 0;
    lives = 3;
    FALL_SPEED = 2;
    gameOver = false;
    difficultyLevel = 0;
    BLOB_SPAWN_INTERVAL = 700;
    lastBlobTime = 0;
    currentPaddleColorIndex = 0;
    currentPaddleColor = PADDLE_COLORS[currentPaddleColorIndex];
    movingLeft = false;
    movingRight = false;
    startGame();
}
document.addEventListener('keydown', (event) => {
    if (gameOver) return;
    if (event.code === 'Space' || event.code === 'ArrowUp') {
        currentPaddleColorIndex = (currentPaddleColorIndex + 1) % PADDLE_COLORS.length;
        currentPaddleColor = PADDLE_COLORS[currentPaddleColorIndex];
        paddle.style.backgroundColor = currentPaddleColor;
    }
    else if (event.code ==='ArrowLeft' ) {
        movingLeft = true; 
    }
    else if (event.code ==='ArrowRight' ) {
        movingRight = true;
    }
});
document.addEventListener('keyup', (event) => {
    if (gameOver) return;

    if (event.code === 'ArrowLeft') {
        movingLeft = false;
    }
    else if (event.code === 'ArrowRight') {
        movingRight = false;
    }
});
restartButton.addEventListener('click', resetGame);
window.addEventListener('resize', Dimensions);
startGame();