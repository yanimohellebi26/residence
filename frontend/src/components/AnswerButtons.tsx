import { Check } from 'lucide-react';
import { useResidence } from '../contexts/ResidenceContext';
import type { Answer, ResidenceEvent } from '../data/types';

const CHOICES: { id: Answer; label: string }[] = [
  { id: 'going', label: 'J’y serai' },
  { id: 'maybe', label: 'Peut-être' },
];

/** Réponse à un événement. Un second clic sur la même réponse l'annule. */
export function AnswerButtons({ event }: { event: ResidenceEvent }) {
  const { data, store, run } = useResidence();
  return (
    <div className="answers" role="group" aria-label={`Votre réponse pour ${event.title}`}>
      {CHOICES.map(({ id, label }) => {
        const chosen = event.participants[id].includes(data.me);
        return (
          <button
            key={id}
            type="button"
            className="answer"
            aria-pressed={chosen}
            onClick={() => run(store.answerEvent(event.id, chosen ? null : id))}
          >
            {chosen && <Check aria-hidden="true" />}
            {label}
          </button>
        );
      })}
    </div>
  );
}
