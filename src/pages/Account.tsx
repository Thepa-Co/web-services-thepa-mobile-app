import { IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar, useIonRouter } from '@ionic/react';
import { chevronForward, logOutOutline, personCircleOutline, scanOutline, ticketOutline } from 'ionicons/icons';
import { Link } from 'react-router-dom';

import { isMockApi } from '../api';
import Logo from '../components/Logo';
import { useAuth } from '../state/AuthContext';

const ROLE_LABEL = { user: 'Spectateur', staff: 'Personnel cinéma', admin: 'Administrateur' } as const;

const Account: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useIonRouter();

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Compte</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {!user ? (
          <div className="page-pad stack" style={{ paddingTop: 24 }}>
            <Logo size={44} />
            <h1 className="t-display">Le cinéma, en mieux.</h1>
            <p className="t-muted" style={{ margin: 0 }}>
              Connectez-vous pour réserver vos places, retrouver vos billets et annuler en un geste.
            </p>
            <div className="spacer" />
            <Link to="/login" className="btn btn-primary">
              Se connecter
            </Link>
            <Link to="/register" className="btn btn-outline">
              Créer un compte
            </Link>
          </div>
        ) : (
          <div className="page-pad" style={{ paddingTop: 16 }}>
            <div className="row" style={{ gap: 16 }}>
              <span className="avatar" aria-hidden>
                {user.firstName[0]}
                {user.lastName[0]}
              </span>
              <div style={{ minWidth: 0 }}>
                <h1 className="t-h1">
                  {user.firstName} {user.lastName}
                </h1>
                <p className="t-muted t-small" style={{ margin: '4px 0 0' }}>
                  {user.email}
                </p>
                <span className="badge badge-confirmed" style={{ marginTop: 8 }}>
                  {ROLE_LABEL[user.role]}
                </span>
              </div>
            </div>

            <div style={{ marginTop: 24 }}>
              <Link to="/tabs/billets" className="list-link">
                <IonIcon icon={ticketOutline} aria-hidden />
                <span className="grow">
                  <strong>Mes billets</strong>
                </span>
                <IonIcon icon={chevronForward} aria-hidden />
              </Link>
              {user.role !== 'user' && (
                <Link to="/tabs/controle" className="list-link">
                  <IonIcon icon={scanOutline} aria-hidden />
                  <span className="grow">
                    <strong>Contrôle des billets</strong>
                    <span className="t-muted t-small">Borne d’entrée</span>
                  </span>
                  <IonIcon icon={chevronForward} aria-hidden />
                </Link>
              )}
              <button
                type="button"
                className="list-link"
                onClick={() => {
                  logout();
                  router.push('/tabs/films', 'root', 'replace');
                }}
              >
                <IonIcon icon={logOutOutline} aria-hidden />
                <span className="grow">
                  <strong>Se déconnecter</strong>
                </span>
              </button>
            </div>
          </div>
        )}

        {isMockApi && (
          <div className="page-pad" style={{ marginTop: 32 }}>
            <div className="card t-small">
              <div className="row">
                <IonIcon icon={personCircleOutline} aria-hidden />
                <strong>Mode démo (API simulée)</strong>
              </div>
              <p className="t-muted" style={{ margin: '8px 0 0', lineHeight: 1.5 }}>
                user@thepa.fr · staff@thepa.fr · admin@thepa.fr
                <br />
                Mot de passe : thepa1234
              </p>
            </div>
          </div>
        )}
        <div className="spacer" />
      </IonContent>
    </IonPage>
  );
};

export default Account;
