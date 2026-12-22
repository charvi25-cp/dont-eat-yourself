let gameOver = false;
let growNext = false;

const video = document.getElementById("camera");

const captureButton = document.getElementById("captureButton");

let preyActive = false;

let prey = {
    x: 0,
    y: 0
};

const preyImage = new Image();

// Ask permission to use webcam
async function startCamera() {

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        video.srcObject = stream;

    } catch (error) {

    alert("Camera error: " + error.name + "\n" + error.message);

    console.log(error);

}
}

startCamera();
// Load our snake's face
const snakeHeadImage = new Image();

snakeHeadImage.src = "snake_face.png";

//HERE
if (!video) {
    alert("Video element not found!");
    return;
}
//TILL HERE
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

captureButton.addEventListener("click", function() {

    const photoCanvas = document.createElement("canvas");

    photoCanvas.width = video.videoWidth;
    photoCanvas.height = video.videoHeight;

    const photoCtx = photoCanvas.getContext("2d");

    photoCtx.drawImage(video, 0, 0);

    preyImage.src = photoCanvas.toDataURL("image/png");

    preyActive = true;

    movePrey();

});


function movePrey() {

    let newX;
    let newY;

    do {

        newX = Math.floor(Math.random() * 25) * 20;
        newY = Math.floor(Math.random() * 20) * 20;

    } while (snake.some(segment =>
        segment.x === newX && segment.y === newY
    ));

    prey.x = newX;
    prey.y = newY;

}

function drawPrey() {

    if (preyActive && preyImage.complete) {

        ctx.save();

        ctx.beginPath();

        ctx.arc(
            prey.x + 10,
            prey.y + 10,
            10,
            0,
            Math.PI * 2
        );

        ctx.clip();

        ctx.drawImage(
            preyImage,
            prey.x,
            prey.y,
            20,
            20
        );

        ctx.restore();
    }
}
// Snake's starting position
let snake = [
    { x: 100, y: 100 },
    { x: 80, y: 100 },
    { x: 60, y: 100 }
];

// Snake's movement direction
let dx = 20;
let dy = 0;

// Draw the snake
function drawSnake() {

    snake.forEach((segment, index) => {

        if (index === 0) {

            // Draw snake's face
            ctx.drawImage(
                snakeHeadImage,
                segment.x - 5,
                segment.y - 5,
                30,
                30
            );

        } else {

            // Draw snake's body
            ctx.fillStyle = "#55BB55";

            ctx.fillRect(
                segment.x,
                segment.y,
                18,
                18
            );
        }

    });
}
drawPrey();

function moveSnake() {

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    // Check wall collision
    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= canvas.width ||
        head.y >= canvas.height
    ) {
        endGame();
        return;
    }

    // Check if snake touches the player's photo
if (
    preyActive &&
    head.x === prey.x &&
    head.y === prey.y
) {
    endGame();
    return;
}

    // Check collision with own body
    if (snake.some(segment =>
        segment.x === head.x && segment.y === head.y
    )) {
        endGame();
        return;
    }

    snake.unshift(head);

// Remove the last block only if growth isn't pending
if (growNext) {
    growNext = false;
} else {
    snake.pop();
}
}


// Draw everything
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    moveSnake();
    drawSnake();
}

// Keyboard controls
document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowUp") {
        dx = 0;
        dy = -20;
    }
    else if (event.key === "ArrowDown") {
        dx = 0;
        dy = 20;
    }
    else if (event.key === "ArrowLeft") {
        dx = -20;
        dy = 0;
    }
    else if (event.key === "ArrowRight") {
        dx = 20;
        dy = 0;
    }
});

// Start the game
let gameInterval = setInterval(drawGame, 150);

function endGame() {
    gameOver = true;
    clearInterval(gameInterval);

    ctx.fillStyle = "white";
    ctx.font = "35px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER!",
        canvas.width / 2,
        canvas.height / 2
    );
}

// Snake grows every 2.5 seconds
setInterval(function() {
    growNext = true;
}, 2500);

setInterval(function() {

    if (preyActive && !gameOver) {
        movePrey();
    }

}, 3000);