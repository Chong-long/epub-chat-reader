import { config } from './config.js';
import { dom } from './dom.js';
import { state } from './state.js';
import { jumpToLine } from './search.js';

let overlay = null;

export function initTextViewer() {
    dom.viewTextButton.addEventListener('click', openTextViewer);
}

function openTextViewer() {
    if (state.textLines.length === 0) return;
    buildOverlay();
    renderParagraphs();
    overlay.classList.add('is-open');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
        const current = overlay.querySelector('.text-paragraph.is-current');
        if (current) current.scrollIntoView({ block: 'center' });
    });
}

function closeTextViewer() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
}

function buildOverlay() {
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal text-viewer-modal" role="dialog" aria-modal="true" aria-labelledby="textViewerTitle">
      <header class="modal-header">
        <h2 id="textViewerTitle">Book text</h2>
        <button type="button" class="modal-close" aria-label="Close">&times;</button>
      </header>
      <div class="modal-body">
        <div id="textViewerBody" class="text-viewer-body"></div>
      </div>
      <footer class="modal-footer">
        <button type="button" id="textViewerClose" class="btn-secondary">Close</button>
      </footer>
    </div>`;

    document.body.appendChild(overlay);

    overlay.querySelector('.modal-close').addEventListener('click', closeTextViewer);
    overlay.querySelector('#textViewerClose').addEventListener('click', closeTextViewer);
    overlay.addEventListener('mousedown', (e) => {
        if (e.target === overlay) closeTextViewer();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
            closeTextViewer();
        }
    });
}

/** Agrupa linhas de chat em parágrafos (linhas com isContinuation=false iniciam um). */
function buildParagraphs() {
    const lines = state.textLines;
    const paragraphs = [];
    let current = null;

    for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        if (!l.isContinuation || !current) {
            current = { startIndex: i, parts: [l.text] };
            paragraphs.push(current);
        } else {
            current.parts.push(l.text);
        }
    }
    return paragraphs;
}

function renderParagraphs() {
    const host = overlay.querySelector('#textViewerBody');
    host.innerHTML = '';

    const paragraphs = buildParagraphs();
    const linesPerPage = config.LINES_PER_PAGE;
    let lastPage = 0;

    for (let pi = 0; pi < paragraphs.length; pi++) {
        const p = paragraphs[pi];

        const page = Math.floor(p.startIndex / linesPerPage) + 1;
        if (page !== lastPage) {
            const divider = document.createElement('div');
            divider.className = 'text-page-divider';
            divider.textContent = `Page ${page}`;
            host.appendChild(divider);
            lastPage = page;
        }

        const nextStart = pi + 1 < paragraphs.length
            ? paragraphs[pi + 1].startIndex
            : state.textLines.length;
        const isCurrent =
            state.currentIndex >= p.startIndex && state.currentIndex < nextStart;

        const div = document.createElement('div');
        div.className = 'text-paragraph' + (isCurrent ? ' is-current' : '');
        div.dataset.line = String(p.startIndex);

        const num = document.createElement('span');
        num.className = 'text-line-num';
        num.textContent = `L${p.startIndex}`;

        const content = document.createElement('span');
        content.className = 'text-paragraph-content';
        content.textContent = p.parts.join(' ');

        div.append(num, content);
        div.addEventListener('click', () => {
            jumpToLine(p.startIndex);
            closeTextViewer();
        });

        host.appendChild(div);
    }
}