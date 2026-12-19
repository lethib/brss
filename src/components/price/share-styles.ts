import type { ShareKind } from '$lib/simulator';

export const SHARE_STYLES: Record<ShareKind, string> = {
  reimbursed: 'bg-ink text-paper',
  copayment: 'bg-sky text-ink',
  'out-of-pathway-penalty': 'bg-pink text-white',
  'flat-contribution': 'bg-pink-soft text-ink',
  deductible: 'bg-pink-soft text-ink',
  'extra-fee': 'bg-amber text-ink',
};
