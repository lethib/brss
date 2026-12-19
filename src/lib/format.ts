const NARROW_NO_BREAK_SPACE = /\u202f/g;
const NO_BREAK_SPACE = '\u00a0';

export function formatEuro(value: number): string {
  const cents = Math.round(value * 100);
  const fractionDigits = cents % 100 === 0 ? 0 : 2;
  const formatted = (cents / 100).toLocaleString('fr-FR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return `${formatted.replace(NARROW_NO_BREAK_SPACE, NO_BREAK_SPACE)}${NO_BREAK_SPACE}€`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}${NO_BREAK_SPACE}%`;
}

export function formatAmount(value: number | string): string {
  return typeof value === 'number' ? formatEuro(value) : value;
}

export function formatRate(value: number | string): string {
  return typeof value === 'number' ? formatPercent(value) : value;
}

export function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}
