import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AgencySettings,
  Category,
  PackThreeInOne,
  PageMeta,
  PublicSiteBootstrap,
  ServiceRecord,
  UserRole,
} from '../types/einsof';

export interface AuthUserState {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface SiteContextValue {
  loading: boolean;
  error: string | null;
  settings: AgencySettings | null;
  services: ServiceRecord[];
  pack: PackThreeInOne | null;
  categories: Category[];
  pageMetas: PageMeta[];
  vapidPublicKey: string;
  refreshSite: () => Promise<void>;
  // Session token kept strictly in React memory (never localStorage)
  authToken: string | null;
  authUser: AuthUserState | null;
  setSession: (token: string, user: AuthUserState) => void;
  clearSession: () => void;
  pushSubscribed: boolean;
  subscribeToPush: () => Promise<{ ok: boolean; message: string }>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicSiteBootstrap | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUserState | null>(null);
  const [pushSubscribed, setPushSubscribed] = useState(false);

  const refreshSite = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Impossible de charger les données du site.');
      const json = (await res.json()) as PublicSiteBootstrap;
      setData(json);
    } catch (err) {
      setError((err as Error).message || 'Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSite();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        setPushSubscribed(true);
      }
    }
  }, [refreshSite]);

  const setSession = useCallback((token: string, user: AuthUserState) => {
    setAuthToken(token);
    setAuthUser(user);
  }, []);

  const clearSession = useCallback(() => {
    setAuthToken(null);
    setAuthUser(null);
  }, []);

  const subscribeToPush = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    try {
      let endpoint = `https://push.einsofdigit.gn/web/${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      let p256dh: string | undefined;
      let auth: string | undefined;

      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'denied') {
          return {
            ok: false,
            message: 'Les notifications sont bloquées dans les réglages de votre navigateur.',
          };
        }
        if (Notification.permission === 'default') {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') {
            return {
              ok: false,
              message: 'Autorisation non accordée. Vous pourrez activer les alertes à tout moment.',
            };
          }
        }
      }

      if (
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        data?.vapidPublicKey
      ) {
        try {
          const reg = await navigator.serviceWorker.ready;
          const existing = await reg.pushManager.getSubscription();
          const sub =
            existing ||
            (await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: data.vapidPublicKey,
            }));
          const json = sub.toJSON();
          if (json.endpoint) endpoint = json.endpoint;
          p256dh = json.keys?.p256dh;
          auth = json.keys?.auth;
        } catch {
          // Graceful fallback to application subscription registry when VAPID is unavailable in preview
        }
      }

      const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      const deviceLabel = /iphone|ipad|ipod/i.test(ua)
        ? 'iOS Safari PWA'
        : /android/i.test(ua)
          ? 'Android Mobile'
          : 'Navigateur Desktop';

      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint, p256dh, auth, deviceLabel }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        return { ok: false, message: err.error || 'Échec de l’inscription aux alertes.' };
      }

      setPushSubscribed(true);
      return {
        ok: true,
        message: 'Vous êtes abonné aux notifications d’EINSOF DIGIT.',
      };
    } catch {
      return {
        ok: false,
        message: 'Impossible d’activer les notifications pour le moment.',
      };
    }
  }, [data?.vapidPublicKey]);

  return (
    <SiteContext.Provider
      value={{
        loading,
        error,
        settings: data?.settings ?? null,
        services: data?.services ?? [],
        pack: data?.pack ?? null,
        categories: data?.categories ?? [],
        pageMetas: data?.pageMetas ?? [],
        vapidPublicKey: data?.vapidPublicKey ?? '',
        refreshSite,
        authToken,
        authUser,
        setSession,
        clearSession,
        pushSubscribed,
        subscribeToPush,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
