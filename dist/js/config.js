/**
 * Constantes centralizadas do aplicativo.
 *
 * A ideia é que qualquer "número mágico" que controla comportamento
 * fique aqui, e não espalhado pelo código. Se você quiser afinar o
 * leitor, este é o único arquivo que precisa abrir.
 */
export const config = {
    // ===== Coloração da primeira palavra =====
    // Se a 1ª palavra tiver ATÉ este tamanho, colore a 2ª também.
    COLOR_FIRST_WORD_MAX_LEN: 5,
    // Se a 2ª palavra tiver ATÉ este tamanho, colore a 3ª também.
    COLOR_SECOND_WORD_MAX_LEN: 2,

    // ===== Timing adaptativo =====
    // Piso de segurança: nenhuma linha fica menos que isso na tela,
    // mesmo se for muito curta (ex.: última linha do livro).
    MIN_LINE_DELAY_MS: 500,

    // ===== Busca =====
    SEARCH_MAX_RESULTS: 50,
    SEARCH_MIN_KEYWORD_LEN: 2,
    SEARCH_DEBOUNCE_MS: 300,

    // ===== Defaults dos inputs (usados como fallback se o input
    // estiver vazio ou inválido) =====
    DEFAULT_MAX_CHARS: 150,
    DEFAULT_MIN_CHARS: 40,
    DEFAULT_INTERVAL_SEC: 8,

    // ===== Paleta Twitch para colorir a "primeira palavra" =====
    TWITCH_COLORS: [
        '#FF0000', '#0000FF', '#00FF00', '#B22222', '#FF7F50',
        '#9ACD32', '#FF4500', '#2E8B57', '#DAA520', '#D2691E',
        '#5F9EA0', '#1E90FF', '#FF69B4', '#8A2BE2', '#00FF7F'
    ]
};
