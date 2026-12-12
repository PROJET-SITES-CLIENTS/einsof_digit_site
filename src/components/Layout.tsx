import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Download, Menu, MessageCircle, WifiOff, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/blog', label: 'Blog' },
];

export const PWAInstallButton: React.FC<{ variant?: 'light' | 'dark' }> = ({ variant = 'dark' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const baseClass =
    variant === 'light'
      ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-black/15 text-[#050608] hover:border-[#C89B2B] hover:text-[#8C6812] transition-colors cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-white/15 bg-white/[0.03] text-white/90 hover:border-[#F0D47A] hover:text-[#F0D47A] transition-colors cursor-pointer whitespace-nowrap';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setShowGuide(true);
          }
        }}
        className={baseClass}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        Installer l’application
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#0B0D12] border border-[#F0D47A]/40 p-6 text-[#F5F7FA] shadow-studio-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 id="pwa-guide-title" className="font-serif text-xl font-bold">
                Installer EINSOF DIGIT
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer le guide d'installation"
                className="p-1 text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-white/80 list-decimal pl-5 leading-relaxed">
                <li>Appuyez sur le bouton <strong>Partager</strong> dans la barre Safari.</li>
                <li>Faites défiler et touchez <strong>Sur l’écran d’accueil</strong>.</li>
                <li>Confirmez en appuyant sur <strong>Ajouter</strong>.</li>
              </ol>
            ) : (
              <p className="mt-4 text-sm text-white/80 leading-relaxed">
                Ouvrez le menu de votre navigateur (icône <strong>⋮</strong> ou icône d’installation dans la barre d’adresse) puis sélectionnez <strong>Installer l’application</strong> pour accéder à EINSOF DIGIT hors ligne et recevoir nos alertes.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full py-2.5 metallic-gold-bg text-[#050608] text-xs font-bold hover:brightness-105 transition-all cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumb: React.FC<{ items: BreadcrumbItem[]; onDark?: boolean }> = ({
  items,
  onDark = false,
}) => (
  <nav aria-label="Fil d'Ariane" className="mb-6">
    <ol
      className={`flex flex-wrap items-center gap-1.5 text-xs ${
        onDark ? 'text-white/60' : 'text-[#5B616E]'
      }`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={idx} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="w-3 h-3 text-[#D4AF37]" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className={
                  onDark
                    ? 'hover:text-white transition-colors'
                    : 'hover:text-[#050608] transition-colors'
                }
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={onDark ? 'text-[#F0D47A] font-medium' : 'text-[#050608] font-medium'}
              >
                {item.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const { settings } = useSite();
  const isOnline = useOnlineStatus();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [consentDismissed, setConsentDismissed] = useState(true);

  const isHome = pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem('einsof_consent');
      if (!saved) {
        const onReveal = () => {
          if (window.scrollY > 380) {
            setConsentDismissed(false);
            window.removeEventListener('scroll', onReveal);
          }
        };
        window.addEventListener('scroll', onReveal, { passive: true });
        return () => window.removeEventListener('scroll', onReveal);
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  const handleConsent = (choice: 'accepted' | 'essential') => {
    setConsentDismissed(true);
    try {
      window.sessionStorage.setItem('einsof_consent', choice);
    } catch {
      // ignore
    }
  };

  const whatsappUrl = settings
    ? `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(settings.whatsappDefaultText)}`
    : 'https://wa.me/224620000000';

  return (
    <div className="min-h-screen flex flex-col bg-[#050608] text-[#F5F7FA]">
      {/* Skip to content link for WCAG 2.1 AA */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#F0D47A] focus:text-[#050608] focus:text-sm focus:font-semibold"
      >
        Aller au contenu principal
      </a>

      {/* Futuristic Transparent -> Obsidian Glass Top Bar */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? 'bg-[#050608]/88 backdrop-blur-xl text-[#F5F7FA] border-b border-white/[0.08]'
            : 'bg-transparent text-[#F5F7FA] border-b border-white/[0.04]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-8">
          {/* Zone 1: Minimalist architectural monogram + wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 font-serif text-lg sm:text-xl font-bold tracking-[-0.02em] text-white whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 metallic-gold-bg text-[#050608] flex items-center justify-center text-sm font-extrabold shrink-0"
            >
              E
            </span>
            <span>
              EINSOF <span className="metallic-gold-text">DIGIT</span>
            </span>
          </Link>

          {/* Zone 2: Clean typographic navigation links */}
          <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-8 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const active =
                link.to === '/' ? pathname === '/' : pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  data-active={active ? 'true' : 'false'}
                  className={`link-gold-line whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-white font-semibold' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single sharp metallic CTA + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="btn-gold-fill hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 border border-[#F0D47A]/55 text-[#F0D47A]"
            >
              Demander un devis
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden w-10 h-10 text-white hover:text-[#F0D47A] flex items-center justify-center cursor-pointer transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen animated obsidian mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-30 bg-[#050608]/98 backdrop-blur-2xl text-white pt-24 px-7 pb-10 flex flex-col justify-between lg:hidden overflow-y-auto"
          >
            <nav aria-label="Menu mobile" className="space-y-5">
              {NAV_LINKS.map((link, idx) => {
                const active =
                  link.to === '/' ? pathname === '/' : pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-baseline gap-4 font-serif text-3xl font-bold transition-colors ${
                      active ? 'text-[#F0D47A]' : 'text-white hover:text-[#F0D47A]'
                    }`}
                  >
                    <span className="text-xs font-sans text-white/40 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              <div className="pt-6 mt-6 border-t border-white/10 space-y-3 text-sm text-white/65">
                <Link to="/services/sites-web" className="block hover:text-white">
                  Création de sites web
                </Link>
                <Link to="/services/logiciels" className="block hover:text-white">
                  Logiciels &amp; applications mobiles
                </Link>
                <Link to="/services/reseaux-sociaux" className="block hover:text-white">
                  Gestion des réseaux sociaux
                </Link>
              </div>
            </nav>

            <div className="space-y-3 pt-8 border-t border-white/10">
              <Link
                to="/contact"
                className="block w-full py-3.5 text-center metallic-gold-bg text-[#050608] text-sm font-bold"
              >
                Demander un devis
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3.5 text-center border border-white/20 text-white text-sm font-semibold hover:border-[#F0D47A]"
              >
                Discuter sur WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main page content */}
      <main id="main-content" className={`flex-1 ${isHome ? '' : 'pt-16 sm:pt-[76px]'}`}>
        {children}
      </main>

      {/* Architectural Obsidian Footer */}
      <footer className="relative bg-[#050608] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#F0D47A]/60 to-transparent"
        />
        <div aria-hidden="true" className="absolute inset-0 champagne-glow-dark opacity-50 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 font-serif text-xl font-bold tracking-[-0.02em]">
              <span
                aria-hidden="true"
                className="w-8 h-8 metallic-gold-bg text-[#050608] flex items-center justify-center text-sm font-extrabold"
              >
                E
              </span>
              <span>
                EINSOF <span className="metallic-gold-text">DIGIT</span>
              </span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              Studio d’ingénierie digitale et de communication basé à Conakry, Guinée. Sites web full stack, logiciels métiers et réseaux sociaux.
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="dark" />
            </div>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#F0D47A] mb-5">Expertises</h3>
            <ul className="space-y-3 text-sm text-white/65">
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Vue d’ensemble &amp; Pack 3-en-1
                </Link>
              </li>
              <li>
                <Link to="/services/sites-web" className="hover:text-white transition-colors">
                  Création de sites web
                </Link>
              </li>
              <li>
                <Link to="/services/logiciels" className="hover:text-white transition-colors">
                  Logiciels &amp; applications mobiles
                </Link>
              </li>
              <li>
                <Link to="/services/reseaux-sociaux" className="hover:text-white transition-colors">
                  Gestion des réseaux sociaux
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#F0D47A] mb-5">Agence</h3>
            <ul className="space-y-3 text-sm text-white/65">
              <li>
                <Link to="/a-propos" className="hover:text-white transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition-colors">
                  Galerie &amp; Portfolio
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition-colors">
                  Blog éditorial SEO
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; devis
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Espace administration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#F0D47A] mb-5">Conakry</h3>
            <div className="space-y-2.5 text-sm text-white/65 leading-relaxed">
              <p>{settings?.address || 'Quartier Almamya, Commune de Kaloum'}</p>
              <p>{settings?.city || 'Conakry'}, {settings?.country || 'République de Guinée'}</p>
              <p className="pt-1 text-white tabular-nums">{settings?.phone || '+224 620 00 00 00'}</p>
              <p>{settings?.email || 'contact@einsofdigit.gn'}</p>
              <p className="text-xs text-white/45 pt-1">
                {settings?.hoursWeek || 'Lundi – Vendredi : 08h30 – 18h00'}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <p>© {new Date().getFullYear()} EINSOF DIGIT. Tous droits réservés.</p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/mentions-legales" className="hover:text-white transition-colors">
                Mentions légales
              </Link>
              <Link to="/politique-confidentialite" className="hover:text-white transition-colors">
                Politique de confidentialité
              </Link>
              <a href="/sitemap.xml" className="hover:text-white transition-colors">
                Plan du site XML
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Metallic Gold WhatsApp Action */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter avec EINSOF DIGIT sur WhatsApp"
        className="fixed bottom-5 right-5 z-30 h-12 px-4 sm:px-5 metallic-gold-bg text-[#050608] font-bold text-xs shadow-[0_14px_34px_-8px_rgba(212,175,55,0.55)] hover:brightness-105 transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center gap-2 whitespace-nowrap"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Offline indicator */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-40 px-4 py-2 bg-[#0B0D12] text-white border border-[#F0D47A]/40 text-xs inline-flex items-center gap-2"
        >
          <WifiOff className="w-3.5 h-3.5 text-[#F0D47A]" aria-hidden="true" />
          Mode hors ligne — contenus en cache affichés.
        </div>
      )}

      {/* Discreet Obsidian Glass Consent Banner */}
      {!consentDismissed && (
        <div
          role="region"
          aria-label="Préférences de confidentialité"
          className="fixed bottom-5 left-5 right-20 sm:right-auto sm:max-w-sm z-30 bg-[#0B0D12]/95 backdrop-blur-xl border border-white/15 shadow-studio-lg p-4"
        >
          <p className="text-xs text-white/80 leading-relaxed">
            Nous utilisons des mesures d’audience respectueuses de votre vie privée.{' '}
            <Link to="/politique-confidentialite" className="text-[#F0D47A] font-medium underline underline-offset-2">
              En savoir plus
            </Link>
            .
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent('accepted')}
              className="px-4 py-1.5 metallic-gold-bg text-[#050608] text-xs font-bold hover:brightness-105 cursor-pointer whitespace-nowrap"
            >
              Accepter
            </button>
            <button
              type="button"
              onClick={() => handleConsent('essential')}
              className="px-4 py-1.5 border border-white/20 text-white/80 text-xs font-medium hover:border-white cursor-pointer whitespace-nowrap"
            >
              Essentiels
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
