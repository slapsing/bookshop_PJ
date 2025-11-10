import './styles/app.scss';

import {initState} from './app/state.js';
import {initRouter} from './app/router.js';
import {initSidebar} from './components/sidebar.js';
import {initBookList} from './components/bookList.js';
import {initCartBadge} from './components/headerCart.js';
import {initHeroSlider} from './components/heroSlider.js';
import {initMiniCart} from './components/miniCart.js';
import {initHeaderIcons} from './components/headerIcons.js';


import {initBurger} from "./components/burger";
import {initCategoryPills} from "./components/categoryPills";

function boot() {
    initState();

    if (process.env.NODE_ENV !== 'production' && !process.env.GOOGLE_BOOKS_API_KEY) {
        console.warn('[Bookshop] GOOGLE_BOOKS_API_KEY не задан в .env — квота публичного API может быть ограничена.');
    }

    initRouter();


    initSidebar();
    initCategoryPills();
    initBookList();
    initCartBadge();
    initMiniCart();
    initHeroSlider();
    initHeaderIcons();

    initBurger();

    const params = new URLSearchParams(location.search);
    const ov = params.get('overlap');
    if (ov) {
        document.documentElement.style.setProperty('--books-overlap', ov);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, {once: true});
} else {
    boot();
}

if (module && module.hot) {
    module.hot.accept();
}
