import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { calendarClearOutline } from 'ionicons/icons';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { api, type Screening } from '../api';
import DateStrip from '../components/DateStrip';
import Poster from '../components/Poster';
import Showtime from '../components/Showtime';
import { Empty, ErrorState, Loading } from '../components/States';
import { useAsync } from '../state/useAsync';
import { formatDuration, toDateKey } from '../utils/format';

const groupByMovie = (screenings: Screening[]) => {
  const groups = new Map<string, Screening[]>();
  screenings.forEach((s) => groups.set(s.movieId, [...(groups.get(s.movieId) ?? []), s]));
  return [...groups.values()];
};

const CinemaDetail: React.FC = () => {
  const { id = '' } = useParams();
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const cinema = useAsync(() => api.getCinema(id), [id]);
  const screenings = useAsync(() => api.listScreenings({ cinemaId: id, date }), [id, date]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/cinemas" text="" />
          </IonButtons>
          <IonTitle>{cinema.data?.name ?? ''}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cinema.error && <ErrorState message={cinema.error} onRetry={cinema.reload} />}
        {cinema.data && (
          <div className="section">
            <p className="t-eyebrow">{cinema.data.city}</p>
            <h1 className="t-display" style={{ marginTop: 6 }}>
              {cinema.data.name}
            </h1>
            <p className="t-muted t-small" style={{ marginTop: 8 }}>
              {cinema.data.address}
            </p>
          </div>
        )}
        <div style={{ marginTop: 8 }}>
          <DateStrip value={date} onChange={setDate} />
        </div>
        <div className="page-pad stack" style={{ marginTop: 16 }}>
          {screenings.loading && !screenings.data && <Loading />}
          {screenings.error && <ErrorState message={screenings.error} onRetry={screenings.reload} />}
          {screenings.data?.length === 0 && <Empty icon={calendarClearOutline} title="Aucune séance ce jour" />}
          {screenings.data &&
            groupByMovie(screenings.data).map((group) => {
              const movie = group[0].movie!;
              return (
                <section key={movie.id} className="card" style={{ display: 'flex', gap: 14 }}>
                  <Link to={`/movies/${movie.id}`} style={{ width: 84, flex: '0 0 auto' }} aria-label={movie.title}>
                    <Poster movie={movie} showTitle={false} />
                  </Link>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 className="t-h2" style={{ fontSize: 16 }}>
                      {movie.title}
                    </h3>
                    <p className="t-muted t-small" style={{ margin: '4px 0 10px' }}>
                      {formatDuration(movie.durationMinutes)} · {movie.genres.join(', ')}
                    </p>
                    <div className="showtimes">
                      {group.map((s) => (
                        <Showtime key={s.id} screening={s} />
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
        </div>
        <div className="spacer" />
      </IonContent>
    </IonPage>
  );
};

export default CinemaDetail;
