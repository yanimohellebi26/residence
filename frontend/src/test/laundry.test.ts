import { describe, expect, it } from 'vitest';
import { machineMessage, machines } from '../data/laundry';
import type { Message } from '../data/types';

const message = (content: Omit<Message, 'id' | 'authorId' | 'createdAt'>, n = 1): Message =>
  ({ id: `m${n}`, authorId: 'lea', createdAt: new Date().toISOString(), ...content });
const state = (messages: Message[], now?: number) => machines(messages, now).find((m) => m.id === '1');

describe('état des machines', () => {
  it('sont libres tant que personne n\'a rien signalé', () => {
    expect(machines([]).every((m) => m.status === 'free')).toBe(true);
  });

  it('se libèrent toutes seules à la fin du programme', () => {
    const started = [message(machineMessage('1', 'busy', 45))];
    expect(state(started)).toMatchObject({ status: 'busy', by: 'lea' });
    expect(state(started, Date.now() + 46 * 60_000)?.status).toBe('free');
  });

  it('suivent le dernier signalement, sans tenir compte des autres messages', () => {
    const out = message(machineMessage('1', 'out'));
    const talk = message({ channel: 'laverie', content: 'La 1 fait du bruit' }, 2);
    expect(state([out, talk])?.status).toBe('out');
    expect(state([out, talk, message(machineMessage('1', 'free'), 3)])?.status).toBe('free');
  });

  it('ignorent une heure de fin illisible', () => {
    expect(state([message({ channel: 'laverie', content: '', machine: '1', status: 'busy', until: 'bientôt' })])?.status).toBe('free');
  });
});
