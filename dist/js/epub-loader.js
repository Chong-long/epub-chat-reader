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
 * Percorre o `spine` (a "espinha" do livro — capítulos em ordem de
 * leitura) e concatena o `textContent` de cada documento.
 *
 * Detalhes importantes:
 *   - `item.load()` faz o epub.js parsear o XHTML do capítulo.
 *   - `item.unload()` libera a memória; sem isso, livros grandes
 *     acumulam documentos DOM não usados.
 *   - O "\n" no final de cada capítulo evita que a última frase de um
 *     capítulo se cole na primeira do próximo (importante porque
 *     depois normalizamos espaços em branco).
 *
 * @param {object} book - instância do epub.js
 * @returns {Promise<string>}
 */
async function extractTextFromBook(book) {
    let fullText = '';
    const spineItems = book.spine.spineItems;

    for (let i = 0; i < spineItems.length; i++) {
        const item = spineItems[i];
        await item.load(book.load.bind(book));
        if (item.document && item.document.body) {
            fullText += item.document.body.textContent + '\n';
        }
        item.unload();
    }

    return fullText;
}
