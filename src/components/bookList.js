import {addToCart, getState, isInCart, removeFromCart, subscribe} from '../app/state.js';
import {fetchBooksByCategory} from '../services/booksApi.js';
import {formatCompactNumber, formatPrice} from '../utils/format.js';

const PAGE_SIZE = 6;

function syncCartButtons(state = getState()) {
    const inCart = new Set((state.cart || []).map(i => i.id));
    document.querySelectorAll('.book-card__btn[data-id]').forEach(btn => {
        const id = btn.dataset.id;
        const active = inCart.has(id);
        btn.classList.toggle('book-card__btn--in-cart', active);
        btn.textContent = active ? 'In the cart' : 'Buy now';
    });
}

export function initBookList(root = document) {
    const container = root.querySelector('.catalog__content');
    if (!container) return;

    let currentCategory = getState().category;
    let pageIndex = 0;
    let isLoading = false;
    let allItems = [];
    let reachedEnd = false;

    renderSkeletons();
    loadFirstPage();

    subscribe((next) => {
        if (next.category !== currentCategory) {
            currentCategory = next.category;
            pageIndex = 0;
            allItems = [];
            reachedEnd = false;
            renderSkeletons();
            loadFirstPage();
        }
        syncCartButtons(next);
    });

    async function loadFirstPage() {
        await loadMore(true);
    }

    async function loadMore(isFirst = false) {
        if (isLoading || reachedEnd) return;
        isLoading = true;

        const moreBtn = container.querySelector('.books__more');
        if (moreBtn) {
            moreBtn.disabled = true;
            moreBtn.textContent = 'Loading…';
        }

        try {
            const startIndex = pageIndex * PAGE_SIZE;
            const items = await fetchBooksByCategory(currentCategory, startIndex, PAGE_SIZE);

            if (items.length < PAGE_SIZE) reachedEnd = true;
            pageIndex += 1;
            allItems = allItems.concat(items);

            renderGrid();
        } catch (e) {
            renderMessage('Failed to load books. Please try again.', true);
            console.error(e);
        } finally {
            isLoading = false;
            const btn = container.querySelector('.books__more');
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Load more';
            }
        }
    }

    function renderSkeletons() {
        container.innerHTML = '';
        const wrap = document.createElement('div');
        wrap.className = 'books';

        const grid = document.createElement('div');
        grid.className = 'books__grid';
        for (let i = 0; i < PAGE_SIZE; i++) {
            const sk = document.createElement('div');
            sk.className = 'book-skel';
            grid.appendChild(sk);
        }

        wrap.appendChild(grid);
        container.appendChild(wrap);
    }

    function renderMessage(text, isError = false) {
        container.innerHTML = '';
        const msg = document.createElement('div');
        msg.className = 'books__message ' + (isError ? 'books__message--error' : '');
        msg.textContent = text;
        container.appendChild(msg);
    }

    function renderGrid() {
        container.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'books';

        if (!allItems.length) {
            renderMessage('No books found for this category.');
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'books__grid';
        allItems.forEach((book) => grid.appendChild(createBookCard(book)));
        wrap.appendChild(grid);

        if (!reachedEnd) {
            const moreBtn = document.createElement('button');
            moreBtn.type = 'button';
            moreBtn.className = 'books__more';
            moreBtn.textContent = 'Load more';
            moreBtn.addEventListener('click', () => loadMore(false));
            wrap.appendChild(moreBtn);
        }

        container.appendChild(wrap);

        syncCartButtons();
    }
}

function createBookCard(book) {
    const card = document.createElement('article');
    card.className = 'book-card';
    card.dataset.id = book.id;

    const coverWrap = document.createElement('div');
    coverWrap.className = 'book-card__cover-wrap';

    const img = document.createElement('img');
    img.className = 'book-card__cover';
    img.loading = 'lazy';
    img.src = book.cover || 'https://via.placeholder.com/180x260/EEF1F7/9FA6B2?text=No+Cover';
    img.alt = book.title ? `Cover of "${book.title}"` : 'Book cover';
    coverWrap.appendChild(img);

    const body = document.createElement('div');
    body.className = 'book-card__body';

    if (book.authors && book.authors.length) {
        const authors = document.createElement('p');
        authors.className = 'book-card__authors';
        authors.textContent = book.authors.join(', ');
        body.appendChild(authors);
    }

    if (book.title) {
        const title = document.createElement('h3');
        title.className = 'book-card__title';
        title.textContent = book.title;
        body.appendChild(title);
    }

    if (typeof book.rating === 'number' && typeof book.ratingsCount === 'number' && book.ratingsCount > 0) {
        const rating = document.createElement('div');
        rating.className = 'book-card__rating';

        rating.appendChild(createStars(book.rating));

        const count = document.createElement('span');
        count.className = 'book-card__rating-count';
        count.textContent = `${formatCompactNumber(book.ratingsCount)} reviews`;
        rating.appendChild(count);

        body.appendChild(rating);
    }

    if (book.description) {
        const desc = document.createElement('p');
        desc.className = 'book-card__description';
        desc.textContent = book.description;
        body.appendChild(desc);
    }

    const prettyPrice = formatPrice(book.price, book.currency);
    if (prettyPrice) {
        const price = document.createElement('div');
        price.className = 'book-card__price';
        price.textContent = prettyPrice;
        body.appendChild(price);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'book-card__btn';
    btn.dataset.id = book.id;

    const inCart = isInCart(book.id);
    btn.classList.toggle('book-card__btn--in-cart', inCart);
    btn.textContent = inCart ? 'In the cart' : 'Buy now';

    btn.addEventListener('click', () => {
        const nowInCart = isInCart(book.id);
        if (nowInCart) {
            removeFromCart(book.id);
        } else {
            addToCart({
                id: book.id,
                title: book.title,
                authors: book.authors || [],
                price: book.price ?? null,
                currency: book.currency ?? null,
                cover: book.cover || '',
            });
        }
        const after = isInCart(book.id);
        btn.classList.toggle('book-card__btn--in-cart', after);
        btn.textContent = after ? 'In the cart' : 'Buy now';
    });

    body.appendChild(btn);

    card.appendChild(coverWrap);
    card.appendChild(body);
    return card;
}

function createStars(rating) {
    const wrap = document.createElement('span');
    wrap.className = 'book-card__stars';

    const full = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement('span');
        star.className = 'book-card__star ' + (i <= full ? 'book-card__star--active' : 'book-card__star--inactive');
        star.textContent = '★';
        wrap.appendChild(star);
    }
    return wrap;
}
