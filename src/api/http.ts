import { ApiError } from './errors';
import type {
  Booking,
  CheckIn,
  Cinema,
  Movie,
  MovieQuery,
  Paginated,
  Payment,
  PaymentInput,
  Problem,
  RegisterInput,
  Screening,
  ScreeningQuery,
  SeatMap,
  Session,
  Tariff,
  ThepaApi,
  User,
} from './types';

type TokenGetter = () => string | null;

const query = (params: Record<string, string | number | undefined>): string => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const s = search.toString();
  return s ? `?${s}` : '';
};

/** Client de l'API REST Thépa (préfixe /v1, erreurs RFC 7807). */
export const createHttpApi = (baseUrl: string, getToken: TokenGetter): ThepaApi => {
  const root = `${baseUrl.replace(/\/$/, '')}/v1`;

  const request = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const res = await fetch(`${root}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (res.status === 204) return undefined as T;

    const isJson = (res.headers.get('content-type') ?? '').includes('json');
    const payload: unknown = isJson ? await res.json() : null;

    if (!res.ok) {
      const p = (payload ?? {}) as Partial<Problem>;
      throw new ApiError({
        type: p.type,
        title: p.title ?? res.statusText ?? 'Erreur',
        status: res.status,
        detail: p.detail,
        errors: p.errors,
      });
    }
    return payload as T;
  };

  return {
    login: (email, password) => request<Session>('POST', '/auth/login', { email, password }),
    register: (input: RegisterInput) => request<Session>('POST', '/auth/register', input),
    me: () => request<User>('GET', '/auth/me'),
    listMovies: (q: MovieQuery = {}) => request<Paginated<Movie>>('GET', `/movies${query({ ...q })}`),
    getMovie: (id) => request<Movie>('GET', `/movies/${id}`),
    listCinemas: (city) => request<Cinema[]>('GET', `/cinemas${query({ city })}`),
    getCinema: (id) => request<Cinema>('GET', `/cinemas/${id}`),
    listScreenings: (q: ScreeningQuery) => request<Screening[]>('GET', `/screenings${query({ ...q })}`),
    getScreening: (id) => request<Screening>('GET', `/screenings/${id}`),
    getSeatMap: (id) => request<SeatMap>('GET', `/screenings/${id}/seats`),
    createBooking: (screeningId, seats: { seatId: string; tariff: Tariff }[]) =>
      request<Booking>('POST', `/screenings/${screeningId}/bookings`, { seats }),
    payBooking: (bookingId, input: PaymentInput) => request<Payment>('POST', `/bookings/${bookingId}/payments`, input),
    listUserBookings: (userId) => request<Booking[]>('GET', `/users/${userId}/bookings`),
    getBooking: (id) => request<Booking>('GET', `/bookings/${id}`),
    cancelBooking: (id) => request<Booking>('PATCH', `/bookings/${id}`, { status: 'cancelled' }),
    checkIn: (ticketCode) => request<CheckIn>('POST', '/check-ins', { ticketCode }),
  };
};
