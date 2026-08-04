const { ipcRenderer } = require('electron');

let workMinutes = 25;
let restMinutes = 5;
let remainingSeconds = workMinutes * 60;
let displayInterval = null; // cosmetic repaint only, never the alarm
let isRunning = false;
let isWorkMode = true;
let ringInterval = null;
let currentEndTime = null; // authoritative, set by main process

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

const lanternToggle = document.getElementById('lantern-toggle');
const dynamicPanel = document.getElementById('dynamic-panel');
const lanternArrow = document.getElementById('lantern-arrow');
const lanternTime = document.getElementById('lantern-time');

lanternToggle.addEventListener('click', () => {
    dynamicPanel.classList.toggle('collapsed');
    lanternArrow.textContent = dynamicPanel.classList.contains('collapsed') ? '▼' : '▲';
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
    timerDisplay.textContent = formattedTime;
    lanternTime.textContent = formattedTime;

    if (pauseBtn && !isRunning) {
        const fullTime = (isWorkMode ? workMinutes : restMinutes) * 60;
        pauseBtn.textContent = remainingSeconds === fullTime ? 'Start' : (remainingSeconds > 0 ? 'Resume' : 'Pause');
    }
}

let audioCtx = null;
function ensureAudioContext() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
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
    document.body.classList.toggle('timer-active', running);
    if (pauseBtn) {
        if (running) {
            pauseBtn.textContent = 'Pause';
        } else {
            const fullTime = (isWorkMode ? workMinutes : restMinutes) * 60;
            pauseBtn.textContent = remainingSeconds === fullTime ? 'Start' : (remainingSeconds > 0 ? 'Resume' : 'Pause');
        }
    }
}

function showNotificationBanner(message, onAccept) {
    const existing = document.getElementById('alert-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'alert-banner';
    banner.style.cssText = `
        position: absolute;
        top: 60px;
        left: 50%;
        transform: translateX(-50%);
        width: 180px;
        box-sizing: border-box;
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
        <div style="font-size: 10px; font-weight: bold; color: #ffd166; margin-bottom: 4px; line-height: 1.3;">🌸 ${message}</div>
        <button id="accept-banner-btn" style="
            background: #ffd166; color: #27160b; border: none; padding: 4px 10px;
            font-family: inherit; font-size: 9px; font-weight: bold; border-radius: 4px;
            cursor: pointer; -webkit-app-region: no-drag;
        ">OK, Let's Go!</button>
    `;

    // Appended inside .widget-container (which now has position: relative)
    // so the banner is boxed to the widget instead of the full transparent window
    document.querySelector('.widget-container').appendChild(banner);

    dynamicPanel.classList.remove('collapsed');
    lanternArrow.textContent = '▲';

    document.getElementById('accept-banner-btn').addEventListener('click', () => {
        clearInterval(ringInterval);
        banner.remove();
        onAccept();
    });
}

// ---- Display loop: cosmetic only. Alarm never depends on this. ----
function startDisplayLoop() {
    clearInterval(displayInterval);
    displayInterval = setInterval(() => {
        if (currentEndTime === null) return;
        remainingSeconds = Math.max(0, Math.ceil((currentEndTime - Date.now()) / 1000));
        updateDisplay();
    }, 250);
}

function startTimerCountdown() {
    if (isRunning || remainingSeconds <= 0) return;
    ensureAudioContext();
    setRunningState(true);
    ipcRenderer.send('start-timer', { durationMs: remainingSeconds * 1000 });
    startDisplayLoop();
}

ipcRenderer.on('timer-started', (event, { endTime }) => {
    currentEndTime = endTime;
});

ipcRenderer.on('timer-complete', () => {
    clearInterval(displayInterval);
    currentEndTime = null;
    remainingSeconds = 0;
    updateDisplay();
    setRunningState(false);

    playRingChime();
    ringInterval = setInterval(playRingChime, 2500);

    if (isWorkMode) {
        showNotificationBanner("Training Complete! Break Time!", () => switchToRest(true));
    } else {
        showNotificationBanner("Break Over! Work Time Begin!", () => switchToWork(true));
    }
});

ipcRenderer.on('timer-paused', (event, { remainingMs }) => {
    remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
    updateDisplay();
});

function switchToWork(autoStart = false) {
    clearInterval(displayInterval);
    clearInterval(ringInterval);
    ipcRenderer.send('cancel-timer');
    const existingBanner = document.getElementById('alert-banner');
    if (existingBanner) existingBanner.remove();

    setRunningState(false);
    isWorkMode = true;
    currentEndTime = null;
    document.body.classList.remove('zen-mode');

    const customVal = clampMinutes(parseInt(workInput.value), 1, 180);
    if (customVal !== null) workMinutes = customVal;
    remainingSeconds = workMinutes * 60;

    homeView.classList.remove('active');
    workView.classList.add('active');
    restView.classList.remove('active');
    homePanelContent.style.display = 'none';
    timerPanelContent.style.display = 'block';
    homeBtn.classList.add('visible');
    lanternTime.style.display = 'inline-block';

    modeLabel.textContent = "TRAINING SESSION";
    titleText.textContent = "SAKURA DOJO 🌸";
    updateDisplay();

    if (autoStart) startTimerCountdown();
}

function switchToRest(autoStart = false) {
    clearInterval(displayInterval);
    clearInterval(ringInterval);
    ipcRenderer.send('cancel-timer');
    const existingBanner = document.getElementById('alert-banner');
    if (existingBanner) existingBanner.remove();

    setRunningState(false);
    isWorkMode = false;
    currentEndTime = null;
    document.body.classList.add('zen-mode');

    const customVal = clampMinutes(parseInt(restInput.value), 1, 60);
    if (customVal !== null) restMinutes = customVal;
    remainingSeconds = restMinutes * 60;

    homeView.classList.remove('active');
    restView.classList.add('active');
    workView.classList.remove('active');
    homePanelContent.style.display = 'none';
    timerPanelContent.style.display = 'block';
    homeBtn.classList.add('visible');
    lanternTime.style.display = 'inline-block';

    modeLabel.textContent = "ZEN BREAK MODE";
    titleText.textContent = "ZEN DOJO 🌸";
    updateDisplay();

    if (autoStart) startTimerCountdown();
}

homeBtn.addEventListener('click', () => {
    clearInterval(displayInterval);
    clearInterval(ringInterval);
    ipcRenderer.send('cancel-timer');
    const existing = document.getElementById('alert-banner');
    if (existing) existing.remove();

    setRunningState(false);
    currentEndTime = null;
    document.body.classList.remove('zen-mode');

    homeView.classList.add('active');
    workView.classList.remove('active');
    restView.classList.remove('active');
    homePanelContent.style.display = 'block';
    timerPanelContent.style.display = 'none';
    homeBtn.classList.remove('visible');
    lanternTime.style.display = 'none';

    titleText.textContent = "SAKURA DOJO 🌸";
    workInput.value = "";
    restInput.value = "";
});

document.getElementById('home-work-btn').addEventListener('click', () => {
    workMinutes = 25;
    switchToWork(false);
});

document.getElementById('home-rest-btn').addEventListener('click', () => {
    restMinutes = 5;
    switchToRest(false);
});

document.getElementById('force-work-btn').addEventListener('click', () => switchToWork(false));
document.getElementById('force-rest-btn').addEventListener('click', () => switchToRest(false));

pauseBtn.addEventListener('click', () => {
    if (isRunning) {
        ipcRenderer.send('pause-timer');
        clearInterval(displayInterval);
        setRunningState(false);
    } else {
        startTimerCountdown();
    }
});

document.getElementById('reset-btn').addEventListener('click', () => {
    if (isWorkMode) switchToWork(false);
    else switchToRest(false);
});

updateDisplay();