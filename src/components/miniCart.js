import {getCart, removeFromCart, subscribe} from '../app/state.js';

export function initMiniCart(root = document) {
    const actions = root.querySelector('.header__actions');
    const cartBtn = root.querySelector('.header__btn--cart');
    if (!actions || !cartBtn) return;

    const panel = document.createElement('div');
    panel.className = 'minicart';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Cart');
    panel.hidden = true;

    actions.appendChild(panel);

    function formatPrice(amount, currency) {
        if (typeof amount !== 'number' || !currency) return null;
        try {
            return new Intl.NumberFormat(undefined, {style: 'currency', currency}).format(amount);
        } catch {
            return `${amount} ${currency}`;
        }
    }

    function render() {
        const items = getCart();

        const totals = new Map(); // currency -> amount
        items.forEach((i) => {
            if (typeof i.price === 'number' && i.currency) {
                totals.set(i.currency, (totals.get(i.currency) || 0) + i.price);
            }
        });

        panel.innerHTML = `
      <div class="minicart__header">
        <div class="minicart__title">Your cart</div>
        <button class="minicart__close" type="button" aria-label="Close">✕</button>
      </div>
      <div class="minicart__body"></div>
      <div class="minicart__footer"></div>
    `;

        const body = panel.querySelector('.minicart__body');
        const footer = panel.querySelector('.minicart__footer');

        if (!items.length) {
            body.innerHTML = `<div class="minicart__empty">Your cart is empty</div>`;
        } else {
            const list = document.createElement('ul');
            list.className = 'minicart__list';

            items.forEach((it) => {
                const li = document.createElement('li');
                li.className = 'minicart__item';

                li.innerHTML = `
          <img class="minicart__thumb" src="${it.cover || 'https://via.placeholder.com/48x64/EEF1F7/9FA6B2?text= '}" alt="" loading="lazy">
          <div class="minicart__meta">
            <div class="minicart__name" title="${escapeHtml(it.title || '')}">${it.title || ''}</div>
            <div class="minicart__authors">${(it.authors || []).join(', ')}</div>
            ${it.price != null && it.currency ? `<div class="minicart__price">${formatPrice(it.price, it.currency)}</div>` : ''}
          </div>
          <button class="minicart__remove" type="button" aria-label="Remove">Remove</button>
        `;
                li.querySelector('.minicart__remove').addEventListener('click', () => removeFromCart(it.id));
                list.appendChild(li);
            });

            body.appendChild(list);
        }

        if (totals.size) {
            const totalsBox = document.createElement('div');
            totalsBox.className = 'minicart__totals';
            totals.forEach((sum, cur) => {
                const line = document.createElement('div');
                line.className = 'minicart__total-line';
                line.textContent = `Subtotal: ${formatPrice(sum, cur)}`;
                totalsBox.appendChild(line);
            });
            footer.appendChild(totalsBox);
        }

        const checkout = document.createElement('button');
        checkout.type = 'button';
        checkout.className = 'minicart__checkout';
        checkout.textContent = 'Checkout';
        checkout.disabled = !items.length;
        footer.appendChild(checkout);

        panel.querySelector('.minicart__close').onclick = () => close();
    }

    function open() {
        render();
        panel.hidden = false;
        document.addEventListener('keydown', onKey);
        document.addEventListener('click', onOutside, true);
    }

    function close() {
        panel.hidden = true;
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('click', onOutside, true);
    }

    function toggle() {
        panel.hidden ? open() : close();
    }

    function onKey(e) {
        if (e.key === 'Escape') close();
    }

    function onOutside(e) {
        if (panel.hidden) return;
        const isInside = panel.contains(e.target) || cartBtn.contains(e.target);
        if (!isInside) close();
    }

    cartBtn.addEventListener('click', toggle);

    subscribe(() => {
        if (!panel.hidden) render();
    });
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => (
        {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[m]
    ));
}
