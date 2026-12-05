/**
 * Sistema de temas.
 *
 * Um tema é um objeto simples:
 *   {
 *     id, name,
 *     vars:         { '--css-var': 'valor', ... },
 *     twitchColors: ['#rrggbb', ...]
 *   }
 *
 * applyTheme() escreve TODAS as variáveis em <html>.style, então o tema
 * sempre vence os defaults de :root em styles.css.
 *
 * Temas base são imutáveis (nunca mutamos os objetos de BASE_THEMES).
 * O tema "custom" fica em localStorage e é restaurado no boot.
 */

const STORAGE_KEY = 'epub-chat-reader.theme.v1';

const SANS = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
const SERIF = "Georgia, 'Iowan Old Style', 'Palatino Linotype', serif";

// ============================================================
// Temas base
// ============================================================
export const BASE_THEMES = {
  dark: {
    id: 'dark',
    name: 'Twitch Dark',
    vars: {
      '--bg-color': '#18181b',
      '--panel-bg': '#26262c',
      '--text-color': '#efeff1',
      '--muted-color': '#9a9aa3',
      '--input-bg': '#0e0e10',
      '--select-bg': '#0e0e10',
      '--border-color': '#3a3a3d',
      '--btn-bg': '#9147ff',
      '--btn-hover': '#772ce8',
      '--btn-text': '#ffffff',
      '--highlight-bg': '#9147ff',
      '--highlight-text': '#ffffff',
      '--msg-border': '#2a2a30',
      '--font-family': SANS,
      '--font-size': '14px',
      '--chat-font-family': SANS,
      '--chat-font-size': '15px',
      '--chat-line-height': '1.4',
      '--panel-width': '320px',
      '--chat-area-width': '420px',
      '--radius': '8px',
    },
    twitchColors: [
      '#da4b4b', '#4242ae', '#4baa4b', '#b22222', '#c96b49',
      '#9ac73f', '#b6451c', '#2e8b57', '#daa520', '#d2691e',
      '#5f9ea0', '#4f8ac4', '#d770a4', '#8a2be2', '#3fce7d',
    ],
  },

  light: {
    id: 'light',
    name: 'Clean Light',
    vars: {
      '--bg-color': '#f7f7f8',
      '--panel-bg': '#ffffff',
      '--text-color': '#0e0e10',
      '--muted-color': '#6b6b73',
      '--input-bg': '#efeff1',
      '--select-bg': '#efeff1',
      '--border-color': '#d3d3d5',
      '--btn-bg': '#9147ff',
      '--btn-hover': '#772ce8',
      '--btn-text': '#ffffff',
      '--highlight-bg': '#9147ff',
      '--highlight-text': '#ffffff',
      '--msg-border': '#e6e6e8',
      '--font-family': SANS,
      '--font-size': '14px',
      '--chat-font-family': SANS,
      '--chat-font-size': '15px',
      '--chat-line-height': '1.4',
      '--panel-width': '320px',
      '--chat-area-width': '420px',
      '--radius': '8px',
    },
    twitchColors: [
      '#c22f2f', '#3a3ab8', '#1f7a1f', '#8b1a1a', '#a8501f',
      '#6f9a12', '#8a3410', '#1f6b45', '#8a6b00', '#a34f0f',
      '#3d7b7d', '#2f6bb0', '#b0468a', '#6b21c9', '#1f8a55',
    ],
  },

  sepia: {
    id: 'sepia',
    name: 'Sepia Paper',
    vars: {
      '--bg-color': '#f4ecd8',
      '--panel-bg': '#efe4cc',
      '--text-color': '#433422',
      '--muted-color': '#8a7a63',
      '--input-bg': '#fbf6e9',
      '--select-bg': '#fbf6e9',
      '--border-color': '#d9cbb0',
      '--btn-bg': '#a9713f',
      '--btn-hover': '#8f5c30',
      '--btn-text': '#fff8ec',
      '--highlight-bg': '#a9713f',
      '--highlight-text': '#fff8ec',
      '--msg-border': '#e3d7bd',
      '--font-family': SERIF,
      '--font-size': '15px',
      '--chat-font-family': SERIF,
      '--chat-font-size': '16px',
      '--chat-line-height': '1.55',
      '--panel-width': '320px',
      '--chat-area-width': '440px',
      '--radius': '6px',
    },
    twitchColors: [
      '#a34a2a', '#3f5f8a', '#4a7a3d', '#8a2f2f', '#b5651d',
      '#7a7a1f', '#8a4b1f', '#2f6b5a', '#9a7a1f', '#a35a2a',
      '#4a7a7a', '#2f5f9a', '#a34a7a', '#6a3fa0', '#2f8a5f',
    ],
  },

  muted: {
    id: 'muted',
    name: 'Muted (low contrast)',
    vars: {
      '--bg-color': '#22262b',
      '--panel-bg': '#2a2f35',
      '--text-color': '#c3c8ce',
      '--muted-color': '#7d858d',
      '--input-bg': '#1b1f23',
      '--select-bg': '#1b1f23',
      '--border-color': '#3a4047',
      '--btn-bg': '#4c6b8a',
      '--btn-hover': '#5d80a3',
      '--btn-text': '#e8ecf0',
      '--highlight-bg': '#4c6b8a',
      '--highlight-text': '#ffffff',
      '--msg-border': '#2f353b',
      '--font-family': SANS,
      '--font-size': '15px',
      '--chat-font-family': SANS,
      '--chat-font-size': '16px',
      '--chat-line-height': '1.5',
      '--panel-width': '320px',
      '--chat-area-width': '440px',
      '--radius': '10px',
    },
    twitchColors: [
      '#b06060', '#5b6b9e', '#6b9e6b', '#9e5b5b', '#b08050',
      '#8a9e5b', '#9e7a5b', '#5b9e85', '#b0a050', '#a67450',
      '#5b8a9e', '#6b7fb0', '#9e6b8a', '#7a5bb0', '#5b9e7a',
    ],
  },

  contrast: {
    id: 'contrast',
    name: 'High Contrast',
    vars: {
      '--bg-color': '#000000',
      '--panel-bg': '#000000',
      '--text-color': '#ffffff',
      '--muted-color': '#d0d0d0',
      '--input-bg': '#000000',
      '--select-bg': '#000000',
      '--border-color': '#ffffff',
      '--btn-bg': '#ffff00',
      '--btn-hover': '#d4d400',
      '--btn-text': '#000000',
      '--highlight-bg': '#00ffff',
      '--highlight-text': '#000000',
      '--msg-border': '#555555',
      '--font-family': SANS,
      '--font-size': '16px',
      '--chat-font-family': SANS,
      '--chat-font-size': '17px',
      '--chat-line-height': '1.5',
      '--panel-width': '320px',
      '--chat-area-width': '460px',
      '--radius': '4px',
    },
    twitchColors: [
      '#ff4d4d', '#4d9bff', '#4dff88', '#ff4dff', '#ffb84d',
      '#ffff4d', '#ff8c4d', '#4dffd2', '#ffd24d', '#ff6b4d',
      '#4de1ff', '#8c4dff', '#ff4da6', '#b84dff', '#4dff4d',
    ],
  },
};

// Lista canônica de variáveis — usada para limpar sobras de temas antigos
const ALL_VAR_KEYS = Object.keys(BASE_THEMES.dark.vars);

// ============================================================
// Estado do módulo
// ============================================================
let activeTheme = null;

// ============================================================
// Helpers
// ============================================================
export function cloneTheme(theme) {
  return {
    id: theme.id,
    name: theme.name,
    vars: { ...theme.vars },
    twitchColors: [...theme.twitchColors],
  };
}

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function writeSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* localStorage cheio ou bloqueado — segue sem persistir */
  }
}

// ============================================================
// Persistência
// ============================================================
export function getCustomTheme() {
  const custom = readSettings().custom;
  return custom && custom.vars ? custom : null;
}

export function setCustomTheme(theme) {
  writeSettings({ ...readSettings(), custom: theme });
}

export function getSelectedThemeId() {
  return readSettings().selected || 'dark';
}

export function setSelectedThemeId(id) {
  writeSettings({ ...readSettings(), selected: id });
}

// ============================================================
// Aplicação
// ============================================================
/** Retorna sempre um clone — ninguém muta os temas base por acidente. */
export function getThemeById(id) {
  if (id === 'custom') {
    const custom = getCustomTheme();
    return custom ? cloneTheme(custom) : cloneTheme(BASE_THEMES.dark);
  }
  return cloneTheme(BASE_THEMES[id] || BASE_THEMES.dark);
}

/** Aplica um tema em <html>. Variáveis ausentes caem no default do dark. */
export function applyTheme(theme) {
  const root = document.documentElement;
  const fallback = BASE_THEMES.dark.vars;
  for (const key of ALL_VAR_KEYS) {
    root.style.setProperty(key, theme.vars[key] ?? fallback[key]);
  }
  activeTheme = theme;
}

export function getActiveTheme() {
  return activeTheme;
}

/** Paleta Twitch ativa — usada pelo chat-renderer para colorir palavras. */
export function getTwitchColors() {
  const colors = activeTheme?.twitchColors;
  return Array.isArray(colors) && colors.length
    ? colors
    : BASE_THEMES.dark.twitchColors;
}