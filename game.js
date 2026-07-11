// ==================== GAME CONFIG ====================
const GAME_CONFIG = {
    CANVAS_WIDTH: 0,
    CANVAS_HEIGHT: 0,
    GRAVITY: 0.3,
    MAX_FISH: 15,
};

// ==================== FISH TYPES ====================
const FISH_TYPES = {
    MINNOW: {
        name: 'Minnow',
        emoji: '🐟',
        points: 5,
        size: 15,
        color: '#FFD700',
        rarity: 0.40,
        speed: 1.5,
    },
    COMMON: {
        name: 'Common Fish',
        emoji: '🐠',
        points: 15,
        size: 20,
        color: '#FF6347',
        rarity: 0.30,
        speed: 1.2,
    },
    SILVER: {
        name: 'Silver Fish',
        emoji: '🐟',
        points: 35,
        size: 25,
        color: '#C0C0C0',
        rarity: 0.15,
        speed: 1.8,
    },
    GOLD: {
        name: 'Gold Fish',
        emoji: '🐠',
        points: 75,
        size: 28,
        color: '#FFD700',
        rarity: 0.08,
        speed: 1.5,
    },
    RAINBOW_TROUT: {
        name: 'Rainbow Trout',
        emoji: '🌈',
        points: 150,
        size: 32,
        color: '#FF69B4',
        rarity: 0.04,
        speed: 2.0,
    },
    LEGENDARY_BASS: {
        name: 'Legendary Bass',
        emoji: '👑',
        points: 500,
        size: 40,
        color: '#FF1493',
        rarity: 0.02,
        speed: 2.5,
    },
    ANCIENT_CATFISH: {
        name: 'Ancient Catfish',
        emoji: '⚫',
        points: 1000,
        size: 50,
        color: '#000000',
        rarity: 0.01,
        speed: 1.0,
    },
};

// ==================== AUDIO ENGINE ====================
class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.isMuted = false;
        this.masterVolume = 0.3;
    }

    init() {
        if (this.audioContext) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    playSound(type) {
        if (!this.audioContext || this.isMuted) return;

        const ctx = this.audioContext;
        const time = ctx.currentTime;

        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            switch (type) {
                case 'cast':
                    osc.frequency.setValueAtTime(600, time);
                    osc.frequency.exponentialRampToValueAtTime(200, time + 0.2);
                    gain.gain.setValueAtTime(0.3 * this.masterVolume, time);
                    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
                    osc.start(time);
                    osc.stop(time + 0.2);
                    break;

                case 'bite':
                    osc.frequency.setValueAtTime(800, time);
                    osc.frequency.setValueAtTime(600, time + 0.1);
                    gain.gain.setValueAtTime(0.2 * this.masterVolume, time);
                    gain.gain.setValueAtTime(0.1, time + 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
                    osc.start(time);
                    osc.stop(time + 0.3);
                    break;

                case 'reel':
                    osc.frequency.setValueAtTime(400, time);
                    gain.gain.setValueAtTime(0.15 * this.masterVolume, time);
                    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
                    osc.start(time);
                    osc.stop(time + 0.1);
                    break;

                case 'catch':
                    osc.frequency.setValueAtTime(600, time);
                    osc.frequency.setValueAtTime(800, time + 0.1);
                    gain.gain.setValueAtTime(0.3 * this.masterVolume, time);
                    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
                    osc.start(time);
                    osc.stop(time + 0.3);
                    break;

                case 'upgrade':
                    osc.frequency.setValueAtTime(300, time);
                    osc.frequency.setValueAtTime(600, time + 0.05);
                    gain.gain.setValueAtTime(0.2 * this.masterVolume, time);
                    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
                    osc.start(time);
                    osc.stop(time + 0.2);
                    break;
            }
        } catch (e) {
            console.log('Sound error:', e);
        }
    }
}

// ==================== FISH CLASS ====================
class Fish {
    constructor(x, y, type, canvas) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.canvas = canvas;
        this.vx = (Math.random() - 0.5) * type.speed * 2;
        this.vy = (Math.random() - 0.5) * type.speed * 2;
        this.angle = Math.random() * Math.PI * 2;
        this.wobble = 0;
        this.wobbleSpeed = Math.random() * 0.1 + 0.05;
    }

    update() {
        // Movement
        this.x += this.vx;
        this.y += this.vy;
        this.wobble += this.wobbleSpeed;

        // Bounce off walls
        if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1;

        // Keep in bounds
        this.x = Math.max(0, Math.min(this.canvas.width, this.x));
        this.y = Math.max(0, Math.min(this.canvas.height, this.y));

        // Update angle
        this.angle = Math.atan2(this.vy, this.vx);
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Fish body
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.type.size, this.type.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fish tail
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.moveTo(this.type.size, 0);
        ctx.lineTo(this.type.size + 15, -10);
        ctx.lineTo(this.type.size + 15, 10);
        ctx.fill();

        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(-this.type.size * 0.3, -this.type.size * 0.2, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(-this.type.size * 0.3, -this.type.size * 0.2, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    distanceTo(x, y) {
        const dx = this.x - x;
        const dy = this.y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

// ==================== GAME STATE ====================
const gameState = {
    level: 1,
    fishCaught: 0,
    money: 0,
    score: 0,
    streak: 0,
    bestFish: null,
    isReeling: false,
    reelProgress: 0,
    reelTarget: 0,
    currentHookedFish: null,
    castActive: false,
    hookX: 0,
    hookY: 0,
    fish: [],
    upgrades: {
        rod: 1,
        bait: 1,
        reel: 1,
        line: 1,
        boat: 1,
    },
    upgradeCosts: {
        rod: 100,
        bait: 150,
        reel: 120,
        line: 180,
        boat: 250,
    },
};

// ==================== UTILITY FUNCTIONS ====================
function formatMoney(amount) {
    if (amount >= 1000000) return '$' + (amount / 1000000).toFixed(1) + 'M';
    if (amount >= 1000) return '$' + (amount / 1000).toFixed(1) + 'K';
    return '$' + amount;
}

function showMessage(text, duration = 2000) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.classList.add('show');
    setTimeout(() => {
        messageEl.classList.remove('show');
    }, duration);
}

function updateUI() {
    document.getElementById('level').textContent = gameState.level;
    document.getElementById('fishCaught').textContent = gameState.fishCaught;
    document.getElementById('money').textContent = formatMoney(gameState.money);
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('streak').textContent = gameState.streak;

    if (gameState.bestFish) {
        const best = gameState.bestFish;
        document.getElementById('bestFishDisplay').innerHTML = `
            <div class="fish-name">${best.type.emoji} ${best.type.name}</div>
            <div class="fish-weight">${best.type.points} points</div>
        `;
    }

    // Update upgrade levels and costs
    document.querySelectorAll('.upgrade-item').forEach((item) => {
        const upgrade = item.dataset.upgrade;
        const level = gameState.upgrades[upgrade];
        const cost = gameState.upgradeCosts[upgrade];
        const baseCost = { rod: 100, bait: 150, reel: 120, line: 180, boat: 250 }[upgrade];
        const nextCost = Math.floor(baseCost * Math.pow(1.2, level - 1));

        item.querySelector('.level').textContent = level;
        item.querySelector('.cost-value').textContent = nextCost;

        const button = item.querySelector('.buy-button');
        button.disabled = gameState.money < nextCost || level >= 10;
        button.textContent = level >= 10 ? 'MAXED' : 'Buy';
    });
}

function generateFish() {
    // Determine fish type based on rarity and bait quality
    let rand = Math.random();
    const baitBonus = gameState.upgrades.bait * 0.01;

    let type;
    if (rand < FISH_TYPES.ANCIENT_CATFISH.rarity + baitBonus) {
        type = FISH_TYPES.ANCIENT_CATFISH;
    } else if (rand < FISH_TYPES.LEGENDARY_BASS.rarity + baitBonus) {
        type = FISH_TYPES.LEGENDARY_BASS;
    } else if (rand < FISH_TYPES.RAINBOW_TROUT.rarity + baitBonus) {
        type = FISH_TYPES.RAINBOW_TROUT;
    } else if (rand < FISH_TYPES.GOLD.rarity + baitBonus) {
        type = FISH_TYPES.GOLD;
    } else if (rand < FISH_TYPES.SILVER.rarity + baitBonus) {
        type = FISH_TYPES.SILVER;
    } else if (rand < FISH_TYPES.COMMON.rarity + baitBonus) {
        type = FISH_TYPES.COMMON;
    } else {
        type = FISH_TYPES.MINNOW;
    }

    const x = Math.random() * GAME_CONFIG.CANVAS_WIDTH;
    const y = Math.random() * GAME_CONFIG.CANVAS_HEIGHT;
    return new Fish(x, y, type, { width: GAME_CONFIG.CANVAS_WIDTH, height: GAME_CONFIG.CANVAS_HEIGHT });
}

function spawnFish() {
    if (gameState.fish.length < GAME_CONFIG.MAX_FISH + Math.floor(gameState.upgrades.boat / 2)) {
        gameState.fish.push(generateFish());
    }
}

function attemptCatch() {
    if (!gameState.isReeling) return;

    const catchRate = Math.min(0.5 + gameState.upgrades.rod * 0.04, 0.9);
    if (Math.random() < catchRate) {
        const fish = gameState.currentHookedFish;
        const earnings = Math.floor(fish.type.points * (1 + gameState.upgrades.bait * 0.1));

        gameState.money += earnings;
        gameState.score += fish.type.points;
        gameState.fishCaught++;
        gameState.streak++;
        gameState.level = Math.floor(gameState.fishCaught / 10) + 1;

        if (!gameState.bestFish || fish.type.points > gameState.bestFish.type.points) {
            gameState.bestFish = fish;
        }

        showMessage(`🎣 Caught ${fish.type.emoji} ${fish.type.name}! +${earnings} 💰`);
        audio.playSound('catch');

        gameState.fish = gameState.fish.filter((f) => f !== fish);
    } else {
        gameState.streak = 0;
        showMessage('❌ Line broke! Try again!');
        audio.playSound('reel');
    }

    gameState.isReeling = false;
    gameState.reelProgress = 0;
    gameState.currentHookedFish = null;
    gameState.castActive = false;
    updateUI();
}

function checkForBites() {
    if (!gameState.castActive || gameState.isReeling) return;

    gameState.fish.forEach((fish) => {
        const distance = fish.distanceTo(gameState.hookX, gameState.hookY);
        const biteRange = fish.type.size + 20;

        if (distance < biteRange) {
            gameState.currentHookedFish = fish;
            gameState.isReeling = true;
            gameState.reelTarget = 100;
            gameState.reelProgress = 0;
            showMessage(`🐟 Fish biting! Click to reel!`);
            audio.playSound('bite');
        }
    });
}

function updateReeling(delta) {
    if (!gameState.isReeling) return;

    const reelSpeed = gameState.upgrades.reel * 10;
    gameState.reelProgress += reelSpeed * (delta / 1000);

    if (gameState.reelProgress >= gameState.reelTarget) {
        attemptCatch();
    }
}

function buyUpgrade(upgrade) {
    const cost = gameState.upgradeCosts[upgrade];
    const baseCost = { rod: 100, bait: 150, reel: 120, line: 180, boat: 250 }[upgrade];
    const nextCost = Math.floor(baseCost * Math.pow(1.2, gameState.upgrades[upgrade] - 1));

    if (gameState.money >= nextCost && gameState.upgrades[upgrade] < 10) {
        gameState.money -= nextCost;
        gameState.upgrades[upgrade]++;
        audio.playSound('upgrade');
        showMessage(`⬆️ Upgraded ${upgrade}!`);
        updateUI();
    }
}

// ==================== CANVAS RENDERING ====================
function resizeCanvas() {
    const canvas = document.getElementById('gameCanvas');
    const wrapper = document.querySelector('.canvas-wrapper');
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
    GAME_CONFIG.CANVAS_WIDTH = canvas.width;
    GAME_CONFIG.CANVAS_HEIGHT = canvas.height;
}

function drawGame(ctx) {
    // Clear canvas
    ctx.fillStyle = 'rgba(135, 206, 235, 0.2)';
    ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);

    // Draw bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 5; i++) {
        const bubbleX = (Date.now() / (1000 + i * 500)) % GAME_CONFIG.CANVAS_WIDTH;
        const bubbleY = GAME_CONFIG.CANVAS_HEIGHT - (Date.now() / 500 + i * 100) % GAME_CONFIG.CANVAS_HEIGHT;
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw fish
    gameState.fish.forEach((fish) => {
        fish.update();
        fish.draw(ctx);
    });

    // Draw hook and line if casting
    if (gameState.castActive) {
        ctx.strokeStyle = 'rgba(139, 69, 19, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(GAME_CONFIG.CANVAS_WIDTH / 2, 0);
        ctx.lineTo(gameState.hookX, gameState.hookY);
        ctx.stroke();

        // Draw hook
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(gameState.hookX, gameState.hookY, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw reeling progress bar
    if (gameState.isReeling) {
        const barWidth = 300;
        const barHeight = 30;
        const x = GAME_CONFIG.CANVAS_WIDTH / 2 - barWidth / 2;
        const y = 40;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x, y, barWidth, barHeight);

        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x, y, (gameState.reelProgress / gameState.reelTarget) * barWidth, barHeight);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, barWidth, barHeight);

        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Reeling...', GAME_CONFIG.CANVAS_WIDTH / 2, y + 20);
    }
}

// ==================== MOUSE AND INPUT ====================
let lastClickTime = 0;
const REELING_CLICK_DELAY = 100;

document.getElementById('gameCanvas').addEventListener('click', (e) => {
    const canvas = document.getElementById('gameCanvas');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!gameState.isReeling && !gameState.castActive) {
        gameState.castActive = true;
        gameState.hookX = x;
        gameState.hookY = y;
        showMessage('🎣 Line cast! Waiting for a bite...');
        audio.playSound('cast');
    } else if (gameState.isReeling) {
        const now = Date.now();
        if (now - lastClickTime > REELING_CLICK_DELAY) {
            gameState.reelProgress += 10;
            audio.playSound('reel');
            lastClickTime = now;
        }
    }
});

document.getElementById('gameCanvas').addEventListener('mousemove', (e) => {
    const canvas = document.getElementById('gameCanvas');
    const rect = canvas.getBoundingClientRect();

    if (!gameState.isReeling && gameState.castActive) {
        gameState.hookX = e.clientX - rect.left;
        gameState.hookY = e.clientY - rect.top;
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'm') {
        const muted = audio.toggleMute();
        showMessage(muted ? '🔇 Sound OFF' : '🔊 Sound ON', 1000);
    }
});

// Upgrade buttons
document.querySelectorAll('.buy-button').forEach((button) => {
    button.addEventListener('click', (e) => {
        const upgrade = e.target.dataset.upgrade;
        buyUpgrade(upgrade);
    });
});

// Toggle upgrades panel
document.getElementById('toggleUpgrades').addEventListener('click', () => {
    const panel = document.getElementById('upgradesPanel');
    panel.classList.toggle('hidden');
});

// ==================== GAME LOOP ====================
const audio = new AudioEngine();
let lastTime = Date.now();

function gameLoop() {
    const now = Date.now();
    const delta = now - lastTime;
    lastTime = now;

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // Update game state
    spawnFish();
    checkForBites();
    updateReeling(delta);

    // Render
    drawGame(ctx);

    requestAnimationFrame(gameLoop);
}

// ==================== INITIALIZATION ====================
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
audio.init();
updateUI();

// Start game loop with slight delay for audio context
setTimeout(() => {
    requestAnimationFrame(gameLoop);
}, 100);

// Log game info
console.log('🎣 Fishing Tycoon loaded! Press M to toggle sound.');