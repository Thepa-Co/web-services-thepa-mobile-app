import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { errorMessage } from '../api';
import Logo from '../components/Logo';
import { useAuth } from '../state/AuthContext';
import { safeRedirect } from '../utils/redirect';

const Login: React.FC = () => {
  const { login } = useAuth();
  const router = useIonRouter();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get('redirect'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push(redirect, 'forward', 'replace');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/compte" text="" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form className="page-pad stack" onSubmit={(e) => void submit(e)} style={{ paddingTop: 8 }}>
          <Logo size={40} />
          <h1 className="t-display" style={{ marginTop: 8 }}>
            Connexion
          </h1>
          <p className="t-muted" style={{ margin: 0 }}>
            Retrouvez vos billets et réservez en quelques secondes.
          </p>
          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <IonSpinner name="dots" /> : 'Se connecter'}
          </button>
          <p className="t-small" style={{ textAlign: 'center' }}>
            Pas encore de compte ?{' '}
            <Link
              to={`/register?redirect=${encodeURIComponent(redirect)}`}
              style={{ color: 'inherit', fontWeight: 800 }}
            >
              Créer un compte
            </Link>
          </p>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Login;
