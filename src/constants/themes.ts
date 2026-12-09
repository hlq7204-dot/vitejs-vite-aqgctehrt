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
    id: 'oled-pure',
    label: 'OLED Puro',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #000000 0%, #141418 55%, #9cb0ca 100%)',
    dotColor: '#9cb0ca',
    canvasHex: '#000000',
    surfaceHex: '#121216',
  },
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
    id: 'obsidian-ice',
    label: 'Obsidiana Prata',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #0c0e11 0%, #1d232b 55%, #c7d9ec 100%)',
    dotColor: '#8fa8c2',
    canvasHex: '#0c0e11',
    surfaceHex: '#161a20',
  },
  {
    id: 'sumi-ink',
    label: 'Nanquin',
    mode: 'dark',
    family: 'neutral',
    swatch: 'linear-gradient(135deg, #131315 0%, #262528 55%, #c96442 100%)',
    dotColor: '#c96442',
    canvasHex: '#131315',
    surfaceHex: '#1d1d20',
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
    id: 'ruby-wine',
    label: 'Rubi Vinho',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #110e10 0%, #311720 55%, #b83254 100%)',
    dotColor: '#b83254',
    canvasHex: '#110e10',
    surfaceHex: '#1b1619',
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
    id: 'rose-pine',
    label: 'Rosé Pine',
    mode: 'dark',
    family: 'crimson',
    swatch: 'linear-gradient(135deg, #191724 0%, #2d263d 55%, #ebbcba 100%)',
    dotColor: '#c77c8d',
    canvasHex: '#191724',
    surfaceHex: '#1f1d2e',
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
    id: 'amber-night',
    label: 'Âmbar Noturno',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #0d0a07 0%, #2a1e13 55%, #cf8a3c 100%)',
    dotColor: '#b8762c',
    canvasHex: '#0d0a07',
    surfaceHex: '#18130e',
  },
  {
    id: 'expresso-roast',
    label: 'Expresso',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #120e0c 0%, #2d211a 55%, #d68f5c 100%)',
    dotColor: '#c47b47',
    canvasHex: '#120e0c',
    surfaceHex: '#1d1714',
  },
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
    id: 'gruvbox-dark',
    label: 'Gruvbox Escuro',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #1d2021 0%, #3c3836 55%, #fabd2f 100%)',
    dotColor: '#d79921',
    canvasHex: '#1d2021',
    surfaceHex: '#282828',
  },
  {
    id: 'ayu-dark',
    label: 'Ayu Escuro',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #0b0e14 0%, #1c2230 55%, #f2ae49 100%)',
    dotColor: '#e69b3a',
    canvasHex: '#0b0e14',
    surfaceHex: '#131721',
  },
  {
    id: 'monokai-pro',
    label: 'Monokai Pro',
    mode: 'dark',
    family: 'amber',
    swatch: 'linear-gradient(135deg, #221f22 0%, #3a353b 55%, #ffd866 100%)',
    dotColor: '#e09b52',
    canvasHex: '#221f22',
    surfaceHex: '#2d2a2e',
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
    id: 'night-forest',
    label: 'Floresta Noturna',
    mode: 'dark',
    family: 'green',
    swatch: 'linear-gradient(135deg, #080e0a 0%, #162b1f 55%, #4cc294 100%)',
    dotColor: '#2c9970',
    canvasHex: '#080e0a',
    surfaceHex: '#111a14',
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
    id: 'imperial-jade',
    label: 'Jade Imperial',
    mode: 'dark',
    family: 'green',
    swatch: 'linear-gradient(135deg, #0a100f 0%, #1a302c 55%, #66b8aa 100%)',
    dotColor: '#3c8f81',
    canvasHex: '#0a100f',
    surfaceHex: '#131d1b',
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
    id: 'ocean-abyss',
    label: 'Abismo Oceânico',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #070d11 0%, #132833 55%, #4fb8cc 100%)',
    dotColor: '#2b8da3',
    canvasHex: '#070d11',
    surfaceHex: '#101a21',
  },
  {
    id: 'solarized-dark',
    label: 'Solarized Escuro',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #00212b 0%, #073642 55%, #268bd2 100%)',
    dotColor: '#268bd2',
    canvasHex: '#00212b',
    surfaceHex: '#073642',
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
    id: 'nord-polar',
    label: 'Nord Polar',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #242933 0%, #3b4252 55%, #88c0d0 100%)',
    dotColor: '#5e81ac',
    canvasHex: '#242933',
    surfaceHex: '#2e3440',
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
    id: 'cold-slate',
    label: 'Ardósia Fria',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #0e1116 0%, #202836 55%, #5284ea 100%)',
    dotColor: '#3b6fd8',
    canvasHex: '#0e1116',
    surfaceHex: '#181d25',
  },
  {
    id: 'kanagawa',
    label: 'Kanagawa',
    mode: 'dark',
    family: 'blue',
    swatch: 'linear-gradient(135deg, #16161d 0%, #2a2a37 55%, #7e9cd8 100%)',
    dotColor: '#6282b8',
    canvasHex: '#16161d',
    surfaceHex: '#1f1f28',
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
    id: 'tokyo-night',
    label: 'Noite de Tóquio',
    mode: 'dark',
    family: 'violet',
    swatch: 'linear-gradient(135deg, #16161e 0%, #24283b 55%, #7aa2f7 100%)',
    dotColor: '#5b7cfa',
    canvasHex: '#16161e',
    surfaceHex: '#1f2335',
  },
  {
    id: 'catppuccin-mocha',
    label: 'Catppuccin Mocha',
    mode: 'dark',
    family: 'violet',
    swatch: 'linear-gradient(135deg, #181825 0%, #313244 55%, #b4befe 100%)',
    dotColor: '#8c98e8',
    canvasHex: '#181825',
    surfaceHex: '#1e1e2e',
  },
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
    id: 'dracula-soft',
    label: 'Drácula Suave',
    mode: 'dark',
    family: 'violet',
    swatch: 'linear-gradient(135deg, #1c1d27 0%, #32354a 55%, #a586f5 100%)',
    dotColor: '#8d6be6',
    canvasHex: '#1c1d27',
    surfaceHex: '#262836',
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
    --bg-canvas: #0b0d11;
    --bg-sidebar: rgba(15, 17, 22, 0.82);
    --bg-surface: rgba(23, 26, 33, 0.74);
    --bg-surface-hover: rgba(30, 34, 43, 0.84);
    --bg-popover: rgba(20, 23, 30, 0.97);
    /* Poço neutro (preto translúcido) um degrau abaixo da superfície, sem desviar o matiz do tema */
    --bg-inset: rgba(0, 0, 0, 0.22);
    --bg-inset-hover: rgba(255, 255, 255, 0.05);
    --ring-track: rgba(255, 255, 255, 0.09);
    --nav-active-bg: rgba(255, 255, 255, 0.06);
    /* Hairlines: delimitam sem poluir */
    --border-subtle: rgba(255, 255, 255, 0.065);
    --border-strong: rgba(255, 255, 255, 0.115);
    --border-highlight: rgba(255, 255, 255, 0.075);
    --text-main: #f2f4f8;
    --text-sec: #c3cad6;
    --text-muted: #8d96a8;
    --text-faint: #687184;
    --glass-sheen: linear-gradient(160deg, rgba(255, 255, 255, 0.035) 0%, rgba(255, 255, 255, 0) 38%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.05);
    --shadow-soft: 0 1px 2px rgba(0, 0, 0, 0.22), 0 8px 24px -14px rgba(0, 0, 0, 0.5);
    --card-shadow: 0 2px 4px rgba(0, 0, 0, 0.22), 0 18px 36px -18px rgba(0, 0, 0, 0.62);
    --shadow-pop: 0 4px 10px rgba(0, 0, 0, 0.25), 0 24px 56px -14px rgba(0, 0, 0, 0.7);
    --chip-new-bg: rgba(96, 165, 250, 0.12);
    --chip-new-fg: #93c5fd;
    --chip-learn-bg: rgba(251, 113, 133, 0.12);
    --chip-learn-fg: #fda4af;
    --chip-review-bg: rgba(52, 211, 153, 0.12);
    --chip-review-fg: #6ee7b7;
    --tone-1: #f58593;
    --tone-2: #4fd1a0;
    --tone-3: #6cabff;
    --tone-4: #c59bfa;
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
    --bg-sidebar: rgba(13, 18, 26, 0.82);
    --bg-surface: rgba(20, 27, 38, 0.74);
    --bg-surface-hover: rgba(26, 35, 49, 0.84);
    --bg-popover: rgba(16, 22, 32, 0.97);
    --accent-primary: #0284c7;
    --accent-primary-hover: #0ea5e9;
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
    --bg-sidebar: rgba(15, 17, 23, 0.82);
    --bg-surface: rgba(23, 26, 34, 0.74);
    --bg-surface-hover: rgba(30, 34, 44, 0.84);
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
    --bg-sidebar: rgba(14, 19, 17, 0.82);
    --bg-surface: rgba(21, 28, 25, 0.74);
    --bg-surface-hover: rgba(28, 37, 33, 0.84);
    --bg-popover: rgba(17, 23, 20, 0.97);
    --accent-primary: #059669;
    --accent-primary-hover: #10b981;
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
    --bg-sidebar: rgba(20, 15, 17, 0.82);
    --bg-surface: rgba(29, 22, 25, 0.74);
    --bg-surface-hover: rgba(38, 29, 33, 0.84);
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
    --bg-sidebar: rgba(18, 15, 24, 0.82);
    --bg-surface: rgba(27, 23, 35, 0.74);
    --bg-surface-hover: rgba(35, 30, 46, 0.84);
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
    --bg-sidebar: rgba(13, 20, 22, 0.82);
    --bg-surface: rgba(20, 29, 32, 0.74);
    --bg-surface-hover: rgba(26, 38, 42, 0.84);
    --bg-popover: rgba(16, 24, 27, 0.97);
    --accent-primary: #0f857a;
    --accent-primary-hover: #0d9e90;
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
    --bg-sidebar: rgba(20, 18, 16, 0.82);
    --bg-surface: rgba(29, 26, 24, 0.74);
    --bg-surface-hover: rgba(38, 34, 31, 0.84);
    --bg-popover: rgba(24, 22, 20, 0.97);
    --accent-primary: #c2410c;
    --accent-primary-hover: #ea580c;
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
    --bg-sidebar: rgba(21, 16, 15, 0.82);
    --bg-surface: rgba(30, 24, 22, 0.74);
    --bg-surface-hover: rgba(39, 31, 29, 0.84);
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
    --bg-sidebar: rgba(18, 23, 32, 0.82);
    --bg-surface: rgba(26, 33, 45, 0.74);
    --bg-surface-hover: rgba(33, 42, 57, 0.84);
    --bg-popover: rgba(21, 27, 37, 0.97);
    --accent-primary: #2f74e6;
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
    --bg-sidebar: rgba(20, 15, 20, 0.82);
    --bg-surface: rgba(29, 23, 29, 0.74);
    --bg-surface-hover: rgba(38, 30, 38, 0.84);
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
    --bg-sidebar: rgba(16, 23, 20, 0.84);
    --bg-surface: rgba(23, 33, 29, 0.76);
    --bg-surface-hover: rgba(30, 43, 38, 0.86);
    --bg-popover: rgba(19, 27, 24, 0.97);
    --accent-primary: #45866a;
    --accent-primary-hover: #4e9676;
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
    --bg-sidebar: rgba(19, 16, 31, 0.84);
    --bg-surface: rgba(26, 23, 41, 0.76);
    --bg-surface-hover: rgba(34, 30, 54, 0.86);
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
    --bg-sidebar: rgba(15, 13, 16, 0.86);
    --bg-surface: rgba(21, 18, 21, 0.78);
    --bg-surface-hover: rgba(30, 24, 29, 0.88);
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
    --bg-sidebar: rgba(21, 22, 26, 0.84);
    --bg-surface: rgba(28, 29, 34, 0.76);
    --bg-surface-hover: rgba(37, 39, 46, 0.86);
    --bg-popover: rgba(24, 25, 30, 0.97);
    --accent-primary: #b8650a;
    --accent-primary-hover: #d97706;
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
    --bg-sidebar: rgba(16, 18, 22, 0.86);
    --bg-surface: rgba(23, 25, 31, 0.78);
    --bg-surface-hover: rgba(32, 35, 43, 0.88);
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
    --bg-sidebar: rgba(22, 19, 14, 0.84);
    --bg-surface: rgba(30, 27, 20, 0.76);
    --bg-surface-hover: rgba(40, 35, 26, 0.86);
    --bg-popover: rgba(26, 23, 17, 0.97);
    --accent-primary: #a8740a;
    --accent-primary-hover: #ca8a04;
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
    --bg-sidebar: rgba(18, 22, 15, 0.84);
    --bg-surface: rgba(24, 30, 21, 0.76);
    --bg-surface-hover: rgba(33, 41, 29, 0.86);
    --bg-popover: rgba(21, 26, 18, 0.97);
    --accent-primary: #5f8030;
    --accent-primary-hover: #6f9439;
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
    --bg-sidebar: rgba(12, 22, 27, 0.84);
    --bg-surface: rgba(18, 31, 37, 0.76);
    --bg-surface-hover: rgba(24, 41, 49, 0.86);
    --bg-popover: rgba(15, 26, 31, 0.97);
    --accent-primary: #0e7490;
    --accent-primary-hover: #0891b2;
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
    --bg-sidebar: rgba(15, 21, 36, 0.84);
    --bg-surface: rgba(21, 28, 46, 0.76);
    --bg-surface-hover: rgba(28, 38, 62, 0.86);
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

  /* ================================================================
     20 NOVOS TEMAS ESCUROS EDITORIAIS / MINIMALISTAS
     ================================================================ */

  [data-theme="oled-pure"] {
    --bg-canvas: #000000;
    --bg-canvas-grad:
      radial-gradient(760px circle at 14% 0%, rgba(156, 176, 202, 0.045) 0%, transparent 52%),
      linear-gradient(180deg, #000000 0%, #000000 100%);
    --bg-sidebar: rgba(8, 8, 10, 0.92);
    --bg-surface: rgba(18, 18, 22, 0.86);
    --bg-surface-hover: rgba(26, 26, 32, 0.92);
    --bg-popover: rgba(14, 14, 18, 0.98);
    --bg-inset: rgba(10, 10, 13, 0.88);
    --bg-inset-hover: rgba(255, 255, 255, 0.055);
    --border-subtle: rgba(255, 255, 255, 0.085);
    --border-strong: rgba(255, 255, 255, 0.16);
    --text-main: #f4f6f9;
    --text-sec: #c8ced8;
    --text-muted: #8a92a0;
    --text-faint: #5c6370;
    --accent-primary: #7c93b0;
    --accent-primary-hover: #96adc9;
    --accent-text: #d2e0f0;
    --accent-soft: rgba(148, 169, 196, 0.14);
    --accent-border: rgba(176, 196, 222, 0.26);
    --accent-glow: rgba(124, 147, 176, 0.22);
    --orb-a: rgba(148, 169, 196, 0.045);
    --orb-b: rgba(100, 116, 139, 0.03);
    --tone-1: #f88996;
    --tone-2: #52d6a6;
    --tone-3: #70b2ff;
    --tone-4: #caa2fc;
  }

  [data-theme="obsidian-ice"] {
    --bg-canvas: #0c0e11;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(143, 168, 194, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(199, 217, 236, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #101318 0%, #090b0e 100%);
    --bg-sidebar: rgba(16, 19, 24, 0.80);
    --bg-surface: rgba(22, 26, 32, 0.72);
    --bg-surface-hover: rgba(30, 35, 44, 0.82);
    --bg-popover: rgba(19, 23, 29, 0.98);
    --bg-inset: rgba(9, 11, 14, 0.56);
    --bg-inset-hover: rgba(218, 230, 245, 0.05);
    --border-subtle: rgba(218, 230, 245, 0.08);
    --border-strong: rgba(218, 230, 245, 0.15);
    --text-main: #f2f5f9;
    --text-sec: #c6cfdb;
    --text-muted: #8995a6;
    --text-faint: #5e6878;
    --accent-primary: #7c97b5;
    --accent-primary-hover: #96b0cc;
    --accent-text: #d7e6f7;
    --accent-soft: rgba(143, 168, 194, 0.15);
    --accent-border: rgba(182, 205, 229, 0.26);
    --accent-glow: rgba(124, 151, 181, 0.24);
    --orb-a: rgba(143, 168, 194, 0.09);
    --orb-b: rgba(148, 163, 184, 0.05);
    --tone-1: #f58a97;
    --tone-2: #54d4a5;
    --tone-3: #7ab6ff;
    --tone-4: #c9a4fb;
  }

  [data-theme="tokyo-night"] {
    --bg-canvas: #16161e;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(122, 162, 247, 0.11) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(187, 154, 247, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #1a1b26 0%, #13141c 100%);
    --bg-sidebar: rgba(24, 26, 38, 0.84);
    --bg-surface: rgba(31, 35, 53, 0.78);
    --bg-surface-hover: rgba(41, 46, 66, 0.88);
    --bg-popover: rgba(26, 29, 44, 0.98);
    --bg-inset: rgba(17, 19, 29, 0.64);
    --bg-inset-hover: rgba(192, 202, 245, 0.055);
    --border-subtle: rgba(192, 202, 245, 0.085);
    --border-strong: rgba(192, 202, 245, 0.16);
    --text-main: #d5ddf8;
    --text-sec: #aeb7dc;
    --text-muted: #7e88b0;
    --text-faint: #586189;
    --accent-primary: #5b7cfa;
    --accent-primary-hover: #7aa2f7;
    --accent-text: #a8c4ff;
    --accent-soft: rgba(122, 162, 247, 0.15);
    --accent-border: rgba(122, 162, 247, 0.28);
    --accent-glow: rgba(91, 124, 250, 0.28);
    --orb-a: rgba(122, 162, 247, 0.11);
    --orb-b: rgba(187, 154, 247, 0.07);
    --tone-1: #f7768e;
    --tone-2: #9ece6a;
    --tone-3: #7aa2f7;
    --tone-4: #bb9af7;
  }

  [data-theme="nord-polar"] {
    --bg-canvas: #242933;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(136, 192, 208, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(94, 129, 172, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #282e39 0%, #20252e 100%);
    --bg-sidebar: rgba(39, 44, 55, 0.86);
    --bg-surface: rgba(46, 52, 64, 0.80);
    --bg-surface-hover: rgba(59, 66, 82, 0.88);
    --bg-popover: rgba(41, 47, 58, 0.98);
    --bg-inset: rgba(29, 34, 43, 0.64);
    --bg-inset-hover: rgba(216, 222, 233, 0.06);
    --border-subtle: rgba(216, 222, 233, 0.09);
    --border-strong: rgba(216, 222, 233, 0.17);
    --text-main: #eceff4;
    --text-sec: #d4dce7;
    --text-muted: #98a5ba;
    --text-faint: #6c788e;
    --accent-primary: #5e81ac;
    --accent-primary-hover: #7296c2;
    --accent-text: #88c0d0;
    --accent-soft: rgba(136, 192, 208, 0.14);
    --accent-border: rgba(136, 192, 208, 0.28);
    --accent-glow: rgba(94, 129, 172, 0.26);
    --orb-a: rgba(136, 192, 208, 0.09);
    --orb-b: rgba(94, 129, 172, 0.07);
    --tone-1: #e47d87;
    --tone-2: #a3be8c;
    --tone-3: #88c0d0;
    --tone-4: #c39cc0;
  }

  [data-theme="catppuccin-mocha"] {
    --bg-canvas: #181825;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(180, 190, 254, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(250, 179, 135, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #1b1b2a 0%, #151521 100%);
    --bg-sidebar: rgba(26, 26, 40, 0.85);
    --bg-surface: rgba(30, 30, 46, 0.80);
    --bg-surface-hover: rgba(42, 42, 62, 0.88);
    --bg-popover: rgba(26, 26, 40, 0.98);
    --bg-inset: rgba(17, 17, 27, 0.64);
    --bg-inset-hover: rgba(205, 214, 244, 0.055);
    --border-subtle: rgba(205, 214, 244, 0.085);
    --border-strong: rgba(205, 214, 244, 0.16);
    --text-main: #cdd6f4;
    --text-sec: #b5bddb;
    --text-muted: #8f95b0;
    --text-faint: #686d85;
    --accent-primary: #8490e0;
    --accent-primary-hover: #9ba7f2;
    --accent-text: #c6ceff;
    --accent-soft: rgba(180, 190, 254, 0.14);
    --accent-border: rgba(180, 190, 254, 0.27);
    --accent-glow: rgba(132, 144, 224, 0.26);
    --orb-a: rgba(180, 190, 254, 0.10);
    --orb-b: rgba(250, 179, 135, 0.07);
    --tone-1: #f38ba8;
    --tone-2: #a6e3a1;
    --tone-3: #89b4fa;
    --tone-4: #cba6f7;
  }

  [data-theme="kanagawa"] {
    --bg-canvas: #16161d;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(126, 156, 216, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(149, 127, 184, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #1a1a22 0%, #131319 100%);
    --bg-sidebar: rgba(25, 25, 34, 0.84);
    --bg-surface: rgba(31, 31, 40, 0.80);
    --bg-surface-hover: rgba(42, 42, 55, 0.88);
    --bg-popover: rgba(27, 27, 36, 0.98);
    --bg-inset: rgba(18, 18, 25, 0.62);
    --bg-inset-hover: rgba(220, 215, 186, 0.05);
    --border-subtle: rgba(220, 215, 186, 0.08);
    --border-strong: rgba(220, 215, 186, 0.15);
    --text-main: #dcd7ba;
    --text-sec: #c1bca3;
    --text-muted: #8c8879;
    --text-faint: #615e56;
    --accent-primary: #6282b8;
    --accent-primary-hover: #7e9cd8;
    --accent-text: #a5bfee;
    --accent-soft: rgba(126, 156, 216, 0.14);
    --accent-border: rgba(126, 156, 216, 0.26);
    --accent-glow: rgba(98, 130, 184, 0.26);
    --orb-a: rgba(126, 156, 216, 0.09);
    --orb-b: rgba(149, 127, 184, 0.06);
    --tone-1: #e46876;
    --tone-2: #98bb6c;
    --tone-3: #7fb4ca;
    --tone-4: #b299d4;
  }

  [data-theme="rose-pine"] {
    --bg-canvas: #191724;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(235, 188, 186, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(196, 167, 231, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #1d1a2a 0%, #151320 100%);
    --bg-sidebar: rgba(27, 25, 40, 0.85);
    --bg-surface: rgba(31, 29, 46, 0.80);
    --bg-surface-hover: rgba(41, 38, 60, 0.88);
    --bg-popover: rgba(28, 26, 42, 0.98);
    --bg-inset: rgba(19, 17, 29, 0.62);
    --bg-inset-hover: rgba(224, 222, 244, 0.05);
    --border-subtle: rgba(224, 222, 244, 0.08);
    --border-strong: rgba(224, 222, 244, 0.15);
    --text-main: #e0def4;
    --text-sec: #c3c0dc;
    --text-muted: #908caa;
    --text-faint: #6e6a86;
    --accent-primary: #c07488;
    --accent-primary-hover: #d4899d;
    --accent-text: #ebbcba;
    --accent-soft: rgba(235, 188, 186, 0.14);
    --accent-border: rgba(235, 188, 186, 0.27);
    --accent-glow: rgba(192, 116, 136, 0.25);
    --orb-a: rgba(235, 188, 186, 0.09);
    --orb-b: rgba(196, 167, 231, 0.07);
    --tone-1: #eb6f92;
    --tone-2: #9ccfd8;
    --tone-3: #7eb6f2;
    --tone-4: #c4a7e7;
  }

  [data-theme="night-forest"] {
    --bg-canvas: #080e0a;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(44, 153, 112, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(58, 176, 131, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #0b140e 0%, #060a07 100%);
    --bg-sidebar: rgba(12, 20, 15, 0.82);
    --bg-surface: rgba(17, 26, 20, 0.76);
    --bg-surface-hover: rgba(24, 36, 28, 0.86);
    --bg-popover: rgba(14, 22, 17, 0.98);
    --bg-inset: rgba(6, 11, 8, 0.60);
    --bg-inset-hover: rgba(206, 238, 218, 0.048);
    --border-subtle: rgba(206, 238, 218, 0.078);
    --border-strong: rgba(206, 238, 218, 0.145);
    --text-main: #eef5f0;
    --text-sec: #bfd1c5;
    --text-muted: #82998a;
    --text-faint: #586d60;
    --accent-primary: #2c9970;
    --accent-primary-hover: #3ab083;
    --accent-text: #7ce0b6;
    --accent-soft: rgba(44, 153, 112, 0.15);
    --accent-border: rgba(92, 204, 158, 0.26);
    --accent-glow: rgba(44, 153, 112, 0.26);
    --orb-a: rgba(44, 153, 112, 0.10);
    --orb-b: rgba(58, 176, 131, 0.05);
    --tone-1: #f28894;
    --tone-2: #5cd8a7;
    --tone-3: #73b4fa;
    --tone-4: #c89ff9;
  }

  [data-theme="gruvbox-dark"] {
    --bg-canvas: #1d2021;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(215, 153, 33, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(184, 187, 38, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #212425 0%, #191c1d 100%);
    --bg-sidebar: rgba(34, 34, 34, 0.86);
    --bg-surface: rgba(40, 40, 40, 0.80);
    --bg-surface-hover: rgba(52, 50, 49, 0.88);
    --bg-popover: rgba(36, 36, 36, 0.98);
    --bg-inset: rgba(22, 24, 25, 0.62);
    --bg-inset-hover: rgba(235, 219, 178, 0.055);
    --border-subtle: rgba(235, 219, 178, 0.085);
    --border-strong: rgba(235, 219, 178, 0.16);
    --text-main: #ebdbb2;
    --text-sec: #d2c19e;
    --text-muted: #a49580;
    --text-faint: #786c60;
    --accent-primary: #c98c1e;
    --accent-primary-hover: #dfa231;
    --accent-text: #f4ca64;
    --accent-soft: rgba(215, 153, 33, 0.15);
    --accent-border: rgba(250, 189, 47, 0.27);
    --accent-glow: rgba(201, 140, 30, 0.25);
    --orb-a: rgba(215, 153, 33, 0.09);
    --orb-b: rgba(184, 187, 38, 0.05);
    --tone-1: #fb766c;
    --tone-2: #a5c46b;
    --tone-3: #83b4b8;
    --tone-4: #d895b4;
  }

  [data-theme="expresso-roast"] {
    --bg-canvas: #120e0c;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(196, 123, 71, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(214, 143, 92, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #16110e 0%, #0e0b09 100%);
    --bg-sidebar: rgba(23, 18, 15, 0.84);
    --bg-surface: rgba(29, 23, 20, 0.78);
    --bg-surface-hover: rgba(39, 31, 27, 0.86);
    --bg-popover: rgba(25, 20, 17, 0.98);
    --bg-inset: rgba(12, 9, 7, 0.60);
    --bg-inset-hover: rgba(240, 222, 204, 0.05);
    --border-subtle: rgba(240, 222, 204, 0.08);
    --border-strong: rgba(240, 222, 204, 0.15);
    --text-main: #f3ece6;
    --text-sec: #d0c2b6;
    --text-muted: #98887b;
    --text-faint: #6c5e53;
    --accent-primary: #bd7440;
    --accent-primary-hover: #d18854;
    --accent-text: #ebc09d;
    --accent-soft: rgba(196, 123, 71, 0.15);
    --accent-border: rgba(214, 143, 92, 0.27);
    --accent-glow: rgba(189, 116, 64, 0.25);
    --orb-a: rgba(196, 123, 71, 0.09);
    --orb-b: rgba(168, 102, 58, 0.05);
    --tone-1: #f2888d;
    --tone-2: #68cf9e;
    --tone-3: #7cb4f4;
    --tone-4: #c79df2;
  }

  [data-theme="ocean-abyss"] {
    --bg-canvas: #070d11;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(43, 141, 163, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(59, 164, 188, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0a1218 0%, #050a0d 100%);
    --bg-sidebar: rgba(11, 20, 26, 0.84);
    --bg-surface: rgba(16, 26, 33, 0.76);
    --bg-surface-hover: rgba(22, 35, 44, 0.86);
    --bg-popover: rgba(13, 22, 29, 0.98);
    --bg-inset: rgba(5, 10, 14, 0.62);
    --bg-inset-hover: rgba(195, 230, 242, 0.05);
    --border-subtle: rgba(195, 230, 242, 0.08);
    --border-strong: rgba(195, 230, 242, 0.15);
    --text-main: #edf4f7;
    --text-sec: #bdd0d9;
    --text-muted: #7f97a3;
    --text-faint: #556b76;
    --accent-primary: #2b8da3;
    --accent-primary-hover: #3ba4bc;
    --accent-text: #7dd0e0;
    --accent-soft: rgba(43, 141, 163, 0.15);
    --accent-border: rgba(94, 194, 214, 0.26);
    --accent-glow: rgba(43, 141, 163, 0.27);
    --orb-a: rgba(43, 141, 163, 0.10);
    --orb-b: rgba(30, 105, 126, 0.06);
    --tone-1: #f28895;
    --tone-2: #56d4a8;
    --tone-3: #73b7ff;
    --tone-4: #c79ef9;
  }

  [data-theme="ayu-dark"] {
    --bg-canvas: #0b0e14;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(230, 155, 58, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(89, 194, 255, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #0e121a 0%, #080b10 100%);
    --bg-sidebar: rgba(15, 19, 27, 0.84);
    --bg-surface: rgba(19, 23, 33, 0.78);
    --bg-surface-hover: rgba(27, 33, 46, 0.88);
    --bg-popover: rgba(16, 20, 29, 0.98);
    --bg-inset: rgba(8, 11, 16, 0.62);
    --bg-inset-hover: rgba(230, 225, 207, 0.05);
    --border-subtle: rgba(230, 225, 207, 0.078);
    --border-strong: rgba(230, 225, 207, 0.148);
    --text-main: #ece7d9;
    --text-sec: #c2bdb0;
    --text-muted: #828a99;
    --text-faint: #576070;
    --accent-primary: #d98c2b;
    --accent-primary-hover: #eca03e;
    --accent-text: #ffd173;
    --accent-soft: rgba(230, 155, 58, 0.14);
    --accent-border: rgba(242, 174, 73, 0.27);
    --accent-glow: rgba(217, 140, 43, 0.26);
    --orb-a: rgba(230, 155, 58, 0.09);
    --orb-b: rgba(89, 194, 255, 0.05);
    --tone-1: #f0767d;
    --tone-2: #8ce0bf;
    --tone-3: #68c4ff;
    --tone-4: #d2a6ff;
  }

  [data-theme="dracula-soft"] {
    --bg-canvas: #1c1d27;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(141, 107, 230, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(189, 147, 249, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #20222e 0%, #181922 100%);
    --bg-sidebar: rgba(31, 33, 45, 0.85);
    --bg-surface: rgba(38, 40, 54, 0.80);
    --bg-surface-hover: rgba(49, 52, 70, 0.88);
    --bg-popover: rgba(33, 35, 48, 0.98);
    --bg-inset: rgba(21, 22, 31, 0.64);
    --bg-inset-hover: rgba(220, 222, 245, 0.055);
    --border-subtle: rgba(220, 222, 245, 0.085);
    --border-strong: rgba(220, 222, 245, 0.16);
    --text-main: #f0f0f5;
    --text-sec: #c7c9db;
    --text-muted: #8d91ae;
    --text-faint: #636785;
    --accent-primary: #8563de;
    --accent-primary-hover: #9b7bf0;
    --accent-text: #c8b4ff;
    --accent-soft: rgba(155, 123, 240, 0.15);
    --accent-border: rgba(189, 147, 249, 0.28);
    --accent-glow: rgba(133, 99, 222, 0.27);
    --orb-a: rgba(141, 107, 230, 0.10);
    --orb-b: rgba(189, 147, 249, 0.06);
    --tone-1: #f27c98;
    --tone-2: #6cd995;
    --tone-3: #7dc7f2;
    --tone-4: #bd93f9;
  }

  [data-theme="monokai-pro"] {
    --bg-canvas: #221f22;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(224, 155, 82, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(255, 97, 136, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #262327 0%, #1d1a1d 100%);
    --bg-sidebar: rgba(38, 35, 39, 0.86);
    --bg-surface: rgba(45, 42, 46, 0.80);
    --bg-surface-hover: rgba(57, 53, 59, 0.88);
    --bg-popover: rgba(40, 37, 41, 0.98);
    --bg-inset: rgba(26, 24, 27, 0.64);
    --bg-inset-hover: rgba(252, 252, 250, 0.055);
    --border-subtle: rgba(252, 252, 250, 0.082);
    --border-strong: rgba(252, 252, 250, 0.155);
    --text-main: #f7f7f4;
    --text-sec: #c5c4c4;
    --text-muted: #939194;
    --text-faint: #69676b;
    --accent-primary: #d98945;
    --accent-primary-hover: #ea9c59;
    --accent-text: #ffd866;
    --accent-soft: rgba(224, 155, 82, 0.15);
    --accent-border: rgba(255, 216, 102, 0.27);
    --accent-glow: rgba(217, 137, 69, 0.25);
    --orb-a: rgba(224, 155, 82, 0.09);
    --orb-b: rgba(255, 97, 136, 0.05);
    --tone-1: #ff7392;
    --tone-2: #a9dc76;
    --tone-3: #78dce8;
    --tone-4: #ab9df2;
  }

  [data-theme="solarized-dark"] {
    --bg-canvas: #00212b;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(38, 139, 210, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(42, 161, 152, 0.07) 0%, transparent 52%),
      linear-gradient(180deg, #002833 0%, #001c24 100%);
    --bg-sidebar: rgba(3, 42, 52, 0.86);
    --bg-surface: rgba(7, 54, 66, 0.78);
    --bg-surface-hover: rgba(12, 68, 82, 0.86);
    --bg-popover: rgba(5, 46, 57, 0.98);
    --bg-inset: rgba(0, 26, 34, 0.64);
    --bg-inset-hover: rgba(147, 161, 161, 0.08);
    --border-subtle: rgba(147, 161, 161, 0.14);
    --border-strong: rgba(147, 161, 161, 0.25);
    --text-main: #e6efed;
    --text-sec: #b5c7c7;
    --text-muted: #839496;
    --text-faint: #5c737a;
    --accent-primary: #268bd2;
    --accent-primary-hover: #3b9ce0;
    --accent-text: #7cc4f5;
    --accent-soft: rgba(38, 139, 210, 0.16);
    --accent-border: rgba(76, 172, 235, 0.30);
    --accent-glow: rgba(38, 139, 210, 0.26);
    --orb-a: rgba(38, 139, 210, 0.10);
    --orb-b: rgba(42, 161, 152, 0.07);
    --tone-1: #ed7472;
    --tone-2: #76cc8c;
    --tone-3: #63b5ed;
    --tone-4: #b0a3ee;
  }

  [data-theme="ruby-wine"] {
    --bg-canvas: #110e10;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(168, 40, 72, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(136, 26, 56, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #151114 0%, #0d0a0c 100%);
    --bg-sidebar: rgba(22, 17, 20, 0.84);
    --bg-surface: rgba(27, 22, 25, 0.78);
    --bg-surface-hover: rgba(37, 30, 34, 0.86);
    --bg-popover: rgba(23, 18, 21, 0.98);
    --bg-inset: rgba(11, 8, 10, 0.60);
    --bg-inset-hover: rgba(245, 220, 228, 0.05);
    --border-subtle: rgba(245, 220, 228, 0.08);
    --border-strong: rgba(245, 220, 228, 0.15);
    --text-main: #f5eff1;
    --text-sec: #cfc2c6;
    --text-muted: #96878d;
    --text-faint: #6a5c62;
    --accent-primary: #a82848;
    --accent-primary-hover: #c23659;
    --accent-text: #f0a3b5;
    --accent-soft: rgba(168, 40, 72, 0.16);
    --accent-border: rgba(214, 86, 118, 0.28);
    --accent-glow: rgba(168, 40, 72, 0.28);
    --orb-a: rgba(168, 40, 72, 0.10);
    --orb-b: rgba(136, 26, 56, 0.06);
    --tone-1: #f58b9a;
    --tone-2: #56d3a4;
    --tone-3: #73b3fc;
    --tone-4: #c89ffb;
  }

  [data-theme="amber-night"] {
    --bg-canvas: #0d0a07;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(184, 118, 44, 0.09) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(146, 92, 34, 0.05) 0%, transparent 52%),
      linear-gradient(180deg, #110d09 0%, #090705 100%);
    --bg-sidebar: rgba(19, 15, 11, 0.86);
    --bg-surface: rgba(24, 19, 14, 0.80);
    --bg-surface-hover: rgba(34, 27, 20, 0.88);
    --bg-popover: rgba(21, 16, 12, 0.98);
    --bg-inset: rgba(9, 7, 5, 0.66);
    --bg-inset-hover: rgba(237, 224, 206, 0.05);
    --border-subtle: rgba(237, 224, 206, 0.08);
    --border-strong: rgba(237, 224, 206, 0.15);
    --text-main: #ede0ce;
    --text-sec: #c8b69d;
    --text-muted: #907d65;
    --text-faint: #635442;
    --accent-primary: #b8762c;
    --accent-primary-hover: #cf8a3c;
    --accent-text: #e6b97a;
    --accent-soft: rgba(184, 118, 44, 0.15);
    --accent-border: rgba(217, 155, 82, 0.27);
    --accent-glow: rgba(184, 118, 44, 0.25);
    --orb-a: rgba(184, 118, 44, 0.08);
    --orb-b: rgba(146, 92, 34, 0.05);
    --tone-1: #eb8682;
    --tone-2: #7ac992;
    --tone-3: #7eb2e8;
    --tone-4: #c69ae8;
  }

  [data-theme="cold-slate"] {
    --bg-canvas: #0e1116;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(59, 111, 216, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(100, 140, 210, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #12161d 0%, #0b0e12 100%);
    --bg-sidebar: rgba(18, 22, 29, 0.84);
    --bg-surface: rgba(24, 29, 37, 0.78);
    --bg-surface-hover: rgba(32, 39, 49, 0.86);
    --bg-popover: rgba(20, 25, 32, 0.98);
    --bg-inset: rgba(10, 13, 18, 0.60);
    --bg-inset-hover: rgba(210, 224, 245, 0.05);
    --border-subtle: rgba(210, 224, 245, 0.082);
    --border-strong: rgba(210, 224, 245, 0.155);
    --text-main: #edf1f7;
    --text-sec: #c2cbd8;
    --text-muted: #8592a6;
    --text-faint: #5c677a;
    --accent-primary: #3b6fd8;
    --accent-primary-hover: #5284ea;
    --accent-text: #94b8ff;
    --accent-soft: rgba(59, 111, 216, 0.15);
    --accent-border: rgba(114, 156, 242, 0.27);
    --accent-glow: rgba(59, 111, 216, 0.27);
    --orb-a: rgba(59, 111, 216, 0.10);
    --orb-b: rgba(100, 140, 210, 0.06);
    --tone-1: #f58694;
    --tone-2: #50d2a2;
    --tone-3: #73b4ff;
    --tone-4: #c69efa;
  }

  [data-theme="imperial-jade"] {
    --bg-canvas: #0a100f;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(60, 143, 129, 0.10) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(102, 184, 170, 0.06) 0%, transparent 52%),
      linear-gradient(180deg, #0e1614 0%, #070c0b 100%);
    --bg-sidebar: rgba(14, 22, 20, 0.84);
    --bg-surface: rgba(19, 29, 27, 0.78);
    --bg-surface-hover: rgba(26, 39, 36, 0.86);
    --bg-popover: rgba(16, 25, 23, 0.98);
    --bg-inset: rgba(7, 13, 12, 0.62);
    --bg-inset-hover: rgba(210, 238, 230, 0.05);
    --border-subtle: rgba(210, 238, 230, 0.08);
    --border-strong: rgba(210, 238, 230, 0.15);
    --text-main: #edf4f1;
    --text-sec: #bfd0ca;
    --text-muted: #839992;
    --text-faint: #596e67;
    --accent-primary: #3c8f81;
    --accent-primary-hover: #4ca696;
    --accent-text: #8bd6c8;
    --accent-soft: rgba(60, 143, 129, 0.15);
    --accent-border: rgba(114, 198, 184, 0.27);
    --accent-glow: rgba(60, 143, 129, 0.26);
    --orb-a: rgba(60, 143, 129, 0.10);
    --orb-b: rgba(102, 184, 170, 0.06);
    --tone-1: #f28691;
    --tone-2: #64d8ae;
    --tone-3: #75b6f8;
    --tone-4: #c9a1f6;
  }

  [data-theme="sumi-ink"] {
    --bg-canvas: #131315;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(201, 100, 66, 0.08) 0%, transparent 56%),
      radial-gradient(680px circle at 92% 96%, rgba(160, 148, 134, 0.045) 0%, transparent 52%),
      linear-gradient(180deg, #17171a 0%, #0f0f11 100%);
    --bg-sidebar: rgba(23, 23, 26, 0.85);
    --bg-surface: rgba(29, 29, 32, 0.78);
    --bg-surface-hover: rgba(39, 39, 43, 0.86);
    --bg-popover: rgba(25, 25, 28, 0.98);
    --bg-inset: rgba(11, 11, 13, 0.58);
    --bg-inset-hover: rgba(246, 244, 239, 0.05);
    --border-subtle: rgba(246, 244, 239, 0.082);
    --border-strong: rgba(246, 244, 239, 0.155);
    --text-main: #f6f4ef;
    --text-sec: #cfc9be;
    --text-muted: #928d85;
    --text-faint: #65615a;
    --accent-primary: #c96442;
    --accent-primary-hover: #dc7754;
    --accent-text: #f3a688;
    --accent-soft: rgba(201, 100, 66, 0.15);
    --accent-border: rgba(226, 132, 98, 0.28);
    --accent-glow: rgba(201, 100, 66, 0.25);
    --orb-a: rgba(201, 100, 66, 0.08);
    --orb-b: rgba(160, 148, 134, 0.045);
    --tone-1: #f4868c;
    --tone-2: #5cd19f;
    --tone-3: #76b4fa;
    --tone-4: #caa0f8;
  }

  [data-theme="paper"] {
    --bg-canvas: #f4f1ea;
    --bg-canvas-grad:
      radial-gradient(820px circle at 12% 0%, rgba(253, 230, 138, 0.22) 0%, transparent 55%),
      radial-gradient(720px circle at 90% 95%, rgba(199, 210, 254, 0.20) 0%, transparent 55%),
      linear-gradient(180deg, #f7f4ed 0%, #ede8dc 100%);
    --bg-sidebar: rgba(245, 241, 233, 0.82);
    --bg-surface: rgba(255, 255, 255, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(255, 254, 251, 0.98);
    --bg-inset: rgba(24, 24, 27, 0.035);
    --bg-inset-hover: rgba(24, 24, 27, 0.055);
    --ring-track: rgba(24, 24, 27, 0.085);
    --nav-active-bg: rgba(24, 24, 27, 0.055);
    --border-subtle: rgba(24, 24, 27, 0.075);
    --border-strong: rgba(24, 24, 27, 0.14);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #18181b;
    --text-sec: #3f3f46;
    --text-muted: #67676f;
    --text-faint: #96969f;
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
    --bg-sidebar: rgba(238, 245, 253, 0.82);
    --bg-surface: rgba(255, 255, 255, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(252, 254, 255, 0.98);
    --bg-inset: rgba(15, 23, 42, 0.035);
    --bg-inset-hover: rgba(15, 23, 42, 0.055);
    --ring-track: rgba(15, 23, 42, 0.085);
    --nav-active-bg: rgba(15, 23, 42, 0.055);
    --border-subtle: rgba(15, 23, 42, 0.075);
    --border-strong: rgba(15, 23, 42, 0.14);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #0f172a;
    --text-sec: #334155;
    --text-muted: #56667b;
    --text-faint: #8796ab;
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
    --bg-sidebar: rgba(238, 244, 238, 0.84);
    --bg-surface: rgba(251, 253, 251, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(251, 253, 251, 0.98);
    --bg-inset: rgba(20, 42, 30, 0.038);
    --bg-inset-hover: rgba(20, 42, 30, 0.058);
    --ring-track: rgba(20, 42, 30, 0.09);
    --nav-active-bg: rgba(20, 42, 30, 0.058);
    --border-subtle: rgba(20, 42, 30, 0.078);
    --border-strong: rgba(20, 42, 30, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #15241c;
    --text-sec: #344a3e;
    --text-muted: #546b5f;
    --text-faint: #7e9588;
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
    --bg-sidebar: rgba(238, 242, 248, 0.84);
    --bg-surface: rgba(250, 252, 255, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(250, 252, 255, 0.98);
    --bg-inset: rgba(30, 46, 66, 0.038);
    --bg-inset-hover: rgba(30, 46, 66, 0.058);
    --ring-track: rgba(30, 46, 66, 0.09);
    --nav-active-bg: rgba(30, 46, 66, 0.058);
    --border-subtle: rgba(30, 46, 66, 0.078);
    --border-strong: rgba(30, 46, 66, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #1b2636;
    --text-sec: #3b4b63;
    --text-muted: #596b85;
    --text-faint: #8394ab;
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
    --bg-sidebar: rgba(244, 238, 229, 0.84);
    --bg-surface: rgba(253, 251, 248, 0.88);
    --bg-surface-hover: rgba(255, 254, 252, 0.97);
    --bg-popover: rgba(253, 251, 248, 0.98);
    --bg-inset: rgba(56, 36, 22, 0.038);
    --bg-inset-hover: rgba(56, 36, 22, 0.058);
    --ring-track: rgba(56, 36, 22, 0.09);
    --nav-active-bg: rgba(56, 36, 22, 0.058);
    --border-subtle: rgba(56, 36, 22, 0.08);
    --border-strong: rgba(56, 36, 22, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #241913;
    --text-sec: #4b3a30;
    --text-muted: #705c4f;
    --text-faint: #9a8679;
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
    --bg-sidebar: rgba(242, 238, 250, 0.84);
    --bg-surface: rgba(253, 252, 255, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(253, 252, 255, 0.98);
    --bg-inset: rgba(38, 26, 66, 0.038);
    --bg-inset-hover: rgba(38, 26, 66, 0.058);
    --ring-track: rgba(38, 26, 66, 0.09);
    --nav-active-bg: rgba(38, 26, 66, 0.058);
    --border-subtle: rgba(38, 26, 66, 0.078);
    --border-strong: rgba(38, 26, 66, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #1d172c;
    --text-sec: #423859;
    --text-muted: #63577d;
    --text-faint: #8e83a8;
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
    --bg-sidebar: rgba(248, 240, 243, 0.84);
    --bg-surface: rgba(255, 252, 253, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(255, 252, 253, 0.98);
    --bg-inset: rgba(66, 24, 38, 0.038);
    --bg-inset-hover: rgba(66, 24, 38, 0.058);
    --ring-track: rgba(66, 24, 38, 0.09);
    --nav-active-bg: rgba(66, 24, 38, 0.058);
    --border-subtle: rgba(66, 24, 38, 0.078);
    --border-strong: rgba(66, 24, 38, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #28151c;
    --text-sec: #523540;
    --text-muted: #745663;
    --text-faint: #9f828d;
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
    --bg-sidebar: rgba(236, 246, 245, 0.84);
    --bg-surface: rgba(250, 254, 254, 0.88);
    --bg-surface-hover: rgba(255, 255, 255, 0.97);
    --bg-popover: rgba(250, 254, 254, 0.98);
    --bg-inset: rgba(16, 46, 44, 0.038);
    --bg-inset-hover: rgba(16, 46, 44, 0.058);
    --ring-track: rgba(16, 46, 44, 0.09);
    --nav-active-bg: rgba(16, 46, 44, 0.058);
    --border-subtle: rgba(16, 46, 44, 0.078);
    --border-strong: rgba(16, 46, 44, 0.15);
    --border-highlight: rgba(255, 255, 255, 0.95);
    --text-main: #122625;
    --text-sec: #314c4a;
    --text-muted: #506d6b;
    --text-faint: #7b9895;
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
  }
  body {
    font-family: 'Inter', 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  :fullscreen { width: 100vw; height: 100vh; background: var(--bg-canvas); }
  ::backdrop { background: var(--bg-canvas); }
  ::selection { background: var(--accent-soft); }
  ::selection { background: color-mix(in srgb, var(--accent-primary) 30%, transparent); color: var(--text-main); }
  button, input, select, textarea { font-family: inherit; }

  /* Pesos tipográficos equilibrados com Inter */
  .app-canvas .font-black { font-weight: 700; }
  .app-canvas .font-extrabold { font-weight: 600; }
  .app-canvas .uppercase.tracking-widest,
  .app-canvas .uppercase.tracking-wider { letter-spacing: 0.06em; }

  /* Tracking editorial levemente negativo em títulos (especificidade zero: classes tracking-* continuam vencendo) */
  :where(h1, h2, h3, .text-xl, .text-2xl, .text-3xl, .text-4xl, .text-5xl) { letter-spacing: -0.015em; }

  .app-canvas button:focus:not(:focus-visible),
  .app-canvas [tabindex]:focus:not(:focus-visible) {
    outline: none;
  }

  /* Foco de teclado limpo na cor de destaque do tema ativo (segue o raio de borda do próprio elemento) */
  :focus-visible {
    outline: 2px solid var(--accent-primary);
    outline: 2px solid color-mix(in srgb, var(--accent-primary) 80%, transparent);
    outline-offset: 2px;
  }
  /* Campos já possuem anel de foco próprio (borda + halo suave) */
  .app-input:focus-visible,
  .app-input-inset:focus-visible,
  .app-input-inset :focus-visible {
    outline: none;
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
    filter: blur(110px);
    opacity: 0.72;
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
    transform: translateY(-2px);
    box-shadow: var(--glass-specular), var(--card-shadow);
  }
  .vivid-card-hover:active { transform: translateY(0); }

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
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 60%), var(--accent-primary);
    color: #ffffff !important;
    border: 1px solid rgba(255, 255, 255, 0.10);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 1px 2px rgba(0, 0, 0, 0.18), 0 8px 22px -10px var(--accent-glow);
    transition: background-color 0.18s ease, transform 0.18s var(--ease-out), box-shadow 0.18s ease, filter 0.18s ease;
  }
  .app-btn-primary:hover:not(:disabled) {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.02) 60%), var(--accent-primary-hover);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 1px 2px rgba(0, 0, 0, 0.18), 0 12px 26px -10px var(--accent-glow);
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
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-faint);
  }

  .app-display {
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1;
    font-variant-numeric: tabular-nums;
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
    transform: translateY(-2px);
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
    border-color: var(--border-subtle);
  }
  .app-icon-btn:active { transform: scale(0.94); }
  .app-icon-btn.is-active {
    color: var(--text-main);
    background-color: var(--nav-active-bg);
    border-color: var(--accent-border);
  }
  .app-icon-btn.is-danger { color: #fb7185; }
  .app-icon-btn.is-danger:hover { color: #f43f5e; background-color: rgba(244, 63, 94, 0.10); border-color: rgba(244, 63, 94, 0.18); }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) .app-icon-btn.is-danger { color: #e11d48; }

  /* Navegação lateral com indicador de aba ativa */
  .app-nav-item {
    position: relative;
    color: var(--text-muted);
    border: 1px solid transparent;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .app-nav-item:hover { color: var(--text-main); background-color: var(--bg-inset-hover); }
  .app-nav-item.is-active {
    color: var(--text-main);
    background: var(--nav-active-bg);
    border-color: var(--border-subtle);
    box-shadow: inset 0 1px 0 var(--border-highlight);
  }
  .app-nav-item.is-active::before {
    content: '';
    position: absolute;
    left: -12px;
    top: 50%;
    width: 3px;
    height: 18px;
    border-radius: 0 3px 3px 0;
    background: var(--accent-primary);
    transform: translateY(-50%);
    box-shadow: 0 0 10px var(--accent-glow);
  }
  .app-nav-item.is-active .app-nav-icon { color: var(--accent-primary); }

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

  /* Barra de progresso */
  .app-progress {
    position: relative;
    width: 100%;
    height: 6px;
    border-radius: 999px;
    overflow: hidden;
    background-color: var(--bg-inset);
    box-shadow: inset 0 0 0 1px var(--border-subtle);
  }
  .app-progress-bar {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-primary-hover) 100%);
    box-shadow: 0 0 12px var(--accent-glow);
    transition: width 0.7s var(--ease-out);
  }

  /* Ofensiva (chama acesa / apagada) */
  .streak-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border-radius: 12px;
    border: 1px solid var(--border-subtle);
    background-color: var(--bg-inset);
    color: var(--text-sec);
    transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease, transform 0.18s var(--ease-out);
  }
  .streak-chip:hover { border-color: var(--border-strong); color: var(--text-main); }
  .streak-chip:active { transform: scale(0.97); }
  .streak-chip.is-lit {
    color: #fbbf24;
    border-color: rgba(251, 146, 60, 0.28);
    background: linear-gradient(135deg, rgba(249, 115, 22, 0.16) 0%, rgba(244, 63, 94, 0.08) 100%);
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

  /* Grade de resumo (Bento) responsiva considerando a barra lateral */
  .dash-bento {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  @media (min-width: 640px) {
    .dash-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dash-bento > .dash-bento-hero { grid-column: span 2 / span 2; }
  }
  @media (min-width: 1180px) {
    .dash-bento { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 1fr); }
    .dash-bento > .dash-bento-hero { grid-column: auto; }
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
    border: 1px solid var(--border-strong);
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

  /* Coloração tonal do Pinyin: luminosidade perceptual equalizada entre os 4 tons.
     Escuros: definidos na base :root e calibrados em cada tema escuro.
     Claros: tons profundos com contraste AA sobre papel/cristal. */
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) {
    --tone-1: #c42136;
    --tone-2: #04784f;
    --tone-3: #1d5bd6;
    --tone-4: #7232d8;
  }
  .pinyin-tone-1 { color: var(--tone-1); font-weight: 600; }
  .pinyin-tone-2 { color: var(--tone-2); font-weight: 600; }
  .pinyin-tone-3 { color: var(--tone-3); font-weight: 600; }
  .pinyin-tone-4 { color: var(--tone-4); font-weight: 600; }
  .pinyin-tone-5 { color: var(--text-muted); font-weight: 500; }

  @keyframes flamePulse {
    0%, 100% { transform: scale(1) rotate(-2deg); filter: drop-shadow(0 0 6px rgba(249, 115, 22, 0.5)); }
    50% { transform: scale(1.08) rotate(2deg); filter: drop-shadow(0 0 10px rgba(251, 146, 60, 0.75)); }
  }
  .streak-flame-alive {
    animation: flamePulse 2.4s ease-in-out infinite;
  }

  /* Scrollbars discretas e adaptadas ao tema (finas, sem trilho, polegar translúcido) */
  :root {
    --scrollbar-thumb: rgba(255, 255, 255, 0.11);
    --scrollbar-thumb-hover: rgba(255, 255, 255, 0.22);
  }
  :is([data-theme="paper"], [data-theme="crystal"], [data-theme="matcha-light"], [data-theme="nord-light"], [data-theme="sand-light"], [data-theme="lavender-light"], [data-theme="rose-light"], [data-theme="mint-light"]) {
    --scrollbar-thumb: rgba(15, 23, 42, 0.16);
    --scrollbar-thumb-hover: rgba(15, 23, 42, 0.30);
  }
  * {
    scrollbar-width: thin;
    scrollbar-color: var(--scrollbar-thumb) transparent;
  }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track, ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background-color: var(--scrollbar-thumb);
    border: 3px solid transparent;
    background-clip: padding-box;
    border-radius: 999px;
  }
  ::-webkit-scrollbar-thumb:hover { background-color: var(--scrollbar-thumb-hover); }

  .anki-content img { max-width: 100%; max-height: 50vh; object-fit: contain; border-radius: 0.75rem; margin: 0.5rem auto; display: block; }
  .custom-scrollbar { scrollbar-width: thin; scrollbar-color: var(--scrollbar-thumb) transparent; }
  .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border: 0; border-radius: 999px; }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--scrollbar-thumb-hover); }

  @keyframes popIn {
    0% { opacity: 0; transform: translateY(6px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  .animate-pop { animation: popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }

  @keyframes slideInRight {
    0% { opacity: 0; transform: translateX(24px); }
    100% { opacity: 1; transform: translateX(0); }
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
  .chart-scroll-container::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border: 0; border-radius: 4px; }

  /* Texto em chinês (quando marcado com lang="zh"): Noto Sans SC, sem tracking negativo */
  :lang(zh), :lang(zh-CN), :lang(zh-Hans), :lang(zh-TW), :lang(zh-Hant) {
    font-family: 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Inter', sans-serif;
    letter-spacing: 0;
  }
`;
