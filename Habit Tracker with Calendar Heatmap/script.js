// ===============================================
// MOMENTUM HABIT TRACKER - CORE FUNCTIONALITY
// ===============================================

// === STATE MANAGEMENT ===
let habits = [];
let currentYear = new Date().getFullYear();
let currentMonthView = new Date();

// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Momentum Habit Tracker Initialized');
    
    // Initialize Lucide icons
    lucide.createIcons();
    
    // Load data from localStorage
    loadHabits();
    
    // Setup event listeners
    setupEventListeners();
    
    // Render initial UI
    renderHabits();
    updateStats();
    createCalendarHeatmap();
    createCharts();
    createAchievements();
});

// === LOCAL STORAGE ===
function saveHabits() {
    localStorage.setItem('momentum-habits', JSON.stringify(habits));
}

function loadHabits() {
    const saved = localStorage.getItem('momentum-habits');
    if (saved) {
        habits = JSON.parse(saved);
    } else {
        // Demo data for first-time users
        habits = [
            {
                id: Date.now(),
                name: 'Morning Meditation',
                color: '#4ECDC4',
                createdAt: new Date().toISOString(),
                completedDates: generateDemoData(30)
            }
        ];
        saveHabits();
    }
}

function generateDemoData(days) {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < days; i++) {
        if (Math.random() > 0.3) { // 70% completion rate
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            dates.push(date.toISOString().split('T')[0]);
        }
    }
    return dates;
}

// === EVENT LISTENERS ===
function setupEventListeners() {
    // Add habit form
    document.getElementById('addHabitForm').addEventListener('submit', handleAddHabit);
    
    // Color picker
    document.getElementById('habitColor').addEventListener('input', (e) => {
        document.getElementById('colorPreview').style.background = e.target.value;
    });
    
    // Modal
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('deleteHabitBtn').addEventListener('click', handleDeleteHabit);
    
    // Stats button
    document.getElementById('statsBtn').addEventListener('click', () => {
        document.querySelector('.stats-section').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Year selector
    document.querySelectorAll('.year-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.year-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentYear = parseInt(e.target.dataset.year);
            createCalendarHeatmap();
        });
    });
    
    // Month navigation
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentMonthView.setMonth(currentMonthView.getMonth() - 1);
        updateMonthDisplay();
        createMonthlyChart();
    });
    
    document.getElementById('nextMonth').addEventListener('click', () => {
        currentMonthView.setMonth(currentMonthView.getMonth() + 1);
        updateMonthDisplay();
        createMonthlyChart();
    });
}

// === ADD HABIT ===
function handleAddHabit(e) {
    e.preventDefault();
    
    const input = document.getElementById('habitInput');
    const colorInput = document.getElementById('habitColor');
    const name = input.value.trim();
    
    if (!name) return;
    
    const habit = {
        id: Date.now(),
        name: name,
        color: colorInput.value,
        createdAt: new Date().toISOString(),
        completedDates: []
    };
    
    habits.push(habit);
    saveHabits();
    renderHabits();
    updateStats();
    createCalendarHeatmap();
    
    // Reset form
    input.value = '';
    colorInput.value = '#FF6B6B';
    document.getElementById('colorPreview').style.background = '#FF6B6B';
    
    // Show success toast
    showToast('Habit added successfully! 🎉');
}

// === RENDER HABITS ===
function renderHabits() {
    const grid = document.getElementById('habitsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (habits.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.add('visible');
        return;
    }
    
    emptyState.classList.remove('visible');
    
    grid.innerHTML = habits.map(habit => {
        const streak = calculateStreak(habit);
        const weekDays = getWeekDays();
        
        return `
            <div class="habit-card" style="--habit-color: ${habit.color}">
                <div class="habit-header">
                    <div>
                        <h3 class="habit-name">${habit.name}</h3>
                        <div class="habit-streak">
                            <i data-lucide="flame"></i>
                            <span>${streak} day streak</span>
                        </div>
                    </div>
                    <div class="habit-actions">
                        <button class="habit-btn" onclick="openHabitDetails(${habit.id})" title="View Details">
                            <i data-lucide="bar-chart-2"></i>
                        </button>
                    </div>
                </div>
                
                <div class="week-grid">
                    ${weekDays.map(day => {
                        const dateStr = day.date.toISOString().split('T')[0];
                        const isCompleted = habit.completedDates.includes(dateStr);
                        const isToday = dateStr === new Date().toISOString().split('T')[0];
                        
                        return `
                            <div class="day-cell ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}"
                                 onclick="toggleHabitDay(${habit.id}, '${dateStr}')"
                                 style="${isCompleted ? `background: ${habit.color}` : ''}">
                                <span class="day-label">${day.label}</span>
                                <span class="day-number">${day.number}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
    
    lucide.createIcons();
}

function getWeekDays() {
    const days = [];
    const today = new Date();
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        days.push({
            label: dayLabels[date.getDay()],
            number: date.getDate(),
            date: date
        });
    }
    
    return days;
}

// === TOGGLE HABIT COMPLETION ===
function toggleHabitDay(habitId, dateStr) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    const index = habit.completedDates.indexOf(dateStr);
    
    if (index > -1) {
        habit.completedDates.splice(index, 1);
        showToast('Day unmarked ✓');
    } else {
        habit.completedDates.push(dateStr);
        showToast('Great job! Keep it up! 🎉', 'success');
    }
    
    saveHabits();
    renderHabits();
    updateStats();
    createCalendarHeatmap();
    createCharts();
}

// === CALCULATE STREAK ===
function calculateStreak(habit) {
    if (habit.completedDates.length === 0) return 0;
    
    const sortedDates = habit.completedDates
        .map(d => new Date(d))
        .sort((a, b) => b - a);
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let checkDate = new Date(today);
    
    for (let i = 0; i < 365; i++) {
        const dateStr = checkDate.toISOString().split('T')[0];
        
        if (habit.completedDates.includes(dateStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

// === UPDATE STATISTICS ===
function updateStats() {
    // Current streak (longest streak across all habits)
    const maxStreak = habits.reduce((max, habit) => {
        const streak = calculateStreak(habit);
        return Math.max(max, streak);
    }, 0);
    document.getElementById('currentStreak').textContent = maxStreak;
    
    // This week completion rate
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    
    let totalPossible = habits.length * 7;
    let totalCompleted = 0;
    
    habits.forEach(habit => {
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            if (habit.completedDates.includes(dateStr)) {
                totalCompleted++;
            }
        }
    });
    
    const rate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
    document.getElementById('completionRate').textContent = rate + '%';
    
    // Total completed days (all habits)
    const totalDays = habits.reduce((sum, habit) => sum + habit.completedDates.length, 0);
    document.getElementById('totalCompleted').textContent = totalDays;
    
    // Update best streaks list
    updateBestStreaks();
}

function updateBestStreaks() {
    const list = document.getElementById('bestStreaksList');
    
    const streaks = habits.map(habit => ({
        name: habit.name,
        streak: calculateStreak(habit),
        color: habit.color
    })).sort((a, b) => b.streak - a.streak).slice(0, 5);
    
    list.innerHTML = streaks.map(item => `
        <div class="streak-item-card">
            <span class="streak-habit-name" style="color: ${item.color}">${item.name}</span>
            <span class="streak-days">${item.streak} days</span>
        </div>
    `).join('');
    
    if (streaks.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No streaks yet. Start tracking!</p>';
    }
}

// === CALENDAR HEATMAP (D3.js) ===
function createCalendarHeatmap() {
    const container = document.getElementById('calendarHeatmap');
    container.innerHTML = '';
    
    // Combine all habit data
    const allDates = {};
    habits.forEach(habit => {
        habit.completedDates.forEach(date => {
            allDates[date] = (allDates[date] || 0) + 1;
        });
    });
    
    const cellSize = 14;
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31);
    
    const width = 900;
    const height = 150;
    
    const svg = d3.select(container)
        .append('svg')
        .attr('width', width)
        .attr('height', height);
    
    const data = d3.timeDays(yearStart, yearEnd).map(date => {
        const dateStr = date.toISOString().split('T')[0];
        return {
            date: date,
            count: allDates[dateStr] || 0
        };
    });
    
    const colorScale = d3.scaleQuantize()
        .domain([0, Math.max(...Object.values(allDates), 1)])
        .range(['#FFE8DC', '#FFD1C1', '#FFB5B5', '#FF9494', '#FF6B6B']);
    
    const months = d3.timeMonths(yearStart, yearEnd);
    
    svg.selectAll('.month-label')
        .data(months)
        .enter()
        .append('text')
        .attr('class', 'month-label')
        .attr('x', d => d3.timeWeek.count(yearStart, d) * (cellSize + 2))
        .attr('y', 10)
        .style('font-size', '11px')
        .style('fill', '#6B7280')
        .text(d => d3.timeFormat('%b')(d));
    
    const weeks = svg.selectAll('.week')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'week')
        .attr('width', cellSize)
        .attr('height', cellSize)
        .attr('x', d => d3.timeWeek.count(yearStart, d.date) * (cellSize + 2))
        .attr('y', d => d.date.getDay() * (cellSize + 2) + 20)
        .attr('rx', 3)
        .attr('fill', d => d.count === 0 ? '#FFF4ED' : colorScale(d.count))
        .style('cursor', 'pointer')
        .on('mouseover', function(event, d) {
            d3.select(this).attr('stroke', '#FF6B6B').attr('stroke-width', 2);
        })
        .on('mouseout', function() {
            d3.select(this).attr('stroke', 'none');
        })
        .append('title')
        .text(d => `${d.date.toDateString()}: ${d.count} ${d.count === 1 ? 'habit' : 'habits'} completed`);
}

// === CHARTS ===
function createCharts() {
    createWeeklyChart();
    createMonthlyChart();
}

function createWeeklyChart() {
    const ctx = document.getElementById('weeklyChart');
    if (!ctx) return;
    
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = new Array(7).fill(0);
    
    const today = new Date();
    habits.forEach(habit => {
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - (6 - i));
            const dateStr = date.toISOString().split('T')[0];
            if (habit.completedDates.includes(dateStr)) {
                data[i]++;
            }
        }
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: weekDays,
            datasets: [{
                label: 'Habits Completed',
                data: data,
                backgroundColor: 'rgba(255, 107, 107, 0.6)',
                borderColor: '#FF6B6B',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        color: '#6B7280'
                    },
                    grid: {
                        color: 'rgba(255, 107, 107, 0.1)'
                    }
                },
                x: {
                    ticks: { color: '#6B7280' },
                    grid: { display: false }
                }
            }
        }
    });
}

function createMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;
    
    const year = currentMonthView.getFullYear();
    const month = currentMonthView.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const labels = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const data = new Array(daysInMonth).fill(0);
    
    habits.forEach(habit => {
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            if (habit.completedDates.includes(dateStr)) {
                data[day - 1]++;
            }
        }
    });
    
    // Clear previous chart
    const existingChart = Chart.getChart(ctx);
    if (existingChart) {
        existingChart.destroy();
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Completions',
                data: data,
                borderColor: '#FF6B6B',
                backgroundColor: 'rgba(255, 107, 107, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#FF6B6B',
                pointBorderColor: '#FFF',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        color: '#6B7280'
                    },
                    grid: {
                        color: 'rgba(255, 107, 107, 0.1)'
                    }
                },
                x: {
                    ticks: { color: '#6B7280' },
                    grid: { display: false }
                }
            }
        }
    });
}

function updateMonthDisplay() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('currentMonth').textContent = 
        `${monthNames[currentMonthView.getMonth()]} ${currentMonthView.getFullYear()}`;
}

// === ACHIEVEMENTS ===
function createAchievements() {
    const achievements = [
        { id: 1, name: 'First Step', desc: 'Complete your first habit', icon: '🌱', check: () => habits.some(h => h.completedDates.length > 0) },
        { id: 2, name: 'Week Warrior', desc: '7-day streak', icon: '🔥', check: () => habits.some(h => calculateStreak(h) >= 7) },
        { id: 3, name: 'Habit Builder', desc: 'Create 3 habits', icon: '🏗️', check: () => habits.length >= 3 },
        { id: 4, name: 'Month Master', desc: '30-day streak', icon: '👑', check: () => habits.some(h => calculateStreak(h) >= 30) },
        { id: 5, name: 'Century Club', desc: '100 total completions', icon: '💯', check: () => habits.reduce((sum, h) => sum + h.completedDates.length, 0) >= 100 },
        { id: 6, name: 'Perfect Week', desc: '100% completion for a week', icon: '⭐', check: () => {
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - 6);
            let perfect = true;
            for (let i = 0; i < 7; i++) {
                const date = new Date(weekStart);
                date.setDate(date.getDate() + i);
                const dateStr = date.toISOString().split('T')[0];
                if (!habits.every(h => h.completedDates.includes(dateStr))) {
                    perfect = false;
                    break;
                }
            }
            return perfect && habits.length > 0;
        }},
        { id: 7, name: 'Consistency King', desc: '60-day streak', icon: '🎯', check: () => habits.some(h => calculateStreak(h) >= 60) },
        { id: 8, name: 'Habit Master', desc: '90-day streak', icon: '🏆', check: () => habits.some(h => calculateStreak(h) >= 90) }
    ];
    
    const grid = document.getElementById('achievementsGrid');
    grid.innerHTML = achievements.map(ach => {
        const unlocked = ach.check();
        return `
            <div class="achievement-card ${unlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-name">${ach.name}</div>
                <div class="achievement-desc">${ach.desc}</div>
            </div>
        `;
    }).join('');
}

// === MODAL ===
let currentHabitId = null;

function openHabitDetails(habitId) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    currentHabitId = habitId;
    
    document.getElementById('modalHabitName').textContent = habit.name;
    document.getElementById('modalStreak').textContent = calculateStreak(habit) + ' days';
    document.getElementById('modalBestStreak').textContent = calculateBestStreak(habit) + ' days';
    document.getElementById('modalTotal').textContent = habit.completedDates.length + ' days';
    
    const daysSinceCreated = Math.floor((new Date() - new Date(habit.createdAt)) / (1000 * 60 * 60 * 24));
    const rate = daysSinceCreated > 0 ? Math.round((habit.completedDates.length / daysSinceCreated) * 100) : 0;
    document.getElementById('modalRate').textContent = rate + '%';
    
    document.getElementById('habitModal').classList.add('active');
    lucide.createIcons();
}

function closeModal() {
    document.getElementById('habitModal').classList.remove('active');
    currentHabitId = null;
}

function handleDeleteHabit() {
    if (!currentHabitId) return;
    
    if (confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
        habits = habits.filter(h => h.id !== currentHabitId);
        saveHabits();
        renderHabits();
        updateStats();
        createCalendarHeatmap();
        createCharts();
        createAchievements();
        closeModal();
        showToast('Habit deleted', 'info');
    }
}

function calculateBestStreak(habit) {
    if (habit.completedDates.length === 0) return 0;
    
    const sorted = habit.completedDates
        .map(d => new Date(d))
        .sort((a, b) => a - b);
    
    let maxStreak = 1;
    let currentStreak = 1;
    
    for (let i = 1; i < sorted.length; i++) {
        const diff = (sorted[i] - sorted[i - 1]) / (1000 * 60 * 60 * 24);
        
        if (diff === 1) {
            currentStreak++;
            maxStreak = Math.max(maxStreak, currentStreak);
        } else {
            currentStreak = 1;
        }
    }
    
    return maxStreak;
}

// === TOAST NOTIFICATION ===
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    
    toastMessage.textContent = message;
    
    const icon = type === 'success' ? 'check-circle' : 'info';
    toastIcon.innerHTML = `<i data-lucide="${icon}"></i>`;
    lucide.createIcons();
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// === UTILITY FUNCTIONS ===

// Format date
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Export data as JSON
function exportData() {
    const data = JSON.stringify(habits, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momentum-habits-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Import data from JSON
function importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            habits = imported;
            saveHabits();
            renderHabits();
            updateStats();
            createCalendarHeatmap();
            createCharts();
            showToast('Data imported successfully!');
        } catch (error) {
            showToast('Error importing data', 'error');
        }
    };
    reader.readAsText(file);
}

// Make functions available globally
window.toggleHabitDay = toggleHabitDay;
window.openHabitDetails = openHabitDetails;
window.exportData = exportData;
window.importData = importData;

// Initialize month display
updateMonthDisplay();

console.log('✅ All systems ready! Start building your habits! 🎯');
