/**
 * UI do sistema de temas:
 *   - Popula o <select> de temas base + custom.
 *   - Abre um modal de customização com live preview.
 *
 * Fluxo: "Customize" abre o modal com uma CÓPIA do tema ativo
 * (seja base ou custom). Cada mudança aplica na hora. Ao aplicar,
 * a cópia vira o tema "custom" e passa a ser o selecionado.
 */
import { dom } from './dom.js';
import {
    BASE_THEMES,
    cloneTheme,
    applyTheme,
    getThemeById,
    getCustomTheme,
    setCustomTheme,
    getSelectedThemeId,
    setSelectedThemeId,
} from './themes.js';

// ============================================================
// Campos editáveis (ordem importa)
// ============================================================
const COLOR_FIELDS = [
    ['--bg-color', 'Page background'],
    ['--panel-bg', 'Panel background'],
    ['--text-color', 'Text'],
    ['--muted-color', 'Muted text'],
    ['--input-bg', 'Input background'],
    ['--select-bg', 'Select background'],
    ['--border-color', 'Borders'],
    ['--btn-bg', 'Button background'],
    ['--btn-hover', 'Button hover'],
    ['--btn-text', 'Button text'],
    ['--highlight-bg', 'Highlight background'],
    ['--highlight-text', 'Highlight text'],
    ['--msg-border', 'Message separator'],
];

const TYPOGRAPHY_FIELDS = [
    ['--font-family', 'UI font family'],
    ['--font-size', 'UI font size'],
    ['--chat-font-family', 'Chat font family'],
    ['--chat-font-size', 'Chat font size'],
    ['--chat-line-height', 'Chat line height'],
];

const LAYOUT_FIELDS = [
    ['--panel-width', 'Controls panel width'],
    ['--chat-area-width', 'Chat area width'],
    ['--radius', 'Corner radius'],
];

// ============================================================
// Estado do editor
// ============================================================
let overlay = null;
let working = null;   // tema em edição (com live preview)
let previous = null;  // tema a restaurar em "Cancel"

// ============================================================
// API pública
// ============================================================
export function initThemeControls() {
    rebuildThemeSelect();

    const savedId = getSelectedThemeId();
    dom.themeSelect.value = savedId;

    // Salvo aponta pra um 'custom' que não existe mais → cai no dark.
    if (dom.themeSelect.value !== savedId) {
        dom.themeSelect.value = 'dark';
        setSelectedThemeId('dark');
    }

    applyTheme(getThemeById(dom.themeSelect.value));

    dom.themeSelect.addEventListener('change', () => {
        const id = dom.themeSelect.value;
        applyTheme(getThemeById(id));
        setSelectedThemeId(id);
    });

    dom.customizeThemeButton.addEventListener('click', openThemeEditor);
}

// ============================================================
// Select de temas
// ============================================================
function rebuildThemeSelect() {
    const select = dom.themeSelect;
    select.innerHTML = '';
    for (const theme of Object.values(BASE_THEMES)) {
        select.appendChild(new Option(theme.name, theme.id));
    }
    if (getCustomTheme()) {
        select.appendChild(new Option('Custom', 'custom'));
    }
}

// ============================================================
// Abrir / fechar
// ============================================================
function openThemeEditor() {
    const currentId = getSelectedThemeId();
    const current = getThemeById(currentId);

    previous = cloneTheme(current);
    working = cloneTheme(current);

    buildOverlay();
    fillBaseSelect(currentId);
    renderFields();

    overlay.classList.add('is-open');
    document.body.classList.add('modal-open');
}

function closeEditor() {
    overlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    working = null;
    previous = null;
}

function cancelEditor() {
    if (previous) applyTheme(previous);
    closeEditor();
}

function applyEditor() {
    const theme = cloneTheme(working);
    theme.id = 'custom';
    theme.name = 'Custom';

    setCustomTheme(theme);
    setSelectedThemeId('custom');

    rebuildThemeSelect();
    dom.themeSelect.value = 'custom';
    applyTheme(theme);

    closeEditor();
}

/** Recria o working a partir do tema escolhido em "Start from". */
function reseedFromBase() {
    const baseId = overlay.querySelector('#editorBase').value;
    working = cloneTheme(getThemeById(baseId));
    applyTheme(working);
    renderFields();
}

// ============================================================
// Construção do modal (uma única vez)
// ============================================================
function buildOverlay() {
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="themeEditorTitle">
      <header class="modal-header">
        <h2 id="themeEditorTitle">Customize Theme</h2>
        <button type="button" class="modal-close" aria-label="Close">&times;</button>
      </header>
      <div class="modal-body">
        <div class="editor-toolbar">
          <label for="editorBase">Start from</label>
          <div class="select-wrapper">
            <select id="editorBase"></select>
          </div>
          <button type="button" id="editorReset" class="btn-secondary">Reset</button>
        </div>
        <div id="editorFields"></div>
      </div>
      <footer class="modal-footer">
        <button type="button" id="editorCancel" class="btn-secondary">Cancel</button>
        <button type="button" id="editorApply">Apply as Custom</button>
      </footer>
    </div>`;

    document.body.appendChild(overlay);

    overlay.querySelector('.modal-close').addEventListener('click', cancelEditor);
    overlay.querySelector('#editorCancel').addEventListener('click', cancelEditor);
    overlay.querySelector('#editorApply').addEventListener('click', applyEditor);
    overlay.querySelector('#editorReset').addEventListener('click', reseedFromBase);
    overlay.querySelector('#editorBase').addEventListener('change', reseedFromBase);

    // Clique no backdrop = cancelar.
    overlay.addEventListener('mousedown', (e) => {
        if (e.target === overlay) cancelEditor();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
            cancelEditor();
        }
    });
}

function fillBaseSelect(currentId) {
    const select = overlay.querySelector('#editorBase');
    select.innerHTML = '';
    for (const theme of Object.values(BASE_THEMES)) {
        select.appendChild(new Option(theme.name, theme.id));
    }
    if (getCustomTheme()) {
        select.appendChild(new Option('Custom', 'custom'));
    }
    select.value = currentId;
}

// ============================================================
// Renderização dos campos
// ============================================================
function renderFields() {
    const host = overlay.querySelector('#editorFields');
    host.innerHTML = '';
    host.append(
        buildSection('Colors', COLOR_FIELDS.map(buildColorRow)),
        buildSection('Typography', TYPOGRAPHY_FIELDS.map(buildTextRow)),
        buildSection('Layout', LAYOUT_FIELDS.map(buildTextRow)),
        buildSection('Twitch palette', [buildPaletteRow()]),
    );
}

function buildSection(title, rows) {
    const section = document.createElement('section');
    section.className = 'editor-section';

    const heading = document.createElement('h3');
    heading.textContent = title;

    const list = document.createElement('div');
    list.className = 'editor-section-rows';
    list.append(...rows);

    section.append(heading, list);
    return section;
}

function buildColorRow([key, label]) {
    const row = document.createElement('div');
    row.className = 'editor-row';

    const lbl = document.createElement('label');
    lbl.textContent = label;

    const controls = document.createElement('div');
    controls.className = 'editor-row-controls';

    const swatch = document.createElement('input');
    swatch.type = 'color';
    swatch.value = toHex6(working.vars[key]);

    const text = document.createElement('input');
    text.type = 'text';
    text.spellcheck = false;
    text.value = working.vars[key] ?? '';

    swatch.addEventListener('input', () => {
        text.value = swatch.value;
        updateVar(key, swatch.value);
    });

    text.addEventListener('input', () => {
        const value = text.value.trim();
        if (!value) return; // não aplica valor vazio (quebra o preview)
        updateVar(key, value);
        if (/^#[0-9a-f]{6}$/i.test(value)) swatch.value = value.toLowerCase();
    });

    controls.append(swatch, text);
    row.append(lbl, controls);
    return row;
}

function buildTextRow([key, label]) {
    const row = document.createElement('div');
    row.className = 'editor-row';

    const lbl = document.createElement('label');
    lbl.textContent = label;

    const controls = document.createElement('div');
    controls.className = 'editor-row-controls';

    const input = document.createElement('input');
    input.type = 'text';
    input.spellcheck = false;
    input.value = working.vars[key] ?? '';
    input.addEventListener('input', () => {
        const value = input.value.trim();
        if (!value) return;
        updateVar(key, value);
    });

    controls.append(input);
    row.append(lbl, controls);
    return row;
}

function buildPaletteRow() {
    const wrap = document.createElement('div');
    wrap.className = 'palette-editor';

    working.twitchColors.forEach((color, index) => {
        const item = document.createElement('div');
        item.className = 'palette-item';

        const input = document.createElement('input');
        input.type = 'color';
        input.value = toHex6(color);
        input.title = color;
        input.addEventListener('input', () => {
            working.twitchColors[index] = input.value;
            applyTheme(working);
        });

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'palette-remove';
        remove.textContent = '×';
        remove.title = 'Remove this color';
        remove.addEventListener('click', () => {
            if (working.twitchColors.length <= 1) return; // sempre ≥ 1 cor
            working.twitchColors.splice(index, 1);
            applyTheme(working);
            renderFields();
        });

        item.append(input, remove);
        wrap.appendChild(item);
    });

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'palette-add btn-secondary';
    add.textContent = '+ Add color';
    add.addEventListener('click', () => {
        working.twitchColors.push('#9147ff');
        applyTheme(working);
        renderFields();
    });

    wrap.appendChild(add);
    return wrap;
}

// ============================================================
// Helpers
// ============================================================
function updateVar(key, value) {
    working.vars[key] = value;
    applyTheme(working); // live preview
}

/** Normaliza pra #rrggbb — <input type="color"> não aceita rgba/#rgb8. */
function toHex6(value) {
    if (typeof value !== 'string') return '#000000';
    const v = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(v)) {
        return '#' + v.slice(1).split('').map((c) => c + c).join('');
    }
    return '#000000';
}