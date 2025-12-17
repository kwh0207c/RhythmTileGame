const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const lifeElement = document.getElementById('life');

const NOTE_SIZE = 80;
const LINE_THICK = 20;

let imageLoaded = 0;
let gameActive = false;
let gameInitialized = false;

const noteQueueSize = 7;
let noteQueueData = Array(noteQueueSize);
let noteQueuePointer = 0;


// Load Image
let noteImage = new Image();
noteImage.src = 'assets/images/note.webp';

let gameOverImage = new Image();
gameOverImage.src = 'assets/images/fuck.png';

noteImage.onload = () => {
    console.log('Note Image loaded');
    imageLoaded++;
    initGame();
}
gameOverImage.onload = () => {
    console.log('GameOver Image loaded');
    imageLoaded++;
    initGame();
}


// Load Sound
const hitSound = new Audio('assets/sounds/hit.mp3');
const missSound = new Audio('assets/sounds/miss.mp3');



// Score
let life = 0;
let score = 0;
let highScore = 0;


// Random Int 0 to 3
function getRandomNote() {
    return Math.floor(Math.random() * 4);
}


function initGame() {
    if (imageLoaded < 2) return;

    for (let i = 0; i < noteQueueSize; i++) {
        noteQueueData[i] = getRandomNote();
    }

    gameInitialized = true;
    gameActive = true;
    score = 0;
    life = 3;
    console.log("Game Initialized");

    updateLife();
    updateScore();
    initCanvas();
}


function resetGame() {
    console.log('Reset Game');
    initGame();
}


// KeyDown Listener
window.addEventListener('keydown', (e) => {
    switch(e.code) {
        case 'KeyR':
            resetGame();
            break;
        case 'KeyS':
            onGameKeyDown(0);
            break;
        case 'KeyD':
            onGameKeyDown(1);
            break;
        case 'KeyK':
            onGameKeyDown(2);
            break;
        case 'KeyL':
            onGameKeyDown(3);
            break;
    }
});


function onGameKeyDown(key) {
    console.log(`Key Down ${key}`);

    if (!gameActive) return;

    let currentNote = noteQueueData[noteQueuePointer];

    if (currentNote === key) {
        onHit();
    }
    else {
        onMiss();
    }
}


// Note Hit
function onHit() {
    console.log('Note Hit');

    missSound.pause();
    hitSound.currentTime = 0;
    hitSound.play();

    noteQueueData[noteQueuePointer] = getRandomNote();
    noteQueuePointer = (noteQueuePointer + 1) % noteQueueSize;

    score += 10;
    if (score > highScore) {
        highScore = score;
        updateHighScore();
    }

    updateScore();
    draw();
}


// Note Miss
function onMiss() {
    console.log('Note Miss');

    hitSound.pause();
    missSound.currentTime = 0;
    missSound.play();

    life--;
    updateLife();

    if (life <= 0) {
        onGameOver();
    }
}


// GameOver
function onGameOver() {
    console.log('GameOver');
    gameActive = false;

    if (score === highScore) {
        console.log('HighScore!');
    }

    draw();
}


// Update Text
function updateScore() {
    scoreElement.innerText = score;
}

function updateHighScore() {
    highScoreElement.innerText = highScore;
}

function updateLife() {
    if (life <= 0) {
        lifeElement.innerText = '⠀';
    }
    else {
        lifeElement.innerText = '❤ '.repeat(life);
    }
}


// Update Canvas
function draw() {
    let areaH = canvas.height - LINE_THICK - NOTE_SIZE;

    // Draw Background
    ctx.fillStyle = '#FFFFFF';
    ctx.clearRect(0, 0, canvas.width, areaH);
    ctx.fillStyle = '#CCCCCC';
    ctx.fillRect(NOTE_SIZE, 0, NOTE_SIZE, areaH);
    ctx.fillRect(NOTE_SIZE * 3, 0, NOTE_SIZE, areaH);

    // Draw Note
    let noteY = NOTE_SIZE * noteQueueSize;
    for (let i = 0; i < noteQueueSize; i++) {
        let noteX = NOTE_SIZE * noteQueueData[(noteQueuePointer + i) % noteQueueSize];
        noteY -= NOTE_SIZE;
        ctx.drawImage(noteImage, noteX, noteY, NOTE_SIZE, NOTE_SIZE);
    }

    // GameOver
    if (!gameActive) {
        let iw = canvas.width;
        let ih = Math.floor(canvas.width);
        let ix = Math.floor((canvas.width - iw) / 2);
        let iy = Math.floor((canvas.height - ih) / 2);

        ctx.drawImage(gameOverImage, ix, iy, iw, ih);
    }
}


function initCanvas() {
    // Draw Background
    ctx.fillStyle = '#FFFFFF';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#CCCCCC';
    ctx.fillRect(NOTE_SIZE, 0, NOTE_SIZE, canvas.height);
    ctx.fillRect(NOTE_SIZE * 3, 0, NOTE_SIZE, canvas.height);

    // Draw Line
    ctx.beginPath();
    ctx.lineWidth = LINE_THICK;
    ctx.strokeStyle = '#333333';
    let lineY = NOTE_SIZE * 7 + Math.floor(LINE_THICK / 2);
    ctx.moveTo(0, lineY);
    ctx.lineTo(canvas.width, lineY);
    ctx.stroke();

    // Draw SDKL
    let textY = canvas.height - Math.floor(NOTE_SIZE / 2);
    let textX = Math.floor(NOTE_SIZE / 2);
    ctx.fillStyle = '#111111';
    ctx.font = '20px Verdana';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let sdkl = "SDKL";
    for (let i = 0; i < 4; i++) {
        ctx.fillText(sdkl.at(i), textX, textY);
        textX += NOTE_SIZE;
    }

    draw();
}