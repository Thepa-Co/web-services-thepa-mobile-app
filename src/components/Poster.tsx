import type { Movie } from '../api';
import { posterArt } from '../utils/posterArt';

interface Props {
  movie: Movie;
  badge?: string;
  size?: 'md' | 'lg';
  showTitle?: boolean;
}

const Poster: React.FC<Props> = ({ movie, badge, size = 'md', showTitle = true }) => (
  <div className="poster" aria-label={`Affiche : ${movie.title}`} role="img">
    {movie.posterUrl ? (
      <img className="poster-img" src={movie.posterUrl} alt="" loading="lazy" />
    ) : (
      <div className="poster-art" style={posterArt(movie)} />
    )}
    {badge && <span className="poster-badge">{badge}</span>}
    {showTitle && !movie.posterUrl && (
      <>
        <div className="poster-title" style={size === 'lg' ? { fontSize: 26 } : undefined}>
          {movie.title}
        </div>
        <div className="poster-meta">{movie.genres[0]}</div>
      </>
    )}
  </div>
);

export default Poster;
