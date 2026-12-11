import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { filmSharp, locationSharp, personSharp, scanSharp, ticketSharp } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';

import Account from './pages/Account';
import Bookings from './pages/Bookings';
import CheckIn from './pages/CheckIn';
import Checkout from './pages/Checkout';
import CinemaDetail from './pages/CinemaDetail';
import Cinemas from './pages/Cinemas';
import Home from './pages/Home';
import Login from './pages/Login';
import MovieDetail from './pages/MovieDetail';
import Register from './pages/Register';
import Seats from './pages/Seats';
import Ticket from './pages/Ticket';
import { AuthProvider, useAuth } from './state/AuthContext';
import { CityProvider } from './state/CityContext';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import '@fontsource-variable/inter';

/* Thème Thépa (thème clair fixe : la DA est jaune / noir) */
import './theme/variables.css';
import './theme/thepa.css';

setupIonicReact({ mode: 'ios' });

const Tabs: React.FC = () => {
  const { user } = useAuth();
  const isStaff = !!user && user.role !== 'user';

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="films" element={<Home />} />
        <Route path="cinemas" element={<Cinemas />} />
        <Route path="billets" element={<Bookings />} />
        <Route path="compte" element={<Account />} />
        <Route path="controle" element={<CheckIn />} />
        <Route index element={<Navigate to="/tabs/films" replace />} />
      </IonRouterOutlet>
      <IonTabBar slot="bottom">
        <IonTabButton tab="films" href="/tabs/films">
          <IonIcon icon={filmSharp} aria-hidden />
          <IonLabel>Films</IonLabel>
        </IonTabButton>
        <IonTabButton tab="cinemas" href="/tabs/cinemas">
          <IonIcon icon={locationSharp} aria-hidden />
          <IonLabel>Cinémas</IonLabel>
        </IonTabButton>
        <IonTabButton tab="billets" href="/tabs/billets">
          <IonIcon icon={ticketSharp} aria-hidden />
          <IonLabel>Billets</IonLabel>
        </IonTabButton>
        {isStaff && (
          <IonTabButton tab="controle" href="/tabs/controle">
            <IonIcon icon={scanSharp} aria-hidden />
            <IonLabel>Contrôle</IonLabel>
          </IonTabButton>
        )}
        <IonTabButton tab="compte" href="/tabs/compte">
          <IonIcon icon={personSharp} aria-hidden />
          <IonLabel>Compte</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
};

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <CityProvider>
        <IonReactRouter>
          <IonRouterOutlet>
            <Route path="/tabs/*" element={<Tabs />} />
            <Route path="/movies/:id" element={<MovieDetail />} />
            <Route path="/cinemas/:id" element={<CinemaDetail />} />
            <Route path="/screenings/:id/seats" element={<Seats />} />
            <Route path="/bookings/:id/checkout" element={<Checkout />} />
            <Route path="/bookings/:id" element={<Ticket />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/tabs/films" replace />} />
          </IonRouterOutlet>
        </IonReactRouter>
      </CityProvider>
    </AuthProvider>
  </IonApp>
);

export default App;
