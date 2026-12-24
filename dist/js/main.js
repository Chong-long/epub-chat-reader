/**
 * Entry point — o único arquivo que "sabe de tudo".
 */
import { config } from './config.js';
import { dom } from './dom.js';
import { state, resetState } from './state.js';
import { loadEpubText } from './epub-loader.js';
import { processTextIntoLines } from './text-processor.js';
import { performSearch, clearSearchResults } from './search.js';
import { togglePlayPause } from './playback.js';
import { initThemeControls } from './theme-editor.js';
import { escapeHtml } from './utils.js';
import { resetRenderState } from './chat-renderer.js';

// ============================================================
// Tema — aplicado antes de qualquer outra coisa
// ============================================================
try {
    initThemeControls();
} catch (error) {
    console.error('Theme system failed to initialize:', error);
}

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

// ============================================================
// Fluxo de carregamento do EPUB
// ============================================================

async function handleFileChange(event) {
    const file = event.target.files[0];
    if (!file || !file.name.endsWith('.epub')) {
        alert('Please select a valid EPUB file.');
        return;
    }

    // Limpa qualquer reprodução em andamento do livro anterior.
    resetState();

    dom.playPauseButton.disabled = true;
    dom.playPauseButton.textContent = 'Loading...';
    dom.chatArea.innerHTML = '<div style="color: gray;">Loading book, please wait...</div>';
    dom.searchBar.value = '';
    clearSearchResults();

    try {
        const { book, text } = await loadEpubText(file);
        state.book = book;
        state.rawText = text; // Salva o texto bruto

        state.textLines = processTextIntoLines(
            state.rawText,
            parseInt(dom.maxCharsPerLineInput.value) || config.DEFAULT_MAX_CHARS,
            parseInt(dom.minCharsPerLineInput.value) || config.DEFAULT_MIN_CHARS
        );

        dom.chatArea.innerHTML = '';
        resetRenderState();
        state.currentIndex = 0;

        if (state.textLines.length === 0) {
            dom.chatArea.innerHTML = '<div style="color: red;">No text found in this EPUB.</div>';
            dom.playPauseButton.disabled = true;
            dom.playPauseButton.textContent = 'Play';
            return;
        }

        dom.playPauseButton.disabled = false;
        dom.playPauseButton.textContent = 'Play';
    } catch (error) {
        console.error(error);
        dom.chatArea.innerHTML = '<div style="color: red;">Error loading EPUB. Check console.</div>';
        dom.playPauseButton.textContent = 'Play';
    }
} // <-- FIM DA FUNÇÃO handleFileChange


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
    // Se não houver livro carregado, não faz nada
    if (!state.rawText || state.textLines.length === 0) return;

    const maxChars = parseInt(dom.maxCharsPerLineInput.value) || config.DEFAULT_MAX_CHARS;
    const minChars = parseInt(dom.minCharsPerLineInput.value) || config.DEFAULT_MIN_CHARS;

    // Salva a porcentagem de progresso atual
    const progress = state.currentIndex / state.textLines.length;

    // Pausa a reprodução se estiver tocando
    if (state.isPlaying) {
        togglePlayPause();
    }

    // Reprocessa o texto
    state.textLines = processTextIntoLines(state.rawText, maxChars, minChars);

    if (state.textLines.length === 0) {
        dom.chatArea.innerHTML = '<div style="color: red;">No text generated with current settings.</div>';
        dom.playPauseButton.disabled = true;
        return;
    }

    // Tenta restaurar a posição proporcional
    state.currentIndex = Math.floor(progress * state.textLines.length);
    if (state.currentIndex >= state.textLines.length) {
        state.currentIndex = Math.max(0, state.textLines.length - 1);
    }

    // Limpa a tela e gera o aviso de preview
    dom.chatArea.innerHTML = '';
    resetRenderState();

    const currentLine = state.textLines[state.currentIndex];
    const preview = currentLine.text.length > 100
        ? currentLine.text.substring(0, 100) + '...'
        : currentLine.text;

    const notice = document.createElement('div');
    notice.className = 'jump-notice';
    notice.innerHTML =
        `Settings updated. Re-segmented into <strong>${state.textLines.length}</strong> lines.<br>` +
        `Currently at line <strong>${state.currentIndex}</strong>.<br>` +
        `Press <strong>Play</strong> to continue.` +
        `<em>Preview: ${escapeHtml(preview)}</em>`;

    dom.chatArea.appendChild(notice);

    // Limpa os resultados da busca antigos, pois os índices mudaram completamente
    clearSearchResults();
    dom.searchBar.value = '';
}