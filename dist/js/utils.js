import { config } from './config.js';

/**
 * Escapa caracteres HTML para evitar injeção (XSS) ao interpolar
 * texto do EPUB no `innerHTML`.
 *
 * Estratégia: cria um elemento "sacrifício", joga o texto como
 * textContent (que o navegador escapa automaticamente) e lê de volta
 * o innerHTML resultante.
 */
export function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Escapa os caracteres especiais de regex.
 * Necessário porque o snippet da busca injeta o termo buscado dentro
 * de um `new RegExp(...)`, e coisas como `.` ou `(` teriam significado
 * especial e quebrariam o highlight.
 */
export function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Retorna uma cor aleatória da paleta Twitch.
 * Chamada uma vez por linha renderizada, então cada mensagem do chat
 * ganha uma "personalidade" visual própria.
 */
export function getRandomTwitchColor() {
    const colors = config.TWITCH_COLORS;
    return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Extrai um trecho de contexto ao redor da primeira ocorrência de
 * `keyword` em `line`, com highlight seguro.
 *
 * Passos:
 *   1. Localiza o índice da keyword (case-insensitive).
 *   2. Recorta [idx - context, idx + keyword + context] e adiciona
 *      reticências se truncou nas pontas.
 *   3. Escapa HTML ANTES de aplicar o regex de highlight — assim
 *      evitamos que caracteres especiais do texto interfiram e
 *      evitamos injeção.
 *
 * @param {string} line       - linha completa
 * @param {string} keyword    - termo buscado
 * @param {number} contextChars - chars de contexto de cada lado
 * @returns {string} HTML seguro com `<mark>` ao redor do match
 */
export function getSnippet(line, keyword, contextChars = 40) {
    const idx = line.toLowerCase().indexOf(keyword.toLowerCase());
    if (idx === -1) return escapeHtml(line.substring(0, 100));

    const start = Math.max(0, idx - contextChars);
    const end = Math.min(line.length, idx + keyword.length + contextChars);

    let snippet = line.substring(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < line.length) snippet = snippet + '...';

    const escaped = escapeHtml(snippet);
    const safeKeyword = escapeRegex(escapeHtml(keyword));
    const regex = new RegExp(`(${safeKeyword})`, 'gi');
    return escaped.replace(regex, '<mark>$1</mark>');
}
