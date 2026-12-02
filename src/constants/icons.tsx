import React from 'react';
import {
  Languages,
  AudioLines,
  Globe2,
  Scale,
  Gavel,
  Landmark,
  Feather,
  ScrollText,
  ShieldCheck,
  BrainCircuit,
  Atom,
  Dna,
  FlaskConical,
  Microscope,
  Stethoscope,
  Orbit,
  Activity,
  Terminal,
  Braces,
  Cpu,
  CircuitBoard,
  Sigma,
  Compass,
  Database,
  Network,
  Binary,
  KeyRound,
  Crosshair,
  Trophy,
  Crown,
  Swords,
  TrendingUp,
  Coins,
  Briefcase,
  Dumbbell,
  Flame,
  Rocket,
  Palette,
  Music,
  Gem,
  GraduationCap,
  BookMarked,
  Library,
  PenTool,
  Camera,
  Map as MapIcon,
  Mountain,
  Anchor,
  type LucideIcon,
} from 'lucide-react';
import type { CardVisualStyle } from '../types';

export type IconCategoryId =
  | 'idiomas'
  | 'humanas'
  | 'ciencias'
  | 'codigo'
  | 'estrategia'
  | 'arte';

export type EmojiCategoryId =
  | 'idiomas'
  | 'estudos'
  | 'ciencias'
  | 'humanas'
  | 'tecnologia'
  | 'foco';

export interface CategoryMeta<T extends string = string> {
  id: T;
  label: string;
}

export const ICON_CATEGORIES: CategoryMeta<IconCategoryId>[] = [
  { id: 'idiomas', label: 'Idiomas' },
  { id: 'humanas', label: 'Direito & Humanas' },
  { id: 'ciencias', label: 'Ciências & Saúde' },
  { id: 'codigo', label: 'Código & Exatas' },
  { id: 'estrategia', label: 'Estratégia & Foco' },
  { id: 'arte', label: 'Arte & Cultura' },
];

export const EMOJI_CATEGORIES: CategoryMeta<EmojiCategoryId>[] = [
  { id: 'idiomas', label: 'Idiomas & Bandeiras' },
  { id: 'estudos', label: 'Livros & Escrita' },
  { id: 'ciencias', label: 'Ciência & Saúde' },
  { id: 'humanas', label: 'Direito & Finanças' },
  { id: 'tecnologia', label: 'Tech & Exatas' },
  { id: 'foco', label: 'Foco, Metas & Arte' },
];

export interface CuratedIconEntry {
  value: string;
  label: string;
  category: IconCategoryId;
  keywords: string[];
}

export interface CuratedEmojiEntry {
  value: string;
  label: string;
  category: EmojiCategoryId;
  keywords: string[];
}

type SvgComponent = React.FC<{ className?: string; size?: number }>;

const strokeProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Ideograma / Caligrafia (文) para idiomas orientais e escrita */
const CalligraphySvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M12 3.5v2.8" />
    <path d="M4.5 7.5h15" />
    <path d="M16.5 7.5c-1.4 4.9-5.2 9.4-11 12.2" />
    <path d="M8.4 10.2c2.1 3.5 5.4 6.9 10.6 9.5" />
  </svg>
);

/** Portal Torii — idiomas e cultura oriental */
const ToriiSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M3 6.2c5.2 1.2 12.8 1.2 18 0" />
    <path d="M4.5 10.5h15" />
    <path d="M7.5 7.2V20" />
    <path d="M16.5 7.2V20" />
    <path d="M12 7.2v3.3" />
  </svg>
);

/** Colunas Clássicas — Direito, Filosofia, História */
const ClassicalPillarsSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M4 20h16" />
    <path d="M5 17.5h14" />
    <path d="M5 6.5h14" />
    <path d="M4 4h16" />
    <path d="M7.5 6.5v11" />
    <path d="M12 6.5v11" />
    <path d="M16.5 6.5v11" />
  </svg>
);

/** Pergaminho & Pena — Redação, Literatura, Leis */
const ScrollQuillSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M5 19a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
    <path d="M5 19h8.5" />
    <path d="M7 9.5h5" />
    <path d="M7 13h3.5" />
    <path d="M20.5 7.5c-3.5.4-6.4 3-7.5 6.5l-1 4 4-1c3.5-1.1 5.6-4.2 4.5-9.5Z" />
  </svg>
);

/** Cavalo de Xadrez — Estratégia, Lógica, Concursos */
const ChessKnightSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M6 20h12" />
    <path d="M7.5 17h9" />
    <path d="M8.5 17c.3-2.8 1.8-4.4 3.5-5.5l-2.4.5c-1.4.2-2.6-.7-2.6-2.1 0-.9.4-1.7 1.1-2.2L11 5.5 11.4 3.5c2.2.7 4 2.1 5 4.2 1 2.2 1.1 5.5.1 9.3" />
    <circle cx="11.5" cy="7.8" r="0.6" fill="currentColor" stroke="none" />
  </svg>
);

/** Lambda (λ) — Computação Funcional, Matemática e Algoritmos */
const LambdaSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M6.5 4.5h2.2c1.1 0 1.8.6 2.3 1.7l5.5 12.1c.4.8 1 1.2 1.9 1.2h.6" />
    <path d="M11.7 10.6 6.5 19.5" />
  </svg>
);

/** Espiral Áurea — Geometria, Arquitetura e Design */
const GoldenSpiralSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <path d="M13.5 4.5v15" />
    <path d="M13.5 13.5h7" />
    <path d="M3.5 19.5A10 10 0 0 1 13.5 9.5a6 6 0 0 1 6 6 3.5 3.5 0 0 1-3.5 3.5" />
  </svg>
);

/** Bastão de Asclépio — Medicina e Ciências da Saúde */
const AsclepiusSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M12 3v18" />
    <path d="M9.5 4.5h5" />
    <path d="M15.5 7.5c0 1.8-7 2.2-7 4.2s7 2.2 7 4.2c0 1.3-1.8 2.1-3.5 2.4" />
    <path d="M9.2 7.5c.8-.9 2-1.2 2.8-1.2" />
  </svg>
);

/** Ampulheta Clássica — Gestão de Tempo, Revisão e História */
const HourglassClassicSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M6 3.5h12" />
    <path d="M6 20.5h12" />
    <path d="M7.5 3.5v3.2c0 2.3 4.5 3.8 4.5 5.3s-4.5 3-4.5 5.3v3.2" />
    <path d="M16.5 3.5v3.2c0 2.3-4.5 3.8-4.5 5.3s4.5 3 4.5 5.3v3.2" />
    <path d="M9.5 18h5" />
  </svg>
);

/** Pena Tinteiro — Escrita, Redação e Editorial */
const FountainNibSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M12 3.5 5.8 14.2 9.5 18h5l3.7-3.8L12 3.5Z" />
    <path d="M12 3.5v7.2" />
    <circle cx="12" cy="12.2" r="1.4" />
    <path d="M8.5 20.5h7" />
  </svg>
);

/** Ábaco — Matemática, Contabilidade e Finanças */
const AbacusSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M3.5 9.5h17" />
    <path d="M3.5 14.5h17" />
    <circle cx="8" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="16" cy="14.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="14.5" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

/** Prisma Óptico — Física, Luz e Ciências Naturais */
const PrismSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M12 4.2 4.5 18.5h15L12 4.2Z" />
    <path d="M2.5 12.2 8.2 11.2" />
    <path d="M15.8 11.2 21.5 9.2" />
    <path d="M16.4 12.6 21.5 12.6" />
    <path d="M17 14 21.5 16" />
  </svg>
);

/** Coroa de Louros — Concursos, Clássicos e Excelência */
const LaurelSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <path d="M8.2 19.5c-3.2-2.2-4.7-5.8-4-9.8.4-2.2 1.5-4.1 3.1-5.5" />
    <path d="M15.8 19.5c3.2-2.2 4.7-5.8 4-9.8-.4-2.2-1.5-4.1-3.1-5.5" />
    <path d="M8.5 19.5h7" />
    <path d="M5.5 9.5l2.5 1.2" />
    <path d="M4.8 13.5l2.8.6" />
    <path d="M18.5 9.5 16 10.7" />
    <path d="M19.2 13.5l-2.8.6" />
    <path d="M12 7v5.5" />
    <path d="M9.8 9.2 12 7l2.2 2.2" />
  </svg>
);

/** Constelação — Mapas Mentais, Memória e Conexões */
const ConstellationSvg: SvgComponent = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} {...strokeProps} className={className} aria-hidden="true">
    <circle cx="5.5" cy="7.5" r="1.5" />
    <circle cx="12.5" cy="5.5" r="1.5" />
    <circle cx="18.5" cy="10.5" r="1.5" />
    <circle cx="14" cy="17.5" r="1.5" />
    <circle cx="6.5" cy="16" r="1.5" />
    <path d="M7 7.1 11 5.9" />
    <path d="M13.7 6.5 17.3 9.5" />
    <path d="M17.6 11.8 14.9 16.2" />
    <path d="M12.5 17.2 8 16.3" />
    <path d="M6.2 9 6.4 14.5" />
  </svg>
);

export const CUSTOM_ICON_RENDERERS: Record<string, LucideIcon | SvgComponent> = {
  // Idiomas & Cultura
  'icon:calligraphy': CalligraphySvg,
  'icon:torii': ToriiSvg,
  'icon:languages': Languages,
  'icon:phonetics': AudioLines,
  'icon:world': Globe2,
  'icon:atlas': MapIcon,

  // Direito & Humanas
  'icon:classical-pillars': ClassicalPillarsSvg,
  'icon:scroll-quill': ScrollQuillSvg,
  'icon:laurel': LaurelSvg,
  'icon:scales': Scale,
  'icon:gavel': Gavel,
  'icon:landmark': Landmark,
  'icon:quill': Feather,
  'icon:scroll': ScrollText,
  'icon:shield': ShieldCheck,

  // Ciências & Saúde
  'icon:asclepius': AsclepiusSvg,
  'icon:prism': PrismSvg,
  'icon:constellation': ConstellationSvg,
  'icon:brain-circuit': BrainCircuit,
  'icon:atom': Atom,
  'icon:dna': Dna,
  'icon:flask': FlaskConical,
  'icon:microscope': Microscope,
  'icon:stethoscope': Stethoscope,
  'icon:orbit': Orbit,
  'icon:pulse': Activity,

  // Código & Exatas
  'icon:lambda': LambdaSvg,
  'icon:golden-spiral': GoldenSpiralSvg,
  'icon:abacus': AbacusSvg,
  'icon:terminal': Terminal,
  'icon:braces': Braces,
  'icon:database': Database,
  'icon:network': Network,
  'icon:binary': Binary,
  'icon:cipher': KeyRound,
  'icon:cpu': Cpu,
  'icon:circuit': CircuitBoard,
  'icon:sigma': Sigma,
  'icon:compass': Compass,

  // Estratégia & Foco
  'icon:chess-knight': ChessKnightSvg,
  'icon:hourglass-classic': HourglassClassicSvg,
  'icon:target': Crosshair,
  'icon:trophy': Trophy,
  'icon:crown': Crown,
  'icon:swords': Swords,
  'icon:finance': TrendingUp,
  'icon:coins': Coins,
  'icon:briefcase': Briefcase,
  'icon:dumbbell': Dumbbell,
  'icon:flame': Flame,
  'icon:rocket': Rocket,

  // Arte & Cultura
  'icon:fountain-nib': FountainNibSvg,
  'icon:palette': Palette,
  'icon:vector': PenTool,
  'icon:music': Music,
  'icon:camera': Camera,
  'icon:gem': Gem,
  'icon:graduation': GraduationCap,
  'icon:grimoire': BookMarked,
  'icon:library': Library,
  'icon:mountain': Mountain,
  'icon:anchor': Anchor,
};

export const CURATED_ICONS: CuratedIconEntry[] = [
  // Idiomas & Cultura
  { value: 'icon:calligraphy', label: 'Caligrafia', category: 'idiomas', keywords: ['ideograma', 'kanji', 'hanzi', 'mandarim', 'chines', 'japones', 'caligrafia', 'idioma'] },
  { value: 'icon:torii', label: 'Portal Torii', category: 'idiomas', keywords: ['torii', 'japao', 'japones', 'oriente', 'asia', 'cultura'] },
  { value: 'icon:languages', label: 'Idiomas', category: 'idiomas', keywords: ['idiomas', 'traducao', 'linguas', 'vocabulario', 'fluencia'] },
  { value: 'icon:phonetics', label: 'Pronúncia', category: 'idiomas', keywords: ['audio', 'fonetica', 'pronuncia', 'fala', 'listening', 'voz'] },
  { value: 'icon:world', label: 'Globo', category: 'idiomas', keywords: ['mundo', 'geografia', 'internacional', 'culturas', 'global'] },
  { value: 'icon:atlas', label: 'Atlas', category: 'idiomas', keywords: ['mapa', 'atlas', 'geopolitica', 'geografia', 'regioes'] },

  // Direito & Humanas
  { value: 'icon:classical-pillars', label: 'Colunas', category: 'humanas', keywords: ['colunas', 'classico', 'filosofia', 'historia', 'direito', 'grecia', 'arquitetura'] },
  { value: 'icon:scales', label: 'Balança', category: 'humanas', keywords: ['balanca', 'direito', 'justica', 'lei', 'juridico', 'constitucional'] },
  { value: 'icon:scroll-quill', label: 'Pergaminho', category: 'humanas', keywords: ['pergaminho', 'pena', 'redacao', 'literatura', 'manuscrito', 'leis'] },
  { value: 'icon:laurel', label: 'Louros', category: 'humanas', keywords: ['louros', 'concurso', 'classico', 'aprovacao', 'honra', 'historia'] },
  { value: 'icon:gavel', label: 'Martelo', category: 'humanas', keywords: ['martelo', 'juiz', 'tribunal', 'processo', 'penal', 'jurisprudencia'] },
  { value: 'icon:landmark', label: 'Instituição', category: 'humanas', keywords: ['concurso', 'administrativo', 'estado', 'banco', 'instituicao', 'politica'] },
  { value: 'icon:quill', label: 'Pena', category: 'humanas', keywords: ['pena', 'escrita', 'gramatica', 'portugues', 'redacao', 'texto'] },
  { value: 'icon:scroll', label: 'Legislação', category: 'humanas', keywords: ['legislacao', 'lei', 'sumula', 'edital', 'artigos', 'estatuto'] },
  { value: 'icon:shield', label: 'Ética & Norma', category: 'humanas', keywords: ['escudo', 'etica', 'compliance', 'seguranca', 'defesa', 'normas'] },

  // Ciências & Saúde
  { value: 'icon:asclepius', label: 'Medicina', category: 'ciencias', keywords: ['medicina', 'asclepio', 'saude', 'sus', 'clinica', 'medico'] },
  { value: 'icon:brain-circuit', label: 'Neuro', category: 'ciencias', keywords: ['cerebro', 'neurociencia', 'memoria', 'psicologia', 'cognicao', 'ia'] },
  { value: 'icon:constellation', label: 'Conexões', category: 'ciencias', keywords: ['constelacao', 'mapa mental', 'sinapses', 'memoria', 'astronomia'] },
  { value: 'icon:prism', label: 'Prisma', category: 'ciencias', keywords: ['prisma', 'optica', 'fisica', 'luz', 'espectro', 'ciencia'] },
  { value: 'icon:atom', label: 'Átomo', category: 'ciencias', keywords: ['atomo', 'fisica', 'quimica', 'ciencia', 'energia', 'nuclear'] },
  { value: 'icon:dna', label: 'DNA', category: 'ciencias', keywords: ['dna', 'biologia', 'genetica', 'anatomia', 'bioquimica', 'vida'] },
  { value: 'icon:flask', label: 'Química', category: 'ciencias', keywords: ['frasco', 'quimica', 'laboratorio', 'farmacologia', 'experimento'] },
  { value: 'icon:microscope', label: 'Pesquisa', category: 'ciencias', keywords: ['microscopio', 'patologia', 'microbiologia', 'pesquisa', 'ciencia'] },
  { value: 'icon:stethoscope', label: 'Clínica', category: 'ciencias', keywords: ['estetoscopio', 'enfermagem', 'saude publica', 'hospital', 'clinica'] },
  { value: 'icon:pulse', label: 'Fisiologia', category: 'ciencias', keywords: ['pulso', 'fisiologia', 'cardiologia', 'saude', 'sinais vitais'] },
  { value: 'icon:orbit', label: 'Órbita', category: 'ciencias', keywords: ['orbita', 'astronomia', 'universo', 'espaco', 'sistemas'] },

  // Código & Exatas
  { value: 'icon:terminal', label: 'Terminal', category: 'codigo', keywords: ['terminal', 'cli', 'linux', 'devops', 'programacao', 'shell'] },
  { value: 'icon:braces', label: 'Código', category: 'codigo', keywords: ['chaves', 'codigo', 'javascript', 'typescript', 'python', 'dev', 'software'] },
  { value: 'icon:lambda', label: 'Lambda', category: 'codigo', keywords: ['lambda', 'algoritmo', 'funcional', 'logica', 'matematica', 'computacao'] },
  { value: 'icon:sigma', label: 'Somatório', category: 'codigo', keywords: ['sigma', 'matematica', 'estatistica', 'calculo', 'algebra', 'exatas'] },
  { value: 'icon:abacus', label: 'Ábaco', category: 'codigo', keywords: ['abaco', 'contabilidade', 'matematica', 'calculo', 'financas'] },
  { value: 'icon:golden-spiral', label: 'Espiral Áurea', category: 'codigo', keywords: ['fibonacci', 'espiral', 'geometria', 'proporcao', 'design', 'matematica'] },
  { value: 'icon:database', label: 'Banco de Dados', category: 'codigo', keywords: ['banco', 'sql', 'dados', 'modelagem', 'backend', 'ti'] },
  { value: 'icon:network', label: 'Redes', category: 'codigo', keywords: ['redes', 'tcp', 'arquitetura', 'cloud', 'distribuido', 'internet'] },
  { value: 'icon:binary', label: 'Binário', category: 'codigo', keywords: ['binario', 'bits', 'estruturas', 'algoritmos', 'computacao'] },
  { value: 'icon:cipher', label: 'Criptografia', category: 'codigo', keywords: ['chave', 'criptografia', 'seguranca', 'cyber', 'autenticacao'] },
  { value: 'icon:cpu', label: 'Processador', category: 'codigo', keywords: ['cpu', 'hardware', 'arquitetura', 'ti', 'sistemas', 'informatica'] },
  { value: 'icon:circuit', label: 'Circuito', category: 'codigo', keywords: ['circuito', 'eletronica', 'engenharia', 'redes', 'infraestrutura'] },
  { value: 'icon:compass', label: 'Bússola', category: 'codigo', keywords: ['bussola', 'geometria', 'navegacao', 'direcao', 'mapa', 'desenho'] },

  // Estratégia & Foco
  { value: 'icon:chess-knight', label: 'Xadrez', category: 'estrategia', keywords: ['xadrez', 'cavalo', 'estrategia', 'raciocinio', 'logica', 'tatica'] },
  { value: 'icon:hourglass-classic', label: 'Ampulheta', category: 'estrategia', keywords: ['ampulheta', 'tempo', 'foco', 'pomodoro', 'historia', 'prazo'] },
  { value: 'icon:target', label: 'Alvo', category: 'estrategia', keywords: ['alvo', 'meta', 'foco', 'edital', 'objetivo', 'precisao'] },
  { value: 'icon:trophy', label: 'Troféu', category: 'estrategia', keywords: ['trofeu', 'aprovacao', 'vitoria', 'conquista', 'premio', 'progresso'] },
  { value: 'icon:crown', label: 'Maestria', category: 'estrategia', keywords: ['coroa', 'maestria', 'excelencia', 'lideranca', 'elite', 'topo'] },
  { value: 'icon:swords', label: 'Desafio', category: 'estrategia', keywords: ['espadas', 'simulado', 'desafio', 'prova', 'treino', 'batalha'] },
  { value: 'icon:finance', label: 'Finanças', category: 'estrategia', keywords: ['financas', 'economia', 'bancario', 'investimentos', 'mercado', 'grafico'] },
  { value: 'icon:coins', label: 'Tributário', category: 'estrategia', keywords: ['moedas', 'tributario', 'economia', 'fiscal', 'orcamento', 'dinheiro'] },
  { value: 'icon:briefcase', label: 'Carreira', category: 'estrategia', keywords: ['maleta', 'gestao', 'negocios', 'carreira', 'trabalho', 'administracao'] },
  { value: 'icon:dumbbell', label: 'Disciplina', category: 'estrategia', keywords: ['halter', 'treino', 'forca', 'disciplina', 'energia', 'constancia'] },
  { value: 'icon:flame', label: 'Intensivo', category: 'estrategia', keywords: ['chama', 'fogo', 'sprint', 'intensivo', 'energia', 'revisao'] },
  { value: 'icon:rocket', label: 'Impulso', category: 'estrategia', keywords: ['foguete', 'aceleracao', 'projeto', 'carreira', 'crescimento'] },

  // Arte & Cultura
  { value: 'icon:fountain-nib', label: 'Tinteiro', category: 'arte', keywords: ['tinteiro', 'caneta', 'escrita', 'editorial', 'ensaio', 'diario'] },
  { value: 'icon:palette', label: 'Paleta', category: 'arte', keywords: ['arte', 'design', 'pintura', 'cores', 'criatividade', 'visual'] },
  { value: 'icon:vector', label: 'Design', category: 'arte', keywords: ['vetor', 'ui', 'ux', 'design', 'ilustracao', 'criacao'] },
  { value: 'icon:music', label: 'Música', category: 'arte', keywords: ['musica', 'harmonia', 'partitura', 'som', 'teoria musical'] },
  { value: 'icon:camera', label: 'Audiovisual', category: 'arte', keywords: ['camera', 'fotografia', 'cinema', 'video', 'comunicacao'] },
  { value: 'icon:gem', label: 'Essencial', category: 'arte', keywords: ['gema', 'diamante', 'joia', 'essencial', 'curadoria', 'premium'] },
  { value: 'icon:graduation', label: 'Acadêmico', category: 'arte', keywords: ['faculdade', 'universidade', 'mestrado', 'pos', 'tcc', 'academico'] },
  { value: 'icon:grimoire', label: 'Acervo', category: 'arte', keywords: ['livro', 'bibliografia', 'resumo', 'leitura', 'capitulo', 'estudo'] },
  { value: 'icon:library', label: 'Biblioteca', category: 'arte', keywords: ['biblioteca', 'estante', 'colecao', 'acervo', 'livros'] },
  { value: 'icon:mountain', label: 'Jornada', category: 'arte', keywords: ['montanha', 'pico', 'jornada', 'superacao', 'geografia', 'desafio'] },
  { value: 'icon:anchor', label: 'Base', category: 'arte', keywords: ['ancora', 'base', 'fundamentos', 'solido', 'principios'] },
];

/**
 * Acervo completo de Emojis:
 * Preserva 100% dos 28 emojis originais (PRESET_ITEM_ICONS) + dezenas de novas opções organizadas.
 */
export const CURATED_EMOJIS: CuratedEmojiEntry[] = [
  // Idiomas & Bandeiras (todos os 9 originais + novas bandeiras e símbolos)
  { value: '🇧🇷', label: 'Brasil', category: 'idiomas', keywords: ['brasil', 'portugues', 'br', 'bandeira', 'gramatica'] },
  { value: '🇺🇸', label: 'Estados Unidos', category: 'idiomas', keywords: ['eua', 'estados unidos', 'ingles', 'english', 'us', 'bandeira'] },
  { value: '🇬🇧', label: 'Reino Unido', category: 'idiomas', keywords: ['reino unido', 'uk', 'gb', 'britanico', 'ingles', 'bandeira'] },
  { value: '🇨🇳', label: 'China', category: 'idiomas', keywords: ['china', 'mandarim', 'chines', 'hsk', 'pinyin', 'cn', 'bandeira'] },
  { value: '🇯🇵', label: 'Japão', category: 'idiomas', keywords: ['japao', 'japones', 'jlpt', 'nihongo', 'jp', 'bandeira'] },
  { value: '🇰🇷', label: 'Coreia do Sul', category: 'idiomas', keywords: ['coreia', 'coreano', 'hangul', 'topik', 'kr', 'bandeira'] },
  { value: '🇪🇸', label: 'Espanha', category: 'idiomas', keywords: ['espanha', 'espanhol', 'es', 'bandeira'] },
  { value: '🇫🇷', label: 'França', category: 'idiomas', keywords: ['franca', 'frances', 'fr', 'bandeira'] },
  { value: '🇩🇪', label: 'Alemanha', category: 'idiomas', keywords: ['alemanha', 'alemao', 'deutsch', 'de', 'bandeira'] },
  { value: '🇮🇹', label: 'Itália', category: 'idiomas', keywords: ['italia', 'italiano', 'it', 'bandeira'] },
  { value: '🇵🇹', label: 'Portugal', category: 'idiomas', keywords: ['portugal', 'portugues', 'pt', 'bandeira'] },
  { value: '🇲🇽', label: 'México', category: 'idiomas', keywords: ['mexico', 'espanhol', 'mx', 'bandeira'] },
  { value: '🇦🇷', label: 'Argentina', category: 'idiomas', keywords: ['argentina', 'espanhol', 'ar', 'bandeira'] },
  { value: '🇨🇦', label: 'Canadá', category: 'idiomas', keywords: ['canada', 'ingles', 'frances', 'ca', 'bandeira'] },
  { value: '🇹🇼', label: 'Taiwan', category: 'idiomas', keywords: ['taiwan', 'mandarim', 'tradicional', 'tw', 'bandeira'] },
  { value: '🇷🇺', label: 'Rússia', category: 'idiomas', keywords: ['russia', 'russo', 'ru', 'bandeira'] },
  { value: '🇳🇱', label: 'Holanda', category: 'idiomas', keywords: ['holanda', 'neerlandes', 'nl', 'bandeira'] },
  { value: '🇸🇪', label: 'Suécia', category: 'idiomas', keywords: ['suecia', 'sueco', 'se', 'bandeira'] },
  { value: '🗣️', label: 'Conversação', category: 'idiomas', keywords: ['fala', 'pronuncia', 'conversacao', 'idioma', 'voz', 'speaking'] },
  { value: '🌍', label: 'Globo', category: 'idiomas', keywords: ['mundo', 'geografia', 'culturas', 'idiomas', 'internacional'] },
  { value: '🌐', label: 'Global', category: 'idiomas', keywords: ['web', 'global', 'idiomas', 'internacional'] },
  { value: '💬', label: 'Diálogos', category: 'idiomas', keywords: ['dialogo', 'frases', 'expressoes', 'vocabulario'] },
  { value: '🏮', label: 'Lanterna Oriental', category: 'idiomas', keywords: ['mandarim', 'china', 'asia', 'cultura', 'hsk'] },
  { value: '⛩️', label: 'Torii', category: 'idiomas', keywords: ['japao', 'japones', 'torii', 'oriente', 'cultura'] },

  // Livros & Escrita (inclui originais 📚, ✍️, 🎓)
  { value: '📚', label: 'Livros', category: 'estudos', keywords: ['livros', 'estudo', 'biblioteca', 'concurso', 'leitura'] },
  { value: '✍️', label: 'Escrita', category: 'estudos', keywords: ['escrita', 'redacao', 'gramatica', 'anotacoes', 'portugues'] },
  { value: '🎓', label: 'Formatura', category: 'estudos', keywords: ['faculdade', 'universidade', 'pos', 'mestrado', 'academico'] },
  { value: '📖', label: 'Livro Aberto', category: 'estudos', keywords: ['leitura', 'capitulo', 'resumo', 'literatura'] },
  { value: '📝', label: 'Anotações', category: 'estudos', keywords: ['notas', 'resumo', 'simulado', 'prova', 'exercicio'] },
  { value: '📜', label: 'Pergaminho', category: 'estudos', keywords: ['historia', 'lei', 'texto', 'classico', 'literatura'] },
  { value: '🖋️', label: 'Caneta Tinteiro', category: 'estudos', keywords: ['caneta', 'redacao', 'ensaio', 'escrita'] },
  { value: '🔖', label: 'Marcador', category: 'estudos', keywords: ['marcador', 'favoritos', 'revisao', 'essencial'] },
  { value: '📑', label: 'Fichário', category: 'estudos', keywords: ['fichario', 'edital', 'modulos', 'topicos'] },
  { value: '🗂️', label: 'Arquivo', category: 'estudos', keywords: ['arquivo', 'organizacao', 'materias', 'pastas'] },
  { value: '🗞️', label: 'Atualidades', category: 'estudos', keywords: ['atualidades', 'noticias', 'jornal', 'conhecimentos gerais'] },
  { value: '🏫', label: 'Escola', category: 'estudos', keywords: ['escola', 'vestibular', 'enem', 'ensino'] },

  // Ciência & Saúde (inclui originais 🧠, 🧪, 🧬)
  { value: '🧠', label: 'Cérebro', category: 'ciencias', keywords: ['cerebro', 'memoria', 'psicologia', 'neurociencia', 'raciocinio'] },
  { value: '🧪', label: 'Química', category: 'ciencias', keywords: ['quimica', 'laboratorio', 'experimento', 'ciencia'] },
  { value: '🧬', label: 'DNA', category: 'ciencias', keywords: ['dna', 'biologia', 'genetica', 'medicina', 'anatomia'] },
  { value: '🔬', label: 'Microscópio', category: 'ciencias', keywords: ['microscopio', 'pesquisa', 'biologia', 'patologia'] },
  { value: '🩺', label: 'Estetoscópio', category: 'ciencias', keywords: ['medicina', 'saude', 'sus', 'clinica', 'enfermagem'] },
  { value: '💊', label: 'Farmacologia', category: 'ciencias', keywords: ['farmacia', 'remedios', 'farmacologia', 'saude'] },
  { value: '🏥', label: 'Saúde Pública', category: 'ciencias', keywords: ['hospital', 'sus', 'saude publica', 'politica de saude'] },
  { value: '🫀', label: 'Anatomia', category: 'ciencias', keywords: ['coracao', 'anatomia', 'cardiologia', 'fisiologia'] },
  { value: '🦠', label: 'Microbiologia', category: 'ciencias', keywords: ['microbiologia', 'imunologia', 'biologia', 'virus'] },
  { value: '⚗️', label: 'Alquimia', category: 'ciencias', keywords: ['quimica', 'organica', 'formulas', 'laboratorio'] },
  { value: '🔭', label: 'Astronomia', category: 'ciencias', keywords: ['telescopio', 'astronomia', 'fisica', 'espaco'] },
  { value: '🌿', label: 'Botânica', category: 'ciencias', keywords: ['ecologia', 'botanica', 'meio ambiente', 'biologia'] },

  // Direito, História & Finanças (inclui original ⚖️)
  { value: '⚖️', label: 'Balança', category: 'humanas', keywords: ['direito', 'justica', 'lei', 'constitucional', 'penal', 'concurso'] },
  { value: '🏛️', label: 'Institucional', category: 'humanas', keywords: ['tribunal', 'concurso', 'administrativo', 'historia', 'filosofia'] },
  { value: '🔨', label: 'Processo', category: 'humanas', keywords: ['processo', 'juiz', 'julgamento', 'direito'] },
  { value: '🛡️', label: 'Segurança & Ética', category: 'humanas', keywords: ['defesa', 'etica', 'compliance', 'seguranca'] },
  { value: '📈', label: 'Mercado', category: 'humanas', keywords: ['economia', 'financas', 'investimentos', 'bancario', 'grafico'] },
  { value: '🏦', label: 'Bancário', category: 'humanas', keywords: ['banco', 'conhecimentos bancarios', 'financas', 'economia'] },
  { value: '💰', label: 'Finanças', category: 'humanas', keywords: ['dinheiro', 'financas', 'tributario', 'orcamento'] },
  { value: '💼', label: 'Gestão', category: 'humanas', keywords: ['administracao', 'negocios', 'carreira', 'gestao'] },
  { value: '📊', label: 'Estatística', category: 'humanas', keywords: ['dados', 'estatistica', 'contabilidade', 'analise'] },
  { value: '🪙', label: 'Economia', category: 'humanas', keywords: ['moeda', 'economia', 'macroeconomia', 'fiscal'] },
  { value: '🗺️', label: 'Geopolítica', category: 'humanas', keywords: ['mapa', 'geografia', 'historia', 'geopolitica'] },
  { value: '⏳', label: 'História & Tempo', category: 'humanas', keywords: ['ampulheta', 'historia', 'cronologia', 'tempo'] },

  // Tecnologia & Exatas (inclui originais 💻, 📐)
  { value: '💻', label: 'Programação', category: 'tecnologia', keywords: ['programacao', 'codigo', 'ti', 'informatica', 'dev', 'software'] },
  { value: '📐', label: 'Exatas', category: 'tecnologia', keywords: ['matematica', 'geometria', 'exatas', 'calculo', 'fisica'] },
  { value: '🖥️', label: 'Sistemas', category: 'tecnologia', keywords: ['computador', 'sistemas', 'arquitetura', 'informatica'] },
  { value: '⌨️', label: 'Código', category: 'tecnologia', keywords: ['teclado', 'digitar', 'dev', 'javascript', 'python'] },
  { value: '⚙️', label: 'Engenharia', category: 'tecnologia', keywords: ['engenharia', 'sistemas', 'devops', 'configuracao'] },
  { value: '🤖', label: 'IA & Dados', category: 'tecnologia', keywords: ['ia', 'inteligencia artificial', 'machine learning', 'robotica'] },
  { value: '🧮', label: 'Cálculo', category: 'tecnologia', keywords: ['abaco', 'calculo', 'matematica', 'financeira', 'raciocinio logico'] },
  { value: '🔢', label: 'Números', category: 'tecnologia', keywords: ['algebra', 'aritmetica', 'estatistica', 'exatas'] },
  { value: '🔐', label: 'Segurança TI', category: 'tecnologia', keywords: ['seguranca', 'criptografia', 'redes', 'cyber'] },
  { value: '📡', label: 'Redes', category: 'tecnologia', keywords: ['redes', 'telecom', 'cloud', 'infraestrutura'] },
  { value: '🛠️', label: 'Ferramentas', category: 'tecnologia', keywords: ['pratica', 'engenharia', 'ferramentas', 'manutencao'] },
  { value: '🛰️', label: 'Aeroespacial', category: 'tecnologia', keywords: ['satelite', 'fisica', 'espaco', 'tecnologia'] },

  // Foco, Metas & Arte (inclui originais 🎯, ⚡, 🔥, 🏆, 💎, 🎨, 🎵, 🚀)
  { value: '🎯', label: 'Alvo', category: 'foco', keywords: ['alvo', 'meta', 'foco', 'edital', 'objetivo'] },
  { value: '⚡', label: 'Energia', category: 'foco', keywords: ['raio', 'energia', 'rapido', 'sprint', 'fisica'] },
  { value: '🔥', label: 'Intensivo', category: 'foco', keywords: ['fogo', 'chama', 'ofensiva', 'intensivo', 'revisao'] },
  { value: '🏆', label: 'Troféu', category: 'foco', keywords: ['trofeu', 'aprovacao', 'progresso', 'conquista', 'vitoria'] },
  { value: '💎', label: 'Essencial', category: 'foco', keywords: ['diamante', 'essencial', 'premium', 'resumo', 'ouro'] },
  { value: '🚀', label: 'Impulso', category: 'foco', keywords: ['foguete', 'aceleracao', 'projeto', 'carreira', 'foco'] },
  { value: '🎨', label: 'Arte & Design', category: 'foco', keywords: ['arte', 'design', 'criatividade', 'cores', 'pintura'] },
  { value: '🎵', label: 'Música', category: 'foco', keywords: ['musica', 'harmonia', 'teoria musical', 'audio'] },
  { value: '👑', label: 'Maestria', category: 'foco', keywords: ['coroa', 'maestria', 'topo', 'excelencia'] },
  { value: '♟️', label: 'Xadrez', category: 'foco', keywords: ['xadrez', 'estrategia', 'logica', 'raciocinio'] },
  { value: '🧭', label: 'Bússola', category: 'foco', keywords: ['bussola', 'direcao', 'planejamento', 'roteiro'] },
  { value: '💡', label: 'Ideias', category: 'foco', keywords: ['lampada', 'ideias', 'insights', 'criatividade', 'dicas'] },
  { value: '🧩', label: 'Lógica', category: 'foco', keywords: ['quebra-cabeca', 'logica', 'raciocinio', 'problemas'] },
  { value: '💪', label: 'Constância', category: 'foco', keywords: ['forca', 'disciplina', 'treino', 'constancia'] },
  { value: '⏱️', label: 'Simulado', category: 'foco', keywords: ['cronometro', 'simulado', 'tempo', 'prova'] },
  { value: '🎹', label: 'Teclado Musical', category: 'foco', keywords: ['piano', 'musica', 'teoria', 'instrumento'] },
  { value: '🎭', label: 'Teatro & Artes', category: 'foco', keywords: ['teatro', 'cultura', 'literatura', 'artes'] },
  { value: '🏔️', label: 'Jornada', category: 'foco', keywords: ['montanha', 'desafio', 'superacao', 'jornada'] },
];

export function isCuratedIconKey(raw?: string | null): boolean {
  return Boolean(raw && raw.startsWith('icon:') && CUSTOM_ICON_RENDERERS[raw]);
}

export function getCuratedIconMeta(
  raw?: string | null
): { label: string; kind: 'icon' | 'emoji' } | undefined {
  if (!raw) return undefined;
  const iconMatch = CURATED_ICONS.find((entry) => entry.value === raw);
  if (iconMatch) return { label: iconMatch.label, kind: 'icon' };
  const emojiMatch = CURATED_EMOJIS.find((entry) => entry.value === raw);
  if (emojiMatch) return { label: emojiMatch.label, kind: 'emoji' };
  return undefined;
}

export interface CardStyleOption {
  id: CardVisualStyle;
  label: string;
  desc: string;
}

export const CARD_VISUAL_STYLES: CardStyleOption[] = [
  { id: 'glass', label: 'Vidro', desc: 'Acabamento padrão' },
  { id: 'gradient', label: 'Gradiente', desc: 'Aura suave na cor' },
  { id: 'accent-border', label: 'Contorno', desc: 'Borda e filete realçados' },
  { id: 'minimal', label: 'Minimalista', desc: 'Superfície limpa e discreta' },
];

export const BADGE_PRESETS: string[] = [
  'Edital',
  'Prioridade',
  'Revisão',
  'Idioma',
  'Simulado',
  'Básico',
  'Avançado',
];

/** Extrai o RGB aproximado da paleta do item para tintura suave nos estilos de card */
export function extractItemAccentRgb(colorClass?: string | null): string {
  const src = (colorClass || '').toLowerCase();
  if (src.includes('indigo')) return '99, 102, 241';
  if (src.includes('cyan')) return '6, 182, 212';
  if (src.includes('sky')) return '14, 165, 233';
  if (src.includes('blue')) return '59, 130, 246';
  if (src.includes('emerald')) return '16, 185, 129';
  if (src.includes('green')) return '34, 197, 94';
  if (src.includes('teal')) return '20, 184, 166';
  if (src.includes('lime')) return '132, 204, 22';
  if (src.includes('rose')) return '244, 63, 94';
  if (src.includes('red')) return '239, 68, 68';
  if (src.includes('orange')) return '249, 115, 22';
  if (src.includes('amber')) return '245, 158, 11';
  if (src.includes('yellow')) return '234, 179, 8';
  if (src.includes('violet')) return '139, 92, 246';
  if (src.includes('purple')) return '168, 85, 247';
  if (src.includes('fuchsia')) return '217, 70, 239';
  if (src.includes('pink')) return '236, 72, 153';
  if (src.includes('stone') || src.includes('warm')) return '168, 134, 104';
  if (src.includes('slate') || src.includes('zinc') || src.includes('neutral')) {
    return '148, 163, 184';
  }
  return '129, 140, 248';
}

export function getCardStyleProps(
  cardStyle?: CardVisualStyle,
  colorClass?: string | null
): { className: string; style?: React.CSSProperties } {
  const resolved: CardVisualStyle = cardStyle || 'glass';
  if (resolved === 'glass') {
    return { className: 'vivid-card app-card-sheen' };
  }
  const rgb = extractItemAccentRgb(colorClass);
  const cssVars = { '--item-rgb': rgb } as React.CSSProperties;
  if (resolved === 'gradient') {
    return {
      className: 'vivid-card app-card-sheen app-card-style-gradient',
      style: cssVars,
    };
  }
  if (resolved === 'accent-border') {
    return {
      className: 'vivid-card app-card-style-accent-border',
      style: cssVars,
    };
  }
  return {
    className: 'app-card-style-minimal',
    style: cssVars,
  };
}
