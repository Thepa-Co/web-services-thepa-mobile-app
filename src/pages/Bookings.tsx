import {
  IonContent,
  IonHeader,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
} from '@ionic/react';
import { ticketOutline } from 'ionicons/icons';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { api, type Booking } from '../api';
import Poster from '../components/Poster';
import { Empty, ErrorState, Loading } from '../components/States';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../state/AuthContext';
import { useAsync } from '../state/useAsync';
import { formatLongDate, formatTime } from '../utils/format';

const isUpcoming = (b: Booking) =>
  (b.status === 'confirmed' || b.status === 'pending') &&
  !!b.screening &&
  new Date(b.screening.endsAt).getTime() > Date.now();

const BookingCard: React.FC<{ booking: Booking }> = ({ booking }) => {
  const s = booking.screening;
  const href = booking.status === 'pending' ? `/bookings/${booking.id}/checkout` : `/bookings/${booking.id}`;
  return (
    <Link to={href} className="card" style={{ display: 'flex', gap: 14, color: 'inherit', textDecoration: 'none' }}>
      {s?.movie && (
        <div style={{ width: 72, flex: '0 0 auto' }}>
          <Poster movie={s.movie} showTitle={false} />
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <StatusBadge status={booking.status} />
        <h3 className="t-h2" style={{ fontSize: 16, marginTop: 8 }}>
          {s?.movie?.title}
        </h3>
        {s && (
          <p className="t-small" style={{ margin: '4px 0 0', fontWeight: 600 }}>
            {formatLongDate(s.startsAt)} · {formatTime(s.startsAt)}
          </p>
        )}
        <p className="t-muted t-small" style={{ margin: '2px 0 0' }}>
          {s?.cinema?.name} · {booking.seats.length} place{booking.seats.length > 1 ? 's' : ''}
        </p>
      </div>
    </Link>
  );
};

const Bookings: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const bookings = useAsync(() => (user ? api.listUserBookings(user.id) : Promise.resolve([])), [user?.id]);

  useIonViewWillEnter(() => {
    if (user) void bookings.reload();
  }, [user, bookings.reload]);

  const list = (bookings.data ?? []).filter((b) => (tab === 'upcoming' ? isUpcoming(b) : !isUpcoming(b)));

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Mes billets</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {!user ? (
          <Empty icon={ticketOutline} title="Vos billets ici">
            <p className="t-muted">Connectez-vous pour retrouver vos réservations.</p>
            <Link to="/login?redirect=/tabs/billets" className="btn btn-primary" style={{ maxWidth: 280 }}>
              Se connecter
            </Link>
          </Empty>
        ) : (
          <>
            <IonRefresher slot="fixed" onIonRefresh={(e) => void bookings.reload().finally(() => e.detail.complete())}>
              <IonRefresherContent />
            </IonRefresher>
            <div className="hscroll" style={{ paddingTop: 8 }} role="tablist">
              <button
                type="button"
                role="tab"
                className="chip"
                aria-pressed={tab === 'upcoming'}
                aria-selected={tab === 'upcoming'}
                onClick={() => setTab('upcoming')}
              >
                À venir
              </button>
              <button
                type="button"
                role="tab"
                className="chip"
                aria-pressed={tab === 'past'}
                aria-selected={tab === 'past'}
                onClick={() => setTab('past')}
              >
                Historique
              </button>
            </div>
            <div className="page-pad stack" style={{ marginTop: 16 }}>
              {bookings.loading && !bookings.data && <Loading />}
              {bookings.error && <ErrorState message={bookings.error} onRetry={bookings.reload} />}
              {bookings.data && list.length === 0 && (
                <Empty icon={ticketOutline} title={tab === 'upcoming' ? 'Aucune séance prévue' : 'Pas d’historique'}>
                  {tab === 'upcoming' && (
                    <Link to="/tabs/films" className="btn btn-primary" style={{ maxWidth: 280 }}>
                      Voir les films
                    </Link>
                  )}
                </Empty>
              )}
              {list.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          </>
        )}
        <div className="spacer" />
      </IonContent>
    </IonPage>
  );
};

export default Bookings;
