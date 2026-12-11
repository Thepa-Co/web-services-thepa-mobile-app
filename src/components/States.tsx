import { IonIcon, IonSpinner } from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';

export const Loading: React.FC<{ label?: string }> = ({ label = 'Chargement…' }) => (
  <div className="state" role="status">
    <IonSpinner name="crescent" />
    <span className="t-muted t-small">{label}</span>
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="state" role="alert">
    <IonIcon icon={alertCircleOutline} aria-hidden />
    <p className="t-h2">Oups</p>
    <p className="t-muted">{message}</p>
    {onRetry && (
      <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
        Réessayer
      </button>
    )}
  </div>
);

export const Empty: React.FC<{ icon: string; title: string; children?: ReactNode }> = ({ icon, title, children }) => (
  <div className="state">
    <IonIcon icon={icon} aria-hidden />
    <p className="t-h2">{title}</p>
    {children}
  </div>
);
