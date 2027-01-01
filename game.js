
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const gameMessage = document.getElementById("gameMessage");

const snakeHeadImage = new Image();
snakeHeadImage.src = "snake_face.png";

const preyImage = new Image();
preyImage.src = "girl.jpg";

let prey = { x: 0, y: 0 };
let preyActive = true;

let snake;
let dx;
let dy;
let gameOver = false;
let gameStarted = false;
let growNext = false;

let gameInterval = null;
let growthInterval = null;
let preyInterval = null;

// Give the girl a random position
function movePrey() {
    let newX, newY;

    do {
        newX = Math.floor(Math.random() * 25) * 20;
        newY = Math.floor(Math.random() * 20) * 20;
    } while (
        snake.some(segment =>
            segment.x === newX && segment.y === newY
        )
    );

    prey.x = newX;
    prey.y = newY;
}

// Draw the girl
function drawPrey() {
    if (preyImage.complete && preyImage.naturalWidth > 0) {
        ctx.drawImage(preyImage, prey.x, prey.y, 30, 30);
    }
}

// Show girl when image loads
preyImage.onload = function() {
    if (!gameStarted && !gameOver) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawSnake();
        drawPrey();
    }
};

// Reset game
function resetGame() {
    snake = [
        { x: 100, y: 100 },
        { x: 80, y: 100 },
        { x: 60, y: 100 }
    ];

    preyActive = true;
    movePrey();

    dx = 20;
    dy = 0;

    gameOver = false;
    gameStarted = false;
    growNext = false;

    clearInterval(gameInterval);
    clearInterval(growthInterval);
    clearInterval(preyInterval);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawSnake();
    drawPrey();

    gameMessage.textContent = "Press Start Game to begin.";
}

// Draw snake
function drawSnake() {
    snake.forEach((segment, index) => {
        if (
            index === 0 &&
            snakeHeadImage.complete &&
            snakeHeadImage.naturalWidth > 0
        ) {
            ctx.drawImage(
                snakeHeadImage,
                segment.x - 5,
                segment.y - 5,
                30,
                30
            );
        } else {
            ctx.fillStyle = "#55BB55";
            ctx.fillRect(segment.x, segment.y, 18, 18);
        }
    });
}

// Move snake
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

    // Girl collision
    if (
        preyActive &&
        head.x === prey.x &&
        head.y === prey.y
    ) {
        endGame();
        return;
    }

    // Self collision
    if (
        snake.some(segment =>
            segment.x === head.x && segment.y === head.y
        )
    ) {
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

// Draw game
function drawGame() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    moveSnake();

    if (!gameOver) {
        drawPrey();
        drawSnake();
    }
}

// Start game
function startGame() {
    if (gameStarted || gameOver) return;

    gameStarted = true;

    gameMessage.textContent =
        "Game started! Don't eat yourself!";

    gameInterval = setInterval(drawGame, 150);

    // Snake grows every 2.5 seconds
    growthInterval = setInterval(function() {
        if (!gameOver) {
            growNext = true;
        }
    }, 2500);

    // GIRL CHANGES POSITION EVERY 2 SECONDS
    preyInterval = setInterval(function() {
        if (!gameOver) {
            movePrey();
        }
    }, 2000);
}

// Game over
function endGame() {
    gameOver = true;
    gameStarted = false;

    clearInterval(gameInterval);
    clearInterval(growthInterval);
    clearInterval(preyInterval);

    ctx.fillStyle = "white";
    ctx.font = "35px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER!",
        canvas.width / 2,
        canvas.height / 2
    );

    gameMessage.textContent =
        "Game over! Press Restart Game.";
}

// Keyboard controls
document.addEventListener("keydown", function(event) {

    if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    if (!gameStarted || gameOver) return;

    if (event.key === "ArrowUp" && dy === 0) {
        dx = 0;
        dy = -20;
    }

    else if (event.key === "ArrowDown" && dy === 0) {
        dx = 0;
        dy = 20;
    }

    else if (event.key === "ArrowLeft" && dx === 0) {
        dx = -20;
        dy = 0;
    }

    else if (event.key === "ArrowRight" && dx === 0) {
        dx = 20;
        dy = 0;
    }
});

// Buttons
startButton.addEventListener("click", startGame);

restartButton.addEventListener("click", function() {
    resetGame();
    startGame();
});

// Show snake when page loads
snakeHeadImage.onload = function() {
    if (!gameStarted && !gameOver) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawSnake();
        drawPrey();
    }
};

resetGame();
