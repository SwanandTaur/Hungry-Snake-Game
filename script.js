// Variables
const section = document.querySelector("section");
const board = document.querySelector(".board");
const dirBtns = document.querySelector(".dirBtns");
const startBtn = document.querySelector(".startBtn");
const overPage = document.querySelector(".overPage");
const startGame = document.querySelector(".startGame");
const gameOver = document.querySelector(".gameOver");
const restartBtn = document.querySelector(".restartBtn");
const highScoreElem = document.querySelector("#highScore");
const scoreElem = document.querySelector("#score");
const timeElem = document.querySelector("#time");

const blWidth = 24;
const blHeight = 24;

const cols = Math.floor(board.clientWidth / blWidth);
const rows = Math.floor(board.clientHeight / blHeight);

let interval = null;
let timerIntervalId = null;

const blocks = [];
let dir = "right";
let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = `00:00`;

highScoreElem.innerText = highScore;

let snake = [
  { x: 1, y: 5 },
  { x: 1, y: 4 },
  { x: 1, y: 3 },
];
let food = generateFood();


// Create blocks in the board
for (let i = 0; i < rows; i++) {
  for (let j = 0; j < cols; j++) {
    let block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${i},${j}`] = block;
  }
}



function renderSnake() {

  // Snake Rendering
  let head = null;
  blocks[`${food.x},${food.y}`].classList.add("food");
  if (dir === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (dir === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (dir === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  } else if (dir === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  }

  // Wall Collision & Game Over Handling 
  snake.some((block) => {
    if (
      head.x < 0 ||
      head.x >= rows ||
      head.y < 0 ||
      head.y >= cols ||
      (block.x === head.x && block.y === head.y)
    ) {
      clearInterval(interval);

      overPage.style.display = "flex";
      startGame.style.display = "none";
      gameOver.style.display = "flex";

      score = 0;
      scoreElem.innerText = score;

      highScore = localStorage.getItem("highScore");
      highScoreElem.innerText = highScore;

      timeElem.innerText = time;
      return;
    }
  });



  // Food Consume Logic
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x},${food.y}`].classList.remove("food");
    food = generateFood();
    blocks[`${food.x},${food.y}`].classList.add("food");
    snake.unshift(head);
    score += 10;
    scoreElem.innerText = score;

    if(score > highScore){
      highScore = score;
      localStorage.setItem("highScore", highScore.toString())
    }
  }

  snake.forEach((seg) => {
    blocks[`${seg.x},${seg.y}`].classList.remove("fill");
  });

  snake.unshift(head);
  snake.pop();

  snake.forEach((seg) => {
    blocks[`${seg.x},${seg.y}`].classList.add("fill");
  });
}


// Events Listners
// Start Game
startBtn.addEventListener("click", () => {
  interval = setInterval(() => {
    renderSnake();
  }, 300);
  overPage.style.display = "none";
  timerIntervalId = setInterval(()=>{
    let [min, sec] = time.split(":").map(Number);

    if(sec == 59){
      min+=1;
      sec=0;
    }else{
      sec+=1;
    }

    time = `${min}:${sec}`;
    timeElem.innerText = time;
  },1000)
});


// Restart Game
restartBtn.addEventListener("click", restartGame);

function restartGame() {
  clearInterval(interval);

  if (blocks[`${food.x},${food.y}`]) {
    blocks[`${food.x},${food.y}`].classList.remove("food");
  }
  snake.forEach((seg) => {
    if (blocks[`${seg.x},${seg.y}`]) {
      blocks[`${seg.x},${seg.y}`].classList.remove("fill");
    }
  });

  score = 0;
  time = `00:00`;

  overPage.style.display = "none";
  snake = [
    { x: 1, y: 5 },
    { x: 1, y: 4 },
    { x: 1, y: 3 },
  ];

  dir = "right";

  food = generateFood();
  interval = setInterval(() => {
    renderSnake();
  }, 300);
}


// Key Down
addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && dir !== "down") {
    dir = "up";
  } else if (event.key === "ArrowDown" && dir !== "up") {
    dir = "down";
  } else if (event.key === "ArrowRight" && dir !== "left") {
    dir = "right";
  } else if (event.key === "ArrowLeft" && dir !== "right") {
    dir = "left";
  }
});


// dirBtns click
dirBtns.addEventListener("click", (dets) => {
  let checkDir = dets.target.id;

  if (
    (checkDir === "up" && dir !== "down") ||
    (checkDir === "down" && dir !== "up") ||
    (checkDir === "left" && dir !== "right") ||
    (checkDir === "right" && dir !== "left")
  ) {
    dir = checkDir;
  }
});


// Generate Food Function
function generateFood() {
  let fx, fy, conflict;
  do {
    fx = Math.floor(Math.random() * rows);
    fy = Math.floor(Math.random() * cols);
    conflict = snake.some((seg) => seg.x === fx && seg.y === fy);
  } while (conflict);
  return { x: fx, y: fy };
}
