// ===============================================
// JOBHUB - JOB SEARCH APPLICATION
// ===============================================

// === JOB DATA ===
const jobsData = [
    {
        id: 1,
        title: 'Senior Frontend Developer',
        company: 'TechCorp Inc.',
        location: 'San Francisco, CA',
        type: 'Full-time',
        salary: 120000,
        salaryRange: '$120,000 - $160,000',
        posted: '2 days ago',
        tags: ['React', 'TypeScript', 'CSS', 'JavaScript'],
        description: 'We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building and maintaining high-quality web applications using modern frameworks and technologies.',
        requirements: [
            '5+ years of experience with React and TypeScript',
            'Strong understanding of HTML, CSS, and JavaScript',
            'Experience with state management (Redux, Context API)',
            'Knowledge of responsive design and cross-browser compatibility',
            'Excellent problem-solving and communication skills'
        ]
    },
    {
        id: 2,
        title: 'Full Stack Engineer',
        company: 'StartupX',
        location: 'Remote',
        type: 'Remote',
        salary: 95000,
        salaryRange: '$95,000 - $130,000',
        posted: '1 week ago',
        tags: ['Node.js', 'React', 'MongoDB', 'AWS'],
        description: 'Join our fast-growing startup as a Full Stack Engineer. You\'ll work on cutting-edge projects, building scalable applications from the ground up.',
        requirements: [
            'Experience with Node.js and Express',
            'Proficiency in React and modern JavaScript',
            'Database design and optimization (MongoDB, PostgreSQL)',
            'Cloud infrastructure experience (AWS, GCP)',
            'Strong problem-solving abilities'
        ]
    },
    {
        id: 3,
        title: 'UX/UI Designer',
        company: 'DesignHub',
        location: 'New York, NY',
        type: 'Full-time',
        salary: 85000,
        salaryRange: '$85,000 - $110,000',
        posted: '3 days ago',
        tags: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
        description: 'We\'re seeking a talented UX/UI Designer to create beautiful and intuitive user experiences. You\'ll collaborate with product managers and developers to bring ideas to life.',
        requirements: [
            '3+ years of UX/UI design experience',
            'Proficiency in Figma and Adobe Creative Suite',
            'Strong portfolio showcasing UI/UX projects',
            'Understanding of design systems and accessibility',
            'Excellent communication and collaboration skills'
        ]
    },
    {
        id: 4,
        title: 'Backend Developer',
        company: 'DataFlow Systems',
        location: 'Austin, TX',
        type: 'Full-time',
        salary: 110000,
        salaryRange: '$110,000 - $145,000',
        posted: '5 days ago',
        tags: ['Python', 'Django', 'PostgreSQL', 'Docker'],
        description: 'Looking for a Backend Developer to build robust and scalable APIs. You\'ll work on high-traffic applications serving millions of users.',
        requirements: [
            'Strong experience with Python and Django',
            'Database design and query optimization',
            'API design and RESTful principles',
            'Experience with Docker and containerization',
            'Understanding of security best practices'
        ]
    },
    {
        id: 5,
        title: 'DevOps Engineer',
        company: 'CloudNine',
        location: 'Seattle, WA',
        type: 'Full-time',
        salary: 130000,
        salaryRange: '$130,000 - $170,000',
        posted: '1 day ago',
        tags: ['Kubernetes', 'AWS', 'CI/CD', 'Terraform'],
        description: 'Join our DevOps team to build and maintain our cloud infrastructure. You\'ll automate deployments and ensure system reliability.',
        requirements: [
            'Experience with Kubernetes and container orchestration',
            'Proficiency in AWS or other cloud platforms',
            'Strong scripting skills (Python, Bash)',
            'CI/CD pipeline implementation',
            'Infrastructure as Code (Terraform, CloudFormation)'
        ]
    },
    {
        id: 6,
        title: 'Mobile App Developer',
        company: 'MobileFirst',
        location: 'Los Angeles, CA',
        type: 'Full-time',
        salary: 105000,
        salaryRange: '$105,000 - $140,000',
        posted: '4 days ago',
        tags: ['React Native', 'iOS', 'Android', 'Mobile'],
        description: 'We need a Mobile App Developer to create cross-platform applications. You\'ll work on consumer-facing mobile apps with millions of downloads.',
        requirements: [
            'Experience with React Native or Flutter',
            'Native iOS and Android development knowledge',
            'Understanding of mobile UI/UX patterns',
            'App Store and Play Store deployment',
            'Performance optimization for mobile'
        ]
    },
    {
        id: 7,
        title: 'Data Scientist',
        company: 'AI Innovations',
        location: 'Boston, MA',
        type: 'Full-time',
        salary: 125000,
        salaryRange: '$125,000 - $165,000',
        posted: '1 week ago',
        tags: ['Python', 'Machine Learning', 'TensorFlow', 'Data Analysis'],
        description: 'Seeking a Data Scientist to develop machine learning models and derive insights from complex datasets. You\'ll work on cutting-edge AI projects.',
        requirements: [
            'Strong background in statistics and mathematics',
            'Experience with Python and ML libraries',
            'Knowledge of deep learning frameworks',
            'Data visualization and storytelling',
            'PhD or Master\'s in related field preferred'
        ]
    },
    {
        id: 8,
        title: 'Product Manager',
        company: 'ProductLab',
        location: 'Chicago, IL',
        type: 'Full-time',
        salary: 115000,
        salaryRange: '$115,000 - $150,000',
        posted: '6 days ago',
        tags: ['Product Strategy', 'Agile', 'Analytics', 'Leadership'],
        description: 'Looking for an experienced Product Manager to lead product development initiatives. You\'ll define vision, strategy, and roadmap.',
        requirements: [
            '5+ years of product management experience',
            'Strong analytical and data-driven mindset',
            'Experience with Agile methodologies',
            'Excellent communication and leadership skills',
            'Technical background preferred'
        ]
    },
    {
        id: 9,
        title: 'QA Engineer',
        company: 'QualityFirst',
        location: 'Denver, CO',
        type: 'Contract',
        salary: 75000,
        salaryRange: '$75,000 - $95,000',
        posted: '3 days ago',
        tags: ['Testing', 'Automation', 'Selenium', 'QA'],
        description: 'We\'re hiring a QA Engineer to ensure our products meet the highest quality standards. You\'ll design and implement automated testing strategies.',
        requirements: [
            'Experience with test automation frameworks',
            'Knowledge of Selenium or similar tools',
            'Understanding of software testing methodologies',
            'API testing experience',
            'Strong attention to detail'
        ]
    },
    {
        id: 10,
        title: 'Security Engineer',
        company: 'SecureNet',
        location: 'Washington, DC',
        type: 'Full-time',
        salary: 140000,
        salaryRange: '$140,000 - $180,000',
        posted: '2 days ago',
        tags: ['Cybersecurity', 'Penetration Testing', 'Security', 'Compliance'],
        description: 'Join our security team to protect our infrastructure and applications. You\'ll perform security assessments and implement security best practices.',
        requirements: [
            'Experience in cybersecurity and penetration testing',
            'Knowledge of security frameworks and compliance',
            'Understanding of network security',
            'Security certifications (CISSP, CEH) preferred',
            'Experience with security tools and SIEM'
        ]
    },
    {
        id: 11,
        title: 'Marketing Specialist',
        company: 'GrowthCo',
        location: 'Miami, FL',
        type: 'Part-time',
        salary: 55000,
        salaryRange: '$55,000 - $70,000',
        posted: '5 days ago',
        tags: ['Marketing', 'SEO', 'Content', 'Analytics'],
        description: 'We need a Marketing Specialist to drive our digital marketing efforts. You\'ll create campaigns and analyze performance metrics.',
        requirements: [
            '3+ years of digital marketing experience',
            'SEO and SEM expertise',
            'Content marketing and copywriting skills',
            'Analytics tools proficiency (Google Analytics)',
            'Social media marketing experience'
        ]
    },
    {
        id: 12,
        title: 'Sales Engineer',
        company: 'SalesTech',
        location: 'Atlanta, GA',
        type: 'Full-time',
        salary: 98000,
        salaryRange: '$98,000 - $125,000',
        posted: '1 week ago',
        tags: ['Sales', 'Technical', 'B2B', 'SaaS'],
        description: 'Looking for a Sales Engineer to support our enterprise sales team. You\'ll provide technical expertise and demonstrations to prospects.',
        requirements: [
            'Technical background with sales experience',
            'Excellent presentation and communication skills',
            'Understanding of enterprise software sales',
            'Ability to explain complex technical concepts',
            'Customer-focused mindset'
        ]
    },
    {
        id: 13,
        title: 'Cloud Architect',
        company: 'CloudMasters',
        location: 'Portland, OR',
        type: 'Remote',
        salary: 155000,
        salaryRange: '$155,000 - $195,000',
        posted: '4 days ago',
        tags: ['AWS', 'Azure', 'Architecture', 'Cloud'],
        description: 'Seeking a Cloud Architect to design and implement cloud solutions. You\'ll lead technical architecture decisions for large-scale systems.',
        requirements: [
            'Extensive experience with cloud platforms',
            'Architecture design and best practices',
            'Multi-cloud strategy experience',
            'Strong leadership and mentoring skills',
            'Cloud certifications (AWS Solutions Architect)'
        ]
    },
    {
        id: 14,
        title: 'Business Analyst',
        company: 'Analytics Pro',
        location: 'Philadelphia, PA',
        type: 'Full-time',
        salary: 82000,
        salaryRange: '$82,000 - $105,000',
        posted: '6 days ago',
        tags: ['Analysis', 'SQL', 'Business Intelligence', 'Reporting'],
        description: 'We\'re hiring a Business Analyst to bridge the gap between business needs and technical solutions. You\'ll analyze data and provide insights.',
        requirements: [
            'Strong analytical and problem-solving skills',
            'Proficiency in SQL and data analysis',
            'Experience with BI tools (Tableau, Power BI)',
            'Requirements gathering and documentation',
            'Excellent stakeholder management'
        ]
    },
    {
        id: 15,
        title: 'Scrum Master',
        company: 'AgileWorks',
        location: 'San Diego, CA',
        type: 'Contract',
        salary: 88000,
        salaryRange: '$88,000 - $110,000',
        posted: '3 days ago',
        tags: ['Agile', 'Scrum', 'Project Management', 'Leadership'],
        description: 'Looking for a certified Scrum Master to facilitate Agile processes. You\'ll coach teams and remove impediments to ensure successful delivery.',
        requirements: [
            'Certified Scrum Master (CSM) or equivalent',
            'Experience facilitating Scrum ceremonies',
            'Strong coaching and mentoring skills',
            'Understanding of Agile principles',
            'Excellent communication and conflict resolution'
        ]
    }
];

// === STATE ===
let allJobs = [...jobsData];
let filteredJobs = [...jobsData];
let savedJobs = [];
let currentFilters = {
    type: 'all',
    salary: 'all'
};

// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 JobHub Initialized');
    
    // Load saved jobs from localStorage
    loadSavedJobs();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial render
    renderJobs(filteredJobs);
    updateSavedJobsCount();
    
    // Check theme preference
    loadTheme();
});

// === EVENT LISTENERS ===
function setupEventListeners() {
    // Search
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('searchKeyword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('searchLocation').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Filter toggle
    document.getElementById('filterToggle').addEventListener('click', toggleFilters);
    
    // Filter chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', handleFilterChip);
    });
    
    // Sort
    document.getElementById('sortSelect').addEventListener('change', handleSort);
    
    // Navigation
    document.getElementById('savedNavLink').addEventListener('click', (e) => {
        e.preventDefault();
        showSavedJobs();
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.getAttribute('href') === '#jobs') {
                e.preventDefault();
                showAllJobs();
            }
        });
    });
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Modal
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    
    // Clear saved jobs
    document.getElementById('clearSavedBtn').addEventListener('click', clearAllSavedJobs);
    
    // Back to top
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// === SEARCH ===
function handleSearch() {
    const keyword = document.getElementById('searchKeyword').value.toLowerCase().trim();
    const location = document.getElementById('searchLocation').value.toLowerCase().trim();
    
    filteredJobs = allJobs.filter(job => {
        const matchesKeyword = !keyword || 
            job.title.toLowerCase().includes(keyword) ||
            job.company.toLowerCase().includes(keyword) ||
            job.tags.some(tag => tag.toLowerCase().includes(keyword));
        
        const matchesLocation = !location || 
            job.location.toLowerCase().includes(location) ||
            job.type.toLowerCase().includes(location);
        
        return matchesKeyword && matchesLocation;
    });
    
    applyFilters();
    renderJobs(filteredJobs);
}

// === FILTERS ===
function toggleFilters() {
    const filterOptions = document.getElementById('filterOptions');
    const filterToggle = document.getElementById('filterToggle');
    
    filterOptions.classList.toggle('active');
    filterToggle.classList.toggle('active');
}

function handleFilterChip(e) {
    const chip = e.currentTarget;
    const filterType = chip.dataset.filter;
    const value = chip.dataset.value;
    
    // Update active state
    document.querySelectorAll(`[data-filter="${filterType}"]`).forEach(c => {
        c.classList.remove('active');
    });
    chip.classList.add('active');
    
    // Update filter state
    currentFilters[filterType] = value;
    
    // Apply filters
    applyFilters();
    renderJobs(filteredJobs);
}

function applyFilters() {
    let results = [...allJobs];
    
    // Apply type filter
    if (currentFilters.type !== 'all') {
        results = results.filter(job => job.type === currentFilters.type);
    }
    
    // Apply salary filter
    if (currentFilters.salary !== 'all') {
        const [min, max] = currentFilters.salary.split('-').map(Number);
        results = results.filter(job => job.salary >= min && job.salary <= max);
    }
    
    // Apply search filters if any
    const keyword = document.getElementById('searchKeyword').value.toLowerCase().trim();
    const location = document.getElementById('searchLocation').value.toLowerCase().trim();
    
    if (keyword || location) {
        results = results.filter(job => {
            const matchesKeyword = !keyword || 
                job.title.toLowerCase().includes(keyword) ||
                job.company.toLowerCase().includes(keyword) ||
                job.tags.some(tag => tag.toLowerCase().includes(keyword));
            
            const matchesLocation = !location || 
                job.location.toLowerCase().includes(location) ||
                job.type.toLowerCase().includes(location);
            
            return matchesKeyword && matchesLocation;
        });
    }
    
    filteredJobs = results;
}

// === SORT ===
function handleSort(e) {
    const sortBy = e.target.value;
    
    switch(sortBy) {
        case 'newest':
            filteredJobs.sort((a, b) => b.id - a.id);
            break;
        case 'oldest':
            filteredJobs.sort((a, b) => a.id - b.id);
            break;
        case 'salary-high':
            filteredJobs.sort((a, b) => b.salary - a.salary);
            break;
        case 'salary-low':
            filteredJobs.sort((a, b) => a.salary - b.salary);
            break;
    }
    
    renderJobs(filteredJobs);
}

// === RENDER JOBS ===
function renderJobs(jobs) {
    const grid = document.getElementById('jobsGrid');
    const emptyState = document.getElementById('emptyState');
    const jobsCount = document.getElementById('jobsCount');
    
    jobsCount.textContent = `Showing ${jobs.length} ${jobs.length === 1 ? 'job' : 'jobs'}`;
    
    if (jobs.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    grid.innerHTML = jobs.map(job => createJobCard(job)).join('');
    
    // Add event listeners to cards
    grid.querySelectorAll('.job-card').forEach(card => {
        const jobId = parseInt(card.dataset.jobId);
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-save') && !e.target.closest('.btn-details')) {
                openJobModal(jobId);
            }
        });
        
        const saveBtn = card.querySelector('.btn-save');
        saveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSaveJob(jobId);
        });
        
        const detailsBtn = card.querySelector('.btn-details');
        detailsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openJobModal(jobId);
        });
    });
}

function createJobCard(job) {
    const isSaved = savedJobs.some(j => j.id === job.id);
    
    return `
        <div class="job-card" data-job-id="${job.id}">
            <div class="job-card-header">
                <div class="company-info">
                    <div class="company-logo">
                        <ion-icon name="business"></ion-icon>
                    </div>
                    <div class="job-info">
                        <h3>${job.title}</h3>
                        <p class="company-name">${job.company}</p>
                    </div>
                </div>
                <button class="btn-save ${isSaved ? 'saved' : ''}">
                    <ion-icon name="${isSaved ? 'bookmark' : 'bookmark-outline'}"></ion-icon>
                </button>
            </div>
            
            <div class="job-meta">
                <div class="meta-item">
                    <ion-icon name="location-outline"></ion-icon>
                    <span>${job.location}</span>
                </div>
                <div class="meta-item">
                    <ion-icon name="briefcase-outline"></ion-icon>
                    <span>${job.type}</span>
                </div>
                <div class="meta-item">
                    <ion-icon name="time-outline"></ion-icon>
                    <span>${job.posted}</span>
                </div>
            </div>
            
            <div class="job-tags">
                ${job.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
            
            <p class="job-description">${job.description}</p>
            
            <div class="job-footer">
                <div class="salary">${job.salaryRange}</div>
                <button class="btn-details">
                    View Details
                    <ion-icon name="arrow-forward"></ion-icon>
                </button>
            </div>
        </div>
    `;
}

// === MODAL ===
function openJobModal(jobId) {
    const job = allJobs.find(j => j.id === jobId);
    if (!job) return;
    
    const modal = document.getElementById('jobModal');
    const isSaved = savedJobs.some(j => j.id === job.id);
    
    // Populate modal
    document.getElementById('modalTitle').textContent = job.title;
    document.getElementById('modalCompany').textContent = job.company;
    document.getElementById('modalLocation').textContent = job.location;
    document.getElementById('modalType').textContent = job.type;
    document.getElementById('modalSalary').textContent = job.salaryRange;
    document.getElementById('modalPosted').textContent = job.posted;
    document.getElementById('modalDescription').textContent = job.description;
    
    // Tags
    const tagsContainer = document.getElementById('modalTags');
    tagsContainer.innerHTML = job.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    
    // Requirements
    const reqList = document.getElementById('modalRequirements');
    reqList.innerHTML = job.requirements.map(req => `<li>${req}</li>`).join('');
    
    // Save button
    const saveBtn = document.getElementById('saveModalBtn');
    saveBtn.className = `btn-save-modal ${isSaved ? 'saved' : ''}`;
    saveBtn.onclick = () => toggleSaveJob(jobId);
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('jobModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// === SAVE/UNSAVE JOBS ===
function toggleSaveJob(jobId) {
    const job = allJobs.find(j => j.id === jobId);
    if (!job) return;
    
    const index = savedJobs.findIndex(j => j.id === jobId);
    
    if (index > -1) {
        // Unsave
        savedJobs.splice(index, 1);
        showToast('Job removed from saved');
    } else {
        // Save
        savedJobs.push(job);
        showToast('Job saved successfully!');
    }
    
    // Update localStorage
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
    
    // Update UI
    updateSavedJobsCount();
    
    // Re-render current view
    const currentSection = document.querySelector('.jobs-section:not(.hidden)');
    if (currentSection && currentSection.id === 'jobsSection') {
        renderJobs(filteredJobs);
    } else {
        renderSavedJobs();
    }
    
    // Update modal button if open
    const modal = document.getElementById('jobModal');
    if (modal.classList.contains('active')) {
        const saveBtn = document.getElementById('saveModalBtn');
        const isSaved = savedJobs.some(j => j.id === jobId);
        saveBtn.className = `btn-save-modal ${isSaved ? 'saved' : ''}`;
    }
}

function loadSavedJobs() {
    const saved = localStorage.getItem('savedJobs');
    if (saved) {
        savedJobs = JSON.parse(saved);
    }
}

function updateSavedJobsCount() {
    document.getElementById('savedCountBadge').textContent = savedJobs.length;
}

// === SAVED JOBS VIEW ===
function showSavedJobs() {
    document.getElementById('jobsSection').classList.add('hidden');
    document.getElementById('savedSection').classList.remove('hidden');
    
    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById('savedNavLink').classList.add('active');
    
    renderSavedJobs();
}

function showAllJobs() {
    document.getElementById('savedSection').classList.add('hidden');
    document.getElementById('jobsSection').classList.remove('hidden');
    
    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#jobs') {
            link.classList.add('active');
        }
    });
}

function renderSavedJobs() {
    const grid = document.getElementById('savedJobsGrid');
    const emptyState = document.getElementById('emptySavedState');
    const countText = document.getElementById('savedJobsCount');
    
    countText.textContent = `${savedJobs.length} saved ${savedJobs.length === 1 ? 'job' : 'jobs'}`;
    
    if (savedJobs.length === 0) {
        grid.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    grid.innerHTML = savedJobs.map(job => createJobCard(job)).join('');
    
    // Add event listeners
    grid.querySelectorAll('.job-card').forEach(card => {
        const jobId = parseInt(card.dataset.jobId);
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-save') && !e.target.closest('.btn-details')) {
                openJobModal(jobId);
            }
        });
        
        const saveBtn = card.querySelector('.btn-save');
        saveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSaveJob(jobId);
        });
        
        const detailsBtn = card.querySelector('.btn-details');
        detailsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openJobModal(jobId);
        });
    });
}

function clearAllSavedJobs() {
    if (savedJobs.length === 0) return;
    
    if (confirm('Are you sure you want to clear all saved jobs?')) {
        savedJobs = [];
        localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
        updateSavedJobsCount();
        renderSavedJobs();
        showToast('All saved jobs cleared');
    }
}

// === THEME ===
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// === TOAST NOTIFICATION ===
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// === UTILITY ===
function formatSalary(salary) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(salary);
}

console.log('✅ JobHub ready! Found', allJobs.length, 'jobs');
