import { IonContent, IonHeader, IonIcon, IonPage, IonSpinner, IonTitle, IonToolbar } from '@ionic/react';
import { checkmarkCircle, closeCircle, lockClosedOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';

import { ApiError, api, errorMessage, type CheckIn as CheckInResult } from '../api';
import { Empty } from '../components/States';
import { useAuth } from '../state/AuthContext';
import { formatTime } from '../utils/format';

type Result = { ok: true; data: CheckInResult } | { ok: false; title: string; detail: string; code: string };

/** Borne de contrôle à l'entrée (client IoT simulé) : saisie ou scan du code billet. */
const CheckIn: React.FC = () => {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<{ code: string; ok: boolean; at: string }[]>([]);

  if (!user || user.role === 'user') {
    return (
      <IonPage>
        <IonHeader className="ion-no-border">
          <IonToolbar>
            <IonTitle>Contrôle</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <Empty icon={lockClosedOutline} title="Accès réservé">
            <p className="t-muted">Cet espace est réservé au personnel des cinémas.</p>
          </Empty>
        </IonContent>
      </IonPage>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = code.trim().toUpperCase();
    if (!value) return;
    setLoading(true);
    try {
      const data = await api.checkIn(value);
      setResult({ ok: true, data });
      setHistory((h) => [{ code: value, ok: true, at: data.checkedInAt }, ...h].slice(0, 10));
    } catch (err) {
      const title = err instanceof ApiError ? err.problem.title : 'Erreur';
      setResult({ ok: false, title, detail: errorMessage(err), code: value });
      setHistory((h) => [{ code: value, ok: false, at: new Date().toISOString() }, ...h].slice(0, 10));
    } finally {
      setLoading(false);
      setCode('');
    }
  };

  const ok = result?.ok ? result.data : null;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Contrôle</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form className="page-pad stack" onSubmit={(e) => void submit(e)} style={{ paddingTop: 8 }}>
          <p className="t-eyebrow">Borne d’entrée</p>
          <h1 className="t-display">Scanner un billet</h1>
          <div className="field" style={{ marginTop: 8 }}>
            <label htmlFor="ticketCode">Code billet</label>
            <input
              id="ticketCode"
              placeholder="THP-XXXX-XXXX"
              autoCapitalize="characters"
              autoComplete="off"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', letterSpacing: '0.08em' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading || !code.trim()}>
            {loading ? <IonSpinner name="dots" /> : 'Valider l’entrée'}
          </button>

          {result && (
            <div className={`scan-result ${result.ok ? 'ok' : 'ko'}`} role="status" aria-live="assertive">
              <IonIcon icon={result.ok ? checkmarkCircle : closeCircle} aria-hidden />
              <div>
                {ok ? (
                  <>
                    <strong style={{ fontSize: 18, fontWeight: 900 }}>Entrée validée</strong>
                    <p style={{ margin: '6px 0 0', fontWeight: 600 }}>
                      {ok.booking.screening?.movie?.title} · {ok.booking.screening?.room?.name}
                    </p>
                    <p style={{ margin: '2px 0 0' }}>
                      {ok.booking.seats.length} place{ok.booking.seats.length > 1 ? 's' : ''} :{' '}
                      {ok.booking.seats.map((s) => `${s.row}${s.number}`).join(', ')}
                    </p>
                  </>
                ) : (
                  !result.ok && (
                    <>
                      <strong style={{ fontSize: 18, fontWeight: 900 }}>{result.title}</strong>
                      <p style={{ margin: '6px 0 0' }}>{result.detail}</p>
                      <p style={{ margin: '2px 0 0', opacity: 0.8, fontFamily: 'monospace' }}>{result.code}</p>
                    </>
                  )
                )}
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <h2 className="t-h2">Derniers passages</h2>
              {history.map((h, i) => (
                <div key={`${h.code}-${i}`} className="list-link" style={{ cursor: 'default' }}>
                  <IonIcon icon={h.ok ? checkmarkCircle : closeCircle} aria-hidden />
                  <span className="grow" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                    {h.code}
                  </span>
                  <span className="t-muted t-small">{formatTime(h.at)}</span>
                </div>
              ))}
            </div>
          )}
        </form>
      </IonContent>
    </IonPage>
  );
};

export default CheckIn;
