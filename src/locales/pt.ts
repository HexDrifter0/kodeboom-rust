import type { CoursePack } from './types';
import en from './en';

// UI translated; error texts, levels and code words fall back to English for now.
const pt: CoursePack = {
  meta: {
    title: "Kodeboom Rust: aprenda Rust quebrando tudo",
    description: "Aprenda Rust, a linguagem que não te deixa quebrar a memória, quebrando código de propósito. Ownership, borrow checker, Option, Result, traits e lifetimes, 13 níveis e um inventário como projeto final. rustc de verdade, sem instalar nada.",
  },
  ui: {
    skip: 'Pular para o editor', home: 'Kodeboom, voltar ao roadmap', progress: 'Seu progresso', statDone: 'Níveis concluídos', statCrashes: 'Coisas que você quebrou', statXp: 'Experiência',
    levels: 'Níveis', theme: 'Tema', themeMenu: 'Escolha um tema', langMenu: 'Escolha o idioma',
    saveNote: 'Seu progresso fica salvo só neste navegador.', export: 'Baixar progresso', import: 'Carregar progresso',
    level: 'Nível {n}', levelUpper: 'NÍVEL {n}', final: 'FINAL', locked: ' (bloqueado)',
    phases: 'Fases do nível', tabBreak: '1 · Quebre 💥', tabFix: '2 · Conserte 🔧', yourCode: 'Seu código',
    run: '▶ Executar', reset: '↺ Começar de novo', preview: 'Prévia', console: 'Console',
    line: 'linha {n}', nextFix: 'Agora, conserte →', nextLevel: 'Próximo nível →', toRoadmap: 'Ver o roadmap', almost: '🤏 Quase.',
    nudgeBreak: 'Isso não quebrou do jeito que eu pedi. Leia o desafio de novo.', nudgeFix: 'Ainda não é o que o desafio pede. Leia o objetivo de novo.',
    bFirst: 'Primeiro crash', b25: '25 coisas quebradas', bLoop: 'Loop infinito domado', bFinal: 'Projeto final concluído', bAll: '{lang} completo',
    userTypes: '⌨️ O usuário vai digitar:', pyLoading: "🤖 Preparando o Rust…", pyBusy: '🤖 Compilando e executando…', pyFailed: '⚠️ O compilador não responde. Confira sua conexão.', pyReady: "🤖 Rust pronto",
    privacy: 'Seu código é compilado e executado no Compiler Explorer (godbolt.org). Só o código é enviado, nada mais.',
    resetConfirm: 'Voltar ao código inicial deste nível?', badFile: 'Esse arquivo não é um progresso do Kodeboom.', loaded: 'Progresso carregado.', fileName: 'kodeboom-progresso',
    themes: { system: 'Igual ao sistema', papel: 'Papel', noche: 'Noite', menta: 'Menta', matrix: 'Matrix', uva: 'Uva', chicle: 'Chiclete', oceano: 'Oceano' },
  },
  errors: en.errors,
  levels: en.levels,
  code: en.code,
};
export default pt;
