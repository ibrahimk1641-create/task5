// TaskMaster Authentication Module
// This file handles all authentication functionality

const Auth = {
    // Users database
    users: [
        {
            email: 'demo@taskmaster.com',
            password: 'demo123',
            name: 'Demo User'
        },
        {
            email: 'admin@taskmaster.com',
            password: 'admin123',
            name: 'Admin User'
        },
        {
            email: 'test@taskmaster.com',
            password: 'test123',
            name: 'Test User'
        }
    ],

    // Initialize authentication
    init: function() {
        console.log('Auth module initialized');
        this.checkLoginStatus();
        this.setupEventListeners();
    },

    // Setup event listeners for login form
    setupEventListeners: function() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Add input event listeners to clear error on typing
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        
        if (emailInput) {
            emailInput.addEventListener('input', () => this.clearError());
        }
        
        if (passwordInput) {
            passwordInput.addEventListener('input', () => this.clearError());
        }
    },

    // Handle login form submission
    handleLogin: function() {
        const email = document.getElementById('email')?.value;
        const password = document.getElementById('password')?.value;
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');

        // Validate inputs
        if (!email || !password) {
            this.showError('Please enter both email and password');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        // Find user
        const user = this.users.find(u => u.email === email && u.password === password);

        if (user) {
            this.loginSuccess(user);
        } else {
            this.showError('Invalid email or password. Try demo@taskmaster.com / demo123');
        }
    },

    // Handle successful login
    loginSuccess: function(user) {
        // Store user data
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('userName', user.name);
        localStorage.setItem('loginTime', new Date().toISOString());
        
        // Clear any error messages
        this.clearError();
        
        // Show success message (optional)
        console.log('Login successful for:', user.email);
        
        // FIX: Use relative path and ensure redirect works
        // Check if we're in a subdirectory or root
        const currentPath = window.location.pathname;
        const redirectPath = currentPath.includes('/') && !currentPath.endsWith('/') 
            ? 'index.html' 
            : './index.html';
        
        console.log('Redirecting to:', redirectPath);
        
        // Force redirect
        window.location.href = 'index.html';
    },

    // Check if user is logged in
    checkLoginStatus: function() {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        const currentPath = window.location.pathname;
        const currentFile = currentPath.split('/').pop() || '';
        
        console.log('Checking login status:', {isLoggedIn, currentPath, currentFile});
        
        // If on login page and already logged in, redirect to main app
        if (currentFile === 'login.html' && isLoggedIn) {
            console.log('Already logged in, redirecting to index.html');
            window.location.href = 'index.html';
            return true;
        }
        
        // If on main page and not logged in, redirect to login
        if (currentFile === 'index.html' && !isLoggedIn) {
            console.log('Not logged in, redirecting to login.html');
            window.location.href = 'login.html';
            return false;
        }

        return isLoggedIn;
    },

    // Logout function
    logout: function() {
        // Get user info for logging
        const userName = localStorage.getItem('userName') || 'Unknown user';
        
        // Clear all auth-related localStorage items
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('loginTime');
        
        console.log(`${userName} logged out successfully`);
        
        // Redirect to login page
        window.location.href = 'login.html';
    },

    // Get current user info
    getCurrentUser: function() {
        if (localStorage.getItem('isLoggedIn') === 'true') {
            return {
                email: localStorage.getItem('userEmail'),
                name: localStorage.getItem('userName'),
                loginTime: localStorage.getItem('loginTime')
            };
        }
        return null;
    },

    // Register new user (for future expansion)
    register: function(email, password, name) {
        // Validate inputs
        if (!email || !password || !name) {
            return { success: false, message: 'All fields are required' };
        }

        if (!this.isValidEmail(email)) {
            return { success: false, message: 'Invalid email format' };
        }

        if (password.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        // Check if user already exists
        if (this.users.find(u => u.email === email)) {
            return { success: false, message: 'User already exists' };
        }

        // Add new user
        this.users.push({
            email: email,
            password: password,
            name: name
        });

        return { success: true, message: 'Registration successful' };
    },

    // Validate email format
    isValidEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Show error message
    showError: function(message) {
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        
        if (errorMessage && errorText) {
            errorText.textContent = message;
            errorMessage.style.display = 'block';
            
            // Auto-hide error after 5 seconds
            setTimeout(() => {
                this.clearError();
            }, 5000);
        } else {
            alert(message);
        }
    },

    // Clear error message
    clearError: function() {
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }
    },

    // Update UI for logged in user
    updateUIForLoggedInUser: function() {
        const user = this.getCurrentUser();
        if (user) {
            const welcomeElement = document.getElementById('user-name');
            if (welcomeElement) {
                welcomeElement.textContent = user.name;
            }
        }
    }
};

// Initialize auth when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
    Auth.updateUIForLoggedInUser();
});

// Make Auth and logout available globally
window.Auth = Auth;
window.logout = Auth.logout.bind(Auth);
// Logout function
window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('loginTime');
        window.location.href = 'login.html';
    }
};