// ===============================================
// NEXUS ADMIN DASHBOARD - INTERACTIVE FEATURES
// ===============================================

// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Nexus Dashboard Initialized');
    
    // Initialize Feather Icons
    feather.replace();
    
    // Setup all features
    initializeSidebar();
    initializeNavigation();
    initializeTheme();
    initializeCharts();
    initializeData();
    initializeInteractions();
    
    // Load saved theme
    loadTheme();
});

// === SIDEBAR FUNCTIONALITY ===
function initializeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    
    // Desktop toggle
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            
            // Update icon
            const icon = sidebarToggle.querySelector('svg');
            if (sidebar.classList.contains('collapsed')) {
                icon.setAttribute('data-feather', 'chevrons-right');
            } else {
                icon.setAttribute('data-feather', 'chevrons-left');
            }
            feather.replace();
            
            // Save state
            localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
        });
    }
    
    // Mobile toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }
    
    // Close sidebar on mobile when clicking outside
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 968) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('mobile-open');
            }
        }
    });
    
    // Load saved state
    const savedState = localStorage.getItem('sidebarCollapsed');
    if (savedState === 'true') {
        sidebar.classList.add('collapsed');
        const icon = sidebarToggle.querySelector('svg');
        icon.setAttribute('data-feather', 'chevrons-right');
        feather.replace();
    }
}

// === NAVIGATION SYSTEM ===
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Get target page
            const targetPage = item.getAttribute('data-page');
            
            // Update active states
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Show target page
            pages.forEach(page => page.classList.remove('active'));
            const targetElement = document.getElementById(`${targetPage}-page`);
            if (targetElement) {
                targetElement.classList.add('active');
            }
            
            // Close mobile menu
            if (window.innerWidth <= 968) {
                document.getElementById('sidebar').classList.remove('mobile-open');
            }
        });
    });
}

// === THEME SYSTEM ===
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Update icon
            const icon = themeToggle.querySelector('svg');
            if (newTheme === 'light') {
                icon.setAttribute('data-feather', 'moon');
            } else {
                icon.setAttribute('data-feather', 'sun');
            }
            feather.replace();
        });
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('svg');
        if (savedTheme === 'light') {
            icon.setAttribute('data-feather', 'moon');
        } else {
            icon.setAttribute('data-feather', 'sun');
        }
        feather.replace();
    }
}

// === CHART INITIALIZATION ===
function initializeCharts() {
    createRevenueChart();
    createSalesDonutChart();
    createSparklineCharts();
}

// Revenue Chart (Main Chart)
function createRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    const gradient1 = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
    gradient1.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
    gradient1.addColorStop(1, 'rgba(102, 126, 234, 0)');
    
    const gradient2 = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
    gradient2.addColorStop(0, 'rgba(245, 87, 108, 0.3)');
    gradient2.addColorStop(1, 'rgba(245, 87, 108, 0)');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
                {
                    label: 'Revenue 2024',
                    data: [42000, 51000, 48000, 62000, 58000, 71000, 68000, 82000, 79000, 91000, 88000, 98000],
                    borderColor: '#667eea',
                    backgroundColor: gradient1,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#667eea',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'Revenue 2023',
                    data: [38000, 42000, 45000, 52000, 49000, 58000, 61000, 65000, 70000, 73000, 76000, 82000],
                    borderColor: '#f5576c',
                    backgroundColor: gradient2,
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#f5576c',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20,
                        color: '#b4b9d4',
                        font: {
                            size: 12,
                            family: 'Satoshi'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 26, 53, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#b4b9d4',
                    borderColor: '#667eea',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': $' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6c7293',
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(108, 114, 147, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6c7293',
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return '$' + (value / 1000) + 'k';
                        }
                    }
                }
            }
        }
    });
}

// Sales Donut Chart
function createSalesDonutChart() {
    const chartElement = document.getElementById('salesDonutChart');
    if (!chartElement) return;
    
    const options = {
        series: [44, 28, 18, 10],
        chart: {
            type: 'donut',
            height: 300,
            background: 'transparent',
            fontFamily: 'Satoshi, sans-serif'
        },
        labels: ['Electronics', 'Fashion', 'Home & Garden', 'Sports'],
        colors: ['#667eea', '#f5576c', '#4facfe', '#00d4aa'],
        plotOptions: {
            pie: {
                donut: {
                    size: '70%',
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: 'Total Sales',
                            color: '#b4b9d4',
                            fontSize: '14px',
                            formatter: function (w) {
                                return '$' + w.globals.seriesTotals.reduce((a, b) => a + b, 0) + 'k'
                            }
                        },
                        value: {
                            show: true,
                            fontSize: '24px',
                            fontWeight: 700,
                            color: '#fff',
                            formatter: function (val) {
                                return '$' + val + 'k'
                            }
                        }
                    }
                }
            }
        },
        dataLabels: {
            enabled: false
        },
        legend: {
            position: 'bottom',
            labels: {
                colors: '#b4b9d4'
            },
            markers: {
                width: 8,
                height: 8,
                radius: 2
            }
        },
        tooltip: {
            theme: 'dark',
            y: {
                formatter: function (val) {
                    return '$' + val + 'k'
                }
            }
        },
        stroke: {
            width: 0
        }
    };
    
    const chart = new ApexCharts(chartElement, options);
    chart.render();
}

// Sparkline Charts for Stats Cards
function createSparklineCharts() {
    createSparkline('revenueSparkline', [45, 52, 48, 58, 62, 71, 68, 75], '#00d4aa');
    createSparkline('usersSparkline', [42, 48, 45, 55, 58, 62, 65, 70], '#4facfe');
    createSparkline('ordersSparkline', [55, 58, 52, 48, 45, 42, 40, 38], '#f5576c');
    createSparkline('conversionSparkline', [3.2, 3.5, 3.8, 4.1, 4.3, 4.5, 4.7, 4.9], '#00f2fe');
}

function createSparkline(elementId, data, color) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const options = {
        series: [{
            data: data
        }],
        chart: {
            type: 'area',
            height: 60,
            sparkline: {
                enabled: true
            }
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            type: 'gradient',
            gradient: {
                shade: 'dark',
                type: 'vertical',
                opacityFrom: 0.4,
                opacityTo: 0,
                stops: [0, 100]
            }
        },
        colors: [color],
        tooltip: {
            enabled: false
        }
    };
    
    const chart = new ApexCharts(element, options);
    chart.render();
}

// === DATA INITIALIZATION ===
function initializeData() {
    populateOrdersTable();
    populateActivityList();
}

// Populate Orders Table
function populateOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;
    
    const orders = [
        {
            id: '#ORD-2847',
            customer: 'Sarah Johnson',
            product: 'Wireless Headphones',
            date: 'Feb 10, 2024',
            amount: '$129.99',
            status: 'completed'
        },
        {
            id: '#ORD-2846',
            customer: 'Michael Chen',
            product: 'Smart Watch Pro',
            date: 'Feb 10, 2024',
            amount: '$349.99',
            status: 'pending'
        },
        {
            id: '#ORD-2845',
            customer: 'Emma Davis',
            product: 'Laptop Stand',
            date: 'Feb 09, 2024',
            amount: '$89.99',
            status: 'completed'
        },
        {
            id: '#ORD-2844',
            customer: 'James Wilson',
            product: 'Gaming Mouse',
            date: 'Feb 09, 2024',
            amount: '$79.99',
            status: 'completed'
        },
        {
            id: '#ORD-2843',
            customer: 'Olivia Brown',
            product: 'USB-C Hub',
            date: 'Feb 08, 2024',
            amount: '$45.99',
            status: 'cancelled'
        },
        {
            id: '#ORD-2842',
            customer: 'William Taylor',
            product: 'Mechanical Keyboard',
            date: 'Feb 08, 2024',
            amount: '$159.99',
            status: 'completed'
        }
    ];
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td><strong>${order.id}</strong></td>
            <td>${order.customer}</td>
            <td>${order.product}</td>
            <td>${order.date}</td>
            <td><strong>${order.amount}</strong></td>
            <td><span class="status-badge ${order.status}">${order.status}</span></td>
        </tr>
    `).join('');
}

// Populate Activity List
function populateActivityList() {
    const list = document.getElementById('activityList');
    if (!list) return;
    
    const activities = [
        {
            icon: 'user',
            iconFeather: 'user-plus',
            text: '<strong>New user registered</strong> - Jessica Parker joined the platform',
            time: '2 minutes ago'
        },
        {
            icon: 'order',
            iconFeather: 'shopping-cart',
            text: '<strong>New order placed</strong> - Order #2847 for $129.99',
            time: '15 minutes ago'
        },
        {
            icon: 'payment',
            iconFeather: 'credit-card',
            text: '<strong>Payment received</strong> - $349.99 from Michael Chen',
            time: '1 hour ago'
        },
        {
            icon: 'user',
            iconFeather: 'users',
            text: '<strong>Team member added</strong> - Alex Morgan joined as Admin',
            time: '2 hours ago'
        },
        {
            icon: 'order',
            iconFeather: 'package',
            text: '<strong>Order shipped</strong> - Order #2845 is on the way',
            time: '3 hours ago'
        },
        {
            icon: 'payment',
            iconFeather: 'dollar-sign',
            text: '<strong>Refund processed</strong> - $79.99 refunded to customer',
            time: '5 hours ago'
        }
    ];
    
    list.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.icon}">
                <i data-feather="${activity.iconFeather}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-text">${activity.text}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
    
    // Re-initialize feather icons for dynamically added content
    feather.replace();
}

// === INTERACTIVE FEATURES ===
function initializeInteractions() {
    // Search functionality
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            console.log('Searching for:', query);
            // Add search logic here
        });
    }
    
    // Chart controls (Week/Month/Year buttons)
    const chartBtns = document.querySelectorAll('.chart-btn');
    chartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            chartBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Update chart data based on selection
            console.log('Chart period changed to:', btn.textContent);
        });
    });
    
    // Notification button
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', () => {
            console.log('Notifications clicked');
            // Show notifications panel
        });
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // CMD/CTRL + K for search
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            searchInput?.focus();
        }
    });
}

// === UTILITY FUNCTIONS ===

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format number with K/M suffix
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Format date
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}

// Generate random data for charts
function generateRandomData(count, min, max) {
    const data = [];
    for (let i = 0; i < count; i++) {
        data.push(Math.floor(Math.random() * (max - min + 1)) + min);
    }
    return data;
}

// Show notification toast
function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Implement toast notification UI
}

// === SAMPLE DATA GENERATORS ===

// Generate sample user data
function generateSampleUsers(count = 10) {
    const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams', 'Charlie Brown'];
    const roles = ['Admin', 'User', 'Manager', 'Developer', 'Designer'];
    
    return Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        name: names[Math.floor(Math.random() * names.length)],
        email: `user${i + 1}@example.com`,
        role: roles[Math.floor(Math.random() * roles.length)],
        status: Math.random() > 0.5 ? 'active' : 'inactive',
        joined: new Date(2024 - Math.floor(Math.random() * 2), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28))
    }));
}

// Generate sample product data
function generateSampleProducts(count = 20) {
    const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books'];
    const products = ['Laptop', 'Phone', 'Headphones', 'Watch', 'Camera', 'Tablet', 'Speaker'];
    
    return Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        name: products[Math.floor(Math.random() * products.length)] + ' ' + (i + 1),
        category: categories[Math.floor(Math.random() * categories.length)],
        price: Math.floor(Math.random() * 900) + 100,
        stock: Math.floor(Math.random() * 100),
        sales: Math.floor(Math.random() * 500)
    }));
}

// === EXPORT FOR CONSOLE ACCESS ===
window.dashboardAPI = {
    formatCurrency,
    formatNumber,
    formatDate,
    generateSampleUsers,
    generateSampleProducts,
    showNotification
};

console.log('✅ Dashboard API available at window.dashboardAPI');
