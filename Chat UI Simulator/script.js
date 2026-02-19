// ===== Global Variables =====
let conversations = JSON.parse(localStorage.getItem('chatConversations')) || [];
let messages = JSON.parse(localStorage.getItem('chatMessages')) || {};
let currentChatId = null;
let settings = JSON.parse(localStorage.getItem('chatSettings')) || {
    theme: 'light',
    accentColor: 'blue',
    userName: 'You',
    userStatus: 'Available',
    messageNotifications: true,
    soundEffects: true,
    enterToSend: true,
    showTyping: true,
    autoReply: true
};

// ===== DOM Elements =====
const sidebar = document.querySelector('.sidebar');
const conversationsList = document.getElementById('conversationsList');
const welcomeScreen = document.getElementById('welcomeScreen');
const chatWindow = document.getElementById('chatWindow');
const chatInfoPanel = document.getElementById('chatInfoPanel');

const searchChats = document.getElementById('searchChats');
const filterTabs = document.querySelectorAll('.filter-tab');

const chatName = document.getElementById('chatName');
const chatAvatar = document.getElementById('chatAvatar');
const lastSeen = document.getElementById('lastSeen');
const typingIndicator = document.getElementById('typingIndicator');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

const newChatBtn = document.getElementById('newChatBtn');
const settingsBtn = document.getElementById('settingsBtn');
const startNewChat = document.getElementById('startNewChat');

// Modals
const emojiModal = document.getElementById('emojiModal');
const newChatModal = document.getElementById('newChatModal');
const settingsModal = document.getElementById('settingsModal');

const emojiBtn = document.getElementById('emojiBtn');
const emojiGrid = document.getElementById('emojiGrid');

const contextMenu = document.getElementById('messageContextMenu');
const notificationToast = document.getElementById('notificationToast');

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadSettings();
    renderConversations();
    setupEventListeners();
    generateEmojis();
    
    // Add demo conversations if empty
    if (conversations.length === 0) {
        addDemoConversations();
    }
}

// ===== Event Listeners =====
function setupEventListeners() {
    // New chat buttons
    newChatBtn.addEventListener('click', () => openModal(newChatModal));
    startNewChat.addEventListener('click', () => openModal(newChatModal));
    
    // Settings
    settingsBtn.addEventListener('click', () => openModal(settingsModal));
    
    // Message input
    messageInput.addEventListener('input', autoResize);
    messageInput.addEventListener('keydown', handleKeyPress);
    sendBtn.addEventListener('click', sendMessage);
    
    // Emoji picker
    emojiBtn.addEventListener('click', () => openModal(emojiModal));
    
    // Search
    searchChats.addEventListener('input', handleSearch);
    
    // Filter tabs
    filterTabs.forEach(tab => {
        tab.addEventListener('click', handleFilterChange);
    });
    
    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Close modals on outside click
    [emojiModal, newChatModal, settingsModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals();
        });
    });
    
    // New chat form
    document.getElementById('createChatBtn').addEventListener('click', createNewChat);
    
    // Color pickers
    setupColorPickers();
    
    // Chat type selector
    document.querySelectorAll('.chat-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.chat-type-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Theme selector
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            changeTheme(this.dataset.theme);
        });
    });
    
    // Save settings
    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    
    // Chat header actions
    document.getElementById('chatMenuBtn').addEventListener('click', toggleInfoPanel);
    document.getElementById('closeInfoPanel').addEventListener('click', toggleInfoPanel);
    
    // Call buttons (demo alerts)
    document.getElementById('callBtn').addEventListener('click', () => {
        showNotification('Voice Call', 'Calling... (Demo feature)');
    });
    
    document.getElementById('videoCallBtn').addEventListener('click', () => {
        showNotification('Video Call', 'Starting video call... (Demo feature)');
    });
    
    // Context menu
    document.addEventListener('click', () => {
        contextMenu.classList.add('hidden');
    });
    
    // Prevent context menu default
    messagesContainer.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.message-bubble')) {
            e.preventDefault();
            showContextMenu(e);
        }
    });
}

// ===== Conversation Management =====
function renderConversations(filter = 'all', search = '') {
    conversationsList.innerHTML = '';
    
    let filteredConversations = [...conversations];
    
    // Apply filter
    if (filter === 'unread') {
        filteredConversations = filteredConversations.filter(c => c.unreadCount > 0);
    } else if (filter === 'groups') {
        filteredConversations = filteredConversations.filter(c => c.isGroup);
    }
    
    // Apply search
    if (search) {
        filteredConversations = filteredConversations.filter(c => 
            c.name.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    // Sort by last message time
    filteredConversations.sort((a, b) => {
        const aTime = a.lastMessageTime || 0;
        const bTime = b.lastMessageTime || 0;
        return bTime - aTime;
    });
    
    filteredConversations.forEach(conversation => {
        const convElement = createConversationElement(conversation);
        conversationsList.appendChild(convElement);
    });
}

function createConversationElement(conversation) {
    const div = document.createElement('div');
    div.className = 'conversation-item';
    if (conversation.id === currentChatId) {
        div.classList.add('active');
    }
    div.dataset.id = conversation.id;
    
    const lastMessageText = conversation.lastMessage || 'No messages yet';
    const time = conversation.lastMessageTime ? formatTime(conversation.lastMessageTime) : '';
    
    div.innerHTML = `
        <div class="avatar ${conversation.online ? 'online' : ''}" style="background: ${conversation.color};">
            ${conversation.isGroup ? '<i class="fas fa-users"></i>' : getInitials(conversation.name)}
        </div>
        <div class="conversation-info">
            <div class="conversation-header">
                <span class="conversation-name">${escapeHtml(conversation.name)}</span>
                <span class="conversation-time">${time}</span>
            </div>
            <div class="conversation-preview">
                <span class="last-message">${escapeHtml(lastMessageText)}</span>
                ${conversation.unreadCount > 0 ? `<span class="unread-badge">${conversation.unreadCount}</span>` : ''}
            </div>
        </div>
    `;
    
    div.addEventListener('click', () => openChat(conversation.id));
    
    return div;
}

function openChat(chatId) {
    currentChatId = chatId;
    const conversation = conversations.find(c => c.id === chatId);
    
    if (!conversation) return;
    
    // Mark as read
    conversation.unreadCount = 0;
    saveConversations();
    
    // Update UI
    welcomeScreen.classList.add('hidden');
    chatWindow.classList.remove('hidden');
    
    // Update chat header
    chatName.textContent = conversation.name;
    chatAvatar.innerHTML = conversation.isGroup ? '<i class="fas fa-users"></i>' : getInitials(conversation.name);
    chatAvatar.style.background = conversation.color;
    lastSeen.textContent = conversation.online ? 'online' : 'last seen recently';
    
    // Update info panel
    document.getElementById('infoPanelName').textContent = conversation.name;
    document.getElementById('infoPanelAvatar').innerHTML = chatAvatar.innerHTML;
    document.getElementById('infoPanelAvatar').style.background = conversation.color;
    
    // Load messages
    loadMessages(chatId);
    
    // Update active conversation
    document.querySelectorAll('.conversation-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.id === chatId) {
            item.classList.add('active');
        }
    });
    
    // Focus input
    messageInput.focus();
}

function loadMessages(chatId) {
    const chatMessages = messages[chatId] || [];
    messagesContainer.innerHTML = '<div class="date-separator"><span>Today</span></div>';
    
    chatMessages.forEach(msg => {
        const messageElement = createMessageElement(msg);
        messagesContainer.appendChild(messageElement);
    });
    
    scrollToBottom();
}

function createMessageElement(msg) {
    const div = document.createElement('div');
    div.className = `message ${msg.sender === 'user' ? 'sent' : 'received'}`;
    div.dataset.id = msg.id;
    
    const conversation = conversations.find(c => c.id === currentChatId);
    
    div.innerHTML = `
        ${msg.sender !== 'user' ? `
            <div class="message-avatar" style="background: ${conversation.color};">
                ${getInitials(conversation.name)}
            </div>
        ` : ''}
        <div class="message-content">
            <div class="message-bubble">
                <p class="message-text">${escapeHtml(msg.text)}</p>
            </div>
            <div class="message-meta">
                <span class="message-time">${formatTime(msg.timestamp)}</span>
                ${msg.sender === 'user' ? `
                    <span class="message-status ${msg.read ? 'read' : ''}">
                        <i class="fas fa-check-double"></i>
                    </span>
                ` : ''}
            </div>
        </div>
    `;
    
    return div;
}

function sendMessage() {
    const text = messageInput.value.trim();
    if (!text || !currentChatId) return;
    
    const message = {
        id: Date.now().toString(),
        sender: 'user',
        text: text,
        timestamp: Date.now(),
        read: false
    };
    
    // Add message to messages object
    if (!messages[currentChatId]) {
        messages[currentChatId] = [];
    }
    messages[currentChatId].push(message);
    
    // Update conversation
    const conversation = conversations.find(c => c.id === currentChatId);
    conversation.lastMessage = text;
    conversation.lastMessageTime = Date.now();
    
    // Save and update UI
    saveMessages();
    saveConversations();
    
    const messageElement = createMessageElement(message);
    messagesContainer.appendChild(messageElement);
    
    messageInput.value = '';
    autoResize();
    scrollToBottom();
    renderConversations();
    
    // Play send sound
    if (settings.soundEffects) {
        playSound('send');
    }
    
    // Simulate typing and auto-reply
    if (settings.autoReply) {
        simulateTyping();
        setTimeout(() => {
            autoReply();
        }, 2000 + Math.random() * 2000);
    }
}

function autoReply() {
    if (!currentChatId) return;
    
    const replies = [
        "That's interesting! Tell me more.",
        "I see what you mean! 😊",
        "Thanks for sharing that with me!",
        "Great! Let's discuss this further.",
        "I completely agree with you!",
        "That makes sense to me.",
        "Wow, that's amazing! 🎉",
        "I'll get back to you on that soon.",
        "Sounds good! Let's do it.",
        "Perfect! I'm excited about this.",
        "Thank you so much! 🙏",
        "Sure thing! I'm on it.",
        "Absolutely! Count me in.",
        "Got it! I'll take care of that.",
        "No problem at all! Happy to help."
    ];
    
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    
    const message = {
        id: Date.now().toString(),
        sender: 'contact',
        text: randomReply,
        timestamp: Date.now(),
        read: true
    };
    
    if (!messages[currentChatId]) {
        messages[currentChatId] = [];
    }
    messages[currentChatId].push(message);
    
    const conversation = conversations.find(c => c.id === currentChatId);
    conversation.lastMessage = randomReply;
    conversation.lastMessageTime = Date.now();
    
    saveMessages();
    saveConversations();
    
    const messageElement = createMessageElement(message);
    messagesContainer.appendChild(messageElement);
    
    hideTyping();
    scrollToBottom();
    renderConversations();
    
    if (settings.soundEffects) {
        playSound('receive');
    }
    
    if (settings.messageNotifications) {
        showNotification(conversation.name, randomReply);
    }
}

function simulateTyping() {
    if (settings.showTyping) {
        typingIndicator.classList.remove('hidden');
        lastSeen.style.display = 'none';
    }
}

function hideTyping() {
    typingIndicator.classList.add('hidden');
    lastSeen.style.display = 'block';
}

// ===== New Chat Creation =====
function createNewChat() {
    const name = document.getElementById('newContactName').value.trim();
    if (!name) {
        alert('Please enter a contact name');
        return;
    }
    
    const selectedColor = document.querySelector('.color-option.selected');
    const color = selectedColor ? selectedColor.dataset.color : '#667eea';
    
    const isGroup = document.querySelector('.chat-type-btn.active').dataset.type === 'group';
    
    const conversation = {
        id: Date.now().toString(),
        name: name,
        color: color,
        isGroup: isGroup,
        online: true,
        lastMessage: '',
        lastMessageTime: null,
        unreadCount: 0
    };
    
    conversations.unshift(conversation);
    saveConversations();
    renderConversations();
    
    closeAllModals();
    openChat(conversation.id);
    
    showNotification('New Chat', `Chat with ${name} created!`);
}

function setupColorPickers() {
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
    
    document.querySelectorAll('.accent-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.accent-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
}

// ===== Settings =====
function loadSettings() {
    document.body.className = settings.theme === 'dark' ? 'dark-theme' : '';
    
    // Load form values
    if (document.getElementById('userName')) {
        document.getElementById('userName').value = settings.userName;
        document.getElementById('userStatus').value = settings.userStatus;
        document.getElementById('messageNotifications').checked = settings.messageNotifications;
        document.getElementById('soundEffects').checked = settings.soundEffects;
        document.getElementById('enterToSend').checked = settings.enterToSend;
        document.getElementById('showTyping').checked = settings.showTyping;
        document.getElementById('autoReply').checked = settings.autoReply;
    }
}

function saveSettings() {
    settings.userName = document.getElementById('userName').value.trim() || 'You';
    settings.userStatus = document.getElementById('userStatus').value.trim() || 'Available';
    settings.messageNotifications = document.getElementById('messageNotifications').checked;
    settings.soundEffects = document.getElementById('soundEffects').checked;
    settings.enterToSend = document.getElementById('enterToSend').checked;
    settings.showTyping = document.getElementById('showTyping').checked;
    settings.autoReply = document.getElementById('autoReply').checked;
    
    localStorage.setItem('chatSettings', JSON.stringify(settings));
    
    document.getElementById('currentUserName').textContent = settings.userName;
    
    closeAllModals();
    showNotification('Settings Saved', 'Your preferences have been updated!');
}

function changeTheme(theme) {
    settings.theme = theme;
    localStorage.setItem('chatSettings', JSON.stringify(settings));
    
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

// ===== Emoji Picker =====
function generateEmojis() {
    const emojis = [
        '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂',
        '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩',
        '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪',
        '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨',
        '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥',
        '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕',
        '🤢', '🤮', '🤧', '🥵', '🥶', '😵', '🤯', '🤠',
        '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '☹️',
        '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨',
        '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞',
        '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬',
        '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙',
        '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪',
        '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
        '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💬',
        '🔥', '⭐', '🌟', '✨', '⚡', '🎉', '🎊', '🎈'
    ];
    
    emojiGrid.innerHTML = '';
    emojis.forEach(emoji => {
        const span = document.createElement('span');
        span.className = 'emoji-item';
        span.textContent = emoji;
        span.addEventListener('click', () => {
            insertEmoji(emoji);
            closeAllModals();
        });
        emojiGrid.appendChild(span);
    });
}

function insertEmoji(emoji) {
    const start = messageInput.selectionStart;
    const end = messageInput.selectionEnd;
    const text = messageInput.value;
    messageInput.value = text.substring(0, start) + emoji + text.substring(end);
    messageInput.focus();
    messageInput.selectionStart = messageInput.selectionEnd = start + emoji.length;
}

// ===== Search & Filter =====
function handleSearch(e) {
    const activeFilter = document.querySelector('.filter-tab.active').dataset.filter;
    renderConversations(activeFilter, e.target.value);
}

function handleFilterChange(e) {
    filterTabs.forEach(tab => tab.classList.remove('active'));
    e.currentTarget.classList.add('active');
    renderConversations(e.currentTarget.dataset.filter, searchChats.value);
}

// ===== UI Helpers =====
function autoResize() {
    messageInput.style.height = 'auto';
    messageInput.style.height = messageInput.scrollHeight + 'px';
}

function handleKeyPress(e) {
    if (e.key === 'Enter' && !e.shiftKey && settings.enterToSend) {
        e.preventDefault();
        sendMessage();
    }
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function toggleInfoPanel() {
    chatInfoPanel.classList.toggle('hidden');
}

function openModal(modal) {
    closeAllModals();
    modal.classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function showContextMenu(e) {
    contextMenu.style.left = e.pageX + 'px';
    contextMenu.style.top = e.pageY + 'px';
    contextMenu.classList.remove('hidden');
}

function showNotification(title, text) {
    const notifTitle = document.getElementById('notificationTitle');
    const notifText = document.getElementById('notificationText');
    
    notifTitle.textContent = title;
    notifText.textContent = text;
    
    notificationToast.classList.add('show');
    
    setTimeout(() => {
        notificationToast.classList.remove('show');
    }, 4000);
}

// ===== Utility Functions =====
function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // Less than 1 minute
    if (diff < 60000) {
        return 'just now';
    }
    
    // Less than 1 hour
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
    }
    
    // Less than 24 hours
    if (diff < 86400000) {
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    }
    
    // Less than 7 days
    if (diff < 604800000) {
        const days = Math.floor(diff / 86400000);
        return `${days}d ago`;
    }
    
    // Older
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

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

function playSound(type) {
    // Simple beep sound simulation (you can replace with actual audio files)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = type === 'send' ? 800 : 600;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// ===== Local Storage =====
function saveConversations() {
    localStorage.setItem('chatConversations', JSON.stringify(conversations));
}

function saveMessages() {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
}

// ===== Demo Data =====
function addDemoConversations() {
    const demoConversations = [
        {
            id: '1',
            name: 'Sarah Johnson',
            color: '#FF6B6B',
            isGroup: false,
            online: true,
            lastMessage: 'See you tomorrow! 👋',
            lastMessageTime: Date.now() - 300000,
            unreadCount: 2
        },
        {
            id: '2',
            name: 'Team Project',
            color: '#4ECDC4',
            isGroup: true,
            online: false,
            lastMessage: 'Meeting at 3 PM',
            lastMessageTime: Date.now() - 3600000,
            unreadCount: 0
        },
        {
            id: '3',
            name: 'Mike Chen',
            color: '#45B7D1',
            isGroup: false,
            online: true,
            lastMessage: 'Thanks for your help!',
            lastMessageTime: Date.now() - 7200000,
            unreadCount: 0
        },
        {
            id: '4',
            name: 'Design Team',
            color: '#96CEB4',
            isGroup: true,
            online: false,
            lastMessage: 'New mockups uploaded',
            lastMessageTime: Date.now() - 86400000,
            unreadCount: 5
        },
        {
            id: '5',
            name: 'Emma Wilson',
            color: '#A29BFE',
            isGroup: false,
            online: false,
            lastMessage: 'Great idea! Let\'s do it.',
            lastMessageTime: Date.now() - 172800000,
            unreadCount: 0
        }
    ];
    
    // Add demo messages for first conversation
    const demoMessages = {
        '1': [
            {
                id: '1',
                sender: 'contact',
                text: 'Hey! How are you doing?',
                timestamp: Date.now() - 600000,
                read: true
            },
            {
                id: '2',
                sender: 'user',
                text: 'Hi Sarah! I\'m doing great, thanks for asking! 😊',
                timestamp: Date.now() - 480000,
                read: true
            },
            {
                id: '3',
                sender: 'contact',
                text: 'That\'s wonderful! Are we still on for tomorrow?',
                timestamp: Date.now() - 420000,
                read: true
            },
            {
                id: '4',
                sender: 'user',
                text: 'Yes, absolutely! Looking forward to it.',
                timestamp: Date.now() - 360000,
                read: true
            },
            {
                id: '5',
                sender: 'contact',
                text: 'See you tomorrow! 👋',
                timestamp: Date.now() - 300000,
                read: true
            }
        ]
    };
    
    conversations = demoConversations;
    messages = demoMessages;
    
    saveConversations();
    saveMessages();
    renderConversations();
}

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', (e) => {
    // Escape to close modals
    if (e.key === 'Escape') {
        closeAllModals();
        contextMenu.classList.add('hidden');
    }
    
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchChats.focus();
    }
    
    // Ctrl/Cmd + N for new chat
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        openModal(newChatModal);
    }
});

console.log('%c💬 Chat UI Simulator Loaded! ', 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
console.log('%cKeyboard Shortcuts:', 'color: #667eea; font-size: 12px; font-weight: bold;');
console.log('Ctrl/Cmd + K - Focus search');
console.log('Ctrl/Cmd + N - New chat');
console.log('Escape - Close modals');
console.log('Enter - Send message (when enabled)');
