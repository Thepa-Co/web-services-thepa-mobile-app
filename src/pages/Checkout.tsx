import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { lockClosed, timeOutline } from 'ionicons/icons';
import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';

import { TARIFFS, api, errorMessage } from '../api';
import { ErrorState, Loading } from '../components/States';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../state/useAsync';
import { useNow } from '../state/useNow';
import { formatCountdown, formatLongDate, formatPrice, formatTime } from '../utils/format';

const formatCard = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

const Checkout: React.FC = () => {
  const { id = '' } = useParams();
  const router = useIonRouter();
  const booking = useAsync(() => api.getBooking(id), [id]);
  const now = useNow();

  const [card, setCard] = useState({ holder: '', cardNumber: '4242 4242 4242 4242', expiry: '12/29', cvc: '123' });
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const b = booking.data;
  const remaining = b ? new Date(b.expiresAt).getTime() - now : 0;
  const expired = !!b && (b.status === 'expired' || (b.status === 'pending' && remaining <= 0));
  const s = b?.screening;

  // Déjà payée : on affiche directement le billet.
  useEffect(() => {
    if (b && (b.status === 'confirmed' || b.status === 'used')) router.push(`/bookings/${b.id}`, 'forward', 'replace');
  }, [b, router]);

  const pay = async (e: FormEvent) => {
    e.preventDefault();
    if (!b) return;
    setError(null);
    setPaying(true);
    try {
      await api.payBooking(b.id, card);
      router.push(`/bookings/${b.id}`, 'forward', 'replace');
    } catch (err) {
      setError(errorMessage(err));
      void booking.reload();
    } finally {
      setPaying(false);
    }
  };

  const byTariff = TARIFFS.map((t) => ({ ...t, seats: b?.seats.filter((x) => x.tariff === t.id) ?? [] })).filter(
    (t) => t.seats.length > 0,
  );

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/billets" text="" />
          </IonButtons>
          <IonTitle>Paiement</IonTitle>
          {b?.status === 'pending' && !expired && (
            <div slot="end" className={`timer${remaining < 60_000 ? ' low' : ''}`} role="timer" aria-live="off">
              <IonIcon icon={timeOutline} aria-hidden />
              {formatCountdown(remaining)}
            </div>
          )}
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {booking.loading && !b && <Loading />}
        {booking.error && <ErrorState message={booking.error} onRetry={booking.reload} />}
        {b && s && (
          <form id="pay-form" className="page-pad stack" onSubmit={(e) => void pay(e)} style={{ paddingTop: 4 }}>
            <div className="card-ink">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <p className="t-eyebrow">Récapitulatif</p>
                <StatusBadge status={expired ? 'expired' : b.status} />
              </div>
              <h1 className="t-h1" style={{ marginTop: 10 }}>
                {s.movie?.title}
              </h1>
              <p className="t-small" style={{ margin: '6px 0 0', fontWeight: 600 }}>
                {s.cinema?.name} · {s.room?.name}
              </p>
              <p className="t-small" style={{ margin: '2px 0 0', fontWeight: 600 }}>
                {formatLongDate(s.startsAt)} · {formatTime(s.startsAt)} · {s.version}
              </p>
              <div className="divider" style={{ background: 'rgba(255,199,44,.25)' }} />
              {byTariff.map((t) => (
                <div key={t.id} className="row" style={{ justifyContent: 'space-between', fontWeight: 600 }}>
                  <span>
                    {t.seats.length} × {t.label}{' '}
                    <span className="t-muted t-small">({t.seats.map((x) => `${x.row}${x.number}`).join(', ')})</span>
                  </span>
                  <span>{formatPrice(t.seats.reduce((sum, x) => sum + x.price, 0))}</span>
                </div>
              ))}
              <div className="divider" style={{ background: 'rgba(255,199,44,.25)' }} />
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="t-h2">Total</span>
                <span className="t-h1">{formatPrice(b.totalPrice)}</span>
              </div>
            </div>

            {expired ? (
              <div className="card stack" role="alert">
                <p className="t-h2">Temps écoulé</p>
                <p className="t-muted" style={{ margin: 0 }}>
                  Vos sièges étaient bloqués 10 minutes. Ils ont été libérés, vous pouvez recommencer votre réservation.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => router.push(`/screenings/${b.screeningId}/seats`, 'back', 'replace')}
                >
                  Choisir à nouveau
                </button>
              </div>
            ) : (
              b.status === 'pending' && (
                <>
                  <div className="row" style={{ marginTop: 8 }}>
                    <IonIcon icon={lockClosed} aria-hidden />
                    <h2 className="t-h2">Carte bancaire</h2>
                  </div>
                  <p className="t-muted t-small" style={{ margin: 0 }}>
                    Paiement simulé : aucune somme n’est débitée.
                  </p>
                  <div className="field">
                    <label htmlFor="holder">Titulaire</label>
                    <input
                      id="holder"
                      autoComplete="cc-name"
                      placeholder="Prénom Nom"
                      value={card.holder}
                      onChange={(e) => setCard({ ...card, holder: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="cardNumber">Numéro de carte</label>
                    <input
                      id="cardNumber"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={card.cardNumber}
                      onChange={(e) => setCard({ ...card, cardNumber: formatCard(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
                    <div className="field" style={{ flex: 1 }}>
                      <label htmlFor="expiry">Expiration</label>
                      <input
                        id="expiry"
                        placeholder="MM/AA"
                        autoComplete="cc-exp"
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: e.target.value.slice(0, 5) })}
                        required
                      />
                    </div>
                    <div className="field" style={{ flex: 1 }}>
                      <label htmlFor="cvc">CVC</label>
                      <input
                        id="cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        value={card.cvc}
                        onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        required
                      />
                    </div>
                  </div>
                  {error && (
                    <div className="form-error" role="alert">
                      {error}
                    </div>
                  )}
                </>
              )
            )}
            {b.status === 'cancelled' && <p className="t-muted">Cette réservation a été annulée.</p>}
          </form>
        )}
        <div className="spacer" />
      </IonContent>
      {b?.status === 'pending' && !expired && (
        <IonFooter className="ion-no-border">
          <div className="action-bar">
            <div className="summary">
              <span className="t-eyebrow">À payer</span>
              <strong>{formatPrice(b.totalPrice)}</strong>
            </div>
            <button type="submit" form="pay-form" className="btn btn-primary" disabled={paying}>
              {paying ? <IonSpinner name="dots" /> : 'Payer'}
            </button>
          </div>
        </IonFooter>
      )}
    </IonPage>
  );
};

export default Checkout;
