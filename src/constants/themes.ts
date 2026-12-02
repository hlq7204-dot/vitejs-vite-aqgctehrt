import { Layers, List, CheckSquare, Keyboard } from 'lucide-react';
import type { Folder, Deck, ThemeOption, CardTypeOption } from '../types';

export const initialFolders: Folder[] = [];
export const initialDecks: Deck[] = [];

export interface AppThemeDefinition {
  id: string;
  label: string;
  mode: 'light' | 'dark';
  swatch: string;
  dotColor: string;
}

export const AMBIENT_THEMES: AppThemeDefinition[] = [
  // Temas Escuros (bases sóbrias neutras + acento de cor refinado)
  {
    id: 'midnight',
    label: 'Obsidiana',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #101218 0%, #1f2338 55%, #818cf8 100%)',
    dotColor: '#818cf8',
  },
  {
    id: 'ocean',
    label: 'Safira Profunda',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #0c121c 0%, #152b47 55%, #38bdf8 100%)',
    dotColor: '#38bdf8',
  },
  {
    id: 'forest',
    label: 'Matcha & Floresta',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #0d1311 0%, #173329 55%, #34d399 100%)',
    dotColor: '#10b981',
  },
  {
    id: 'crimson',
    label: 'Rubi Noturno',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #130e10 0%, #3b1320 55%, #fb7185 100%)',
    dotColor: '#f43f5e',
  },
  {
    id: 'amethyst',
    label: 'Nebulosa Violeta',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #110f17 0%, #2c1945 55%, #c084fc 100%)',
    dotColor: '#a855f7',
  },
  {
    id: 'aurora',
    label: 'Ciano Boreal',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #0c1315 0%, #143338 55%, #2dd4bf 100%)',
    dotColor: '#14b8a6',
  },
  {
    id: 'espresso',
    label: 'Café & Âmbar',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #131110 0%, #33231b 55%, #fb923c 100%)',
    dotColor: '#f97316',
  },
  {
    id: 'terracotta',
    label: 'Brasa & Terracota',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #14100f 0%, #3b1e17 55%, #f87171 100%)',
    dotColor: '#ef4444',
  },
  {
    id: 'nord',
    label: 'Ardósia Ártica',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #11151d 0%, #202c3d 55%, #93c5fd 100%)',
    dotColor: '#60a5fa',
  },
  {
    id: 'sakura',
    label: 'Ameixa & Sakura',
    mode: 'dark',
    swatch: 'linear-gradient(135deg, #130f13 0%, #381832 55%, #f472b6 100%)',
    dotColor: '#ec4899',
  },
  // Temas Claros (apenas os 2 solicitados, sem parênteses)
  {
    id: 'paper',
    label: 'Papel & Tinta',
    mode: 'light',
    swatch: 'linear-gradient(135deg, #faf8f5 0%, #fde68a 50%, #6366f1 100%)',
    dotColor: '#f59e0b',
  },
  {
    id: 'crystal',
    label: 'Brisa Clara',
    mode: 'light',
    swatch: 'linear-gradient(135deg, #f0f7ff 0%, #bae6fd 50%, #0284c7 100%)',
    dotColor: '#0ea5e9',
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
  { id: 'indigo', label: 'Índigo', color: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30' },
  { id: 'cyan', label: 'Ciano', color: 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' },
  { id: 'emerald', label: 'Esmeralda', color: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  { id: 'rose', label: 'Coral', color: 'bg-rose-500/15 text-rose-400 border border-rose-500/30' },
  { id: 'amber', label: 'Solar', color: 'bg-amber-500/15 text-amber-400 border border-amber-500/30' },
  { id: 'violet', label: 'Violeta', color: 'bg-violet-500/15 text-violet-400 border border-violet-500/30' },
  { id: 'blue', label: 'Safira', color: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  { id: 'teal', label: 'Jade', color: 'bg-teal-500/15 text-teal-400 border border-teal-500/30' },
  { id: 'lime', label: 'Lima', color: 'bg-lime-500/15 text-lime-400 border border-lime-500/30' },
  { id: 'orange', label: 'Tangerina', color: 'bg-orange-500/15 text-orange-400 border border-orange-500/30' },
  { id: 'fuchsia', label: 'Fúcsia', color: 'bg-fuchsia-500/15 text-fuchsia-400 border border-fuchsia-500/30' },
  { id: 'aurora-grad', label: 'Aurora', color: 'bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-sm' },
  { id: 'sunset-grad', label: 'Crepúsculo', color: 'bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm' },
  { id: 'slate', label: 'Grafite', color: 'bg-slate-500/15 text-slate-400 border border-slate-500/30' },
];

export const DECK_THEMES: ThemeOption[] = [
  { id: 'ocean', label: 'Oceano', color: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm' },
  { id: 'forest', label: 'Floresta', color: 'bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-sm' },
  { id: 'fire', label: 'Fogo Imperial', color: 'bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-sm' },
  { id: 'sunset', label: 'Pôr do Sol', color: 'bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-sm' },
  { id: 'grape', label: 'Ametista', color: 'bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-sm' },
  { id: 'gold', label: 'Ouro Solar', color: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm' },
  { id: 'hologram', label: 'Holograma', color: 'bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 text-white shadow-sm' },
  { id: 'jade', label: 'Jade Real', color: 'bg-gradient-to-br from-teal-400 to-emerald-600 text-white shadow-sm' },
  { id: 'sakura', label: 'Sakura', color: 'bg-gradient-to-br from-rose-400 to-purple-600 text-white shadow-sm' },
  { id: 'cyberpunk', label: 'Cyberpunk', color: 'bg-fuchsia-600 text-white shadow-sm' },
  { id: 'toxic', label: 'Neon Lima', color: 'bg-lime-500 text-slate-950 shadow-sm' },
  { id: 'abyss', label: 'Índigo Escuro', color: 'bg-indigo-600 text-white shadow-sm' },
  { id: 'blood', label: 'Carmesim', color: 'bg-rose-700 text-white shadow-sm' },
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
    --bg-sidebar: rgba(15, 17, 22, 0.72);
    --bg-surface: rgba(23, 26, 33, 0.62);
    --bg-surface-hover: rgba(30, 34, 43, 0.74);
    --bg-popover: rgba(20, 23, 30, 0.90);
    --bg-inset: rgba(9, 11, 15, 0.42);
    --bg-inset-hover: rgba(255, 255, 255, 0.045);
    --nav-active-bg: rgba(255, 255, 255, 0.065);
    --border-subtle: rgba(255, 255, 255, 0.07);
    --border-strong: rgba(255, 255, 255, 0.13);
    --border-highlight: rgba(255, 255, 255, 0.09);
    --text-main: #f4f6fa;
    --text-sec: #c6cdd9;
    --text-muted: #8a93a5;
    --text-faint: #5f6878;
    --glass-sheen: linear-gradient(160deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 38%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    --shadow-soft: 0 1px 2px rgba(0, 0, 0, 0.22), 0 8px 24px -14px rgba(0, 0, 0, 0.5);
    --card-shadow: 0 2px 4px rgba(0, 0, 0, 0.22), 0 18px 36px -18px rgba(0, 0, 0, 0.62);
    --shadow-pop: 0 4px 10px rgba(0, 0, 0, 0.25), 0 24px 56px -14px rgba(0, 0, 0, 0.7);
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
    --bg-popover: rgba(16, 22, 32, 0.92);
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
    --bg-popover: rgba(19, 22, 30, 0.92);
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
    --bg-popover: rgba(17, 23, 20, 0.92);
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
    --bg-popover: rgba(24, 18, 21, 0.92);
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
    --bg-popover: rgba(22, 19, 29, 0.92);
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
    --bg-popover: rgba(16, 24, 27, 0.92);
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
    --bg-popover: rgba(24, 22, 20, 0.92);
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
    --bg-popover: rgba(25, 20, 18, 0.92);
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
    --bg-popover: rgba(21, 27, 37, 0.92);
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
    --bg-popover: rgba(24, 19, 24, 0.92);
    --accent-primary: #db2777;
    --accent-primary-hover: #ec4899;
    --accent-text: #f9a8d4;
    --accent-soft: rgba(236, 72, 153, 0.14);
    --accent-border: rgba(244, 114, 182, 0.24);
    --accent-glow: rgba(219, 39, 119, 0.28);
    --orb-a: rgba(219, 39, 119, 0.10);
    --orb-b: rgba(168, 85, 247, 0.06);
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
    --bg-popover: rgba(255, 254, 251, 0.94);
    --bg-inset: rgba(24, 24, 27, 0.042);
    --bg-inset-hover: rgba(24, 24, 27, 0.06);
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
    --bg-popover: rgba(252, 254, 255, 0.94);
    --bg-inset: rgba(15, 23, 42, 0.042);
    --bg-inset-hover: rgba(15, 23, 42, 0.06);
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

  body, html {
    background: var(--bg-canvas);
    color: var(--text-main);
  }
  :fullscreen { width: 100vw; height: 100vh; background: var(--bg-canvas); }
  ::backdrop { background: var(--bg-canvas); }
  ::selection { background: var(--accent-soft); }
  button, input, select, textarea { font-family: inherit; }

  /* Pesos tipográficos equilibrados com Inter */
  .app-canvas .font-black { font-weight: 700; }
  .app-canvas .font-extrabold { font-weight: 600; }
  .app-canvas .uppercase.tracking-widest,
  .app-canvas .uppercase.tracking-wider { letter-spacing: 0.06em; }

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

  [data-theme="paper"] .heat-lv-4,
  [data-theme="crystal"] .heat-lv-4 {
    background-color: #10b981;
    border-color: #059669;
  }
  [data-theme="paper"] .heat-lv-5,
  [data-theme="crystal"] .heat-lv-5 {
    background-color: #047857;
    border-color: #065f46;
  }
  [data-theme="paper"] .heat-lv-6,
  [data-theme="crystal"] .heat-lv-6 {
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
  }

  .app-row-hover { transition: background-color 0.15s ease, color 0.15s ease; }
  .app-row-hover:hover { background-color: var(--bg-inset-hover); }
  .app-row-active {
    background: var(--nav-active-bg);
    border: 1px solid var(--border-subtle);
  }

  .app-menu-item { border-radius: 8px; transition: background-color 0.15s ease; }
  .app-menu-item:hover { background-color: var(--bg-inset-hover); }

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
  [data-theme="paper"] .app-icon-btn.is-danger,
  [data-theme="crystal"] .app-icon-btn.is-danger { color: #e11d48; }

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
    left: -9px;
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
    color: var(--text-faint);
    transition: border-color 0.2s ease, background 0.2s ease, transform 0.18s var(--ease-out);
  }
  .streak-chip:hover { border-color: var(--border-strong); }
  .streak-chip:active { transform: scale(0.97); }
  .streak-chip.is-lit {
    color: #fbbf24;
    border-color: rgba(251, 146, 60, 0.28);
    background: linear-gradient(135deg, rgba(249, 115, 22, 0.16) 0%, rgba(244, 63, 94, 0.08) 100%);
  }
  .streak-chip.is-lit:hover { border-color: rgba(251, 146, 60, 0.45); }
  [data-theme="paper"] .streak-chip.is-lit,
  [data-theme="crystal"] .streak-chip.is-lit { color: #c2410c; }
  .streak-flame {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    color: var(--text-faint);
    background-color: var(--bg-inset-hover);
  }
  .streak-chip.is-lit .streak-flame {
    color: #ffffff;
    background: linear-gradient(140deg, #fb923c 0%, #f97316 45%, #f43f5e 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 4px 14px -4px rgba(249, 115, 22, 0.6);
  }

  /* Cartão de destaque (resumo principal) com halo do acento do tema */
  .app-hero-card {
    position: relative;
    overflow: hidden;
    isolation: isolate;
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
  .app-card-sheen { position: relative; }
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
    backdrop-filter: blur(26px) saturate(165%);
    -webkit-backdrop-filter: blur(26px) saturate(165%);
    border: 1px solid var(--border-strong) !important;
    box-shadow: var(--glass-specular), var(--shadow-pop);
    transform-origin: top right;
    animation: menuIn 0.16s var(--ease-out);
  }
  @keyframes menuIn {
    0% { opacity: 0; transform: translateY(-4px) scale(0.97); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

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

  /* Cabeçalho da tela inicial: empilha em telas médias, alinha em telas largas */
  .dash-head {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .dash-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .dash-toolbar > .dash-search { flex: 1 1 100%; }
  @media (min-width: 560px) {
    .dash-toolbar > .dash-search { flex: 1 1 220px; }
  }
  @media (min-width: 1240px) {
    .dash-head { flex-direction: row; align-items: flex-end; justify-content: space-between; }
    .dash-toolbar { flex-wrap: nowrap; }
    .dash-toolbar > .dash-search { flex: 0 1 280px; width: 280px; }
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
  .app-ring-track { stroke: var(--bg-inset-hover); }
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
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900\\/80,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900\\/90,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900\\/95 {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(16px) saturate(135%);
    -webkit-backdrop-filter: blur(16px) saturate(135%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
  }

  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/50,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/60,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/70,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/75,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/80,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-950\\/90 {
    background-color: var(--bg-inset) !important;
    border-color: var(--border-subtle) !important;
  }

  /* Temas Claros (Papel & Tinta e Brisa Clara): Liquid Glass claro discreto com alto contraste */
  [data-theme="paper"] .bg-slate-900,
  [data-theme="paper"] .bg-slate-900\\/50,
  [data-theme="paper"] .bg-slate-900\\/80,
  [data-theme="paper"] .bg-slate-900\\/90,
  [data-theme="paper"] .bg-slate-900\\/95,
  [data-theme="crystal"] .bg-slate-900,
  [data-theme="crystal"] .bg-slate-900\\/50,
  [data-theme="crystal"] .bg-slate-900\\/80,
  [data-theme="crystal"] .bg-slate-900\\/90,
  [data-theme="crystal"] .bg-slate-900\\/95 {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(18px) saturate(145%);
    -webkit-backdrop-filter: blur(18px) saturate(145%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
  }

  [data-theme="paper"] .bg-slate-950,
  [data-theme="paper"] .bg-slate-950\\/35,
  [data-theme="paper"] .bg-slate-950\\/40,
  [data-theme="paper"] .bg-slate-950\\/50,
  [data-theme="paper"] .bg-slate-950\\/60,
  [data-theme="paper"] .bg-slate-950\\/70,
  [data-theme="paper"] .bg-slate-950\\/75,
  [data-theme="paper"] .bg-slate-950\\/80,
  [data-theme="paper"] .bg-slate-950\\/85,
  [data-theme="paper"] .bg-slate-950\\/90,
  [data-theme="crystal"] .bg-slate-950,
  [data-theme="crystal"] .bg-slate-950\\/35,
  [data-theme="crystal"] .bg-slate-950\\/40,
  [data-theme="crystal"] .bg-slate-950\\/50,
  [data-theme="crystal"] .bg-slate-950\\/60,
  [data-theme="crystal"] .bg-slate-950\\/70,
  [data-theme="crystal"] .bg-slate-950\\/75,
  [data-theme="crystal"] .bg-slate-950\\/80,
  [data-theme="crystal"] .bg-slate-950\\/85,
  [data-theme="crystal"] .bg-slate-950\\/90 {
    background-color: var(--bg-inset) !important;
  }

  [data-theme="paper"] .bg-slate-800,
  [data-theme="paper"] .bg-slate-800\\/60,
  [data-theme="paper"] .bg-slate-800\\/80,
  [data-theme="paper"] .bg-slate-800\\/90,
  [data-theme="crystal"] .bg-slate-800,
  [data-theme="crystal"] .bg-slate-800\\/60,
  [data-theme="crystal"] .bg-slate-800\\/80,
  [data-theme="crystal"] .bg-slate-800\\/90 {
    background-color: rgba(15, 23, 42, 0.06) !important;
    color: var(--text-main) !important;
  }

  [data-theme="paper"] .border-slate-800,
  [data-theme="paper"] .border-slate-800\\/80,
  [data-theme="paper"] .border-slate-800\\/90,
  [data-theme="paper"] .border-slate-700,
  [data-theme="paper"] .border-white\\/\\[0\\.07\\],
  [data-theme="paper"] .border-white\\/\\[0\\.08\\],
  [data-theme="paper"] .border-white\\/\\[0\\.09\\],
  [data-theme="paper"] .border-white\\/10,
  [data-theme="crystal"] .border-slate-800,
  [data-theme="crystal"] .border-slate-800\\/80,
  [data-theme="crystal"] .border-slate-800\\/90,
  [data-theme="crystal"] .border-slate-700,
  [data-theme="crystal"] .border-white\\/\\[0\\.07\\],
  [data-theme="crystal"] .border-white\\/\\[0\\.08\\],
  [data-theme="crystal"] .border-white\\/\\[0\\.09\\],
  [data-theme="crystal"] .border-white\\/10 {
    border-color: var(--border-subtle) !important;
  }

  [data-theme="paper"] .text-slate-100,
  [data-theme="paper"] .text-slate-200,
  [data-theme="crystal"] .text-slate-100,
  [data-theme="crystal"] .text-slate-200 {
    color: var(--text-main) !important;
  }

  [data-theme="paper"] .text-slate-300,
  [data-theme="paper"] .text-slate-400,
  [data-theme="crystal"] .text-slate-300,
  [data-theme="crystal"] .text-slate-400 {
    color: var(--text-sec) !important;
  }

  [data-theme="paper"] .text-slate-500,
  [data-theme="paper"] .text-slate-600,
  [data-theme="crystal"] .text-slate-500,
  [data-theme="crystal"] .text-slate-600 {
    color: var(--text-muted) !important;
  }

  /* Contraste legível de badges coloridas nos temas claros */
  [data-theme="paper"] .text-indigo-200,
  [data-theme="paper"] .text-indigo-300,
  [data-theme="paper"] .text-indigo-400,
  [data-theme="crystal"] .text-indigo-200,
  [data-theme="crystal"] .text-indigo-300,
  [data-theme="crystal"] .text-indigo-400 { color: #4338ca !important; }
  [data-theme="paper"] .text-cyan-200,
  [data-theme="paper"] .text-cyan-300,
  [data-theme="paper"] .text-cyan-400,
  [data-theme="crystal"] .text-cyan-200,
  [data-theme="crystal"] .text-cyan-300,
  [data-theme="crystal"] .text-cyan-400 { color: #0369a1 !important; }
  [data-theme="paper"] .text-emerald-200,
  [data-theme="paper"] .text-emerald-300,
  [data-theme="paper"] .text-emerald-400,
  [data-theme="crystal"] .text-emerald-200,
  [data-theme="crystal"] .text-emerald-300,
  [data-theme="crystal"] .text-emerald-400 { color: #047857 !important; }
  [data-theme="paper"] .text-amber-200,
  [data-theme="paper"] .text-amber-300,
  [data-theme="paper"] .text-amber-400,
  [data-theme="crystal"] .text-amber-200,
  [data-theme="crystal"] .text-amber-300,
  [data-theme="crystal"] .text-amber-400 { color: #b45309 !important; }
  [data-theme="paper"] .text-rose-200,
  [data-theme="paper"] .text-rose-300,
  [data-theme="paper"] .text-rose-400,
  [data-theme="crystal"] .text-rose-200,
  [data-theme="crystal"] .text-rose-300,
  [data-theme="crystal"] .text-rose-400 { color: #be123c !important; }
  [data-theme="paper"] .text-purple-100,
  [data-theme="paper"] .text-purple-200,
  [data-theme="paper"] .text-purple-300,
  [data-theme="crystal"] .text-purple-100,
  [data-theme="crystal"] .text-purple-200,
  [data-theme="crystal"] .text-purple-300 { color: #6d28d9 !important; }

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
  .chart-scroll-container::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.3); border-radius: 4px; }
`;
