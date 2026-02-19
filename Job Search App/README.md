# 💼 JobHub - Modern Job Search Application

A fully responsive, production-ready job search web application built with HTML, CSS, and Vanilla JavaScript. Features a sophisticated editorial design aesthetic with teal/emerald accents, smooth animations, and premium user experience.

![Version](https://img.shields.io/badge/Version-1.0.0-teal)
![License](https://img.shields.io/badge/License-MIT-blue)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

## ✨ Features

### 🎨 **Design & UI**
- **Refined Editorial Aesthetic**: Professional design with teal/emerald color scheme
- **Unique Typography**: Sora + Poppins + Newsreader font combination
- **Dark/Light Theme**: Smooth theme switching with localStorage persistence
- **Fully Responsive**: Perfect layout on mobile, tablet, and desktop
- **Smooth Animations**: Entrance animations, hover effects, transitions
- **Micro-interactions**: Button animations, card hover states, theme toggle

### 🔍 **Search & Filter**
- **Keyword Search**: Search by job title, company name, or skills
- **Location Filter**: Filter by city, state, or remote options
- **Job Type Filter**: Full-time, Part-time, Contract, Remote
- **Salary Range Filter**: Multiple salary brackets ($0-60k, $60-100k, etc.)
- **Dynamic Filtering**: Real-time results as you filter
- **Search Combination**: Combine keyword + location + filters

### 📊 **Job Listings**
- **15 Sample Jobs**: Realistic job data across various roles
- **Card Layout**: Clean job cards with all key information
- **Quick Actions**: Save jobs and view details from cards
- **Sorting Options**: Sort by newest, oldest, highest salary, lowest salary
- **Job Count**: Live counter showing filtered results
- **Empty State**: Helpful message when no jobs match

### 📝 **Job Details Modal**
- **Full Job Information**: Complete job description and requirements
- **Company Details**: Logo, name, location
- **Job Specifications**: Type, salary range, posting date
- **Skill Tags**: Visual display of required skills
- **Requirements List**: Bulleted list of job requirements
- **Apply Button**: Call-to-action for applications
- **Save from Modal**: Bookmark jobs directly from detail view

### 💾 **Saved Jobs**
- **localStorage Persistence**: Saved jobs persist across sessions
- **Dedicated Section**: Separate view for saved jobs
- **Badge Counter**: Visual indicator of saved job count
- **Quick Actions**: Save/unsave with one click
- **Clear All**: Bulk delete all saved jobs
- **Synchronized**: Updates across all views instantly

### 🎯 **Additional Features**
- **Toast Notifications**: Feedback for user actions
- **Back to Top Button**: Quick navigation on long pages
- **Keyboard Support**: Enter key triggers search
- **Loading States**: Smooth loading indicators
- **Error Handling**: Graceful handling of edge cases

## 📁 File Structure

```
jobhub/
│
├── index.html          # Main HTML structure
├── style.css          # Comprehensive styling
├── script.js          # Core functionality
└── README.md          # Documentation
```

## 🚀 Quick Start

### Installation

1. **Download Files**
   ```bash
   # No installation needed - just download the files!
   ```

2. **Open Application**
   ```bash
   # Method 1: Double-click index.html
   
   # Method 2: Use local server
   python -m http.server 8000
   # or
   npx http-server
   ```

3. **Start Searching**
   - Browse available jobs
   - Use search and filters
   - Save your favorites
   - View detailed information

### No Dependencies
- ✅ Pure HTML, CSS, JavaScript
- ✅ No frameworks or libraries (except icons via CDN)
- ✅ Works offline after first load
- ✅ No build process required

## 🎨 Design System

### Color Palette - Editorial Teal

```css
Primary:     #0D9488 (Teal)
Light:       #14B8A6 (Light Teal)
Dark:        #0F766E (Dark Teal)
Accent:      #F59E0B (Amber)
Success:     #10B981 (Emerald)
Error:       #EF4444 (Red)

Light Theme:
Background:  #FFFFFF
Cards:       #FFFFFF
Secondary:   #F9FAFB

Dark Theme:
Background:  #111827
Cards:       #1F2937
Secondary:   #374151
```

### Typography

```css
Display:  'Sora' (Headers, bold statements)
Body:     'Poppins' (Main content)
Accent:   'Newsreader' (Subtle elegance)

Weights:
300 - Light
400 - Regular
500 - Medium
600 - Semibold
700 - Bold
800 - Extrabold
```

### Spacing Scale

```css
xs:  0.5rem   (8px)
sm:  1rem     (16px)
md:  1.5rem   (24px)
lg:  2rem     (32px)
xl:  3rem     (48px)
2xl: 4rem     (64px)
```

## 📖 How to Use

### 1. Search for Jobs

**Basic Search:**
- Enter keywords in the first input (job title, skills, company)
- Enter location in the second input (city, state, or "remote")
- Click "Search Jobs" or press Enter

**Examples:**
```
Keyword: "Frontend Developer"
Location: "Remote"

Keyword: "Python"
Location: "San Francisco"
```

### 2. Apply Filters

**Show Filters:**
- Click the "Filters" button below search
- Accordion opens with filter options

**Job Type:**
- All Types (default)
- Full-time
- Part-time
- Contract
- Remote

**Salary Range:**
- All Ranges (default)
- $0 - $60k
- $60k - $100k
- $100k - $150k
- $150k+

**Combine Filters:**
- Multiple filters work together
- Results update instantly

### 3. Sort Results

Use the sort dropdown to organize jobs:
- **Newest First** (default)
- **Oldest First**
- **Highest Salary**
- **Lowest Salary**

### 4. Save Jobs

**From Job Card:**
- Click the bookmark icon on any job card
- Icon fills when saved
- Click again to unsave

**From Job Modal:**
- Open job details
- Click bookmark icon in modal header
- Syncs with card state

**View Saved:**
- Click "Saved Jobs" in navigation
- See all your saved positions
- Click "Clear All" to remove all

### 5. View Job Details

**Open Modal:**
- Click anywhere on a job card
- Or click "View Details" button

**Modal Contains:**
- Full job description
- Complete requirements list
- All job metadata
- Skill tags
- Apply button
- Save option

**Close Modal:**
- Click X button
- Click outside modal
- Press ESC key

### 6. Toggle Theme

**Switch Themes:**
- Click sun/moon icon in top right
- Smooth transition between light/dark
- Preference saved to localStorage
- Persists across sessions

## 🎯 Advanced Features

### LocalStorage

**Saved Jobs:**
```javascript
Key: 'savedJobs'
Format: Array of job objects
```

**Theme Preference:**
```javascript
Key: 'theme'
Values: 'light' | 'dark'
```

### Job Data Structure

```javascript
{
  id: 1,
  title: 'Senior Frontend Developer',
  company: 'TechCorp Inc.',
  location: 'San Francisco, CA',
  type: 'Full-time',
  salary: 120000,
  salaryRange: '$120,000 - $160,000',
  posted: '2 days ago',
  tags: ['React', 'TypeScript', 'CSS'],
  description: 'Full description...',
  requirements: ['Requirement 1', 'Requirement 2']
}
```

### Filter Logic

**Keyword Search:**
- Matches job title
- Matches company name
- Matches any skill tag

**Location Search:**
- Matches job location
- Matches job type (for "remote")

**Combined Filters:**
- All filters use AND logic
- Results must match ALL active filters

## 🔧 Customization

### Add More Jobs

Edit `script.js`:

```javascript
const jobsData = [
    // ... existing jobs
    {
        id: 16,
        title: 'Your Job Title',
        company: 'Company Name',
        location: 'City, State',
        type: 'Full-time',
        salary: 100000,
        salaryRange: '$100,000 - $130,000',
        posted: '1 day ago',
        tags: ['Skill1', 'Skill2'],
        description: 'Job description here...',
        requirements: [
            'Requirement 1',
            'Requirement 2'
        ]
    }
];
```

### Change Primary Color

Edit `style.css`:

```css
:root {
    --primary: #YOUR-COLOR;
    --primary-light: #YOUR-LIGHT-COLOR;
    --primary-dark: #YOUR-DARK-COLOR;
    --primary-gradient: linear-gradient(135deg, #COLOR1 0%, #COLOR2 100%);
}
```

### Modify Filter Options

Edit the filter chips in `index.html`:

```html
<button class="chip" data-filter="type" data-value="YOUR-VALUE">
    Your Label
</button>
```

Then update the filter logic in `script.js` if needed.

### Add New Salary Ranges

```html
<button class="chip" data-filter="salary" data-value="MIN-MAX">
    $MIN - $MAX
</button>
```

Update filtering logic:
```javascript
const [min, max] = currentFilters.salary.split('-').map(Number);
```

## 📱 Responsive Breakpoints

```css
Desktop:  > 1024px  (3-column grid)
Tablet:   768-1024px (2-column grid)
Mobile:   < 768px   (1-column grid)
```

### Mobile Optimizations
- Touch-friendly tap targets (44px minimum)
- Simplified navigation
- Stacked search inputs
- Single-column job grid
- Bottom-aligned modals
- Optimized font sizes

## 🎭 Animations

### Entrance Animations
```css
fadeInUp:  Elements slide up while fading in
fadeIn:    Simple fade in
scaleIn:   Elements scale from 95% to 100%
slideDown: Navigation slides down
```

### Hover Effects
- **Job Cards**: Lift effect with shadow
- **Buttons**: Scale and shadow transform
- **Theme Toggle**: Rotation effect
- **Chips**: Border color transition
- **Links**: Background color fade

### Transitions
- **Base**: 200ms ease-in-out
- **Smooth**: 300ms cubic-bezier
- **Theme**: Colors transition smoothly
- **Modal**: Scale animation

## 🎓 Code Structure

### Main Functions

```javascript
// Search & Filter
handleSearch()        // Process search inputs
handleFilterChip()    // Handle filter selection
applyFilters()        // Apply all active filters
handleSort()          // Sort results

// Rendering
renderJobs()          // Render job cards
createJobCard()       // Generate card HTML
renderSavedJobs()     // Render saved jobs view

// Modal
openJobModal()        // Show job details
closeModal()          // Hide modal

// Saved Jobs
toggleSaveJob()       // Save/unsave job
loadSavedJobs()       // Load from localStorage
updateSavedJobsCount()// Update badge counter

// UI
showToast()           // Show notification
toggleTheme()         // Switch theme
showSavedJobs()       // Show saved section
showAllJobs()         // Show all jobs section
```

## 🌟 Best Practices

### Performance
- Efficient DOM manipulation
- Event delegation where possible
- Minimal reflows and repaints
- Smooth 60fps animations

### Accessibility
- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- High contrast ratios (WCAG AA)
- Focus indicators

### Code Quality
- Clean, readable code
- Comprehensive comments
- Consistent naming conventions
- Modular function design
- Error handling

## 🐛 Troubleshooting

### Jobs Not Showing

```javascript
// Check console
console.log(filteredJobs)

// Reset filters
currentFilters = { type: 'all', salary: 'all' }
applyFilters()
```

### Saved Jobs Not Persisting

```javascript
// Check localStorage
console.log(localStorage.getItem('savedJobs'))

// Clear and reset
localStorage.removeItem('savedJobs')
location.reload()
```

### Theme Not Switching

```javascript
// Check attribute
console.log(document.documentElement.getAttribute('data-theme'))

// Manually set
document.documentElement.setAttribute('data-theme', 'light')
```

### Modal Not Closing

```javascript
// Force close
document.getElementById('jobModal').classList.remove('active')
document.body.style.overflow = ''
```

## 🚀 Future Enhancements

Potential features to add:

- [ ] Backend integration (API)
- [ ] User authentication
- [ ] Application tracking
- [ ] Email job alerts
- [ ] Advanced search (skills, experience)
- [ ] Company profiles
- [ ] Job recommendations
- [ ] Share jobs via social media
- [ ] Export saved jobs (PDF, CSV)
- [ ] Pagination for large datasets
- [ ] Infinite scroll
- [ ] Map view of job locations

## 📊 Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | Latest  | ✅ Full |
| Firefox | Latest  | ✅ Full |
| Safari  | Latest  | ✅ Full |
| Edge    | Latest  | ✅ Full |

**Requirements:**
- CSS Grid support
- CSS Custom Properties
- LocalStorage API
- ES6 JavaScript

## 📄 License

MIT License - Free to use and modify!

## 🙏 Credits

- **Design**: Custom editorial design system
- **Icons**: Ionicons
- **Fonts**: Google Fonts (Sora, Poppins, Newsreader)

## 💡 Tips for Job Seekers

1. **Use Specific Keywords**: More specific = better results
2. **Combine Filters**: Narrow down to your ideal role
3. **Save Strategically**: Bookmark jobs you're genuinely interested in
4. **Check Regularly**: New jobs are posted frequently
5. **Read Requirements**: Ensure you meet the criteria before applying

---

**Built with 💚 for job seekers everywhere**

*Find your dream career with JobHub!*
