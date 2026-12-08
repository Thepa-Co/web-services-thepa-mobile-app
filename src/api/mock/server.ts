import { problem } from '../errors';
import type {
  Booking,
  BookingSeat,
  Movie,
  Room,
  Screening,
  SeatMap,
  SeatMapSeat,
  Session,
  Tariff,
  ThepaApi,
  User,
} from '../types';

import { generateScreenings, rng, SEED_CINEMAS, SEED_MOVIES, SEED_ROOMS, SEED_USERS } from './seed';

/**
 * Backend simulé : reproduit le contrat /v1 et les règles métier de la fiche de cadrage
 * (siège unique par séance, blocage 10 min, max 10 sièges, annulation ≥ 1 h, contrôle des billets).
 * Utilisé tant que VITE_API_URL n'est pas défini.
 */

const STORAGE_KEY = 'thepa.mock.v1';
const HOLD_MS = 10 * 60 * 1000;
const CANCEL_LIMIT_MS = 60 * 60 * 1000;
const MAX_SEATS = 10;
export const MOCK_PRICES: Record<Tariff, number> = { full: 1290, reduced: 990, child: 690 };

type StoredUser = User & { password: string };
interface State {
  users: StoredUser[];
  bookings: Booking[];
}

const load = (): State => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch {
    /* stockage indisponible : état en mémoire */
  }
  return { users: [...SEED_USERS], bookings: [] };
};

const rowLabel = (index: number) => String.fromCharCode(65 + index);
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const sameDay = (iso: string, date: string) => {
  const d = new Date(iso);
  const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return local === date;
};

export const createMockApi = (getToken: () => string | null, latencyMs = 250): ThepaApi => {
  const state = load();
  const screenings = generateScreenings(new Date());

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  };

  const delay = <T>(fn: () => T): Promise<T> =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(fn());
        } catch (err) {
          reject(err);
        }
      }, latencyMs);
    });

  const publicUser = ({ password: _password, ...user }: StoredUser): User => user;

  const currentUser = (): StoredUser => {
    const token = getToken();
    const user = token?.startsWith('mock.') ? state.users.find((u) => u.id === token.slice(5)) : undefined;
    if (!user) throw problem(401, 'Non authentifié', 'Connectez-vous pour continuer.');
    return user;
  };

  const session = (user: StoredUser): Session => ({ token: `mock.${user.id}`, user: publicUser(user) });

  const room = (id: string): Room => SEED_ROOMS.find((r) => r.id === id)!;
  const movie = (id: string): Movie => {
    const m = SEED_MOVIES.find((x) => x.id === id);
    if (!m) throw problem(404, 'Film introuvable');
    return m;
  };

  /** Libère les sièges des réservations non payées dans les 10 minutes. */
  const expirePending = () => {
    const now = Date.now();
    let changed = false;
    state.bookings.forEach((b) => {
      if (b.status === 'pending' && new Date(b.expiresAt).getTime() <= now) {
        b.status = 'expired';
        changed = true;
      }
    });
    if (changed) save();
  };

  const findScreening = (id: string): Screening => {
    const s = screenings.find((x) => x.id === id) ?? state.bookings.find((b) => b.screeningId === id)?.screening;
    if (!s) throw problem(404, 'Séance introuvable');
    return s;
  };

  const seatsOf = (r: Room): { id: string; row: string; number: number }[] =>
    Array.from({ length: r.rows }, (_, ri) =>
      Array.from({ length: r.columns }, (_, ci) => ({
        id: `${r.id}-${rowLabel(ri)}${ci + 1}`,
        row: rowLabel(ri),
        number: ci + 1,
      })),
    ).flat();

  /** Sièges déjà vendus avant l'ouverture de l'app (remplissage simulé, déterministe). */
  const presold = (s: Screening): Set<string> => {
    const random = rng(hash(s.id));
    const fill = 0.1 + random() * 0.55;
    return new Set(
      seatsOf(room(s.roomId))
        .filter(() => random() < fill)
        .map((seat) => seat.id),
    );
  };

  const seatStates = (s: Screening) => {
    expirePending();
    const taken = presold(s);
    const held = new Set<string>();
    state.bookings
      .filter((b) => b.screeningId === s.id)
      .forEach((b) => {
        if (b.status === 'confirmed' || b.status === 'used') b.seats.forEach((x) => taken.add(x.seatId));
        if (b.status === 'pending') b.seats.forEach((x) => held.add(x.seatId));
      });
    return { taken, held };
  };

  const enrich = (s: Screening, withRate = false): Screening => {
    const r = room(s.roomId);
    const result: Screening = {
      ...s,
      movie: movie(s.movieId),
      cinema: SEED_CINEMAS.find((c) => c.id === s.cinemaId),
      room: r,
    };
    if (withRate) {
      const { taken, held } = seatStates(s);
      result.occupancyRate = (taken.size + held.size) / (r.rows * r.columns);
    }
    return result;
  };

  const ownBooking = (id: string): Booking => {
    expirePending();
    const booking = state.bookings.find((b) => b.id === id);
    if (!booking) throw problem(404, 'Réservation introuvable');
    const user = currentUser();
    if (booking.userId !== user.id && user.role !== 'admin') {
      throw problem(403, 'Accès refusé', "Cette réservation n'est pas la vôtre.");
    }
    return booking;
  };

  const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const ticketCode = () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const pick = () => alphabet[Math.floor(Math.random() * alphabet.length)];
    return `THP-${Array.from({ length: 4 }, pick).join('')}-${Array.from({ length: 4 }, pick).join('')}`;
  };

  return {
    login: (email, password) =>
      delay(() => {
        const user = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user || user.password !== password) {
          throw problem(401, 'Identifiants invalides', 'E-mail ou mot de passe incorrect.');
        }
        return session(user);
      }),

    register: (input) =>
      delay(() => {
        const email = input.email.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw problem(400, 'Requête invalide', 'E-mail invalide.');
        if (input.password.length < 8) {
          throw problem(400, 'Requête invalide', 'Le mot de passe doit contenir au moins 8 caractères.');
        }
        if (state.users.some((u) => u.email === email)) {
          throw problem(409, 'Conflit', 'Un compte existe déjà avec cet e-mail.');
        }
        const user: StoredUser = {
          id: uid('u'),
          email,
          password: input.password,
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          role: 'user',
          cinemaId: null,
        };
        state.users.push(user);
        save();
        return session(user);
      }),

    me: () => delay(() => publicUser(currentUser())),

    listMovies: (q = {}) =>
      delay(() => {
        let list = SEED_MOVIES;
        if (q.city || q.date) {
          const cinemaIds = new Set(SEED_CINEMAS.filter((c) => !q.city || c.city === q.city).map((c) => c.id));
          const now = Date.now();
          const ids = new Set(
            screenings
              .filter((s) => cinemaIds.has(s.cinemaId) && (!q.date || sameDay(s.startsAt, q.date)))
              .filter((s) => new Date(s.startsAt).getTime() > now)
              .map((s) => s.movieId),
          );
          list = list.filter((m) => ids.has(m.id));
        }
        if (q.genre) list = list.filter((m) => m.genres.includes(q.genre!));
        if (q.sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        if (q.sort === 'releaseDate') list = [...list].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
        const page = q.page ?? 1;
        const limit = q.limit ?? 20;
        return { data: list.slice((page - 1) * limit, page * limit), page, limit, total: list.length };
      }),

    getMovie: (id) => delay(() => movie(id)),

    listCinemas: (city) => delay(() => SEED_CINEMAS.filter((c) => !city || c.city === city)),

    getCinema: (id) =>
      delay(() => {
        const cinema = SEED_CINEMAS.find((c) => c.id === id);
        if (!cinema) throw problem(404, 'Cinéma introuvable');
        return cinema;
      }),

    listScreenings: (q) =>
      delay(() => {
        const cityCinemas = q.city ? new Set(SEED_CINEMAS.filter((c) => c.city === q.city).map((c) => c.id)) : null;
        return screenings
          .filter((s) => !q.movieId || s.movieId === q.movieId)
          .filter((s) => !q.cinemaId || s.cinemaId === q.cinemaId)
          .filter((s) => !cityCinemas || cityCinemas.has(s.cinemaId))
          .filter((s) => !q.date || sameDay(s.startsAt, q.date))
          .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
          .map((s) => enrich(s, true));
      }),

    getScreening: (id) => delay(() => enrich(findScreening(id), true)),

    getSeatMap: (id) =>
      delay((): SeatMap => {
        const s = findScreening(id);
        const r = room(s.roomId);
        const { taken, held } = seatStates(s);
        const seats: SeatMapSeat[] = seatsOf(r).map((seat) => ({
          ...seat,
          status: taken.has(seat.id) ? 'taken' : held.has(seat.id) ? 'held' : 'free',
        }));
        return { screeningId: s.id, rows: r.rows, columns: r.columns, seats };
      }),

    createBooking: (screeningId, requested) =>
      delay(() => {
        const user = currentUser();
        const s = findScreening(screeningId);
        if (new Date(s.startsAt).getTime() <= Date.now()) {
          throw problem(422, 'Séance passée', 'Cette séance a déjà commencé.');
        }
        if (requested.length === 0 || requested.length > MAX_SEATS) {
          throw problem(422, 'Nombre de sièges invalide', `Vous pouvez réserver entre 1 et ${MAX_SEATS} sièges.`);
        }
        const allSeats = new Map(seatsOf(room(s.roomId)).map((x) => [x.id, x]));
        const { taken, held } = seatStates(s);
        const seats: BookingSeat[] = requested.map(({ seatId, tariff }) => {
          const seat = allSeats.get(seatId);
          if (!seat) throw problem(400, 'Requête invalide', `Siège ${seatId} inconnu dans cette salle.`);
          if (taken.has(seatId) || held.has(seatId)) {
            throw problem(409, 'Siège indisponible', `Le siège ${seat.row}${seat.number} vient d'être réservé.`);
          }
          return { seatId, row: seat.row, number: seat.number, tariff, price: MOCK_PRICES[tariff] };
        });
        const now = Date.now();
        const booking: Booking = {
          id: uid('b'),
          userId: user.id,
          screeningId: s.id,
          status: 'pending',
          seats,
          totalPrice: seats.reduce((sum, x) => sum + x.price, 0),
          expiresAt: new Date(now + HOLD_MS).toISOString(),
          ticketCode: null,
          createdAt: new Date(now).toISOString(),
          screening: enrich(s),
        };
        state.bookings.push(booking);
        save();
        return booking;
      }),

    payBooking: (bookingId, input) =>
      delay(() => {
        const booking = ownBooking(bookingId);
        if (booking.status === 'expired') {
          throw problem(422, 'Réservation expirée', 'Le délai de 10 minutes est dépassé, vos sièges ont été libérés.');
        }
        if (booking.status !== 'pending') {
          throw problem(422, 'Transition interdite', 'Cette réservation a déjà été traitée.');
        }
        if (input.cardNumber.replace(/\s/g, '').length < 16) {
          throw problem(400, 'Requête invalide', 'Numéro de carte invalide.');
        }
        booking.status = 'confirmed';
        booking.ticketCode = ticketCode();
        save();
        return {
          id: uid('p'),
          bookingId,
          amount: booking.totalPrice,
          status: 'succeeded' as const,
          createdAt: new Date().toISOString(),
        };
      }),

    listUserBookings: (userId) =>
      delay(() => {
        const user = currentUser();
        if (user.id !== userId && user.role !== 'admin') throw problem(403, 'Accès refusé');
        expirePending();
        return state.bookings.filter((b) => b.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }),

    getBooking: (id) => delay(() => ownBooking(id)),

    cancelBooking: (id) =>
      delay(() => {
        const booking = ownBooking(id);
        if (booking.status !== 'confirmed') {
          throw problem(422, 'Transition interdite', 'Seule une réservation confirmée peut être annulée.');
        }
        const startsAt = new Date(findScreening(booking.screeningId).startsAt).getTime();
        if (startsAt - Date.now() < CANCEL_LIMIT_MS) {
          throw problem(422, 'Annulation impossible', "L'annulation est possible jusqu'à 1 h avant la séance.");
        }
        booking.status = 'cancelled';
        save();
        return booking;
      }),

    checkIn: (code) =>
      delay(() => {
        const user = currentUser();
        if (user.role === 'user') throw problem(403, 'Accès refusé', 'Réservé au personnel du cinéma.');
        expirePending();
        const booking = state.bookings.find((b) => b.ticketCode === code.trim().toUpperCase());
        if (!booking) throw problem(404, 'Billet inconnu', 'Aucun billet ne correspond à ce code.');
        const s = findScreening(booking.screeningId);
        if (user.role === 'staff' && s.cinemaId !== user.cinemaId) {
          throw problem(403, 'Mauvais cinéma', "Ce billet n'est pas valable dans votre cinéma.");
        }
        if (booking.status === 'used') throw problem(409, 'Billet déjà scanné', 'Ce billet a déjà été utilisé.');
        if (booking.status !== 'confirmed') {
          throw problem(422, 'Billet non valide', `Statut de la réservation : ${booking.status}.`);
        }
        booking.status = 'used';
        save();
        return { booking, checkedInAt: new Date().toISOString() };
      }),
  };
};
