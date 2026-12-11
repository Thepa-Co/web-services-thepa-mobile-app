import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import { ApiError, MAX_SEATS_PER_BOOKING, TARIFFS, api, errorMessage, type Tariff } from '../api';
import SeatMap from '../components/SeatMap';
import { ErrorState, Loading } from '../components/States';
import { useAuth } from '../state/AuthContext';
import { useAsync } from '../state/useAsync';
import { formatDuration, formatLongDate, formatPrice, formatTime } from '../utils/format';

type Counts = Record<Tariff, number>;
interface Draft {
  seats: string[];
  counts: Counts;
}

const draftKey = (id: string) => `thepa.draft.${id}`;
const readDraft = (id: string): Draft | null => {
  try {
    const raw = sessionStorage.getItem(draftKey(id));
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
};

const Seats: React.FC = () => {
  const { id = '' } = useParams();
  const location = useLocation();
  const router = useIonRouter();
  const { user } = useAuth();
  const [toast] = useIonToast();

  const screening = useAsync(() => api.getScreening(id), [id]);
  const map = useAsync(() => api.getSeatMap(id), [id]);

  const initialDraft = useMemo(() => readDraft(id), [id]);
  const [picked, setSelected] = useState<Set<string>>(() => new Set(initialDraft?.seats ?? []));
  const [counts, setCounts] = useState<Counts>(initialDraft?.counts ?? { full: 0, reduced: 0, child: 0 });
  const [step, setStep] = useState<'seats' | 'tariffs'>(initialDraft ? 'tariffs' : 'seats');
  const [submitting, setSubmitting] = useState(false);

  // Les sièges choisis qui ne sont plus libres (rechargement du plan après un 409) sont ignorés.
  const selected = useMemo(() => {
    if (!map.data) return picked;
    const free = new Set(map.data.seats.filter((s) => s.status === 'free').map((s) => s.id));
    return new Set([...picked].filter((s) => free.has(s)));
  }, [map.data, picked]);

  const seatCount = selected.size;
  const assigned = counts.full + counts.reduced + counts.child;
  const total = TARIFFS.reduce((sum, t) => sum + counts[t.id] * t.price, 0);
  const seatLabels = useMemo(() => {
    if (!map.data) return [];
    return map.data.seats.filter((s) => selected.has(s.id)).map((s) => `${s.row}${s.number}`);
  }, [map.data, selected]);

  const toggle = (seatId: string) => {
    const next = new Set(selected);
    if (next.has(seatId)) next.delete(seatId);
    else if (next.size >= MAX_SEATS_PER_BOOKING) {
      void toast({
        message: `${MAX_SEATS_PER_BOOKING} sièges maximum par réservation.`,
        duration: 2000,
        color: 'primary',
      });
      return;
    } else next.add(seatId);
    setSelected(next);
  };

  const goToTariffs = () => {
    setCounts({ full: seatCount, reduced: 0, child: 0 });
    setStep('tariffs');
  };

  const changeCount = (tariff: Tariff, delta: number) => {
    setCounts((prev) => {
      const value = prev[tariff] + delta;
      if (value < 0) return prev;
      if (delta > 0 && assigned >= seatCount) {
        // On prend la place sur le plein tarif quand c'est possible.
        if (tariff !== 'full' && prev.full > 0) return { ...prev, full: prev.full - 1, [tariff]: value };
        return prev;
      }
      return { ...prev, [tariff]: value };
    });
  };

  const submit = async () => {
    const seats = [...selected];
    if (!user) {
      try {
        sessionStorage.setItem(draftKey(id), JSON.stringify({ seats, counts } satisfies Draft));
      } catch {
        /* ignore */
      }
      router.push(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const tariffs: Tariff[] = [
      ...Array<Tariff>(counts.full).fill('full'),
      ...Array<Tariff>(counts.reduced).fill('reduced'),
      ...Array<Tariff>(counts.child).fill('child'),
    ];
    setSubmitting(true);
    try {
      const booking = await api.createBooking(
        id,
        seats.map((seatId, i) => ({ seatId, tariff: tariffs[i] })),
      );
      try {
        sessionStorage.removeItem(draftKey(id));
      } catch {
        /* ignore */
      }
      router.push(`/bookings/${booking.id}/checkout`, 'forward', 'replace');
    } catch (err) {
      void toast({ message: errorMessage(err), duration: 3000, color: 'danger' });
      if (err instanceof ApiError && err.status === 409) {
        setStep('seats');
        await map.reload();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const s = screening.data;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            {step === 'tariffs' ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('seats')}>
                ← Sièges
              </button>
            ) : (
              <IonBackButton defaultHref="/tabs/films" text="" />
            )}
          </IonButtons>
          <IonTitle>{step === 'seats' ? 'Vos places' : 'Vos tarifs'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {s && (
          <div className="section" style={{ paddingTop: 4 }}>
            <p className="t-eyebrow">
              {s.cinema?.name} · {s.room?.name}
            </p>
            <h1 className="t-h1" style={{ marginTop: 6 }}>
              {s.movie?.title}
            </h1>
            <p className="t-small" style={{ margin: '6px 0 0', fontWeight: 600 }}>
              {formatLongDate(s.startsAt)} · {formatTime(s.startsAt)} · {s.version}
              {s.movie && <> · {formatDuration(s.movie.durationMinutes)}</>}
            </p>
          </div>
        )}

        {(screening.error || map.error) && (
          <ErrorState
            message={screening.error ?? map.error ?? ''}
            onRetry={() => {
              void screening.reload();
              void map.reload();
            }}
          />
        )}

        {step === 'seats' && (
          <div style={{ marginTop: 12 }}>
            {map.loading && !map.data && <Loading label="Chargement du plan de salle…" />}
            {map.data && <SeatMap map={map.data} selected={selected} onToggle={toggle} />}
            <p className="t-muted t-small" style={{ textAlign: 'center', margin: '14px 16px 0' }}>
              {MAX_SEATS_PER_BOOKING} sièges maximum · Vos places sont bloquées 10 min pendant le paiement
            </p>
          </div>
        )}

        {step === 'tariffs' && (
          <div className="page-pad stack" style={{ marginTop: 16 }}>
            <div className="card-ink">
              <p className="t-eyebrow">
                {seatCount} place{seatCount > 1 ? 's' : ''}
              </p>
              <p className="t-h2" style={{ marginTop: 6 }}>
                {seatLabels.join(' · ')}
              </p>
            </div>
            {TARIFFS.map((t) => (
              <div key={t.id} className="card row" style={{ justifyContent: 'space-between' }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: 'block', fontWeight: 800 }}>{t.label}</strong>
                  <span className="t-muted t-small">{t.hint}</span>
                  <div style={{ fontWeight: 900, marginTop: 4 }}>{formatPrice(t.price)}</div>
                </div>
                <div className="stepper">
                  <button
                    type="button"
                    aria-label={`Retirer un ${t.label}`}
                    disabled={counts[t.id] === 0}
                    onClick={() => changeCount(t.id, -1)}
                  >
                    −
                  </button>
                  <output aria-live="polite">{counts[t.id]}</output>
                  <button
                    type="button"
                    aria-label={`Ajouter un ${t.label}`}
                    disabled={assigned >= seatCount && (t.id === 'full' || counts.full === 0)}
                    onClick={() => changeCount(t.id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            {assigned !== seatCount && (
              <p className="t-small" style={{ fontWeight: 700 }}>
                Attribuez un tarif à chacune de vos {seatCount} places ({assigned}/{seatCount}).
              </p>
            )}
            <p className="t-muted t-small">Le prix final est calculé au moment de la réservation.</p>
          </div>
        )}
        <div className="spacer" />
      </IonContent>

      <IonFooter className="ion-no-border">
        <div className="action-bar">
          <div className="summary">
            <span className="t-eyebrow">
              {step === 'seats' ? `${seatCount} siège${seatCount > 1 ? 's' : ''}` : 'Total'}
            </span>
            <strong>{step === 'seats' ? seatLabels.slice(0, 4).join(' ') || '—' : formatPrice(total)}</strong>
          </div>
          {step === 'seats' ? (
            <button type="button" className="btn btn-primary" disabled={seatCount === 0} onClick={goToTariffs}>
              Continuer
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={assigned !== seatCount || submitting}
              onClick={() => void submit()}
            >
              {submitting ? <IonSpinner name="dots" /> : user ? 'Réserver' : 'Se connecter'}
            </button>
          )}
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default Seats;
