import type { Rules } from '../data/schema';
import { isMinor } from './age';
import { CARE_CASE_RESOLVERS, type CareKind, type CoveredCase } from './care-cases';
import { isDoctor } from './options';
import type { RateBook } from './rate-book';
import type { Answers, PriceShare, SimulationResult } from './types';

const NEGLIGIBLE_AMOUNT = 0.005;

const FULL_COVERAGE_RATE = 1;

interface Deductions {
  outOfPathwayPenalty: number;
  flatContribution: number;
  deductible: number;
}

function baseDeductions(kind: CareKind, rules: Rules): Omit<Deductions, 'outOfPathwayPenalty'> {
  return {
    flatContribution: kind === 'doctor' ? rules.flat_contribution : 0,
    deductible: kind === 'paramedical' ? rules.deductible_per_paramedical_act : 0,
  };
}

function withhold(amount: number, deductions: Deductions) {
  let remaining = amount;
  const take = (value: number) => {
    const taken = Math.min(value, remaining);
    remaining -= taken;
    return taken;
  };
  const penalty = take(deductions.outOfPathwayPenalty);
  const flatContribution = take(deductions.flatContribution);
  const deductible = take(deductions.deductible);
  return { reimbursed: remaining, penalty, flatContribution, deductible };
}

function computeCovered(
  careCase: CoveredCase,
  answers: Answers,
  rates: RateBook,
  rules: Rules,
): SimulationResult {
  const notes = [...careCase.notes];
  const isSector2 = isDoctor(answers.professional) && answers.sector === 'sector-2';
  const isOutOfPathway = careCase.status === 'out-of-pathway';
  const standardRate = rates.rate(careCase.rateId);

  let base = careCase.baseOverride ?? rates.base(careCase.rateId);
  if (isSector2) {
    base = rates.sector2Base(careCase.rateId);
    notes.push(
      'Secteur 2 sans OPTAM : la base de remboursement est plus faible et les dépassements sont libres.',
    );
  }
  if (isDoctor(answers.professional) && answers.sector === 'optam') {
    notes.push(
      "Secteur 2 avec OPTAM : les dépassements sont limités et la Sécu rembourse sur la même base qu'en secteur 1.",
    );
  }
  if (isDoctor(answers.professional) && answers.sector === 'unknown') {
    notes.push(
      "Calcul fait pour le secteur 1. Vérifiez le secteur du médecin sur l'annuaire santé d'ameli.",
    );
  }

  const deductions: Deductions = {
    outOfPathwayPenalty: 0,
    ...baseDeductions(careCase.kind, rules),
  };
  const hasFullCoverage = answers.situation === 'ald' || answers.situation === 'pregnancy';
  const appliesSector2OutOfPathwayRate =
    isOutOfPathway && isSector2 && !careCase.keepsStandardRateOutOfPathway;

  if (isOutOfPathway && !appliesSector2OutOfPathwayRate) {
    deductions.outOfPathwayPenalty = rules.out_of_pathway_penalty;
  }
  if (isMinor(answers.age) || answers.situation === 'pregnancy') {
    deductions.flatContribution = 0;
    deductions.deductible = 0;
  }
  if (answers.situation === 'ald') {
    notes.push(
      '100 % seulement si le soin concerne votre ALD et figure dans votre protocole de soins.',
    );
  } else if (answers.situation === 'pregnancy') {
    notes.push("100 % du 1er jour du 6e mois jusqu'à 12 jours après l'accouchement.");
  }

  const inPathwayRate = hasFullCoverage ? FULL_COVERAGE_RATE : standardRate;
  const rate =
    appliesSector2OutOfPathwayRate && !hasFullCoverage
      ? rules.out_of_pathway_rate_sector2
      : inPathwayRate;

  const price = answers.price && answers.price > 0 ? answers.price : base;
  const coveredBase = Math.min(base, price);
  const extraFee = Math.max(0, price - base);
  const withheld = withhold(coveredBase * rate, deductions);

  if (extraFee > 0) {
    notes.push(
      "Le dépassement d'honoraires n'est jamais remboursé par la Sécu. Votre mutuelle peut en couvrir une partie selon votre contrat.",
    );
  }

  const allShares: PriceShare[] = [
    { kind: 'reimbursed', amount: withheld.reimbursed },
    { kind: 'copayment', amount: coveredBase * (1 - rate) },
    { kind: 'out-of-pathway-penalty', amount: withheld.penalty },
    { kind: 'flat-contribution', amount: withheld.flatContribution },
    { kind: 'deductible', amount: withheld.deductible },
    { kind: 'extra-fee', amount: extraFee },
  ];
  const shares = allShares.filter((share) => share.amount >= NEGLIGIBLE_AMOUNT);

  return {
    status: careCase.status,
    reimbursed: withheld.reimbursed,
    pricing: { price, base, rate, shares },
    notes,
    sourceIds: careCase.sourceIds,
    tableQuery: careCase.tableQuery,
    consultationOnly: careCase.kind === 'doctor',
    inPathwayReimbursed: isOutOfPathway
      ? Math.max(0, coveredBase * inPathwayRate - deductions.flatContribution)
      : undefined,
  };
}

export function simulate(answers: Answers, rates: RateBook, rules: Rules): SimulationResult {
  if (!answers.professional) {
    throw new Error('Simulateur : aucun professionnel choisi');
  }
  const careCase = CARE_CASE_RESOLVERS[answers.professional](answers, rates);
  if (!careCase.covered) {
    return {
      status: careCase.status,
      reimbursed: 0,
      notes: careCase.notes,
      sourceIds: careCase.sourceIds,
      tableQuery: careCase.tableQuery,
      consultationOnly: false,
    };
  }
  const result = computeCovered(careCase, answers, rates, rules);
  return { ...result, notes: [...reasonNotes(answers), ...result.notes] };
}

function reasonNotes({ reason }: Answers): string[] {
  if (reason === 'emergency') {
    return [
      "Ce remboursement suppose que le médecin reconnaisse l'urgence : situation imprévue moins de 8 heures avant, qui met en jeu la vie ou l'intégrité de l'organisme. Sinon, vous êtes hors parcours.",
    ];
  }
  if (reason === 'away') {
    return ['Le médecin doit cocher « hors résidence » sur la feuille de soins.'];
  }
  return [];
}
