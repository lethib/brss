export const COLUMNS = {
  label: 'Soin',
  reimbursed: 'Remboursé par la Sécu',
  base: 'Base de remboursement',
  rate: 'Taux',
} as const;

export const COLUMN_COUNT = Object.keys(COLUMNS).length;
