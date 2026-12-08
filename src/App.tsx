import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { filmSharp } from "ionicons/icons";
import { Navigate, Route } from "react-router-dom";

import Home from "./pages/Home";
import { CityProvider } from "./state/CityContext";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

import "@fontsource-variable/inter";

/* Thème Thépa (thème clair fixe : la DA est jaune / noir) */
import "./theme/variables.css";
import "./theme/thepa.css";

setupIonicReact({ mode: "ios" });

const Tabs: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route path="films" element={<Home />} />
      <Route index element={<Navigate to="/tabs/films" replace />} />
    </IonRouterOutlet>
    <IonTabBar slot="bottom">
      <IonTabButton tab="films" href="/tabs/films">
        <IonIcon icon={filmSharp} aria-hidden />
        <IonLabel>Films</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

const App: React.FC = () => (
  <IonApp>
    <CityProvider>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/tabs/*" element={<Tabs />} />
          <Route path="/" element={<Navigate to="/tabs/films" replace />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </CityProvider>
  </IonApp>
);

export default App;
