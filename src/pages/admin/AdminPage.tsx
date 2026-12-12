import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { usePageSeo } from '../../hooks/usePageSeo';
import type { AnalyticsSummary, AuditLog, ContactMessage } from '../../types/einsof';
import { formatDateFr } from '../../utils/einsof';
import { AdminAuthView } from './AdminAuthView';
import { ArticlesModule, MediaModule, PortfolioModule } from './AdminModulesContent';
import {
  MessagesModule,
  PushModule,
  SeoModule,
  ServicesPricingModule,
  SettingsModule,
} from './AdminModulesOps';

type AdminTab =
  | 'overview'
  | 'articles'
  | 'portfolio'
  | 'media'
  | 'services'
  | 'messages'
  | 'push'
  | 'seo'
  | 'settings';

interface OverviewPayload extends AnalyticsSummary {
  recentMessages: ContactMessage[];
  recentLogs: AuditLog[];
}

export const AdminPage: React.FC = () => {
  const { authToken, authUser, setSession, clearSession, refreshSite } = useSite();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [defaultEmail, setDefaultEmail] = useState('admin@einsofdigit.gn');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);

  usePageSeo({
    path: '/admin',
    fallbackTitle: 'Tableau de bord | EINSOF DIGIT',
    fallbackDescription: 'Espace d’administration protégé d’EINSOF DIGIT.',
    noIndex: true,
  });

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 4000);
  }, []);

  const askDelete = useCallback((label: string, onConfirm: () => Promise<void>) => {
    setConfirmState({ label, onConfirm });
  }, []);

  useEffect(() => {
    void fetch('/api/auth/status', {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    })
      .then((r) => r.json())
      .then((data: { needsSetup: boolean; authenticated: boolean; defaultAdminEmail: string }) => {
        setNeedsSetup(Boolean(data.needsSetup));
        setDefaultEmail(data.defaultAdminEmail || 'admin@einsofdigit.gn');
        if (!data.authenticated && authToken) clearSession();
      })
      .finally(() => setCheckingAuth(false));
  }, [authToken, clearSession]);

  const loadOverview = useCallback(async () => {
    if (!authToken) return;
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setOverview((await res.json()) as OverviewPayload);
    }
  }, [authToken]);

  useEffect(() => {
    if (authToken && activeTab === 'overview') {
      void loadOverview();
    }
  }, [authToken, activeTab, loadOverview]);

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    clearSession();
    setOverview(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center text-sm text-[#5B616E]">
        Chargement de l’espace d’administration…
      </div>
    );
  }

  if (!authToken || !authUser) {
    return (
      <AdminAuthView
        needsSetup={needsSetup}
        defaultEmail={defaultEmail}
        onAuthenticated={(token, user) => {
          setNeedsSetup(false);
          setSession(token, user);
        }}
      />
    );
  }

  const isAdmin = authUser.role === 'admin';

  const allNavItems: { id: AdminTab; label: string; icon: React.ReactNode; adminOnly?: boolean; badge?: number }[] = [
    { id: 'overview', label: 'Vue d’ensemble', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'articles', label: 'Articles (blog)', icon: <FileText className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'media', label: 'Galerie média', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'services', label: 'Services & tarifs', icon: <Tag className="w-4 h-4" />, adminOnly: true },
    {
      id: 'messages',
      label: 'Messages',
      icon: <Mail className="w-4 h-4" />,
      adminOnly: true,
      badge: overview?.counts.messagesNew,
    },
    { id: 'push', label: 'Notifications push', icon: <Bell className="w-4 h-4" />, adminOnly: true },
    { id: 'seo', label: 'SEO', icon: <Search className="w-4 h-4" />, adminOnly: true },
    { id: 'settings', label: 'Paramètres', icon: <Settings className="w-4 h-4" />, adminOnly: true },
  ];
  const navItems = allNavItems.filter((item) => !item.adminOnly || isAdmin);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F5F6F8] border-r border-[#E5E7EB]">
      <div className="px-6 h-16 flex items-center justify-between border-b border-[#E5E7EB]">
        <Link to="/" className="font-serif text-lg font-bold tracking-[0.04em] text-[#0B0D12]">
          EINSOF <span className="text-[#C89B2B]">DIGIT</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Fermer la barre latérale"
          className="lg:hidden p-1 text-[#5B616E]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Modules d'administration" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setDrawerOpen(false);
              }}
              className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0B0D12] border border-[#C89B2B] font-semibold'
                  : 'text-[#5B616E] hover:bg-white/70 hover:text-[#0B0D12] border border-transparent'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <span className={active ? 'text-[#C89B2B]' : 'text-[#8C8980]'}>{item.icon}</span>
                <span className="whitespace-nowrap">{item.label}</span>
              </span>
              {item.badge ? (
                <span className="text-[11px] font-semibold text-[#8C6812] tabular-nums">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E5E7EB] space-y-3">
        <div>
          <p className="text-xs font-semibold text-[#0B0D12] truncate">{authUser.name}</p>
          <p className="text-[11px] text-[#5B616E] truncate">
            {authUser.role === 'admin' ? 'Administrateur' : 'Rédacteur'} · {authUser.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex-1 py-2 text-center border border-[#E5E7EB] bg-white text-[11px] font-medium text-[#0B0D12] hover:border-[#C89B2B] inline-flex items-center justify-center gap-1"
          >
            Voir le site <ExternalLink className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Se déconnecter"
            className="px-3 py-2 border border-[#E5E7EB] bg-white text-[11px] text-[#5B616E] hover:text-[#0B0D12] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#0B0D12] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full">{sidebarContent}</div>
          <div className="flex-1 bg-[#0B0D12]/45" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-5 sm:px-8 border-b border-[#E5E7EB] bg-white sticky top-0 z-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Ouvrir le menu d'administration"
              className="lg:hidden p-1.5 text-[#0B0D12] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-[#5B616E] truncate">
              Administration /{' '}
              <span className="text-[#0B0D12] font-semibold">
                {navItems.find((i) => i.id === activeTab)?.label}
              </span>
            </p>
          </div>
          {toast && (
            <div
              role="status"
              className="px-3.5 py-1.5 bg-[#0B0D12] text-[#E2BC56] text-xs font-medium truncate max-w-md"
            >
              {toast}
            </div>
          )}
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#0B0D12]">Vue d’ensemble</h1>
                <p className="text-xs text-[#5B616E] mt-1">
                  Indicateurs clés du site corporate EINSOF DIGIT.
                </p>
              </div>

              {overview ? (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="p-5 bg-[#F5F6F8] border border-[#E5E7EB]">
                      <p className="text-xs text-[#5B616E]">Visites cumulées</p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] tabular-nums mt-1">
                        {overview.totalVisits.toLocaleString('fr-FR')}
                      </p>
                      <p className="text-[11px] text-[#8C6812] mt-1 tabular-nums">
                        +{overview.visitsChangePct} % ce mois
                      </p>
                    </div>
                    <div className="p-5 bg-[#F5F6F8] border border-[#E5E7EB]">
                      <p className="text-xs text-[#5B616E]">Contacts reçus</p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] tabular-nums mt-1">
                        {overview.counts.messagesTotal}
                      </p>
                      <p className="text-[11px] text-[#8C6812] mt-1 tabular-nums">
                        {overview.counts.messagesNew} nouveau(x)
                      </p>
                    </div>
                    <div className="p-5 bg-[#F5F6F8] border border-[#E5E7EB]">
                      <p className="text-xs text-[#5B616E]">Articles publiés</p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] tabular-nums mt-1">
                        {overview.counts.articlesPublished}
                      </p>
                      <p className="text-[11px] text-[#5B616E] mt-1 tabular-nums">
                        {overview.counts.articlesDraft} brouillon(s)
                      </p>
                    </div>
                    <div className="p-5 bg-[#F5F6F8] border border-[#E5E7EB]">
                      <p className="text-xs text-[#5B616E]">Portfolio actif</p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12] tabular-nums mt-1">
                        {overview.counts.projectsPublished}
                      </p>
                      <p className="text-[11px] text-[#5B616E] mt-1">Sites &amp; logiciels</p>
                    </div>
                    <div className="p-5 bg-[#F5F6F8] border border-[#E5E7EB] col-span-2 lg:col-span-1">
                      <p className="text-xs text-[#5B616E]">Abonnés push</p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#8C6812] tabular-nums mt-1">
                        {overview.counts.pushSubscribers}
                      </p>
                      <p className="text-[11px] text-[#5B616E] mt-1">PWA Android / iOS</p>
                    </div>
                  </div>

                  {/* Sources de trafic */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 p-6 border border-[#E5E7EB] bg-white space-y-4">
                      <h2 className="font-serif text-xl font-semibold">Sources de trafic</h2>
                      <div className="space-y-4">
                        {overview.sources.map((src) => (
                          <div key={src.label}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-[#1E222B]">{src.label}</span>
                              <span className="font-semibold text-[#0B0D12] tabular-nums">
                                {src.percentage} % ({src.visits.toLocaleString('fr-FR')})
                              </span>
                            </div>
                            <div className="h-2 bg-[#F2F2F2] overflow-hidden">
                              <div
                                className="h-full bg-[#C89B2B]"
                                style={{ width: `${src.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-6 border border-[#E5E7EB] bg-white space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-xl font-semibold">Dernières demandes</h2>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('messages')}
                            className="text-xs font-semibold text-[#8C6812] cursor-pointer"
                          >
                            Tout voir →
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-[#E5E7EB] text-xs">
                        {overview.recentMessages.map((m) => (
                          <div key={m.id} className="py-3 flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-[#0B0D12]">{m.name}</p>
                              <p className="text-[#5B616E]">{m.service}</p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-[#8C6812] font-medium">{m.status}</p>
                              <p className="text-[#5B616E]">{formatDateFr(m.createdAt)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-48 bg-[#F5F6F8] border border-[#E5E7EB] animate-pulse" />
              )}
            </div>
          )}

          {activeTab === 'articles' && (
            <ArticlesModule token={authToken} notify={notify} askDelete={askDelete} />
          )}
          {activeTab === 'portfolio' && (
            <PortfolioModule token={authToken} notify={notify} askDelete={askDelete} />
          )}
          {activeTab === 'media' && (
            <MediaModule token={authToken} notify={notify} askDelete={askDelete} />
          )}
          {activeTab === 'services' && isAdmin && (
            <ServicesPricingModule
              token={authToken}
              notify={notify}
              askDelete={askDelete}
              onPublicDataChanged={refreshSite}
            />
          )}
          {activeTab === 'messages' && isAdmin && (
            <MessagesModule
              token={authToken}
              notify={notify}
              askDelete={askDelete}
              onPublicDataChanged={refreshSite}
            />
          )}
          {activeTab === 'push' && isAdmin && (
            <PushModule
              token={authToken}
              notify={notify}
              askDelete={askDelete}
              onPublicDataChanged={refreshSite}
            />
          )}
          {activeTab === 'seo' && isAdmin && (
            <SeoModule
              token={authToken}
              notify={notify}
              askDelete={askDelete}
              onPublicDataChanged={refreshSite}
            />
          )}
          {activeTab === 'settings' && isAdmin && (
            <SettingsModule
              token={authToken}
              notify={notify}
              askDelete={askDelete}
              onPublicDataChanged={refreshSite}
            />
          )}
        </main>
      </div>

      {/* Confirmation dialog before any permanent deletion (CDC Section 5.3) */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-del-title"
          className="fixed inset-0 z-50 bg-[#0B0D12]/60 flex items-center justify-center p-4"
          onClick={() => setConfirmState(null)}
        >
          <div
            className="w-full max-w-sm bg-white border border-[#C89B2B] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-del-title" className="font-serif text-xl font-semibold text-[#0B0D12]">
              Confirmer la suppression
            </h3>
            <p className="text-sm text-[#5B616E] leading-relaxed">
              Voulez-vous supprimer définitivement {confirmState.label} ? Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 border border-[#E5E7EB] text-xs font-medium cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  await fn();
                }}
                className="px-4 py-2 bg-red-700 text-white text-xs font-semibold cursor-pointer hover:bg-red-800"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
