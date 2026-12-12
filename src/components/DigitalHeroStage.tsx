import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  Play,
  Share2,
  Smartphone,
} from 'lucide-react';

type StageTab = 'web' | 'logiciel' | 'mobile' | 'social';

interface ShowcaseItem {
  id: StageTab;
  label: string;
  domain: string;
  eyebrow: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  priceLabel: string;
  priceSub: string;
  href: string;
  icon: React.ReactNode;
  metrics: { label: string; value: string; accent?: boolean }[];
  highlights: string[];
  curvePath: string;
  isVideo?: boolean;
}

const SHOWCASES: ShowcaseItem[] = [
  {
    id: 'web',
    label: 'Sites web',
    domain: 'kaloum-capital.gn',
    eyebrow: 'Architecture Full Stack · PWA',
    title: 'Sites vitrines & portails corporate haute performance',
    summary:
      'Conception sur mesure, tableau de bord intégré, SEO technique natif et version installable mobile.',
    image: '/src/assets/images/service_web_design_1796527856668.jpg',
    imageAlt: 'Interface web moderne EINSOF DIGIT sur ordinateur',
    priceLabel: '1 500 000 GNF',
    priceSub: 'À partir de · tableau de bord inclus',
    href: '/services/sites-web',
    icon: <Globe className="w-4 h-4" aria-hidden="true" />,
    metrics: [
      { label: 'Performance', value: '99/100', accent: true },
      { label: 'SEO natif', value: '100%' },
      { label: 'Clics offerts', value: '3 000+' },
    ],
    highlights: [
      'Campagne Facebook offerte le 1er mois',
      '2 adresses e-mail professionnelles offertes',
      'Correction gratuite à vie des anomalies initiales',
    ],
    curvePath: 'M 0 54 C 36 52, 64 42, 100 36 C 140 28, 175 18, 220 12 C 252 8, 280 5, 310 3',
  },
  {
    id: 'logiciel',
    label: 'Logiciels',
    domain: 'erp.nimba-group.gn',
    eyebrow: 'Systèmes Métiers Sur Mesure',
    title: 'ERP, CRM & tableaux de bord de pilotage interne',
    summary:
      'Automatisez vos processus administratifs, financiers et opérationnels avec un outil bâti pour vos équipes.',
    image: '/src/assets/images/service_software_dev_1796527857434.jpg',
    imageAlt: 'Tableau de bord logiciel métier et graphiques de gestion',
    priceLabel: '20 000 000 GNF',
    priceSub: 'À partir de · tarif plancher ferme',
    href: '/services/logiciels',
    icon: <Code2 className="w-4 h-4" aria-hidden="true" />,
    metrics: [
      { label: 'Productivité', value: '+185%', accent: true },
      { label: 'Étapes', value: '3 phases' },
      { label: 'Disponibilité', value: '99,9%' },
    ],
    highlights: [
      'Étude préalable & note de synthèse des besoins',
      'Cahier des charges fonctionnel validé',
      'Devis, planning contractuel et maintenance dédiée',
    ],
    curvePath: 'M 0 58 C 45 55, 80 48, 120 34 C 165 20, 210 22, 255 10 C 280 4, 298 3, 310 2',
  },
  {
    id: 'mobile',
    label: 'Apps mobiles',
    domain: 'app.guineeforce.gn',
    eyebrow: 'iOS · Android · Mode Hors Ligne',
    title: 'Applications mobiles terrain, commerciales & métiers',
    summary:
      'Interfaces fluides à 60 images par seconde pensées pour la 4G en Guinée, avec notifications push temps réel.',
    image: '/src/assets/images/portfolio_bank_preview_1796527858858.jpg',
    imageAlt: 'Application mobile institutionnelle à Conakry',
    priceLabel: '20 000 000 GNF',
    priceSub: 'À partir de · iOS & Android',
    href: '/services/logiciels',
    icon: <Smartphone className="w-4 h-4" aria-hidden="true" />,
    metrics: [
      { label: 'Fluidité', value: '60 FPS', accent: true },
      { label: 'Plateformes', value: 'iOS / Android' },
      { label: 'Push live', value: 'Actif' },
    ],
    highlights: [
      'Synchronisation intelligente en zone faible réseau',
      'Authentification sécurisée et gestion des rôles',
      'Publication accompagnée et suivi analytique',
    ],
    curvePath: 'M 0 52 C 40 46, 75 44, 115 32 C 155 20, 195 16, 240 11 C 270 7, 292 6, 310 4',
  },
  {
    id: 'social',
    label: 'Réseaux sociaux',
    domain: 'studio.einsofdigit.gn',
    eyebrow: 'Production Photo, Vidéo & Ads',
    title: 'Gestion complète Facebook, LinkedIn & TikTok',
    summary:
      'Photographe et vidéaste dédiés sur votre site à Conakry, 1 à 3 vidéos courtes par jour et budget pub inclus.',
    image: '/src/assets/images/service_social_studio_1796527858662.jpg',
    imageAlt: 'Studio photo et vidéo EINSOF DIGIT à Conakry',
    priceLabel: '7 000 000 GNF',
    priceSub: 'À partir de / mois · 1M GNF pub inclus',
    href: '/services/reseaux-sociaux',
    icon: <Share2 className="w-4 h-4" aria-hidden="true" />,
    metrics: [
      { label: 'Vidéos / jour', value: '1 à 3', accent: true },
      { label: 'Tournages', value: '3 / sem.' },
      { label: 'Modération', value: '7j / 7' },
    ],
    highlights: [
      '1 000 000 GNF / mois de publicité Facebook inclus',
      '3 à 5 publications visuelles chartées / semaine',
      'Calendrier éditorial et analyse mensuelle',
    ],
    curvePath: 'M 0 56 C 48 50, 92 38, 140 28 C 185 18, 228 13, 270 6 C 288 4, 300 3, 310 2',
    isVideo: true,
  },
];

export const DigitalHeroStage: React.FC = () => {
  const [activeId, setActiveId] = useState<StageTab>('web');
  const current = SHOWCASES.find((item) => item.id === activeId) || SHOWCASES[0];

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Sleek translucent segmented tab switcher */}
      <div className="flex justify-center mb-6">
        <div
          role="tablist"
          aria-label="Explorer nos expertises digitales"
          className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-full bg-white/85 backdrop-blur-xl border border-black/[0.08] shadow-[0_8px_24px_-12px_rgba(11,13,18,0.12)]"
        >
          {SHOWCASES.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`relative px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-white' : 'text-[#5B616E] hover:text-[#0B0D12]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="hero-stage-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0B0D12] shadow-sm"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <span className={isActive ? 'text-[#E2BC56]' : 'text-[#8C6812]'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outer glass bezel (Apple / Stripe showcase feel) */}
      <div className="p-2 sm:p-3 rounded-[2rem] bg-white/75 backdrop-blur-2xl border border-black/[0.08] shadow-studio-lg">
        <div className="rounded-[1.45rem] bg-white border border-black/[0.06] overflow-hidden">
          {/* Minimal macOS-style browser chrome */}
          <div className="px-4 sm:px-6 py-3 bg-[#F8F9FB] border-b border-black/[0.06] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#C89B2B]/65" />
            </div>

            <div className="px-4 py-1 rounded-full bg-white border border-black/[0.07] text-[11px] sm:text-xs font-medium text-[#5B616E] truncate max-w-[240px] sm:max-w-xs">
              https://{current.domain}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#5B616E] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#C89B2B]" />
              <span>Studio Conakry</span>
            </div>
          </div>

          {/* Interactive product canvas */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-0"
            >
              {/* Visual stage (7 cols) */}
              <div className="lg:col-span-7 p-4 sm:p-6 bg-[#F8F9FB] flex flex-col justify-between gap-4">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0B0D12] shadow-studio">
                  <img
                    src={current.image}
                    alt={current.imageAlt}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/65 via-[#0B0D12]/10 to-transparent" />

                  {current.isVideo && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-white/95 backdrop-blur-md text-[#0B0D12] flex items-center justify-center shadow-xl">
                        <Play className="w-5 h-5 fill-current ml-0.5 text-[#C89B2B]" />
                      </span>
                    </div>
                  )}

                  {/* Clean bottom caption inside photo */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div className="px-3.5 py-2 rounded-xl bg-white/92 backdrop-blur-md border border-white/60 shadow-sm">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8C6812]">
                        {current.eyebrow}
                      </p>
                      <p className="font-serif text-sm sm:text-base font-semibold text-[#0B0D12] mt-0.5">
                        {current.domain}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live growth curve card beneath visual */}
                <div className="grid grid-cols-3 gap-3">
                  {current.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-2xl bg-white border border-black/[0.06] text-left"
                    >
                      <p className="text-[11px] font-medium text-[#5B616E]">{m.label}</p>
                      <p
                        className={`font-serif text-lg sm:text-2xl font-bold mt-1 tabular-nums ${
                          m.accent ? 'metallic-gold-text' : 'text-[#0B0D12]'
                        }`}
                      >
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Crisp editorial product details (5 cols) */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white text-left border-t lg:border-t-0 lg:border-l border-black/[0.06]">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FBF5E4] text-[#8C6812] text-xs font-semibold mb-4">
                    {current.icon}
                    <span>{current.label}</span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-[#0B0D12] leading-[1.16]">
                    {current.title}
                  </h2>

                  <p className="mt-3 text-sm text-[#5B616E] leading-relaxed">
                    {current.summary}
                  </p>

                  {/* Smooth animated brushed-gold SVG trajectory */}
                  <div className="mt-5 p-3.5 rounded-2xl bg-[#F8F9FB] border border-black/[0.05]">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#5B616E] mb-2">
                      <span>Impact client mesuré</span>
                      <span className="text-[#8C6812] font-semibold">En progression continue</span>
                    </div>
                    <svg
                      viewBox="0 0 310 62"
                      className="w-full h-12 overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id={`goldGrad-${current.id}`} x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#9D7415" />
                          <stop offset="55%" stopColor="#C89B2B" />
                          <stop offset="100%" stopColor="#E5C158" />
                        </linearGradient>
                      </defs>
                      <motion.path
                        d={current.curvePath}
                        fill="none"
                        stroke={`url(#goldGrad-${current.id})`}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {current.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1E222B]">
                        <span className="w-4 h-4 rounded-full bg-[#FBF5E4] text-[#8C6812] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-black/[0.07] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-[#5B616E]">{current.priceSub}</p>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-[#0B0D12] tabular-nums">
                      {current.priceLabel}
                    </p>
                  </div>
                  <Link
                    to={current.href}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0B0D12] text-white text-xs font-semibold hover:bg-[#C89B2B] hover:text-[#0B0D12] transition-colors whitespace-nowrap shrink-0"
                  >
                    Découvrir
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
