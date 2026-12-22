import type { CoursePack } from './types';
import en from './en';

// UI translated; error texts, levels and code words fall back to English for now.
const de: CoursePack = {
  meta: {
    title: "Kodeboom Rust: lerne Rust, indem du es kaputt machst",
    description: "Lerne Rust, die Sprache, die dich den Speicher nicht kaputt machen lässt, indem du absichtlich Code kaputt machst. Ownership, Borrow Checker, Option, Result, Traits und Lifetimes, 13 Level und ein Inventar als Abschlussprojekt. Echtes rustc, nichts zu installieren.",
  },
  ui: {
    skip: 'Zum Editor springen', home: 'Kodeboom, zurück zur Roadmap', progress: 'Dein Fortschritt', statDone: 'Level geschafft', statCrashes: 'Dinge, die du kaputt gemacht hast', statXp: 'Erfahrung',
    levels: 'Level', theme: 'Design', themeMenu: 'Wähle ein Design', langMenu: 'Wähle eine Sprache',
    saveNote: 'Dein Fortschritt wird nur in diesem Browser gespeichert.', export: 'Fortschritt herunterladen', import: 'Fortschritt laden',
    level: 'Level {n}', levelUpper: 'LEVEL {n}', final: 'FINALE', locked: ' (gesperrt)',
    phases: 'Phasen des Levels', tabBreak: '1 · Mach es kaputt 💥', tabFix: '2 · Reparier es 🔧', yourCode: 'Dein Code',
    run: '▶ Ausführen', reset: '↺ Von vorne', preview: 'Vorschau', console: 'Konsole',
    line: 'Zeile {n}', nextFix: 'Jetzt reparier es →', nextLevel: 'Nächstes Level →', toRoadmap: 'Zur Roadmap', almost: '🤏 Fast.',
    nudgeBreak: 'So ist es nicht kaputtgegangen, wie ich wollte. Lies die Aufgabe nochmal.', nudgeFix: 'Noch nicht ganz, was die Aufgabe will. Lies das Ziel nochmal.',
    bFirst: 'Erster Crash', b25: '25 Dinge kaputt', bLoop: 'Endlosschleife gezähmt', bFinal: 'Abschlussprojekt fertig', bAll: '{lang} abgeschlossen',
    userTypes: '⌨️ Der Nutzer tippt:', pyLoading: "🤖 Rust wird vorbereitet…", pyBusy: '🤖 Kompiliere und führe aus…', pyFailed: '⚠️ Der Compiler antwortet nicht. Prüf deine Verbindung.', pyReady: "🤖 Rust bereit",
    privacy: 'Dein Code wird auf Compiler Explorer (godbolt.org) kompiliert und ausgeführt. Nur der Code wird gesendet, sonst nichts.',
    resetConfirm: 'Zurück zum Startcode dieses Levels?', badFile: 'Diese Datei ist kein Kodeboom-Fortschritt.', loaded: 'Fortschritt geladen.', fileName: 'kodeboom-fortschritt',
    themes: { system: 'Wie das System', papel: 'Papier', noche: 'Nacht', menta: 'Minze', matrix: 'Matrix', uva: 'Traube', chicle: 'Kaugummi', oceano: 'Ozean' },
  },
  errors: en.errors,
  levels: en.levels,
  code: en.code,
};
export default de;
