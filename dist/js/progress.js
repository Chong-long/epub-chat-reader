import { state } from './state.js';
import { saveBookProgress } from './progress-store.js';

let saveTimer = null;

export function saveCurrentProgress() {
    if (!state.bookId || state.textLines.length === 0) return;
    const idx = Math.min(state.currentIndex, state.textLines.length - 1);
    const line = state.textLines[idx];
    if (line && typeof line.startOffset === 'number') {
        saveBookProgress(state.bookId, line.startOffset);
    }
}

export function scheduleSaveProgress(delay = 1000) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveCurrentProgress, delay);
}