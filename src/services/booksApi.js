import {mapCategoryToSubject} from '../app/catalog.js';

const API_BASE = 'https://www.googleapis.com/books/v1/volumes';
const API_KEY = process.env.GOOGLE_BOOKS_API_KEY || '';

const FIELDS =
    'items(id,volumeInfo(title,authors,averageRating,ratingsCount,description,imageLinks/smallThumbnail,imageLinks/thumbnail),saleInfo(listPrice/amount,listPrice/currencyCode,retailPrice/amount,retailPrice/currencyCode,saleability)),totalItems';

function buildQueryForCategory(category) {
    const subject = mapCategoryToSubject(category);
    return `subject:${subject}`;
}

export async function fetchBooksByCategory(category, startIndex = 0, maxResults = 6) {
    const q = encodeURIComponent(buildQueryForCategory(category));
    const params = [
        `q=${q}`,
        'printType=books',
        'orderBy=relevance',
        'langRestrict=en',
        `maxResults=${maxResults}`,
        `startIndex=${startIndex}`,
        `fields=${encodeURIComponent(FIELDS)}`,
        'prettyPrint=false',
    ];
    if (API_KEY) params.push(`key=${API_KEY}`);

    const url = `${API_BASE}?${params.join('&')}`;

    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Google Books error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    return items.map(mapVolumeToBook);
}

function mapVolumeToBook(item) {
    const v = item.volumeInfo || {};
    const sale = item.saleInfo || {};
    const images = v.imageLinks || {};

    const rating = numOrNull(v.averageRating);
    const ratingsCount = intOrNull(v.ratingsCount);

    let price = null;
    let currency = null;
    if (sale.listPrice && typeof sale.listPrice.amount === 'number') {
        price = sale.listPrice.amount;
        currency = sale.listPrice.currencyCode || null;
    } else if (sale.retailPrice && typeof sale.retailPrice.amount === 'number') {
        price = sale.retailPrice.amount;
        currency = sale.retailPrice.currencyCode || null;
    }

    const saleability = (sale.saleability || '').toUpperCase();
    const isFree = saleability.includes('FREE');

    const coverRaw = images.thumbnail || images.smallThumbnail || '';
    const cover = coverRaw ? coverRaw.replace(/^http:\/\//i, 'https://') : '';

    return {
        id: item.id || cryptoRandomId(),
        title: v.title || 'Untitled',
        authors: Array.isArray(v.authors) ? v.authors : [],
        rating,
        ratingsCount,
        description: stripHtml(v.description || ''),
        price,
        currency,
        isFree,
        cover,
    };
}

function numOrNull(x) {
    const n = Number(x);
    return Number.isFinite(n) ? n : null;
}

function intOrNull(x) {
    const n = parseInt(x, 10);
    return Number.isFinite(n) ? n : null;
}

function stripHtml(str) {
    return String(str).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function cryptoRandomId() {
    return 'b_' + Math.random().toString(36).slice(2, 10);
}
