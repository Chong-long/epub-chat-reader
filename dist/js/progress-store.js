const STORAGE_KEY = 'epub-chat-reader.progress.v1';

function readAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch { return {}; }
}

function writeAll(obj) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch {}
}

export function saveBookProgress(bookId, offset) {
    if (!bookId) return;
    const all = readAll();
    all[bookId] = { offset, updatedAt: Date.now() };
    writeAll(all);
}

export function getBookProgress(bookId) {
    if (!bookId) return null;
    const entry = readAll()[bookId];
    return entry && typeof entry.offset === 'number' ? entry : null;
}