import { config } from './config.js';
import { dom } from './dom.js';
import { state } from './state.js';
import { escapeHtml, getSnippet } from './utils.js';
import { togglePlayPause } from './playback.js';
import { resetRenderState } from './chat-renderer.js';
import { resetRenderState } from './chat-renderer.js';
import { updateProgressUI } from './progress-ui.js';
import { saveCurrentProgress } from './progress.js';

/**
 * Limpa visualmente a lista de resultados e a esconde.
 */
export function clearSearchResults() {
    dom.searchResultsDiv.innerHTML = '';
    dom.searchResultsDiv.classList.remove('has-results');
}

/**
 * Executa a busca na `state.textLines` com base no valor atual do
 * campo de busca. Chamada após o debounce (main.js) ou ao apertar
 * Enter.
 *
 * Estratégia:
 *   - Ignora buscas com menos de SEARCH_MIN_KEYWORD_LEN caracteres.
 *   - Para no primeiro SEARCH_MAX_RESULTS hits (evita renderizar
 *     milhares de linhas em livros grandes).
 *   - Cada resultado é clicável e chama jumpToLine(index).
 */
export function performSearch() {
    clearSearchResults();

    if (state.textLines.length === 0) {
        dom.searchResultsDiv.innerHTML = '<div class="search-hint">Load a book first.</div>';
        dom.searchResultsDiv.classList.add('has-results');
        return;
    }

    const keyword = dom.searchBar.value.trim();
    if (keyword.length < config.SEARCH_MIN_KEYWORD_LEN) return;

    const lowerKeyword = keyword.toLowerCase();
    const matches = [];

    for (let i = 0; i < state.textLines.length && matches.length < config.SEARCH_MAX_RESULTS; i++) {
        if (state.textLines[i].text.toLowerCase().includes(lowerKeyword)) {
            matches.push(i);
        }
    }

    if (matches.length === 0) {
        dom.searchResultsDiv.innerHTML =
            `<div class="search-hint">No matches for "${escapeHtml(keyword)}".</div>`;
        dom.searchResultsDiv.classList.add('has-results');
        return;
    }

    matches.forEach(index => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result';
        resultDiv.innerHTML =
            `<span class="search-line-num">L${index}</span> ${getSnippet(state.textLines[index].text, keyword)}`;
        resultDiv.addEventListener('click', () => jumpToLine(index));
        dom.searchResultsDiv.appendChild(resultDiv);
    });

    if (matches.length === config.SEARCH_MAX_RESULTS) {
        const moreHint = document.createElement('div');
        moreHint.className = 'search-hint';
        moreHint.textContent =
            `Showing first ${config.SEARCH_MAX_RESULTS} results. Refine your search for fewer matches.`;
        dom.searchResultsDiv.appendChild(moreHint);
    }

    dom.searchResultsDiv.classList.add('has-results');
}

/**
 * Salta para uma linha específica.
 *
 * Efeitos:
 *   1. Pausa a reprodução (se estiver tocando).
 *   2. Reposiciona o índice.
 *   3. Limpa o chat e mostra um aviso de "preview" com o trecho
 *      da linha de destino — para o usuário conferir se é o ponto
 *      certo antes de dar Play.
 *   4. Limpa a busca para deixar a UI pronta para o próximo uso.
 *
 * Observação: NÃO consome `state.currentIndex` (o preview é só
 * visual). Ao apertar Play, o usuário começa exatamente da linha
 * escolhida.
 *
 * @param {number} index
 */
export function jumpToLine(index) {
    if (state.isPlaying) togglePlayPause();

    state.currentIndex = index;
    dom.chatArea.innerHTML = '';
    resetRenderState();

    const preview = state.textLines[index].text.length > 100
        ? state.textLines[index].text.substring(0, 100) + '...'
        : state.textLines[index].text;

    const notice = document.createElement('div');
    notice.className = 'jump-notice';
    notice.innerHTML =
        `Jumped to line <strong>${index}</strong>. ` +
        `Press <strong>Play</strong> to read from here.` +
        `<em>Preview: ${escapeHtml(preview)}</em>`;
    dom.chatArea.appendChild(notice);

    clearSearchResults();
    dom.searchBar.value = '';
    updateProgressUI();
    saveCurrentProgress();
}
