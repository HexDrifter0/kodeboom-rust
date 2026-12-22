// Rust runs on Compiler Explorer (godbolt.org), whose public REST API compiles with the real rustc
// and runs the program in its sandbox. Borrow-checker errors come back exactly as rustc writes them.
import type { RawError } from './errors';

export interface LogLine {
  level: 'log' | 'error';
  text: string;
}
export interface RunResult {
  logs: LogLine[];
  error?: RawError;
  check?: unknown;
  checkError?: string;
}
type Line = { text?: string };
export interface ApiResult {
  code?: number;
  timedOut?: boolean;
  didExecute?: boolean;
  truncated?: boolean;
  stdout?: Line[];
  stderr?: Line[];
  buildResult?: { code?: number; stderr?: Line[] };
}

export const COMPILER = 'r1990'; // stable rustc
export const API = `https://godbolt.org/api/compiler/${COMPILER}/compile`;
export const FLAGS = '--edition 2021 -C opt-level=0 -C debug-assertions=on -C overflow-checks=on';
export const MAX_LINES = 400;
export const MAX_CODE = 20000;
export const MAX_STDIN = 2000;

const ansi = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');

// The hidden main runs the learner main (which may return () or Result), flushes, then prints the check behind a nonce.
const HARNESS = `trait KbRun { fn kb(self); }
impl KbRun for () { fn kb(self) {} }
impl<E: std::fmt::Debug> KbRun for Result<(), E> {
    fn kb(self) { if let Err(e) = self { use std::io::Write; let _ = std::io::stdout().flush(); eprintln!("Error: {:?}", e); std::process::exit(1); } }
}`;

/** Learner `fn main` is renamed (same line, so line numbers stay); a hidden main calls it, then runs the check. */
export function sourceFor(code: string, check?: string, nonce = ''): string {
  const src = code.slice(0, MAX_CODE);
  if (!check) return src;
  const renamed = src.replace(/\bfn\s+main\s*\(\s*\)/, 'fn kb_user_main()');
  return `${renamed}\n${HARNESS}\n#[allow(unused)]\nfn main() {\n    kb_user_main().kb();\n    println!();\n    print!("KBCHECK${nonce}:");\n    ${check};\n    println!();\n}\n`;
}

export function request(code: string, check?: string, nonce = '', stdin = ''): string {
  return JSON.stringify({
    source: sourceFor(code, check, nonce),
    options: {
      userArguments: FLAGS,
      executeParameters: { args: [], stdin: stdin.slice(0, MAX_STDIN) },
      compilerOptions: { executorRequest: true },
      filters: { execute: true },
      tools: [],
      libraries: [],
    },
    lang: 'rust',
    allowStoreCodeDebug: false,
  });
}

export function parseResult(r: ApiResult, hasCheck: boolean, nonce = '', userLines = Infinity): RunResult {
  const CHK = `KBCHECK${nonce}:`;
  const res: RunResult = { logs: [] };
  const emit = (l: LogLine) => {
    if (res.logs.length < MAX_LINES) res.logs.push(l);
    else if (res.logs.length === MAX_LINES) res.logs.push({ level: 'error', text: '… (too many lines, stopping here)' });
  };
  const build = (r.buildResult?.stderr ?? []).map(({ text }) => ansi(text ?? ''));
  if (!r.didExecute && (r.buildResult?.code ?? 0) !== 0) {
    // rustc: "error[E0382]: borrow of moved value: `s`" then " --> <source>:4:20"
    const errs: { msg: string; line?: number; at: number }[] = [];
    build.forEach((l, i) => {
      const m = l.match(/^error(\[E\d+\])?: (.*)$/);
      if (!m || /^aborting due to|^could not compile/.test(m[2])) return;
      let line: number | undefined;
      for (let j = i + 1; j < Math.min(build.length, i + 6); j++) {
        const p = build[j].match(/-->\s*<source>:(\d+):\d+/);
        if (p) { line = Number(p[1]); break; }
      }
      errs.push({ msg: `${m[1] ? `${m[1].slice(1, -1)}: ` : ''}${m[2]}`, line, at: i });
    });
    const mine = errs.find((e) => e.line === undefined || e.line <= userLines);
    if (mine) {
      res.error = { name: 'CompileError', message: mine.msg, line: mine.line };
      // show rustc's own block (the arrows under your code teach a lot), capped
      for (let j = mine.at; j < build.length && j < mine.at + 14; j++) {
        if (j > mine.at && /^(error|warning)/.test(build[j])) break;
        emit({ level: 'error', text: build[j] });
      }
    } else if (errs.length && hasCheck) res.checkError = errs[0].msg;
    else {
      res.error = { name: 'CompileError', message: build.find((l) => /error/.test(l)) ?? 'build failed' };
      emit({ level: 'error', text: res.error.message });
    }
    return res;
  }
  const lines = (r.stdout ?? []).map((l) => l.text ?? '');
  for (const raw of lines) {
    const c = raw.indexOf(CHK);
    if (c >= 0) {
      if (hasCheck) res.check = raw.slice(c + CHK.length);
      if (c > 0) emit({ level: 'log', text: raw.slice(0, c) });
    } else emit({ level: 'log', text: raw });
  }
  // the hidden main prints one "\n" before the check line
  if (hasCheck && 'check' in res && res.logs.at(-1)?.text === '') res.logs.pop();
  const err = (r.stderr ?? []).map(({ text }) => ansi(text ?? ''));
  if (r.timedOut) res.error = { name: 'Timeout', message: 'Code took too long (infinite loop?)' };
  else if (r.truncated) res.error = { name: 'Output', message: 'too much output' };
  else {
    const pi = err.findIndex((l) => /^thread '[^']+'.* panicked at/.test(l));
    const so = err.find((l) => /has overflowed its stack/.test(l));
    if (pi >= 0) {
      const at = err[pi].match(/example\.rs:(\d+):\d+/);
      const msg = err[pi].replace(/^.*panicked at [^:]+:\d+:\d+:\s*/, '') || err[pi + 1] || 'panic';
      res.error = { name: 'Exception', message: `panic: ${msg}`, line: at ? Number(at[1]) : undefined };
    } else if (so) res.error = { name: 'Exception', message: 'stack overflow' };
    else if ((r.code ?? 0) !== 0) res.error = { name: 'Exception', message: err.filter(Boolean).at(-1) ?? `exit code ${r.code}` };
    if (res.error) for (const t of err.filter((l) => l && !/RUST_BACKTRACE/.test(l)).slice(0, 6)) emit({ level: 'error', text: t });
  }
  return res;
}
