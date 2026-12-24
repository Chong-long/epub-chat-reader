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

    const paragraphs = normalized.split('\n').filter(p => p.length > 0);
    const lines = [];
    const punctuationRegex = /[.,;:!?]/;

    for (const paragraph of paragraphs) {
        // Parágrafo curto → uma única mensagem, é uma fala completa.
        if (paragraph.length <= maxChars) {
            lines.push({ text: paragraph, isContinuation: false });
            continue;
        }

        // Parágrafo longo → divide internamente.
        let remaining = paragraph;
        let isFirst = true;

        while (remaining.length > 0) {
            if (remaining.length <= maxChars) {
                lines.push({ text: remaining, isContinuation: !isFirst });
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

            const line = remaining.substring(0, breakIndex).trim();
            if (line.length > 0) {
                lines.push({ text: line, isContinuation: !isFirst });
            }
            remaining = remaining.substring(breakIndex).trim();
            isFirst = false;
        }
    }

    return lines;
}