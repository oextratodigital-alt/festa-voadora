const TEMAS = ['ceu', 'mar', 'espaco', 'dino'], CAMPOS = ['nome', 'idade', 'data', 'hora', 'local', 'end', 'fone', 'msg', 'premio'], MAX = [20, 2, 10, 5, 60, 120, 20, 160, 60];
export function decodifica(c) {
  try {
    const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))));
    if (!Array.isArray(a) || a.length != 10 || a.some(x => typeof x != 'string')) return null;
    return { tema: a[0], ...Object.fromEntries(CAMPOS.map((k, i) => [k, a[i + 1]])) };
  } catch { return null; }
}
export function valida(c) {
  if (typeof c != 'string' || c.length > 3000 || !/^[\w-]+$/.test(c)) return false;
  const o = decodifica(c);
  return !!o && TEMAS.includes(o.tema) && !!o.nome.trim() && CAMPOS.every((k, i) => o[k].length <= MAX[i]) && /^\d{4}-\d\d-\d\d$/.test(o.data) && /^\d\d:\d\d$/.test(o.hora);
}
const plano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
// quantas letras mudaram entre dois nomes; acento e maiúscula não contam
export function distancia(a, b) {
  a = plano(a); b = plano(b);
  let l = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] != b[j - 1])); l = n; }
  return l[b.length];
}
