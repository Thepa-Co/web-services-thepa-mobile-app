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
import { useAuth } from '../state/AuthContext';
import { safeRedirect } from '../utils/redirect';

const Register: React.FC = () => {
  const { register } = useAuth();
  const router = useIonRouter();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get('redirect'));

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(form);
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
            <IonBackButton defaultHref="/login" text="" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form className="page-pad stack" onSubmit={(e) => void submit(e)} style={{ paddingTop: 8 }}>
          <h1 className="t-display">Créer un compte</h1>
          <div className="row" style={{ gap: 12, alignItems: 'stretch', marginTop: 12 }}>
            <div className="field" style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="firstName">Prénom</label>
              <input
                id="firstName"
                autoComplete="given-name"
                value={form.firstName}
                onChange={set('firstName')}
                required
              />
            </div>
            <div className="field" style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="lastName">Nom</label>
              <input
                id="lastName"
                autoComplete="family-name"
                value={form.lastName}
                onChange={set('lastName')}
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="reg-email">E-mail</label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="reg-password">Mot de passe</label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={form.password}
              onChange={set('password')}
              required
            />
            <span className="t-muted t-small">8 caractères minimum</span>
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <IonSpinner name="dots" /> : 'Créer mon compte'}
          </button>
          <p className="t-small" style={{ textAlign: 'center' }}>
            Déjà inscrit ?{' '}
            <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} style={{ color: 'inherit', fontWeight: 800 }}>
              Se connecter
            </Link>
          </p>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Register;
