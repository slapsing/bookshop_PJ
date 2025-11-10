const LS_KEY_CART = 'bookshop_cart_v1';
const LS_KEY_UI = 'bookshop_ui_v1';

const state = {
    category: loadUI().category || 'Architecture',
    cart: loadCart(), // [{ id, title, authors[], price, currency, cover }]
};

const subscribers = new Set();

export function initState() {
    if (typeof window === 'undefined') return;

    window.addEventListener('storage', (e) => {
        try {
            if (e.key === LS_KEY_CART) {
                const next = parseJSONor(e.newValue, []);
                if (Array.isArray(next)) {
                    state.cart = next;
                    notify('cart');
                }
            } else if (e.key === LS_KEY_UI) {
                const next = parseJSONor(e.newValue, {});
                if (next && typeof next.category === 'string' && next.category !== state.category) {
                    state.category = next.category;
                    notify('category');
                }
            }
        } catch {}
    });
}

function loadCart() {
    try {
        const raw = localStorage.getItem(LS_KEY_CART);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(LS_KEY_CART, JSON.stringify(state.cart));
    } catch {}
}

function loadUI() {
    try {
        const raw = localStorage.getItem(LS_KEY_UI);
        const obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' ? obj : {};
    } catch {
        return {};
    }
}

function saveUI() {
    try {
        localStorage.setItem(LS_KEY_UI, JSON.stringify({category: state.category}));
    } catch {}
}

function parseJSONor(raw, fallback) {
    try {
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

export function getState() {
    return {
        category: state.category,
        cart: state.cart.map((i) => ({...i})),
    };
}

export function setCategory(category) {
    if (!category || state.category === category) return;
    state.category = category;
    saveUI();
    notify('category');
}

export function getCart() {
    return state.cart.map((i) => ({...i}));
}

export function getCartCount() {
    return state.cart.length;
}

export function getCartTotal() {
    return state.cart.reduce((sum, it) => (typeof it.price === 'number' ? sum + it.price : sum), 0);
}

export function isInCart(id) {
    return state.cart.some((i) => i.id === id);
}

export function addToCart(book) {
    if (!book || !book.id || isInCart(book.id)) return;

    const item = {
        id: book.id,
        title: book.title || '',
        authors: Array.isArray(book.authors) ? book.authors : [],
        price: typeof book.price === 'number' ? book.price : null,
        currency: book.currency || null,
        cover: book.cover || '',
    };

    state.cart.push(item);
    saveCart();
    notify('cart');
}

export function removeFromCart(id) {
    const idx = state.cart.findIndex((i) => i.id === id);
    if (idx === -1) return;
    state.cart.splice(idx, 1);
    saveCart();
    notify('cart');
}

export function toggleCart(book) {
    if (!book || !book.id) return;
    isInCart(book.id) ? removeFromCart(book.id) : addToCart(book);
}

export function clearCart() {
    if (!state.cart.length) return;
    state.cart = [];
    saveCart();
    notify('cart');
}

export function subscribe(listener) {
    subscribers.add(listener);
    return () => subscribers.delete(listener);
}

function notify(changed = 'all') {
    const snapshot = getState();
    subscribers.forEach((fn) => {
        try {
            fn(snapshot, changed);
        } catch {}
    });
}
