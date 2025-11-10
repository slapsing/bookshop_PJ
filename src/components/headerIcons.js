import userIcon from '../assets/user.svg';
import searchIcon from '../assets/search.svg';
import cartIcon from '../assets/shop-bag.svg';

export function initHeaderIcons(root = document) {
    const btnSearch = root.querySelector('.header__btn[aria-label="Search"]');
    const btnProfile = root.querySelector('.header__btn[aria-label="Profile"]');
    const btnCart = root.querySelector('.header__btn[aria-label="Cart"]');

    if (btnSearch) setIcon(btnSearch, searchIcon);
    if (btnProfile) setIcon(btnProfile, userIcon);
    if (btnCart) setIcon(btnCart, cartIcon, {preserveBadge: true});
}

function setIcon(btn, src, opts = {}) {
    const badge = opts.preserveBadge ? btn.querySelector('.header__cart-badge') : null;

    btn.textContent = '';
    const img = new Image();
    img.src = src;
    img.className = 'header__icon';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    btn.appendChild(img);

    if (badge) btn.appendChild(badge);
}
