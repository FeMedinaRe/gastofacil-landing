// Theme management
(function() {
    'use strict';
    
    const THEME_STORAGE_KEY = 'gastofacil-theme';
    
    function getInitialTheme() {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'dark' || stored === 'light') {
            return stored;
        }
        // Oscuro por defecto mientras la app sea solo oscura
        return 'dark';
    }
    
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_STORAGE_KEY, theme);
        updateThemeIcons(theme);
    }
    
    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        setTheme(next);
    }
    
    function updateThemeIcons(theme) {
        const sunIcon = document.getElementById('theme-icon-sun');
        const moonIcon = document.getElementById('theme-icon-moon');
        const mobileText = document.getElementById('theme-text-mobile');
        
        if (theme === 'dark') {
            if (sunIcon) sunIcon.style.display = 'block';
            if (moonIcon) moonIcon.style.display = 'none';
            if (mobileText) mobileText.textContent = 'Cambiar a modo claro';
        } else {
            if (sunIcon) sunIcon.style.display = 'none';
            if (moonIcon) moonIcon.style.display = 'block';
            if (mobileText) mobileText.textContent = 'Cambiar a modo oscuro';
        }
    }
    
    // Initialize theme on load
    const initialTheme = getInitialTheme();
    setTheme(initialTheme);
    
    // Expose globally for button clicks
    window.toggleTheme = toggleTheme;
    window.setTheme = setTheme;
})();

// Mobile menu toggle
(function() {
    'use strict';
    
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const desktopThemeToggle = document.getElementById('theme-toggle');
    const mobileThemeToggle = document.getElementById('theme-toggle-mobile');
    
    if (menuToggle && mobileNav) {
        const isOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';

        const setMenu = (open, returnFocus) => {
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
            mobileNav.classList.toggle('active', open);
            if (returnFocus) menuToggle.focus({ preventScroll: true });
        };

        menuToggle.addEventListener('click', () => setMenu(!isOpen(), false));

        mobileNav.addEventListener('click', (event) => {
            if (!event.target.closest('a')) return;
            setMenu(false, false);
            // El salto al ancla quita el foco: se devuelve al botón después
            setTimeout(() => menuToggle.focus({ preventScroll: true }), 0);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && isOpen()) setMenu(false, true);
        });

        // Cerrar al tocar fuera o al salir con el teclado, para no tapar el contenido
        const header = menuToggle.closest('header');
        document.addEventListener('click', (event) => {
            if (isOpen() && !header.contains(event.target)) setMenu(false, false);
        });
        header.addEventListener('focusout', (event) => {
            if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false, false);
        });

        // Al pasar a la navegación de escritorio el menú móvil deja de existir
        window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
            if (event.matches) setMenu(false, false);
        });
    }
    
    // Theme toggle handlers
    if (desktopThemeToggle) {
        desktopThemeToggle.addEventListener('click', window.toggleTheme);
    }
    
    if (mobileThemeToggle) {
        mobileThemeToggle.addEventListener('click', window.toggleTheme);
    }
})();

// Update copyright year
(function() {
    'use strict';
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
})();
