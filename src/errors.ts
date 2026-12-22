// Friendly "colega" error engine for Rust: maps real rustc errors (borrow checker included) and panics to a friendly line + hint.
// The real error is always shown too (small), so people learn to read it.

export interface RawError {
  name: string;
  message: string;
  line?: number;
}

export interface FriendlyError {
  kind: string;
  title: string;
  hint: string;
  real: string;
  line?: number;
}

type M = RegExpMatchArray | null;
interface Rule {
  kind: string;
  test: (e: RawError) => RegExpMatchArray | boolean | null;
  vars?: (m: M, e: RawError) => Record<string, string>;
}

export interface ErrText {
  title: string;
  hint: string;
  [variant: string]: string;
}
export type ErrPack = Record<string, ErrText>;

// Spanish is the source. Other languages come in through setErrorPack().
export const ES_ERRORS: ErrPack = {
  timeout: { title: 'Tu programa no termina nunca. Lo han cortado a los 20 segundos.', hint: 'Un bucle infinito. Mira la condición del while o del loop: ¿hay un break que llegue algún día?' },
  output: { title: 'Tu programa escupe texto sin parar. Han cortado la manguera.', hint: 'Seguramente un bucle infinito con un println! dentro.' },
  server: { title: 'El compilador (Compiler Explorer) no contesta ahora mismo. No es culpa de tu código.', hint: 'Espera unos segundos y dale otra vez. Si sigue igual, revisa tu conexión.' },
  'too-long': { title: 'Ese código es larguísimo. Aquí el máximo son 20.000 caracteres.', hint: 'Quita lo que no uses. Para aprender, programas cortos.' },
  'missing-main': { title: 'No hay fn main(). Todo programa en Rust empieza ahí.', hint: 'Mira si lo has escrito bien: main, en minúsculas.' },
  'macro-bang': { title: '{name} es una macro, no una función: lleva ! detrás.', hint: 'Se escribe {name}!(...). La ! avisa de que es una macro (genera código por ti).' },
  'unclosed-string': { title: 'Te has dejado unas comillas abiertas. Un texto empieza con " y acaba con ".', hint: 'Busca el texto de esa línea y cierra las comillas.' },
  'unclosed-delim': { title: 'Queda una llave, corchete o paréntesis sin cerrar.', hint: 'Cada { necesita su }. rustc te marca dónde se abrió el que falta.' },
  'missing-semicolon': { title: 'Falta un punto y coma.', hint: 'En Rust cada instrucción acaba en ;. Ojo: la última línea de una función sin ; es lo que devuelve.' },
  syntax: { title: 'rustc no entiende cómo está escrita esa línea.', hint: 'Suele sobrar o faltar algo: un paréntesis, una coma, un =>. El mensaje de abajo dice qué esperaba.' },
  'undefined-var': { title: 'Estás usando {name}, pero no existe aquí (o no lo has escrito igual).', hint: 'Declárala antes con let {name} = ...; Las mayúsculas cuentan, y una variable creada dentro de unas { } muere al cerrarlas.' },
  'undefined-fn': { title: 'No hay ninguna función que se llame {name}.', hint: 'Mira cómo se escribe, letra a letra, o escríbela tú: fn {name}(...) { ... }' },
  immutable: { title: '{name} no se puede cambiar: en Rust las variables son fijas por defecto.', hint: 'Si tiene que cambiar, dilo al crearla: let mut {name} = ...;' },
  'borrow-immutable': { title: 'Quieres cambiar {name}, pero no es mut.', hint: 'Para prestarla con &mut, tiene que ser let mut {name}.' },
  mismatched: { title: 'Tipos que no encajan: rustc esperaba una cosa y le das otra.', hint: 'Mira la línea marcada: "expected" es lo que pide, "found" lo que le has dado. Un número va sin comillas; un texto, con ellas.' },
  'wrong-args': { title: 'Le pasas a la función un número de valores que no es el que pide.', hint: 'Mira cuántos parámetros tiene la función y pásale exactamente esos, en orden.' },
  moved: { title: '{name} ya no es tuyo: se lo has dado a otra variable (move).', hint: 'Un String solo tiene un dueño. Al hacer let b = a; el dueño pasa a ser b y a queda vacía. Si quieres dos, usa a.clone(); si solo quieres mirar, presta con &a.' },
  'borrow-conflict': { title: 'Choque con el borrow checker: {name} está prestado para leer y a la vez intentas cambiarlo.', hint: 'Mientras alguien mira algo con &, nadie lo puede cambiar. Termina de usar el préstamo antes de modificarlo (cambia el orden de las líneas).' },
  'double-mut': { title: '{name} se presta para cambiar dos veces a la vez.', hint: 'Solo puede haber un &mut a la vez. Usa el primero y luego crea el segundo.' },
  'non-exhaustive': { title: 'El match no cubre todos los casos: falta {what}.', hint: 'Rust obliga a decidir qué pasa en cada caso. Añade una rama para {what} (o _ => ... para el resto).' },
  'question-mark': { title: 'Usas ? en una función que no devuelve Result ni Option.', hint: '? significa "si falla, devuelve el error". Para eso la función tiene que poder devolverlo: -> Result<..., ...>.' },
  'trait-missing': { title: 'El trait pide una función que no has escrito: {name}.', hint: 'Si haces impl Trait for Tipo, tienes que escribir todas sus funciones. Te falta fn {name}.' },
  lifetime: { title: 'Falta un lifetime: rustc no sabe de dónde sale la referencia que devuelves.', hint: 'Si recibes dos referencias y devuelves una, di que viven lo mismo: fn f<\'a>(x: &\'a T, y: &\'a T) -> &\'a T.' },
  'no-method': { title: '{cls} no tiene ningún método {name}.', hint: 'Mira cómo se escribe, o si ese método es de otro tipo. Si es tuyo, va dentro de un impl.' },
  'no-field': { title: 'Ese struct no tiene ningún campo {name}.', hint: 'Mira cómo se llama el campo en la definición del struct, letra a letra.' },
  'not-display': { title: 'println! no sabe imprimir eso con {}.', hint: 'Para structs, Vec u Option usa {:?} (y #[derive(Debug)] en tu struct).' },
  'compile-other': { title: 'rustc no deja compilar esto: "{msg}".', hint: 'Lee el mensaje de abajo: rustc suele decir el problema y hasta cómo arreglarlo (busca "help:").' },
  'index-oob': { title: 'Te has salido del Vec: tiene {len} y pides la posición {idx}.', hint: 'Un Vec de N elementos va de 0 a N-1. Usa v.len(), o v.get(i), que devuelve None en vez de petar.' },
  'unwrap-none': { title: 'unwrap() sobre un None: esperabas algo y no había nada.', hint: 'unwrap() peta si no hay valor. Usa match o if let Some(x) = ... para decidir qué hacer cuando es None.' },
  'unwrap-err': { title: 'unwrap() sobre un Err: la operación falló y tú diste por hecho que no.', hint: 'Usa match (Ok / Err), o ? dentro de una función que devuelva Result.' },
  overflow: { title: 'El número se ha salido de lo que cabe en su tipo ({what}).', hint: 'Un i32 llega hasta 2147483647 y un u32 no baja de 0. Usa un tipo más grande o checked_add.' },
  'div-zero': { title: 'División entre cero. Ni Rust ni nadie sabe hacer eso.', hint: 'Comprueba que el divisor no sea 0 antes de dividir.' },
  'stack-overflow': { title: 'Stack overflow: una función se llama a sí misma sin parar.', hint: 'Una función recursiva necesita un caso base que pare: if n == 0 { return ... }' },
  panic: { title: 'Tu programa ha hecho panic: "{msg}".', hint: 'Un panic es Rust parando el programa a propósito antes de hacer algo peligroso. Lee la línea marcada.' },
  exception: { title: 'Tu programa ha petado en marcha: "{msg}".', hint: 'Lee la línea marcada y la de antes.' },
  unknown: { title: 'Algo raro ha pasado y ni yo sé muy bien qué. Pasa hasta en las mejores familias.', hint: 'Deshaz lo último que cambiaste y prueba otra vez.' },
};

let TEXT: ErrPack = ES_ERRORS;
export function setErrorPack(p: ErrPack): void {
  TEXT = p;
}
const fillT = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (x, k: string) => v[k] ?? x);
const g1 = (k: string) => (m: M) => ({ [k]: m?.[1] ?? '' });
const rt = (re: RegExp) => (e: RawError) => (e.name === 'Exception' ? e.message.match(re) : null);
const comp = (re: RegExp) => (e: RawError) => (e.name === 'CompileError' ? e.message.match(re) : null);

export const RULES: Rule[] = [
  { kind: 'timeout', test: (e) => e.name === 'Timeout' },
  { kind: 'output', test: (e) => e.name === 'Output' },
  { kind: 'server', test: (e) => e.name === 'Server' },
  { kind: 'too-long', test: comp(/^kodeboom: code too long/) },
  { kind: 'missing-main', test: comp(/^E0601: `main` function not found/) },
  { kind: 'macro-bang', test: comp(/^E0423: (?:expected function, found macro|cannot find function) `(\w+)`/), vars: g1('name') },
  { kind: 'unclosed-string', test: comp(/unterminated double quote string/) },
  { kind: 'unclosed-delim', test: comp(/unclosed delimiter|mismatched closing delimiter|unexpected closing delimiter/) },
  { kind: 'missing-semicolon', test: comp(/^expected `;`|^expected one of `\.`, `;`/) },
  { kind: 'undefined-var', test: comp(/^E0425: cannot find value `(\w+)` in this scope/), vars: g1('name') },
  { kind: 'undefined-fn', test: comp(/^E0425: cannot find function `(\w+)` in this scope/), vars: g1('name') },
  { kind: 'immutable', test: comp(/^E0384: cannot (?:assign twice to immutable variable|assign to immutable argument) `(\w+)`/), vars: g1('name') },
  { kind: 'borrow-immutable', test: comp(/^E0596: cannot borrow `\*?(\w+)[^`]*` as mutable/), vars: g1('name') },
  { kind: 'mismatched', test: comp(/^E0308: mismatched types/) },
  { kind: 'wrong-args', test: comp(/^E0061: this (?:function|method) takes \d+ arguments? but \d+ arguments? (?:was|were) supplied/) },
  { kind: 'moved', test: comp(/^E0382: (?:borrow|use) of (?:partially )?moved value: `(\w+)[^`]*`/), vars: g1('name') },
  { kind: 'borrow-conflict', test: comp(/^E0502: cannot borrow `\*?(\w+)[^`]*` as (?:im)?mutable because it is also borrowed/), vars: g1('name') },
  { kind: 'double-mut', test: comp(/^E0499: cannot borrow `\*?(\w+)[^`]*` as mutable more than once/), vars: g1('name') },
  { kind: 'non-exhaustive', test: comp(/^E0004: non-exhaustive patterns: (.+?) not covered/), vars: (m) => ({ what: (m?.[1] ?? '').replace(/`/g, '') }) },
  { kind: 'question-mark', test: comp(/^E0277: the `\?` operator can only be used/) },
  { kind: 'trait-missing', test: comp(/^E0046: not all trait items implemented, missing: `(\w+)`/), vars: g1('name') },
  { kind: 'lifetime', test: comp(/^E0106: missing lifetime specifier/) },
  { kind: 'no-method', test: comp(/^E0599: no method named `(\w+)` found for (?:\w+ )*`([^`]+)`/), vars: (m) => ({ name: m?.[1] ?? '', cls: m?.[2] ?? '' }) },
  { kind: 'no-field', test: comp(/^E0609: no field `(\w+)`/), vars: g1('name') },
  { kind: 'not-display', test: comp(/^E0277: `[^`]+` doesn't implement `std::fmt::Display`/) },
  { kind: 'syntax', test: comp(/^expected |^unexpected token|^E0765|^E0764/) },
  { kind: 'index-oob', test: rt(/^panic: index out of bounds: the len is (\d+) but the index is (\d+)/), vars: (m) => ({ len: m?.[1] ?? '', idx: m?.[2] ?? '' }) },
  { kind: 'unwrap-none', test: rt(/^panic: called `Option::unwrap\(\)` on a `None` value/) },
  { kind: 'unwrap-err', test: rt(/^panic: called `Result::unwrap\(\)` on an `Err` value/) },
  { kind: 'overflow', test: rt(/^panic: attempt to (\w+) with overflow/), vars: g1('what') },
  { kind: 'div-zero', test: rt(/^panic: attempt to (?:divide|calculate the remainder) .*zero/) },
  { kind: 'stack-overflow', test: rt(/^stack overflow/) },
  { kind: 'panic', test: rt(/^panic: (.*)$/s), vars: (m) => ({ msg: (m?.[1] ?? '').split('\n')[0] }) },
  { kind: 'compile-other', test: comp(/^(.*)$/s), vars: (m) => ({ msg: (m?.[1] ?? '').split('\n')[0] }) },
  { kind: 'exception', test: (e) => (e.name === 'Exception' ? e.message.match(/^(.*)$/s) : null), vars: (m) => ({ msg: (m?.[1] ?? '').split('\n')[0] }) },
];

export function friendly(e: RawError): FriendlyError {
  const real = e.name === 'Timeout' ? 'timeout' : e.message || e.name;
  for (const r of RULES) {
    const res = r.test(e);
    if (res) {
      const mm = typeof res === 'object' ? res : null;
      const v = r.vars?.(mm, e) ?? {};
      const t = TEXT[r.kind] ?? ES_ERRORS[r.kind];
      return { kind: r.kind, title: fillT(t.title, v), hint: fillT(t.hint, v), real, line: e.line };
    }
  }
  const u = TEXT.unknown ?? ES_ERRORS.unknown;
  return { kind: 'unknown', title: u.title, hint: u.hint, real, line: e.line };
}
