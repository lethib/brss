import { formatEuro } from '../format';
import { acceptsPriceEntry } from './options';
import type { Answers, Professional } from './types';

const SITUATION_PHRASES: Record<NonNullable<Answers['situation']>, string> = {
  none: 'aucune situation particulière',
  ald: 'soin lié à une affection de longue durée (ALD)',
  pregnancy: 'grossesse de 6 mois ou plus',
};

export function describeAssumptions(
  answers: Answers,
  { includesPrice = true }: { includesPrice?: boolean } = {},
): string | undefined {
  const parts: string[] = [];
  if (includesPrice && acceptsPriceEntry(answers.professional)) {
    parts.push(
      answers.price ? `prix de ${formatEuro(answers.price)}` : 'tarif de base sans dépassement',
    );
  }
  if (answers.situation) parts.push(SITUATION_PHRASES[answers.situation]);
  if (parts.length === 0) return undefined;
  const sentence = parts.join(', ');
  return sentence[0].toUpperCase() + sentence.slice(1);
}

export function priceLabel(professional: Professional | undefined): string {
  if (professional === 'dentist') return 'Prix du soin';
  if (professional === 'physiotherapist' || professional === 'psychologist') {
    return 'Prix de la séance';
  }
  return 'Prix de la consultation';
}
