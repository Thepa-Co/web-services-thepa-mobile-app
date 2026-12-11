import { IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { chevronForward, locationOutline } from 'ionicons/icons';
import { Link } from 'react-router-dom';

import { api } from '../api';
import CityPill from '../components/CityPill';
import { Empty, ErrorState, Loading } from '../components/States';
import { useCity } from '../state/CityContext';
import { useAsync } from '../state/useAsync';

const Cinemas: React.FC = () => {
  const { city } = useCity();
  const cinemas = useAsync(() => api.listCinemas(city), [city]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Cinémas</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="section">
          <p className="t-eyebrow">Vos cinémas</p>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <h1 className="t-display">{city}</h1>
            <CityPill />
          </div>
        </div>
        <div className="page-pad">
          {cinemas.loading && !cinemas.data && <Loading />}
          {cinemas.error && <ErrorState message={cinemas.error} onRetry={cinemas.reload} />}
          {cinemas.data?.length === 0 && <Empty icon={locationOutline} title={`Aucun cinéma à ${city}`} />}
          {cinemas.data?.map((cinema) => (
            <Link key={cinema.id} to={`/cinemas/${cinema.id}`} className="list-link">
              <span className="avatar" style={{ width: 48, height: 48, fontSize: 18 }} aria-hidden>
                {cinema.name.replace('Thépa ', '').slice(0, 2)}
              </span>
              <span className="grow">
                <strong>{cinema.name}</strong>
                <span className="t-muted t-small">{cinema.address}</span>
              </span>
              <IonIcon icon={chevronForward} aria-hidden />
            </Link>
          ))}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Cinemas;
