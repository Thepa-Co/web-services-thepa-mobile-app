import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { calendarClearOutline } from 'ionicons/icons';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { api, type Screening } from '../api';
import CityPill from '../components/CityPill';
import DateStrip from '../components/DateStrip';
import Poster from '../components/Poster';
import Showtime from '../components/Showtime';
import { Empty, ErrorState, Loading } from '../components/States';
import { useCity } from '../state/CityContext';
import { useAsync } from '../state/useAsync';
import { formatDuration, toDateKey } from '../utils/format';
import { posterArt } from '../utils/posterArt';

const groupByCinema = (screenings: Screening[]) => {
  const groups = new Map<string, Screening[]>();
  screenings.forEach((s) => groups.set(s.cinemaId, [...(groups.get(s.cinemaId) ?? []), s]));
  return [...groups.values()];
};

const MovieDetail: React.FC = () => {
  const { id = '' } = useParams();
  const { city } = useCity();
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const movie = useAsync(() => api.getMovie(id), [id]);
  const screenings = useAsync(() => api.listScreenings({ movieId: id, city, date }), [id, city, date]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/films" text="" />
          </IonButtons>
          <IonTitle>{movie.data?.title ?? ''}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {movie.loading && !movie.data && <Loading />}
        {movie.error && <ErrorState message={movie.error} onRetry={movie.reload} />}
        {movie.data && (
          <>
            <div style={{ position: 'relative', margin: '0 16px', borderRadius: 22, overflow: 'hidden' }}>
              <div style={{ ...posterArt(movie.data), position: 'absolute', inset: 0, filter: 'blur(2px)' }} />
              <div style={{ position: 'relative', display: 'flex', gap: 16, padding: 16, alignItems: 'flex-end' }}>
                <div style={{ width: 120, flex: '0 0 auto' }}>
                  <Poster movie={movie.data} showTitle={false} />
                </div>
                <div style={{ color: '#fff', minWidth: 0 }}>
                  <p className="t-eyebrow" style={{ color: 'var(--thepa-yellow)' }}>
                    {movie.data.genres.join(' · ')}
                  </p>
                  <h1 className="t-h1" style={{ marginTop: 6 }}>
                    {movie.data.title}
                  </h1>
                  <p className="t-small" style={{ margin: '8px 0 0', opacity: 0.9 }}>
                    {formatDuration(movie.data.durationMinutes)} · {movie.data.ageRating}
                  </p>
                </div>
              </div>
            </div>

            <div className="section">
              <p style={{ margin: 0, lineHeight: 1.5, fontWeight: 500 }}>{movie.data.synopsis}</p>
              <p className="t-small t-muted" style={{ marginTop: 12 }}>
                <strong style={{ color: 'var(--thepa-ink)' }}>De</strong> {movie.data.director}
                <br />
                <strong style={{ color: 'var(--thepa-ink)' }}>Avec</strong> {movie.data.cast.join(', ')}
              </p>
            </div>

            <div className="section" style={{ paddingLeft: 0, paddingRight: 0 }}>
              <div className="section-head page-pad">
                <h2 className="t-h2">Séances</h2>
                <CityPill />
              </div>
              <DateStrip value={date} onChange={setDate} />
            </div>

            <div className="page-pad stack" style={{ marginTop: 8 }}>
              {screenings.loading && !screenings.data && <Loading label="Recherche des séances…" />}
              {screenings.error && <ErrorState message={screenings.error} onRetry={screenings.reload} />}
              {screenings.data && screenings.data.length === 0 && (
                <Empty icon={calendarClearOutline} title="Pas de séance">
                  <p className="t-muted">Ce film n’est pas programmé à {city} ce jour-là.</p>
                </Empty>
              )}
              {screenings.data &&
                groupByCinema(screenings.data).map((group) => (
                  <section key={group[0].cinemaId} className="card" style={{ opacity: screenings.loading ? 0.5 : 1 }}>
                    <h3 className="t-h2" style={{ fontSize: 16 }}>
                      {group[0].cinema?.name}
                    </h3>
                    <p className="t-muted t-small" style={{ margin: '4px 0 12px' }}>
                      {group[0].cinema?.address}
                    </p>
                    <div className="showtimes">
                      {group.map((s) => (
                        <Showtime key={s.id} screening={s} />
                      ))}
                    </div>
                  </section>
                ))}
            </div>
            <div className="spacer" />
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default MovieDetail;
