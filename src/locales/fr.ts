import type { CoursePack } from './types';
import en from './en';

// UI translated; error texts, levels and code words fall back to English for now.
const fr: CoursePack = {
  meta: {
    title: "Kodeboom Rust : apprends le Rust en le cassant",
    description: "Apprends Rust, le langage qui ne te laisse pas casser la mémoire, en cassant du code exprès. Ownership, borrow checker, Option, Result, traits et lifetimes, 13 niveaux et un inventaire comme projet final. Vrai rustc, rien à installer.",
  },
  ui: {
    skip: "Aller à l'éditeur", home: 'Kodeboom, retour à la roadmap', progress: 'Ta progression', statDone: 'Niveaux terminés', statCrashes: "Trucs que tu as cassés", statXp: 'Expérience',
    levels: 'Niveaux', theme: 'Thème', themeMenu: 'Choisis un thème', langMenu: 'Choisis la langue',
    saveNote: 'Ta progression est enregistrée seulement dans ce navigateur.', export: 'Télécharger la progression', import: 'Charger une progression',
    level: 'Niveau {n}', levelUpper: 'NIVEAU {n}', final: 'FINAL', locked: ' (verrouillé)',
    phases: 'Étapes du niveau', tabBreak: '1 · Casse-le 💥', tabFix: '2 · Répare-le 🔧', yourCode: 'Ton code',
    run: '▶ Exécuter', reset: '↺ Recommencer', preview: 'Aperçu', console: 'Console',
    line: 'ligne {n}', nextFix: 'Maintenant, répare-le →', nextLevel: 'Niveau suivant →', toRoadmap: 'Voir la roadmap', almost: '🤏 Presque.',
    nudgeBreak: "Ça ne l'a pas cassé comme je te le demande. Relis le défi.", nudgeFix: "Ce n'est pas encore ce que demande le défi. Relis l'objectif.",
    bFirst: 'Premier crash', b25: '25 trucs cassés', bLoop: 'Boucle infinie domptée', bFinal: 'Projet final terminé', bAll: '{lang} terminé',
    userTypes: "⌨️ L'utilisateur va taper :", pyLoading: "🤖 Préparation du Rust…", pyBusy: '🤖 Compilation et exécution…', pyFailed: '⚠️ Le compilateur ne répond pas. Vérifie ta connexion.', pyReady: "🤖 Rust prêt",
    privacy: 'Ton code est compilé et exécuté sur Compiler Explorer (godbolt.org). Seul le code est envoyé, rien d\'autre.',
    resetConfirm: 'Revenir au code de départ de ce niveau ?', badFile: "Ce fichier n'est pas une progression Kodeboom.", loaded: 'Progression chargée.', fileName: 'kodeboom-progression',
    themes: { system: 'Comme le système', papel: 'Papier', noche: 'Nuit', menta: 'Menthe', matrix: 'Matrix', uva: 'Raisin', chicle: 'Chewing-gum', oceano: 'Océan' },
  },
  errors: en.errors,
  levels: en.levels,
  code: en.code,
};
export default fr;
