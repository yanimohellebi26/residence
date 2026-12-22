import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventsScreen } from '../components/EventsScreen';
import { demoDay, formatDay } from '../utils/demoDates';

afterEach(() => {
  vi.useRealTimers();
});

describe('dates de démonstration', () => {
  it('passent d\'un mois et d\'une année à l\'autre', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 31, 22, 0));

    expect(formatDay(demoDay(0))).toBe('31 décembre');
    expect(formatDay(demoDay(1))).toBe('1 janvier');
    expect(demoDay(1).getFullYear()).toBe(2027);
  });

  it('le calendrier liste l\'événement du jour, et rien un jour vide', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 5, 10, 9, 0));
    const user = userEvent.setup();
    render(<EventsScreen />);

    await user.click(screen.getByRole('tab', { name: 'Calendrier' }));
    expect(screen.getByRole('button', { name: /20:00 · Soirée jeux de société/ })).toBeTruthy();

    await user.click(screen.getByRole('gridcell', { name: '20' }));
    expect(screen.getByText('Aucun événement prévu pour cette date.')).toBeTruthy();
  });
});
