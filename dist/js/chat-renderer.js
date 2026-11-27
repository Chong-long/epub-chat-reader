import { config } from './config.js';
import { dom } from './dom.js';
import { escapeHtml, getRandomTwitchColor } from './utils.js';

/**
 * Decide QUANTAS palavras iniciais devem receber a cor da "primeira
 * palavra". Regras pensadas para não deixar palavras curtinhas tipo
 * "I" ou "A" sozinhas com uma cor berrante.
 *
 * Árvore de decisão:
 *
 *   só 1 palavra?  ──────────────────────► colore 1
 *   |
 *   1ª palavra longa (> COLOR_FIRST_WORD_MAX_LEN)? ─► colore 1
 *   |
 *   2ª palavra curta (<= COLOR_SECOND_WORD_MAX_LEN)? ─► colore 3
 *   |
 *   senão ───────────────────────────────► colore 2
 *
 * @param {string[]} words
 * @returns {number} 1, 2 ou 3
 */
function getColoredWordCount(words) {
    if (words.length <= 1) return words.length;

    if (words[0].length > config.COLOR_FIRST_WORD_MAX_LEN) return 1;

    if (words[1].length <= config.COLOR_SECOND_WORD_MAX_LEN) {
        return Math.min(3, words.length);
    }
    return 2;
}

/**
 * Converte uma linha de texto em HTML de chat.
 *
 * Se `colorFirstWordCheckbox` estiver desmarcado, retorna apenas o
 * texto escapado. Se estiver marcado, envolve as N primeiras palavras
 * (conforme getColoredWordCount) num <span class="first-word"> com
 * cor aleatória.
 *
 * Nota sobre segurança: usamos escapeHtml em TODAS as partes que vêm
 * do EPUB — o texto NÃO é confiável.
 *
 * @param {string} line
 * @returns {string} HTML seguro
 */
export function buildChatLineHtml(line) {
    if (!dom.colorFirstWordCheckbox.checked) {
        return escapeHtml(line);
    }

    const words = line.split(' ');
    const coloredCount = getColoredWordCount(words);
    const coloredText = words.slice(0, coloredCount).join(' ');
    const restText = words.slice(coloredCount).join(' ');
    const randomColor = getRandomTwitchColor();

    let html = `<span class="first-word" style="color: ${randomColor}">${escapeHtml(coloredText)}</span>`;
    if (restText) html += ' ' + escapeHtml(restText);
    return html;
}

/**
 * Adiciona uma linha ao chat (renderizada) e rola para o final.
 * Usa appendChild em vez de concatenar innerHTML, o que evita o
 * "flicker" que acontece quando re-renderizamos tudo.
 *
 * @param {string} line
 */
export function appendLineToChat(line) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    messageDiv.innerHTML = buildChatLineHtml(line);
    dom.chatArea.appendChild(messageDiv);
    dom.chatArea.scrollTop = dom.chatArea.scrollHeight;
}
