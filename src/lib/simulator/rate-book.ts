import type { RateEntry } from '../data/schema';
import { SIMULATOR_RATE_IDS } from './rate-ids';

export type SimulatorRate = Pick<RateEntry, 'id' | 'base' | 'base_sector2' | 'rate'>;

export class RateLookupError extends Error {
  constructor(id: string, field: string) {
    super(`Simulateur : le tarif « ${id} » n'a pas de valeur numérique pour « ${field} »`);
    this.name = 'RateLookupError';
  }
}

export class RateBook {
  private readonly byId: ReadonlyMap<string, SimulatorRate>;

  constructor(rates: readonly SimulatorRate[]) {
    this.byId = new Map(rates.map((rate) => [rate.id, rate]));
  }

  base(id: string): number {
    return this.number(id, 'base');
  }

  sector2Base(id: string): number {
    return this.number(id, 'base_sector2');
  }

  rate(id: string): number {
    return this.number(id, 'rate');
  }

  assertUsable(ids: readonly string[]): void {
    for (const id of ids) {
      this.base(id);
      this.rate(id);
    }
  }

  private number(id: string, field: 'base' | 'base_sector2' | 'rate'): number {
    const value = this.byId.get(id)?.[field];
    if (typeof value !== 'number') throw new RateLookupError(id, field);
    return value;
  }
}

export function pickSimulatorRates(rates: readonly RateEntry[]): SimulatorRate[] {
  const needed = new Set(SIMULATOR_RATE_IDS);
  const picked = rates
    .filter((rate) => needed.has(rate.id))
    .map(({ id, base, base_sector2, rate }) => ({ id, base, base_sector2, rate }));
  new RateBook(picked).assertUsable(SIMULATOR_RATE_IDS);
  return picked;
}
