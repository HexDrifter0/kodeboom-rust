import type { CoursePack } from './types';
import en from './en';

// UI translated; error texts, levels and code words fall back to English for now.
const it: CoursePack = {
  meta: {
    title: "Kodeboom Rust: impara il Rust rompendolo",
    description: "Impara Rust, il linguaggio che non ti lascia rompere la memoria, rompendo codice apposta. Ownership, borrow checker, Option, Result, trait e lifetime, 13 livelli e un inventario come progetto finale. rustc vero, niente da installare.",
  },
  ui: {
    skip: "Vai all'editor", home: 'Kodeboom, torna alla roadmap', progress: 'I tuoi progressi', statDone: 'Livelli finiti', statCrashes: 'Cose che hai rotto', statXp: 'Esperienza',
    levels: 'Livelli', theme: 'Tema', themeMenu: 'Scegli un tema', langMenu: 'Scegli la lingua',
    saveNote: 'I tuoi progressi si salvano solo in questo browser.', export: 'Scarica i progressi', import: 'Carica i progressi',
    level: 'Livello {n}', levelUpper: 'LIVELLO {n}', final: 'FINALE', locked: ' (bloccato)',
    phases: 'Fasi del livello', tabBreak: '1 · Rompilo 💥', tabFix: '2 · Aggiustalo 🔧', yourCode: 'Il tuo codice',
    run: '▶ Esegui', reset: '↺ Ricomincia', preview: 'Anteprima', console: 'Console',
    line: 'riga {n}', nextFix: 'Ora aggiustalo →', nextLevel: 'Livello successivo →', toRoadmap: 'Vedi la roadmap', almost: '🤏 Quasi.',
    nudgeBreak: 'Non l\'hai rotto come ti chiedo. Rileggi la sfida.', nudgeFix: 'Non è ancora quello che chiede la sfida. Rileggi l\'obiettivo.',
    bFirst: 'Primo crash', b25: '25 cose rotte', bLoop: 'Ciclo infinito domato', bFinal: 'Progetto finale completato', bAll: '{lang} completato',
    userTypes: "⌨️ L'utente scriverà:", pyLoading: "🤖 Preparo il Rust…", pyBusy: '🤖 Compilo ed eseguo…', pyFailed: '⚠️ Il compilatore non risponde. Controlla la connessione.', pyReady: "🤖 Rust pronto",
    privacy: 'Il tuo codice viene compilato ed eseguito su Compiler Explorer (godbolt.org). Si invia solo il codice, nient\'altro.',
    resetConfirm: 'Tornare al codice iniziale di questo livello?', badFile: 'Quel file non è un salvataggio di Kodeboom.', loaded: 'Progressi caricati.', fileName: 'kodeboom-progressi',
    themes: { system: 'Come il sistema', papel: 'Carta', noche: 'Notte', menta: 'Menta', matrix: 'Matrix', uva: 'Uva', chicle: 'Chewing gum', oceano: 'Oceano' },
  },
  errors: en.errors,
  levels: en.levels,
  code: en.code,
};
export default it;
