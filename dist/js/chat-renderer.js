import { config } from './config.js';
import { dom } from './dom.js';
import { escapeHtml } from './utils.js';
import { getTwitchColors } from './themes.js';

let lastParagraphColor = null;

/**
 * Reseta o estado de renderização (cor do parágrafo atual).
 * Chamar ao carregar novo livro / jump / reprocessar, para não
 * reaproveitar a cor de um parágrafo de outro contexto.
 */
export function resetRenderState() {
    lastParagraphColor = null;
}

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
 * @param {{ text: string, isContinuation: boolean }} lineObj
 * @returns {string} HTML seguro
 */
export function buildChatLineHtml(lineObj) {
    const line = lineObj.text;

    if (!dom.colorFirstWordCheckbox.checked) {
        return escapeHtml(line);
    }

    const words = line.split(' ');
    const coloredCount = getColoredWordCount(words);
    const coloredText = words.slice(0, coloredCount).join(' ');
    const restText = words.slice(coloredCount).join(' ');

    let color;
    if (lineObj.isContinuation && lastParagraphColor) {
        color = lastParagraphColor;
    } else {
        color = getRandomTwitchColor();
        lastParagraphColor = color;
    }

    let html = `<span class="first-word" style="color: ${color}">${escapeHtml(coloredText)}</span>`;
    if (restText) html += ' ' + escapeHtml(restText);
    return html;
}

/**
 * @param {{ text: string, isContinuation: boolean }} lineObj
 */
export function appendLineToChat(lineObj) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    if (lineObj.isContinuation) messageDiv.classList.add('chat-message--continuation');
    messageDiv.innerHTML = buildChatLineHtml(lineObj);
    dom.chatArea.appendChild(messageDiv);
    dom.chatArea.scrollTop = dom.chatArea.scrollHeight;
}