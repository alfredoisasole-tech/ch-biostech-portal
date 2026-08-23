/* ====================================================================
   Ch Biostech — Shared JavaScript
   ==================================================================== */

// --- WhatsApp Configuration ---
const WHATSAPP_NUMBER = '243810202432';

function getWhatsAppURL(message = '') {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}${message ? '?text=' + encoded : ''}`;
}

// --- Main Init ---
document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Menu Toggle ---
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = menuToggle ? menuToggle.querySelector('.material-symbols-outlined') : null;

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mobileMenu.classList.contains('open');
            if (isOpen) {
                mobileMenu.classList.remove('open');
                if (menuIcon) menuIcon.textContent = 'menu';
            } else {
                mobileMenu.classList.add('open');
                if (menuIcon) menuIcon.textContent = 'close';
            }
        });

        document.addEventListener('click', (e) => {
            if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                mobileMenu.classList.remove('open');
                if (menuIcon) menuIcon.textContent = 'menu';
            }
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                if (menuIcon) menuIcon.textContent = 'menu';
            });
        });
    }

    // --- Active Page Detection ---
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // --- Nav: Hide current page link, highlight others ---
    const navLinks = document.querySelectorAll('[data-nav-page]');
    navLinks.forEach(link => {
        const page = link.getAttribute('data-nav-page');
        if (page === currentPage) {
            // Hide the link to the current page
            link.style.display = 'none';
        } else {
            link.classList.remove('text-primary', 'font-bold');
            link.classList.add('text-on-surface-variant');
        }
    });

    // --- Footer: Hide current page link ---
    const footerLinks = document.querySelectorAll('[data-footer-page]');
    footerLinks.forEach(link => {
        const page = link.getAttribute('data-footer-page');
        if (page === currentPage) {
            link.style.display = 'none';
        }
    });

    // --- Update all WhatsApp links ---
    document.querySelectorAll('a[data-whatsapp]').forEach(link => {
        const message = link.getAttribute('data-whatsapp-message') || '';
        link.href = getWhatsAppURL(message);
    });

    // --- Scroll-based Reveal/Hide (IntersectionObserver) ---
    const scrollSections = document.querySelectorAll('.scroll-reveal');
    if (scrollSections.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                } else {
                    // Only un-reveal if element is above the viewport (scrolled past)
                    const rect = entry.boundingClientRect;
                    if (rect.top > 0) {
                        entry.target.classList.remove('revealed');
                    }
                }
            });
        }, {
            threshold: 0,
            rootMargin: '0px'
        });

        scrollSections.forEach(section => observer.observe(section));
    }
});
