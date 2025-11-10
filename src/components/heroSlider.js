import b1 from '../assets/banner1.png';
import b2 from '../assets/banner2.png';
import b3 from '../assets/banner3.png';

export function initHeroSlider(root = document) {
    const host = root.querySelector('.hero');
    if (!host || host.dataset.enhanced === '1') return;
    host.dataset.enhanced = '1';

    host.classList.add('hero--contain');

    while (host.firstChild) host.removeChild(host.firstChild);

    const viewport = document.createElement('div');
    viewport.className = 'hero__viewport';
    const mask = document.createElement('div');
    mask.className = 'hero__mask';
    const track = document.createElement('div');
    track.className = 'hero__track';
    viewport.append(mask);
    mask.append(track);
    host.append(viewport);

    const sources = [b1, b2, b3];
    const imgs = [];

    sources.forEach((src, i) => {
        const slide = document.createElement('div');
        slide.className = 'hero__slide hero__slide--v' + ((i % 3) + 1);

        const bg = document.createElement('div');
        bg.className = 'hero__bg';

        const content = document.createElement('div');
        content.className = 'hero__content';
        const h = document.createElement('h2');
        h.className = 'hero__title';
        h.textContent = ['Read the best today', 'Thousands of new books', 'Read anywhere'][i];
        const p = document.createElement('p');
        p.className = 'hero__subtitle';
        p.textContent = ['Personal picks', 'From around the world', 'Delivery & ebooks'][i];
        content.append(h, p);

        const img = document.createElement('img');
        img.className = 'hero__img';
        img.src = src;
        img.alt = '';
        img.setAttribute('draggable', 'false');
        imgs.push(img);

        slide.append(bg, content, img);
        track.append(slide);
    });

    const dots = document.createElement('div');
    dots.className = 'hero__dots';
    dots.setAttribute('role', 'tablist');
    const dotBtns = sources.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hero__dot' + (i === 0 ? ' hero__dot--active' : '');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', `Go to slide ${i + 1}`);
        b.setAttribute('aria-selected', String(i === 0));
        dots.append(b);
        return b;
    });

    const promoTop = document.createElement('div');
    promoTop.className = 'hero__promo hero__promo--top';
    promoTop.setAttribute('role', 'button');
    promoTop.setAttribute('tabindex', '0');
    promoTop.setAttribute('aria-label', 'Change old book on new');
    promoTop.innerHTML = `
    <div class="hero__promo-text">Change<br/>your<br/>life</div>
    <span class="hero__promo-arrow"></span>
  `;
    const promoBottom = document.createElement('div');
    promoBottom.className = 'hero__promo hero__promo--bottom';
    promoBottom.setAttribute('role', 'button');
    promoBottom.setAttribute('tabindex', '0');
    promoBottom.setAttribute('aria-label', 'Top 100 books 2022');
    promoBottom.innerHTML = `
    <div class="hero__promo-text">More<br/>books</div>
    <span class="hero__promo-arrow"></span>
  `;

    viewport.append(dots, promoTop, promoBottom);

    let index = 0;
    let width = mask.clientWidth;
    let autoTimer = null;
    let paused = false;

    const updateDots = () => {
        dotBtns.forEach((d, n) => {
            const active = n === index;
            d.classList.toggle('hero__dot--active', active);
            d.setAttribute('aria-selected', String(active));
        });
    };

    const updateHeight = () => {
        const img = imgs[index];
        if (!img.complete || !img.naturalWidth || !img.naturalHeight) {
            img.addEventListener('load', updateHeight, {once: true});
            return;
        }
        width = mask.clientWidth;
        const ratio = img.naturalHeight / img.naturalWidth;
        const h = Math.max(1, Math.round(width * ratio));
        viewport.style.height = h + 'px';
        mask.style.height = h + 'px';
    };

    const setIndex = (i, animate = true) => {
        const len = sources.length;
        index = ((i % len) + len) % len;
        track.style.transition = animate ? 'transform 450ms ease' : 'none';
        track.style.transform = `translateX(${-index * width}px)`;
        updateDots();
        updateHeight();
    };

    dotBtns.forEach((b, i) =>
        b.addEventListener('click', () => {
            setIndex(i, true);
            scheduleNext(false);
        })
    );

    const scheduleNext = (initial = false) => {
        if (autoTimer) clearTimeout(autoTimer);
        if (paused) return;
        const delay = initial ? 6000 : 3000;
        autoTimer = setTimeout(() => {
            setIndex(index + 1, true);
            scheduleNext(false);
        }, delay);
    };
    const pause = () => {
        paused = true;
        if (autoTimer) clearTimeout(autoTimer);
    };
    const resume = () => {
        if (!paused) return;
        paused = false;
        scheduleNext(false);
    };

    viewport.addEventListener('mouseenter', pause);
    viewport.addEventListener('mouseleave', resume);
    viewport.addEventListener('focusin', pause);
    viewport.addEventListener('focusout', resume);
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
        let dragging = false, startX = 0, curX = 0;

        const threshold = () => Math.max(40, width * 0.15);

        const onStart = (e) => {
            dragging = true;
            startX = e.touches[0].clientX;
            curX = startX;
            track.style.transition = 'none';
            pause();
        };
        const onMove = (e) => {
            if (!dragging) return;
            curX = e.touches[0].clientX;
            const dx = curX - startX;
            track.style.transform = `translateX(${(-index * width) + dx}px)`;
            e.preventDefault();
        };
        const onEnd = () => {
            if (!dragging) return;
            const dx = curX - startX;
            dragging = false;
            if (Math.abs(dx) > threshold()) {
                setIndex(index + (dx < 0 ? 1 : -1), true);
            } else {
                setIndex(index, true);
            }
            resume();
        };

        track.addEventListener('touchstart', onStart, {passive: false});
        track.addEventListener('touchmove', onMove, {passive: false});
        track.addEventListener('touchend', onEnd, {passive: true});
        track.addEventListener('touchcancel', onEnd, {passive: true});
    }

    const onResize = () => {
        width = mask.clientWidth;
        setIndex(index, false);
    };
    window.addEventListener('resize', onResize);

    imgs.forEach((img, i) => {
        img.addEventListener('load', () => {
            if (i === index) updateHeight();
        }, {once: true});
    });

    width = mask.clientWidth;
    setIndex(0, false);
    scheduleNext(true);
}
