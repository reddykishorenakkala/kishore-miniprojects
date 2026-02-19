// App State
let currentUser = null;
let users = [];

// Load users from localStorage
loadUsers();

// Form Elements
const loginFormElement = document.getElementById('loginFormElement');
const signupFormElement = document.getElementById('signupFormElement');
const forgotPasswordFormElement = document.getElementById('forgotPasswordFormElement');
const resetPasswordFormElement = document.getElementById('resetPasswordFormElement');
const verificationFormElement = document.getElementById('verificationFormElement');
const twoFactorFormElement = document.getElementById('twoFactorFormElement');

// Setup Event Listeners
setupFormHandlers();
setupPasswordStrength();
setupVerificationCode();

// Form Handlers
function setupFormHandlers() {
    // Login
    loginFormElement.addEventListener('submit', handleLogin);
    
    // Signup
    signupFormElement.addEventListener('submit', handleSignup);
    
    // Forgot Password
    forgotPasswordFormElement.addEventListener('submit', handleForgotPassword);
    
    // Reset Password
    resetPasswordFormElement.addEventListener('submit', handleResetPassword);
    
    // Email Verification
    verificationFormElement.addEventListener('submit', handleEmailVerification);
    
    // Two-Factor Authentication
    twoFactorFormElement.addEventListener('submit', handleTwoFactor);
}

// Login Handler
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validation
    if (!validateEmail(email)) {
        showToast('error', 'Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showToast('error', 'Password must be at least 6 characters');
        return;
    }
    
    // Show loading
    const submitBtn = loginFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Signing in...</span>';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            if (!user.emailVerified) {
                showToast('warning', 'Please verify your email first');
                document.getElementById('verificationEmail').textContent = email;
                showForm('emailVerification');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
            
            if (user.twoFactorEnabled) {
                showForm('twoFactor');
                showToast('info', 'Please enter your 2FA code');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }
            
            currentUser = user;
            
            if (rememberMe) {
                localStorage.setItem('rememberedUser', JSON.stringify(user));
            }
            
            showToast('success', 'Login successful!');
            document.getElementById('successMessage').textContent = `Welcome back, ${user.firstName}!`;
            showForm('success');
        } else {
            showToast('error', 'Invalid email or password');
        }
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Signup Handler
function handleSignup(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('signupFirstName').value.trim();
    const lastName = document.getElementById('signupLastName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validation
    if (!firstName || !lastName) {
        showToast('error', 'Please enter your full name');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('error', 'Please enter a valid email address');
        return;
    }
    
    if (users.find(u => u.email === email)) {
        showToast('error', 'Email already registered');
        return;
    }
    
    if (password.length < 8) {
        showToast('error', 'Password must be at least 8 characters');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('error', 'Passwords do not match');
        return;
    }
    
    if (!agreeTerms) {
        showToast('error', 'Please accept the terms and conditions');
        return;
    }
    
    // Show loading
    const submitBtn = signupFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Creating account...</span>';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        const newUser = {
            id: Date.now().toString(),
            firstName,
            lastName,
            email,
            password,
            emailVerified: false,
            twoFactorEnabled: false,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        saveUsers();
        
        showToast('success', 'Account created successfully!');
        document.getElementById('verificationEmail').textContent = email;
        showForm('emailVerification');
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Forgot Password Handler
function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgotEmail').value.trim();
    
    if (!validateEmail(email)) {
        showToast('error', 'Please enter a valid email address');
        return;
    }
    
    const submitBtn = forgotPasswordFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Sending...</span>';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const user = users.find(u => u.email === email);
        
        if (user) {
            showToast('success', 'Password reset link sent to your email!');
            // In production, you'd send an actual email
            setTimeout(() => {
                showForm('resetPassword');
            }, 2000);
        } else {
            showToast('error', 'No account found with this email');
        }
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Reset Password Handler
function handleResetPassword(e) {
    e.preventDefault();
    
    const newPassword = document.getElementById('resetPassword').value;
    const confirmPassword = document.getElementById('resetConfirmPassword').value;
    
    if (newPassword.length < 8) {
        showToast('error', 'Password must be at least 8 characters');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showToast('error', 'Passwords do not match');
        return;
    }
    
    const submitBtn = resetPasswordFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Resetting...</span>';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        showToast('success', 'Password reset successful!');
        document.getElementById('successMessage').textContent = 'Your password has been reset. Please login with your new password.';
        showForm('success');
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Email Verification Handler
function handleEmailVerification(e) {
    e.preventDefault();
    
    const code = getVerificationCode();
    
    if (code.length !== 6) {
        showToast('error', 'Please enter the complete verification code');
        return;
    }
    
    const submitBtn = verificationFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Verifying...</span>';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        // Simulate verification (in production, verify with backend)
        const email = document.getElementById('verificationEmail').textContent;
        const user = users.find(u => u.email === email);
        
        if (user) {
            user.emailVerified = true;
            saveUsers();
            showToast('success', 'Email verified successfully!');
            document.getElementById('successMessage').textContent = 'Your email has been verified. You can now sign in.';
            showForm('success');
        } else {
            showToast('error', 'Invalid verification code');
        }
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Two-Factor Authentication Handler
function handleTwoFactor(e) {
    e.preventDefault();
    
    const code = getVerificationCode();
    
    if (code.length !== 6) {
        showToast('error', 'Please enter the complete 2FA code');
        return;
    }
    
    const submitBtn = twoFactorFormElement.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span><span>Verifying...</span>';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        // Simulate 2FA verification
        showToast('success', '2FA verification successful!');
        document.getElementById('successMessage').textContent = `Welcome back, ${currentUser.firstName}!`;
        showForm('success');
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Password Strength Meter
function setupPasswordStrength() {
    const passwordInput = document.getElementById('signupPassword');
    
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strengthFill = document.getElementById('strengthFill');
        const strengthText = document.getElementById('strengthText');
        
        if (password.length === 0) {
            strengthFill.className = 'strength-fill';
            strengthText.textContent = 'Password strength';
            return;
        }
        
        const strength = calculatePasswordStrength(password);
        
        strengthFill.className = 'strength-fill';
        
        if (strength < 40) {
            strengthFill.classList.add('weak');
            strengthText.textContent = 'Weak password';
        } else if (strength < 70) {
            strengthFill.classList.add('medium');
            strengthText.textContent = 'Medium password';
        } else {
            strengthFill.classList.add('strong');
            strengthText.textContent = 'Strong password';
        }
    });
}

function calculatePasswordStrength(password) {
    let strength = 0;
    
    // Length
    if (password.length >= 8) strength += 20;
    if (password.length >= 12) strength += 10;
    if (password.length >= 16) strength += 10;
    
    // Lowercase
    if (/[a-z]/.test(password)) strength += 15;
    
    // Uppercase
    if (/[A-Z]/.test(password)) strength += 15;
    
    // Numbers
    if (/[0-9]/.test(password)) strength += 15;
    
    // Special characters
    if (/[^A-Za-z0-9]/.test(password)) strength += 15;
    
    return strength;
}

// Verification Code Input
function setupVerificationCode() {
    const codeInputs = document.querySelectorAll('.code-input');
    
    codeInputs.forEach((input, index) => {
        input.addEventListener('input', (e) => {
            const value = e.target.value;
            
            if (value.length === 1 && index < codeInputs.length - 1) {
                codeInputs[index + 1].focus();
            }
        });
        
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                codeInputs[index - 1].focus();
            }
        });
        
        input.addEventListener('paste', (e) => {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').slice(0, 6);
            
            pastedData.split('').forEach((char, i) => {
                if (codeInputs[i]) {
                    codeInputs[i].value = char;
                }
            });
            
            if (codeInputs[pastedData.length]) {
                codeInputs[pastedData.length].focus();
            }
        });
    });
}

function getVerificationCode() {
    const codeInputs = Array.from(document.querySelectorAll('.code-input'));
    const activeInputs = codeInputs.filter(input => 
        input.closest('.auth-container').classList.contains('active')
    );
    return activeInputs.map(input => input.value).join('');
}

function clearVerificationCode() {
    const codeInputs = document.querySelectorAll('.code-input');
    codeInputs.forEach(input => {
        input.value = '';
    });
    if (codeInputs.length > 0) {
        codeInputs[0].focus();
    }
}

// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
    input.setAttribute('type', type);
}

// Social Login
function socialLogin(provider) {
    showToast('info', `Redirecting to ${provider} login...`);
    
    setTimeout(() => {
        showToast('success', `Successfully logged in with ${provider}!`);
        currentUser = {
            firstName: 'User',
            lastName: provider,
            email: `user@${provider}.com`,
            emailVerified: true
        };
        document.getElementById('successMessage').textContent = `Welcome, ${currentUser.firstName}!`;
        showForm('success');
    }, 2000);
}

// Resend Verification Code
function resendCode() {
    showToast('success', 'Verification code sent!');
    clearVerificationCode();
}

// Form Navigation
function showForm(formName) {
    const forms = document.querySelectorAll('.auth-container');
    forms.forEach(form => form.classList.remove('active'));
    
    let formId;
    switch(formName) {
        case 'login':
            formId = 'loginForm';
            break;
        case 'signup':
            formId = 'signupForm';
            break;
        case 'forgotPassword':
            formId = 'forgotPasswordForm';
            break;
        case 'resetPassword':
            formId = 'resetPasswordForm';
            break;
        case 'emailVerification':
            formId = 'emailVerificationForm';
            clearVerificationCode();
            break;
        case 'twoFactor':
            formId = 'twoFactorForm';
            clearVerificationCode();
            break;
        case 'success':
            formId = 'successScreen';
            break;
        default:
            formId = 'loginForm';
    }
    
    document.getElementById(formId).classList.add('active');
}

// Go to Dashboard
function goToDashboard() {
    showToast('success', 'Redirecting to dashboard...');
    setTimeout(() => {
        alert('Dashboard would open here in a real application!');
        showForm('login');
    }, 1500);
}

// Toast Notifications
function showToast(type, message) {
    const container = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Email Validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Local Storage
function saveUsers() {
    localStorage.setItem('authUsers', JSON.stringify(users));
}

function loadUsers() {
    const saved = localStorage.getItem('authUsers');
    if (saved) {
        users = JSON.parse(saved);
    } else {
        // Demo user
        users = [
            {
                id: '1',
                firstName: 'Demo',
                lastName: 'User',
                email: 'demo@example.com',
                password: 'demo123456',
                emailVerified: true,
                twoFactorEnabled: false,
                createdAt: new Date().toISOString()
            }
        ];
        saveUsers();
    }
}

// Check for remembered user
window.addEventListener('load', () => {
    const remembered = localStorage.getItem('rememberedUser');
    if (remembered) {
        const user = JSON.parse(remembered);
        document.getElementById('loginEmail').value = user.email;
        document.getElementById('rememberMe').checked = true;
    }
});

// Prevent form submission on Enter for verification codes
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('code-input')) {
        e.preventDefault();
    }
});

// Add visual feedback for form inputs
document.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', function() {
        if (this.value) {
            this.classList.add('filled');
        } else {
            this.classList.remove('filled');
        }
    });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus search (if you add search later)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Focus first input in active form
        const activeForm = document.querySelector('.auth-container.active');
        const firstInput = activeForm.querySelector('.form-input');
        if (firstInput) firstInput.focus();
    }
});

// Auto-focus first input on form change
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
            const target = mutation.target;
            if (target.classList.contains('active') && target.classList.contains('auth-container')) {
                const firstInput = target.querySelector('.form-input');
                if (firstInput) {
                    setTimeout(() => firstInput.focus(), 100);
                }
            }
        }
    });
});

document.querySelectorAll('.auth-container').forEach((container) => {
    observer.observe(container, { attributes: true });
});

// Console welcome message
console.log('%cSecureAuth 🔐', 'font-size: 24px; font-weight: bold; color: #6366f1;');
console.log('%cModern Authentication UI', 'font-size: 14px; color: #8b5cf6;');
console.log('%c\nDemo Credentials:', 'font-size: 12px; font-weight: bold; margin-top: 10px;');
console.log('Email: demo@example.com');
console.log('Password: demo123456');
