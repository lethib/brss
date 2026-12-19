import { RATE_IDS } from './rate-ids';
import type { Answers, Option, Professional } from './types';

export const DOCTORS: readonly Professional[] = [
  'gp',
  'pediatrician',
  'cardiologist',
  'specialist',
  'gynecologist',
  'ophthalmologist',
  'psychiatrist',
  'neurologist',
];

export const isDoctor = (professional: Professional | undefined): boolean =>
  !!professional && DOCTORS.includes(professional);

const PRICE_ENTRY_PROFESSIONALS: readonly Professional[] = [...DOCTORS, 'dentist', 'midwife'];

export const acceptsPriceEntry = (professional: Professional | undefined): boolean =>
  !!professional && PRICE_ENTRY_PROFESSIONALS.includes(professional);

export const PROFESSIONAL_OPTIONS: readonly Option[] = [
  { value: 'gp', label: 'Médecin généraliste', group: 'Médecins' },
  { value: 'pediatrician', label: 'Pédiatre' },
  { value: 'cardiologist', label: 'Cardiologue' },
  { value: 'gynecologist', label: 'Gynécologue' },
  { value: 'ophthalmologist', label: 'Ophtalmologue' },
  { value: 'psychiatrist', label: 'Psychiatre' },
  { value: 'neurologist', label: 'Neurologue' },
  { value: 'specialist', label: 'Autre spécialiste (dermatologue, ORL, rhumatologue…)' },
  { value: 'dentist', label: 'Dentiste', group: 'Autres professionnels' },
  { value: 'midwife', label: 'Sage-femme' },
  { value: 'psychologist', label: 'Psychologue' },
  { value: 'physiotherapist', label: 'Kinésithérapeute' },
];

export const AGE_OPTIONS: readonly Option[] = [
  { value: 'under-2', label: 'Moins de 2 ans' },
  { value: '2-5', label: '2 à 5 ans' },
  { value: '6-15', label: '6 à 15 ans' },
  { value: '16-17', label: '16 ou 17 ans' },
  { value: '18-25', label: '18 à 25 ans' },
  { value: '26-plus', label: '26 ans ou plus' },
];

export const PEDIATRIC_AGE_OPTIONS = AGE_OPTIONS.slice(0, 3);

export const YES_NO_OPTIONS: readonly Option[] = [
  { value: 'yes', label: 'Oui' },
  { value: 'no', label: 'Non' },
];

const NO_DECLARED_GP: Option = { value: 'no-gp', label: "Je n'ai pas déclaré de médecin traitant" };

export const OWN_GP_OPTIONS: readonly Option[] = [
  { value: 'yes', label: 'Oui' },
  { value: 'other', label: 'Non, un autre médecin' },
  { value: 'none', label: "Je n'ai pas déclaré de médecin traitant" },
];

export const REFERRAL_OPTIONS: readonly Option[] = [...YES_NO_OPTIONS, NO_DECLARED_GP];

export const PSYCHIATRIST_YOUNG_REFERRAL_OPTIONS: readonly Option[] = [
  { value: 'yes', label: 'Oui' },
  { value: 'direct', label: "Non, j'y vais directement" },
  NO_DECLARED_GP,
];

const EMERGENCY: Option = {
  value: 'emergency',
  label: 'Urgence (imprévue, constatée par le médecin)',
};
const AWAY: Option = { value: 'away', label: 'Je suis loin de chez moi' };
const NONE_OF_THESE: Option = { value: 'none', label: 'Aucune de ces raisons' };

export const GP_REASON_OPTIONS: readonly Option[] = [
  { value: 'gp-absent', label: 'Mon médecin traitant est absent (remplaçant ou même cabinet)' },
  AWAY,
  EMERGENCY,
  NONE_OF_THESE,
];

export const SPECIALIST_REASON_OPTIONS: readonly Option[] = [
  EMERGENCY,
  AWAY,
  { value: 'ald-protocol', label: 'Ce médecin est prévu dans mon protocole de soins ALD' },
  NONE_OF_THESE,
];

export const REASON_HELP =
  "C'est le médecin qui coche « urgence » ou « hors résidence » sur la feuille de soins. Un rendez-vous pris à l'avance n'est pas une urgence.";

export const GYNECOLOGIST_MOTIVE_OPTIONS: readonly Option[] = [
  {
    value: 'direct-access',
    label: 'Contrôle, dépistage, contraception, suivi de grossesse ou IVG médicamenteuse',
  },
  { value: 'other', label: 'Un autre motif' },
];

export const OPHTHALMOLOGIST_MOTIVE_OPTIONS: readonly Option[] = [
  { value: 'direct-access', label: 'Lunettes ou lentilles, dépistage ou suivi du glaucome' },
  { value: 'other', label: 'Un autre motif' },
];

export const ECG_OPTIONS: readonly Option[] = [
  ...YES_NO_OPTIONS,
  { value: 'unknown', label: 'Je ne sais pas' },
];

export const SECTOR_OPTIONS: readonly Option[] = [
  { value: 'sector-1', label: 'Secteur 1' },
  { value: 'optam', label: 'Secteur 2 avec OPTAM' },
  { value: 'sector-2', label: 'Secteur 2 sans OPTAM' },
  { value: 'unknown', label: 'Je ne sais pas' },
];

export const SECTOR_HELP =
  "Le secteur figure sur l'annuaire santé d'ameli. Secteur 1 : pas de dépassement d'honoraires. Secteur 2 : le médecin fixe ses prix. Avec OPTAM, ses dépassements sont limités et la Sécu rembourse comme en secteur 1.";

export const SECTORS_WITH_EXTRA_FEES: readonly NonNullable<Answers['sector']>[] = [
  'optam',
  'sector-2',
  'unknown',
];

export const SITUATION_OPTIONS: readonly Option[] = [
  { value: 'none', label: 'Aucune' },
  { value: 'ald', label: 'Soin lié à une affection de longue durée (ALD)' },
  { value: 'pregnancy', label: 'Enceinte de 6 mois ou plus' },
];

interface DentalCare {
  rateId: string;
  label: string;
  raisedForYoungPatients?: boolean;
  fullCoverageScheme?: boolean;
}

export const DENTAL_CARES: readonly DentalCare[] = [
  { rateId: RATE_IDS.dentalConsultation, label: 'Consultation' },
  { rateId: RATE_IDS.dentalScaling, label: 'Détartrage' },
  {
    rateId: RATE_IDS.dentalFilling1Face,
    label: 'Soin de carie, 1 face',
    raisedForYoungPatients: true,
  },
  {
    rateId: RATE_IDS.dentalFilling2Faces,
    label: 'Soin de carie, 2 faces',
    raisedForYoungPatients: true,
  },
  {
    rateId: RATE_IDS.dentalRootCanalMolar,
    label: "Dévitalisation d'une molaire",
    raisedForYoungPatients: true,
  },
  { rateId: RATE_IDS.dentalExtraction, label: "Extraction d'une dent définitive" },
  {
    rateId: RATE_IDS.dentalCrownCeramicMetal,
    label: 'Couronne céramo-métallique, dent visible (100 % Santé)',
    fullCoverageScheme: true,
  },
];

export const DENTAL_CARE_OPTIONS: readonly Option[] = DENTAL_CARES.map((care) => ({
  value: care.rateId,
  label: care.label,
}));
