const ShopNestStorage = {
    get: (key, fallback = []) => {
        try {
            const data = localStorage.getItem(`shopnest_${key}`);
            return data ? JSON.parse(data) : fallback;
        } catch (e) {
            return fallback;
        }
    },
    set: (key, value) => {
        localStorage.setItem(`shopnest_${key}`, JSON.stringify(value));
    }
};

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';
    
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}