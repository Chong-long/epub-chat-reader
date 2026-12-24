/**
 * Entry point — o único arquivo que "sabe de tudo".
 */
import { config } from './config.js';
import { dom } from './dom.js';
import { state, resetState } from './state.js';
import { loadEpubText } from './epub-loader.js';
import { processTextIntoLines } from './text-processor.js';
import { performSearch, clearSearchResults, jumpToLine } from './search.js';
import { togglePlayPause } from './playback.js';
import { initThemeControls } from './theme-editor.js';
import { escapeHtml } from './utils.js';
import { resetRenderState } from './chat-renderer.js';
import { getBookId } from './epub-loader.js';
import { getBookProgress } from './progress-store.js';
import { findLineIndexByOffset } from './text-processor.js';
import { saveCurrentProgress } from './progress.js';
import { updateProgressUI } from './progress-ui.js';
import { initTextViewer } from './text-viewer.js';
import { saveBook, listBooks, renderHistory } from './library.js';

// ============================================================
// Tema — aplicado antes de qualquer outra coisa
// ============================================================
try {
    initThemeControls();
} catch (error) {
    console.error('Theme system failed to initialize:', error);
}

try { initTextViewer(); } catch (e) { console.error('Text viewer failed:', e); }
updateProgressUI();

// ============================================================
// Wiring de eventos
// ============================================================
dom.epubFileInput.addEventListener('change', handleFileChange);
dom.playPauseButton.addEventListener('click', togglePlayPause);

// Reprocessamento em tempo real
dom.maxCharsPerLineInput.addEventListener('input', handleSegmentationChange);
dom.minCharsPerLineInput.addEventListener('input', handleSegmentationChange);

// Debounce da busca — evita rodar a busca a cada tecla.
dom.searchBar.addEventListener('input', () => {
    clearTimeout(state.searchDebounceTimer);
    state.searchDebounceTimer = setTimeout(performSearch, config.SEARCH_DEBOUNCE_MS);
});

// Enter na busca → clica no primeiro resultado (se existir).
dom.searchBar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const firstResult = dom.searchResultsDiv.querySelector('.search-result');
        if (firstResult) firstResult.click();
    }
});

dom.pageInput.addEventListener('change', () => {
    if (state.textLines.length === 0) return;
    const totalPages = Math.max(1, Math.ceil(state.textLines.length / config.LINES_PER_PAGE));
    let page = parseInt(dom.pageInput.value, 10);
    if (!Number.isFinite(page)) page = 1;
    page = Math.max(1, Math.min(totalPages, page));
    dom.pageInput.value = String(page);
    jumpToLine((page - 1) * config.LINES_PER_PAGE);
});

window.addEventListener('beforeunload', saveCurrentProgress);
window.addEventListener('pagehide', saveCurrentProgress);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveCurrentProgress();
});

// ============================================================
// Fluxo de carregamento do EPUB
// ============================================================

const historyHost = document.getElementById('bookHistory');
const currentBookLabel = document.getElementById('currentBook');
let isLoading = false;

document.getElementById('openBookButton')
    .addEventListener('click', () => dom.epubFileInput.click());

async function handleFileChange(event) {
    const file = event.target.files[0];
    event.target.value = ''; // permite escolher o mesmo arquivo de novo
    if (file) await openBook(file);
}

async function openBook(file) {
    if (isLoading) return;
    if (!file.name.toLowerCase().endsWith('.epub')) {
        alert('Please select a valid EPUB file.');
        return;
    }
    isLoading = true;

    try {
        // Salva o progresso do livro anterior antes de limpar o estado
        saveCurrentProgress();
        resetState();
        resetRenderState();

        dom.playPauseButton.disabled = true;
        dom.playPauseButton.textContent = 'Loading...';
        dom.chatArea.innerHTML = '<div style="color: gray;">Loading book, please wait...</div>';
        currentBookLabel.textContent = '';
        dom.searchBar.value = '';
        clearSearchResults();
        updateProgressUI();

        const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout loading EPUB')), 60000));
        const { book, text } = await Promise.race([loadEpubText(file), timeout]);
        state.book = book;
        state.rawText = text;
        state.bookId = getBookId(book, file);

        const title = book.packaging?.metadata?.title || file.name;
        currentBookLabel.textContent = title;
        saveBook(state.bookId, file, title)
            .then(() => renderHistory(historyHost, openBook))
            .catch((e) => console.error('History failed:', e));

        state.textLines = processTextIntoLines(
            state.rawText,
            parseInt(dom.maxCharsPerLineInput.value) || config.DEFAULT_MAX_CHARS,
            parseInt(dom.minCharsPerLineInput.value) || config.DEFAULT_MIN_CHARS
        );

        dom.chatArea.innerHTML = '';

        if (state.textLines.length === 0) {
            dom.chatArea.innerHTML = '<div style="color: red;">No text found in this EPUB.</div>';
            return;
        }

        // Restaura progresso salvo deste livro
        const saved = getBookProgress(state.bookId);
        if (saved) {
            state.currentIndex = findLineIndexByOffset(state.textLines, saved.offset);
            showResumeNotice(state.currentIndex);
        }

        dom.playPauseButton.disabled = false;
    } catch (error) {
        console.error(error);
        dom.chatArea.innerHTML = '<div style="color: red;">Error loading EPUB. Check console.</div>';
    } finally {
        dom.playPauseButton.textContent = 'Play';
        updateProgressUI();
        isLoading = false;
    }
}

function showResumeNotice(index) {
    const line = state.textLines[index];
    if (!line) return;
    const preview = line.text.length > 100
        ? line.text.substring(0, 100) + '...'
        : line.text;
    const total = state.textLines.length;
    const totalPages = Math.max(1, Math.ceil(total / config.LINES_PER_PAGE));
    const page = Math.min(totalPages, Math.floor(index / config.LINES_PER_PAGE) + 1);

    const notice = document.createElement('div');
    notice.className = 'jump-notice';
    notice.innerHTML =
        `Resumed at <strong>page ${page}</strong> (line <strong>${index}</strong>). ` +
        `Press <strong>Play</strong> to continue.` +
        `<em>Preview: ${escapeHtml(preview)}</em>`;
    dom.chatArea.appendChild(notice);
}


// ============================================================
// Reprocessamento Dinâmico (Max/Min chars) — AGORA NO ESCOPO GLOBAL
// ============================================================

function handleSegmentationChange() {
    clearTimeout(state.settingsDebounceTimer);
    state.settingsDebounceTimer = setTimeout(reprocessText, config.SETTINGS_DEBOUNCE_MS);
}

/**
 * Reprocessa o texto bruto com os novos valores de max/min.
 * Tenta manter a posição relativa do usuário e pausa a leitura para
 * evitar saltos confusos.
 */
function reprocessText() {
    if (!state.rawText || state.textLines.length === 0) return;

    const maxChars = parseInt(dom.maxCharsPerLineInput.value) || config.DEFAULT_MAX_CHARS;
    const minChars = parseInt(dom.minCharsPerLineInput.value) || config.DEFAULT_MIN_CHARS;

    // Captura o offset da linha atual ANTES de re-segmentar
    const currentLine = state.textLines[Math.min(state.currentIndex, state.textLines.length - 1)];
    const currentOffset = currentLine?.startOffset;

    if (state.isPlaying) togglePlayPause();

    state.textLines = processTextIntoLines(state.rawText, maxChars, minChars);

    if (state.textLines.length === 0) {
        dom.chatArea.innerHTML = '<div style="color: red;">No text generated with current settings.</div>';
        dom.playPauseButton.disabled = true;
        updateProgressUI();
        return;
    }

    if (typeof currentOffset === 'number') {
        state.currentIndex = findLineIndexByOffset(state.textLines, currentOffset);
    } else {
        const progress = state.currentIndex / Math.max(1, state.textLines.length);
        state.currentIndex = Math.floor(progress * state.textLines.length);
        if (state.currentIndex >= state.textLines.length) {
            state.currentIndex = Math.max(0, state.textLines.length - 1);
        }
    }

    dom.chatArea.innerHTML = '';
    resetRenderState();

    const current = state.textLines[state.currentIndex];
    const preview = current.text.length > 100 ? current.text.substring(0, 100) + '...' : current.text;

    const notice = document.createElement('div');
    notice.className = 'jump-notice';
    notice.innerHTML =
        `Settings updated. Re-segmented into <strong>${state.textLines.length}</strong> lines.<br>` +
        `Currently at line <strong>${state.currentIndex}</strong>.<br>` +
        `Press <strong>Play</strong> to continue.` +
        `<em>Preview: ${escapeHtml(preview)}</em>`;

    dom.chatArea.appendChild(notice);

    updateProgressUI();
    saveCurrentProgress();
    clearSearchResults();
    dom.searchBar.value = '';
}


renderHistory(historyHost, openBook)
    .then(listBooks)
    .then((books) => { if (books.length) openBook(books[0].file); })
    .catch((e) => console.error('History failed:', e));