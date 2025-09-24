document.addEventListener('DOMContentLoaded', () => {
    // 遊戲主要元素
    const gameArea = document.getElementById('game-area');
    const scoreDisplay = document.getElementById('score');
    const livesDisplay = document.getElementById('lives');
    const zones = {
        'd': document.getElementById('zone-d'),
        'f': document.getElementById('zone-f'),
        'j': document.getElementById('zone-j'),
        'k': document.getElementById('zone-k'),
    };

    // 畫面與按鈕
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const startButton = document.getElementById('start-button');
    const restartButton = document.getElementById('restart-button');
    const finalScoreDisplay = document.getElementById('final-score');
    const startHighScoreDisplay = document.getElementById('start-high-score');
    const gameOverHighScoreDisplay = document.getElementById('game-over-high-score');

    // 遊戲設定
    const HIGH_SCORE_KEY = 'rhythmKitchenHighScore';
    const fallSpeed = 2;
    const initialLives = 3;
    const keyMapping = ['d', 'f', 'j', 'k'];
    const zonePositions = [50, 150, 250, 350];
    const ingredientEmojis = ['🍅', '🥬', '🥕', '🥩', '🍄'];
    const PERFECT_WINDOW = 25;
    const GOOD_WINDOW = 50;

    // 音效
    const hitSound = new Audio('hit.mp3');
    const missSound = new Audio('miss.mp3');

    // 遊戲狀態變數
    let score = 0;
    let lives = 0;
    let ingredients = [];
    let gameInterval;
    let spawnInterval;

    function init() {
        updateHighScoreDisplay();
        startButton.addEventListener('click', () => {
            startScreen.classList.add('hidden');
            startGame();
        });
        restartButton.addEventListener('click', () => {
            gameOverScreen.classList.add('hidden');
            startGame();
        });
    }

    function getHighScore() {
        return parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    }

    function setHighScore(newScore) {
        localStorage.setItem(HIGH_SCORE_KEY, newScore);
    }

    function updateHighScoreDisplay() {
        const highScore = getHighScore();
        startHighScoreDisplay.textContent = highScore;
        gameOverHighScoreDisplay.textContent = highScore;
    }

    function startGame() {
        score = 0;
        lives = initialLives;
        ingredients.forEach(ing => gameArea.removeChild(ing.element));
        ingredients = [];
        scoreDisplay.textContent = score;
        livesDisplay.textContent = lives;

        gameInterval = setInterval(gameLoop, 1000 / 60);
        spawnInterval = setInterval(spawnIngredient, 1000);

        window.addEventListener('keydown', handleKeyPress);
    }

    function gameLoop() {
        ingredients.forEach((ingredient, index) => {
            ingredient.y += fallSpeed;
            ingredient.element.style.top = ingredient.y + 'px';

            if (ingredient.y > gameArea.offsetHeight) {
                gameArea.removeChild(ingredient.element);
                ingredients.splice(index, 1);
                handleMiss();
            }
        });
    }
    
    function handleMiss() {
        lives--;
        livesDisplay.textContent = lives;
        missSound.currentTime = 0;
        missSound.play();
        if (lives <= 0) {
            endGame();
        }
    }

    function endGame() {
        clearInterval(gameInterval);
        clearInterval(spawnInterval);
        window.removeEventListener('keydown', handleKeyPress);

        // 檢查並設定最高分
        if (score > getHighScore()) {
            setHighScore(score);
            updateHighScoreDisplay();
        }

        finalScoreDisplay.textContent = score;
        gameOverScreen.classList.remove('hidden');
    }

    function spawnIngredient() {
        const randomLane = Math.floor(Math.random() * keyMapping.length);
        const key = keyMapping[randomLane];
        const xPos = zonePositions[randomLane];
        const randomIngredient = ingredientEmojis[Math.floor(Math.random() * ingredientEmojis.length)];
        
        const ingredientElement = document.createElement('div');
        ingredientElement.className = 'ingredient';
        ingredientElement.style.left = (xPos - 30) + 'px';
        ingredientElement.textContent = randomIngredient;

        gameArea.appendChild(ingredientElement);
        ingredients.push({ element: ingredientElement, key: key, x: xPos, y: 0 });
    }

    function showHitFeedback(text, x, y) {
        const feedbackEl = document.createElement('div');
        feedbackEl.className = 'hit-feedback ';
        feedbackEl.classList.add(text.toLowerCase());
        feedbackEl.textContent = text;
        feedbackEl.style.left = (x - 40) + 'px';
        feedbackEl.style.top = y + 'px';

        gameArea.appendChild(feedbackEl);

        setTimeout(() => {
            if(gameArea.contains(feedbackEl)) {
                gameArea.removeChild(feedbackEl);
            }
        }, 600);
    }

    function handleKeyPress(e) {
        const key = e.key.toLowerCase();
        if (!zones[key]) return;

        zones[key].classList.add('active');
        setTimeout(() => zones[key].classList.remove('active'), 100);

        const hitLineY = gameArea.offsetHeight - 65;
        let hitRegistered = false;

        for (let i = ingredients.length - 1; i >= 0; i--) {
            const ing = ingredients[i];

            if (ing.key === key) {
                const deltaY = Math.abs(ing.y - (hitLineY - 30));

                if (deltaY <= PERFECT_WINDOW) {
                    score += 20;
                    showHitFeedback('Perfect', ing.x, hitLineY - 50);
                    hitRegistered = true;
                } else if (deltaY <= GOOD_WINDOW) {
                    score += 10;
                    showHitFeedback('Good', ing.x, hitLineY - 50);
                    hitRegistered = true;
                }

                if (hitRegistered) {
                    gameArea.removeChild(ing.element);
                    ingredients.splice(i, 1);
                    hitSound.currentTime = 0;
                    hitSound.play();
                    scoreDisplay.textContent = score;
                    break;
                }
            }
        }
    }

    init();
});