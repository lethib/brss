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
    question: 'Combien je vais vraiment être remboursé ?',
    summary:
      'Quelques questions sur ton rendez-vous, et le simulateur te dit ce que la Sécu rembourse vraiment et ce qui reste pour toi.',
  },
  rates: {
    path: 'tarifs',
    label: 'Tarifs',
    question: '« Remboursé à 70 % »… mais 70 % de quoi ?',
    summary:
      "Pour chaque soin : le tarif sur lequel la Sécu calcule, ce qu'elle rembourse vraiment, et la source officielle.",
  },
  pathway: {
    path: 'parcours-de-soins',
    label: 'Parcours de soins',
    shortLabel: 'Parcours',
    question: 'Pourquoi zapper son médecin traitant coûte cher ?',
    summary:
      'Qui tu peux voir directement, qui sur ordonnance, et combien tu perds hors parcours de soins.',
  },
  outOfPocket: {
    path: 'reste-a-charge',
    label: 'Reste à charge',
    question: "Pourquoi tu n'es jamais remboursé à 100 % ?",
    summary:
      'Participation forfaitaire, franchises, plafonds annuels : ce que la Sécu garde toujours. Et les cas où tout est remboursé.',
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
