import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventsScreen } from '../components/EventsScreen';
import { demoDay, demoMonth, formatDay } from '../utils/demoDates';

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
    // Le 31, « il y a un mois » ne doit pas déborder sur le mois courant.
    expect(demoMonth(-1)).toBe('Novembre 2026');
  });

  it('le calendrier liste l\'événement du jour, et rien un jour vide', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 5, 10, 9, 0));
    const user = userEvent.setup();
    render(<EventsScreen />);

    await user.click(screen.getByRole('tab', { name: 'Calendrier' }));
    expect(screen.getByRole('button', { name: /20:00 · Soirée jeux de société/ })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Soirée jeux de société/ }));
    await user.click(screen.getByRole('button', { name: '← Retour' }));
    expect(screen.getByRole('tab', { name: 'Calendrier' }).getAttribute('aria-selected')).toBe('true');

    await user.click(screen.getByRole('gridcell', { name: '20' }));
    expect(screen.getByText('Aucun événement prévu pour cette date.')).toBeTruthy();
  });
});
