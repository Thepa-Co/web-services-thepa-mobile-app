import type { Cinema, Movie, Room, Screening, ScreeningVersion, User } from '../types';

/** Catalogue fictif utilisé par le backend simulé. */

export const SEED_USERS: (User & { password: string })[] = [
  {
    id: 'u-1',
    email: 'user@thepa.fr',
    password: 'thepa1234',
    firstName: 'Camille',
    lastName: 'Martin',
    role: 'user',
    cinemaId: null,
  },
  {
    id: 'u-2',
    email: 'staff@thepa.fr',
    password: 'thepa1234',
    firstName: 'Nora',
    lastName: 'Benali',
    role: 'staff',
    cinemaId: 'c-1',
  },
  {
    id: 'u-3',
    email: 'admin@thepa.fr',
    password: 'thepa1234',
    firstName: 'Alex',
    lastName: 'Durand',
    role: 'admin',
    cinemaId: null,
  },
];

export const SEED_CINEMAS: Cinema[] = [
  { id: 'c-1', name: 'Thépa Bastille', city: 'Paris', address: '12 rue du Faubourg, 75011 Paris' },
  { id: 'c-2', name: 'Thépa Montparnasse', city: 'Paris', address: '48 boulevard Edgar, 75014 Paris' },
  { id: 'c-3', name: 'Thépa Confluence', city: 'Lyon', address: '3 quai des Arts, 69002 Lyon' },
  { id: 'c-4', name: 'Thépa Bellecour', city: 'Lyon', address: '20 place Royale, 69002 Lyon' },
  { id: 'c-5', name: 'Thépa Vieux-Port', city: 'Marseille', address: '7 quai du Port, 13002 Marseille' },
  { id: 'c-6', name: 'Thépa Chartrons', city: 'Bordeaux', address: '15 cours Médoc, 33300 Bordeaux' },
];

export const SEED_ROOMS: Room[] = SEED_CINEMAS.flatMap((cinema, ci) =>
  [0, 1, 2].map((ri) => ({
    id: `r-${ci + 1}-${ri + 1}`,
    cinemaId: cinema.id,
    name: `Salle ${ri + 1}`,
    rows: [10, 8, 12][(ci + ri) % 3],
    columns: [14, 12, 16][(ci + ri) % 3],
  })),
);

export const SEED_MOVIES: Movie[] = [
  {
    id: 'm-1',
    title: 'Les Marées Noires',
    synopsis:
      "Sur une île bretonne coupée du continent par la tempête, une gardienne de phare découvre que les naufrages qui frappent la côte depuis des décennies n'ont rien d'accidentel.",
    genres: ['Thriller', 'Drame'],
    durationMinutes: 118,
    releaseDate: '2026-11-04',
    ageRating: '12+',
    director: 'Inès Garnier',
    cast: ['Léa Morel', 'Karim Saadi', 'Paul Lefèvre'],
    posterUrl: null,
  },
  {
    id: 'm-2',
    title: 'Orbite Basse',
    synopsis:
      "Quand la station orbitale Atlas perd tout contact avec la Terre, cinq ingénieurs ont 72 heures pour comprendre pourquoi la planète s'est tue.",
    genres: ['Science-fiction', 'Action'],
    durationMinutes: 134,
    releaseDate: '2026-10-28',
    ageRating: 'Tous publics',
    director: 'Maxime Roux',
    cast: ['Sofia Lindqvist', 'Omar Haddad', 'Julie Caron'],
    posterUrl: null,
  },
  {
    id: 'm-3',
    title: 'Le Grand Bazar de Mamie Jo',
    synopsis:
      'Pour sauver la brocante familiale, une grand-mère excentrique embarque ses trois petits-enfants dans une tournée des vide-greniers de France.',
    genres: ['Comédie', 'Famille'],
    durationMinutes: 96,
    releaseDate: '2026-11-11',
    ageRating: 'Tous publics',
    director: 'Hugo Besson',
    cast: ['Josiane Petit', 'Noé Laurent', 'Mila Fontaine'],
    posterUrl: null,
  },
  {
    id: 'm-4',
    title: 'Kintsugi',
    synopsis:
      'À Kyoto, un restaurateur de céramiques français tente de recoller les morceaux de sa vie après la disparition de son frère.',
    genres: ['Drame', 'Romance'],
    durationMinutes: 109,
    releaseDate: '2026-10-21',
    ageRating: 'Tous publics',
    director: 'Clara Ishikawa',
    cast: ['Antoine Mercier', 'Yuki Tanaka'],
    posterUrl: null,
  },
  {
    id: 'm-5',
    title: 'Nuit Fauve',
    synopsis:
      "Une équipe de braqueurs prend en otage le dernier train de nuit Paris–Nice. Mais l'un des passagers n'est pas celui qu'il prétend être.",
    genres: ['Action', 'Thriller'],
    durationMinutes: 124,
    releaseDate: '2026-11-18',
    ageRating: '16+',
    director: 'Samuel Okoye',
    cast: ['Marc Delaunay', 'Aïcha Diallo', 'Thomas Weber'],
    posterUrl: null,
  },
  {
    id: 'm-6',
    title: 'Pip et la Forêt Lumière',
    synopsis:
      "Un petit renard curieux part à la recherche de la dernière luciole de la forêt pour rallumer les étoiles avant l'hiver.",
    genres: ['Animation', 'Famille'],
    durationMinutes: 88,
    releaseDate: '2026-10-14',
    ageRating: 'Tous publics',
    director: 'Lou Perrin',
    cast: ['Voix : Emma Riva', 'Voix : Basile Noir'],
    posterUrl: null,
  },
  {
    id: 'm-7',
    title: 'Ce Qui Reste',
    synopsis:
      'Trois sœurs se retrouvent dans la maison de leur enfance pour la vendre. Un dernier été, et des secrets qui refont surface.',
    genres: ['Drame'],
    durationMinutes: 102,
    releaseDate: '2026-11-04',
    ageRating: 'Tous publics',
    director: 'Agathe Vidal',
    cast: ['Lucie Brun', 'Sarah Klein', 'Manon Roche'],
    posterUrl: null,
  },
  {
    id: 'm-8',
    title: 'Le Manoir des Échos',
    synopsis:
      "Une équipe de youtubeurs passe une nuit dans un manoir abandonné du Périgord. Chaque bruit qu'ils font leur revient… avec un temps d'avance.",
    genres: ['Horreur', 'Thriller'],
    durationMinutes: 99,
    releaseDate: '2026-10-31',
    ageRating: '16+',
    director: 'Victor Lemaire',
    cast: ['Jade Moulin', 'Enzo Faure', 'Ryan Costa'],
    posterUrl: null,
  },
];

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export const rng =
  (seed: number): (() => number) =>
  () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

const QUARTER = 15 * 60 * 1000;
const roundUpToQuarter = (ms: number) => Math.ceil(ms / QUARTER) * QUARTER;

/**
 * Programme 7 jours de séances à partir d'aujourd'hui.
 * Les séances d'une salle s'enchaînent sans chevauchement (durée + 15 min de battement).
 */
export const generateScreenings = (today: Date): Screening[] => {
  const screenings: Screening[] = [];
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);

  for (let day = 0; day < 7; day += 1) {
    SEED_ROOMS.forEach((room, roomIndex) => {
      const dayStart = new Date(start);
      dayStart.setDate(start.getDate() + day);
      const dayKey = `${dayStart.getFullYear()}${String(dayStart.getMonth() + 1).padStart(2, '0')}${String(dayStart.getDate()).padStart(2, '0')}`;
      const random = rng(Number(dayKey) * 100 + roomIndex);
      let cursor = dayStart.getTime() + (10 * 60 + 30 + Math.floor(random() * 4) * 15) * 60 * 1000;
      const dayEnd = dayStart.getTime() + 23 * 60 * 60 * 1000;
      let slot = 0;

      while (cursor < dayEnd) {
        const movie = SEED_MOVIES[Math.floor(random() * SEED_MOVIES.length)];
        const startsAt = cursor;
        const endsAt = startsAt + movie.durationMinutes * 60 * 1000;
        const version: ScreeningVersion = random() < 0.25 ? 'VOST' : 'VF';
        screenings.push({
          id: `s-${dayKey}-${room.id}-${slot}`,
          movieId: movie.id,
          roomId: room.id,
          cinemaId: room.cinemaId,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
          version,
        });
        cursor = roundUpToQuarter(endsAt + 15 * 60 * 1000 + Math.floor(random() * 3) * QUARTER);
        slot += 1;
      }
    });
  }
  return screenings;
};
