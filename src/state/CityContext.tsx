/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'thepa.city';
export const CITIES = ['Paris', 'Lyon', 'Marseille', 'Bordeaux'];

interface CityValue {
  city: string;
  setCity(city: string): void;
}

const CityContext = createContext<CityValue | null>(null);

const readCity = (): string => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && CITIES.includes(stored)) return stored;
  } catch {
    /* ignore */
  }
  return CITIES[0];
};

export const CityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [city, setCityState] = useState(readCity);
  const value = useMemo<CityValue>(
    () => ({
      city,
      setCity: (next) => {
        setCityState(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          /* ignore */
        }
      },
    }),
    [city],
  );
  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
};

export const useCity = (): CityValue => {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCity doit être utilisé dans <CityProvider>');
  return ctx;
};
