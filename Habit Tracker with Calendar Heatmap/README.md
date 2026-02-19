# 🌟 Momentum - Beautiful Habit Tracker

A stunning, feature-rich habit tracker with calendar heatmap visualization. Built with pure HTML, CSS, and JavaScript, featuring a warm organic design aesthetic that makes building better habits a delightful experience.

![Version](https://img.shields.io/badge/Version-1.0.0-orange)
![License](https://img.shields.io/badge/License-MIT-blue)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

## ✨ Features

### 🎨 **Beautiful Design**
- **Warm Organic Aesthetic**: Soft gradients, natural colors, gentle curves
- **Unique Typography**: Playfair Display + DM Sans + Crimson Pro
- **Smooth Animations**: Entrance animations, hover effects, micro-interactions
- **Responsive Layout**: Perfect on mobile, tablet, and desktop
- **Accessibility**: High contrast, keyboard navigation, ARIA labels

### 🎯 **Core Features**

**Habit Management**
- ✅ Add unlimited habits with custom names
- 🎨 Choose custom colors for each habit
- 📅 Track daily completions with one click
- 🔥 Real-time streak calculation
- 📊 Individual habit statistics

**Visualization**
- 📆 **GitHub-style Calendar Heatmap** - Full year view powered by D3.js
- 📈 Weekly progress bar chart
- 📉 Monthly trend line chart
- 🏆 Best streaks leaderboard
- 🎯 Completion rate tracking

**Statistics & Analytics**
- Current streak counter
- This week's completion rate
- Total days completed across all habits
- Best streak per habit
- Success rate calculations
- Monthly and yearly overviews

**Achievements System**
- 🌱 First Step - Complete your first habit
- 🔥 Week Warrior - 7-day streak
- 🏗️ Habit Builder - Create 3 habits
- 👑 Month Master - 30-day streak
- 💯 Century Club - 100 total completions
- ⭐ Perfect Week - 100% for a week
- 🎯 Consistency King - 60-day streak
- 🏆 Habit Master - 90-day streak

**Data Management**
- 💾 Local storage persistence
- 📤 Export data as JSON
- 📥 Import data from backup
- 🔄 Automatic saving
- 🗑️ Delete habits with confirmation

### 🎊 **Interactive Elements**
- Clickable calendar heatmap with tooltips
- Weekly grid for quick daily tracking
- Modal for detailed habit statistics
- Toast notifications for actions
- Smooth page scrolling
- Keyboard shortcuts

## 📁 File Structure

```
momentum-habit-tracker/
│
├── index.html          # Main HTML structure
├── style.css          # Organic design system
├── script.js          # Core functionality
└── README.md          # Documentation
```

## 🚀 Quick Start

### Installation

1. **Download Files**
   ```bash
   # No installation needed!
   # Just download the 3 files
   ```

2. **Open in Browser**
   ```bash
   # Double-click index.html
   # Or use a local server:
   
   # Python
   python -m http.server 8000
   
   # Node.js
   npx http-server
   ```

3. **Start Tracking**
   - Add your first habit
   - Click on days to mark completion
   - Watch your streaks grow!

### No Dependencies
- ✅ Pure HTML, CSS, JavaScript
- ✅ CDN links (D3.js, Chart.js, Lucide Icons)
- ✅ Works offline after first load
- ✅ No build process required

## 🎨 Design Philosophy

### Color Palette - Warm & Inviting

```css
Primary:   #FF6B6B (Coral Red)
Secondary: #4ECDC4 (Turquoise)
Accent:    #FFA07A (Light Salmon)
Yellow:    #FFD93D (Sunshine)
Green:     #6BCF7F (Mint)
Purple:    #B88AE2 (Lavender)

Background: #FFF9F5 (Warm White)
Cards:      #FFFFFF (Pure White)
Tertiary:   #FFF4ED (Peach Cream)
```

### Typography Stack

```css
Display:  'Playfair Display' (Elegant serif for headers)
Body:     'DM Sans' (Clean sans-serif for content)
Accent:   'Crimson Pro' (Italic serif for subtitles)
```

### Design Principles

- **Organic & Natural**: Soft curves, warm colors
- **Breathable Spacing**: Generous whitespace
- **Delightful Motion**: Smooth, purposeful animations
- **Clear Hierarchy**: Visual flow guides the eye
- **Emotional Connection**: Design that inspires consistency

## 📊 How to Use

### Adding a Habit

1. Enter habit name in the input field
2. (Optional) Choose a custom color
3. Click "Add Habit" button
4. Your habit appears in the grid below

### Tracking Daily Progress

**Week View (Habit Cards)**
- Each card shows the current week
- Click any day to mark it complete
- Completed days show in your habit color
- Today's date has a border highlight

**Calendar Heatmap**
- Shows entire year at a glance
- Darker colors = more habits completed
- Hover over days for details
- Switch between years with buttons

### Viewing Statistics

**Streak Banner**
- Current longest streak
- This week's completion rate
- Total days completed

**Charts Section**
- Weekly bar chart
- Monthly trend line
- Best streaks list

**Habit Details Modal**
- Click the chart icon on any habit card
- View detailed statistics
- See success rate
- Delete habit option

### Achievements

Unlock achievements by:
- Completing habits consistently
- Building long streaks
- Creating multiple habits
- Achieving perfect weeks

## 🎯 Pro Tips

### Building Streaks

1. **Start Small**: Begin with 1-2 habits
2. **Be Consistent**: Same time each day works best
3. **Don't Break the Chain**: Focus on daily completion
4. **Celebrate Milestones**: Achievements keep you motivated

### Using the Heatmap

- **Green Squares = Good**: More completed habits
- **White Squares = Missed**: Days without activity
- **Patterns**: Spot your consistency patterns
- **Motivation**: Visual progress is powerful

### Data Management

**Export Your Data**
```javascript
// Open browser console (F12)
exportData()
// Downloads JSON file
```

**Import Backup**
```javascript
// In console
const input = document.createElement('input')
input.type = 'file'
input.onchange = e => importData(e.target.files[0])
input.click()
```

## 📱 Responsive Design

### Breakpoints

```css
Desktop:  > 968px   (Full layout)
Tablet:   641-968px (Adapted grid)
Mobile:   ≤ 640px   (Stacked layout)
```

### Mobile Optimizations

- Touch-friendly tap targets
- Vertical streak banner
- Single-column habit grid
- Scrollable heatmap
- Larger buttons and text

## 🎨 Customization

### Change Color Theme

Edit in `style.css`:

```css
:root {
  --primary: #YOUR-COLOR;
  --secondary: #YOUR-COLOR;
  --bg-primary: #YOUR-COLOR;
}
```

### Modify Achievements

Edit in `script.js` (createAchievements function):

```javascript
{ 
  id: 9, 
  name: 'Your Achievement', 
  desc: 'Description', 
  icon: '🎉',
  check: () => /* your condition */
}
```

### Add More Stats

Extend the `updateStats()` function:

```javascript
function updateStats() {
  // Your custom calculations
  const customStat = habits.reduce(/* logic */);
  document.getElementById('customStatElement').textContent = customStat;
}
```

## 🔧 Technical Details

### Local Storage

```javascript
Key: 'momentum-habits'
Format: JSON array of habit objects

Habit Object:
{
  id: timestamp,
  name: string,
  color: hex,
  createdAt: ISO string,
  completedDates: string[] (YYYY-MM-DD)
}
```

### Chart Libraries

**D3.js** - Calendar Heatmap
- Version: 7.x
- Features: Time scales, color scales
- Custom: Month labels, tooltips

**Chart.js** - Bar & Line Charts
- Version: 4.4.0
- Types: Bar (weekly), Line (monthly)
- Options: Custom colors, animations

### Icons

**Lucide Icons**
- Clean, consistent design
- Automatically initialized
- 24px default size
- Customizable colors

## 🎓 Code Structure

### Main Functions

```javascript
// Core
loadHabits()          // Load from localStorage
saveHabits()          // Save to localStorage
renderHabits()        // Update UI

// Tracking
toggleHabitDay()      // Mark day complete/incomplete
calculateStreak()     // Current streak
calculateBestStreak() // Longest streak ever

// Visualization
createCalendarHeatmap() // D3.js heatmap
createWeeklyChart()     // Chart.js bar
createMonthlyChart()    // Chart.js line

// UI
showToast()           // Notifications
openHabitDetails()    // Modal
updateStats()         // Statistics
```

## 🌟 Advanced Features

### Keyboard Shortcuts

Currently supported:
- `Enter` in input field → Add habit
- `Esc` on modal → Close modal

Future additions:
- `Ctrl/Cmd + K` → Focus search
- `Ctrl/Cmd + N` → New habit
- Arrow keys → Navigate habits

### Data Export Format

```json
[
  {
    "id": 1707840000000,
    "name": "Morning Meditation",
    "color": "#4ECDC4",
    "createdAt": "2024-02-13T00:00:00.000Z",
    "completedDates": [
      "2024-02-13",
      "2024-02-12",
      "2024-02-11"
    ]
  }
]
```

## 📊 Sample Data

First-time users get a demo habit:

```javascript
{
  name: 'Morning Meditation',
  color: '#4ECDC4',
  completedDates: Last 30 days (70% completion)
}
```

This helps users understand the interface immediately.

## 🐛 Troubleshooting

### Heatmap Not Showing

```javascript
// Check D3.js loaded
console.log(typeof d3) // Should be 'object'

// Check container
console.log(document.getElementById('calendarHeatmap'))
```

### Charts Not Rendering

```javascript
// Check Chart.js loaded
console.log(typeof Chart) // Should be 'function'

// Check canvas elements
console.log(document.getElementById('weeklyChart'))
```

### Data Not Saving

```javascript
// Check localStorage
console.log(localStorage.getItem('momentum-habits'))

// Clear and reset
localStorage.removeItem('momentum-habits')
location.reload()
```

## 🎯 Best Practices

### For Users

1. **Realistic Goals**: Don't add too many habits at once
2. **Consistent Time**: Track at the same time daily
3. **Review Weekly**: Check your stats every Sunday
4. **Celebrate Wins**: Acknowledge your achievements
5. **Adjust**: Remove habits that don't serve you

### For Developers

1. **Data Validation**: Always validate before saving
2. **Error Handling**: Wrap localStorage in try-catch
3. **Performance**: Debounce chart updates
4. **Accessibility**: Add ARIA labels
5. **Testing**: Test on multiple devices

## 🚀 Future Enhancements

Potential features to add:

- [ ] Habit categories/tags
- [ ] Reminder notifications
- [ ] Social sharing
- [ ] Habit templates
- [ ] Weekly/monthly reports
- [ ] Cloud sync
- [ ] Team/family sharing
- [ ] Custom achievement creation
- [ ] Dark theme toggle
- [ ] Multi-language support

## 📄 License

MIT License - Free to use and modify!

## 🙏 Credits

- **Design**: Custom warm organic aesthetic
- **Icons**: Lucide Icons
- **Charts**: Chart.js & D3.js
- **Fonts**: Google Fonts (Playfair Display, DM Sans, Crimson Pro)

## 💬 Philosophy

> "We are what we repeatedly do. Excellence, then, is not an act, but a habit." - Aristotle

This tracker is designed to make habit building:
- **Visual** - See your progress at a glance
- **Motivating** - Celebrate streaks and achievements
- **Simple** - No complexity, just track and grow
- **Beautiful** - A joy to use every day

---

**Start building momentum today! 🌟**

*Built with ❤️ for anyone committed to personal growth*
