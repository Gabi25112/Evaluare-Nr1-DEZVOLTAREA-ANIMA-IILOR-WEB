// simple snake-like game using Canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;
canvas.width = width;
canvas.height = height;

// snake object
class Snake {
    constructor() {
        this.segments = [{x: width/2, y: height/2}];
        this.direction = {x: 1, y: 0};
        this.speed = 2;
        this.frameCount = 0;
        this.color = '#0f0';                // current color
    }
    grow(amount=1) {
        for(let i=0;i<amount;i++){
            const tail = this.segments[this.segments.length-1];
            this.segments.push({x: tail.x, y: tail.y});
        }
    }
    update() {
        const head = {x: this.segments[0].x + this.direction.x * this.speed,
                      y: this.segments[0].y + this.direction.y * this.speed};
        this.segments.unshift(head);
        this.segments.pop();
        this.frameCount++;
    }
    draw() {
        ctx.fillStyle = this.color;
        this.segments.forEach(seg => {
            ctx.beginPath();
            ctx.arc(seg.x+10, seg.y+10, 10, 0, Math.PI*2);
            ctx.fill();
        });
    }
}

// load a simple graphic for the snake's head
const headImage = new Image();
headImage.src = 'head.png'; // make sure file is in project root

let snake = new Snake();

// ball objects that snake can collect
let balls = [];
function spawnBall() {
    const bigChance = Math.random() < 0.2; // 20% big ball
    const radius = bigChance ? 20 : 10;
    const x = Math.random() * (width - radius*2) + radius;
    const y = Math.random() * (height - radius*2) + radius;
    const color = `hsl(${Math.random()*360},80%,60%)`;
    balls.push({x,y,radius,color,big: bigChance});
}

function checkCollisions() {
    const head = snake.segments[0];
    balls = balls.filter(ball => {
        // rectangle-circle collision
        const dx = Math.abs(head.x+10 - ball.x);
        const dy = Math.abs(head.y+10 - ball.y);
        if(dx < ball.radius+10 && dy < ball.radius+10) {
            // hit
            const growAmount = ball.big ? 3 : 1;
            const scoreAdd = ball.big ? 50 : 10;
            snake.grow(growAmount);
            snake.color = ball.color; // change snake color
            score += scoreAdd;
            ballsCollected += 1;
            updateHUD();
            return false; // remove this ball
        }
        return true;
    });
}

function drawBalls() {
    balls.forEach(ball => {
        ctx.fillStyle = ball.color;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI*2);
        ctx.fill();
    });
}

let score = 0;
let ballsCollected = 0;
let elapsed = 0;
let gameOver = false;
let paused = false;

const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');
function restartGame() {
    score = 0;
    ballsCollected = 0;
    elapsed = 0;
    gameOver = false;
    paused = false;
    balls = [];
    snake = new Snake();
    updateHUD();
    restartBtn.style.display = 'none';
    pauseBtn.textContent = 'Pause';
    requestAnimationFrame(gameLoop);
}

restartBtn.addEventListener('click', restartGame);
pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    if(!paused) {
        // restart animation loop if we were paused
        requestAnimationFrame(gameLoop);
    }
});

window.addEventListener('keydown', e => {
    if(gameOver && e.key.toLowerCase() === 'r') {
        restartGame();
    }
    if(e.key.toLowerCase() === 'p') {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    }
});

function updateHUD() {
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('balls').textContent = `Balls: ${ballsCollected}`;
    document.getElementById('time').textContent = `Time: ${Math.floor(elapsed)}s`;
}

function checkBounds() {
    const head = snake.segments[0];
    if(head.x < 0 || head.y < 0 || head.x > width-20 || head.y > height-20) {
        gameOver = true;
    }
}

function gameLoop() {
    if(gameOver) {
        ctx.fillStyle = 'red';
        ctx.font = '48px sans-serif';
        ctx.fillText('Game Over', width/2 - 120, height/2);
        restartBtn.style.display = 'block';
        return;
    }
    if(paused) {
        ctx.fillStyle = 'yellow';
        ctx.font = '48px sans-serif';
        ctx.fillText('Paused', width/2 - 80, height/2);
        return;
    }
    ctx.clearRect(0,0,width,height);
    snake.update();
    checkBounds();
    checkCollisions();
    drawBalls();
    snake.draw();
    requestAnimationFrame(gameLoop);
}

// spawn a ball every 3 seconds
setInterval(spawnBall, 3000);

// timer for elapsed seconds
setInterval(() => {
    if(!gameOver) {
        elapsed += 1;
        updateHUD();
    }
}, 1000);

gameLoop();

// handle keys for direction
window.addEventListener('keydown', e => {
    if(e.key === 'ArrowUp') snake.direction = {x:0,y:-1};
    if(e.key === 'ArrowDown') snake.direction = {x:0,y:1};
    if(e.key === 'ArrowLeft') snake.direction = {x:-1,y:0};
    if(e.key === 'ArrowRight') snake.direction = {x:1,y:0};
});

// timeout example
setTimeout(() => {
    console.log('5 seconds passed');
}, 5000);

// interval example
let intervalId = setInterval(() => {
    // reduce snake speed every 10 seconds
    snake.speed += 0.5;
}, 10000);

// handle resize
window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
});