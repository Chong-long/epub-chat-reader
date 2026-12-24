/**
 * Histórico de livros abertos.
 *
 * Guarda o próprio arquivo EPUB no IndexedDB, porque o app não consegue
 * reabrir sozinho um arquivo escolhido pelo <input type="file">.
 * A posição de leitura continua em progress-store.js.
 */
const DB_NAME = 'epub-chat-reader.library';
const STORE = 'books';

function openDb() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function run(mode, action) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = action(tx.objectStore(STORE));
        tx.oncomplete = () => { db.close(); resolve(req.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    });
}

/**
 * Guarda os BYTES do livro, e não o objeto File: no WebKitGTK (Tauri no
 * Linux), um File lido do IndexedDB e regravado pode ficar ilegível.
 */
export async function saveBook(id, file, title) {
    const data = await file.arrayBuffer();
    return run('readwrite', (s) =>
        s.put({ id, data, name: file.name, title: title || file.name, lastOpened: Date.now() }));
}

/** Mais recente primeiro. Registros do formato antigo (sem bytes) são ignorados. */
export async function listBooks() {
    const books = await run('readonly', (s) => s.getAll());
    return books
        .filter((b) => b.data)
        .sort((a, b) => b.lastOpened - a.lastOpened)
        .map((b) => ({ ...b, file: new File([b.data], b.name) }));
}

export function removeBook(id) {
    return run('readwrite', (s) => s.delete(id));
}

export async function renderHistory(host, onOpen) {
    const books = await listBooks();
    host.innerHTML = '';

    for (const book of books) {
        const row = document.createElement('div');
        row.className = 'history-item';

        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'btn-secondary history-open';
        open.textContent = book.title;
        open.addEventListener('click', () => onOpen(book.file));

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'btn-secondary';
        remove.textContent = '×';
        remove.title = 'Remove from history';
        remove.addEventListener('click', async () => {
            await removeBook(book.id);
            await renderHistory(host, onOpen);
        });

        row.append(open, remove);
        host.appendChild(row);
    }
}