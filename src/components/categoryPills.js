import {CATEGORIES} from '../app/catalog.js';
import {getState, subscribe} from '../app/state.js';

export function initCategoryPills(root = document) {
    const hero = root.querySelector('.hero');
    const catalog = root.querySelector('.catalog');
    if (!hero || !catalog) return;

    const nav = document.createElement('nav');
    nav.className = 'cat-pills';
    nav.setAttribute('aria-label', 'Quick categories');

    const track = document.createElement('div');
    track.className = 'cat-pills__track';
    nav.appendChild(track);

    hero.insertAdjacentElement('afterend', nav);

    const pills = new Map();
    CATEGORIES.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-pill';
        btn.textContent = cat;
        btn.setAttribute('aria-pressed', 'false');
        btn.dataset.cat = cat;
        btn.addEventListener('click', () => selectCategory(cat));
        track.appendChild(btn);
        pills.set(cat, btn);
    });

    function selectCategory(cat) {
        const candidates = Array.from(document.querySelectorAll('.categories__btn'));
        const btn = candidates.find((b) => normalize(b.textContent) === normalize(cat));
        if (btn) {
            btn.click();
        } else {
            setActive(cat);
        }
    }

    function normalize(s) {
        return String(s).replace(/\s+/g, ' ').trim().toLowerCase();
    }


    function setActive(cat) {
        pills.forEach((btn, name) => {
            const active = name === cat;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (active) {
                btn.scrollIntoView({
                    behavior: 'smooth',
                    inline: 'nearest',
                    block: 'nearest'
                });
            }
        });
    }


    setActive(getState().category);

    subscribe((next) => {
        setActive(next.category);
    });
}
