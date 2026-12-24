export function processTextIntoLines(text, maxChars, minChars) {
    if (!Number.isFinite(maxChars) || maxChars < 1) maxChars = 150;
    if (!Number.isFinite(minChars) || minChars < 0) minChars = 0;
    if (minChars >= maxChars) minChars = Math.max(0, Math.floor(maxChars / 2));

    const normalized = text
        .replace(/[ \t]+/g, ' ')
        .replace(/ *\n */g, '\n')
        .replace(/\n{2,}/g, '\n')
        .trim();

    if (!normalized) return [];

    const lines = [];
    const punctuationRegex = /[.,;:!?]/;

    // Itera parágrafos mantendo o offset de cada um dentro de `normalized`.
    let paragraphStart = 0;
    const rawParagraphs = normalized.split('\n');

    for (let p = 0; p < rawParagraphs.length; p++) {
        const paragraph = rawParagraphs[p];
        if (paragraph.length === 0) {
            paragraphStart += 1; // o '\n' que separava
            continue;
        }

        if (paragraph.length <= maxChars) {
            lines.push({
                text: paragraph,
                isContinuation: false,
                startOffset: paragraphStart,
            });
            paragraphStart += paragraph.length + 1;
            continue;
        }

        // Parágrafo longo: segmenta internamente.
        let remaining = paragraph;
        let localCursor = 0;
        let isFirst = true;

        while (remaining.length > 0) {
            if (remaining.length <= maxChars) {
                lines.push({
                    text: remaining,
                    isContinuation: !isFirst,
                    startOffset: paragraphStart + localCursor,
                });
                break;
            }

            let breakIndex = -1;
            for (let i = Math.max(0, minChars - 1); i < maxChars; i++) {
                if (punctuationRegex.test(remaining[i]) && remaining[i + 1] === ' ') {
                    breakIndex = i + 1;
                    break;
                }
            }
            if (breakIndex === -1) {
                const lastSpace = remaining.lastIndexOf(' ', maxChars);
                breakIndex = lastSpace > 0 ? lastSpace : maxChars;
            }

            const rawLine = remaining.substring(0, breakIndex);
            const trimmedLine = rawLine.trim();
            if (trimmedLine.length > 0) {
                lines.push({
                    text: trimmedLine,
                    isContinuation: !isFirst,
                    startOffset: paragraphStart + localCursor,
                });
            }

            const afterBreak = remaining.substring(breakIndex);
            const leadingSpaces = afterBreak.length - afterBreak.trimStart().length;
            localCursor += breakIndex + leadingSpaces;
            remaining = afterBreak.trimStart();
            isFirst = false;
        }

        paragraphStart += paragraph.length + 1;
    }

    return lines;
}

/**
 * Acha o índice da linha cujo startOffset é o maior <= offset.
 * Usado para restaurar progresso após re-segmentação.
 */
export function findLineIndexByOffset(lines, offset) {
    if (!lines.length) return 0;
    let lo = 0, hi = lines.length - 1, ans = 0;
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (lines[mid].startOffset <= offset) {
            ans = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return ans;
}