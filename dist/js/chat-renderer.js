import { config } from './config.js';
import { dom } from './dom.js';
import { escapeHtml } from './utils.js';
import { getTwitchColors } from './themes.js';

/**
 * Sorteia uma cor da paleta do tema ATIVO.
 *
 * Precisa ser chamada dentro do render (não cacheada no topo), porque
 * o usuário pode trocar de tema ou editar a paleta pelo modal de
 * customização enquanto o chat está rodando — e cada nova linha deve
 * sair já com as cores novas.
 */
function getRandomTwitchColor() {
    const palette = getTwitchColors();
    return palette[Math.floor(Math.random() * palette.length)];
}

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