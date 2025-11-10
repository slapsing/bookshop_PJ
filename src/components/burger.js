import {CATEGORIES, normalizeCategory} from '../app/catalog.js';

export function initBurger() {
    const header = document.querySelector('.header');
    const actions = document.querySelector('.header__actions');
    const nav = document.querySelector('.header__nav');
    if (!header || !actions || !nav) return;

    let burger = document.querySelector('.header__burger');
    if (!burger) {
        burger = document.createElement('button');
        burger.type = 'button';
        burger.className = 'header__burger';
        burger.setAttribute('aria-label', 'Open menu');
        if (!nav.id) nav.id = 'main-nav';
        burger.setAttribute('aria-controls', nav.id);
        burger.setAttribute('aria-expanded', 'false');
        burger.innerHTML = `
      <span class="header__burger-bar" aria-hidden="true"></span>
      <span class="header__burger-bar" aria-hidden="true"></span>
      <span class="header__burger-bar" aria-hidden="true"></span>
    `;
        actions.appendChild(burger);
    }

    let backdrop = document.querySelector('.header__backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'header__backdrop';
        backdrop.hidden = true;
        header.appendChild(backdrop);
    }

    const mqPhone = window.matchMedia('(max-width: 600px)');

    function booksLink() {
        return [...nav.querySelectorAll('a.header__link')].find(
            a => (a.textContent || '').trim().toLowerCase() === 'books'
        );
    }

    function buildCatsList() {
        const ul = document.createElement('ul');
        ul.className = 'nav__cats';
        ul.setAttribute('data-injected', '1');

        for (const cat of CATEGORIES) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.className = 'header__link nav__cat-link';
            a.textContent = cat;
            a.href = `?category=${encodeURIComponent(cat)}`;
            a.setAttribute('data-cat', cat);
            li.appendChild(a);
            ul.appendChild(li);
        }
        return ul;
    }

    function ensureCatsInNav() {
        const exists = nav.querySelector('.nav__cats[data-injected="1"]');
        if (!mqPhone.matches) {
            if (exists) exists.remove();
            return;
        }
        if (!exists) {
            const bl = booksLink();
            if (bl) bl.insertAdjacentElement('afterend', buildCatsList());
        }
    }

    ensureCatsInNav();
    mqPhone.addEventListener('change', ensureCatsInNav);

    const isOpen = () => nav.classList.contains('header__nav--open');
    let lastFocused = null;

    const onKeydown = (e) => {
        if (e.key === 'Escape' && isOpen()) {
            e.preventDefault();
            close();
        }
    };
    const onDocClick = (e) => {
        if (!isOpen()) return;
        if (!nav.contains(e.target) && !burger.contains(e.target)) close();
    };

    function open() {
        lastFocused = document.activeElement;
        ensureCatsInNav();
        nav.classList.add('header__nav--open');
        burger.setAttribute('aria-expanded', 'true');
        backdrop.hidden = false;
        document.body.classList.add('no-scroll');
        document.addEventListener('keydown', onKeydown);
        document.addEventListener('click', onDocClick, true);
    }

    function close() {
        nav.classList.remove('header__nav--open');
        burger.setAttribute('aria-expanded', 'false');
        backdrop.hidden = true;
        document.body.classList.remove('no-scroll');
        document.removeEventListener('keydown', onKeydown);
        document.removeEventListener('click', onDocClick, true);
        if (lastFocused) lastFocused.focus();
    }

    burger.addEventListener('click', () => (isOpen() ? close() : open()));
    backdrop.addEventListener('click', close);

    function selectCategory(cat) {
        const wanted = normalizeCategory(cat);
        const btn = [...document.querySelectorAll('.categories__btn')].find(
            b => normalizeCategory(b.textContent) === wanted
        );
        if (btn) {
            btn.click();
            return;
        }

        const url = new URL(location.href);
        url.searchParams.set('category', wanted);
        history.pushState({}, '', url);
        window.dispatchEvent(new PopStateEvent('popstate'));
    }

    nav.addEventListener('click', (e) => {
        const catA = e.target.closest('a.nav__cat-link');
        if (catA) {
            e.preventDefault();
            selectCategory(catA.getAttribute('data-cat'));
            close();
            return;
        }
        const anyLink = e.target.closest('a[href]');
        if (anyLink) close();
    });

    window.matchMedia('(min-width: 901px)')
        .addEventListener('change', (ev) => {
            if (ev.matches) close();
        });
}
