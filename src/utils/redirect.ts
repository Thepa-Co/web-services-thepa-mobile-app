/** N'accepte que les redirections internes à l'app. */
export const safeRedirect = (value: string | null, fallback = '/tabs/films'): string =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
