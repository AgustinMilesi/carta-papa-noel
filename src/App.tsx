import { useCallback, useEffect, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ChristmasBackdrop } from './components/ChristmasBackdrop';
import { LetterEditor } from './components/LetterEditor';
import { PublicLetterView } from './components/PublicLetterView';
import { fetchMyLetter, getSavedSessionToken, logoutAccount } from './lib/api';
import type { LetterData, UserAccount } from './types';

function readPublicSlugFromHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#\/carta\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export function App() {
  const [publicSlug, setPublicSlug] = useState<string | null>(() => readPublicSlugFromHash());
  const [user, setUser] = useState<UserAccount | null>(null);
  const [letter, setLetter] = useState<LetterData | null>(null);
  const [booting, setBooting] = useState<boolean>(() => Boolean(getSavedSessionToken()));

  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    setToast({ message, kind });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Listen to hash changes for QR public route (#/carta/<slug>)
  useEffect(() => {
    const onHashChange = () => {
      setPublicSlug(readPublicSlugFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Restore saved DB session on load
  useEffect(() => {
    if (!getSavedSessionToken()) {
      setBooting(false);
      return;
    }

    let active = true;
    fetchMyLetter()
      .then((res) => {
        if (!active) return;
        if (res.ok && res.user && res.letter) {
          setUser(res.user);
          setLetter(res.letter);
        }
      })
      .catch(() => {
        // leave unauthenticated if DB offline
      })
      .finally(() => {
        if (active) setBooting(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const navigateHome = () => {
    window.location.hash = '';
    setPublicSlug(null);
  };

  const navigatePublicSlug = (slug: string) => {
    window.location.hash = `#/carta/${encodeURIComponent(slug)}`;
    setPublicSlug(slug);
  };

  const handleLogout = async () => {
    await logoutAccount();
    setUser(null);
    setLetter(null);
    navigateHome();
    showToast('Sesión cerrada. ¡Volvé cuando quieras editar tu carta!');
  };

  return (
    <>
      <ChristmasBackdrop />

      <div className="app-foreground">
        {publicSlug ? (
          <PublicLetterView
            slug={publicSlug}
            isOwnSession={Boolean(user)}
            onGoHome={navigateHome}
          />
        ) : booting ? (
          <main className="auth-page">
            <div className="festive-panel" style={{ padding: '32px 34px', textAlign: 'center' }}>
              <Loader2 size={30} style={{ color: '#ffe082', marginBottom: 10 }} />
              <div className="font-display" style={{ color: '#ffeaa7', fontSize: '1.1rem' }}>
                Encendiendo las luces de Navidad...
              </div>
            </div>
          </main>
        ) : user && letter ? (
          <LetterEditor
            user={user}
            initialLetter={letter}
            onLogout={handleLogout}
            onToast={showToast}
            onOpenPublicPreview={navigatePublicSlug}
          />
        ) : (
          <AuthScreen
            onAuthenticated={(u, l) => {
              setUser(u);
              setLetter(l);
              showToast(`¡Bienvenido/a ${u.username}! Tu pergamino navideño está listo ✨`);
            }}
          />
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`toast-banner ${toast.kind === 'error' ? 'toast-error' : ''}`}
        >
          <Sparkles size={16} style={{ color: '#ffe082', flexShrink: 0 }} />
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}

export default App;
