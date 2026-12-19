import type { CoverageStatus, ShareKind } from './types';

export const STATUS_LABELS: Record<CoverageStatus, { title: string; description: string }> = {
  'in-pathway': { title: 'Dans le parcours de soins', description: 'Remboursement normal.' },
  'direct-access': {
    title: 'Accès direct autorisé',
    description:
      'Pas besoin de passer par votre médecin traitant pour ce motif : remboursement normal.',
  },
  'out-of-pathway': {
    title: 'Hors parcours de soins',
    description: 'Remboursement réduit : la Sécu applique une pénalité.',
  },
  child: {
    title: 'Remboursement normal',
    description: 'Avant 16 ans, pas de pénalité, même sans médecin traitant.',
  },
  'no-pathway': {
    title: 'Consultation directe',
    description: 'Pas besoin de passer par votre médecin traitant : remboursement normal.',
  },
  prescription: {
    title: 'Sur ordonnance',
    description: 'Remboursé avec une prescription médicale.',
  },
  'no-prescription': { title: 'Sans ordonnance', description: 'Pas remboursé en général.' },
};

export const SHARE_LABELS: Record<ShareKind, string> = {
  reimbursed: 'Remboursé par la Sécu',
  copayment:
    'Ticket modérateur, la part de la base non remboursée : souvent prise en charge par la mutuelle',
  'out-of-pathway-penalty': 'Pénalité hors parcours : en général pas couverte par la mutuelle',
  'flat-contribution': 'Participation forfaitaire : jamais remboursée',
  deductible: 'Franchise médicale : jamais remboursée',
  'extra-fee': "Dépassement d'honoraires",
};
