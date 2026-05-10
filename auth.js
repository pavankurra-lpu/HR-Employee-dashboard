function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-info-circle';
    if(type === 'success') icon = 'fa-check-circle';
    if(type === 'error') icon = 'fa-exclamation-circle';
    
    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(30px)';
        toast.style.transition = '0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function redirectByRole(role) {
    if (role === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else {
        window.location.href = 'employee-dashboard.html';
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Route Guard IIFE
(function() {
    const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
    const currentUser = Storage.get('currentUser');
    
    if (currentUser) {
        // Session expiry check (8 hours)
        const loginTime = new Date(currentUser.loginTime).getTime();
        const now = new Date().getTime();
        const hoursPassed = (now - loginTime) / (1000 * 60 * 60);
        
        if (hoursPassed > 8) {
            localStorage.removeItem('currentUser');
            if (!isLoginPage) window.location.href = 'index.html';
            return;
        }

        if (isLoginPage) {
            redirectByRole(currentUser.role);
        } else {
            const isAdminPage = window.location.pathname.endsWith('admin-dashboard.html');
            if (isAdminPage && currentUser.role !== 'admin') {
                window.location.href = 'employee-dashboard.html';
            }
            if (!isAdminPage && currentUser.role === 'admin') {
                window.location.href = 'admin-dashboard.html';
            }
        }
    } else {
        if (!isLoginPage) {
            window.location.href = 'index.html';
        }
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    // Apply Theme
    const savedTheme = Storage.get('theme') || 'dark';
    if(savedTheme === 'light') document.documentElement.setAttribute('data-theme', 'light');

    // Login Form logic
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = loginForm.querySelector('button[type="submit"]');
            
            const originalContent = btn.innerHTML;
            btn.innerHTML = '<div class="spinner"></div>';
            btn.disabled = true;

            setTimeout(() => {
                const users = Storage.get('users') || [];
                const user = users.find(u => u.email === email && u.password === password);
                
                if (user) {
                    user.loginTime = new Date().toISOString();
                    Storage.set('currentUser', user);
                    showToast('Login successful!', 'success');
                    setTimeout(() => redirectByRole(user.role), 500);
                } else {
                    btn.innerHTML = originalContent;
                    btn.disabled = false;
                    showToast('Invalid credentials.', 'error');
                }
            }, 1200);
        });
    }
});
