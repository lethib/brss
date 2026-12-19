import type { RateEntry, Rules } from '../data/schema';
import { simulate } from './compute';
import { pickSimulatorRates, RateBook } from './rate-book';
import type { Answers, SimulationResult } from './types';

export const ADULT_GP_VISIT: Answers = {
  professional: 'gp',
  age: '26-plus',
  sector: 'sector-1',
  situation: 'none',
};

export function gpConsultationExamples(
  rates: readonly RateEntry[],
  rules: Rules,
): { inPathway: SimulationResult; outOfPathway: SimulationResult } {
  const rateBook = new RateBook(pickSimulatorRates(rates));
  return {
    inPathway: simulate({ ...ADULT_GP_VISIT, ownGp: 'yes' }, rateBook, rules),
    outOfPathway: simulate({ ...ADULT_GP_VISIT, ownGp: 'none' }, rateBook, rules),
  };
}
