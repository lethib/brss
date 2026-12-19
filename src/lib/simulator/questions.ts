import { isAged16To25, isUnder16 } from './age';
import {
  AGE_OPTIONS,
  DENTAL_CARE_OPTIONS,
  ECG_OPTIONS,
  GP_REASON_OPTIONS,
  GYNECOLOGIST_MOTIVE_OPTIONS,
  isDoctor,
  OPHTHALMOLOGIST_MOTIVE_OPTIONS,
  OWN_GP_OPTIONS,
  PEDIATRIC_AGE_OPTIONS,
  PROFESSIONAL_OPTIONS,
  PSYCHIATRIST_YOUNG_REFERRAL_OPTIONS,
  REASON_HELP,
  REFERRAL_OPTIONS,
  SECTOR_HELP,
  SECTOR_OPTIONS,
  SITUATION_OPTIONS,
  SPECIALIST_REASON_OPTIONS,
  YES_NO_OPTIONS,
} from './options';
import type { Answers, Question, QuestionId } from './types';

const ASKS_REFERRAL: ReadonlySet<string> = new Set(['specialist', 'neurologist']);

function referralQuestion(answers: Answers): Question {
  const { professional, age } = answers;
  let options = REFERRAL_OPTIONS;
  if (isUnder16(age)) options = YES_NO_OPTIONS;
  else if (professional === 'psychiatrist' && isAged16To25(age)) {
    options = PSYCHIATRIST_YOUNG_REFERRAL_OPTIONS;
  }
  return {
    id: 'referral',
    label: 'Votre médecin traitant vous a-t-il envoyé vers ce médecin ?',
    options,
  };
}

function needsReferralQuestion({ professional, motive, ecg, age }: Answers): boolean {
  if (!professional) return false;
  if (ASKS_REFERRAL.has(professional)) return true;
  if (professional === 'cardiologist') return ecg !== undefined;
  if (professional === 'gynecologist' || professional === 'ophthalmologist') {
    return motive === 'other';
  }
  return professional === 'psychiatrist' && !isUnder16(age);
}

export function getQuestions(answers: Answers): Question[] {
  const { professional, age } = answers;
  const questions: Question[] = [
    { id: 'professional', label: 'Qui allez-vous consulter ?', options: PROFESSIONAL_OPTIONS },
  ];
  if (!professional) return questions;

  if (isDoctor(professional) || professional === 'physiotherapist') {
    questions.push({
      id: 'age',
      label: 'Quel âge a le patient ?',
      options: professional === 'pediatrician' ? PEDIATRIC_AGE_OPTIONS : AGE_OPTIONS,
    });
  }

  if (professional === 'gp' && !isUnder16(age)) {
    questions.push({
      id: 'ownGp',
      label: 'Ce généraliste est-il votre médecin traitant ?',
      options: OWN_GP_OPTIONS,
    });
    if (answers.ownGp === 'other') {
      questions.push({
        id: 'reason',
        label: 'Pourquoi consulter un autre médecin ?',
        help: REASON_HELP,
        options: GP_REASON_OPTIONS,
      });
    }
  }

  if (professional === 'gynecologist' || professional === 'ophthalmologist') {
    questions.push({
      id: 'motive',
      label: 'Pour quel motif ?',
      options:
        professional === 'gynecologist'
          ? GYNECOLOGIST_MOTIVE_OPTIONS
          : OPHTHALMOLOGIST_MOTIVE_OPTIONS,
    });
    if (answers.motive === 'direct-access') {
      questions.push({
        id: 'hasDeclaredGp',
        label: 'Avez-vous déclaré un médecin traitant ?',
        options: YES_NO_OPTIONS,
      });
    }
  }

  if (professional === 'cardiologist') {
    questions.push({
      id: 'ecg',
      label: 'Le cardiologue fait-il un électrocardiogramme pendant la consultation ?',
      options: ECG_OPTIONS,
    });
  }

  if (needsReferralQuestion(answers)) {
    questions.push(referralQuestion(answers));
    if (answers.referral === 'no' && !isUnder16(age)) {
      questions.push({
        id: 'reason',
        label: 'Êtes-vous dans un de ces cas ?',
        help: REASON_HELP,
        options: SPECIALIST_REASON_OPTIONS,
      });
    }
  }

  if (professional === 'physiotherapist') {
    questions.push({
      id: 'prescription',
      label: 'Avez-vous une ordonnance ?',
      options: YES_NO_OPTIONS,
    });
  }

  if (professional === 'dentist') {
    questions.push({ id: 'dentalCare', label: 'Pour quel soin ?', options: DENTAL_CARE_OPTIONS });
  }

  if (isDoctor(professional)) {
    questions.push({
      id: 'sector',
      label: 'Dans quel secteur exerce le médecin ?',
      help: SECTOR_HELP,
      options: SECTOR_OPTIONS,
    });
  }

  const notReimbursable = professional === 'physiotherapist' && answers.prescription === 'no';
  if (!notReimbursable) {
    questions.push({
      id: 'situation',
      label: 'Une situation particulière ?',
      options: SITUATION_OPTIONS,
      defaultValue: 'none',
    });
  }

  return questions;
}

export interface Progress {
  visibleQuestions: Question[];
  isComplete: boolean;
  answers: Answers;
}

const MAX_CLEANUP_PASSES = 10;

function dropStaleAnswers(answers: Answers): Answers {
  const cleaned: Answers = { ...answers };
  for (let pass = 0; pass < MAX_CLEANUP_PASSES; pass++) {
    const questionsById = new Map(getQuestions(cleaned).map((q) => [q.id, q]));
    const stale = (Object.keys(cleaned) as (keyof Answers)[]).filter((key) => {
      if (key === 'price') return false;
      const question = questionsById.get(key);
      return !question?.options.some((option) => option.value === cleaned[key]);
    });
    if (stale.length === 0) break;
    for (const key of stale) delete cleaned[key];
  }
  return cleaned;
}

function withDefaults(answers: Answers): Answers {
  const filled: Answers = { ...answers };
  for (const question of getQuestions(filled)) {
    if (question.defaultValue !== undefined && filled[question.id] === undefined) {
      filled[question.id] = question.defaultValue as never;
    }
  }
  return filled;
}

export function getProgress(answers: Answers): Progress {
  const cleaned = withDefaults(dropStaleAnswers(answers));
  const visibleQuestions: Question[] = [];
  for (const question of getQuestions(cleaned)) {
    visibleQuestions.push(question);
    if (cleaned[question.id] === undefined) {
      return { visibleQuestions, isComplete: false, answers: cleaned };
    }
  }
  return { visibleQuestions, isComplete: true, answers: cleaned };
}

export function answer(answers: Answers, id: QuestionId, value: string): Answers {
  if (id === 'professional' && value !== answers.professional) {
    return { [id]: value, age: answers.age, situation: answers.situation } as Answers;
  }
  if (id === 'sector' && value === 'sector-1' && answers.sector !== 'sector-1') {
    return { ...answers, sector: value, price: undefined };
  }
  return { ...answers, [id]: value } as Answers;
}
