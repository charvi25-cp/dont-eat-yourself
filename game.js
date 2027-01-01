
// DON'T EAT YOURSELF
// Updated beginner-friendly game.js

"use strict";

// 1. Connect JavaScript to HTML
const canvas = document.getElementById("gameCanvas");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const message = document.getElementById("gameMessage");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const captureButton = document.getElementById("captureButton");
const video = document.getElementById("camera");

if (!canvas) {
    throw new Error('Could not find canvas with id="gameCanvas".');
}

const ctx = canvas.getContext("2d");

// 2. Game settings
const grid = 20;
const stepTime = 150;
const growEvery = 2500;
const preyMovesEvery = 3000;

// 3. Game variables
let snake = [];
let dx = grid;
let dy = 0;
let score = 0;
let elapsedSeconds = 0;

let gameStarted = false;
let gameOver = false;
let growNext = false;

let gameLoop = null;
let growthLoop = null;
let preyLoop = null;
let timerLoop = null;

let prey = { x: 300, y: 200 };
let preyActive = false;

const preyImage = new Image();

const snakeHeadImage = new Image();
snakeHeadImage.src = "snake_face.png";

// 4. Reset game
function resetGame() {
    snake = [
        { x: 100, y: 100 },
        { x: 80, y: 100 },
        { x: 60, y: 100 }
    ];

    dx = grid;
    dy = 0;

    score = 0;
    elapsedSeconds = 0;

    gameStarted = false;
    gameOver = false;
    growNext = false;
    preyActive = false;

    prey = { x: 300, y: 200 };

    stopLoops();

    scoreText.textContent = "0";
    timerText.textContent = "00:00";
    message.textContent = "Press Start Game to begin.";

    if (captureButton) {
        captureButton.disabled = true;
    }

    drawScene();
}

// 5. Stop all timers
function stopLoops() {
    clearInterval(gameLoop);
    clearInterval(growthLoop);
    clearInterval(preyLoop);
    clearInterval(timerLoop);

    gameLoop = null;
    growthLoop = null;
    preyLoop = null;
    timerLoop = null;
}

// 6. Start camera
async function startCamera() {

    if (!video || !captureButton) {
        message.textContent =
            "Check camera and capture button IDs in HTML.";
        return;
    }

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {

        message.textContent =
            "Camera needs HTTPS or localhost. Use GitHub Pages or Live Server.";

        return;
    }

    if (video.srcObject) {
        captureButton.disabled = false;
        return;
    }

    try {
        const stream =
            await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

        video.srcObject = stream;
        await video.play();

        captureButton.disabled = false;
        message.textContent =
            "Camera ready! Capture your photo.";

    } catch (error) {
        console.error("Camera error:", error);

        message.textContent =
            "Camera error: " + error.name +
            ". Check browser permission and close other camera apps.";
    }
}

// 7. Start game
function startGame() {

    if (gameStarted) return;

    if (gameOver) {
        resetGame();
    }

    gameStarted = true;
    gameOver = false;

    message.textContent =
        "Survive as long as you can!";

    // Camera starts after clicking Start
    startCamera();

    // Main game loop
    gameLoop = setInterval(drawGame, stepTime);

    // Snake grows every 2.5 seconds
    growthLoop = setInterval(function () {

        if (gameStarted && !gameOver) {
            growNext = true;
        }

    }, growEvery);

    // Photo moves every 3 seconds
    preyLoop = setInterval(function () {

        if (gameStarted && !gameOver && preyActive) {
            movePrey();
        }

    }, preyMovesEvery);

    // Timer and score increase every second
    timerLoop = setInterval(function () {

        if (!gameStarted || gameOver) return;

        elapsedSeconds++;

        score = elapsedSeconds;

        timerText.textContent =
            formatTime(elapsedSeconds);

        scoreText.textContent = score;

    }, 1000);
}

// 8. Format timer
function formatTime(totalSeconds) {

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}

// 9. Move snake
function moveSnake() {

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    // Wall collision
    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= canvas.width ||
        head.y >= canvas.height
    ) {
        endGame();
        return;
    }

    // Photo collision
    if (
        preyActive &&
        head.x === prey.x &&
        head.y === prey.y
    ) {
        endGame();
        return;
    }

    // Self collision
    if (snake.some(segment =>
        segment.x === head.x &&
        segment.y === head.y
    )) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (growNext) {
        growNext = false;
    } else {
        snake.pop();
    }
}

// 10. Draw snake
function drawSnake() {

    snake.forEach(function (segment, index) {

        if (
            index === 0 &&
            snakeHeadImage.complete &&
            snakeHeadImage.naturalWidth > 0
        ) {

            ctx.drawImage(
                snakeHeadImage,
                segment.x,
                segment.y,
                grid,
                grid
            );

        } else {

            ctx.fillStyle =
                index === 0 ? "#b7ef55" : "#65c94a";

            ctx.fillRect(
                segment.x,
                segment.y,
                grid - 2,
                grid - 2
            );
        }
    });
}

// 11. Draw captured photo
function drawPrey() {

    if (
        !preyActive ||
        !preyImage.complete ||
        !preyImage.naturalWidth
    ) {
        return;
    }

    ctx.save();

    ctx.beginPath();

    ctx.arc(
        prey.x + grid / 2,
        prey.y + grid / 2,
        grid / 2,
        0,
        Math.PI * 2
    );

    ctx.clip();

    ctx.drawImage(
        preyImage,
        prey.x,
        prey.y,
        grid,
        grid
    );

    ctx.restore();
}

// 12. Move photo to random position
function movePrey() {

    const columns = Math.floor(canvas.width / grid);
    const rows = Math.floor(canvas.height / grid);

    let candidate;
    let attempts = 0;

    do {

        candidate = {
            x: Math.floor(Math.random() * columns) * grid,
            y: Math.floor(Math.random() * rows) * grid
        };

        attempts++;

    } while (
        snake.some(segment =>
            segment.x === candidate.x &&
            segment.y === candidate.y
        ) && attempts < 100
    );

    prey = candidate;
}

// 13. Draw game
function drawGame() {

    if (!gameStarted || gameOver) return;

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    moveSnake();

    if (gameOver) return;

    drawPrey();
    drawSnake();
}

// 14. Draw starting scene
function drawScene() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawSnake();
}

// 15. Game over
function endGame() {

    if (gameOver) return;

    gameOver = true;
    gameStarted = false;

    stopLoops();

    message.textContent =
        "GAME OVER! Your survival score: " + score;

    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "white";
    ctx.font = "bold 35px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER!",
        canvas.width / 2,
        canvas.height / 2
    );
}

// 16. Capture photo
if (captureButton) {

    captureButton.addEventListener("click", function () {

        if (
            !video ||
            !video.srcObject ||
            video.readyState < 2 ||
            video.videoWidth === 0
        ) {

            message.textContent =
                "Camera isn't ready yet. Wait a moment.";

            return;
        }

        const photoCanvas =
            document.createElement("canvas");

        photoCanvas.width = video.videoWidth;
        photoCanvas.height = video.videoHeight;

        const photoCtx =
            photoCanvas.getContext("2d");

        photoCtx.drawImage(
            video,
            0,
            0,
            photoCanvas.width,
            photoCanvas.height
        );

        preyImage.onload = function () {

            preyActive = true;

            movePrey();

            message.textContent =
                "Photo captured! Avoid your own face!";

            if (gameStarted) {
                drawGame();
            } else {
                drawScene();
            }
        };

        preyImage.onerror = function () {
            message.textContent =
                "Photo couldn't load. Please capture again.";
        };

        preyImage.src =
            photoCanvas.toDataURL("image/png");
    });
}

// 17. Keyboard controls
document.addEventListener("keydown", function (event) {

    const key = event.key;

    const arrowKeys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
    ];

    // Stop webpage scrolling
    if (arrowKeys.includes(key)) {
        event.preventDefault();
    }

    if (!gameStarted || gameOver) return;

    // Prevent reversing into yourself
    if (key === "ArrowUp" && dy === 0) {
        dx = 0;
        dy = -grid;

    } else if (key === "ArrowDown" && dy === 0) {
        dx = 0;
        dy = grid;

    } else if (key === "ArrowLeft" && dx === 0) {
        dx = -grid;
        dy = 0;

    } else if (key === "ArrowRight" && dx === 0) {
        dx = grid;
        dy = 0;
    }
});

// 18. Start button
if (startButton) {
    startButton.addEventListener("click", startGame);
}

// 19. Restart button
if (restartButton) {

    restartButton.addEventListener("click", function () {

        resetGame();
        startGame();

    });
}

// 20. Initial paused state
resetGame();
