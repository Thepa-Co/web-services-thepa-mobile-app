import type { Problem } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly problem: Problem;

  constructor(problem: Problem) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
    this.status = problem.status;
    this.problem = problem;
  }
}

export const problem = (status: number, title: string, detail?: string): ApiError =>
  new ApiError({ type: 'about:blank', status, title, detail });

/** Message lisible pour l'utilisateur, quel que soit le type d'erreur. */
export const errorMessage = (err: unknown): string => {
  if (err instanceof ApiError) {
    if (err.status === 429) return 'Trop de requêtes, réessayez dans un instant.';
    return err.problem.detail ?? err.problem.title;
  }
  if (err instanceof TypeError) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
  return 'Une erreur inattendue est survenue.';
};
