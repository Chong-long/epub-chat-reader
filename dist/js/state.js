/**
 * Estado mutável compartilhado entre módulos.
 *
 * Por que um objeto mutável exportado?
 *   - Módulos ES têm bindings "live" para exports, mas mutações no objeto
 *     em si (state.textLines = [...]) NÃO são rastreadas se você exportar
 *     um `let`. Exportar um `const` objeto e mutar suas propriedades é a
 *     forma mais simples de compartilhar estado entre módulos sem um
 *     framework reativo.
 *   - Se algum dia migrar para algo maior (Redux-like), é fácil trocar.
 */
export const state = {
    /** Identificador estável do livro atual (para persistência) */
    bookId: null,

    /** @type {string[]} linhas segmentadas do livro */
    textLines: [],

    /** Índice da PRÓXIMA linha a ser exibida */
    currentIndex: 0,

    /** ID do setTimeout agendado para a próxima linha (null se pausado) */
    timeoutId: null,

    /** true enquanto estiver tocando */
    isPlaying: false,

    /** Instância do book do epub.js (útil se formos adicionar TOC/navegação) */
    book: null,

    /** Timer do debounce da busca */
    searchDebounceTimer: null,

    /** @type {string} Texto bruto extraído do EPUB antes da segmentação */
    rawText: '',

    /** Timer do debounce dos inputs de tamanho de linha */
    settingsDebounceTimer: null
};

/**
 * Reseta o estado para os valores iniciais.
 * Chamado ao carregar um novo EPUB, para evitar que sobrem timeouts
 * do livro anterior continuem disparando.
 */
export function resetState() {
    if (state.timeoutId) clearTimeout(state.timeoutId);
    state.textLines = [];
    state.currentIndex = 0;
    state.timeoutId = null;
    state.isPlaying = false;
    state.book = null;
    state.rawText = '';
    state.bookId = null;
    // searchDebounceTimer preservado
}
