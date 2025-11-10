export function formatPrice(amount, currency, locale) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || !currency) return null;
    try {
        return new Intl.NumberFormat(locale || undefined, {
            style: 'currency',
            currency,
            maximumFractionDigits: 2,
        }).format(amount);
    } catch {
        return `${amount} ${currency}`;
    }
}

export function formatCompactNumber(n, locale) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '0';
    try {
        return new Intl.NumberFormat(locale || undefined, {
            notation: 'compact',
            maximumFractionDigits: 1,
        }).format(num);
    } catch {
        if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
        if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
        return String(num);
    }
}

export function joinAuthors(authors) {
    return Array.isArray(authors) ? authors.join(', ') : '';
}

export function truncate(str, max = 140) {
    const s = String(str || '');
    return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}
