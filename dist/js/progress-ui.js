import { config } from './config.js';
import { dom } from './dom.js';
import { state } from './state.js';

export function updateProgressUI() {
    const total = state.textLines.length;

    if (total === 0) {
        dom.pageInfo.textContent = 'Page – / –';
        dom.percentInfo.textContent = '0%';
        if (dom.progressBar) {
            dom.progressBar.max = 1;
            dom.progressBar.value = 0;
        }
        dom.pageInput.disabled = true;
        return;
    }

    const linesPerPage = config.LINES_PER_PAGE;
    const totalPages = Math.max(1, Math.ceil(total / linesPerPage));
    const currentPage = Math.min(
        totalPages,
        Math.floor(state.currentIndex / linesPerPage) + 1
    );
    const percent = Math.min(100, Math.round((state.currentIndex / total) * 100));

    dom.pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
    dom.percentInfo.textContent = `${percent}%`;

    if (dom.progressBar) {
        dom.progressBar.max = total;
        dom.progressBar.value = state.currentIndex;
    }

    dom.pageInput.disabled = false;
    dom.pageInput.max = String(totalPages);
    // Não sobrescreve enquanto o usuário digita
    if (document.activeElement !== dom.pageInput) {
        dom.pageInput.value = String(currentPage);
    }
}