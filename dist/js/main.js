/**
 * Entry point — o único arquivo que "sabe de tudo".
 *
 * Responsabilidades:
 *   - Importar os módulos que oferecem comportamentos.
 *   - Conectar eventos do DOM aos comportamentos.
 *   - Orquestrar o fluxo "carregar EPUB → segmentar → habilitar Play".
 *
 * Regra de ouro: NENHUMA lógica de negócio fica aqui. Se este arquivo
 * começar a crescer, é sinal de que algo merece virar módulo.
 */
import { config } from './config.js';
import { dom } from './dom.js';
import { state, resetState } from './state.js';
import { loadEpubText } from './epub-loader.js';
import { processTextIntoLines } from './text-processor.js';
import { performSearch, clearSearchResults } from './search.js';
import { togglePlayPause } from './playback.js';

// ============================================================
// Wiring de eventos
// ============================================================

dom.epubFileInput.addEventListener('change', handleFileChange);
dom.playPauseButton.addEventListener('click', togglePlayPause);
dom.themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
});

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

/**
 * Handler do <input type="file">.
 *
 * Fluxo completo:
 *   1. Valida a extensão do arquivo.
 *   2. Reseta o estado (para matar timeouts de um livro anterior).
 *   3. Carrega + extrai texto do EPUB.
 *   4. Segmenta em linhas com min/max atuais.
 *   5. Habilita o botão Play (ou mostra erro).
 */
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

        state.textLines = processTextIntoLines(
            text,
            parseInt(dom.maxCharsPerLineInput.value),
                                               parseInt(dom.minCharsPerLineInput.value)
        );

        dom.chatArea.innerHTML = '';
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
}
