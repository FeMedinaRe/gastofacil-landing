// Theme management: el tema inicial lo aplica el script del <head> (index.html)
(function() {
    'use strict';

    const THEME_STORAGE_KEY = 'gastofacil-theme';
    const root = document.documentElement;
    const toggles = document.querySelectorAll('[data-theme-toggle]');

    const isDark = () => root.getAttribute('data-theme') !== 'light';

    const themeColor = document.querySelector('meta[name="theme-color"]');

    function syncTheme() {
        if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--background').trim();
        toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(isDark())));
    }

    // La preferencia se guarda solo cuando la persona usa el selector
    function toggleTheme() {
        const next = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Sin almacenamiento disponible: el tema dura lo que dure la visita
        }
        syncTheme();
    }

    toggles.forEach((toggle) => toggle.addEventListener('click', toggleTheme));
    syncTheme();
})();

// Mobile menu toggle
(function() {
    'use strict';
    
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    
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
})();

// Update copyright year
(function() {
    'use strict';
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
})();
