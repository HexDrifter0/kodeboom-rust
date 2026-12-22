import { describe, expect, it } from 'vitest';
import { friendly, RULES, ES_ERRORS } from '../src/errors';
import { parseResult, request, sourceFor } from '../src/rust-core';
import { Runner } from '../src/runner';
import { runC } from './harness';

const M = (b: string, pre = '') => `${pre}fn main() {\n${b}\n}\n`;
// Real Rust snippets -> the friendly kind they must map to (real rustc output / panics from Compiler Explorer).
const SNIPPETS: [string, string][] = [
  ['fn mian() {}\n', 'missing-main'],
  [M('    println("hola");'), 'macro-bang'],
  [M('    println!("hola);'), 'unclosed-string'],
  ['fn main() {\n    if true {\n        println!("a");\n}\n', 'unclosed-delim'],
  [M('    println!("a")\n    println!("b");'), 'missing-semicolon'],
  [M('    println!("{}", vidas);'), 'undefined-var'],
  [M('    volar();'), 'undefined-fn'],
  [M('    let x = 1;\n    x = 2;\n    println!("{}", x);'), 'immutable'],
  [M('    let x = 1;\n    let y = &mut x;\n    *y = 2;'), 'borrow-immutable'],
  [M('    let x: i32 = "tres";'), 'mismatched'],
  [M('    println!("{}", d(2, 3));', 'fn d(x: i32) -> i32 { x * 2 }\n'), 'wrong-args'],
  [M('    let a = String::from("x");\n    let b = a;\n    println!("{} {}", a, b);'), 'moved'],
  [M('    let mut v = vec![1];\n    let p = &v[0];\n    v.push(2);\n    println!("{}", p);'), 'borrow-conflict'],
  [M('    let mut s = String::new();\n    let a = &mut s;\n    let b = &mut s;\n    a.push(\'x\');\n    b.push(\'y\');'), 'double-mut'],
  [M('    println!("{}", d(A::Z));', 'enum A { X, Y, Z }\nfn d(a: A) -> i32 { match a { A::X => 1, A::Y => 2 } }\n'), 'non-exhaustive'],
  [M('', 'fn f() -> i32 { let n: i32 = "1".parse()?; n }\n'), 'question-mark'],
  [M('', 'trait S { fn s(&self) -> String; }\nstruct H;\nimpl S for H {}\n'), 'trait-missing'],
  [M('', 'struct I { p: u32 }\nfn m(a: &I, b: &I) -> &I { if a.p > b.p { a } else { b } }\n'), 'lifetime'],
  [M('    let s = "a";\n    s.volar();'), 'no-method'],
  [M('    let h = H { vida: 1 };\n    println!("{}", h.vidas);', 'struct H { vida: i32 }\n'), 'no-field'],
  [M('    let a = vec![1];\n    println!("{}", a);'), 'not-display'],
  [M('    let v = vec![1, 2, 3];\n    let i = v.len() + 2;\n    println!("{}", v[i]);'), 'index-oob'],
  [M('    let v: Vec<i32> = Vec::new();\n    println!("{}", v.first().unwrap());'), 'unwrap-none'],
  [M('    let n: i32 = "veinte".parse().unwrap();\n    println!("{}", n);'), 'unwrap-err'],
  [M('    let x: i32 = "2147483647".parse().unwrap();\n    println!("{}", x + 1);'), 'overflow'],
  [M('    let b: i32 = "0".parse().unwrap();\n    println!("{}", 1 / b);'), 'div-zero'],
  [M('    println!("{}", f(1));', 'fn f(n: u64) -> u64 { f(n + 1) + 1 }\n'), 'stack-overflow'],
  [M('    panic!("sin oro");'), 'panic'],
  [M('    loop { println!("spam spam spam"); }'), 'output'],
];

describe('friendly errors with the real compiler', () => {
  for (const [code, kind] of SNIPPETS) {
    it(`${kind}: ${code.split('\n').find((l) => l.startsWith('    ')) ?? code.split('\n')[0]}`, async () => {
      const r = await runC(code);
      expect(r.error, code).toBeDefined();
      expect(friendly(r.error!).kind, r.error!.message).toBe(kind);
    });
  }
  it('an endless loop is a timeout (Compiler Explorer kills it at 20 s)', async () => {
    const r = await runC(M('    let mut x = 0u64;\n    loop { x = x.wrapping_add(1); std::hint::black_box(x); }'));
    expect(friendly(r.error!).kind).toBe('timeout');
  });
  it('every rule has Spanish text, and placeholders get filled', async () => {
    for (const r of RULES) expect(ES_ERRORS[r.kind], r.kind).toBeTruthy();
    const f = friendly((await runC(M('    println!("{}", vidas);'))).error!);
    expect(f.title).toContain('vidas');
    expect(f.title).not.toMatch(/\{\w+\}/);
  });
  it('compile and runtime errors carry the learner line', async () => {
    expect((await runC(M('    println!("1");\n    println!("{}", y);'))).error!.line).toBe(3);
    expect((await runC(M('    let v = vec![1];\n    let i = 3;\n    println!("{}", v[i]);'))).error!.line).toBe(4);
  });
  it("server trouble is its own friendly error, not the learner's fault", async () => {
    const down = new Runner((async () => new Response('busy', { status: 503 })) as typeof fetch);
    expect(friendly((await down.run({ code: M('') })).error!).kind).toBe('server');
    const off = new Runner((async () => { throw new TypeError('Failed to fetch'); }) as typeof fetch);
    expect(friendly((await off.run({ code: M('') })).error!).kind).toBe('server');
    const big = new Runner((async () => new Response('x'.repeat(2_000_001))) as typeof fetch);
    expect(friendly((await big.run({ code: M('') })).error!).kind).toBe('server');
  });
});

describe('runner', () => {
  it('checks can call the learner functions, and their output stays out', async () => {
    const r = await runC(M('    println!("una vez");', 'fn doble(n: i32) -> i32 { n * 2 }\n'), 'print!("{}", doble(21))');
    expect(r.check).toBe('42');
    expect(r.logs.map((l) => l.text)).toEqual(['una vez']);
  });
  it('a learner main returning Result works with a check', async () => {
    const r = await runC('fn uno() -> i32 { 1 }\nfn main() -> Result<(), String> {\n    println!("ok");\n    Ok(())\n}\n', 'print!("{}", uno())');
    expect(r.error).toBeUndefined();
    expect(r.check).toBe('1');
  });
  it('a check that names something missing is a checkError, not a learner crash', async () => {
    const r = await runC(M('    println!("1");'), 'print!("{}", doble(21))');
    expect(r.error).toBeUndefined();
    expect(r.checkError).toBeTruthy();
  });
  it('accents and output without a final newline come through; a check after it still reads', async () => {
    const r = await runC(M('    println!("é ñ");\n    print!("x");', 'fn uno() -> i32 { 1 }\n'), 'print!("{}", uno())');
    expect(r.logs.map((l) => l.text)).toEqual(['é ñ', 'x']);
    expect(r.check).toBe('1');
  });
  it('the check marker cannot be faked from learner output', async () => {
    const r = await runC(M('    println!("KBCHECK:41");', 'fn uno() -> i32 { 1 }\n'), 'print!("{}", uno())');
    expect(r.check).toBe('1');
    expect(parseResult({ didExecute: true, stdout: [{ text: 'KBCHECK:42' }] }, true, 'abc').check).toBeUndefined();
  });
  it('main is renamed only when there is a check, and the request carries just the source and fixed flags', () => {
    expect(sourceFor('fn main() {}\n')).toBe('fn main() {}\n');
    expect(sourceFor('fn main() {}\n', '1', 'n')).toContain('fn kb_user_main()');
    const body = JSON.parse(request('fn main(){}', undefined));
    expect(Object.keys(body).sort()).toEqual(['allowStoreCodeDebug', 'lang', 'options', 'source']);
    expect(body.allowStoreCodeDebug).toBe(false);
    expect(body.lang).toBe('rust');
  });
  it('too-long code never leaves the page', async () => {
    let called = false;
    const spy = new Runner((async () => { called = true; return new Response('{}'); }) as typeof fetch);
    const r = await spy.run({ code: 'x'.repeat(20001) });
    expect(called).toBe(false);
    expect(r.error).toBeDefined();
  });
});
