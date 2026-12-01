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
  { code: 'zh-CN', label: 'Mandarim (Chinês Simplificado)' },
  { code: 'zh-TW', label: 'Mandarim (Chinês Tradicional)' },
  { code: 'en-US', label: 'Inglês (EUA)' },
  { code: 'en-GB', label: 'Inglês (Reino Unido)' },
  { code: 'es-ES', label: 'Espanhol' },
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
    --nav-active-bg: rgba(255, 255, 255, 0.07);
    --border-subtle: rgba(255, 255, 255, 0.055);
    --border-strong: rgba(255, 255, 255, 0.11);
    --text-main: #f4f6fa;
    --text-sec: #c3cbd8;
    --text-muted: #7c8596;
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.035) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.065);
    --shadow-soft: 0 6px 24px -12px rgba(0, 0, 0, 0.42);
    --card-shadow: 0 14px 32px -14px rgba(0, 0, 0, 0.56);
    --shadow-pop: 0 20px 48px -12px rgba(0, 0, 0, 0.65);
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
    --accent-secondary: #6366f1;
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
    --accent-secondary: #8b5cf6;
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
    --accent-secondary: #14b8a6;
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
    --accent-secondary: #fb7185;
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
    --accent-secondary: #c084fc;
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
    --accent-secondary: #06b6d4;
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
    --accent-secondary: #f59e0b;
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
    --accent-secondary: #f97316;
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
    --accent-secondary: #38bdf8;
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
    --accent-secondary: #c084fc;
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
    --nav-active-bg: rgba(24, 24, 27, 0.065);
    --border-subtle: rgba(24, 24, 27, 0.065);
    --border-strong: rgba(24, 24, 27, 0.13);
    --text-main: #18181b;
    --text-sec: #3f3f46;
    --text-muted: #71717a;
    --accent-primary: #4f46e5;
    --accent-primary-hover: #4338ca;
    --accent-secondary: #d97706;
    --accent-text: #4338ca;
    --accent-soft: rgba(79, 70, 229, 0.11);
    --accent-border: rgba(79, 70, 229, 0.24);
    --accent-glow: rgba(79, 70, 229, 0.18);
    --orb-a: rgba(251, 191, 36, 0.12);
    --orb-b: rgba(99, 102, 241, 0.09);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.72);
    --shadow-soft: 0 4px 18px -8px rgba(24, 24, 27, 0.07);
    --card-shadow: 0 10px 26px -12px rgba(24, 24, 27, 0.11);
    --shadow-pop: 0 18px 42px -12px rgba(24, 24, 27, 0.16);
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
    --nav-active-bg: rgba(15, 23, 42, 0.06);
    --border-subtle: rgba(15, 23, 42, 0.065);
    --border-strong: rgba(15, 23, 42, 0.13);
    --text-main: #0f172a;
    --text-sec: #334155;
    --text-muted: #64748b;
    --accent-primary: #0284c7;
    --accent-primary-hover: #0369a1;
    --accent-secondary: #4f46e5;
    --accent-text: #0369a1;
    --accent-soft: rgba(2, 132, 199, 0.11);
    --accent-border: rgba(2, 132, 199, 0.24);
    --accent-glow: rgba(2, 132, 199, 0.18);
    --orb-a: rgba(56, 189, 248, 0.13);
    --orb-b: rgba(99, 102, 241, 0.09);
    --glass-sheen: linear-gradient(155deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0) 42%);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.78);
    --shadow-soft: 0 4px 18px -8px rgba(15, 23, 42, 0.06);
    --card-shadow: 0 10px 26px -12px rgba(15, 23, 42, 0.10);
    --shadow-pop: 0 18px 42px -12px rgba(15, 23, 42, 0.15);
  }

  body, html {
    margin: 0;
    padding: 0;
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden;
    background: var(--bg-canvas);
    color: var(--text-main);
    font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  #root { width: 100%; min-height: 100vh; }
  :fullscreen { width: 100vw; height: 100vh; background: var(--bg-canvas); }
  ::backdrop { background: var(--bg-canvas); }
  ::selection { background: var(--accent-soft); }
  button, input, select, textarea { font-family: inherit; }

  /* Pesos tipográficos equilibrados com Inter */
  .app-canvas .font-black { font-weight: 700; }
  .app-canvas .font-extrabold { font-weight: 600; }
  .app-canvas .uppercase.tracking-widest,
  .app-canvas .uppercase.tracking-wider { letter-spacing: 0.06em; }

  .app-canvas :focus-visible {
    outline: 2px solid var(--accent-primary);
    outline-offset: 2px;
  }

  .app-canvas {
    background: var(--bg-canvas-grad);
    background-attachment: fixed;
    color: var(--text-main);
    transition: background 0.35s ease, color 0.25s ease;
  }

  /* Luz ambiente bem sutil atrás do vidro (sem lavar a tela toda de cor) */
  .app-ambient-backdrop {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
  }
  .app-ambient-orb {
    position: absolute;
    border-radius: 9999px;
    filter: blur(130px);
    opacity: 0.78;
    transition: background 0.6s ease;
    will-change: transform;
  }
  .app-ambient-orb-1 {
    top: -180px;
    left: 12%;
    width: 440px;
    height: 440px;
    background: var(--orb-a);
    animation: glassFloatA 20s ease-in-out infinite alternate;
  }
  .app-ambient-orb-2 {
    bottom: -180px;
    right: 6%;
    width: 480px;
    height: 480px;
    background: var(--orb-b);
    animation: glassFloatB 24s ease-in-out infinite alternate;
  }

  @keyframes glassFloatA {
    0% { transform: translate3d(0, 0, 0) scale(1); }
    100% { transform: translate3d(32px, 20px, 0) scale(1.05); }
  }
  @keyframes glassFloatB {
    0% { transform: translate3d(0, 0, 0) scale(1); }
    100% { transform: translate3d(-28px, -18px, 0) scale(1.04); }
  }

  /* Superfícies Liquid Glass discretas (bordas quase imperceptíveis, vidro elegante) */
  .app-sidebar {
    background: var(--glass-sheen), var(--bg-sidebar);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
    border-color: var(--border-subtle);
    transition: background 0.3s ease, border-color 0.3s ease, width 0.25s ease;
  }

  .vivid-card,
  .app-surface {
    background: var(--glass-sheen), var(--bg-surface) !important;
    backdrop-filter: blur(16px) saturate(135%);
    -webkit-backdrop-filter: blur(16px) saturate(135%);
    border-color: var(--border-subtle) !important;
    box-shadow: var(--glass-specular), var(--shadow-soft);
    transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease;
  }

  .vivid-card-hover:hover {
    background: var(--glass-sheen), var(--bg-surface-hover) !important;
    border-color: var(--border-strong) !important;
    transform: translateY(-1px);
    box-shadow: var(--glass-specular), var(--card-shadow);
  }

  .app-inset {
    background-color: var(--bg-inset) !important;
    border-color: var(--border-subtle) !important;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .app-popover {
    background: var(--glass-sheen), var(--bg-popover) !important;
    backdrop-filter: blur(26px) saturate(165%) !important;
    -webkit-backdrop-filter: blur(26px) saturate(165%) !important;
    border-color: var(--border-strong) !important;
    box-shadow: var(--glass-specular), var(--shadow-pop) !important;
  }

  .app-btn-primary {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 55%), var(--accent-primary);
    color: #ffffff !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 20px -8px var(--accent-glow);
    transition: background-color 0.18s ease, transform 0.15s ease, box-shadow 0.18s ease;
  }
  .app-btn-primary:hover:not(:disabled) {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.02) 55%), var(--accent-primary-hover);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30), 0 10px 22px -6px var(--accent-glow);
    transform: translateY(-1px);
  }

  /* Controles segmentados Liquid Glass (7 Dias / 30 Dias / Tudo, Mês / Semana, etc.) */
  .glass-segment {
    background-color: var(--bg-inset);
    border: 1px solid var(--border-subtle);
    backdrop-filter: blur(14px) saturate(135%);
    -webkit-backdrop-filter: blur(14px) saturate(135%);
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
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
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
    background-color: var(--bg-inset);
    border-color: var(--border-subtle);
  }

  .app-row-hover { transition: background-color 0.15s ease, color 0.15s ease; }
  .app-row-hover:hover { background-color: var(--bg-inset); }
  .app-row-active {
    background: var(--nav-active-bg);
    border: 1px solid var(--border-subtle);
  }

  .app-menu-item { border-radius: 8px; transition: background-color 0.15s ease; }
  .app-menu-item:hover { background-color: var(--bg-inset); }

  /* Adaptação Liquid Glass discreta das superfícies secundárias em todos os temas escuros */
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900,
  [data-theme]:not([data-theme="paper"]):not([data-theme="crystal"]) .bg-slate-900\\/60,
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
  [data-theme="paper"] .bg-slate-900\\/60,
  [data-theme="paper"] .bg-slate-900\\/75,
  [data-theme="paper"] .bg-slate-900\\/80,
  [data-theme="paper"] .bg-slate-900\\/90,
  [data-theme="paper"] .bg-slate-900\\/95,
  [data-theme="crystal"] .bg-slate-900,
  [data-theme="crystal"] .bg-slate-900\\/50,
  [data-theme="crystal"] .bg-slate-900\\/60,
  [data-theme="crystal"] .bg-slate-900\\/75,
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
  [data-theme="paper"] .bg-slate-950\\/55,
  [data-theme="paper"] .bg-slate-950\\/60,
  [data-theme="paper"] .bg-slate-950\\/65,
  [data-theme="paper"] .bg-slate-950\\/70,
  [data-theme="paper"] .bg-slate-950\\/75,
  [data-theme="paper"] .bg-slate-950\\/80,
  [data-theme="paper"] .bg-slate-950\\/85,
  [data-theme="paper"] .bg-slate-950\\/90,
  [data-theme="crystal"] .bg-slate-950,
  [data-theme="crystal"] .bg-slate-950\\/35,
  [data-theme="crystal"] .bg-slate-950\\/40,
  [data-theme="crystal"] .bg-slate-950\\/50,
  [data-theme="crystal"] .bg-slate-950\\/55,
  [data-theme="crystal"] .bg-slate-950\\/60,
  [data-theme="crystal"] .bg-slate-950\\/65,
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
  [data-theme="paper"] .border-slate-700\\/90,
  [data-theme="paper"] .border-white\\/\\[0\\.06\\],
  [data-theme="paper"] .border-white\\/\\[0\\.07\\],
  [data-theme="paper"] .border-white\\/\\[0\\.08\\],
  [data-theme="paper"] .border-white\\/\\[0\\.09\\],
  [data-theme="paper"] .border-white\\/10,
  [data-theme="crystal"] .border-slate-800,
  [data-theme="crystal"] .border-slate-800\\/80,
  [data-theme="crystal"] .border-slate-800\\/90,
  [data-theme="crystal"] .border-slate-700,
  [data-theme="crystal"] .border-slate-700\\/90,
  [data-theme="crystal"] .border-white\\/\\[0\\.06\\],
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
