import { Fragment } from 'react';

import type { SeatMap as SeatMapData } from '../api';

interface Props {
  map: SeatMapData;
  selected: Set<string>;
  onToggle(seatId: string): void;
}

const STATUS_LABEL = { free: 'libre', held: 'en cours de réservation', taken: 'occupé' } as const;

const SeatMap: React.FC<Props> = ({ map, selected, onToggle }) => {
  const rows = new Map<string, SeatMapData['seats']>();
  map.seats.forEach((seat) => {
    const list = rows.get(seat.row) ?? [];
    list.push(seat);
    rows.set(seat.row, list);
  });
  const aisle = Math.floor(map.columns / 2);

  return (
    <>
      <div className="screen">Écran</div>
      <div className="seatmap-wrap">
        <div
          className="seatmap"
          style={{ gridTemplateColumns: `14px repeat(${map.columns}, auto) 14px` }}
          role="grid"
          aria-label="Plan de salle"
        >
          {[...rows.entries()].map(([row, seats]) => (
            <Fragment key={row}>
              <span className="seat-row-label">{row}</span>
              {seats
                .sort((a, b) => a.number - b.number)
                .map((seat) => {
                  const isSelected = selected.has(seat.id);
                  const cls = ['seat', isSelected ? 'selected' : seat.status, seat.number === aisle + 1 ? 'aisle' : '']
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      className={cls}
                      disabled={seat.status !== 'free'}
                      aria-pressed={isSelected}
                      aria-label={`Siège ${seat.row}${seat.number}, ${isSelected ? 'sélectionné' : STATUS_LABEL[seat.status]}`}
                      onClick={() => onToggle(seat.id)}
                    >
                      {seat.row}
                      {seat.number}
                    </button>
                  );
                })}
              <span className="seat-row-label">{row}</span>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="legend" aria-hidden>
        <span>
          <i className="seat" />
          Libre
        </span>
        <span>
          <i className="seat selected" />
          Votre choix
        </span>
        <span>
          <i className="seat held" />
          Bloqué
        </span>
        <span>
          <i className="seat taken" />
          Occupé
        </span>
      </div>
    </>
  );
};

export default SeatMap;
