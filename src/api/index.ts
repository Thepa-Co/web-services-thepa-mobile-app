import { createHttpApi } from './http';
import { createMockApi } from './mock/server';
import type { Tariff, ThepaApi } from './types';

let token: string | null = null;
export const setApiToken = (value: string | null): void => {
  token = value;
};
const getToken = () => token;

const baseUrl = import.meta.env.VITE_API_URL as string | undefined;

/** Sans VITE_API_URL, l'app tourne sur le backend simulé (données fictives, règles métier incluses). */
export const isMockApi = !baseUrl;

export const api: ThepaApi = baseUrl ? createHttpApi(baseUrl, getToken) : createMockApi(getToken);

/** Tarifs affichés à titre indicatif : le prix final est toujours calculé par le serveur. */
export const TARIFFS: { id: Tariff; label: string; hint: string; price: number }[] = [
  { id: 'full', label: 'Plein tarif', hint: 'Adulte', price: 1290 },
  { id: 'reduced', label: 'Tarif réduit', hint: 'Étudiant, senior, demandeur d’emploi', price: 990 },
  { id: 'child', label: 'Moins de 14 ans', hint: 'Sur présentation d’un justificatif', price: 690 },
];

export const MAX_SEATS_PER_BOOKING = 10;

export * from './types';
export { ApiError, errorMessage } from './errors';
