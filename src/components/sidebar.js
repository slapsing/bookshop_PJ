import {getState, setCategory} from '../app/state.js';
import {CATEGORIES} from '../app/catalog.js';

export function initSidebar(root = document) {
    const container = root.querySelector('.catalog__sidebar');
    if (!container) return;

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Categories');

    const list = document.createElement('ul');
    list.className = 'categories';

    CATEGORIES.forEach((name) => {
        const item = document.createElement('li');
        item.className = 'categories__item';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'categories__btn';
        btn.textContent = name;
        btn.dataset.cat = name;

        btn.addEventListener('click', () => {
            setCategory(name);
            updateActive(list, name);
        });

        item.appendChild(btn);
        list.appendChild(item);
    });

    nav.appendChild(list);
    container.innerHTML = '';
    container.appendChild(nav);

    updateActive(list, getState().category);
}

function updateActive(list, activeName) {
    const buttons = list.querySelectorAll('.categories__btn');
    buttons.forEach((btn) => {
        const isActive = btn.dataset.cat === activeName;
        btn.classList.toggle('categories__btn--active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        btn.tabIndex = isActive ? 0 : -1;
    });
}
