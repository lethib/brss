import type { AgeGroup } from './types';

const UNDER_16: readonly AgeGroup[] = ['under-2', '2-5', '6-15'];
const UNDER_18: readonly AgeGroup[] = [...UNDER_16, '16-17'];
const UNDER_25: readonly AgeGroup[] = [...UNDER_18, '18-25'];

export const isUnder16 = (age: AgeGroup | undefined): boolean => !!age && UNDER_16.includes(age);

export const isMinor = (age: AgeGroup | undefined): boolean => !!age && UNDER_18.includes(age);

export const isUnder25 = (age: AgeGroup | undefined): boolean => !!age && UNDER_25.includes(age);

export const isAged16To25 = (age: AgeGroup | undefined): boolean =>
  age === '16-17' || age === '18-25';
