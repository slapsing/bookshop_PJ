import {getCartCount, subscribe} from '../app/state.js';

export function initCartBadge(root = document) {
    const btn = root.querySelector('.header__btn--cart');
    if (!btn) return;

    let badge = btn.querySelector('.header__cart-badge');
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'header__cart-badge';
        btn.appendChild(badge);
    }

    function render(count) {
        badge.textContent = String(count);
        badge.style.display = count > 0 ? 'flex' : 'none';
    }

    render(getCartCount());

    subscribe((next) => {
        render(next.cart.length);
    });
}
