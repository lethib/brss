import { formatEuro, formatPercent } from '../format';
import { isAged16To25, isUnder16 } from './age';
import { DENTAL_CARES } from './options';
import type { RateBook } from './rate-book';
import { RATE_IDS } from './rate-ids';
import type { Answers, CoverageStatus, Professional } from './types';

export type CareKind = 'doctor' | 'dentist' | 'midwife' | 'psychologist' | 'paramedical';

export interface CoveredCase {
  covered: true;
  kind: CareKind;
  rateId: string;
  baseOverride?: number;
  status: CoverageStatus;
  keepsStandardRateOutOfPathway?: boolean;
  tableQuery: string;
  sourceIds: string[];
  notes: string[];
}

export interface UncoveredCase {
  covered: false;
  status: CoverageStatus;
  tableQuery: string;
  sourceIds: string[];
  notes: string[];
}

export type CareCase = CoveredCase | UncoveredCase;

type CareCaseResolver = (answers: Answers, rates: RateBook) => CareCase;

const DOCTOR_SOURCES = ['ameli-consultations', 'ameli-doctor-rates'];
const PATHWAY_SOURCES = ['ameli-consultations', 'ameli-care-pathway'];

const hasAcceptedReason = ({ reason }: Answers): boolean =>
  reason !== undefined && reason !== 'none';

function referralStatus(answers: Answers): CoverageStatus {
  if (answers.referral === 'yes') return 'in-pathway';
  if (isUnder16(answers.age)) return 'child';
  if (answers.referral === 'no' && hasAcceptedReason(answers)) return 'in-pathway';
  return 'out-of-pathway';
}

function doctorCase(fields: Omit<CoveredCase, 'covered' | 'kind'>): CoveredCase {
  return { covered: true, kind: 'doctor', ...fields };
}

const resolveGp: CareCaseResolver = (answers) => {
  const isYoungChild = answers.age === 'under-2' || answers.age === '2-5';
  let status: CoverageStatus = 'out-of-pathway';
  if (isUnder16(answers.age)) status = 'child';
  else if (answers.ownGp === 'yes') status = 'in-pathway';
  else if (answers.ownGp === 'other' && hasAcceptedReason(answers)) status = 'in-pathway';

  return doctorCase({
    rateId: isYoungChild ? RATE_IDS.gpChildUnder6 : RATE_IDS.gpConsultation,
    status,
    tableQuery: 'généraliste',
    sourceIds: PATHWAY_SOURCES,
    notes: [],
  });
};

const PEDIATRICIAN_RATE_BY_AGE: Partial<Record<NonNullable<Answers['age']>, string>> = {
  'under-2': RATE_IDS.pediatrician0to2,
  '2-5': RATE_IDS.pediatrician2to6,
  '6-15': RATE_IDS.pediatrician6to16,
};

const resolvePediatrician: CareCaseResolver = (answers) =>
  doctorCase({
    rateId: PEDIATRICIAN_RATE_BY_AGE[answers.age!] ?? RATE_IDS.pediatrician6to16,
    status: 'child',
    tableQuery: 'pédiatre',
    sourceIds: DOCTOR_SOURCES,
    notes: [],
  });

const specialistRateId = (answers: Answers): string =>
  answers.referral === 'yes' ? RATE_IDS.specialistReferred : RATE_IDS.specialistAcceptedDirect;

const resolveSpecialist: CareCaseResolver = (answers) =>
  doctorCase({
    rateId: specialistRateId(answers),
    status: referralStatus(answers),
    tableQuery: 'spécialiste',
    sourceIds: PATHWAY_SOURCES,
    notes: [],
  });

const resolveCardiologist: CareCaseResolver = (answers, rates) => {
  const common = {
    status: referralStatus(answers),
    tableQuery: 'cardiologue',
    sourceIds: DOCTOR_SOURCES,
  };

  if (answers.ecg !== 'yes') {
    const notes =
      answers.ecg === 'unknown'
        ? [
            `Calcul sans électrocardiogramme. S'il en fait un, la base passe à ${formatEuro(rates.base(RATE_IDS.cardiologistEcg))} (envoyé par le médecin traitant).`,
          ]
        : [];
    return doctorCase({ ...common, rateId: specialistRateId(answers), notes });
  }

  if (answers.referral === 'yes') {
    return doctorCase({ ...common, rateId: RATE_IDS.cardiologistEcg, notes: [] });
  }

  const cscAlone = rates.sector2Base(RATE_IDS.cardiologistEcg);
  return doctorCase({
    ...common,
    rateId: RATE_IDS.cardiologistEcg,
    baseOverride: cscAlone,
    notes: [
      `Base de ${formatEuro(cscAlone)} sans être envoyé par le médecin traitant : valeur du code CSC seul, tirée du tarif secteur 2 publié par ameli.`,
    ],
  });
};

function directAccessResolver(config: {
  directAccessRateId: string;
  standardRateId: string;
  tableQuery: string;
  extraNotes: (rates: RateBook) => string[];
}): CareCaseResolver {
  return (answers, rates) => {
    const notes = config.extraNotes(rates);
    const common = { tableQuery: config.tableQuery, sourceIds: PATHWAY_SOURCES };

    if (answers.motive === 'direct-access') {
      const hasGp = answers.hasDeclaredGp === 'yes';
      let status: CoverageStatus = 'out-of-pathway';
      if (hasGp) status = 'direct-access';
      else if (isUnder16(answers.age)) status = 'child';
      else
        notes.unshift(
          "Sans médecin traitant déclaré, même l'accès direct est remboursé comme hors parcours.",
        );
      return doctorCase({
        ...common,
        rateId: hasGp ? config.directAccessRateId : config.standardRateId,
        status,
        notes,
      });
    }

    return doctorCase({
      ...common,
      rateId: answers.referral === 'yes' ? config.directAccessRateId : config.standardRateId,
      status: referralStatus(answers),
      notes,
    });
  };
}

const resolveGynecologist = directAccessResolver({
  directAccessRateId: RATE_IDS.gynecologistReferred,
  standardRateId: RATE_IDS.gynecologistConsultation,
  tableQuery: 'gynéco',
  extraNotes: (rates) => [
    `Calcul pour un gynécologue médical. Un gynécologue-obstétricien a une base de ${formatEuro(rates.base(RATE_IDS.ophthalmologistDirectAccess))} en accès direct.`,
  ],
});

const resolveOphthalmologist = directAccessResolver({
  directAccessRateId: RATE_IDS.ophthalmologistDirectAccess,
  standardRateId: RATE_IDS.specialistAcceptedDirect,
  tableQuery: 'ophtalmo',
  extraNotes: () => [],
});

const resolvePsychiatrist: CareCaseResolver = (answers) => {
  const common = {
    tableQuery: 'psychiatre',
    sourceIds: PATHWAY_SOURCES,
    keepsStandardRateOutOfPathway: true,
  };

  if (isUnder16(answers.age)) {
    return doctorCase({
      ...common,
      rateId: RATE_IDS.psychiatristUnder16,
      status: 'child',
      notes: [],
    });
  }

  if (isAged16To25(answers.age)) {
    const statusByReferral: Record<string, CoverageStatus> = {
      yes: 'in-pathway',
      direct: 'direct-access',
    };
    return doctorCase({
      ...common,
      rateId:
        answers.referral === 'direct'
          ? RATE_IDS.psychiatristDirectAccess
          : RATE_IDS.psychiatristUnder25Referred,
      status: statusByReferral[answers.referral ?? ''] ?? 'out-of-pathway',
      notes: [],
    });
  }

  const isReferred = answers.referral === 'yes';
  return doctorCase({
    ...common,
    rateId: isReferred ? RATE_IDS.psychiatristOver25Referred : RATE_IDS.psychiatristOver25,
    status: referralStatus(answers),
    notes: isReferred ? [] : ["Après 25 ans, le psychiatre n'est pas en accès direct."],
  });
};

const resolveNeurologist: CareCaseResolver = (answers) => {
  const notes = ["Le neurologue n'est jamais en accès direct, quel que soit l'âge."];
  if (answers.age !== '26-plus') {
    notes.push(
      "Avant 25 ans, une majoration s'ajoute pour le psychiatre ; elle n'a pas pu être vérifiée pour le neurologue.",
    );
  }
  return doctorCase({
    rateId:
      answers.referral === 'yes'
        ? RATE_IDS.psychiatristOver25Referred
        : RATE_IDS.psychiatristOver25,
    status: referralStatus(answers),
    keepsStandardRateOutOfPathway: true,
    tableQuery: 'neurologue',
    sourceIds: DOCTOR_SOURCES,
    notes,
  });
};

const resolveDentist: CareCaseResolver = (answers, rates) => {
  const care = DENTAL_CARES.find((c) => c.rateId === answers.dentalCare) ?? DENTAL_CARES[0];
  const notes: string[] = [];
  if (care.raisedForYoungPatients) {
    notes.push('De 1 à 26 ans, ces soins ont une base majorée de 30 %.');
  }
  if (care.fullCoverageScheme) {
    notes.push(
      '100 % Santé : le prix est plafonné. Avec une mutuelle responsable, il ne reste rien à payer.',
    );
  }
  notes.push(
    `Le taux de ${formatPercent(rates.rate(care.rateId))} doit baisser au 1er janvier 2027 (taux exact pas encore publié).`,
  );
  return {
    covered: true,
    kind: 'dentist',
    rateId: care.rateId,
    status: 'no-pathway',
    tableQuery: 'dentiste',
    sourceIds: ['ameli-dental-care', 'ameli-dental-prostheses'],
    notes,
  };
};

const resolveMidwife: CareCaseResolver = () => ({
  covered: true,
  kind: 'midwife',
  rateId: RATE_IDS.midwifeConsultation,
  status: 'no-pathway',
  tableQuery: 'sage-femme',
  sourceIds: ['ameli-midwife-rates', 'ameli-pregnancy'],
  notes: [],
});

const resolvePsychologist: CareCaseResolver = () => ({
  covered: true,
  kind: 'psychologist',
  rateId: RATE_IDS.psychologistSession,
  status: 'no-pathway',
  tableQuery: 'psychologue',
  sourceIds: ['ameli-mon-soutien-psy', 'sante-fr-mon-soutien-psy'],
  notes: [
    "Jusqu'à 12 séances par an, chez un psychologue partenaire de Mon soutien psy, sans ordonnance.",
  ],
});

const resolvePhysiotherapist: CareCaseResolver = (answers) => {
  if (answers.prescription === 'no') {
    return {
      covered: false,
      status: 'no-prescription',
      tableQuery: 'kiné',
      sourceIds: ['ameli-physio-rates', 'sante-fr-physio-direct-access'],
      notes: [
        "Sans ordonnance, la séance n'est pas remboursée.",
        "Exception : l'accès direct, possible dans certains hôpitaux et réseaux de soins (CPTS), limité à 8 séances. Demandez au kiné s'il y participe.",
      ],
    };
  }
  return {
    covered: true,
    kind: 'paramedical',
    rateId: RATE_IDS.physioAnkleSprain,
    status: 'prescription',
    tableQuery: 'kiné',
    sourceIds: ['ameli-ngap', 'ameli-physio-rates'],
    notes: ['Exemple : séance pour entorse de cheville. Le tarif varie selon la rééducation.'],
  };
};

export const CARE_CASE_RESOLVERS: Record<Professional, CareCaseResolver> = {
  gp: resolveGp,
  pediatrician: resolvePediatrician,
  cardiologist: resolveCardiologist,
  specialist: resolveSpecialist,
  gynecologist: resolveGynecologist,
  ophthalmologist: resolveOphthalmologist,
  psychiatrist: resolvePsychiatrist,
  neurologist: resolveNeurologist,
  dentist: resolveDentist,
  midwife: resolveMidwife,
  psychologist: resolvePsychologist,
  physiotherapist: resolvePhysiotherapist,
};
