/**
 * ============================================================
 * POMODORO PRODUCTIVITY APP — app.js
 * Full-Featured Timer with Tasks, Statistics, and Sounds
 * ============================================================
 */

// ─── State Management ───────────────────────────────────────
const state = {
  mode: 'pomodoro',              // Current mode: pomodoro, shortBreak, longBreak
  isRunning: false,              // Timer running state
  timeRemaining: 25 * 60,        // Seconds remaining
  sessions: 0,                   // Completed pomodoro sessions
  currentSession: 1,             // Current session number
  tasks: [],                     // Task list
  currentTaskId: null,           // Active task ID
  
  settings: {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    longBreakInterval: 4,
    autoStartBreaks: false,
    autoStartPomodoros: false,
    alarmSound: true,
    tickSound: false,
    whiteNoise: false
  },
  
  stats: {
    totalPomodoros: 0,
    totalMinutes: 0,
    currentStreak: 0,
    bestStreak: 0,
    todayPomodoros: 0,
    lastSessionDate: null,
    history: []
  },
  
  theme: 'zen'
};

// ─── Timer Variables ────────────────────────────────────────
let timerInterval = null;
const CIRCUMFERENCE = 534; // 2 * π * 85 (radius)

// ─── Audio Context (Simulated sounds with Web Audio API) ───
const audioContext = typeof AudioContext !== 'undefined' 
  ? new (window.AudioContext || window.webkitAudioContext)()
  : null;

let tickOscillator = null;
let noiseNode = null;

// ─── Initialize App ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initCircularProgress();
  updateDisplay();
  renderTasks();
  updateStatsDisplay();
  applyTheme();
  
  // Check if it's a new day and reset today's count
  checkNewDay();
});

/**
 * Load state from localStorage
 */
function loadState() {
  const saved = localStorage.getItem('pomodoroState');
  if (saved) {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);
    state.isRunning = false; // Don't auto-resume
  }
  
  // Apply settings to form
  document.getElementById('pomodoroDuration').value = state.settings.pomodoro;
  document.getElementById('shortBreakDuration').value = state.settings.shortBreak;
  document.getElementById('longBreakDuration').value = state.settings.longBreak;
  document.getElementById('longBreakInterval').value = state.settings.longBreakInterval;
  document.getElementById('autoStartBreaks').checked = state.settings.autoStartBreaks;
  document.getElementById('autoStartPomodoros').checked = state.settings.autoStartPomodoros;
  document.getElementById('alarmToggle').checked = state.settings.alarmSound;
  document.getElementById('tickToggle').checked = state.settings.tickSound;
  document.getElementById('noiseToggle').checked = state.settings.whiteNoise;
}

/**
 * Save state to localStorage
 */
function saveState() {
  localStorage.setItem('pomodoroState', JSON.stringify(state));
}

/**
 * Check if it's a new day
 */
function checkNewDay() {
  const today = new Date().toDateString();
  if (state.stats.lastSessionDate !== today) {
    state.stats.todayPomodoros = 0;
    state.stats.lastSessionDate = today;
    saveState();
  }
}

// ═══════════════════════════════════════════════════════════
//  TIMER FUNCTIONS
// ═══════════════════════════════════════════════════════════

/**
 * Switch timer mode (pomodoro, short break, long break)
 */
function switchMode(mode) {
  if (state.isRunning) {
    if (!confirm('Timer is running. Switch anyway?')) return;
    stopTimer();
  }
  
  state.mode = mode;
  resetTimer();
  
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  
  updateDisplay();
}

/**
 * Toggle timer (start/pause)
 */
function toggleTimer() {
  if (state.isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

/**
 * Start timer
 */
function startTimer() {
  state.isRunning = true;
  
  // Update button
  document.getElementById('startBtn').classList.add('running');
  document.getElementById('btnIcon').textContent = '⏸';
  document.getElementById('btnText').textContent = 'Pause';
  
  // Start tick sound if enabled
  if (state.settings.tickSound && audioContext) {
    startTickSound();
  }
  
  // Main timer loop
  timerInterval = setInterval(() => {
    state.timeRemaining--;
    
    updateDisplay();
    
    if (state.timeRemaining <= 0) {
      completeSession();
    }
  }, 1000);
  
  saveState();
}

/**
 * Pause timer
 */
function pauseTimer() {
  state.isRunning = false;
  
  // Update button
  document.getElementById('startBtn').classList.remove('running');
  document.getElementById('btnIcon').textContent = '▶';
  document.getElementById('btnText').textContent = 'Start';
  
  clearInterval(timerInterval);
  stopTickSound();
  saveState();
}

/**
 * Stop timer completely
 */
function stopTimer() {
  pauseTimer();
  stopTickSound();
  stopWhiteNoise();
}

/**
 * Reset timer to current mode's duration
 */
function resetTimer() {
  stopTimer();
  
  const durations = {
    pomodoro: state.settings.pomodoro * 60,
    shortBreak: state.settings.shortBreak * 60,
    longBreak: state.settings.longBreak * 60
  };
  
  state.timeRemaining = durations[state.mode];
  updateDisplay();
  saveState();
}

/**
 * Skip current session
 */
function skipSession() {
  if (!confirm('Skip this session?')) return;
  completeSession(true);
}

/**
 * Complete session (timer reaches 0)
 */
function completeSession(skipped = false) {
  stopTimer();
  
  if (!skipped) {
    // Play alarm sound
    if (state.settings.alarmSound) {
      playAlarmSound();
    }
    
    // Show browser notification
    showNotification();
    
    // Update stats
    if (state.mode === 'pomodoro') {
      state.sessions++;
      state.stats.totalPomodoros++;
      state.stats.totalMinutes += state.settings.pomodoro;
      state.stats.todayPomodoros++;
      state.stats.currentStreak++;
      
      if (state.stats.currentStreak > state.stats.bestStreak) {
        state.stats.bestStreak = state.stats.currentStreak;
      }
      
      // Add to history
      state.stats.history.unshift({
        type: 'Focus',
        duration: state.settings.pomodoro,
        timestamp: new Date().toISOString()
      });
      
      // Limit history to last 20 sessions
      if (state.stats.history.length > 20) {
        state.stats.history = state.stats.history.slice(0, 20);
      }
      
      // Increment task pomodoros if there's an active task
      if (state.currentTaskId) {
        const task = state.tasks.find(t => t.id === state.currentTaskId);
        if (task) {
          task.pomodoros++;
          renderTasks();
        }
      }
    }
  } else {
    // Skipped session
    if (state.mode === 'pomodoro') {
      state.stats.currentStreak = 0;
    }
  }
  
  // Auto-advance to next mode
  const nextMode = getNextMode();
  switchMode(nextMode);
  
  // Auto-start if enabled
  if (
    (nextMode !== 'pomodoro' && state.settings.autoStartBreaks) ||
    (nextMode === 'pomodoro' && state.settings.autoStartPomodoros)
  ) {
    setTimeout(() => startTimer(), 1000);
  }
  
  updateStatsDisplay();
  saveState();
}

/**
 * Get next mode based on current sessions
 */
function getNextMode() {
  if (state.mode === 'pomodoro') {
    // After a pomodoro, take a break
    if (state.sessions % state.settings.longBreakInterval === 0) {
      return 'longBreak';
    } else {
      return 'shortBreak';
    }
  } else {
    // After a break, start pomodoro
    return 'pomodoro';
  }
}

/**
 * Update timer display
 */
function updateDisplay() {
  const minutes = Math.floor(state.timeRemaining / 60);
  const seconds = state.timeRemaining % 60;
  
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  document.getElementById('timerDisplay').textContent = display;
  
  // Update label
  const labels = {
    pomodoro: 'Focus Time',
    shortBreak: 'Short Break',
    longBreak: 'Long Break'
  };
  document.getElementById('timerLabel').textContent = labels[state.mode];
  
  // Update session counter
  const currentSession = state.sessions % state.settings.longBreakInterval || state.settings.longBreakInterval;
  document.getElementById('sessionCounter').textContent = 
    `Session ${currentSession} of ${state.settings.longBreakInterval}`;
  
  // Update progress circle
  updateProgress();
  
  // Update page title
  document.title = `${display} — Pomodoro`;
}

/**
 * Initialize circular progress with SVG gradient
 */
function initCircularProgress() {
  const svg = document.querySelector('.progress-ring');
  
  // Create gradient definition
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
  gradient.setAttribute('id', 'gradient');
  gradient.setAttribute('x1', '0%');
  gradient.setAttribute('y1', '0%');
  gradient.setAttribute('x2', '100%');
  gradient.setAttribute('y2', '100%');
  
  const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', getComputedStyle(document.documentElement)
    .getPropertyValue('--accent').trim() || '#667eea');
  
  const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', '#764ba2');
  
  gradient.appendChild(stop1);
  gradient.appendChild(stop2);
  defs.appendChild(gradient);
  svg.insertBefore(defs, svg.firstChild);
}

/**
 * Update circular progress
 */
function updateProgress() {
  const durations = {
    pomodoro: state.settings.pomodoro * 60,
    shortBreak: state.settings.shortBreak * 60,
    longBreak: state.settings.longBreak * 60
  };
  
  const totalTime = durations[state.mode];
  const progress = state.timeRemaining / totalTime;
  const offset = CIRCUMFERENCE * (1 - progress);
  
  document.getElementById('progressCircle').style.strokeDashoffset = offset;
}

// ═══════════════════════════════════════════════════════════
//  TASK MANAGEMENT
// ═══════════════════════════════════════════════════════════

/**
 * Add new task
 */
function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  
  if (!text) return;
  
  const task = {
    id: Date.now(),
    text: text,
    completed: false,
    pomodoros: 0,
    createdAt: new Date().toISOString()
  };
  
  state.tasks.unshift(task);
  input.value = '';
  
  renderTasks();
  saveState();
}

/**
 * Handle Enter key in task input
 */
function handleTaskEnter(event) {
  if (event.key === 'Enter') {
    addTask();
  }
}

/**
 * Toggle task completion
 */
function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    renderTasks();
    saveState();
  }
}

/**
 * Delete task
 */
function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  if (state.currentTaskId === id) {
    state.currentTaskId = null;
  }
  renderTasks();
  saveState();
}

/**
 * Select task as current focus
 */
function selectTask(id) {
  state.currentTaskId = id;
  renderTasks();
  saveState();
}

/**
 * Toggle task list visibility
 */
function toggleTaskList() {
  const list = document.getElementById('taskList');
  const icon = document.getElementById('taskToggleIcon');
  
  if (list.style.maxHeight === '0px') {
    list.style.maxHeight = '300px';
    icon.textContent = '▼';
  } else {
    list.style.maxHeight = '0px';
    icon.textContent = '▶';
  }
}

/**
 * Render task list
 */
function renderTasks() {
  const container = document.getElementById('taskList');
  const empty = document.getElementById('emptyTasks');
  
  if (state.tasks.length === 0) {
    empty.style.display = 'block';
    container.querySelectorAll('.task-item').forEach(el => el.remove());
    return;
  }
  
  empty.style.display = 'none';
  
  // Clear existing tasks
  container.querySelectorAll('.task-item').forEach(el => el.remove());
  
  // Render each task
  state.tasks.forEach((task, index) => {
    const item = document.createElement('div');
    item.className = 'task-item' + (task.completed ? ' completed' : '');
    item.style.animationDelay = `${index * 0.05}s`;
    
    item.innerHTML = `
      <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
           onclick="toggleTask(${task.id})"></div>
      <div class="task-text" onclick="selectTask(${task.id})" 
           style="${state.currentTaskId === task.id ? 'color: var(--accent); font-weight: 600;' : ''}"
           title="Click to set as current task">
        ${escapeHtml(task.text)}
      </div>
      <span class="task-pomodoros">${task.pomodoros} 🍅</span>
      <button class="task-delete" onclick="deleteTask(${task.id})">🗑️</button>
    `;
    
    container.appendChild(item);
  });
}

// ═══════════════════════════════════════════════════════════
//  SETTINGS
// ═══════════════════════════════════════════════════════════

/**
 * Toggle settings modal
 */
function toggleSettings() {
  const modal = document.getElementById('settingsModal');
  modal.classList.toggle('active');
}

/**
 * Adjust setting value with +/- buttons
 */
function adjustSetting(setting, delta) {
  const input = document.getElementById(setting + (setting === 'longBreakInterval' ? '' : 'Duration'));
  let value = parseInt(input.value) + delta;
  
  // Enforce min/max
  const min = parseInt(input.min);
  const max = parseInt(input.max);
  value = Math.max(min, Math.min(max, value));
  
  input.value = value;
  updateSettings();
}

/**
 * Update settings from form
 */
function updateSettings() {
  state.settings.pomodoro = parseInt(document.getElementById('pomodoroDuration').value);
  state.settings.shortBreak = parseInt(document.getElementById('shortBreakDuration').value);
  state.settings.longBreak = parseInt(document.getElementById('longBreakDuration').value);
  state.settings.longBreakInterval = parseInt(document.getElementById('longBreakInterval').value);
  state.settings.autoStartBreaks = document.getElementById('autoStartBreaks').checked;
  state.settings.autoStartPomodoros = document.getElementById('autoStartPomodoros').checked;
  
  // Reset timer if not running
  if (!state.isRunning) {
    resetTimer();
  }
  
  saveState();
}

/**
 * Request browser notification permission
 */
function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        alert('✅ Notifications enabled! You\'ll be notified when sessions end.');
      }
    });
  } else if (Notification.permission === 'granted') {
    alert('✅ Notifications are already enabled!');
  } else {
    alert('❌ Notifications are blocked. Please enable them in your browser settings.');
  }
}

/**
 * Show browser notification
 */
function showNotification() {
  if ('Notification' in window && Notification.permission === 'granted') {
    const titles = {
      pomodoro: '🍅 Focus Session Complete!',
      shortBreak: '☕ Short Break Over!',
      longBreak: '🌴 Long Break Over!'
    };
    
    const bodies = {
      pomodoro: 'Time for a break! Great work!',
      shortBreak: 'Back to focus mode!',
      longBreak: 'Ready to focus again!'
    };
    
    new Notification(titles[state.mode], {
      body: bodies[state.mode],
      icon: '🍅',
      badge: '🍅'
    });
  }
}

// ═══════════════════════════════════════════════════════════
//  THEME MANAGEMENT
// ═══════════════════════════════════════════════════════════

/**
 * Set theme
 */
function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  
  // Update active button
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === theme);
  });
  
  // Recreate gradient for progress ring
  initCircularProgress();
  
  saveState();
}

/**
 * Apply saved theme on load
 */
function applyTheme() {
  setTheme(state.theme);
}

// ═══════════════════════════════════════════════════════════
//  STATISTICS
// ═══════════════════════════════════════════════════════════

/**
 * Toggle statistics modal
 */
function toggleStats() {
  const modal = document.getElementById('statsModal');
  modal.classList.toggle('active');
  if (modal.classList.contains('active')) {
    updateStatsDisplay();
  }
}

/**
 * Update statistics display
 */
function updateStatsDisplay() {
  // Overview stats
  document.getElementById('totalPomodoros').textContent = state.stats.totalPomodoros;
  document.getElementById('totalMinutes').textContent = state.stats.totalMinutes;
  document.getElementById('currentStreak').textContent = state.stats.currentStreak;
  document.getElementById('bestStreak').textContent = state.stats.bestStreak;
  
  // Today's progress
  const todayGoal = 8; // 8 pomodoros per day
  const todayPct = Math.min(100, (state.stats.todayPomodoros / todayGoal) * 100);
  document.getElementById('todayProgress').style.width = todayPct + '%';
  document.getElementById('todayCompleted').textContent = state.stats.todayPomodoros;
  
  // Render history
  renderHistory();
}

/**
 * Render session history
 */
function renderHistory() {
  const container = document.getElementById('historyList');
  
  if (state.stats.history.length === 0) {
    container.innerHTML = '<div class="empty-history"><p>No sessions yet. Start your first pomodoro!</p></div>';
    return;
  }
  
  container.innerHTML = state.stats.history.map(session => {
    const date = new Date(session.timestamp);
    const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    return `
      <div class="history-item">
        <div class="history-info">
          <div class="history-type">🍅 ${session.type} Session</div>
          <div class="history-time">${dateStr} at ${timeStr}</div>
        </div>
        <div class="history-duration">${session.duration}m</div>
      </div>
    `;
  }).join('');
}

/**
 * Clear all statistics
 */
function clearStats() {
  if (!confirm('Are you sure you want to clear all statistics? This cannot be undone.')) {
    return;
  }
  
  state.stats = {
    totalPomodoros: 0,
    totalMinutes: 0,
    currentStreak: 0,
    bestStreak: 0,
    todayPomodoros: 0,
    lastSessionDate: null,
    history: []
  };
  
  updateStatsDisplay();
  saveState();
  alert('✅ All statistics have been cleared.');
}

// ═══════════════════════════════════════════════════════════
//  SOUND CONTROLS
// ═══════════════════════════════════════════════════════════

/**
 * Toggle alarm sound
 */
function toggleAlarm() {
  state.settings.alarmSound = document.getElementById('alarmToggle').checked;
  saveState();
}

/**
 * Toggle tick sound
 */
function toggleTick() {
  state.settings.tickSound = document.getElementById('tickToggle').checked;
  
  if (state.settings.tickSound && state.isRunning) {
    startTickSound();
  } else {
    stopTickSound();
  }
  
  saveState();
}

/**
 * Toggle white noise
 */
function toggleNoise() {
  state.settings.whiteNoise = document.getElementById('noiseToggle').checked;
  
  if (state.settings.whiteNoise) {
    startWhiteNoise();
  } else {
    stopWhiteNoise();
  }
  
  saveState();
}

/**
 * Play alarm sound (using Web Audio API)
 */
function playAlarmSound() {
  if (!audioContext) return;
  
  const osc = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  osc.frequency.value = 800;
  gainNode.gain.value = 0.3;
  
  osc.start();
  
  // Three beeps
  setTimeout(() => osc.stop(), 200);
  setTimeout(() => {
    const osc2 = audioContext.createOscillator();
    const gain2 = audioContext.createGain();
    osc2.connect(gain2);
    gain2.connect(audioContext.destination);
    osc2.frequency.value = 800;
    gain2.gain.value = 0.3;
    osc2.start();
    setTimeout(() => osc2.stop(), 200);
  }, 300);
  setTimeout(() => {
    const osc3 = audioContext.createOscillator();
    const gain3 = audioContext.createGain();
    osc3.connect(gain3);
    gain3.connect(audioContext.destination);
    osc3.frequency.value = 1000;
    gain3.gain.value = 0.3;
    osc3.start();
    setTimeout(() => osc3.stop(), 400);
  }, 600);
}

/**
 * Start tick sound
 */
function startTickSound() {
  if (!audioContext || tickOscillator) return;
  
  tickOscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  tickOscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  tickOscillator.frequency.value = 1000;
  gainNode.gain.value = 0.05;
  
  tickOscillator.start();
  
  // Pulse effect
  setInterval(() => {
    if (tickOscillator && state.isRunning) {
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    }
  }, 1000);
}

/**
 * Stop tick sound
 */
function stopTickSound() {
  if (tickOscillator) {
    tickOscillator.stop();
    tickOscillator = null;
  }
}

/**
 * Start white noise
 */
function startWhiteNoise() {
  if (!audioContext || noiseNode) return;
  
  const bufferSize = 2 * audioContext.sampleRate;
  const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  
  noiseNode = audioContext.createBufferSource();
  noiseNode.buffer = noiseBuffer;
  noiseNode.loop = true;
  
  const gainNode = audioContext.createGain();
  gainNode.gain.value = 0.1;
  
  noiseNode.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  noiseNode.start();
}

/**
 * Stop white noise
 */
function stopWhiteNoise() {
  if (noiseNode) {
    noiseNode.stop();
    noiseNode = null;
  }
}

// ═══════════════════════════════════════════════════════════
//  UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Save state periodically
 */
setInterval(() => {
  if (state.isRunning) {
    saveState();
  }
}, 10000); // Every 10 seconds

/**
 * Handle page visibility change (pause timer when tab hidden)
 */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.isRunning) {
    // Optionally pause timer when tab is hidden
    // pauseTimer();
  }
});

/**
 * Prevent accidental page close
 */
window.addEventListener('beforeunload', (e) => {
  if (state.isRunning) {
    e.preventDefault();
    e.returnValue = 'Timer is running. Are you sure you want to leave?';
  }
});
