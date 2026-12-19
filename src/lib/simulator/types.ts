export type Professional =
  | 'gp'
  | 'pediatrician'
  | 'cardiologist'
  | 'specialist'
  | 'gynecologist'
  | 'ophthalmologist'
  | 'psychiatrist'
  | 'neurologist'
  | 'dentist'
  | 'midwife'
  | 'psychologist'
  | 'physiotherapist';

export type AgeGroup = 'under-2' | '2-5' | '6-15' | '16-17' | '18-25' | '26-plus';

export interface Answers {
  professional?: Professional;
  age?: AgeGroup;
  ownGp?: 'yes' | 'other' | 'none';
  reason?: 'gp-absent' | 'away' | 'emergency' | 'ald-protocol' | 'none';
  motive?: 'direct-access' | 'other';
  hasDeclaredGp?: 'yes' | 'no';
  referral?: 'yes' | 'no' | 'direct' | 'no-gp';
  ecg?: 'yes' | 'no' | 'unknown';
  prescription?: 'yes' | 'no';
  dentalCare?: string;
  sector?: 'sector-1' | 'optam' | 'sector-2' | 'unknown';
  situation?: 'none' | 'ald' | 'pregnancy';
  price?: number;
}

export type QuestionId = Exclude<keyof Answers, 'price'>;

export interface Option {
  value: string;
  label: string;
  group?: string;
}

export interface Question {
  id: QuestionId;
  label: string;
  help?: string;
  options: readonly Option[];
  defaultValue?: string;
}

export type CoverageStatus =
  | 'in-pathway'
  | 'direct-access'
  | 'out-of-pathway'
  | 'child'
  | 'no-pathway'
  | 'prescription'
  | 'no-prescription';

export type ShareKind =
  | 'reimbursed'
  | 'copayment'
  | 'out-of-pathway-penalty'
  | 'flat-contribution'
  | 'deductible'
  | 'extra-fee';

export interface PriceShare {
  kind: ShareKind;
  amount: number;
}

export interface SimulationResult {
  status: CoverageStatus;
  reimbursed: number;
  pricing?: {
    price: number;
    base: number;
    rate: number;
    shares: PriceShare[];
  };
  notes: string[];
  sourceIds: string[];
  tableQuery: string;
  consultationOnly: boolean;
  inPathwayReimbursed?: number;
}
