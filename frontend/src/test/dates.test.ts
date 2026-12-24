import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoResidence } from '../data/demo';
import { dayKey, dayLabel, demoDay, formatDay, hour, parseDay, since, today } from '../utils/dates';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 31, 22, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

describe('dates de démonstration', () => {
  it('passent d\'un mois et d\'une année à l\'autre', () => {
    expect(formatDay(demoDay(0))).toBe('31 décembre');
    expect(formatDay(demoDay(1))).toBe('1er janvier');
    expect(dayKey(demoDay(1))).toBe('2027-01-01');
  });

  it('se disent par rapport au jour même', () => {
    expect(dayLabel(today())).toBe('Aujourd’hui');
    expect(dayLabel('2027-01-01')).toBe('Demain');
    expect(dayLabel('2027-01-03')).toBe('Dimanche 3 janvier');
    expect(hour('19:30')).toBe('19\u00a0h\u00a030');
    expect(hour('08:00')).toBe('8\u00a0h');
    expect(since(new Date(2026, 11, 31, 19, 0).toISOString()).replace(/\u00a0/g, ' ')).toBe('il y a 3 h');
  });

  it('ne plante pas sur une date illisible venue de l\'API', () => {
    expect(parseDay('bientôt')).toBeNull();
    expect(dayLabel('bientôt')).toBe('bientôt');
    expect(since('hier')).toBe('');
  });

  it('gardent un événement aujourd\'hui, quel que soit le jour de la visite', () => {
    expect(demoResidence().events.some((e) => e.date === today())).toBe(true);
    vi.setSystemTime(new Date(2027, 5, 10, 9, 0));
    expect(demoResidence().events.some((e) => e.date === '2027-06-10')).toBe(true);
  });
});
