/**
 * Segmentação do texto bruto em "linhas de chat".
 *
 * Esta é a função mais complexa do projeto — leia os comentários com
 * calma. A ideia: pegar um textão contínuo e cortá-lo em pedaços
 * que:
 *   - Não passem de `maxChars` (senão vira parede de texto).
 *   - Não fiquem abaixo de `minChars` (senão viram linhas soltas tipo
 *     "1." ou "Yes." que parecem quebradas no chat).
 *   - Prefiram cortar em pontuação ou, na falta dela, em espaço.
 */
export function processTextIntoLines(text, maxChars, minChars) {
    // ===== Sanidade dos parâmetros =====
    if (!Number.isFinite(maxChars) || maxChars < 1) maxChars = 150;
    if (!Number.isFinite(minChars) || minChars < 0) minChars = 0;

    // Se o mínimo for >= máximo, o algoritmo não consegue satisfazer
    // as duas restrições ao mesmo tempo. Ajustamos para meio-termo.
    if (minChars >= maxChars) minChars = Math.max(0, Math.floor(maxChars / 2));

    // ===== Normalização inicial =====
    // Colapsa qualquer sequência de espaços/tabs/quebras em um único
    // espaço. Isso simplifica toda a lógica abaixo (só existe ' ').
    let remainingText = text.replace(/\s+/g, ' ').trim();

    const lines = [];
    const punctuationRegex = /[.,;:!?]/;

    // ===== Loop principal: consome o texto de trás pra frente =====
    while (remainingText.length > 0) {
        // Caso trivial: o que sobrou cabe inteiro numa linha.
        // (A última linha do livro pode ficar menor que minChars —
        // isso é normal e desejável, nada a fazer.)
        if (remainingText.length <= maxChars) {
            lines.push(remainingText);
            break;
        }

        let breakIndex = -1;

        // ----------------------------------------------------------
        // PASSO 1 — tentar quebrar em pontuação
        // ----------------------------------------------------------
        // Começamos a varredura em `minChars - 1` para garantir que
        // qualquer linha que termine em pontuação tenha pelo menos
        // `minChars` caracteres. É isso que impede a criação de
        // linhas como "1." sozinhas.
        //
        // Exigimos que o caractere seguinte à pontuação seja espaço,
        // para não quebrar no meio de coisas como "3.14" ou "e.g.".
        for (let i = Math.max(0, minChars - 1); i < maxChars; i++) {
            if (punctuationRegex.test(remainingText[i]) && remainingText[i + 1] === ' ') {
                breakIndex = i + 1;
                break;
            }
        }

        // ----------------------------------------------------------
        // PASSO 2 — fallback: quebrar no último espaço dentro do limite
        // ----------------------------------------------------------
        // Se não achamos pontuação aceitável, cortamos no último espaço
        // antes de maxChars (respeita fronteira de palavra).
        // Se não houver NENHUM espaço (uma "palavra" enorme tipo um
        // link), cortamos no "seco" em maxChars — não tem alternativa.
        if (breakIndex === -1) {
            const lastSpace = remainingText.lastIndexOf(' ', maxChars);
            breakIndex = lastSpace > 0 ? lastSpace : maxChars;
        }

        const line = remainingText.substring(0, breakIndex).trim();
        if (line.length > 0) lines.push(line);
        remainingText = remainingText.substring(breakIndex).trim();
    }

    return lines;
}
