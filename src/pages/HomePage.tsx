import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import type { Article, Project } from '../types/einsof';
import { formatDateFr } from '../utils/einsof';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CircularCarousel } from '../components/CircularCarousel';
import { HeroCanvas3D, type HeroSculptureMode } from '../components/HeroCanvas3D';
import { ProjectPreviewModal } from '../components/InteractiveProjectPreview';
import { ResilientImage } from '../components/ResilientImage';
import { TechTicker } from '../components/TechTicker';

const HERO_OG_IMG = '/src/assets/images/hero_einsof_architecture_1796527856287.jpg';
const PARALLAX_IMG = '/src/assets/images/blog_digital_strategy_1796527859518.jpg';

const HERO_MODES: {
  id: HeroSculptureMode;
  label: string;
  price: string;
  detail: string;
  to: string;
}[] = [
  {
    id: 'web',
    label: 'Sites web',
    price: 'À partir de 1 500 000 GNF',
    detail: 'Plateformes full stack, SEO avancé et tableau de bord intégré.',
    to: '/services/sites-web',
  },
  {
    id: 'software',
    label: 'Logiciels & apps',
    price: 'À partir de 20 000 000 GNF',
    detail: 'ERP internes, automatisation métier et applications mobiles.',
    to: '/services/logiciels',
  },
  {
    id: 'social',
    label: 'Réseaux sociaux',
    price: 'À partir de 7 000 000 GNF / mois',
    detail: 'Production photo/vidéo à Conakry et campagnes Meta Ads incluses.',
    to: '/services/reseaux-sociaux',
  },
];

export const HomePage: React.FC = () => {
  const { settings, services, pack, categories } = useSite();
  const [heroMode, setHeroMode] = useState<HeroSculptureMode>('web');
  const [projects, setProjects] = useState<Project[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const bandRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: bandProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });
  const bandY = useTransform(bandProgress, [0, 1], ['-10%', '10%']);

  usePageSeo({
    path: '/',
    fallbackTitle: 'EINSOF DIGIT – Agence digitale Conakry, Guinée',
    fallbackDescription:
      'Agence web haut de gamme à Conakry : création de sites web full stack dès 1 500 000 GNF, logiciels métiers et gestion des réseaux sociaux.',
    ogImage: HERO_OG_IMG,
  });

  useEffect(() => {
    void fetch('/api/projects?featured=true')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Project[]) => setProjects(data))
      .catch(() => {});

    void fetch('/api/articles?page=1&pageSize=3')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data: { items: Article[] }) => setArticles(data.items || []))
      .catch(() => {});
  }, []);

  const whatsappUrl = settings
    ? `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(settings.whatsappDefaultText)}`
    : 'https://wa.me/224620000000';

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name || slug;

  const activeHeroInfo = HERO_MODES.find((m) => m.id === heroMode) || HERO_MODES[0];

  return (
    <div className="bg-[#050608] text-[#F5F7FA]">
      {/* 1. Full-Screen Interactive 3D Three.js Hero (Awwwards / Tesla style) */}
      <section className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden obsidian-hero-bg pt-24 sm:pt-28 pb-8">
        {/* Fine architectural coordinate grid */}
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />

        {/* Real-time PBR Metallic Gold 3D Sculpture */}
        <HeroCanvas3D mode={heroMode} />

        {/* Soft left readability scrim over 3D canvas */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#050608]/55 via-[#050608]/45 to-[#050608] lg:bg-gradient-to-r lg:from-[#050608] lg:via-[#050608]/70 lg:to-transparent lg:w-[58%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-36 pointer-events-none bg-gradient-to-t from-[#050608] to-transparent"
        />

        {/* Center Editorial Copy */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 my-auto py-12 lg:py-16">
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-xs sm:text-sm font-medium text-[#F0D47A] tracking-[0.06em] mb-6"
            >
              Conakry · Afrique de l’Ouest · International
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="font-serif text-[clamp(2.55rem,5.2vw,4.65rem)] font-semibold text-white leading-[1.03] tracking-[-0.03em]"
            >
              L’ingénierie{' '}
              <span className="metallic-gold-text">digitale</span>{' '}
              de référence.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-7 text-base sm:text-lg text-white/70 max-w-xl leading-relaxed"
            >
              EINSOF DIGIT conçoit des sites web full stack dès{' '}
              <span className="text-white font-semibold tabular-nums">1 500 000 GNF</span>,
              développe des logiciels métiers sur mesure et pilote vos réseaux sociaux avec exigence.
            </motion.p>

            {/* Primary CTA + quiet secondary WhatsApp link */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <Link
                to="/contact"
                className="inline-flex items-center gap-3 px-7 py-4 metallic-gold-bg text-[#050608] text-sm font-bold shadow-[0_16px_40px_-12px_rgba(212,175,55,0.5)] hover:brightness-105 transition-all whitespace-nowrap"
              >
                Demander un devis
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-gold-line inline-flex items-center gap-2.5 text-sm font-semibold text-white/90 hover:text-white transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#F0D47A]" aria-hidden="true" />
                Discuter sur WhatsApp
              </a>
            </motion.div>
          </div>
        </div>

        {/* Bottom Interactive 3D Discipline Selector & Tariff Bar */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 border-t border-white/[0.1]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-2 sm:gap-6" role="tablist" aria-label="Explorer les pôles en 3D">
              {HERO_MODES.map((m, idx) => {
                const isActive = m.id === heroMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setHeroMode(m.id)}
                    className={`group text-left py-2 pr-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#F0D47A] text-white'
                        : 'border-transparent text-white/45 hover:text-white/80'
                    }`}
                  >
                    <span className="text-[11px] text-[#F0D47A]/80 mr-2 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-serif text-sm font-semibold">{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 sm:pr-28 lg:pr-24">
              <div className="text-left lg:text-right">
                <p className="text-sm font-bold text-[#F0D47A] tabular-nums">
                  {activeHeroInfo.price}
                </p>
                <p className="text-xs text-white/55 mt-0.5">{activeHeroInfo.detail}</p>
              </div>
              <a
                href="#presentation"
                aria-label="Défiler vers la présentation"
                className="hidden lg:inline-flex w-10 h-10 border border-white/15 items-center justify-center text-white/70 hover:border-[#F0D47A] hover:text-[#F0D47A] transition-colors shrink-0"
              >
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kinetic Obsidian Ticker */}
      <TechTicker />

      {/* 3. Architectural Manifesto & Hairline Key Figures (Zero card soup) */}
      <section id="presentation" className="bg-[#050608] py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7"
            >
              <p className="text-xs font-medium text-[#F0D47A] mb-4">
                Studio intégré · Kaloum, Conakry
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-bold text-white leading-[1.04]">
                Bâtir, automatiser et propulser votre image à l’échelle mondiale.
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-5 space-y-6"
            >
              <p className="text-base text-white/65 leading-relaxed">
                Notre équipe rassemble ingénieurs full stack, designers produit, stratèges SEO et créateurs audiovisuels autour d’une exigence unique : des livrables rapides, durables et orientés chiffre d’affaires.
              </p>
              <Link
                to="/a-propos"
                className="link-gold-line inline-flex items-center gap-2 text-sm font-semibold text-white"
              >
                Découvrir notre méthode et nos valeurs
                <ArrowRight className="w-4 h-4 text-[#F0D47A]" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          {/* Clean hairline metric grid */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/[0.1]">
            <div className="py-9 sm:pr-8 border-b lg:border-b-0 sm:border-r border-white/[0.1]">
              <p className="font-serif text-4xl sm:text-5xl font-bold text-white tabular-nums">
                <AnimatedCounter end={48} suffix="+" />
              </p>
              <p className="text-sm text-white/55 mt-3 leading-snug">
                Projets web, logiciels et campagnes livrés
              </p>
            </div>

            <div className="py-9 sm:px-8 border-b lg:border-b-0 lg:border-r border-white/[0.1]">
              <p className="font-serif text-3xl sm:text-[2.3rem] font-bold metallic-gold-text tabular-nums leading-tight">
                <AnimatedCounter end={1500000} />
                <span className="text-xs font-sans font-semibold text-[#F0D47A] ml-1.5">GNF</span>
              </p>
              <p className="text-sm text-white/55 mt-3 leading-snug">
                Tarif d’entrée réel d’un site web full stack
              </p>
            </div>

            <div className="py-9 sm:pr-8 lg:px-8 border-b sm:border-b-0 sm:border-r border-white/[0.1]">
              <p className="font-serif text-4xl sm:text-5xl font-bold text-white tabular-nums">
                <AnimatedCounter end={3000} suffix="+" />
              </p>
              <p className="text-sm text-white/55 mt-3 leading-snug">
                Clics Facebook garantis au lancement de votre site
              </p>
            </div>

            <div className="py-9 sm:pl-8">
              <p className="font-serif text-4xl sm:text-5xl font-bold text-white tabular-nums">
                <AnimatedCounter end={98} suffix="%" />
              </p>
              <p className="text-sm text-white/55 mt-3 leading-snug">
                Satisfaction client et suivi continu en Guinée
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Full-Bleed Immersive Tesla-Style Service Showcases */}
      <section className="bg-[#050608] border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#F0D47A] mb-3">
              Nos expertises
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-[1.06]">
              Trois pôles complémentaires, des tarifs transparents en GNF.
            </h2>
          </div>
          <Link
            to="/services"
            className="btn-gold-fill inline-flex items-center gap-2 px-5 py-3 border border-white/20 text-xs font-semibold text-white whitespace-nowrap self-start md:self-auto"
          >
            Comparer toutes nos offres
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-2">
          {services.map((srv, idx) => (
            <motion.div
              key={srv.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
            >
              <Link
                to={`/services/${srv.slug}`}
                className="group relative block w-full min-h-[430px] sm:min-h-[500px] overflow-hidden bg-[#0B0D12] border-y border-white/[0.08]"
              >
                {/* Full-bleed background visual */}
                <ResilientImage
                  src={srv.heroImage}
                  alt={srv.title}
                  fallbackLabel={srv.shortTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-65"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 ${
                    idx % 2 === 1
                      ? 'bg-gradient-to-l from-[#050608] via-[#050608]/80 to-[#050608]/25'
                      : 'bg-gradient-to-r from-[#050608] via-[#050608]/80 to-[#050608]/25'
                  }`}
                />

                <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 h-full min-h-[430px] sm:min-h-[500px] py-14 sm:py-20 flex flex-col justify-between">
                  <div className={`flex items-center justify-between ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                    <span className="font-serif text-5xl sm:text-7xl font-semibold text-white/15 group-hover:text-[#F0D47A]/40 transition-colors tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 group-hover:text-[#F0D47A] transition-colors">
                      Voir la grille tarifaire
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className={`max-w-xl ${idx % 2 === 1 ? 'lg:ml-auto lg:text-right' : ''}`}>
                    <p className="text-xs font-medium text-[#F0D47A] mb-2">
                      {srv.shortTitle}
                    </p>
                    <h3 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-[1.06]">
                      {srv.title}
                    </h3>
                    <p className="mt-4 text-sm sm:text-base text-white/75 leading-relaxed">
                      {srv.heroTagline}
                    </p>
                    <p className="mt-6 font-serif text-xl sm:text-2xl font-bold metallic-gold-text tabular-nums">
                      {srv.startingPriceLabel}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Circular 3D Rotating Portfolio Carousel */}
      <section className="relative bg-[#050608] py-24 sm:py-32 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 obsidian-glow-center opacity-70 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F0D47A] mb-3">
                Portfolio interactif
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-[1.06]">
                Sélection de réalisations
              </h2>
              <p className="mt-3 text-base text-white/60">
                Sites web livrés avec aperçu interactif navigable et logiciels métiers déployés. Survolez, glissez ou explorez en plein écran.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="link-gold-line inline-flex items-center gap-2 text-sm font-semibold text-white self-start md:self-auto whitespace-nowrap"
            >
              Ouvrir la galerie complète
              <ArrowRight className="w-4 h-4 text-[#F0D47A]" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4">
          {projects.length > 0 && (
            <CircularCarousel
              projects={projects}
              onSelectProject={(project) => setSelectedProject(project)}
            />
          )}
        </div>
      </section>

      {/* 6. High-Contrast Luminous White Editorial Break (Fort contraste Awwwards) */}
      <section className="bg-[#F6F7F9] text-[#050608] py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#8C6812] mb-4">
                Conakry · Intérieur du pays · International
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#050608] leading-[1.08]">
                Pensé pour la{' '}
                <span className="metallic-gold-text-dark">performance</span>{' '}
                et la sérénité.
              </h2>
              <p className="mt-5 text-base text-[#424754] leading-relaxed">
                Correction gratuite sans limite de durée des anomalies liées au développement initial, deux adresses e-mail professionnelles offertes, interlocuteur dédié et confidentialité contractuelle.
              </p>
              <div className="mt-8 pt-6 border-t border-black/10 flex flex-wrap gap-6 text-xs font-semibold text-[#050608]">
                <span>Support continu</span>
                <span aria-hidden="true" className="text-[#C89B2B]">·</span>
                <span>Code source maîtrisé</span>
                <span aria-hidden="true" className="text-[#C89B2B]">·</span>
                <span>Devis sous 24h</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                ref={bandRef}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#050608]"
              >
                <motion.div
                  style={{ y: bandY }}
                  className="absolute inset-0 -top-14 -bottom-14 will-change-transform"
                >
                  <img
                    src={PARALLAX_IMG}
                    alt="Équipe de direction EINSOF DIGIT en atelier stratégique à Conakry"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Monumental Pack Digital 3-en-1 (Obsidian + Gold Spotlight) */}
      {pack && (
        <section className="relative bg-[#050608] text-white py-24 sm:py-32 overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 grid-fade-dark opacity-60 pointer-events-none" />
          <div aria-hidden="true" className="absolute inset-0 champagne-glow-dark pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <p className="text-xs font-medium text-[#F0D47A] mb-4">
                  Département digital externalisé
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold tracking-[-0.025em] leading-[1.08]">
                  {pack.title}
                </h2>
                <p className="mt-5 text-base text-white/65 leading-relaxed">
                  {pack.subtitle}
                </p>

                <div className="mt-10 pt-8 border-t border-[#F0D47A]/35">
                  <p className="text-xs text-white/55">Forfait mensuel intégral</p>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold metallic-gold-text mt-1.5 tabular-nums tracking-[-0.02em] leading-tight">
                    {pack.priceLabel}
                  </p>
                  <p className="text-xs text-white/45 mt-2">{pack.validityNotice}</p>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <Link
                    to="/contact?service=Pack%20digital%20trois-en-un"
                    className="inline-flex items-center gap-2.5 px-7 py-4 metallic-gold-bg text-[#050608] text-sm font-bold hover:brightness-105 transition-all whitespace-nowrap"
                  >
                    Activer le Pack 3-en-1
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/services#pack-3-en-1"
                    className="link-gold-line text-sm font-semibold text-white/80 hover:text-white px-2 py-2 whitespace-nowrap"
                  >
                    Voir les détails
                  </Link>
                </div>
              </div>

              {/* Clean architectural hairline volet list (zero nested boxes) */}
              <div className="lg:col-span-7 border-t border-white/[0.12]">
                {pack.volets.map((volet) => (
                  <div
                    key={volet.code}
                    className="py-7 sm:py-8 border-b border-white/[0.12] grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline group"
                  >
                    <p className="sm:col-span-3 text-xs font-semibold text-[#F0D47A] tabular-nums">
                      {volet.code}
                    </p>
                    <div className="sm:col-span-9">
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-[#F0D47A] transition-colors">
                        {volet.title}
                      </h3>
                      <p className="text-sm sm:text-base text-white/60 mt-2 leading-relaxed">
                        {volet.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Latest SEO Blog Articles */}
      <section className="bg-[#0B0D12] border-t border-white/[0.08] py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F0D47A] mb-3">
                Journal &amp; veille SEO
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white">
                Dernières analyses du blog
              </h2>
            </div>
            <Link
              to="/blog"
              className="link-gold-line inline-flex items-center gap-2 text-sm font-semibold text-white self-start md:self-auto whitespace-nowrap"
            >
              Tous les articles
              <ArrowRight className="w-4 h-4 text-[#F0D47A]" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {articles.map((article) => (
              <article key={article.id} className="group flex flex-col h-full">
                <Link to={`/blog/${article.slug}`} className="flex flex-col h-full">
                  <div className="aspect-[16/10] overflow-hidden bg-[#11141C] border border-white/[0.08]">
                    <ResilientImage
                      src={article.coverImage}
                      alt={article.title}
                      fallbackLabel={categoryName(article.categorySlug)}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#F0D47A]/90 tabular-nums">
                        {categoryName(article.categorySlug)} · {article.readingTimeMinutes} min · {formatDateFr(article.publishedAt)}
                      </p>
                      <h3 className="font-serif text-xl font-bold text-white mt-2.5 leading-snug group-hover:text-[#F0D47A] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-sm text-white/60 mt-2.5 line-clamp-3 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-[#F0D47A] transition-colors">
                      Lire l’article
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Monumental Final Conversion Stage */}
      <section className="relative bg-[#050608] border-t border-white/[0.08] py-28 sm:py-36 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 obsidian-glow-center pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-medium text-[#F0D47A] mb-5">
            Démarrez maintenant
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold tracking-[-0.03em] text-white leading-[1.06]">
            Prêt à marquer les{' '}
            <span className="metallic-gold-text">esprits</span> ?
          </h2>
          <p className="mt-6 text-base sm:text-lg text-white/65 max-w-xl mx-auto leading-relaxed">
            Recevez votre devis personnalisé en francs guinéens (GNF) sous 24 heures ouvrées ou échangez directement avec notre équipe à Conakry.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 px-8 py-4 metallic-gold-bg text-[#050608] text-sm font-bold shadow-[0_16px_40px_-12px_rgba(212,175,55,0.5)] hover:brightness-105 transition-all whitespace-nowrap"
            >
              Demander un devis
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dark-fill inline-flex items-center gap-2.5 px-8 py-4 border border-white/25 text-white text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#F0D47A]" aria-hidden="true" />
              Discuter sur WhatsApp
            </a>
          </div>
        </div>
      </section>

      <ProjectPreviewModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
