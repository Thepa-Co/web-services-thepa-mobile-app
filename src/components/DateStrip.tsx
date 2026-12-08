import { dayLabel, nextDays, toDateKey } from '../utils/format';

interface Props {
  value: string;
  onChange(dateKey: string): void;
  days?: number;
}

const DateStrip: React.FC<Props> = ({ value, onChange, days = 7 }) => (
  <div className="hscroll date-strip" role="group" aria-label="Choisir une date">
    {nextDays(days).map((d, i) => {
      const key = toDateKey(d);
      const label = dayLabel(d, i);
      return (
        <button key={key} type="button" className="date" aria-pressed={key === value} onClick={() => onChange(key)}>
          <span className="top">{label.top}</span>
          <span className="day">{label.day}</span>
          <span className="month">{label.month}</span>
        </button>
      );
    })}
  </div>
);

export default DateStrip;
