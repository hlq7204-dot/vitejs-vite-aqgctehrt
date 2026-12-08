import { Layers, List, CheckSquare, Keyboard } from 'lucide-react';
import type { Folder, Deck, ThemeOption, CardTypeOption } from '../types';

export const initialFolders: Folder[] = [];
export const initialDecks: Deck[] = [];

export type ThemeChromaticFamily =
  | 'neutral'
  | 'crimson'
  | 'amber'
  | 'green'
  | 'blue'
  | 'violet'
  | 'light';

export interface AppThemeDefinition {
  id: string;
  label: string;
  mode: 'light' | 'dark';
  family: ThemeChromaticFamily;
  swatch: string;
  dotColor: string;
  canvasHex: string;
  surfaceHex: string;
}

export const AMBIENT_THEMES: AppThemeDefinition[] = [
  // ===================== TEMAS ESCUROS (ordenados por espectro cromático) =====================

  // 1. Neutros escuros / Grafite / Obsidiana
  {
    id: 'onyx',
    label: 'Ônix & Prata',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #0b0c0e 0%, #23262d 55%, #cbd5e1 100%)',
    dotColor: '#94a3b8',
    canvasHex: '#0b0c0e',
    surfaceHex: '#17191f',
  },
  {
    id: 'graphite-amber',
    label: 'Âmbar & Grafite',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #111215 0%, #262528 55%, #f59e0b 100%)',
    dotColor: '#d97706',
    canvasHex: '#111215',
    surfaceHex: '#1c1d22',
  },
  {
    id: 'midnight',
    label: 'Obsidiana',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #101218 0%, #1f2338 55%, #818cf8 100%)',
    dotColor: '#818cf8',
    canvasHex: '#0b0c10',
    surfaceHex: '#171a22',
  },

  // 2. Vermelhos / Carmim / Terracota / Rosa
  {
    id: 'obsidian-carmine',
    label: 'Carmim & Obsidiana',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #09080a 0%, #2b0f17 55%, #dc2645 100%)',
    dotColor: '#dc2645',
    canvasHex: '#09080a',
    surfaceHex: '#151215',
  },
  {
    id: 'crimson',
    label: 'Rubi Noturno',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #130e10 0%, #3b1320 55%, #fb7185 100%)',
    dotColor: '#f43f5e',
    canvasHex: '#100c0e',
    surfaceHex: '#1d1619',
  },
  {
    id: 'terracotta',
    label: 'Brasa & Terracota',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #14100f 0%, #3b1e17 55%, #f87171 100%)',
    dotColor: '#ef4444',
    canvasHex: '#100d0c',
    surfaceHex: '#1e1816',
  },
  {
    id: 'sakura',
    label: 'Ameixa & Sakura',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #130f13 0%, #381832 55%, #f472b6 100%)',
    dotColor: '#ec4899',
    canvasHex: '#100c10',
    surfaceHex: '#1d171d',
  },

  // 3. Âmbar / Dourado / Café / Areia
  {
    id: 'espresso',
    label: 'Café & Âmbar',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #131110 0%, #33231b 55%, #fb923c 100%)',
    dotColor: '#f97316',
    canvasHex: '#100e0d',
    surfaceHex: '#1d1a18',
  },
  {
    id: 'honey-brass',
    label: 'Ouro & Ébano',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #12100c 0%, #332a17 55%, #eab308 100%)',
    dotColor: '#eab308',
    canvasHex: '#12100c',
    surfaceHex: '#1e1b14',
  },

  // 4. Verdes / Esmeralda / Sálvia / Floresta
  {
    id: 'olive-night',
    label: 'Oliva & Pinho',
    mode: 'dark',
    family: 'green',
    swatch: 'linear-gradient(135deg, #0e110c 0%, #242e1b 55%, #95bc58 100%)',
    dotColor: '#84a94c',
    canvasHex: '#0e110c',
    surfaceHex: '#181e15',
  },
  {
    id: 'forest',
    label: 'Matcha & Floresta',
    mode: 'dark',
    family: 'green',
    swatch: 'linear-gradient(135deg, #0d1311 0%, #173329 55%, #34d399 100%)',
    dotColor: '#10b981',
    canvasHex: '#0b0f0d',
    surfaceHex: '#151c19',
  },
  {
    id: 'sage',
    label: 'Sálvia & Musgo',
    mode: 'dark',
    family: 'green',
    swatch: 'linear-gradient(135deg, #0d1210 0%, #1e2e27 55%, #7ec2a3 100%)',
    dotColor: '#6da98d',
    canvasHex: '#0d1210',
    surfaceHex: '#17211d',
  },

  // 5. Ciano / Petróleo / Azul-Ártico / Safira
  {
    id: 'aurora',
    label: 'Ciano Boreal',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #0c1315 0%, #143338 55%, #2dd4bf 100%)',
    dotColor: '#14b8a6',
    canvasHex: '#0a1011',
    surfaceHex: '#141d20',
  },
  {
    id: 'petrol',
    label: 'Petróleo Profundo',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #091114 0%, #12303c 55%, #22d3ee 100%)',
    dotColor: '#0891b2',
    canvasHex: '#091114',
    surfaceHex: '#121f25',
  },
  {
    id: 'ocean',
    label: 'Safira Profunda',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #0c121c 0%, #152b47 55%, #38bdf8 100%)',
    dotColor: '#38bdf8',
    canvasHex: '#0a0e14',
    surfaceHex: '#141b26',
  },
  {
    id: 'nord',
    label: 'Ardósia Ártica',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #11151d 0%, #202c3d 55%, #93c5fd 100%)',
    dotColor: '#60a5fa',
    canvasHex: '#0e1218',
    surfaceHex: '#1a212d',
  },
  {
    id: 'cobalt',
    label: 'Cobalto Noturno',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #0b0f1a 0%, #1b2852 55%, #6088ff 100%)',
    dotColor: '#4f7cff',
    canvasHex: '#0b0f1a',
    surfaceHex: '#151c2e',
  },

  // 6. Índigo / Violeta / Lavanda / Ameixa
  {
    id: 'twilight',
    label: 'Lavanda & Crepúsculo',
    mode: 'dark',
    family: 'violet',
    swatch: 'linear-gradient(135deg, #0f0d18 0%, #241f3f 55%, #a78bfa 100%)',
    dotColor: '#8b7cf6',
    canvasHex: '#0f0d18',
    surfaceHex: '#1a1729',
  },
  {
    id: 'amethyst',
    label: 'Nebulosa Violeta',
    mode: 'dark',
    family: 'violet',
    swatch: 'linear-gradient(135deg, #110f17 0%, #2c1945 55%, #c084fc 100%)',
    dotColor: '#a855f7',
    canvasHex: '#0e0c12',
    surfaceHex: '#1b1723',
  },

  // ===================== TEMAS CLAROS (do neutro/papel quente ao frio/cristal) =====================
  {
    id: 'paper',
    label: 'Papel & Tinta',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #faf8f5 0%, #fde68a 50%, #6366f1 100%)',
    dotColor: '#4f46e5',
    canvasHex: '#f4f1ea',
    surfaceHex: '#ffffff',
  },
  {
    id: 'sand-light',
    label: 'Café & Areia',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f7f2eb 0%, #e5d2bc 52%, #9a4e26 100%)',
    dotColor: '#9a4e26',
    canvasHex: '#f4eee6',
    surfaceHex: '#fdfbf8',
  },
  {
    id: 'rose-light',
    label: 'Pétala & Marfim',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #fbf4f6 0%, #f1cfd9 52%, #be3455 100%)',
    dotColor: '#be3455',
    canvasHex: '#f8f1f3',
    surfaceHex: '#fffcfd',
  },
  {
    id: 'matcha-light',
    label: 'Matcha & Sálvia',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f2f6f2 0%, #cce0d1 52%, #2f6f52 100%)',
    dotColor: '#2f6f52',
    canvasHex: '#eef3ee',
    surfaceHex: '#fbfdfb',
  },
  {
    id: 'mint-light',
    label: 'Menta & Orvalho',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f0f9f8 0%, #bce3de 52%, #0f766e 100%)',
    dotColor: '#0f766e',
    canvasHex: '#edf5f4',
    surfaceHex: '#fafefe',
  },
  {
    id: 'nord-light',
    label: 'Gelo & Ártico',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f3f6fa 0%, #cbd9ea 52%, #3b6ea5 100%)',
    dotColor: '#3b6ea5',
    canvasHex: '#eef2f7',
    surfaceHex: '#fafcff',
  },
  {
    id: 'crystal',
    label: 'Brisa Clara',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f0f7ff 0%, #bae6fd 50%, #0284c7 100%)',
    dotColor: '#0284c7',
    canvasHex: '#edf3fa',
    surfaceHex: '#ffffff',
  },
  {
    id: 'lavender-light',
    label: 'Lavanda & Névoa',
    mode: 'light',
    family: 'light',
    swatch: 'linear-gradient(135deg, #f6f3fb 0%, #dcd2f5 52%, #6d48c7 100%)',
    dotColor: '#6d48c7',
    canvasHex: '#f3f0f9',
    surfaceHex: '#fdfcff',
  },
];

export const PRESET_ITEM_ICONS: string[] = [
  '🇨🇳', '🇺🇸', '🇬🇧', '🇪🇸', '🇫🇷', '🇩🇪', '🇯🇵', '🇰🇷', '🇧🇷',
  '📚', '🧠', '🎯', '⚡', '🔥', '⚖️', '💻', '🧪', '🧬',
  '📐', '🌍', '🗣️', '✍️', '🎓', '🏆', '💎', '🎨', '🎵', '🚀',
];

export const VOICE_LANGUAGES: { code: string; label: string }[] = [
  { code: 'auto', label: 'Automático (Detectar idioma do cartão)' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'pt-PT', label: 'Português (Portugal)' },
  { code: 'en-US', label: 'Inglês (EUA)' },
  { code: 'en-GB', label: 'Inglês (Reino Unido)' },
  { code: 'es-ES', label: 'Espanhol (Espanha)' },
  { code: 'es-MX', label: 'Espanhol (América Latina)' },
  { code: 'zh-CN', label: 'Mandarim (Chinês Simplificado)' },
  { code: 'zh-TW', label: 'Mandarim (Chinês Tradicional)' },
  { code: 'fr-FR', label: 'Francês' },
  { code: 'de-DE', label: 'Alemão' },
  { code: 'ja-JP', label: 'Japonês' },
  { code: 'ko-KR', label: 'Coreano' },
];

export const FOLDER_THEMES: ThemeOption[] = [
  // 1. Neutros / Grafite / Areia
  { id: 'slate', label: 'Grafite', color: 'bg-slate-500/15 text-slate-400 border border-slate-500/30' },
  { id: 'stone', label: 'Areia & Pedra', color: 'bg-stone-500/20 text-stone-300 border border-stone-400/30' },
  { id: 'obsidian-grad', label: 'Basalto', color: 'bg-gradient-to-br from-zinc-700 to-slate-900 text-white shadow-sm' },
  // 2. Vermelhos / Carmim / Coral / Rosa
  { id: 'red', label: 'Rubi Suave', color: 'bg-red-500/15 text-red-400 border border-red-500/30' },
  { id: 'rose', label: 'Coral', color: 'bg-rose-500/15 text-rose-400 border border-rose-500/30' },
  { id: 'pink', label: 'Rosa Suave', color: 'bg-pink-500/15 text-pink-400 border border-pink-500/30' },
  { id: 'crimson-grad', label: 'Carmim', color: 'bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-sm' },
  { id: 'sunset-grad', label: 'Crepúsculo', color: 'bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm' },
  // 3. Âmbar / Dourado / Laranja / Bronze
  { id: 'orange', label: 'Tangerina', color: 'bg-orange-500/15 text-orange-400 border border-orange-500/30' },
  { id: 'amber', label: 'Solar', color: 'bg-amber-500/15 text-amber-400 border border-amber-500/30' },
  { id: 'yellow', label: 'Ouro Pálido', color: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30' },
  { id: 'copper-grad', label: 'Cobre & Argila', color: 'bg-gradient-to-br from-orange-600 to-amber-800 text-white shadow-sm' },
  { id: 'espresso-grad', label: 'Bronze', color: 'bg-gradient-to-br from-amber-600 to-stone-700 text-white shadow-sm' },
  // 4. Verdes / Lima / Esmeralda / Musgo
  { id: 'lime', label: 'Lima', color: 'bg-lime-500/15 text-lime-400 border border-lime-500/30' },
  { id: 'emerald', label: 'Esmeralda', color: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  { id: 'teal', label: 'Jade', color: 'bg-teal-500/15 text-teal-400 border border-teal-500/30' },
  { id: 'moss-grad', label: 'Musgo Sóbrio', color: 'bg-gradient-to-br from-green-700 to-slate-800 text-white shadow-sm' },
  { id: 'matcha-grad', label: 'Matcha', color: 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm' },
  // 5. Ciano / Celeste / Ártico / Safira
  { id: 'mint-grad', label: 'Menta Viva', color: 'bg-gradient-to-br from-teal-400 to-cyan-600 text-white shadow-sm' },
  { id: 'cyan', label: 'Ciano', color: 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' },
  { id: 'sky', label: 'Celeste', color: 'bg-sky-500/15 text-sky-400 border border-sky-500/30' },
  { id: 'blue', label: 'Safira', color: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  { id: 'arctic-grad', label: 'Ártico', color: 'bg-gradient-to-br from-sky-500 to-slate-600 text-white shadow-sm' },
  { id: 'aurora-grad', label: 'Aurora', color: 'bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-sm' },
  { id: 'cobalt-grad', label: 'Cobalto', color: 'bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-sm' },
  // 6. Índigo / Violeta / Lavanda / Fúcsia
  { id: 'indigo', label: 'Índigo', color: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30' },
  { id: 'twilight-grad', label: 'Lavanda', color: 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-sm' },
  { id: 'violet', label: 'Violeta', color: 'bg-violet-500/15 text-violet-400 border border-violet-500/30' },
  { id: 'fuchsia', label: 'Fúcsia', color: 'bg-fuchsia-500/15 text-fuchsia-400 border border-fuchsia-500/30' },
  { id: 'orchid-grad', label: 'Orquídea', color: 'bg-gradient-to-br from-fuchsia-500 to-purple-700 text-white shadow-sm' },
];

export const DECK_THEMES: ThemeOption[] = [
  // 1. Neutros / Obsidiana / Grafite
  { id: 'obsidian', label: 'Obsidiana', color: 'bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-sm' },
  { id: 'graphite', label: 'Grafite & Âmbar', color: 'bg-gradient-to-br from-zinc-700 to-amber-700 text-white shadow-sm' },
  // 2. Vermelhos / Carmim / Terracota / Rosa
  { id: 'burgundy', label: 'Borgonha', color: 'bg-gradient-to-br from-rose-800 to-stone-900 text-white shadow-sm' },
  { id: 'blood', label: 'Carmesim', color: 'bg-rose-700 text-white shadow-sm' },
  { id: 'fire', label: 'Fogo Imperial', color: 'bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-sm' },
  { id: 'terracotta', label: 'Terracota', color: 'bg-gradient-to-br from-orange-600 to-rose-700 text-white shadow-sm' },
  { id: 'electric-coral', label: 'Coral Elétrico', color: 'bg-gradient-to-br from-rose-500 via-pink-500 to-orange-500 text-white shadow-sm' },
  { id: 'sunset', label: 'Pôr do Sol', color: 'bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-sm' },
  { id: 'sakura', label: 'Sakura', color: 'bg-gradient-to-br from-rose-400 to-purple-600 text-white shadow-sm' },
  // 3. Âmbar / Dourado / Café / Areia
  { id: 'espresso', label: 'Café & Bronze', color: 'bg-gradient-to-br from-amber-700 to-stone-800 text-white shadow-sm' },
  { id: 'warm-sand', label: 'Areia & Cobre', color: 'bg-gradient-to-br from-amber-500 to-stone-700 text-white shadow-sm' },
  { id: 'gold', label: 'Ouro Solar', color: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm' },
  // 4. Verdes / Lima / Floresta / Sálvia
  { id: 'toxic', label: 'Neon Lima', color: 'bg-lime-500 text-slate-950 shadow-sm' },
  { id: 'forest', label: 'Floresta', color: 'bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-sm' },
  { id: 'moss-deep', label: 'Musgo Profundo', color: 'bg-gradient-to-br from-green-700 to-emerald-950 text-white shadow-sm' },
  { id: 'matcha-sage', label: 'Sálvia & Matcha', color: 'bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-sm' },
  { id: 'jade', label: 'Jade Real', color: 'bg-gradient-to-br from-teal-400 to-emerald-600 text-white shadow-sm' },
  // 5. Ciano / Turquesa / Ártico / Oceano
  { id: 'turquoise', label: 'Turquesa Viva', color: 'bg-gradient-to-br from-cyan-400 to-teal-600 text-white shadow-sm' },
  { id: 'boreal', label: 'Aurora Boreal', color: 'bg-gradient-to-br from-emerald-400 via-cyan-500 to-blue-600 text-white shadow-sm' },
  { id: 'ocean', label: 'Oceano', color: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm' },
  { id: 'nordic', label: 'Ártico Nord', color: 'bg-gradient-to-br from-sky-600 to-slate-700 text-white shadow-sm' },
  { id: 'ice-steel', label: 'Aço Polar', color: 'bg-gradient-to-br from-sky-400 to-indigo-600 text-white shadow-sm' },
  { id: 'cobalt-navy', label: 'Marinho Real', color: 'bg-gradient-to-br from-blue-700 to-slate-900 text-white shadow-sm' },
  // 6. Índigo / Violeta / Ametista / Cyberpunk
  { id: 'abyss', label: 'Índigo Escuro', color: 'bg-indigo-600 text-white shadow-sm' },
  { id: 'galaxy', label: 'Galáxia', color: 'bg-gradient-to-br from-violet-600 via-indigo-700 to-slate-900 text-white shadow-sm' },
  { id: 'twilight', label: 'Crepúsculo', color: 'bg-gradient-to-br from-indigo-500 via-violet-600 to-purple-700 text-white shadow-sm' },
  { id: 'grape', label: 'Ametista', color: 'bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-sm' },
  { id: 'plum-dusk', label: 'Ameixa Sóbria', color: 'bg-gradient-to-br from-purple-800 to-slate-900 text-white shadow-sm' },
  { id: 'hologram', label: 'Holograma', color: 'bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 text-white shadow-sm' },
  { id: 'cyberpunk', label: 'Cyberpunk', color: 'bg-fuchsia-600 text-white shadow-sm' },
];

export const CARD_TYPES: CardTypeOption[] = [
  { id: 'standard', label: 'Padrão', Icon: Layers },
  { id: 'choice', label: 'Escolha', Icon: List },
  { id: 'tf', label: 'V/F', Icon: CheckSquare },
  { id: 'typing', label: 'Digitação', Icon: Keyboard },
];

export const globalStyles = `
  /* Base compartilhada de vidro fumê neutro para todos os temas escuros:
     superfícies sóbrias, bordas quase invisíveis e brilho especular bem discreto */
  :root {
    /* Tipografia: display (títulos/métricas) × UI (leitura/controles) × CJK × mono */
    --font-ui: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', Roboto, sans-serif;
    --font-display: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    --font-cjk: 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Inter', sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;

    --bg-canvas: #0b0d11;
    --bg-sidebar: rgba(15, 17, 22, 0.70);
    --bg-surface: rgba(23, 26, 33, 0.62);
    --bg-surface-hover: rgba(30, 34, 43, 0.74);
    --bg-popover: rgba(20, 23, 30, 0.97);
    --bg-inset: rgba(9, 11, 15, 0.38);
    --bg-inset-hover: rgba(255, 255, 255, 0.04);
    --ring-track: rgba(255, 255, 255, 0.075);
    --nav-active-bg: rgba(255, 255, 255, 0.055);
    /* Hairlines: bordas quase invisíveis que só delimitam, sem pesar */
    --border-subtle: rgba(255, 255, 255, 0.062);
    --border-strong: rgba(255, 255, 255, 0.115);
    --border-highlight: rgba(255, 255, 255, 0.075);
    --text-main: #f3f5f9;
    --text-sec: #c4cbd7;
    --text-muted: #8e97a9;
    --text-faint: #666f81;
    --glass-sheen: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 40%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.05);
    --shadow-soft: 0 1px 1px rgba(0, 0, 0, 0.16), 0 6px 20px -12px rgba(0, 0, 0, 0.48);
    --card-shadow: 0 1px 2px rgba(0, 0, 0, 0.2), 0 16px 36px -18px rgba(0, 0, 0, 0.58);
    --shadow-pop: 0 4px 10px rgba(0, 0, 0, 0.22), 0 24px 56px -14px rgba(0, 0, 0, 0.66);
    /* Escala semântica de avaliação (FSRS: Errei / Difícil / Bom / Fácil) */
    --rate-again: #fb7185;
    --rate-again-rgb: 251, 113, 133;
    --rate-hard: #fbbf24;
    --rate-hard-rgb: 251, 191, 36;
    --rate-good: #34d399;
    --rate-good-rgb: 52, 211, 153;
    --rate-easy: #38bdf8;
    --rate-easy-rgb: 56, 189, 248;
    --chip-new-bg: rgba(96, 165, 250, 0.12);
    --chip-new-fg: #93c5fd;
    --chip-learn-bg: rgba(251, 113, 133, 0.12);
    --chip-learn-fg: #fda4af;
    --chip-review-bg: rgba(52, 211, 153, 0.12);
    --chip-review-fg: #6ee7b7;
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --sidebar-w: 264px;
    --sidebar-w-collapsed: 72px;
  }

  :root,
  [data-theme="ocean"] {
    --bg-canvas: #0a0e14;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(14, 165, 233, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(56, 189, 248, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0d121a 0%, #090c12 100%);
    --bg-sidebar: rgba(13, 18, 26, 0.74);
    --bg-surface: rgba(20, 27, 38, 0.60);
    --bg-surface-hover: rgba(26, 35, 49, 0.72);
    --bg-popover: rgba(16, 22, 32, 0.97);
    --accent-primary: #0ea5e9;
    --accent-primary-hover: #38bdf8;
    --accent-text: #7dd3fc;
    --accent-soft: rgba(14, 165, 233, 0.13);
    --accent-border: rgba(56, 189, 248, 0.24);
    --accent-glow: rgba(14, 165, 233, 0.28);
    --orb-a: rgba(14, 165, 233, 0.11);
    --orb-b: rgba(99, 102, 241, 0.07);
  }

  [data-theme="midnight"] {
    --bg-canvas: #0b0c10;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(99, 102, 241, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(139, 92, 246, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0f1117 0%, #0a0b0f 100%);
    --bg-sidebar: rgba(15, 17, 23, 0.74);
    --bg-surface: rgba(23, 26, 34, 0.60);
    --bg-surface-hover: rgba(30, 34, 44, 0.72);
    --bg-popover: rgba(19, 22, 30, 0.97);
    --accent-primary: #6366f1;
    --accent-primary-hover: #818cf8;
    --accent-text: #a5b4fc;
    --accent-soft: rgba(99, 102, 241, 0.14);
    --accent-border: rgba(129, 140, 248, 0.24);
    --accent-glow: rgba(99, 102, 241, 0.28);
    --orb-a: rgba(99, 102, 241, 0.11);
    --orb-b: rgba(139, 92, 246, 0.07);
  }

  [data-theme="forest"] {
    --bg-canvas: #0b0f0d;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(16, 185, 129, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(20, 184, 166, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0e1411 0%, #090c0a 100%);
    --bg-sidebar: rgba(14, 19, 17, 0.74);
    --bg-surface: rgba(21, 28, 25, 0.60);
    --bg-surface-hover: rgba(28, 37, 33, 0.72);
    --bg-popover: rgba(17, 23, 20, 0.97);
    --accent-primary: #10b981;
    --accent-primary-hover: #34d399;
    --accent-text: #6ee7b7;
    --accent-soft: rgba(16, 185, 129, 0.13);
    --accent-border: rgba(52, 211, 153, 0.24);
    --accent-glow: rgba(16, 185, 129, 0.26);
    --orb-a: rgba(16, 185, 129, 0.10);
    --orb-b: rgba(20, 184, 166, 0.07);
  }

  [data-theme="crimson"] {
    --bg-canvas: #100c0e;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(225, 29, 72, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(244, 63, 94, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #140f11 0%, #0c090a 100%);
    --bg-sidebar: rgba(20, 15, 17, 0.74);
    --bg-surface: rgba(29, 22, 25, 0.60);
    --bg-surface-hover: rgba(38, 29, 33, 0.72);
    --bg-popover: rgba(24, 18, 21, 0.97);
    --accent-primary: #e11d48;
    --accent-primary-hover: #f43f5e;
    --accent-text: #fda4af;
    --accent-soft: rgba(225, 29, 72, 0.14);
    --accent-border: rgba(251, 113, 133, 0.24);
    --accent-glow: rgba(225, 29, 72, 0.28);
    --orb-a: rgba(225, 29, 72, 0.10);
    --orb-b: rgba(251, 113, 133, 0.06);
  }

  [data-theme="amethyst"] {
    --bg-canvas: #0e0c12;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(168, 85, 247, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(192, 132, 252, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #120f18 0%, #0a080d 100%);
    --bg-sidebar: rgba(18, 15, 24, 0.74);
    --bg-surface: rgba(27, 23, 35, 0.60);
    --bg-surface-hover: rgba(35, 30, 46, 0.72);
    --bg-popover: rgba(22, 19, 29, 0.97);
    --accent-primary: #9333ea;
    --accent-primary-hover: #a855f7;
    --accent-text: #d8b4fe;
    --accent-soft: rgba(168, 85, 247, 0.14);
    --accent-border: rgba(192, 132, 252, 0.24);
    --accent-glow: rgba(147, 51, 234, 0.28);
    --orb-a: rgba(168, 85, 247, 0.10);
    --orb-b: rgba(217, 70, 239, 0.06);
  }

  [data-theme="aurora"] {
    --bg-canvas: #0a1011;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(20, 184, 166, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(6, 182, 212, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0d1416 0%, #080c0d 100%);
    --bg-sidebar: rgba(13, 20, 22, 0.74);
    --bg-surface: rgba(20, 29, 32, 0.60);
    --bg-surface-hover: rgba(26, 38, 42, 0.72);
    --bg-popover: rgba(16, 24, 27, 0.97);
    --accent-primary: #0d9488;
    --accent-primary-hover: #14b8a6;
    --accent-text: #5eead4;
    --accent-soft: rgba(20, 184, 166, 0.13);
    --accent-border: rgba(45, 212, 191, 0.24);
    --accent-glow: rgba(13, 148, 136, 0.26);
    --orb-a: rgba(20, 184, 166, 0.10);
    --orb-b: rgba(6, 182, 212, 0.07);
  }

  [data-theme="espresso"] {
    --bg-canvas: #100e0d;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(234, 88, 12, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(245, 158, 11, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #141210 0%, #0c0a09 100%);
    --bg-sidebar: rgba(20, 18, 16, 0.74);
    --bg-surface: rgba(29, 26, 24, 0.60);
    --bg-surface-hover: rgba(38, 34, 31, 0.72);
    --bg-popover: rgba(24, 22, 20, 0.97);
    --accent-primary: #ea580c;
    --accent-primary-hover: #f97316;
    --accent-text: #fdba74;
    --accent-soft: rgba(249, 115, 22, 0.13);
    --accent-border: rgba(251, 146, 60, 0.24);
    --accent-glow: rgba(234, 88, 12, 0.26);
    --orb-a: rgba(234, 88, 12, 0.09);
    --orb-b: rgba(245, 158, 11, 0.06);
  }

  [data-theme="terracotta"] {
    --bg-canvas: #100d0c;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(220, 38, 38, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(249, 115, 22, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #15100f 0%, #0c0908 100%);
    --bg-sidebar: rgba(21, 16, 15, 0.74);
    --bg-surface: rgba(30, 24, 22, 0.60);
    --bg-surface-hover: rgba(39, 31, 29, 0.72);
    --bg-popover: rgba(25, 20, 18, 0.97);
    --accent-primary: #dc2626;
    --accent-primary-hover: #ef4444;
    --accent-text: #fca5a5;
    --accent-soft: rgba(239, 68, 68, 0.13);
    --accent-border: rgba(248, 113, 113, 0.24);
    --accent-glow: rgba(220, 38, 38, 0.26);
    --orb-a: rgba(220, 38, 38, 0.09);
    --orb-b: rgba(249, 115, 22, 0.06);
  }

  [data-theme="nord"] {
    --bg-canvas: #0e1218;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(59, 130, 246, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(56, 189, 248, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #121720 0%, #0b0e14 100%);
    --bg-sidebar: rgba(18, 23, 32, 0.74);
    --bg-surface: rgba(26, 33, 45, 0.60);
    --bg-surface-hover: rgba(33, 42, 57, 0.72);
    --bg-popover: rgba(21, 27, 37, 0.97);
    --accent-primary: #3b82f6;
    --accent-primary-hover: #60a5fa;
    --accent-text: #93c5fd;
    --accent-soft: rgba(59, 130, 246, 0.13);
    --accent-border: rgba(147, 197, 253, 0.24);
    --accent-glow: rgba(59, 130, 246, 0.26);
    --orb-a: rgba(59, 130, 246, 0.10);
    --orb-b: rgba(56, 189, 248, 0.06);
  }

  [data-theme="sakura"] {
    --bg-canvas: #100c10;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(219, 39, 119, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(168, 85, 247, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #140f14 0%, #0c090c 100%);
    --bg-sidebar: rgba(20, 15, 20, 0.74);
    --bg-surface: rgba(29, 23, 29, 0.60);
    --bg-surface-hover: rgba(38, 30, 38, 0.72);
    --bg-popover: rgba(24, 19, 24, 0.97);
    --accent-primary: #db2777;
    --accent-primary-hover: #ec4899;
    --accent-text: #f9a8d4;
    --accent-soft: rgba(236, 72, 153, 0.14);
    --accent-border: rgba(244, 114, 182, 0.24);
    --accent-glow: rgba(219, 39, 119, 0.28);
    --orb-a: rgba(219, 39, 119, 0.10);
    --orb-b: rgba(168, 85, 247, 0.06);
  }

  /* Novos Temas Escuros */
  [data-theme="sage"] {
    --bg-canvas: #0d1210;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(109, 169, 141, 0.11) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(134, 197, 167, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #111815 0%, #0a0f0d 100%);
    --bg-sidebar: rgba(16, 23, 20, 0.76);
    --bg-surface: rgba(23, 33, 29, 0.62);
    --bg-surface-hover: rgba(30, 43, 38, 0.74);
    --bg-popover: rgba(19, 27, 24, 0.97);
    --accent-primary: #4e9676;
    --accent-primary-hover: #64ad8c;
    --accent-text: #9ed9be;
    --accent-soft: rgba(109, 169, 141, 0.15);
    --accent-border: rgba(134, 197, 167, 0.26);
    --accent-glow: rgba(78, 150, 118, 0.28);
    --orb-a: rgba(109, 169, 141, 0.10);
    --orb-b: rgba(74, 134, 108, 0.07);
  }

  [data-theme="twilight"] {
    --bg-canvas: #0f0d18;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(139, 124, 246, 0.11) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(167, 139, 250, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #141122 0%, #0b0912 100%);
    --bg-sidebar: rgba(19, 16, 31, 0.76);
    --bg-surface: rgba(26, 23, 41, 0.62);
    --bg-surface-hover: rgba(34, 30, 54, 0.74);
    --bg-popover: rgba(22, 19, 36, 0.97);
    --accent-primary: #7c6cf0;
    --accent-primary-hover: #9284f7;
    --accent-text: #c4b5fd;
    --accent-soft: rgba(139, 124, 246, 0.15);
    --accent-border: rgba(167, 139, 250, 0.26);
    --accent-glow: rgba(124, 108, 240, 0.28);
    --orb-a: rgba(139, 124, 246, 0.11);
    --orb-b: rgba(192, 132, 252, 0.07);
  }

  [data-theme="obsidian-carmine"] {
    --bg-canvas: #09080a;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(220, 38, 69, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(159, 18, 57, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #0d0b0e 0%, #070608 100%);
    --bg-sidebar: rgba(15, 13, 16, 0.78);
    --bg-surface: rgba(21, 18, 21, 0.66);
    --bg-surface-hover: rgba(30, 24, 29, 0.78);
    --bg-popover: rgba(18, 15, 18, 0.98);
    --accent-primary: #cf1f42;
    --accent-primary-hover: #e53558;
    --accent-text: #fda4af;
    --accent-soft: rgba(220, 38, 69, 0.15);
    --accent-border: rgba(244, 63, 94, 0.26);
    --accent-glow: rgba(207, 31, 66, 0.30);
    --orb-a: rgba(220, 38, 69, 0.10);
    --orb-b: rgba(136, 19, 55, 0.07);
  }

  [data-theme="graphite-amber"] {
    --bg-canvas: #111215;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(217, 119, 6, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(245, 158, 11, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #16171b 0%, #0e0f12 100%);
    --bg-sidebar: rgba(21, 22, 26, 0.76);
    --bg-surface: rgba(28, 29, 34, 0.64);
    --bg-surface-hover: rgba(37, 39, 46, 0.76);
    --bg-popover: rgba(24, 25, 30, 0.97);
    --accent-primary: #d97706;
    --accent-primary-hover: #f59e0b;
    --accent-text: #fcd34d;
    --accent-soft: rgba(245, 158, 11, 0.14);
    --accent-border: rgba(251, 191, 36, 0.25);
    --accent-glow: rgba(217, 119, 6, 0.28);
    --orb-a: rgba(217, 119, 6, 0.09);
    --orb-b: rgba(245, 158, 11, 0.06);
  }

  [data-theme="onyx"] {
    --bg-canvas: #0b0c0e;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(148, 163, 184, 0.08) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(203, 213, 225, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #101216 0%, #090a0c 100%);
    --bg-sidebar: rgba(16, 18, 22, 0.78);
    --bg-surface: rgba(23, 25, 31, 0.66);
    --bg-surface-hover: rgba(32, 35, 43, 0.78);
    --bg-popover: rgba(20, 22, 27, 0.98);
    --accent-primary: #64748b;
    --accent-primary-hover: #94a3b8;
    --accent-text: #e2e8f0;
    --accent-soft: rgba(148, 163, 184, 0.15);
    --accent-border: rgba(203, 213, 225, 0.26);
    --accent-glow: rgba(148, 163, 184, 0.22);
    --orb-a: rgba(148, 163, 184, 0.08);
    --orb-b: rgba(100, 116, 139, 0.06);
  }

  [data-theme="honey-brass"] {
    --bg-canvas: #12100c;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(234, 179, 8, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(202, 138, 4, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #17140f 0%, #0e0c09 100%);
    --bg-sidebar: rgba(22, 19, 14, 0.76);
    --bg-surface: rgba(30, 27, 20, 0.64);
    --bg-surface-hover: rgba(40, 35, 26, 0.76);
    --bg-popover: rgba(26, 23, 17, 0.97);
    --accent-primary: #ca8a04;
    --accent-primary-hover: #eab308;
    --accent-text: #fde047;
    --accent-soft: rgba(234, 179, 8, 0.14);
    --accent-border: rgba(250, 204, 21, 0.25);
    --accent-glow: rgba(202, 138, 4, 0.26);
    --orb-a: rgba(234, 179, 8, 0.09);
    --orb-b: rgba(161, 98, 7, 0.06);
  }

  [data-theme="olive-night"] {
    --bg-canvas: #0e110c;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(132, 169, 76, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(101, 163, 13, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #131710 0%, #0a0d09 100%);
    --bg-sidebar: rgba(18, 22, 15, 0.76);
    --bg-surface: rgba(24, 30, 21, 0.64);
    --bg-surface-hover: rgba(33, 41, 29, 0.76);
    --bg-popover: rgba(21, 26, 18, 0.97);
    --accent-primary: #6f9439;
    --accent-primary-hover: #84a94c;
    --accent-text: #bef264;
    --accent-soft: rgba(132, 169, 76, 0.15);
    --accent-border: rgba(163, 201, 103, 0.26);
    --accent-glow: rgba(111, 148, 57, 0.26);
    --orb-a: rgba(132, 169, 76, 0.10);
    --orb-b: rgba(77, 124, 15, 0.06);
  }

  [data-theme="petrol"] {
    --bg-canvas: #091114;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(8, 145, 178, 0.11) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(34, 211, 238, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0d171c 0%, #070d10 100%);
    --bg-sidebar: rgba(12, 22, 27, 0.76);
    --bg-surface: rgba(18, 31, 37, 0.64);
    --bg-surface-hover: rgba(24, 41, 49, 0.76);
    --bg-popover: rgba(15, 26, 31, 0.97);
    --accent-primary: #0891b2;
    --accent-primary-hover: #06b6d4;
    --accent-text: #67e8f9;
    --accent-soft: rgba(6, 182, 212, 0.14);
    --accent-border: rgba(34, 211, 238, 0.25);
    --accent-glow: rgba(8, 145, 178, 0.28);
    --orb-a: rgba(8, 145, 178, 0.11);
    --orb-b: rgba(14, 116, 144, 0.07);
  }

  [data-theme="cobalt"] {
    --bg-canvas: #0b0f1a;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(79, 124, 255, 0.11) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(99, 102, 241, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #101627 0%, #080c14 100%);
    --bg-sidebar: rgba(15, 21, 36, 0.76);
    --bg-surface: rgba(21, 28, 46, 0.64);
    --bg-surface-hover: rgba(28, 38, 62, 0.76);
    --bg-popover: rgba(18, 24, 40, 0.97);
    --accent-primary: #456ef5;
    --accent-primary-hover: #5c83ff;
    --accent-text: #93b4ff;
    --accent-soft: rgba(79, 124, 255, 0.15);
    --accent-border: rgba(122, 160, 255, 0.26);
    --accent-glow: rgba(69, 110, 245, 0.28);
    --orb-a: rgba(79, 124, 255, 0.11);
    --orb-b: rgba(99, 102, 241, 0.07);
  }

  [data-theme="paper"] {
    --bg-canvas: #f4f1ea;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(253, 230, 138, 0.22) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(199, 210, 254, 0.20) 0%, transparent 55%),
      linear-gradient(180deg, #f7f4ed 0%, #ede8dc 100%);
    --bg-sidebar: rgba(245, 241, 233, 0.78);
    --bg-surface: rgba(255, 255, 255, 0.76);
    --bg-surface-hover: rgba(255, 255, 255, 0.90);
    --bg-popover: rgba(255, 254, 251, 0.98);
    --bg-inset: rgba(24, 24, 27, 0.042);
    --bg-inset-hover: rgba(24, 24, 27, 0.06);
    --ring-track: rgba(24, 24, 27, 0.09);
    --nav-active-bg: rgba(24, 24, 27, 0.065);
    --border-subtle: rgba(24, 24, 27, 0.08);
    --border-strong: rgba(24, 24, 27, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.9);
    --text-main: #18181b;
    --text-sec: #3f3f46;
    --text-muted: #6b6b74;
    --text-faint: #a1a1aa;
    --accent-primary: #4f46e5;
    --accent-primary-hover: #4338ca;
    --accent-text: #4338ca;
    --accent-soft: rgba(79, 70, 229, 0.11);
    --accent-border: rgba(79, 70, 229, 0.24);
    --accent-glow: rgba(79, 70, 229, 0.18);
    --orb-a: rgba(251, 191, 36, 0.12);
    --orb-b: rgba(99, 102, 241, 0.09);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.72);
    --shadow-soft: 0 1px 2px rgba(24, 24, 27, 0.04), 0 6px 18px -10px rgba(24, 24, 27, 0.10);
    --card-shadow: 0 2px 4px rgba(24, 24, 27, 0.04), 0 14px 30px -14px rgba(24, 24, 27, 0.16);
    --shadow-pop: 0 4px 10px rgba(24, 24, 27, 0.05), 0 22px 48px -14px rgba(24, 24, 27, 0.20);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  [data-theme="crystal"] {
    --bg-canvas: #edf3fa;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(186, 230, 253, 0.30) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(199, 210, 254, 0.22) 0%, transparent 55%),
      linear-gradient(180deg, #f3f8fd 0%, #e5effa 100%);
    --bg-sidebar: rgba(238, 245, 253, 0.78);
    --bg-surface: rgba(255, 255, 255, 0.75);
    --bg-surface-hover: rgba(255, 255, 255, 0.90);
    --bg-popover: rgba(252, 254, 255, 0.98);
    --bg-inset: rgba(15, 23, 42, 0.042);
    --bg-inset-hover: rgba(15, 23, 42, 0.06);
    --ring-track: rgba(15, 23, 42, 0.09);
    --nav-active-bg: rgba(15, 23, 42, 0.06);
    --border-subtle: rgba(15, 23, 42, 0.08);
    --border-strong: rgba(15, 23, 42, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.9);
    --text-main: #0f172a;
    --text-sec: #334155;
    --text-muted: #5b6b80;
    --text-faint: #94a3b8;
    --accent-primary: #0284c7;
    --accent-primary-hover: #0369a1;
    --accent-text: #0369a1;
    --accent-soft: rgba(2, 132, 199, 0.11);
    --accent-border: rgba(2, 132, 199, 0.24);
    --accent-glow: rgba(2, 132, 199, 0.18);
    --orb-a: rgba(56, 189, 248, 0.13);
    --orb-b: rgba(99, 102, 241, 0.09);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.78);
    --shadow-soft: 0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 18px -10px rgba(15, 23, 42, 0.10);
    --card-shadow: 0 2px 4px rgba(15, 23, 42, 0.04), 0 14px 30px -14px rgba(15, 23, 42, 0.15);
    --shadow-pop: 0 4px 10px rgba(15, 23, 42, 0.05), 0 22px 48px -14px rgba(15, 23, 42, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  /* Novos Temas Claros */
  [data-theme="matcha-light"] {
    --bg-canvas: #eef3ee;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(167, 214, 184, 0.28) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(203, 224, 208, 0.26) 0%, transparent 55%),
      linear-gradient(180deg, #f3f7f2 0%, #e5ede6 100%);
    --bg-sidebar: rgba(238, 244, 238, 0.80);
    --bg-surface: rgba(251, 253, 251, 0.78);
    --bg-surface-hover: rgba(255, 255, 255, 0.92);
    --bg-popover: rgba(251, 253, 251, 0.98);
    --bg-inset: rgba(20, 42, 30, 0.045);
    --bg-inset-hover: rgba(20, 42, 30, 0.068);
    --ring-track: rgba(20, 42, 30, 0.095);
    --nav-active-bg: rgba(20, 42, 30, 0.065);
    --border-subtle: rgba(20, 42, 30, 0.085);
    --border-strong: rgba(20, 42, 30, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.92);
    --text-main: #15241c;
    --text-sec: #344a3e;
    --text-muted: #587063;
    --text-faint: #8aa094;
    --accent-primary: #2f6f52;
    --accent-primary-hover: #245940;
    --accent-text: #22543d;
    --accent-soft: rgba(47, 111, 82, 0.11);
    --accent-border: rgba(47, 111, 82, 0.26);
    --accent-glow: rgba(47, 111, 82, 0.18);
    --orb-a: rgba(110, 180, 140, 0.14);
    --orb-b: rgba(47, 111, 82, 0.08);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.78);
    --shadow-soft: 0 1px 2px rgba(20, 42, 30, 0.04), 0 6px 18px -10px rgba(20, 42, 30, 0.10);
    --card-shadow: 0 2px 4px rgba(20, 42, 30, 0.04), 0 14px 30px -14px rgba(20, 42, 30, 0.15);
    --shadow-pop: 0 4px 10px rgba(20, 42, 30, 0.05), 0 22px 48px -14px rgba(20, 42, 30, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.10);
    --chip-review-fg: #047857;
  }

  [data-theme="nord-light"] {
    --bg-canvas: #eef2f7;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(180, 206, 234, 0.30) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(196, 214, 235, 0.24) 0%, transparent 55%),
      linear-gradient(180deg, #f3f6fa 0%, #e5ebf3 100%);
    --bg-sidebar: rgba(238, 242, 248, 0.80);
    --bg-surface: rgba(250, 252, 255, 0.78);
    --bg-surface-hover: rgba(255, 255, 255, 0.92);
    --bg-popover: rgba(250, 252, 255, 0.98);
    --bg-inset: rgba(30, 46, 66, 0.045);
    --bg-inset-hover: rgba(30, 46, 66, 0.068);
    --ring-track: rgba(30, 46, 66, 0.095);
    --nav-active-bg: rgba(30, 46, 66, 0.065);
    --border-subtle: rgba(30, 46, 66, 0.085);
    --border-strong: rgba(30, 46, 66, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.92);
    --text-main: #1b2636;
    --text-sec: #3b4b63;
    --text-muted: #5d6f89;
    --text-faint: #8e9fb6;
    --accent-primary: #3b6ea5;
    --accent-primary-hover: #2d5a8b;
    --accent-text: #2b5482;
    --accent-soft: rgba(59, 110, 165, 0.12);
    --accent-border: rgba(59, 110, 165, 0.26);
    --accent-glow: rgba(59, 110, 165, 0.18);
    --orb-a: rgba(136, 179, 224, 0.15);
    --orb-b: rgba(94, 129, 172, 0.09);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.80);
    --shadow-soft: 0 1px 2px rgba(27, 38, 54, 0.04), 0 6px 18px -10px rgba(27, 38, 54, 0.10);
    --card-shadow: 0 2px 4px rgba(27, 38, 54, 0.04), 0 14px 30px -14px rgba(27, 38, 54, 0.15);
    --shadow-pop: 0 4px 10px rgba(27, 38, 54, 0.05), 0 22px 48px -14px rgba(27, 38, 54, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  [data-theme="sand-light"] {
    --bg-canvas: #f4eee6;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(235, 206, 172, 0.30) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(224, 198, 174, 0.24) 0%, transparent 55%),
      linear-gradient(180deg, #f8f3ec 0%, #ebe2d6 100%);
    --bg-sidebar: rgba(244, 238, 229, 0.80);
    --bg-surface: rgba(253, 251, 248, 0.78);
    --bg-surface-hover: rgba(255, 254, 252, 0.92);
    --bg-popover: rgba(253, 251, 248, 0.98);
    --bg-inset: rgba(56, 36, 22, 0.045);
    --bg-inset-hover: rgba(56, 36, 22, 0.068);
    --ring-track: rgba(56, 36, 22, 0.095);
    --nav-active-bg: rgba(56, 36, 22, 0.065);
    --border-subtle: rgba(56, 36, 22, 0.09);
    --border-strong: rgba(56, 36, 22, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.90);
    --text-main: #241913;
    --text-sec: #4b3a30;
    --text-muted: #756154;
    --text-faint: #a69285;
    --accent-primary: #9a4e26;
    --accent-primary-hover: #7e3d1c;
    --accent-text: #85401d;
    --accent-soft: rgba(154, 78, 38, 0.11);
    --accent-border: rgba(154, 78, 38, 0.25);
    --accent-glow: rgba(154, 78, 38, 0.18);
    --orb-a: rgba(217, 154, 102, 0.14);
    --orb-b: rgba(154, 78, 38, 0.08);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.76);
    --shadow-soft: 0 1px 2px rgba(45, 28, 16, 0.04), 0 6px 18px -10px rgba(45, 28, 16, 0.10);
    --card-shadow: 0 2px 4px rgba(45, 28, 16, 0.04), 0 14px 30px -14px rgba(45, 28, 16, 0.16);
    --shadow-pop: 0 4px 10px rgba(45, 28, 16, 0.05), 0 22px 48px -14px rgba(45, 28, 16, 0.20);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  [data-theme="lavender-light"] {
    --bg-canvas: #f3f0f9;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(216, 200, 248, 0.32) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(226, 208, 245, 0.24) 0%, transparent 55%),
      linear-gradient(180deg, #f7f4fc 0%, #eae4f5 100%);
    --bg-sidebar: rgba(242, 238, 250, 0.80);
    --bg-surface: rgba(253, 252, 255, 0.78);
    --bg-surface-hover: rgba(255, 255, 255, 0.92);
    --bg-popover: rgba(253, 252, 255, 0.98);
    --bg-inset: rgba(38, 26, 66, 0.045);
    --bg-inset-hover: rgba(38, 26, 66, 0.068);
    --ring-track: rgba(38, 26, 66, 0.095);
    --nav-active-bg: rgba(38, 26, 66, 0.065);
    --border-subtle: rgba(38, 26, 66, 0.085);
    --border-strong: rgba(38, 26, 66, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.92);
    --text-main: #1d172c;
    --text-sec: #423859;
    --text-muted: #685c82;
    --text-faint: #9a8fb3;
    --accent-primary: #6d48c7;
    --accent-primary-hover: #5836ad;
    --accent-text: #5b38b2;
    --accent-soft: rgba(109, 72, 199, 0.11);
    --accent-border: rgba(109, 72, 199, 0.25);
    --accent-glow: rgba(109, 72, 199, 0.18);
    --orb-a: rgba(167, 139, 250, 0.15);
    --orb-b: rgba(192, 132, 252, 0.10);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.80);
    --shadow-soft: 0 1px 2px rgba(34, 24, 58, 0.04), 0 6px 18px -10px rgba(34, 24, 58, 0.10);
    --card-shadow: 0 2px 4px rgba(34, 24, 58, 0.04), 0 14px 30px -14px rgba(34, 24, 58, 0.15);
    --shadow-pop: 0 4px 10px rgba(34, 24, 58, 0.05), 0 22px 48px -14px rgba(34, 24, 58, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  [data-theme="rose-light"] {
    --bg-canvas: #f8f1f3;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(244, 198, 212, 0.30) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(246, 214, 206, 0.24) 0%, transparent 55%),
      linear-gradient(180deg, #fcf6f8 0%, #f1e6ea 100%);
    --bg-sidebar: rgba(248, 240, 243, 0.80);
    --bg-surface: rgba(255, 252, 253, 0.78);
    --bg-surface-hover: rgba(255, 255, 255, 0.92);
    --bg-popover: rgba(255, 252, 253, 0.98);
    --bg-inset: rgba(66, 24, 38, 0.045);
    --bg-inset-hover: rgba(66, 24, 38, 0.068);
    --ring-track: rgba(66, 24, 38, 0.095);
    --nav-active-bg: rgba(66, 24, 38, 0.065);
    --border-subtle: rgba(66, 24, 38, 0.085);
    --border-strong: rgba(66, 24, 38, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.92);
    --text-main: #28151c;
    --text-sec: #523540;
    --text-muted: #7a5c68;
    --text-faint: #ab8e99;
    --accent-primary: #be3455;
    --accent-primary-hover: #9f2644;
    --accent-text: #a12746;
    --accent-soft: rgba(190, 52, 85, 0.11);
    --accent-border: rgba(190, 52, 85, 0.25);
    --accent-glow: rgba(190, 52, 85, 0.18);
    --orb-a: rgba(244, 114, 150, 0.13);
    --orb-b: rgba(190, 52, 85, 0.08);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.80);
    --shadow-soft: 0 1px 2px rgba(48, 20, 30, 0.04), 0 6px 18px -10px rgba(48, 20, 30, 0.10);
    --card-shadow: 0 2px 4px rgba(48, 20, 30, 0.04), 0 14px 30px -14px rgba(48, 20, 30, 0.15);
    --shadow-pop: 0 4px 10px rgba(48, 20, 30, 0.05), 0 22px 48px -14px rgba(48, 20, 30, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.09);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.09);
    --chip-review-fg: #047857;
  }

  [data-theme="mint-light"] {
    --bg-canvas: #edf5f4;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(164, 224, 218, 0.30) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(186, 232, 224, 0.24) 0%, transparent 55%),
      linear-gradient(180deg, #f3faf9 0%, #e4f0ee 100%);
    --bg-sidebar: rgba(236, 246, 245, 0.80);
    --bg-surface: rgba(250, 254, 254, 0.78);
    --bg-surface-hover: rgba(255, 255, 255, 0.92);
    --bg-popover: rgba(250, 254, 254, 0.98);
    --bg-inset: rgba(16, 46, 44, 0.045);
    --bg-inset-hover: rgba(16, 46, 44, 0.068);
    --ring-track: rgba(16, 46, 44, 0.095);
    --nav-active-bg: rgba(16, 46, 44, 0.065);
    --border-subtle: rgba(16, 46, 44, 0.085);
    --border-strong: rgba(16, 46, 44, 0.16);
    --border-highlight: rgba(255, 255, 255, 0.92);
    --text-main: #122625;
    --text-sec: #314c4a;
    --text-muted: #547270;
    --text-faint: #87a3a0;
    --accent-primary: #0f766e;
    --accent-primary-hover: #115e59;
    --accent-text: #0f6861;
    --accent-soft: rgba(15, 118, 110, 0.11);
    --accent-border: rgba(15, 118, 110, 0.25);
    --accent-glow: rgba(15, 118, 110, 0.18);
    --orb-a: rgba(45, 212, 191, 0.14);
    --orb-b: rgba(15, 118, 110, 0.08);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.80);
    --shadow-soft: 0 1px 2px rgba(16, 46, 44, 0.04), 0 6px 18px -10px rgba(16, 46, 44, 0.10);
    --card-shadow: 0 2px 4px rgba(16, 46, 44, 0.04), 0 14px 30px -14px rgba(16, 46, 44, 0.15);
    --shadow-pop: 0 4px 10px rgba(16, 46, 44, 0.05), 0 22px 48px -14px rgba(16, 46, 44, 0.19);
    --chip-new-bg: rgba(37, 99, 235, 0.09);
    --chip-new-fg: #1d4ed8;
    --chip-learn-bg: rgba(225, 29, 72, 0.08);
    --chip-learn-fg: #be123c;
    --chip-review-bg: rgba(5, 150, 105, 0.10);
    --chip-review-fg: #047857;
  }

  body, html {
    background: var(--bg-canvas);
    color: var(--text-main);
    font-family: var(--font-ui);
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  :fullscreen { width: 100vw; height: 100vh; background: var(--bg-canvas); }
  ::backdrop { background: var(--bg-canvas); }
  ::selection { background: var(--accent-soft); color: var(--text-main); }
  button, input, select, textarea { font-family: inherit; }

  /* Pesos tipográficos equilibrados com Inter */
  .app-canvas .font-black { font-weight: 700; }
  .app-canvas .font-extrabold { font-weight: 600; }
  .app-canvas .uppercase.tracking-widest,
  .app-canvas .uppercase.tracking-wider { letter-spacing: 0.06em; }

  /* Pareamento display × UI: títulos com Plus Jakarta Sans, leitura com Inter */
  .font-display,
  .app-canvas :is(h1, h2) {
    font-family: var(--font-display);
    letter-spacing: -0.022em;
  }
  .app-canvas h3 { letter-spacing: -0.01em; }
  .app-canvas .font-mono,
  .app-mono { font-family: var(--font-mono); }
  .font-cjk { font-family: var(--font-cjk); }
  /* Métricas e contadores sempre com algarismos tabulares e alinhados */
  .tabular-nums,
  .app-num { font-variant-numeric: tabular-nums lining-nums; }

  .app-canvas button:focus:not(:focus-visible),
  .app-canvas [tabindex]:focus:not(:focus-visible) {
    outline: none;
  }

  .app-canvas :focus-visible {
    outline: 2px solid var(--accent-border);
    outline-offset: 2px;
    border-radius: 10px;
  }

  .app-canvas {
    background-color: var(--bg-canvas);
    color: var(--text-main);
    transition: background-color 0.3s ease, color 0.25s ease;
    text-rendering: optimizeLegibility;
  }

  /* Camada fixa única acelerada por GPU (evita repaint de background-attachment: fixed ao rolar) */
  .app-ambient-backdrop {
    position: fixed;
    inset: 0;
    background: var(--bg-canvas-grad);
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
    contain: strict;
    transform: translateZ(0);
  }
  .app-ambient-orb {
    position: absolute;
    border-radius: 9999px;
    filter: blur(120px);
    opacity: 0.58;
    transform: translateZ(0);
  }
  .app-ambient-orb-1 {
    top: -180px;
    left: 12%;
    width: 420px;
    height: 420px;
    background: var(--orb-a);
  }
  .app-ambient-orb-2 {
    bottom: -180px;
    right: 6%;
    width: 460px;
    height: 460px;
    background: var(--orb-b);
  }

  /* Superfícies Liquid Glass discretas (bordas finas, brilho superior e sombras em camadas) */
  .app-sidebar {
    background: var(--glass-sheen), var(--bg-sidebar);
    backdrop-filter: blur(20px) saturate(150%);
    -webkit-backdrop-filter: blur(20px) saturate(150%);
    border-color: var(--border-subtle);
    transition: background 0.3s ease, border-color 0.3s ease, width 0.28s var(--ease-out);
  }

  .vivid-card,
  .app-surface {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
    transition: background 0.2s ease, border-color 0.2s ease, transform 0.25s var(--ease-out), box-shadow 0.25s ease;
  }

  .vivid-card-hover:hover {
    background: var(--glass-sheen), var(--bg-surface-hover) !important;
    border-color: var(--border-strong) !important;
    transform: translateY(-1px);
    box-shadow: var(--glass-specular), var(--card-shadow);
  }
  .vivid-card-hover:active { transform: translateY(0) scale(0.995); }

  .app-inset {
    background-color: var(--bg-inset) !important;
    border-color: var(--border-subtle) !important;
  }

  .app-popover {
    background: var(--glass-sheen), var(--bg-popover) !important;
    backdrop-filter: blur(26px) saturate(165%) !important;
    -webkit-backdrop-filter: blur(26px) saturate(165%) !important;
    border-color: var(--border-strong) !important;
    box-shadow: var(--glass-specular), var(--shadow-pop) !important;
  }

  .app-btn-primary {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 55%), var(--accent-primary);
    color: #ffffff !important;
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 1px 2px rgba(0, 0, 0, 0.16), 0 6px 18px -10px var(--accent-glow);
    letter-spacing: -0.005em;
    transition: background-color 0.18s ease, transform 0.18s var(--ease-out), box-shadow 0.18s ease, filter 0.18s ease;
  }
  .app-btn-primary:hover:not(:disabled) {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.02) 55%), var(--accent-primary-hover);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 1px 2px rgba(0, 0, 0, 0.16), 0 10px 24px -10px var(--accent-glow);
    transform: translateY(-1px);
  }
  .app-btn-primary:active:not(:disabled) { transform: translateY(0) scale(0.985); }

  /* Controles segmentados Liquid Glass (7 Dias / 30 Dias / Tudo, Mês / Semana, etc.) */
  .glass-segment {
    background-color: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }

  .app-tooltip {
    background-color: var(--bg-popover);
    border-color: var(--border-strong);
    box-shadow: var(--shadow-soft);
  }

  /* Escala progressiva de 6 níveis para o Mapa de Calor (diferencia bem de 1 até 200+ revisões) */
  .heat-lv-1 {
    background-color: rgba(16, 185, 129, 0.16);
    border-color: rgba(16, 185, 129, 0.26);
  }
  .heat-lv-2 {
    background-color: rgba(16, 185, 129, 0.34);
    border-color: rgba(16, 185, 129, 0.44);
  }
  .heat-lv-3 {
    background-color: rgba(16, 185, 129, 0.56);
    border-color: rgba(16, 185, 129, 0.66);
  }
  .heat-lv-4 {
    background-color: rgba(16, 185, 129, 0.80);
    border-color: rgba(52, 211, 153, 0.85);
  }
  .heat-lv-5 {
    background-color: #34d399;
    border-color: #6ee7b7;
  }
  .heat-lv-6 {
    background-color: #a7f3d0;
    border-color: #d1fae5;
    box-shadow: 0 0 8px rgba(110, 231, 183, 0.55);
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .heat-lv-4 {
    background-color: #10b981;
    border-color: #059669;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .heat-lv-5 {
    background-color: #047857;
    border-color: #065f46;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .heat-lv-6 {
    background-color: #064e3b;
    border-color: #022c22;
    box-shadow: 0 0 6px rgba(6, 78, 59, 0.35);
  }

  .glass-segment-active {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0) 100%), var(--accent-soft) !important;
    color: var(--accent-text) !important;
    border: 1px solid var(--accent-border) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  /* Aba ativa neutra e discreta na navegação lateral (sem sobrecarregar de cor) */
  .glass-nav-active {
    background: var(--nav-active-bg);
    color: var(--text-main) !important;
    border: 1px solid var(--border-subtle);
    box-shadow: inset 0 1px 0 var(--border-highlight);
  }

  .glass-pill-accent {
    background: var(--accent-soft);
    color: var(--accent-text);
    border: 1px solid var(--accent-border);
  }

  .app-ghost {
    background-color: transparent;
    border: 1px solid transparent;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .app-ghost:hover {
    background-color: var(--bg-inset-hover);
    border-color: var(--border-subtle);
    color: var(--text-main);
  }

  .app-row-hover { transition: background-color 0.15s ease, color 0.15s ease; }
  .app-row-hover:hover { background-color: var(--bg-inset-hover); }
  .t-muted.app-row-hover:hover,
  .t-sec.app-row-hover:hover { color: var(--text-main); }
  .app-row-active {
    background: var(--nav-active-bg);
    border: 1px solid var(--border-subtle);
  }

  .app-menu-item { border-radius: 8px; transition: background-color 0.15s ease, color 0.15s ease; }
  .app-menu-item:hover { background-color: var(--bg-inset-hover); color: var(--text-main); }

  /* ================================================================
     CAMADA DE COMPONENTES (layout base, navegação e tela inicial)
     ================================================================ */

  /* Tipografia semântica ligada às variáveis do tema */
  .t-main { color: var(--text-main); }
  .t-sec { color: var(--text-sec); }
  .t-muted { color: var(--text-muted); }
  .t-faint { color: var(--text-faint); }
  .t-accent { color: var(--accent-text); }
  .t-accent-strong { color: var(--accent-primary); }

  .app-eyebrow {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.09em;
    line-height: 1.2;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .app-display {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 0.95;
    font-variant-numeric: tabular-nums lining-nums;
    color: var(--text-main);
  }

  .app-divider { border-color: var(--border-subtle) !important; }
  .app-divider-bg { background-color: var(--border-subtle); }
  .app-divide-y > * + * { border-top: 1px solid var(--border-subtle); }

  .app-checkbox-empty {
    background-color: var(--bg-inset);
    border-color: rgba(255, 255, 255, 0.28) !important;
    color: transparent;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-checkbox-empty {
    background-color: var(--bg-surface);
    border-color: rgba(15, 23, 42, 0.30) !important;
  }

  /* Estilos de acabamento dos cards de coleções e baralhos */
  .app-card-style-gradient {
    background:
      radial-gradient(320px circle at 0% 0%, rgba(var(--item-rgb, 129, 140, 248), 0.18) 0%, transparent 62%),
      radial-gradient(240px circle at 100% 100%, rgba(var(--item-rgb, 129, 140, 248), 0.10) 0%, transparent 65%),
      var(--glass-sheen),
      var(--bg-surface) !important;
    border-color: rgba(var(--item-rgb, 129, 140, 248), 0.24) !important;
  }
  .app-card-style-gradient.vivid-card-hover:hover {
    background:
      radial-gradient(340px circle at 0% 0%, rgba(var(--item-rgb, 129, 140, 248), 0.24) 0%, transparent 62%),
      radial-gradient(260px circle at 100% 100%, rgba(var(--item-rgb, 129, 140, 248), 0.14) 0%, transparent 65%),
      var(--glass-sheen),
      var(--bg-surface-hover) !important;
    border-color: rgba(var(--item-rgb, 129, 140, 248), 0.38) !important;
  }

  .app-card-style-accent-border {
    position: relative;
    border-color: rgba(var(--item-rgb, 129, 140, 248), 0.42) !important;
    box-shadow:
      inset 0 2px 0 rgba(var(--item-rgb, 129, 140, 248), 0.72),
      var(--shadow-soft) !important;
  }
  .app-card-style-accent-border.vivid-card-hover:hover {
    border-color: rgba(var(--item-rgb, 129, 140, 248), 0.65) !important;
    box-shadow:
      inset 0 2px 0 rgba(var(--item-rgb, 129, 140, 248), 0.92),
      0 14px 32px -18px rgba(var(--item-rgb, 129, 140, 248), 0.42),
      var(--card-shadow) !important;
  }

  .app-card-style-minimal {
    background: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border-color: var(--border-strong) !important;
    box-shadow: none !important;
    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.22s var(--ease-out);
  }
  .app-card-style-minimal.vivid-card-hover:hover {
    background: var(--bg-inset) !important;
    border-color: rgba(var(--item-rgb, 129, 140, 248), 0.45) !important;
    transform: translateY(-1px);
    box-shadow: var(--shadow-soft) !important;
  }

  /* Etiqueta curta opcional exibida discretamente no card */
  .app-item-badge {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    height: 19px;
    padding: 0 7px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.015em;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    background-color: rgba(var(--item-rgb, 129, 140, 248), 0.14);
    border: 1px solid rgba(var(--item-rgb, 129, 140, 248), 0.28);
    color: var(--text-sec);
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-item-badge {
    background-color: rgba(var(--item-rgb, 79, 70, 229), 0.11);
    border-color: rgba(var(--item-rgb, 79, 70, 229), 0.26);
    color: var(--text-main);
  }

  /* Campos de texto com anel de foco suave */
  .app-input {
    background: var(--glass-sheen), var(--bg-surface);
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    border: 1px solid var(--border-subtle);
    color: var(--text-main);
    box-shadow: var(--glass-specular);
    transition: border-color 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  }
  .app-input::placeholder { color: var(--text-faint); }
  .app-input:hover { border-color: var(--border-strong); }
  .app-input:focus {
    outline: none;
    border-color: var(--accent-border);
    box-shadow: var(--glass-specular), 0 0 0 3px var(--accent-soft);
  }

  /* Botões secundário e de ícone */
  .app-btn-secondary {
    background: var(--glass-sheen), var(--bg-surface);
    backdrop-filter: blur(16px) saturate(140%);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    border: 1px solid var(--border-subtle);
    color: var(--text-sec);
    box-shadow: var(--glass-specular), var(--shadow-soft);
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s var(--ease-out);
  }
  .app-btn-secondary:hover:not(:disabled) {
    background: var(--glass-sheen), var(--bg-surface-hover);
    border-color: var(--border-strong);
    color: var(--text-main);
  }
  .app-btn-secondary:active:not(:disabled) { transform: scale(0.98); }

  .app-btn-soft {
    background-color: var(--bg-inset);
    border: 1px solid var(--border-subtle);
    color: var(--text-sec);
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.15s var(--ease-out);
  }
  .app-btn-soft:hover:not(:disabled) {
    background-color: var(--bg-inset-hover);
    border-color: var(--border-strong);
    color: var(--text-main);
  }
  .app-btn-soft:active:not(:disabled) { transform: scale(0.97); }

  .app-btn-disabled {
    background-color: var(--bg-inset);
    border: 1px solid var(--border-subtle);
    color: var(--text-faint);
    cursor: not-allowed;
  }

  .app-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    color: var(--text-muted);
    background-color: transparent;
    border: 1px solid transparent;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.15s var(--ease-out);
  }
  .app-icon-btn:hover {
    color: var(--text-main);
    background-color: var(--bg-inset-hover);
    border-color: transparent;
  }
  .app-icon-btn:active { transform: scale(0.94); }
  .app-icon-btn.is-active {
    color: var(--text-main);
    background-color: var(--nav-active-bg);
    border-color: var(--border-strong);
  }
  .app-icon-btn.is-danger { color: #fb7185; }
  .app-icon-btn.is-danger:hover { color: #f43f5e; background-color: rgba(244, 63, 94, 0.10); border-color: rgba(244, 63, 94, 0.18); }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-icon-btn.is-danger { color: #e11d48; }

  /* Navegação lateral com indicador de aba ativa (leve: sem contorno pesado) */
  .app-nav-item {
    position: relative;
    color: var(--text-muted);
    border: 1px solid transparent;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .app-nav-item .app-nav-icon { opacity: 0.85; }
  .app-nav-item:hover { color: var(--text-main); background-color: var(--bg-inset-hover); }
  .app-nav-item:hover .app-nav-icon { opacity: 1; }
  .app-nav-item.is-active {
    color: var(--text-main);
    font-weight: 600;
    background: var(--nav-active-bg);
    border-color: transparent;
    box-shadow: inset 0 0 0 1px var(--border-subtle);
  }
  .app-nav-item.is-active::before {
    content: '';
    position: absolute;
    left: -12px;
    top: 50%;
    width: 2px;
    height: 16px;
    border-radius: 0 2px 2px 0;
    background: var(--accent-primary);
    transform: translateY(-50%);
  }
  .app-nav-item.is-active .app-nav-icon { color: var(--accent-primary); opacity: 1; }

  /* Árvore de coleções */
  .app-tree-item {
    color: var(--text-muted);
    transition: background-color 0.15s ease, color 0.15s ease;
  }
  .app-tree-item:hover { color: var(--text-main); background-color: var(--bg-inset-hover); }
  .app-tree-item.is-active {
    color: var(--text-main);
    background-color: var(--accent-soft);
    box-shadow: inset 0 0 0 1px var(--accent-border);
  }
  .app-tree-guide { border-color: var(--border-subtle) !important; }

  /* Chips e contadores */
  .app-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 6px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    background-color: var(--bg-inset);
    color: var(--text-sec);
    border: 1px solid var(--border-subtle);
  }
  .app-chip-accent { background-color: var(--accent-soft); color: var(--accent-text); border-color: var(--accent-border); }
  .chip-new { background-color: var(--chip-new-bg); color: var(--chip-new-fg); border-color: transparent; }
  .chip-learn { background-color: var(--chip-learn-bg); color: var(--chip-learn-fg); border-color: transparent; }
  .chip-review { background-color: var(--chip-review-bg); color: var(--chip-review-fg); border-color: transparent; }
  .dot-new { background-color: var(--chip-new-fg); }
  .dot-learn { background-color: var(--chip-learn-fg); }
  .dot-review { background-color: var(--chip-review-fg); }

  /* Barra de progresso (trilho discreto, preenchimento nítido sem brilho excessivo) */
  .app-progress {
    position: relative;
    width: 100%;
    height: 6px;
    border-radius: 999px;
    overflow: hidden;
    background-color: var(--ring-track);
  }
  .app-progress-sm { height: 4px; }
  .app-progress-bar {
    height: 100%;
    min-width: 0;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-primary-hover) 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 8px -2px var(--accent-glow);
    transition: width 0.7s var(--ease-out);
  }

  /* Ofensiva (chama acesa / apagada) */
  .streak-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    border-radius: 11px;
    border: 1px solid var(--border-subtle);
    background-color: var(--bg-inset);
    color: var(--text-sec);
    font-variant-numeric: tabular-nums;
    transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease, transform 0.18s var(--ease-out);
  }
  .streak-chip:hover { border-color: var(--border-strong); color: var(--text-main); }
  .streak-chip:active { transform: scale(0.97); }
  .streak-chip.is-lit {
    color: #fbbf24;
    border-color: rgba(251, 146, 60, 0.22);
    background: linear-gradient(135deg, rgba(249, 115, 22, 0.12) 0%, rgba(244, 63, 94, 0.06) 100%);
  }
  .streak-chip.is-lit:hover { border-color: rgba(251, 146, 60, 0.45); color: #fcd34d; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .streak-chip.is-lit { color: #c2410c; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .streak-chip.is-lit:hover { color: #9a3412; }
  .streak-flame {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    color: var(--text-muted);
    background-color: var(--bg-inset-hover);
  }
  .streak-chip.is-lit .streak-flame {
    color: #ffffff;
    background: linear-gradient(140deg, #fb923c 0%, #f97316 45%, #f43f5e 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 4px 14px -4px rgba(249, 115, 22, 0.6);
  }

  /* Cartão de destaque (resumo principal) com halo do acento do tema */
  .app-hero-card {
    overflow: hidden;
    isolation: isolate;
  }
  .app-hero-card:not([class*="absolute"]):not([class*="fixed"]):not([class*="sticky"]) {
    position: relative;
  }
  .app-hero-card::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background:
      radial-gradient(420px circle at 100% 0%, var(--accent-soft) 0%, transparent 62%),
      radial-gradient(260px circle at 0% 100%, var(--accent-soft) 0%, transparent 70%);
    opacity: 0.9;
  }

  /* Faixa superior luminosa nos cartões */
  .app-card-sheen:not([class*="absolute"]):not([class*="fixed"]):not([class*="sticky"]) {
    position: relative;
  }
  .app-card-sheen::after {
    content: '';
    position: absolute;
    left: 16px;
    right: 16px;
    top: 0;
    height: 1px;
    pointer-events: none;
    background: linear-gradient(90deg, transparent 0%, var(--border-highlight) 50%, transparent 100%);
    opacity: 0.9;
  }

  /* Ícone em bloco (coleções e baralhos) */
  .app-tile-icon {
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 6px 16px -8px rgba(0, 0, 0, 0.45);
  }

  /* Popover de menus contextuais */
  .app-menu {
    background: var(--glass-sheen), var(--bg-popover) !important;
    backdrop-filter: blur(28px) saturate(170%);
    -webkit-backdrop-filter: blur(28px) saturate(170%);
    border: 1px solid var(--border-strong) !important;
    box-shadow: var(--glass-specular), var(--shadow-pop);
    transform-origin: top right;
    animation: menuIn 0.16s var(--ease-out);
  }
  .app-menu-up { transform-origin: bottom left; }
  @keyframes menuIn {
    0% { opacity: 0; transform: translateY(-4px) scale(0.97); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* Modais, formulários internos, botões de perigo e badges semânticas */
  .app-modal-backdrop {
    background-color: rgba(5, 7, 11, 0.72);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    animation: backdropIn 0.18s ease-out;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-modal-backdrop {
    background-color: rgba(15, 23, 42, 0.36);
  }
  @keyframes backdropIn {
    0% { opacity: 0; }
    100% { opacity: 1; }
  }

  .app-modal {
    background: var(--glass-sheen), var(--bg-popover);
    backdrop-filter: blur(28px) saturate(165%);
    -webkit-backdrop-filter: blur(28px) saturate(165%);
    border: 1px solid var(--border-strong);
    box-shadow: var(--glass-specular), var(--shadow-pop);
    animation: modalIn 0.2s var(--ease-out);
  }
  @keyframes modalIn {
    0% { opacity: 0; transform: translateY(8px) scale(0.98); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  .app-field-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-sec);
    margin-bottom: 6px;
  }
  .app-field-label:not([class*="flex"]) { display: block; }

  .app-input-inset {
    background-color: var(--bg-inset);
    border: 1px solid var(--border-subtle);
    color: var(--text-main);
    transition: border-color 0.15s ease, box-shadow 0.2s ease, background-color 0.15s ease;
  }
  .app-input-inset::placeholder { color: var(--text-faint); }
  .app-input-inset:hover { border-color: var(--border-strong); }
  .app-input-inset:focus,
  .app-input-inset:focus-within {
    outline: none;
    border-color: var(--accent-border);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .app-editor-surface:empty::before {
    content: attr(data-placeholder);
    color: var(--text-faint);
    pointer-events: none;
  }

  .app-btn-danger {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 60%), #e11d48;
    color: #ffffff !important;
    border: 1px solid rgba(255, 255, 255, 0.10);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 22px -10px rgba(225, 29, 72, 0.55);
    transition: background-color 0.18s ease, transform 0.18s var(--ease-out), box-shadow 0.18s ease;
  }
  .app-btn-danger:hover:not(:disabled) {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.02) 60%), #f43f5e;
    transform: translateY(-1px);
  }
  .app-btn-danger:active:not(:disabled) { transform: translateY(0) scale(0.985); }

  .app-btn-danger-soft {
    background-color: rgba(244, 63, 94, 0.10);
    border: 1px solid rgba(244, 63, 94, 0.22);
    color: #fb7185;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }
  .app-btn-danger-soft:hover:not(:disabled) {
    background-color: rgba(244, 63, 94, 0.16);
    border-color: rgba(244, 63, 94, 0.36);
    color: #fda4af;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-btn-danger-soft { color: #be123c; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-btn-danger-soft:hover:not(:disabled) { color: #9f1239; }

  .app-kbd {
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border-radius: 6px;
    font-size: 10.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    background-color: var(--bg-inset);
    border: 1px solid var(--border-strong);
    color: var(--text-muted);
    box-shadow: inset 0 -1px 0 var(--border-subtle);
  }
  .app-kbd:not(.hidden) { display: inline-flex; }

  /* Grade de resumo (Bento) responsiva considerando a barra lateral:
     celular → pilha; tablet → 2 colunas; desktop → herói alto + métricas empilhadas + agenda */
  .dash-bento {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  @media (min-width: 520px) {
    .dash-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dash-bento > .dash-bento-hero,
    .dash-bento > .dash-bento-agenda { grid-column: span 2 / span 2; }
  }
  @media (min-width: 1180px) {
    .dash-bento {
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.92fr) minmax(0, 1.08fr);
      grid-template-rows: auto auto;
      gap: 16px;
    }
    .dash-bento > .dash-bento-hero { grid-column: 1; grid-row: 1 / span 2; }
    .dash-bento > .dash-bento-goal { grid-column: 2; grid-row: 1; }
    .dash-bento > .dash-bento-streak { grid-column: 2; grid-row: 2; }
    .dash-bento > .dash-bento-agenda { grid-column: 3; grid-row: 1 / span 2; }
    .dash-bento > * { height: 100%; }
  }

  /* Grade fluida de coleções e baralhos */
  .dash-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 248px), 1fr));
    gap: 16px;
  }

  /* Cabeçalho da tela inicial: responsivo sem botões órfãos */
  .dash-head {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .dash-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .dash-toolbar .vivid-card-hover:hover {
    transform: none;
  }
  .dash-toolbar > .dash-search { flex: 1 1 180px; min-width: 0; }
  .dash-toolbar > .dash-sort { flex: 0 0 auto; }
  .dash-toolbar > .dash-action { flex: 1 1 calc(50% - 4px); }
  @media (min-width: 540px) {
    .dash-toolbar > .dash-search { flex: 1 1 100%; }
    .dash-toolbar > .dash-sort { margin-right: auto; }
    .dash-toolbar > .dash-action { flex: 0 0 auto; }
  }
  @media (min-width: 1240px) {
    .dash-head { flex-direction: row; align-items: flex-end; justify-content: space-between; }
    .dash-toolbar { flex-wrap: nowrap; }
    .dash-toolbar > .dash-search { flex: 0 1 264px; width: 264px; }
    .dash-toolbar > .dash-sort { margin-right: 0; }
  }

  /* Dock de navegação inferior no celular */
  .app-mobile-dock {
    background: var(--glass-sheen), var(--bg-popover);
    backdrop-filter: blur(24px) saturate(170%);
    -webkit-backdrop-filter: blur(24px) saturate(170%);
    border: 1px solid var(--border-subtle);
    box-shadow: var(--glass-specular), var(--shadow-pop);
  }
  .app-dock-item {
    color: var(--text-muted);
    transition: color 0.15s ease, background-color 0.2s ease, transform 0.15s var(--ease-out);
  }
  .app-dock-item:active { transform: scale(0.95); }
  .app-dock-item.is-active {
    color: var(--accent-text);
    background-color: var(--accent-soft);
    font-weight: 600;
  }

  .pb-safe { padding-bottom: max(8px, env(safe-area-inset-bottom)); }
  .mb-safe { margin-bottom: max(10px, env(safe-area-inset-bottom)); }

  /* Anel de progresso da meta diária */
  .app-ring-track { stroke: var(--ring-track); }
  .app-ring-value {
    stroke: var(--accent-primary);
    transition: stroke-dashoffset 0.8s var(--ease-out);
    filter: drop-shadow(0 0 6px var(--accent-glow));
  }

  /* ================================================================
     CAMADA DE REFINAMENTO — navegação, painel inicial e revisão
     ================================================================ */

  /* ---------- Tipografia e badges compartilhados (telas & modais) ---------- */
  .app-page-title {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.08;
    color: var(--text-main);
  }
  .app-modal-title {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.022em;
    line-height: 1.2;
    color: var(--text-main);
  }
  .app-icon-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 12px;
    background: var(--accent-soft);
    color: var(--accent-primary);
    border: 1px solid var(--accent-border);
  }

  /* ---------- Navegação ---------- */
  .app-brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    flex-shrink: 0;
    border-radius: 9px;
    color: var(--accent-primary);
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1px var(--accent-border);
  }
  .app-brand-name {
    font-family: var(--font-display);
    font-size: 14.5px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-main);
  }
  .app-topbar {
    background: var(--glass-sheen), var(--bg-sidebar);
    backdrop-filter: blur(20px) saturate(160%);
    -webkit-backdrop-filter: blur(20px) saturate(160%);
    border-bottom: 1px solid var(--border-subtle);
    padding-top: env(safe-area-inset-top, 0px);
  }
  .app-cta-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 20px;
    padding: 0 6px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    background: rgba(255, 255, 255, 0.2);
    color: #ffffff;
  }
  .app-sidebar-label {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--text-faint);
  }
  .app-theme-row {
    width: 100%;
    height: 40px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 10px 0 8px;
    border-radius: 11px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-inset);
    color: var(--text-sec);
    text-align: left;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }
  .app-theme-row:hover { background: var(--bg-inset-hover); border-color: var(--border-strong); color: var(--text-main); }
  .app-theme-row.is-active { border-color: var(--accent-border); color: var(--text-main); }
  .app-theme-swatch {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 7px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14), 0 1px 2px rgba(0, 0, 0, 0.22);
  }
  .app-quick-actions { display: flex; align-items: center; justify-content: space-between; gap: 2px; }

  /* ---------- Painel inicial ---------- */
  .dash-greeting {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.032em;
    line-height: 1.08;
    color: var(--text-main);
  }
  .dash-section-title {
    font-family: var(--font-display);
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-main);
  }
  .dash-compose { display: flex; gap: 3px; width: 100%; height: 8px; }
  .dash-compose-seg {
    min-width: 6px;
    height: 100%;
    border-radius: 999px;
    transition: flex-grow 0.6s var(--ease-out);
  }
  .dash-compose-seg.seg-new { background: var(--chip-new-fg); }
  .dash-compose-seg.seg-learn { background: var(--chip-learn-fg); }
  .dash-compose-seg.seg-review { background: var(--chip-review-fg); }
  .dash-compose-empty { flex: 1; height: 100%; border-radius: 999px; background: var(--ring-track); }
  .dash-legend {
    min-width: 0;
    padding: 9px 10px;
    border-radius: 12px;
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }
  @media (min-width: 640px) {
    .dash-legend { padding: 10px 12px; }
  }
  .dash-legend-value {
    display: block;
    margin-top: 6px;
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.025em;
    font-variant-numeric: tabular-nums lining-nums;
    color: var(--text-main);
  }
  .dash-streak-badge {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px;
    color: var(--text-faint);
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }
  .dash-streak-badge.is-lit {
    color: #ffffff;
    border-color: transparent;
    background: linear-gradient(140deg, #fb923c 0%, #f97316 45%, #f43f5e 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 8px 20px -8px rgba(249, 115, 22, 0.55);
  }
  .dash-streak-status.is-lit { color: #fb923c; font-weight: 600; }
  .dash-item-title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.012em;
    color: var(--text-main);
  }
  .dash-item-meta {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
  .dash-meter-label {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted);
  }
  .dash-meter-value { font-weight: 600; color: var(--text-sec); font-variant-numeric: tabular-nums; }

  /* ---------- Revisão ---------- */
  .review-column { width: 100%; max-width: 880px; margin-left: auto; margin-right: auto; }
  .review-counter {
    display: inline-flex;
    align-items: center;
    height: 28px;
    padding: 0 10px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-main);
    font-variant-numeric: tabular-nums;
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }

  /* Palco 3D: frente e verso compartilham exatamente a mesma caixa (cabeçalho e rodapé de altura fixa) */
  .review-flipper {
    position: relative;
    width: 100%;
    transform-style: preserve-3d;
    -webkit-transform-style: preserve-3d;
    transition: transform 0.55s cubic-bezier(0.3, 0.7, 0.2, 1);
    will-change: transform;
  }
  .review-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    border-radius: 24px;
    border: 1px solid var(--border-subtle);
    background: var(--glass-sheen), var(--bg-popover);
    box-shadow: var(--glass-specular), var(--card-shadow);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .review-face-back { border-color: var(--accent-border); transform: rotateY(180deg); }
  .review-face-back::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: linear-gradient(180deg, var(--accent-soft) 0%, transparent 30%);
    opacity: 0.75;
  }
  .review-face-back::after {
    content: '';
    position: absolute;
    top: -1px;
    left: 32px;
    right: 32px;
    height: 2px;
    border-radius: 0 0 2px 2px;
    pointer-events: none;
    background: linear-gradient(90deg, transparent 0%, var(--accent-primary) 50%, transparent 100%);
    opacity: 0.85;
  }
  .review-face-head {
    position: relative;
    z-index: 10;
    height: 52px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 10px 0 16px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .review-face-body {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
  }
  .review-face-body-inner {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: 28px 22px;
  }
  .review-face-foot {
    position: relative;
    z-index: 1;
    height: 42px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 0 16px;
    border-top: 1px solid var(--border-subtle);
    font-size: 11.5px;
    color: var(--text-faint);
    white-space: nowrap;
    overflow: hidden;
  }
  @media (min-width: 640px) {
    .review-face-head { height: 56px; padding: 0 12px 0 20px; }
    .review-face-body-inner { padding: 40px 52px; gap: 20px; }
  }
  .review-face-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    flex-shrink: 0;
    padding: 0 10px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }
  .review-face-pill.is-answer { color: var(--accent-text); background: var(--accent-soft); border-color: var(--accent-border); }
  .review-chip-row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .review-chip-row::-webkit-scrollbar { display: none; }
  .review-chip-row > * { flex-shrink: 0; }

  /* Conteúdo da face: tamanho adaptado à densidade do texto, Hanzi com fonte CJK dedicada */
  .review-text {
    width: 100%;
    max-width: 46rem;
    text-align: center;
    color: var(--text-main);
    font-family: var(--font-ui);
    font-size: clamp(24px, 1.6vw + 16px, 38px);
    font-weight: 500;
    line-height: 1.32;
    letter-spacing: -0.016em;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }
  .review-text.is-hanzi {
    font-family: var(--font-cjk);
    font-size: clamp(44px, 3.6vw + 26px, 76px);
    line-height: 1.2;
    letter-spacing: 0.04em;
  }
  .review-text.is-long { font-size: clamp(19px, 0.9vw + 14px, 26px); line-height: 1.45; letter-spacing: -0.008em; }
  .review-text.is-dense {
    font-size: clamp(15.5px, 0.5vw + 13px, 18.5px);
    line-height: 1.62;
    letter-spacing: 0;
    text-align: left;
    text-wrap: pretty;
  }
  .review-text-sm { font-size: clamp(18px, 0.8vw + 14px, 24px); line-height: 1.4; }
  .review-phonetic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    max-width: 100%;
    padding: 6px 16px;
    border-radius: 999px;
    font-family: var(--font-ui);
    font-size: clamp(15px, 0.6vw + 13px, 20px);
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: 0.01em;
    text-align: center;
    color: var(--accent-text);
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
  }
  .review-phonetic.is-toned { color: var(--text-sec); background: var(--bg-inset); border-color: var(--border-subtle); }
  .review-phonetic.is-sm { padding: 4px 12px; font-size: 14px; }
  .review-note {
    width: 100%;
    max-width: 40rem;
    padding: 12px 16px;
    border-radius: 14px;
    text-align: left;
    font-size: 13px;
    line-height: 1.6;
    color: var(--text-sec);
    background: rgba(var(--rate-hard-rgb), 0.08);
    border: 1px solid rgba(var(--rate-hard-rgb), 0.22);
  }
  .review-note-label {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rate-hard);
  }
  .review-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-sec);
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }
  .review-toggle:hover { color: var(--text-main); background: var(--bg-inset-hover); border-color: var(--border-strong); }
  .review-toggle.is-on { color: var(--accent-text); background: var(--accent-soft); border-color: var(--accent-border); }
  .review-toggle.is-hint-on { color: var(--rate-hard); background: rgba(var(--rate-hard-rgb), 0.12); border-color: rgba(var(--rate-hard-rgb), 0.32); }

  /* Controles de áudio agrupados em um único cluster */
  .audio-cluster {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border-radius: 11px;
    background: var(--bg-inset);
    border: 1px solid var(--border-subtle);
  }
  .audio-seg-btn {
    height: 28px;
    padding: 0 7px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .audio-seg-btn:hover { color: var(--text-main); background: var(--bg-inset-hover); }
  .audio-seg-btn.is-active { color: var(--accent-text); background: var(--accent-soft); border-color: var(--accent-border); }
  .audio-seg-btn.is-shadowing { color: var(--rate-hard); background: rgba(var(--rate-hard-rgb), 0.14); border-color: rgba(var(--rate-hard-rgb), 0.3); }
  .audio-divider { width: 1px; height: 16px; margin: 0 2px; background: var(--border-strong); flex-shrink: 0; }
  .audio-play-btn {
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    color: var(--text-sec);
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s var(--ease-out);
  }
  .audio-play-btn:hover { color: var(--text-main); background: var(--bg-inset-hover); }
  .audio-play-btn:active { transform: scale(0.92); }
  .audio-play-btn.is-playing { color: var(--accent-primary); background: var(--accent-soft); }
  .review-listen-btn {
    width: 88px;
    height: 88px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    color: var(--accent-primary);
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    box-shadow: 0 0 0 8px var(--accent-soft), 0 18px 40px -16px var(--accent-glow);
    transition: transform 0.18s var(--ease-out), box-shadow 0.25s ease;
  }
  .review-listen-btn:hover { transform: scale(1.03); }
  .review-listen-btn:active { transform: scale(0.96); }
  .review-listen-btn.is-speaking { animation: listenHalo 1.6s ease-in-out infinite; }
  @keyframes listenHalo {
    0%, 100% { box-shadow: 0 0 0 8px var(--accent-soft), 0 18px 40px -16px var(--accent-glow); }
    50% { box-shadow: 0 0 0 14px var(--accent-soft), 0 18px 40px -16px var(--accent-glow); }
  }

  /* Botões de avaliação: superfície neutra + tinta semântica, intervalo tabular */
  .rate-btn {
    --rate: var(--rate-good);
    --rate-rgb: var(--rate-good-rgb);
    position: relative;
    height: 58px;
    padding: 0 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    border-radius: 14px;
    border: 1px solid rgba(var(--rate-rgb), 0.22);
    background: linear-gradient(180deg, rgba(var(--rate-rgb), 0.11) 0%, rgba(var(--rate-rgb), 0.05) 100%), var(--bg-surface);
    color: var(--rate);
    box-shadow: var(--glass-specular), var(--shadow-soft);
    transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s var(--ease-out), box-shadow 0.2s ease;
  }
  .rate-btn::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 50%;
    width: 28px;
    height: 2px;
    border-radius: 0 0 2px 2px;
    transform: translateX(-50%);
    background: var(--rate);
    opacity: 0.75;
  }
  .rate-btn:hover {
    border-color: rgba(var(--rate-rgb), 0.45);
    background: linear-gradient(180deg, rgba(var(--rate-rgb), 0.18) 0%, rgba(var(--rate-rgb), 0.09) 100%), var(--bg-surface-hover);
    transform: translateY(-1px);
  }
  .rate-btn:active { transform: translateY(0) scale(0.985); }
  .rate-btn.is-suggested {
    border-color: rgba(var(--rate-rgb), 0.7);
    box-shadow: 0 0 0 3px rgba(var(--rate-rgb), 0.18), var(--shadow-soft);
  }
  .rate-label { font-size: 14px; font-weight: 600; line-height: 1.1; letter-spacing: -0.005em; }
  .rate-interval { font-size: 11px; font-weight: 500; line-height: 1; color: var(--text-muted); font-variant-numeric: tabular-nums; }
  .rate-kbd { position: absolute; top: 6px; right: 6px; opacity: 0.55; transform: scale(0.9); transform-origin: top right; transition: opacity 0.15s ease; }
  .rate-btn:hover .rate-kbd { opacity: 1; }
  .rate-again { --rate: var(--rate-again); --rate-rgb: var(--rate-again-rgb); }
  .rate-hard { --rate: var(--rate-hard); --rate-rgb: var(--rate-hard-rgb); }
  .rate-good { --rate: var(--rate-good); --rate-rgb: var(--rate-good-rgb); }
  .rate-easy { --rate: var(--rate-easy); --rate-rgb: var(--rate-easy-rgb); }
  @media (min-width: 640px) {
    .rate-btn { height: 62px; }
    .rate-label { font-size: 14.5px; }
  }

  /* ---------- Ajustes de contraste nos temas claros ---------- */
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) {
    --rate-again: #be123c;
    --rate-again-rgb: 225, 29, 72;
    --rate-hard: #b45309;
    --rate-hard-rgb: 217, 119, 6;
    --rate-good: #047857;
    --rate-good-rgb: 5, 150, 105;
    --rate-easy: #0369a1;
    --rate-easy-rgb: 2, 132, 199;
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .dash-streak-status.is-lit { color: #c2410c; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-theme-swatch { box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.14), 0 1px 2px rgba(15, 23, 42, 0.1); }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-progress-bar { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25); }

  @media (prefers-reduced-motion: reduce) {
    .app-canvas *, .app-canvas *::before, .app-canvas *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  /* Adaptação Liquid Glass discreta das superfícies secundárias em todos os temas escuros */
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-900,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-900\\/80,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-900\\/90,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-900\\/95 {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(16px) saturate(135%);
    -webkit-backdrop-filter: blur(16px) saturate(135%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
  }

  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/50,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/60,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/70,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/75,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/80,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]):not([data-theme="matcha-light"]):not([data-theme="nord-light"]):not([data-theme="sand-light"]):not([data-theme="lavender-light"]):not([data-theme="rose-light"]):not([data-theme="mint-light"]) .bg-slate-950\\/90 {
    background-color: var(--bg-inset) !important;
    border-color: var(--border-subtle) !important;
  }

  /* Temas Claros: Liquid Glass claro discreto com alto contraste */
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.bg-slate-900, .bg-slate-900\\/50, .bg-slate-900\\/80, .bg-slate-900\\/90, .bg-slate-900\\/95) {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(18px) saturate(145%);
    -webkit-backdrop-filter: blur(18px) saturate(145%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.bg-slate-950, .bg-slate-950\\/35, .bg-slate-950\\/40, .bg-slate-950\\/50, .bg-slate-950\\/60, .bg-slate-950\\/70, .bg-slate-950\\/75, .bg-slate-950\\/80, .bg-slate-950\\/85, .bg-slate-950\\/90) {
    background-color: var(--bg-inset) !important;
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.bg-slate-800, .bg-slate-800\\/60, .bg-slate-800\\/80, .bg-slate-800\\/90) {
    background-color: rgba(15, 23, 42, 0.06) !important;
    color: var(--text-main) !important;
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.border-slate-800, .border-slate-800\\/80, .border-slate-800\\/90, .border-slate-700, .border-white\\/\\[0\\.07\\], .border-white\\/\\[0\\.08\\], .border-white\\/\\[0\\.09\\], .border-white\\/10) {
    border-color: var(--border-subtle) !important;
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-slate-100, .text-slate-200) {
    color: var(--text-main) !important;
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-slate-300, .text-slate-400) {
    color: var(--text-sec) !important;
  }

  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-slate-500, .text-slate-600) {
    color: var(--text-muted) !important;
  }

  /* Contraste legível de badges coloridas nos temas claros */
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-indigo-200, .text-indigo-300, .text-indigo-400) { color: #4338ca !important; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-cyan-200, .text-cyan-300, .text-cyan-400, .text-sky-200, .text-sky-300, .text-sky-400) { color: #0369a1 !important; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-emerald-200, .text-emerald-300, .text-emerald-400) { color: #047857 !important; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-amber-200, .text-amber-300, .text-amber-400) { color: #b45309 !important; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-rose-200, .text-rose-300, .text-rose-400) { color: #be123c !important; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) :is(.text-purple-100, .text-purple-200, .text-purple-300, .text-purple-400) { color: #6d28d9 !important; }

  /* Coloração tonal do Pinyin (calibrada em alto contraste para temas escuros e claros) */
  .pinyin-tone-1 { color: #fb7185; font-weight: 600; }
  .pinyin-tone-2 { color: #34d399; font-weight: 600; }
  .pinyin-tone-3 { color: #60a5fa; font-weight: 600; }
  .pinyin-tone-4 { color: #c084fc; font-weight: 600; }
  .pinyin-tone-5 { color: var(--text-muted); font-weight: 500; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .pinyin-tone-1 { color: #dc2626; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .pinyin-tone-2 { color: #059669; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .pinyin-tone-3 { color: #2563eb; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .pinyin-tone-4 { color: #7c3aed; }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .pinyin-tone-5 { color: var(--text-muted); }

  @keyframes flamePulse {
    0%, 100% { transform: scale(1) rotate(-2deg); filter: drop-shadow(0 0 6px rgba(249, 115, 22, 0.5)); }
    50% { transform: scale(1.08) rotate(2deg); filter: drop-shadow(0 0 10px rgba(251, 146, 60, 0.75)); }
  }
  .streak-flame-alive {
    animation: flamePulse 2.4s ease-in-out infinite;
  }

  .anki-content img { max-width: 100%; max-height: 50vh; object-fit: contain; border-radius: 0.75rem; margin: 0.5rem auto; display: block; }
  .custom-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(148,163,184,0.3) transparent; }
  .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.3); border-radius: 999px; }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(148,163,184,0.5); }

  @keyframes popIn {
    0% { opacity: 0; transform: translateY(6px); }
    100% { opacity: 1; transform: none; }
  }
  .animate-pop { animation: popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }

  @keyframes slideInRight {
    0% { opacity: 0; transform: translateX(24px); }
    100% { opacity: 1; transform: none; }
  }
  .animate-slide-right { animation: slideInRight 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }

  .delay-100 { animation-delay: 40ms; }
  .delay-200 { animation-delay: 80ms; }
  .delay-300 { animation-delay: 120ms; }
  .delay-400 { animation-delay: 160ms; }

  .chart-scroll-container {
    overflow-x: auto;
    overflow-y: visible;
    scroll-behavior: smooth;
  }
  .chart-scroll-container::-webkit-scrollbar { height: 4px; }
  .chart-scroll-container::-webkit-scrollbar-track { background: transparent; }
  .chart-scroll-container::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.3); border-radius: 4px; }
`;
