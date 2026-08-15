/**
 * Máscaras de input aplicadas caractere-a-caractere, sempre a partir do valor
 * "cru" (apenas dígitos) — assim funcionam tanto para digitação quanto para
 * colar um valor já formatado.
 */

/** @param {string} value @returns {string} dígitos apenas */
export function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

/** (99) 99999-9999 ou (99) 9999-9999, conforme a quantidade de dígitos digitados. */
export function maskPhone(value) {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 2) return d.replace(/^(\d*)/, '($1');
  if (d.length <= 6) return d.replace(/^(\d{2})(\d*)/, '($1) $2');
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d*)/, '($1) $2-$3');
  return d.replace(/^(\d{2})(\d{5})(\d*)/, '($1) $2-$3');
}

/** 99.999.999/9999-99 */
export function maskCNPJ(value) {
  const d = onlyDigits(value).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

/** 99999-999 */
export function maskCEP(value) {
  const d = onlyDigits(value).slice(0, 8);
  return d.replace(/^(\d{5})(\d)/, '$1-$2');
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}
