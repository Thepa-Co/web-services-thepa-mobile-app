import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { api, errorMessage } from '../api';
import { ErrorState, Loading } from '../components/States';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../state/useAsync';
import { useNow } from '../state/useNow';
import { formatDuration, formatLongDate, formatPrice, formatTime } from '../utils/format';

const CANCEL_LIMIT_MS = 60 * 60 * 1000;

const Ticket: React.FC = () => {
  const { id = '' } = useParams();
  const router = useIonRouter();
  const booking = useAsync(() => api.getBooking(id), [id]);
  const [alert] = useIonAlert();
  const [toast] = useIonToast();
  const [cancelling, setCancelling] = useState(false);
  const now = useNow(30_000);

  const b = booking.data;
  const s = b?.screening;
  const canCancel = b?.status === 'confirmed' && !!s && new Date(s.startsAt).getTime() - now >= CANCEL_LIMIT_MS;

  const cancel = () =>
    void alert({
      header: 'Annuler la réservation ?',
      message: 'Vos places seront remises en vente.',
      buttons: [
        { text: 'Garder', role: 'cancel' },
        {
          text: 'Annuler',
          role: 'destructive',
          handler: async () => {
            setCancelling(true);
            try {
              await api.cancelBooking(id);
              void toast({ message: 'Réservation annulée.', duration: 2000, color: 'primary' });
              await booking.reload();
            } catch (err) {
              void toast({ message: errorMessage(err), duration: 3000, color: 'danger' });
            } finally {
              setCancelling(false);
            }
          },
        },
      ],
    });

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/billets" text="" />
          </IonButtons>
          <IonTitle>Votre billet</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {booking.loading && !b && <Loading />}
        {booking.error && <ErrorState message={booking.error} onRetry={booking.reload} />}
        {b && s && (
          <div className="page-pad stack" style={{ paddingTop: 4 }}>
            <article className="ticket" aria-label="Billet électronique">
              <div className="ticket-top">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="logo" style={{ color: 'var(--thepa-yellow)', fontSize: 20 }}>
                    thépa
                    <span className="dot" style={{ background: 'var(--thepa-yellow)', width: 6, height: 6 }} />
                  </span>
                  <StatusBadge status={b.status} />
                </div>
                <h1 className="t-h1" style={{ marginTop: 16 }}>
                  {s.movie?.title}
                </h1>
                <p className="t-small" style={{ margin: '6px 0 0', opacity: 0.8 }}>
                  {s.version}
                  {s.movie && <> · {formatDuration(s.movie.durationMinutes)}</>} · {s.movie?.ageRating}
                </p>
                <div className="ticket-grid">
                  <div>
                    <p className="t-eyebrow">Date</p>
                    <strong>{formatLongDate(s.startsAt).split(' ').slice(0, 2).join(' ')}</strong>
                  </div>
                  <div>
                    <p className="t-eyebrow">Heure</p>
                    <strong>{formatTime(s.startsAt)}</strong>
                  </div>
                  <div>
                    <p className="t-eyebrow">Salle</p>
                    <strong>{s.room?.name.replace('Salle ', '')}</strong>
                  </div>
                </div>
                <div style={{ marginTop: 14 }}>
                  <p className="t-eyebrow" style={{ color: 'rgba(255,199,44,.6)' }}>
                    Sièges
                  </p>
                  <strong style={{ fontSize: 16, fontWeight: 900 }}>
                    {b.seats.map((x) => `${x.row}${x.number}`).join(' · ')}
                  </strong>
                </div>
              </div>
              <div className="ticket-cut" />
              <div className="ticket-bottom">
                {b.ticketCode && (b.status === 'confirmed' || b.status === 'used') ? (
                  <>
                    <div className="qr" style={{ opacity: b.status === 'used' ? 0.35 : 1 }}>
                      <QRCodeSVG value={b.ticketCode} size={180} bgColor="#ffc72c" fgColor="#111111" level="M" />
                    </div>
                    <span className="code">{b.ticketCode}</span>
                    <span className="t-small" style={{ opacity: 0.7, textAlign: 'center' }}>
                      {b.status === 'used'
                        ? 'Billet déjà présenté à l’entrée.'
                        : 'Présentez ce code à la borne à l’entrée de la salle.'}
                    </span>
                  </>
                ) : (
                  <span className="t-small" style={{ opacity: 0.7, textAlign: 'center' }}>
                    {b.status === 'pending' ? 'Paiement en attente.' : 'Ce billet n’est plus valable.'}
                  </span>
                )}
              </div>
            </article>

            <div className="card">
              <p className="t-eyebrow">{s.cinema?.name}</p>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{s.cinema?.address}</p>
              <div className="divider" />
              <div className="row" style={{ justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Total payé</span>
                <span>{formatPrice(b.totalPrice)}</span>
              </div>
            </div>

            {b.status === 'pending' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => router.push(`/bookings/${b.id}/checkout`, 'forward', 'replace')}
              >
                Finaliser le paiement
              </button>
            )}
            {canCancel && (
              <button type="button" className="btn btn-danger" disabled={cancelling} onClick={cancel}>
                {cancelling ? <IonSpinner name="dots" /> : 'Annuler la réservation'}
              </button>
            )}
            {b.status === 'confirmed' && !canCancel && (
              <p className="t-muted t-small" style={{ textAlign: 'center' }}>
                L’annulation n’est plus possible moins d’1 h avant la séance.
              </p>
            )}
          </div>
        )}
        <div className="spacer" />
      </IonContent>
    </IonPage>
  );
};

export default Ticket;
