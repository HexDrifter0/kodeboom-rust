// The Rust course. Each level: working code -> break it on purpose -> fix it / build something.
import type { RunResult } from './rust-core';
import { friendly } from './errors';

export interface Stage {
  goal: string;
  check?: string; // Rust statement that prints, run after the learner's main(); its output lands in result.check
  pass: (r: RunResult, code: string) => boolean;
  win: string;
  nudge?: (r: RunResult, code: string) => Nudge;
  nudges?: string[]; // hint texts (Spanish source; translated in locales/)
}
export type Nudge = { i: number; v?: Record<string, string | number> } | null;
const N = (i: number, v?: Record<string, string | number>): Nudge => ({ i, v });

// ---- code words per language (see the JS course for the idea) ----
// tok() translates Spanish words in code, inputs and expected outputs with the
// current language's map. Checks use the same map, so levels stay solvable.
let CODE: Record<string, string> = {};
let CODE_RE: RegExp | null = null;
export function setCodeMap(map: Record<string, string>): void {
  CODE = map;
  const keys = Object.keys(map).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  CODE_RE = keys.length ? new RegExp(`(?<![\\p{L}\\p{N}_])(?:${keys.join('|')})(?![\\p{L}\\p{N}_])`, 'gu') : null;
}
export const tok = (s: string): string => (CODE_RE ? s.replace(CODE_RE, (m) => CODE[m] ?? m) : s);

export interface Level {
  id: string;
  n: number;
  title: string;
  tag: string;
  learn: string[];
  starter: string;
  breakIt: Stage;
  fixIt: Stage;
  final?: boolean;
}

const kind = (r: RunResult) => (r.error ? friendly(r.error).kind : null);
const ok = (r: RunResult) => !r.error;
const outs = (r: RunResult) => r.logs.filter((l) => l.level === 'log').map((l) => l.text.trim());
const has = (r: RunResult, t: string) => outs(r).includes(t);
const last = (r: RunResult) => outs(r).at(-1);
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const noComments = (c: string) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

const L = (o: Omit<Level, 'n'>) => o;

export const LEVELS: Level[] = [
  L({
    id: 'hola', title: 'Hola, Rust', tag: 'println!',
    learn: ['Un programa en Rust arranca en `fn main() { ... }`. Lo de dentro va de arriba abajo.', '`println!("hola");` escribe una línea. La `!` dice que `println!` es una macro, no una función normal. Cada instrucción acaba en `;`.'],
    starter: 'fn main() {\n    println!("Hola, mundo");\n}\n',
    breakIt: {
      goal: 'Rómpelo: borra la ! de println! (deja println("Hola, mundo");)',
      pass: (r) => kind(r) === 'macro-bang',
      win: '¡Primer crash! Sin la !, rustc busca una función println y no existe. Y fíjate: no ha ejecutado nada.',
    },
    fixIt: {
      goal: 'Arréglalo y haz que diga exactamente: Hola, Kodeboom',
      pass: (r) => ok(r) && has(r, tok('Hola, Kodeboom')),
      win: 'Tu primer programa en Rust. El lenguaje que usan Discord, Cloudflare y el kernel de Linux.',
      nudge: (r) => (ok(r) ? N(0) : null),
      nudges: ['Casi. Tiene que salir justo: Hola, Kodeboom'],
    },
  }),
  L({
    id: 'variables', title: 'Variables y mut', tag: 'let mut',
    learn: ['`let vidas = 3;` crea una variable. En Rust no se puede cambiar: es fija por defecto.', 'Si tiene que cambiar, lo dices al crearla: `let mut oro = 10;` y ya puedes hacer `oro += 5;`. Se imprime con `{}`: `println!("Vidas: {}", vidas);`.'],
    starter: 'fn main() {\n    let vidas = 3;\n    let mut oro = 10;\n    oro += 5;\n    println!("Vidas: {}", vidas);\n}\n',
    breakIt: {
      goal: 'Rómpelo: quita el mut de let mut oro',
      pass: (r) => kind(r) === 'immutable',
      win: 'oro no es mut, así que no se puede cambiar. En Rust, cambiar cosas es algo que tienes que pedir.',
    },
    fixIt: {
      goal: 'Arréglalo y haz que diga: Vidas: 3, oro: 15 (con la variable oro dentro del println!, sin escribir el 15 a mano)',
      pass: (r, c) => ok(r) && has(r, tok('Vidas: 3, oro: 15')) && new RegExp(`println!\\([^)]*\\b${tok('oro')}\\b[^)]*\\)`).test(noComments(c).replace(new RegExp(`"[^"]*"`, 'g'), '""')),
      win: 'Variables, mut y {}. Ya hablas con la consola.',
      nudge: (r, c) => (!ok(r) ? null : !new RegExp(`println!\\([^)]*\\b${tok('oro')}\\b`).test(noComments(c).replace(/"[^"]*"/g, '""')) ? N(1) : N(0, { got: last(r) ?? '' })),
      nudges: ['Sale "{got}". Tiene que salir: Vidas: 3, oro: 15', 'Pasa oro al println!: println!("Vidas: {}, oro: {}", vidas, oro);'],
    },
  }),
  L({
    id: 'tipos', title: 'Tipos', tag: 'i32 &str len',
    learn: ['Cada valor tiene un tipo: `let vidas: i32 = 3;` es un número entero, `let nombre: &str = "Boomy";` es un texto. Casi siempre Rust lo adivina solo.', 'Si le dices un tipo y le das otro, no compila. Los textos se miden con `.len()`.'],
    starter: 'fn main() {\n    let nombre: &str = "Boomy";\n    let vidas: i32 = 3;\n    println!("{} tiene {} vidas", nombre, vidas);\n}\n',
    breakIt: {
      goal: 'Rómpelo: cambia let vidas: i32 = 3; por let vidas: i32 = "tres";',
      pass: (r) => kind(r) === 'mismatched',
      win: 'Un i32 no es un texto. rustc te dice qué esperaba (expected) y qué le has dado (found).',
    },
    fixIt: {
      goal: 'Arréglalo y haz que diga: Boomy tiene 5 letras (con nombre.len(), sin escribir el 5 a mano)',
      pass: (r, c) => ok(r) && has(r, tok('Boomy tiene 5 letras')) && /\.len\s*\(/.test(noComments(c)),
      win: 'Tipos claros y textos que se miden solos.',
      nudge: (r, c) => (!ok(r) ? null : !/\.len\s*\(/.test(noComments(c)) ? N(0) : N(1, { got: last(r) ?? '' })),
      nudges: ['Usa el tamaño: println!("{} tiene {} letras", nombre, nombre.len());', 'Sale "{got}". Tiene que salir: Boomy tiene 5 letras'],
    },
  }),
  L({
    id: 'decisiones', title: 'if, else if, else', tag: 'if else ==',
    learn: ['`if vidas == 0 { ... } else if vidas == 1 { ... } else { ... }`. Sin paréntesis alrededor de la condición; las llaves sí son obligatorias.', 'Comparar es `==`. Cada `{` necesita su `}`.'],
    starter: 'fn main() {\n    let vidas = 1;\n    if vidas == 0 {\n        println!("Game over");\n    } else {\n        println!("Sigue jugando");\n    }\n}\n',
    breakIt: {
      goal: 'Rómpelo: borra la última } del todo (la que cierra main)',
      pass: (r) => kind(r) === 'unclosed-delim',
      win: 'rustc llega al final y main sigue abierta. Hasta te señala dónde la abriste.',
    },
    fixIt: {
      goal: 'Arréglalo y añade un else if para que, con 1 vida, diga: Ultima vida',
      pass: (r, c) => ok(r) && has(r, tok('Ultima vida')) && /else\s+if/.test(noComments(c)),
      win: 'Tres caminos. Tu programa ya decide solo.',
      nudge: (r, c) => (!ok(r) ? null : !/else\s+if/.test(noComments(c)) ? N(0) : N(1)),
      nudges: ['Añade un else if vidas == 1 { ... } entre el if y el else.', 'Con vidas = 1 tiene que salir: Ultima vida'],
    },
  }),
  L({
    id: 'vectores', title: 'Vec y bucles', tag: 'vec! for in',
    learn: ['`let notas = vec![7, 5, 9];` es una lista que crece. `notas.len()` dice cuántos hay.', '`for i in 0..3` va de 0 a 2 (el 3 no entra). Para recorrer la lista sin índices: `for n in &notas { ... }`.'],
    starter: 'fn main() {\n    let notas = vec![7, 5, 9];\n    for i in 0..3 {\n        println!("{}", notas[i]);\n    }\n}\n',
    breakIt: {
      goal: 'Rómpelo: cambia 0..3 por 0..=3 (el = hace que el 3 sí entre)',
      pass: (r) => kind(r) === 'index-oob',
      win: 'notas[3] en un Vec de 3: panic. Rust para antes de leer memoria que no es suya. En C, aquí leías basura.',
    },
    fixIt: {
      goal: 'Arréglalo con un for n in &notas que sume las notas, para que diga: Total: 21',
      pass: (r, c) => ok(r) && has(r, tok('Total: 21')) && new RegExp(`for\\s+\\w+\\s+in\\s+&?\\s*${tok('notas')}\\b`).test(noComments(c)),
      win: 'Recorrer sin índices: imposible salirte. Así se hace en Rust.',
      nudge: (r, c) => (!ok(r) ? null : !/for\s+\w+\s+in\s+&/.test(noComments(c)) ? N(1) : N(0, { got: last(r) ?? '' })),
      nudges: ['Sale "{got}". Crea let mut total = 0; antes, suma total += n; dentro e imprime Total: al final.', 'Recorre así: for n in &notas { ... }'],
    },
  }),
  L({
    id: 'funciones', title: 'Funciones', tag: 'fn f(x: i32)',
    learn: ['Una función: `fn doble(x: i32) -> i32 { x * 2 }`. Nombre, lo que recibe con su tipo y, tras `->`, lo que devuelve.', 'La última línea sin `;` es lo que devuelve. También vale `return x * 2;`.'],
    starter: 'fn doble(x: i32) -> i32 {\n    x * 2\n}\n\nfn main() {\n    println!("{}", doble(21));\n}\n',
    breakIt: {
      goal: 'Rómpelo: llama a doble(21, 2), con un número de más',
      pass: (r) => kind(r) === 'wrong-args',
      win: 'doble pide un número y le das dos. rustc lleva la cuenta y te dice cuál sobra.',
    },
    fixIt: {
      goal: 'Arréglalo y escribe fn triple(x: i32) -> i32 que devuelva x por 3. La comprobaré yo con triple(7).',
      check: 'print!("{}", triple(7))',
      pass: (r) => ok(r) && r.check === '21',
      win: 'Funciones propias. Adiós a copiar y pegar.',
      nudge: (r) => (r.checkError ? N(0) : ok(r) ? N(1, { got: String(r.check) }) : null),
      nudges: ['No encuentro triple. Escríbela fuera de main: fn triple(x: i32) -> i32 { x * 3 }', 'triple(7) da {got}. Tiene que dar 21.'],
    },
  }),
  L({
    id: 'ownership', title: 'Ownership', tag: 'move clone',
    learn: ['La idea estrella de Rust: cada valor tiene un único dueño. `let copia = arma;` no copia un String: le pasa el dueño a copia, y arma queda vacía (move).', 'Si quieres dos, `arma.clone()`. Si solo quieres mirarlo sin quedártelo, préstalo con `&arma`: una función que recibe `&str` o `&String` lo mira y te lo devuelve.'],
    starter: 'fn main() {\n    let arma = String::from("Espada");\n    let copia = arma.clone();\n    println!("{} y {}", arma, copia);\n}\n',
    breakIt: {
      goal: 'Rómpelo: quita el .clone() (deja let copia = arma;)',
      pass: (r) => kind(r) === 'moved',
      win: 'arma se ha mudado a copia y ya no es tuya. Así Rust evita que dos sitios liberen la misma memoria.',
    },
    fixIt: {
      goal: 'Escribe fn grita(s: &str) -> String que devuelva el texto en mayúsculas con ! al final. Lo comprobaré con grita("boom"): BOOM!',
      check: 'let kb_s = String::from("boom"); let kb_g = grita(&kb_s); print!("{} {}", kb_g, kb_s)',
      pass: (r) => ok(r) && r.check === 'BOOM! boom',
      win: 'Prestar en vez de regalar: la función mira el texto y el dueño sigue siendo tuyo.',
      nudge: (r) => (r.checkError ? N(0) : ok(r) ? N(1, { got: String(r.check) }) : null),
      nudges: ['No encuentro grita, o no recibe un préstamo. Escríbela así: fn grita(s: &str) -> String { ... }', 'grita("boom") da "{got}". Pista: s.to_uppercase() + "!"'],
    },
  }),
  L({
    id: 'prestamos', title: 'El borrow checker', tag: '& &mut',
    learn: ['Puedes prestar algo muchas veces para leer (`&x`) o una sola vez para cambiar (`&mut x`). Las dos cosas a la vez, no.', 'Mientras alguien mira tu Vec con `&`, no puedes hacerle `push`: podría moverse de sitio en memoria. Una función con `vida: &mut i32` cambia la variable de fuera con `*vida += 1;`.'],
    starter: 'fn curar(vida: &mut i32) {\n    *vida += 1;\n}\n\nfn main() {\n    let mut equipo = vec![String::from("Boomy")];\n    equipo.push(String::from("Kira"));\n    let primero = &equipo[0];\n    println!("Primero: {}", primero);\n    let mut vida = 3;\n    curar(&mut vida);\n    println!("Vida: {}", vida);\n}\n',
    breakIt: {
      goal: 'Rómpelo: mueve la línea equipo.push(...) justo debajo de let primero = &equipo[0];',
      pass: (r) => kind(r) === 'borrow-conflict',
      win: 'El borrow checker en acción: primero mira el Vec y tú lo cambias a la vez. En C++ esto compila y explota en producción.',
    },
    fixIt: {
      goal: 'Arréglalo y haz que curar sume 5 en vez de 1. La comprobaré yo con una vida de 10: tiene que dar 15.',
      check: 'let mut kb_v = 10; curar(&mut kb_v); print!("{}", kb_v)',
      pass: (r) => ok(r) && r.check === '15',
      win: 'Préstamos que leen y préstamos que cambian. Ya entiendes la parte de Rust que más asusta.',
      nudge: (r) => (r.checkError ? N(0) : ok(r) ? N(1, { got: String(r.check) }) : null),
      nudges: ['No encuentro curar(vida: &mut i32). No le cambies el nombre ni lo que recibe.', 'Con 10 da {got}. Tiene que dar 15: *vida += 5;'],
    },
  }),
  L({
    id: 'option', title: 'Option', tag: 'Some None match',
    learn: ['En Rust no existe null. Algo que puede no estar es un `Option`: `Some(valor)` o `None`. `equipo.get(5)` devuelve `None` si no hay nada en la 5.', '`.unwrap()` saca el valor y peta si es None. Lo bueno es decidir con `match`: `match x { Some(n) => ..., None => ... }`.'],
    starter: 'fn main() {\n    let nombres = vec!["Boomy", "Kira"];\n    let n = nombres.get(1).unwrap();\n    println!("{}", n);\n}\n',
    breakIt: {
      goal: 'Rómpelo: cambia get(1) por get(5)',
      pass: (r) => kind(r) === 'unwrap-none',
      win: 'unwrap() sobre un None: panic. Rust no te deja olvidarte del caso vacío.',
    },
    fixIt: {
      goal: 'Escribe fn buscar(lista: &[&str], i: usize) -> String que devuelva el nombre, o Nadie si no existe. Con match, sin unwrap. Lo comprobaré con varias posiciones.',
      check: 'let kb_l = vec!["Boomy", "Kira"]; print!("{}|{}", buscar(&kb_l, 1), buscar(&kb_l, 9))',
      pass: (r, c) => ok(r) && r.check === `Kira|${tok('Nadie')}` && /\bmatch\b|if\s+let/.test(noComments(c)),
      win: 'Nada de null, nada de crashes misteriosos. El caso vacío está pensado.',
      nudge: (r, c) => (r.checkError ? N(0) : !ok(r) ? null : !/\bmatch\b|if\s+let/.test(noComments(c)) ? N(2) : N(1, { got: String(r.check) })),
      nudges: ['No encuentro buscar. Escríbela fuera de main: fn buscar(lista: &[&str], i: usize) -> String { ... }', 'Da "{got}". Tiene que dar "Kira|Nadie". Some(n) => n.to_string(), None => String::from("Nadie")', 'Usa match lista.get(i) { Some(n) => ..., None => ... }'],
    },
  }),
  L({
    id: 'enums', title: 'enum y match', tag: 'enum match',
    learn: ['Un `enum` es un tipo con opciones cerradas: `enum Arma { Espada, Arco }`.', '`match` decide qué hacer con cada opción, y Rust te obliga a cubrirlas todas. Si añades una opción nueva, el compilador te enseña cada match que se te olvidó.'],
    starter: 'enum Arma {\n    Espada,\n    Arco,\n}\n\nfn dano(a: Arma) -> i32 {\n    match a {\n        Arma::Espada => 5,\n        Arma::Arco => 3,\n    }\n}\n\nfn main() {\n    println!("{}", dano(Arma::Espada));\n}\n',
    breakIt: {
      goal: 'Rómpelo: añade Hacha, dentro del enum Arma (sin tocar el match)',
      pass: (r) => kind(r) === 'non-exhaustive',
      win: 'Arma::Hacha no está en el match. rustc no te deja dejar casos sin pensar.',
    },
    fixIt: {
      goal: 'Deja Hacha en el enum y añade su rama al match: hace 7 de daño. Lo comprobaré yo con dano(Arma::Hacha).',
      check: 'print!("{}", dano(Arma::Hacha))',
      pass: (r) => ok(r) && r.check === '7',
      win: 'Todos los casos cubiertos, comprobado por el compilador. Menos bugs por olvido.',
      nudge: (r) => (r.checkError ? N(0) : ok(r) ? N(1, { got: String(r.check) }) : null),
      nudges: ['No encuentro Arma::Hacha. Ponlo en el enum: Hacha, y en el match: Arma::Hacha => 7,', 'dano(Arma::Hacha) da {got}. Tiene que dar 7.'],
    },
  }),
  L({
    id: 'result', title: 'Result y ?', tag: 'Ok Err ?',
    learn: ['Lo que puede fallar devuelve `Result`: `Ok(valor)` o `Err(error)`. `"21".parse::<i32>()` da `Ok(21)`; `"hola".parse::<i32>()` da un Err.', 'Dentro de una función que devuelve Result, `?` hace "si es Err, devuélvelo ya; si es Ok, sigue con el valor". Mucho más limpio que unwrap.'],
    starter: 'use std::num::ParseIntError;\n\nfn doble(t: &str) -> Result<i32, ParseIntError> {\n    let n: i32 = t.parse()?;\n    Ok(n * 2)\n}\n\nfn main() {\n    let n = doble("21").unwrap();\n    println!("{}", n);\n}\n',
    breakIt: {
      goal: 'Rómpelo: cambia doble("21") por doble("veinte")',
      pass: (r) => kind(r) === 'unwrap-err',
      win: '"veinte" no es un número: parse da Err, y unwrap() lo convierte en panic.',
    },
    fixIt: {
      goal: 'Escribe fn suma(a: &str, b: &str) -> Result<i32, ParseIntError> que convierta los dos textos con ? y devuelva su suma. La comprobaré con "2"+"3" y con "x"+"1".',
      check: 'print!("{:?}|{}", suma("2", "3"), suma("x", "1").is_err())',
      pass: (r, c) => ok(r) && r.check === 'Ok(5)|true' && /\?\s*[;)+]/.test(noComments(c)),
      win: 'Errores que se pasan hacia arriba con un solo carácter. Así se escribe Rust de verdad.',
      nudge: (r, c) => (r.checkError ? N(0) : !ok(r) ? null : !/\?\s*[;)+]/.test(noComments(c)) ? N(2) : N(1, { got: String(r.check) })),
      nudges: ['No encuentro suma. Escríbela fuera de main: fn suma(a: &str, b: &str) -> Result<i32, ParseIntError> { ... }', 'Da "{got}". Tiene que dar "Ok(5)|true".', 'Usa ?: let x: i32 = a.parse()?; y al final Ok(x + y)'],
    },
  }),
  L({
    id: 'traits', title: 'Traits', tag: 'trait impl',
    learn: ['Un `trait` es una lista de cosas que un tipo sabe hacer: `trait Saluda { fn saluda(&self) -> String; }`.', 'Con `impl Saluda for Heroe { ... }` prometes que Heroe sabe saludar, y tienes que escribir todas las funciones del trait.'],
    starter: 'trait Saluda {\n    fn saluda(&self) -> String;\n}\n\nstruct Heroe;\n\nimpl Saluda for Heroe {\n    fn saluda(&self) -> String {\n        String::from("Soy Boomy")\n    }\n}\n\nfn main() {\n    println!("{}", Heroe.saluda());\n}\n',
    breakIt: {
      goal: 'Rómpelo: borra la función saluda de dentro del impl (deja impl Saluda for Heroe {})',
      pass: (r) => kind(r) === 'trait-missing',
      win: 'Prometiste que Heroe sabía saludar y no escribiste cómo. rustc te pilla la promesa rota.',
    },
    fixIt: {
      goal: 'Arréglalo y crea struct Dragon; con su impl Saluda que devuelva GRRR. Lo comprobaré yo con Dragon.saluda().',
      check: 'print!("{}", Dragon.saluda())',
      pass: (r) => ok(r) && r.check === 'GRRR',
      win: 'Dos tipos, un mismo trait. Así se comparte comportamiento en Rust, sin herencia.',
      nudge: (r) => (r.checkError ? N(0) : ok(r) ? N(1, { got: String(r.check) }) : null),
      nudges: ['No encuentro Dragon con saluda. Escribe struct Dragon; y impl Saluda for Dragon { fn saluda(&self) -> String { ... } }', 'Dragon.saluda() da "{got}". Tiene que dar GRRR.'],
    },
  }),
  L({
    id: 'proyecto', title: 'Proyecto: el inventario', tag: 'todo junto', final: true,
    learn: ['Proyecto final: un `struct Objeto { nombre: String, precio: u32 }` y un Vec con tu inventario. `mas_caro` devuelve una referencia, y como recibe dos, necesita un lifetime `\'a`: le dice a rustc que lo devuelto vive tanto como lo que entra.', 'Tu trabajo: `fn total(lista: &[Objeto]) -> u32` que sume los precios con un iterador: `lista.iter().map(|o| o.precio).sum()`. Con la lista vacía tiene que dar 0.'],
    starter: 'struct Objeto {\n    nombre: String,\n    precio: u32,\n}\n\nfn mas_caro<\'a>(a: &\'a Objeto, b: &\'a Objeto) -> &\'a Objeto {\n    if a.precio > b.precio { a } else { b }\n}\n\nfn main() {\n    let inventario = vec![\n        Objeto { nombre: String::from("Espada"), precio: 50 },\n        Objeto { nombre: String::from("Escudo"), precio: 30 },\n    ];\n    let top = mas_caro(&inventario[0], &inventario[1]);\n    println!("{}: {}", top.nombre, top.precio);\n}\n',
    breakIt: {
      goal: 'Rómpelo: borra el <\'a> y los tres \'a de mas_caro (deja fn mas_caro(a: &Objeto, b: &Objeto) -> &Objeto)',
      pass: (r) => kind(r) === 'lifetime',
      win: 'rustc no sabe si lo devuelto sale de a o de b, así que no puede garantizar que siga vivo. Los lifetimes se lo dicen.',
    },
    fixIt: {
      goal: 'Deja los lifetimes y escribe fn total(lista: &[Objeto]) -> u32 con .iter(). La comprobaré yo con varias listas.',
      check: 'let kb_l = vec![Objeto { nombre: String::from("a"), precio: 5 }, Objeto { nombre: String::from("b"), precio: 7 }, Objeto { nombre: String::from("c"), precio: 9 }]; let kb_v: Vec<Objeto> = Vec::new(); print!("{} {} {}", total(&kb_l), total(&kb_l[..1]), total(&kb_v))',
      pass: (r, c) => ok(r) && r.check === '21 5 0' && /\.iter\s*\(/.test(noComments(c)),
      win: 'Structs, préstamos, lifetimes e iteradores, juntos. Ya sabes Rust del que compila a la primera (o casi).',
      nudge: (r, c) => (r.checkError ? N(0) : !ok(r) ? null : !/\.iter\s*\(/.test(noComments(c)) ? N(2) : N(1, { got: String(r.check) })),
      nudges: ['No encuentro total. Escríbela fuera de main: fn total(lista: &[Objeto]) -> u32 { ... }', 'Para (5, 7, 9), (5) y una lista vacía da "{got}". Tiene que dar "21 5 0".', 'Usa un iterador: lista.iter().map(|o| o.precio).sum()'],
    },
  }),
].map((l, i) => ({ ...l, n: i + 1 }));

export interface LevelText {
  title: string;
  tag: string;
  learn: string[];
  breakGoal: string;
  breakWin: string;
  fixGoal: string;
  fixWin: string;
  breakNudges?: string[];
  fixNudges?: string[];
}
export type LevelsPack = Record<string, LevelText>;

export function textOf(l: Level): LevelText {
  return {
    title: l.title, tag: l.tag, learn: l.learn,
    breakGoal: l.breakIt.goal, breakWin: l.breakIt.win, fixGoal: l.fixIt.goal, fixWin: l.fixIt.win,
    ...(l.breakIt.nudges ? { breakNudges: l.breakIt.nudges } : {}),
    ...(l.fixIt.nudges ? { fixNudges: l.fixIt.nudges } : {}),
  };
}

export function localizeLevels(pack: LevelsPack | null, code: Record<string, string>): Level[] {
  setCodeMap(code);
  return LEVELS.map((l) => {
    const t = pack?.[l.id] ?? textOf(l);
    const st = (s: Stage, goal: string, win: string, nudges?: string[]): Stage => ({
      ...s, goal, win, check: s.check && tok(s.check), nudges: nudges ?? s.nudges,
    });
    return {
      ...l, title: t.title, tag: t.tag, learn: t.learn, starter: tok(l.starter),
      breakIt: st(l.breakIt, t.breakGoal, t.breakWin, t.breakNudges),
      fixIt: st(l.fixIt, t.fixGoal, t.fixWin, t.fixNudges),
    };
  });
}

export function nudgeText(st: Stage, n: Nudge): string | null {
  if (!n) return null;
  const s = st.nudges?.[n.i];
  return s ? s.replace(/\{(\w+)\}/g, (m, k: string) => (n.v && k in n.v ? String(n.v[k]) : m)) : null;
}
