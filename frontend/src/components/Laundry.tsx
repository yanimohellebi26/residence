import { useState } from 'react';
import { useResidence } from '../contexts/ResidenceContext';
import { machineMessage, machines, type MachineState } from '../data/laundry';
import type { MachineStatus } from '../data/types';

const PROGRAMMES = [30, 45, 60, 90];

/** État des machines, et de quoi le changer. `reporting` ajoute le signalement d'une panne. */
export function Laundry({ reporting }: { reporting?: boolean }) {
  const { data } = useResidence();
  const [starting, setStarting] = useState<string | null>(null);
  return (
    <ul className="machines">
      {machines(data.messages).map((machine) => (
        <Machine
          key={machine.id}
          machine={machine}
          reporting={reporting}
          starting={starting === machine.id}
          onStarting={(open) => setStarting(open ? machine.id : null)}
        />
      ))}
    </ul>
  );
}

function Machine({ machine, reporting, starting, onStarting }: {
  machine: MachineState; reporting?: boolean; starting: boolean; onStarting: (open: boolean) => void;
}) {
  const { data, resident, store, run } = useResidence();
  const { id, name, status, end, by } = machine;
  const who = by === data.me ? 'vous' : by && resident(by).name.split(' ')[0];
  const mine = by === data.me;
  const set = (next: MachineStatus, minutes?: number) => {
    onStarting(false);
    void run(store.sendMessage(machineMessage(id, next, minutes)));
  };

  return (
    <li className="machine" data-status={status}>
      <p>
        <strong>{name}</strong>
        <span className="machine-state">
          {status === 'free' && 'Libre'}
          {status === 'busy' && `Occupé jusqu’à ${end}, ${who}`}
          {status === 'out' && 'En panne'}
        </span>
      </p>
      {starting ? (
        <div className="machine-times" role="group" aria-label={`Durée du programme, ${name}`}>
          {PROGRAMMES.map((minutes) => (
            <button key={minutes} type="button" className="button button-small" onClick={() => set('busy', minutes)}>{minutes} min</button>
          ))}
          <button type="button" className="text-button" onClick={() => onStarting(false)}>Annuler</button>
        </div>
      ) : (
        <div className="machine-actions">
          {reporting && status !== 'out' && <button type="button" className="text-button" onClick={() => set('out')}>En panne&nbsp;?<span className="sr-only"> {name}</span></button>}
          {status === 'free' && <button type="button" className="button button-small" aria-label={`Lancer ${name}`} onClick={() => onStarting(true)}>Lancer</button>}
          {status === 'busy' && mine && <button type="button" className="button button-small" aria-label={`Libérer ${name}`} onClick={() => set('free')}>Libérer</button>}
          {status === 'out' && reporting && <button type="button" className="button button-small" onClick={() => set('free')}>Il remarche<span className="sr-only"> : {name}</span></button>}
        </div>
      )}
    </li>
  );
}
