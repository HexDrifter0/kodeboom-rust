// Broken / fixed / wrong solutions per level (Spanish source), shared by the level and locale tests.
import { LEVELS } from '../src/levels';

const S = (id: string) => LEVELS.find((l) => l.id === id)!.starter;
const sub = (id: string, a: string, b: string) => { const s = S(id); if (!s.includes(a)) throw new Error(`${id}: ${a}`); return s.replace(a, b); };
const above = (id: string, fn: string) => sub(id, 'fn main()', `${fn}\n\nfn main()`);

export const CASES: Record<string, { broken: string; fixed: string; wrong?: string }> = {
  hola: { broken: sub('hola', 'println!(', 'println('), fixed: sub('hola', 'Hola, mundo', 'Hola, Kodeboom'), wrong: sub('hola', 'Hola, mundo', 'Hola Kodeboom') },
  variables: {
    broken: sub('variables', 'let mut oro', 'let oro'),
    fixed: sub('variables', 'println!("Vidas: {}", vidas);', 'println!("Vidas: {}, oro: {}", vidas, oro);'),
    wrong: sub('variables', 'println!("Vidas: {}", vidas);', 'println!("Vidas: {}, oro: 15", vidas);'),
  },
  tipos: {
    broken: sub('tipos', 'i32 = 3;', 'i32 = "tres";'),
    fixed: sub('tipos', 'println!("{} tiene {} vidas", nombre, vidas);', 'println!("{} tiene {} letras", nombre, nombre.len());\n    let _ = vidas;'),
    wrong: sub('tipos', 'println!("{} tiene {} vidas", nombre, vidas);', 'println!("{} tiene 5 letras", nombre);\n    let _ = vidas;'),
  },
  decisiones: {
    broken: S('decisiones').replace(/\}\n$/, ''),
    fixed: sub('decisiones', '    } else {', '    } else if vidas == 1 {\n        println!("Ultima vida");\n    } else {'),
    wrong: S('decisiones'),
  },
  vectores: {
    broken: sub('vectores', '0..3', '0..=3'),
    fixed: sub('vectores', '    for i in 0..3 {\n        println!("{}", notas[i]);\n    }', '    let mut total = 0;\n    for n in &notas {\n        total += n;\n    }\n    println!("Total: {}", total);'),
    wrong: sub('vectores', '    for i in 0..3 {\n        println!("{}", notas[i]);\n    }', '    let mut total = 0;\n    for n in &notas {\n        total = *n;\n    }\n    println!("Total: {}", total);'),
  },
  funciones: {
    broken: sub('funciones', 'doble(21)', 'doble(21, 2)'),
    fixed: above('funciones', 'fn triple(x: i32) -> i32 {\n    x * 3\n}'),
    wrong: above('funciones', 'fn triple(x: i32) -> i32 {\n    x + 3\n}'),
  },
  ownership: {
    broken: sub('ownership', 'arma.clone()', 'arma'),
    fixed: above('ownership', 'fn grita(s: &str) -> String {\n    s.to_uppercase() + "!"\n}'),
    wrong: above('ownership', 'fn grita(s: String) -> String {\n    s.to_uppercase() + "!"\n}'),
  },
  prestamos: {
    broken: sub('prestamos', '    equipo.push(String::from("Kira"));\n    let primero = &equipo[0];\n', '    let primero = &equipo[0];\n    equipo.push(String::from("Kira"));\n'),
    fixed: sub('prestamos', '*vida += 1;', '*vida += 5;'),
    wrong: sub('prestamos', '*vida += 1;', '*vida = 5;'),
  },
  option: {
    broken: sub('option', 'get(1)', 'get(5)'),
    fixed: above('option', 'fn buscar(lista: &[&str], i: usize) -> String {\n    match lista.get(i) {\n        Some(n) => n.to_string(),\n        None => String::from("Nadie"),\n    }\n}'),
    wrong: above('option', 'fn buscar(lista: &[&str], i: usize) -> String {\n    lista[i].to_string()\n}'),
  },
  enums: {
    broken: sub('enums', '    Arco,\n}', '    Arco,\n    Hacha,\n}'),
    fixed: sub('enums', '    Arco,\n}', '    Arco,\n    Hacha,\n}').replace('        Arma::Arco => 3,\n', '        Arma::Arco => 3,\n        Arma::Hacha => 7,\n'),
    wrong: sub('enums', '    Arco,\n}', '    Arco,\n    Hacha,\n}').replace('        Arma::Arco => 3,\n', '        Arma::Arco => 3,\n        Arma::Hacha => 5,\n'),
  },
  result: {
    broken: sub('result', 'doble("21")', 'doble("veinte")'),
    fixed: above('result', 'fn suma(a: &str, b: &str) -> Result<i32, ParseIntError> {\n    let x: i32 = a.parse()?;\n    let y: i32 = b.parse()?;\n    Ok(x + y)\n}'),
    wrong: above('result', 'fn suma(a: &str, b: &str) -> Result<i32, ParseIntError> {\n    let x: i32 = a.parse().unwrap();\n    let y: i32 = b.parse().unwrap();\n    Ok(x + y)\n}'),
  },
  traits: {
    broken: sub('traits', '    fn saluda(&self) -> String {\n        String::from("Soy Boomy")\n    }\n', ''),
    fixed: above('traits', 'struct Dragon;\n\nimpl Saluda for Dragon {\n    fn saluda(&self) -> String {\n        String::from("GRRR")\n    }\n}'),
    wrong: above('traits', 'struct Dragon;\n\nimpl Saluda for Dragon {\n    fn saluda(&self) -> String {\n        String::from("grrr")\n    }\n}'),
  },
  proyecto: {
    broken: sub('proyecto', "fn mas_caro<'a>(a: &'a Objeto, b: &'a Objeto) -> &'a Objeto", 'fn mas_caro(a: &Objeto, b: &Objeto) -> &Objeto'),
    fixed: above('proyecto', 'fn total(lista: &[Objeto]) -> u32 {\n    lista.iter().map(|o| o.precio).sum()\n}'),
    wrong: above('proyecto', 'fn total(lista: &[Objeto]) -> u32 {\n    lista.iter().map(|o| o.precio).max().unwrap_or(0)\n}'),
  },
};
