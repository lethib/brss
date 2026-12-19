import type { CoverageStatus } from '$lib/simulator';
import type { Tone } from '../tone';

export const STATUS_TONES: Record<CoverageStatus, Tone> = {
  'in-pathway': 'ink',
  'direct-access': 'amber',
  'out-of-pathway': 'pink',
  child: 'ink',
  'no-pathway': 'ink',
  prescription: 'ocean',
  'no-prescription': 'pink',
};
