import { useIonRouter } from '@ionic/react';

import type { Screening } from '../api';
import { useNow } from '../state/useNow';
import { formatTime } from '../utils/format';

const Showtime: React.FC<{ screening: Screening }> = ({ screening }) => {
  const router = useIonRouter();
  const now = useNow(30_000);
  const past = new Date(screening.startsAt).getTime() <= now;
  const rate = screening.occupancyRate ?? 0;
  const full = rate >= 1;

  return (
    <button
      type="button"
      className="showtime"
      aria-disabled={past || full}
      aria-label={`Séance de ${formatTime(screening.startsAt)}, ${screening.version}, ${screening.room?.name ?? ''}`}
      onClick={() => router.push(`/screenings/${screening.id}/seats`)}
    >
      <span className="time">{formatTime(screening.startsAt)}</span>
      <span className="meta">
        {screening.version} · {screening.room?.name.replace('Salle ', 'S') ?? ''}
      </span>
      <span className="fill" aria-hidden>
        <i style={{ width: `${Math.round(rate * 100)}%` }} />
      </span>
    </button>
  );
};

export default Showtime;
