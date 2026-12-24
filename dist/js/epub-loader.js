/**
 * Carregamento do EPUB e extração do texto puro.
 *
 * Depende do global `window.ePub` (carregado via CDN no index.html).
 */

/**
 * Carrega o EPUB a partir de um File object, aguarda estar pronto e
 * extrai o texto concatenado de todos os spine items (ordem de leitura).
 *
 * @param {File} file
 * @returns {Promise<{ book: object, text: string }>}
 */
export async function loadEpubText(file) {
    const ePub = window.ePub;
    const book = ePub(file);
    await book.ready;

    const text = await extractTextFromBook(book);
    return { book, text };
}

/**
 * Identificador estável do livro, usado para persistir progresso.
 * Preferência: identifier do EPUB → title+creator → nome+size do arquivo.
 */
export function getBookId(book, file) {
    const meta = book?.packaging?.metadata || {};
    if (meta.identifier) return `id:${meta.identifier}`;
    const title = meta.title || '';
    const creator = meta.creator || '';
    if (title || creator) return `meta:${title}|${creator}`;
    return `file:${file?.name || 'unknown'}:${file?.size || 0}`;
}


const BLOCK_TAGS = new Set([
    'P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'BLOCKQUOTE', 'TR', 'TD', 'TH', 'SECTION', 'ARTICLE',
    'HEADER', 'FOOTER', 'FIGURE', 'FIGCAPTION', 'DT', 'DD',
    'HR', 'TABLE', 'ASIDE', 'MAIN', 'NAV', 'UL', 'OL', 'DL',
]);

/**
 * Extrai texto preservando fronteiras de parágrafo.
 *
 * textContent puro cola tudo ("<p>A</p><p>B</p>" → "AB").
 * Aqui percorremos a árvore e inserimos "\n\n" em cada fronteira
 * de bloco. Whitespace dentro de nós de texto é colapsado para
 * espaço (formatação do HTML-fonte não é quebra semântica).
 */
function extractTextWithParagraphs(root) {
    let out = '';

    function walk(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            out += node.nodeValue.replace(/\s+/g, ' ');
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const tag = (node.localName || node.tagName || '').toUpperCase();
        if (tag === 'SCRIPT' || tag === 'STYLE') return;

        if (tag === 'BR') {
            out += '\n\n';
            return;
        }

        if (tag === 'PRE') {
            out += '\n\n' + node.textContent + '\n\n';
            return;
        }

        const isBlock = BLOCK_TAGS.has(tag);
        if (isBlock) out += '\n\n';
        for (const child of node.childNodes) walk(child);
        if (isBlock) out += '\n\n';
    }

    walk(root);
    return out;
}

async function extractTextFromBook(book) {
    let fullText = '';
    const spineItems = book.spine.spineItems;

    for (let i = 0; i < spineItems.length; i++) {
        const item = spineItems[i];
        await item.load(book.load.bind(book));
        if (item.document && item.document.body) {
            fullText += extractTextWithParagraphs(item.document.body) + '\n\n';
        }
        item.unload();
    }

    return fullText;
}
