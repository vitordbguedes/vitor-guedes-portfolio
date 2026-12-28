// @ts-check
/** Estatística robusta: mediana no lugar de média, para uma semana ruim não mudar a régua. */

/** @param {number[]} v */
export function mediana(v) {
  if (!v.length) return NaN;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Quantil com interpolação linear sobre um vetor já ordenado.
 * @param {ArrayLike<number>} s
 * @param {number} q
 */
export function quantil(s, q) {
  if (!s.length) return NaN;
  const p = (s.length - 1) * Math.min(1, Math.max(0, q));
  const i = Math.floor(p);
  return i + 1 < s.length ? s[i] + (p - i) * (s[i + 1] - s[i]) : s[i];
}

/**
 * Desvio estimado pela mediana da variação entre semanas vizinhas (amplitude móvel).
 * Mede o vaivém normal sem confundir tendência com ruído. 0,954 é a constante de Shewhart
 * para a mediana de amplitudes de dois pontos.
 * @param {number[]} v
 */
export function desvioPelaAmplitude(v) {
  const r = [];
  for (let i = 1; i < v.length; i++) r.push(Math.abs(v[i] - v[i - 1]));
  return r.length ? mediana(r) / 0.954 : 0;
}

/**
 * Desvio pela mediana das distâncias até a mediana (MAD). Enxerga ondas lentas que a
 * amplitude entre vizinhas deixa passar.
 * @param {number[]} v
 */
export function desvioPelaMediana(v) {
  const m = mediana(v);
  return 1.4826 * mediana(v.map((x) => Math.abs(x - m)));
}

/**
 * Desvio de referência: o maior dos dois, para a faixa não nascer estreita demais.
 * @param {number[]} v
 */
export const desvioRobusto = (v) => Math.max(desvioPelaAmplitude(v), desvioPelaMediana(v));

/**
 * Inclinação de Theil-Sen: a mediana das inclinações entre todos os pares de semanas.
 * @param {number[]} x
 * @param {number[]} y
 */
export function inclinacao(x, y) {
  const s = [];
  for (let i = 0; i < x.length; i++)
    for (let j = i + 1; j < x.length; j++) if (x[j] !== x[i]) s.push((y[j] - y[i]) / (x[j] - x[i]));
  return s.length ? mediana(s) : 0;
}

/** @param {number[]} v */
export const soma = (v) => v.reduce((a, b) => a + b, 0);

/**
 * Razão de verossimilhança de Poisson: quanto os casos observados desmentem os esperados.
 * É a conta da estatística de varredura usada em vigilância de surtos.
 * @param {number} casos
 * @param {number} esperados
 */
export function verossimilhanca(casos, esperados) {
  const b = Math.max(esperados, 0.5);
  return casos > 0 ? casos * Math.log(casos / b) + b - casos : b;
}
