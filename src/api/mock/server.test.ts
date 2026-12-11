import { beforeEach, describe, expect, test, vi } from 'vitest';

import { ApiError } from '../errors';
import type { ThepaApi } from '../types';

import { createMockApi } from './server';

let token: string | null = null;
let api: ThepaApi;

const card = { holder: 'Test', cardNumber: '4242 4242 4242 4242', expiry: '12/29', cvc: '123' };

const statusOf = async (p: Promise<unknown>) => {
  try {
    await p;
    return 200;
  } catch (err) {
    return err instanceof ApiError ? err.status : -1;
  }
};

const login = async (email: string) => {
  token = (await api.login(email, 'thepa1234')).token;
};

/** Première séance qui commence dans plus de 2 h. */
const futureScreening = async () => {
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
  const date = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
  const list = await api.listScreenings({ cinemaId: 'c-1', date });
  return list[0];
};

const freeSeats = async (screeningId: string, n: number) =>
  (await api.getSeatMap(screeningId)).seats
    .filter((s) => s.status === 'free')
    .slice(0, n)
    .map((s) => s.id);

beforeEach(() => {
  localStorage.clear();
  token = null;
  api = createMockApi(() => token, 0);
});

describe('backend simulé : règles métier', () => {
  test('réserver sans être connecté → 401', async () => {
    const s = await futureScreening();
    const [seat] = await freeSeats(s.id, 1);
    expect(await statusOf(api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]))).toBe(401);
  });

  test('prix calculé côté serveur selon le tarif', async () => {
    await login('user@thepa.fr');
    const s = await futureScreening();
    const [a, b, c] = await freeSeats(s.id, 3);
    const booking = await api.createBooking(s.id, [
      { seatId: a, tariff: 'full' },
      { seatId: b, tariff: 'reduced' },
      { seatId: c, tariff: 'child' },
    ]);
    expect(booking.status).toBe('pending');
    expect(booking.totalPrice).toBe(1290 + 990 + 690);
  });

  test('plus de 10 sièges → 422', async () => {
    await login('user@thepa.fr');
    const s = await futureScreening();
    const seats = (await freeSeats(s.id, 11)).map((seatId) => ({ seatId, tariff: 'full' as const }));
    expect(await statusOf(api.createBooking(s.id, seats))).toBe(422);
  });

  test('un siège bloqué ou vendu ne peut pas être repris → 409', async () => {
    await login('user@thepa.fr');
    const s = await futureScreening();
    const [seat] = await freeSeats(s.id, 1);
    await api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]);
    const map = await api.getSeatMap(s.id);
    expect(map.seats.find((x) => x.id === seat)?.status).toBe('held');
    expect(await statusOf(api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]))).toBe(409);
  });

  test('blocage de 10 min : la réservation expire et libère les sièges', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      await login('user@thepa.fr');
      const s = await futureScreening();
      const [seat] = await freeSeats(s.id, 1);
      const booking = await api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]);
      vi.setSystemTime(Date.now() + 10 * 60 * 1000 + 1000);
      expect(await statusOf(api.payBooking(booking.id, card))).toBe(422);
      expect((await api.getBooking(booking.id)).status).toBe('expired');
      const map = await api.getSeatMap(s.id);
      expect(map.seats.find((x) => x.id === seat)?.status).toBe('free');
    } finally {
      vi.useRealTimers();
    }
  });

  test('paiement → confirmé + code billet, puis annulation possible', async () => {
    await login('user@thepa.fr');
    const s = await futureScreening();
    const [seat] = await freeSeats(s.id, 1);
    const booking = await api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]);
    await api.payBooking(booking.id, card);
    const paid = await api.getBooking(booking.id);
    expect(paid.status).toBe('confirmed');
    expect(paid.ticketCode).toMatch(/^THP-/);
    expect(await statusOf(api.payBooking(booking.id, card))).toBe(422);
    expect((await api.cancelBooking(booking.id)).status).toBe('cancelled');
  });

  test('contrôle : staff du bon cinéma, second scan → 409, user → 403', async () => {
    await login('user@thepa.fr');
    const s = await futureScreening();
    const [seat] = await freeSeats(s.id, 1);
    const booking = await api.createBooking(s.id, [{ seatId: seat, tariff: 'full' }]);
    await api.payBooking(booking.id, card);
    const code = (await api.getBooking(booking.id)).ticketCode!;

    expect(await statusOf(api.checkIn(code))).toBe(403);
    await login('staff@thepa.fr');
    expect((await api.checkIn(code)).booking.status).toBe('used');
    expect(await statusOf(api.checkIn(code))).toBe(409);
    expect(await statusOf(api.checkIn('THP-NOPE-NOPE'))).toBe(404);
  });

  test('séances d’une même salle sans chevauchement (durée + 15 min)', async () => {
    const list = await api.listScreenings({});
    const byRoom = new Map<string, typeof list>();
    list.forEach((s) => byRoom.set(s.roomId, [...(byRoom.get(s.roomId) ?? []), s]));
    byRoom.forEach((screenings) => {
      for (let i = 1; i < screenings.length; i += 1) {
        const gap = new Date(screenings[i].startsAt).getTime() - new Date(screenings[i - 1].endsAt).getTime();
        expect(gap).toBeGreaterThanOrEqual(15 * 60 * 1000);
      }
    });
  });
});
