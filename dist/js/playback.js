import { config } from './config.js';
import { dom } from './dom.js';
import { state } from './state.js';
import { appendLineToChat } from './chat-renderer.js';
import { saveCurrentProgress, scheduleSaveProgress } from './progress.js';
import { updateProgressUI } from './progress-ui.js';

/**
 * Calcula o tempo que a linha deve permanecer na tela.
 *
 * Fórmula:
 *   delay_ms = (lineLength / maxChars) * intervalSeconds * 1000
 *
 * Interpretação: a velocidade de leitura fica CONSTANTE, definida por
 * (maxChars / intervalSeconds) caracteres por segundo. Uma linha cheia
 * (len = maxChars) espera exatamente `intervalSeconds`; uma linha com
 * metade do tamanho espera metade do tempo, e assim por diante.
 *
 * Exemplos com max=150 e interval=8s:
 *   - linha de 150 chars → 8000 ms
 *   - linha de  75 chars → 4000 ms
 *   - linha de  56 chars → ~2987 ms
 *
 * Os valores são LIDOS DOS INPUTS a cada chamada, então alterar
 * `interval` ou `maxChars` durante a reprodução afeta a partir da
 * próxima linha agendada.
 *
 * `MIN_LINE_DELAY_MS` evita que a última linha do livro (que pode ser
 * bem curtinha) pisque na tela.
 *
 * @param {number} lineLength
 * @returns {number} delay em milissegundos
 */
export function getLineDelayMs(lineLength) {
    const maxChars = Math.max(
        1,
        parseInt(dom.maxCharsPerLineInput.value) || config.DEFAULT_MAX_CHARS
    );
    const intervalSec = Math.max(
        0.1,
        parseFloat(dom.intervalSecondsInput.value) || config.DEFAULT_INTERVAL_SEC
    );

    const proportionalMs = (lineLength / maxChars) * intervalSec * 1000;
    return Math.max(config.MIN_LINE_DELAY_MS, proportionalMs);
}

/**
 * Alterna entre play e pause.
 * Se estiver pausado e houver texto, começa a tocar; se estiver
 * tocando, cancela o timeout pendente.
 */
export function togglePlayPause() {
    if (state.textLines.length === 0) return;

    state.isPlaying = !state.isPlaying;
    dom.playPauseButton.textContent = state.isPlaying ? 'Pause' : 'Play';

    if (state.isPlaying) {
        // Remove o aviso de "jumped to line" que aparece após busca.
        const preview = dom.chatArea.querySelector('.jump-notice');
        if (preview) preview.remove();

        startPlayback();
    } else {
        clearTimeout(state.timeoutId);
        state.timeoutId = null;
        saveCurrentProgress();
    }
}

/**
 * Loop principal de reprodução — usa setTimeout RECURSIVO (não
 * setInterval), porque cada linha tem um delay diferente.
 *
 * Fluxo:
 *   1. Se acabou o texto, desliga o botão.
 *   2. Pega a linha atual, renderiza, avança o índice.
 *   3. Se ainda há linhas, agenda a próxima com base no TAMANHO DA
 *      LINHA QUE ACABOU DE SER EXIBIDA (não da próxima).
 *
 * Por que "da linha exibida" e não da próxima?
 * Porque o tempo de espera representa "quanto tempo o leitor precisa
 * para ler o que está vendo". Faz sentido semântico e evita ter que
 * olhar adiante no array.
 */
function startPlayback() {
    if (!state.isPlaying) return;

    if (state.currentIndex >= state.textLines.length) {
        state.isPlaying = false;
        dom.playPauseButton.textContent = 'Play';
        return;
    }

    const line = state.textLines[state.currentIndex];
    state.currentIndex++;

    appendLineToChat(line);
    appendLineToChat(line);
    updateProgressUI();
    scheduleSaveProgress();

    if (state.currentIndex < state.textLines.length) {
        const delay = getLineDelayMs(line.text.length);
        state.timeoutId = setTimeout(startPlayback, delay);
    } else {
        state.isPlaying = false;
        dom.playPauseButton.textContent = 'Play';
        updateProgressUI();
        saveCurrentProgress();
    }
}
