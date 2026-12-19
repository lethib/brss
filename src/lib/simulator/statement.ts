import type { ShareKind, SimulationResult } from './types';

export interface StatementLine {
  label: string;
  amount: number;
}

export interface Statement {
  price: number;
  reimbursed: number;
  remaining: number;
  remainingDetails: StatementLine[];
}

const REMAINING_LABELS: Record<Exclude<ShareKind, 'reimbursed'>, string> = {
  copayment: 'ticket modérateur',
  'out-of-pathway-penalty': 'pénalité hors parcours',
  'flat-contribution': 'participation forfaitaire',
  deductible: 'franchise médicale',
  'extra-fee': "dépassement d'honoraires",
};

export function buildStatement(result: SimulationResult): Statement | undefined {
  if (!result.pricing) return undefined;
  const { price, shares } = result.pricing;

  const remainingDetails = shares
    .filter((share) => share.kind !== 'reimbursed')
    .map((share) => ({
      label: REMAINING_LABELS[share.kind as Exclude<ShareKind, 'reimbursed'>],
      amount: share.amount,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    price,
    reimbursed: result.reimbursed,
    remaining: Math.max(0, price - result.reimbursed),
    remainingDetails,
  };
}
