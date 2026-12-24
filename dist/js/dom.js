/**
 * Cache único de todos os elementos do DOM usados pelo app.
 *
 * Por que centralizar?
 *   - Evita `getElementById` espalhado por vários módulos.
 *   - Se um id mudar no HTML, você altera em um lugar só.
 *   - Fica explícito quais elementos o app depende.
 *
 * Este módulo roda no momento do import (main.js é carregado no final
 * do <body>), então os elementos já existem.
 */
export const dom = {
    epubFileInput: document.getElementById('epubFileInput'),
    searchBar: document.getElementById('searchBar'),
    searchResultsDiv: document.getElementById('searchResults'),
    playPauseButton: document.getElementById('playPauseButton'),
    maxCharsPerLineInput: document.getElementById('maxCharsPerLine'),
    minCharsPerLineInput: document.getElementById('minCharsPerLine'),
    intervalSecondsInput: document.getElementById('intervalSeconds'),
    colorFirstWordCheckbox: document.getElementById('colorFirstWordCheckbox'),
    chatArea: document.getElementById('chatArea'),

    // Tema
    themeSelect: document.getElementById('themeSelect'),
    customizeThemeButton: document.getElementById('customizeThemeButton'),

    // Progresso / paginação
    pageInfo: document.getElementById('pageInfo'),
    percentInfo: document.getElementById('percentInfo'),
    pageInput: document.getElementById('pageInput'),
    progressBar: document.getElementById('progressBar'),
    viewTextButton: document.getElementById('viewTextButton'),
};