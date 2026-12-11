export type Role = 'user' | 'staff' | 'admin';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  cinemaId: string | null;
}

export interface Session {
  token: string;
  user: User;
}

export interface Cinema {
  id: string;
  name: string;
  city: string;
  address: string;
}

export interface Room {
  id: string;
  cinemaId: string;
  name: string;
  rows: number;
  columns: number;
}

export interface Movie {
  id: string;
  title: string;
  synopsis: string;
  genres: string[];
  durationMinutes: number;
  releaseDate: string;
  ageRating: string;
  director: string;
  cast: string[];
  posterUrl: string | null;
}

export type ScreeningVersion = 'VF' | 'VOST';

export interface Screening {
  id: string;
  movieId: string;
  roomId: string;
  cinemaId: string;
  startsAt: string;
  endsAt: string;
  version: ScreeningVersion;
  /** 0..1, renvoyé par GET /screenings */
  occupancyRate?: number;
  movie?: Movie;
  cinema?: Cinema;
  room?: Room;
}

export type SeatStatus = 'free' | 'held' | 'taken';

export interface SeatMapSeat {
  id: string;
  row: string;
  number: number;
  status: SeatStatus;
}

export interface SeatMap {
  screeningId: string;
  rows: number;
  columns: number;
  seats: SeatMapSeat[];
}

export type Tariff = 'full' | 'reduced' | 'child';

export interface BookingSeat {
  seatId: string;
  row: string;
  number: number;
  tariff: Tariff;
  /** en centimes */
  price: number;
}

export type BookingStatus = 'pending' | 'confirmed' | 'used' | 'expired' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  screeningId: string;
  status: BookingStatus;
  seats: BookingSeat[];
  /** en centimes */
  totalPrice: number;
  expiresAt: string;
  ticketCode: string | null;
  createdAt: string;
  screening?: Screening;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  status: 'succeeded';
  createdAt: string;
}

export interface CheckIn {
  booking: Booking;
  checkedInAt: string;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

/** RFC 7807 */
export interface Problem {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  errors?: { path: string; message: string }[];
}

export interface MovieQuery {
  city?: string;
  genre?: string;
  date?: string;
  sort?: 'title' | 'releaseDate';
  page?: number;
  limit?: number;
}

export interface ScreeningQuery {
  movieId?: string;
  cinemaId?: string;
  city?: string;
  date?: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface PaymentInput {
  cardNumber: string;
  expiry: string;
  cvc: string;
  holder: string;
}

export interface ThepaApi {
  login(email: string, password: string): Promise<Session>;
  register(input: RegisterInput): Promise<Session>;
  me(): Promise<User>;
  listMovies(query?: MovieQuery): Promise<Paginated<Movie>>;
  getMovie(id: string): Promise<Movie>;
  listCinemas(city?: string): Promise<Cinema[]>;
  getCinema(id: string): Promise<Cinema>;
  listScreenings(query: ScreeningQuery): Promise<Screening[]>;
  getScreening(id: string): Promise<Screening>;
  getSeatMap(screeningId: string): Promise<SeatMap>;
  createBooking(screeningId: string, seats: { seatId: string; tariff: Tariff }[]): Promise<Booking>;
  payBooking(bookingId: string, input: PaymentInput): Promise<Payment>;
  listUserBookings(userId: string): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking>;
  cancelBooking(id: string): Promise<Booking>;
  checkIn(ticketCode: string): Promise<CheckIn>;
}
