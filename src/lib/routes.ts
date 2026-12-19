export interface Page {
  path: string;
  label: string;
  shortLabel?: string;
  question: string;
  summary: string;
}

export const PAGES = {
  simulator: {
    path: 'simulateur',
    label: 'Simulateur',
    question: 'Combien vais-je être remboursé ?',
    summary:
      'Répondez à quelques questions sur votre rendez-vous : le simulateur calcule ce que la Sécu vous rembourse et ce qui reste à payer.',
  },
  rates: {
    path: 'tarifs',
    label: 'Tarifs',
    question: 'Combien rembourse la Sécu pour un soin précis ?',
    summary: 'Le remboursement de chaque soin, son tarif de base et la source officielle.',
  },
  pathway: {
    path: 'parcours-de-soins',
    label: 'Parcours de soins',
    shortLabel: 'Parcours',
    question: 'Dois-je passer par mon médecin traitant ?',
    summary:
      'Qui consulter directement, qui sur ordonnance, et ce que coûte un rendez-vous hors parcours.',
  },
  outOfPocket: {
    path: 'reste-a-charge',
    label: 'Reste à charge',
    question: 'Que reste-t-il toujours à payer ?',
    summary:
      'Participation forfaitaire, franchises et plafonds annuels, et les situations remboursées à 100 %.',
  },
} as const satisfies Record<string, Page>;

export const NAV_PAGES: readonly Page[] = [
  PAGES.simulator,
  PAGES.rates,
  PAGES.pathway,
  PAGES.outOfPocket,
];

export function href(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path}`;
}

export const RATES_PARAMS = { query: 'q', filter: 'filtre' } as const;

export function ratesHref(query: string): string {
  const params = new URLSearchParams({ [RATES_PARAMS.query]: query });
  return `${href(PAGES.rates.path)}?${params}`;
}

export function isCurrentPage(pathname: string, path: string): boolean {
  return pathname.replace(/\/$/, '') === href(path).replace(/\/$/, '');
}
