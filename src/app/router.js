import {getState, setCategory, subscribe} from './state.js';
import {CATEGORIES} from './catalog.js';

function normalizeCategory(raw) {
    if (!raw) return null;
    const needle = String(raw).replace(/\s+/g, ' ').trim().toLowerCase();
    const plain = needle.replace(/&/g, 'and');
    for (const cat of CATEGORIES) {
        const a = cat.toLowerCase();
        if (a === needle) return cat;
        if (a.replace(/&/g, 'and') === plain) return cat;
    }
    return null;
}

export function initRouter() {
    const params = new URLSearchParams(location.search);
    const catParam = params.get('cat');
    const normalized = normalizeCategory(catParam) || getState().category;
    if (normalized !== getState().category) {
        setCategory(normalized);
    }

    let guardPop = false;

    const updateTitle = (cat) => {
        document.title = `Bookshop — ${cat}`;
    };
    updateTitle(normalized);

    subscribe((next) => {
        if (guardPop) return;
        updateTitle(next.category);

        const url = new URL(location.href);
        url.searchParams.set('cat', next.category);
        history.pushState({cat: next.category}, '', url);
    });

    window.addEventListener('popstate', () => {
        guardPop = true;
        const p = new URLSearchParams(location.search);
        const fromUrl = normalizeCategory(p.get('cat'));
        if (fromUrl && fromUrl !== getState().category) {
            setCategory(fromUrl);
            updateTitle(fromUrl);
        }
        guardPop = false;
    });
}
