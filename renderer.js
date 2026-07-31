const { ipcRenderer } = require('electron');

let workMinutes = 25;
let restMinutes = 5;
let remainingSeconds = workMinutes * 60;
let timerInterval = null;
let isRunning = false;
let isWorkMode = true;
let ringInterval = null;

const timerDisplay = document.getElementById('timer-display');
const modeLabel = document.getElementById('mode-label');
const titleText = document.getElementById('title-text');
const workInput = document.getElementById('work-input');
const restInput = document.getElementById('rest-input');
const homeView = document.getElementById('home-view');
const workView = document.getElementById('work-view');
const restView = document.getElementById('rest-view');
const homeBtn = document.getElementById('home-btn');
const homePanelContent = document.getElementById('home-panel-content');
const timerPanelContent = document.getElementById('timer-panel-content');
const pauseBtn = document.getElementById('pause-btn');

// Lantern UI Elements
const lanternToggle = document.getElementById('lantern-toggle');
const dynamicPanel = document.getElementById('dynamic-panel');
const lanternArrow = document.getElementById('lantern-arrow');
const lanternTime = document.getElementById('lantern-time');

// Handle Dropdown Logic
lanternToggle.addEventListener('click', () => {
    dynamicPanel.classList.toggle('collapsed');
    
    // Switch arrow direction based on panel state
    if (dynamicPanel.classList.contains('collapsed')) {
        lanternArrow.textContent = '▼';
    } else {
        lanternArrow.textContent = '▲';
    }
});

document.getElementById('close-btn').addEventListener('click', () => {
    ipcRenderer.send('close-app');
});

function clampMinutes(value, min, max) {
    if (isNaN(value)) return null;
    return Math.min(Math.max(value, min), max);
}

function updateDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    // Update both the main timer and the tiny lantern timer
    timerDisplay.textContent = formattedTime;
    lanternTime.textContent = formattedTime;
}

let audioCtx = null;
function ensureAudioContext() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    } catch (e) {}
}

function playRingChime() {
    try {
        ensureAudioContext();
        const now = audioCtx.currentTime;
        const freqs = [523.25, 659.25, 783.99];
        freqs.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const start = now + i * 0.15;
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.15, start + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.0);
            osc.connect(gain).connect(audioCtx.destination);
            osc.start(start);
            osc.stop(start + 1.0);
        });
    } catch (e) {}
}

function setRunningState(running) {
    isRunning = running;
    if (running) {
        document.body.classList.add('timer-active');
    } else {
        document.body.classList.remove('timer-active');
    }
    if (pauseBtn) {
        pauseBtn.textContent = running ? 'Pause' : (remainingSeconds > 0 ? 'Resume' : 'Pause');
    }
}

function showNotificationBanner(message, onAccept) {
    const existing = document.getElementById('alert-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'alert-banner';
    banner.style.cssText = `
        position: absolute;
        top: 25px;
        left: 50%;
        transform: translateX(-50%);
        width: 200px;
        background: linear-gradient(135deg, #d90429, #8d0801);
        border: 2px solid #ffd166;
        border-radius: 8px;
        padding: 8px;
        text-align: center;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.8);
        animation: pulseAlert 0.8s infinite alternate;
    `;

    banner.innerHTML = `
        <div style="font-size: 10px; font-weight: bold; color: #ffd166; margin-bottom: 4px;">🌸 ${message}</div>
        <button id="accept-banner-btn" style="
            background: #ffd166;
            color: #27160b;
            border: none;
            padding: 3px 8px;
            font-family: inherit;
            font-size: 9px;
            font-weight: bold;
            border-radius: 4px;
            cursor: pointer;
        ">OK, Let's Go!</button>
    `;

    document.body.appendChild(banner);

    // Make sure panel opens so user can see what mode they switched to
    dynamicPanel.classList.remove('collapsed');
    lanternArrow.textContent = '▲';

    document.getElementById('accept-banner-btn').addEventListener('click', () => {
        clearInterval(ringInterval);
        banner.remove();
        onAccept();
    });
}

function startTimerCountdown() {
    if (isRunning || remainingSeconds <= 0) return;
    ensureAudioContext();
    setRunningState(true);

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
            remainingSeconds--;
            updateDisplay();
        } else {
            clearInterval(timerInterval);
            setRunningState(false);

            playRingChime();
            ringInterval = setInterval(playRingChime, 2500);

            if (isWorkMode) {
                showNotificationBanner("Training Complete! Break Time!", () => {
                    switchToRest(true);
                });
            } else {
                showNotificationBanner("Break Over! Work Time Begin!", () => {
                    switchToWork(true);
                });
            }
        }
    }, 1000);
}

function switchToWork(autoStart = false) {
    clearInterval(timerInterval);
    clearInterval(ringInterval);
    const existingBanner = document.getElementById('alert-banner');
    if (existingBanner) existingBanner.remove();

    setRunningState(false);
    isWorkMode = true;
    document.body.classList.remove('zen-mode');

    const customVal = clampMinutes(parseInt(workInput.value), 1, 180);
    if (customVal !== null) {
        workMinutes = customVal;
    }

    remainingSeconds = workMinutes * 60;

    homeView.classList.remove('active');
    workView.classList.add('active');
    restView.classList.remove('active');
    homePanelContent.style.display = 'none';
    timerPanelContent.style.display = 'block';
    homeBtn.classList.add('visible');
    
    // Show mini time on lantern
    lanternTime.style.display = 'inline-block';

    modeLabel.textContent = "TRAINING SESSION";
    titleText.textContent = "SAKURA DOJO 🌸";
    updateDisplay();

    if (autoStart) startTimerCountdown();
}

function switchToRest(autoStart = false) {
    clearInterval(timerInterval);
    clearInterval(ringInterval);
    const existingBanner = document.getElementById('alert-banner');
    if (existingBanner) existingBanner.remove();

    setRunningState(false);
    isWorkMode = false;
    document.body.classList.add('zen-mode');

    const customVal = clampMinutes(parseInt(restInput.value), 1, 60);
    if (customVal !== null) {
        restMinutes = customVal;
    }

    remainingSeconds = restMinutes * 60;

    homeView.classList.remove('active');
    restView.classList.add('active');
    workView.classList.remove('active');
    homePanelContent.style.display = 'none';
    timerPanelContent.style.display = 'block';
    homeBtn.classList.add('visible');
    
    // Show mini time on lantern
    lanternTime.style.display = 'inline-block';

    modeLabel.textContent = "ZEN BREAK MODE";
    titleText.textContent = "ZEN DOJO 🌸";
    updateDisplay();

    if (autoStart) startTimerCountdown();
}

// Home Button Navigation
homeBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    clearInterval(ringInterval);
    const existing = document.getElementById('alert-banner');
    if (existing) existing.remove();

    setRunningState(false);
    document.body.classList.remove('zen-mode');

    homeView.classList.add('active');
    workView.classList.remove('active');
    restView.classList.remove('active');
    homePanelContent.style.display = 'block';
    timerPanelContent.style.display = 'none';
    homeBtn.classList.remove('visible');

    // Hide mini time on lantern because we are home
    lanternTime.style.display = 'none';

    titleText.textContent = "SAKURA DOJO 🌸";
    workInput.value = "";
    restInput.value = "";
});

// Home Page Direct Buttons
document.getElementById('home-work-btn').addEventListener('click', () => {
    workMinutes = 25;
    switchToWork(false);
});

document.getElementById('home-rest-btn').addEventListener('click', () => {
    restMinutes = 5;
    switchToRest(false);
});

// Timer Panel Mode Buttons
document.getElementById('force-work-btn').addEventListener('click', () => {
    switchToWork(true);
});

document.getElementById('force-rest-btn').addEventListener('click', () => {
    switchToRest(true);
});

// Pause / Resume toggle
pauseBtn.addEventListener('click', () => {
    if (isRunning) {
        clearInterval(timerInterval);
        setRunningState(false);
    } else {
        startTimerCountdown();
    }
});

// Reset Button
document.getElementById('reset-btn').addEventListener('click', () => {
    if (isWorkMode) {
        switchToWork(false);
    } else {
        switchToRest(false);
    }
});

updateDisplay();