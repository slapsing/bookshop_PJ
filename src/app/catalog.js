export const CATEGORIES = [
    'Architecture',
    'Art & Fashion',
    'Biography',
    'Business',
    'Crafts & Hobbies',
    'Drama',
    'Fiction',
    'Food & Drink',
    'Health & Wellbeing',
    'History & Politics',
    'Humor',
    'Poetry',
    'Psychology',
    'Science',
    'Technology',
    'Travel & Maps',
];

export const SUBJECT_ALIASES = {
    'Art & Fashion': 'Art',
    'Food & Drink': 'Cooking',
    'Health & Wellbeing': 'Health',
    'History & Politics': 'History',
    'Travel & Maps': 'Travel',
};

export function normalizeCategory(raw) {
    if (!raw) return null;
    const needle = String(raw).replace(/\s+/g, ' ').trim().toLowerCase();
    const needlePlain = needle.replace(/&/g, 'and');

    for (const cat of CATEGORIES) {
        const a = cat.toLowerCase();
        if (a === needle) return cat;
        if (a.replace(/&/g, 'and') === needlePlain) return cat;
    }
    return null;
}

export function mapCategoryToSubject(category) {
    return SUBJECT_ALIASES[category] || category || 'books';
}
