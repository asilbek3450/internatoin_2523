// static/landing/js/main.js

// Asosiy funksiyalar
document.addEventListener('DOMContentLoaded', function() {
    // Form yuborish
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }

    // Navigation
    setupNavigation();
    
    // Animatsiyalar
    initAnimations();
});

// Form yuborish funksiyasi
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const loader = submitBtn.querySelector('.btn-loader');
    
    // Ma'lumotlarni yig'ish
    const formData = {
        name: form.querySelector('input[name="name"]').value.trim(),
        phone: form.querySelector('input[name="phone"]').value.trim(),
        email: form.querySelector('input[name="email"]').value.trim(),
        course: form.querySelector('select[name="course_interest"]').value.trim(),
        message: form.querySelector('textarea[name="message"]').value.trim()
    };
    
    // Validatsiya
    if (!formData.name || !formData.phone) {
        showAlert('Iltimos, ism va telefon raqamini kiriting!', 'error');
        return;
    }
    
    // Loading holati
    btnText.style.display = 'none';
    loader.style.display = 'flex';
    submitBtn.disabled = true;
    
    try {
        // Serverga yuborish
        const response = await fetch('/submit-contact/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert(result.message, 'success');
            form.reset();
        } else {
            showAlert(result.message, 'error');
        }
        
    } catch (error) {
        console.error('Xatolik:', error);
        showAlert('Server bilan bog\'lanishda xatolik!', 'error');
    } finally {
        // Loadingni to'xtatish
        btnText.style.display = 'block';
        loader.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// CSRF token olish
function getCSRFToken() {
    const cookieValue = document.cookie
        .split('; ')
        .find(row => row.startsWith('csrftoken='))
        ?.split('=')[1];
    return cookieValue || '';
}

// Xabar ko'rsatish
function showAlert(message, type) {
    // Eski xabarlarni o'chirish
    const oldAlerts = document.querySelectorAll('.custom-alert');
    oldAlerts.forEach(alert => alert.remove());
    
    // Yangi xabar yaratish
    const alert = document.createElement('div');
    alert.className = `custom-alert ${type}`;
    alert.innerHTML = `
        <div class="alert-content">
            <span class="alert-icon">${type === 'success' ? '✓' : '!'}</span>
            <span class="alert-message">${message}</span>
            <button class="alert-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Stil berish
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    document.body.appendChild(alert);
    
    // 5 sekunddan so'ng o'chirish
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

// Navigation sozlash
function setupNavigation() {
    // Mobile menu
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
    
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                // Mobile menuni yopish
                if (navMenu) navMenu.classList.remove('active');
            }
        });
    });
}

// Animatsiyalar
function initAnimations() {
    // AOS initializatsiya
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true
        });
    }
    
    // GSAP animatsiyalari
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        
        // Hero animatsiyasi
        gsap.from('.hero-title', { duration: 1, y: 50, opacity: 0, ease: 'power3.out' });
        gsap.from('.hero-subtitle', { duration: 1, y: 30, opacity: 0, delay: 0.3, ease: 'power3.out' });
        gsap.from('.hero-buttons', { duration: 1, y: 30, opacity: 0, delay: 0.6, ease: 'power3.out' });
    }
}

// CSS animatsiyasi
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    .custom-alert {
        font-family: 'Inter', sans-serif;
    }
    
    .alert-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .alert-icon {
        font-weight: bold;
        font-size: 1.2em;
    }
    
    .alert-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.5em;
        cursor: pointer;
        margin-left: auto;
    }
    
    .btn-loader {
        display: none;
        align-items: center;
        justify-content: center;
    }
    
    .loader {
        width: 20px;
        height: 20px;
        border: 2px solid transparent;
        border-top: 2px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);