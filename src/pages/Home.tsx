import { IonContent, IonHeader, IonPage, IonRefresher, IonRefresherContent, IonToolbar } from '@ionic/react';
import { filmOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api';
import CityPill from '../components/CityPill';
import DateStrip from '../components/DateStrip';
import Logo from '../components/Logo';
import Poster from '../components/Poster';
import { Empty, ErrorState } from '../components/States';
import { useCity } from '../state/CityContext';
import { useAsync } from '../state/useAsync';
import { formatDuration, toDateKey } from '../utils/format';
import { posterArt } from '../utils/posterArt';

const GENRES = [
  'Action',
  'Animation',
  'Comédie',
  'Drame',
  'Famille',
  'Horreur',
  'Romance',
  'Science-fiction',
  'Thriller',
];

const isNew = (releaseDate: string) => Date.now() - new Date(releaseDate).getTime() < 8 * 24 * 3600 * 1000;

const Home: React.FC = () => {
  const { city } = useCity();
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const [genre, setGenre] = useState<string | null>(null);

  const movies = useAsync(
    () => api.listMovies({ city, date, genre: genre ?? undefined, sort: 'releaseDate', limit: 50 }),
    [city, date, genre],
  );
  const list = useMemo(() => movies.data?.data ?? [], [movies.data]);
  const featured = !genre ? list[0] : undefined;
  const grid = featured ? list.slice(1) : list;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Logo />
            <CityPill />
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={(e) => void movies.reload().finally(() => e.detail.complete())}>
          <IonRefresherContent />
        </IonRefresher>

        {featured && (
          <Link to={`/movies/${featured.id}`} className="hero" aria-label={`À la une : ${featured.title}`}>
            <div className="poster-art" style={posterArt(featured)} />
            <p className="t-eyebrow" style={{ color: 'var(--thepa-yellow)' }}>
              {isNew(featured.releaseDate) ? 'Nouveauté' : 'À la une'} · {featured.genres.join(' · ')}
            </p>
            <h1 className="t-display" style={{ marginTop: 8 }}>
              {featured.title}
            </h1>
            <p className="t-small" style={{ opacity: 0.85, margin: '8px 0 0' }}>
              {formatDuration(featured.durationMinutes)} · {featured.ageRating} · de {featured.director}
            </p>
            <span className="hero-cta">Réserver</span>
          </Link>
        )}

        <div className="section" style={{ paddingLeft: 0, paddingRight: 0 }}>
          <div className="section-head page-pad">
            <h2 className="t-h2">Séances</h2>
            <span className="t-muted t-small">{city}</span>
          </div>
          <DateStrip value={date} onChange={setDate} />
          <div className="hscroll" style={{ marginTop: 12 }} role="group" aria-label="Filtrer par genre">
            <button type="button" className="chip" aria-pressed={genre === null} onClick={() => setGenre(null)}>
              Tous
            </button>
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                className="chip"
                aria-pressed={genre === g}
                onClick={() => setGenre(genre === g ? null : g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="section-head page-pad" style={{ marginTop: 12 }}>
          <h2 className="t-h2">À l’affiche</h2>
          {movies.data && <span className="t-muted t-small">{movies.data.total} films</span>}
        </div>

        {movies.error && <ErrorState message={movies.error} onRetry={movies.reload} />}

        {movies.loading && !movies.data && (
          <div className="poster-grid">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '2 / 3' }} />
            ))}
          </div>
        )}

        {movies.data && list.length === 0 && (
          <Empty icon={filmOutline} title="Aucune séance">
            <p className="t-muted">Pas de film programmé ce jour-là à {city}. Essayez une autre date.</p>
          </Empty>
        )}

        <div className="poster-grid" style={{ opacity: movies.loading ? 0.5 : 1 }}>
          {grid.map((movie) => (
            <Link key={movie.id} to={`/movies/${movie.id}`} className="poster-card">
              <Poster movie={movie} badge={isNew(movie.releaseDate) ? 'Nouveau' : undefined} />
              <div className="below">
                <strong>{movie.title}</strong>
                <span>
                  {formatDuration(movie.durationMinutes)} · {movie.genres[0]}
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="spacer" />
      </IonContent>
    </IonPage>
  );
};

export default Home;
