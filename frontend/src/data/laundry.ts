import { hour } from '../utils/dates';
import { LAUNDRY, MACHINES } from './channels';
import type { MachineStatus, Message, NewMessage } from './types';

// Aucun capteur : l'état d'une machine est le dernier message de la laverie qui la concerne.

export interface MachineState {
  id: string;
  name: string;
  status: MachineStatus;
  /** Heure de fin, « 17 h 40 », quand elle tourne. */
  end?: string;
  /** Qui l'a lancée ou signalée en panne. */
  by?: string;
}

const clock = (date: Date) => hour(date.toTimeString().slice(0, 5));

/** `messages` va du plus ancien au plus récent, comme dans ResidenceData. */
export function machines(messages: Message[], now = Date.now()): MachineState[] {
  return MACHINES.map(({ id, name }) => {
    const last = messages.filter((m) => m.channel === LAUNDRY && m.machine === id).at(-1);
    if (last?.status === 'out') return { id, name, status: 'out', by: last.authorId };
    const end = new Date(last?.until ?? '');
    if (last?.status === 'busy' && end.getTime() > now) {
      return { id, name, status: 'busy', end: clock(end), by: last.authorId };
    }
    return { id, name, status: 'free' };
  });
}

/** Le message à envoyer pour changer l'état d'une machine. */
export function machineMessage(id: string, status: MachineStatus, minutes = 0): NewMessage {
  const name = MACHINES.find((m) => m.id === id)?.name ?? id;
  const end = new Date(Date.now() + minutes * 60_000);
  const content = {
    busy: `${name} lancé, fini vers ${clock(end)}`,
    free: `${name} libre`,
    out: `${name} en panne`,
  }[status];
  return { channel: LAUNDRY, content, machine: id, status, ...(status === 'busy' && { until: end.toISOString() }) };
}
