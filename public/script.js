// Selector de tema. El tema inicial lo aplica el script del <head> (index.html)
(function() {
    'use strict';

    const THEME_STORAGE_KEY = 'gastofacil-theme-v2';
    const root = document.documentElement;
    const selects = document.querySelectorAll('[data-theme-select]');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    const parsePreference = (value) => (value === 'light' || value === 'dark' ? value : 'system');

    // preference: 'light', 'dark' o 'system' (sigue al dispositivo)
    function applyPreference(preference) {
        root.dataset.themePreference = preference;
        root.dataset.theme = preference === 'system' ? (systemDark.matches ? 'dark' : 'light') : preference;
        selects.forEach((select) => { select.value = preference; });
        if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--background').trim();
    }

    // Se guarda solo cuando la persona elige; «Según el dispositivo» borra lo guardado
    function choosePreference(preference) {
        try {
            if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
            else localStorage.setItem(THEME_STORAGE_KEY, preference);
        } catch {
            // Sin almacenamiento disponible: el tema dura lo que dure la visita
        }
        applyPreference(preference);
    }

    selects.forEach((select) => {
        select.addEventListener('change', () => choosePreference(parsePreference(select.value)));
    });
    systemDark.addEventListener('change', () => applyPreference(parsePreference(root.dataset.themePreference)));
    window.addEventListener('storage', (event) => {
        if (event.key === THEME_STORAGE_KEY || event.key === null) applyPreference(parsePreference(event.newValue));
    });
    applyPreference(parsePreference(root.dataset.themePreference));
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

// Equivalente en pesos de los planes con la UF del día. Si la consulta falla,
// las líneas en pesos se ocultan y queda el precio en UF + IVA.
(function() {
    'use strict';

    const UF_URL = 'https://gastofacil-backend.femedinare.workers.dev/api/indicators/uf';
    const pricing = document.querySelector('[data-vat-rate]');
    const note = document.querySelector('[data-uf-note]');
    if (!pricing || !note) return;

    const vatRate = Number(pricing.dataset.vatRate);
    const lines = [...pricing.querySelectorAll('[data-plan-clp]')];
    const pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
    const ufPesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 2 });

    // Mismo redondeo que el cobro (backend, src/lib/uf.ts): total en UF a 4 decimales, luego a pesos
    function planPesos(netUf, ufValue) {
        const totalUf = Math.round(netUf * (1 + vatRate) * 10000) / 10000;
        return { net: Math.round(netUf * ufValue), total: Math.round(totalUf * ufValue) };
    }

    function showPesos({ date, value_clp: ufValue }) {
        const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) ?? [];
        if (!year || !Number.isFinite(ufValue) || ufValue <= 0) throw new Error('Respuesta de UF no válida');

        lines.forEach((line) => {
            const { net, total } = planPesos(Number(line.parentElement.querySelector('[data-net-uf]').dataset.netUf), ufValue);
            const main = document.createElement('strong');
            main.textContent = total === 0 ? `${pesos.format(0)} al mes` : `${pesos.format(total)} al mes con IVA`;
            line.replaceChildren(main);
            if (total > 0) line.append(`${pesos.format(net)} neto`);
        });
        note.textContent = `Equivalencia en pesos calculada con la UF del ${day}-${month}-${year}: ${ufPesos.format(ufValue)}.`;
        note.hidden = false;
    }

    async function loadPesos() {
        lines.forEach((line) => { line.hidden = false; });
        try {
            const response = await fetch(UF_URL, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error(`UF: ${response.status}`);
            showPesos(await response.json());
        } catch {
            lines.forEach((line) => { line.hidden = true; });
        }
    }

    loadPesos();
})();

// Update copyright year
(function() {
    'use strict';
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
})();
