import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { ResilientImage } from '../components/ResilientImage';

const VALUES = [
  {
    number: '01',
    title: 'Excellence',
    description:
      'Chaque interface, chaque ligne de code et chaque vidéo produite respecte des standards élevés de finition, de performance et de durabilité.',
  },
  {
    number: '02',
    title: 'Confidentialité',
    description:
      'Vos données commerciales, dossiers clients, processus internes et stratégies demeurent strictement protégés par des engagements contractuels clairs.',
  },
  {
    number: '03',
    title: 'Résultats mesurables',
    description:
      'Nous pilotons nos actions par des indicateurs concrets : clics qualifiés, demandes de devis, positionnement Google et gains de temps opérationnels.',
  },
];

const METHODOLOGY = [
  {
    step: '01',
    title: 'Étude',
    description:
      'Analyse approfondie de votre activité, de vos objectifs commerciaux, de votre marché à Conakry ou à l’international et de vos contraintes terrain.',
  },
  {
    step: '02',
    title: 'Cahier des charges',
    description:
      'Formalisation écrite de l’arborescence, des fonctionnalités, des maquettes et du devis ferme avant le lancement de la production.',
  },
  {
    step: '03',
    title: 'Réalisation',
    description:
      'Développement full stack, tests multi-appareils, optimisation SEO technique, formation à votre tableau de bord et mise en ligne sécurisée.',
  },
  {
    step: '04',
    title: 'Maintenance',
    description:
      'Correction gratuite sans limite de durée des anomalies liées au développement initial, mises à jour continues et accompagnement évolutif.',
  },
];

const TEAM_ROLES = [
  {
    name: 'Direction & Conseil stratégique',
    role: 'Interlocuteur dédié unique',
    summary: 'Pilotage global de votre compte, validation des livrables, respect des délais et reporting exécutif.',
  },
  {
    name: 'Pôle Ingénierie Full Stack',
    role: 'Sites web, logiciels & mobile',
    summary: 'Architectes web, développeurs TypeScript et spécialistes sécurité dédiés à vos plateformes et ERP internes.',
  },
  {
    name: 'Studio Créatif & Social Media',
    role: 'Photo, vidéo & publicité',
    summary: 'Photographes et vidéastes intervenant sur site à Conakry, community managers 7j/7 et experts Meta & LinkedIn Ads.',
  },
];

export const AboutPage: React.FC = () => {
  usePageSeo({
    path: '/a-propos',
    fallbackTitle: 'À propos d’EINSOF DIGIT – Agence web à Conakry',
    fallbackDescription:
      'Découvrez l’histoire, la vision, les valeurs et la méthode en 4 temps d’EINSOF DIGIT, partenaire digital des entreprises en Guinée.',
  });

  return (
    <div className="bg-white text-[#0B0D12]">
      {/* Obsidian high-contrast header banner */}
      <section className="relative obsidian-hero-bg text-white border-b border-white/[0.08] py-16 sm:py-24 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'À propos' }]} onDark />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#F0D47A] mb-4">
                Notre agence
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-[1.06] tracking-[-0.025em]">
                Porter le niveau d’
                <span className="metallic-gold-text">exigence digitale</span> des entreprises en Guinée.
              </h1>
              <p className="mt-6 text-base text-white/80 leading-relaxed">
                Fondée à Conakry, <strong className="text-white">EINSOF DIGIT</strong> est une agence de services digitaux intégrés qui accompagne les dirigeants dans la conception de leurs sites web professionnels, le développement de leurs logiciels métiers et la gestion quotidienne de leur visibilité sur les réseaux sociaux.
              </p>
              <p className="mt-4 text-base text-white/60 leading-relaxed">
                Notre conviction est simple : les organisations africaines méritent des partenaires capables de réunir rigueur d’ingénierie, esthétique digitale haut de gamme et tarifs transparents en francs guinéens.
              </p>
            </div>
            <div className="lg:col-span-6 min-h-[300px] border border-white/15 shadow-studio-lg overflow-hidden bg-[#0B0D12]">
              <ResilientImage
                src="/src/assets/images/blog_digital_strategy_1796527859518.jpg"
                alt="Équipe EINSOF DIGIT en session de travail à Conakry"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 sm:py-24 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="p-8 sm:p-10 bg-[#F5F6F8] border border-[#E5E7EB]">
            <p className="text-xs font-medium text-[#8C6812] mb-3">Notre mission</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0B0D12]">
              Transformer la présence numérique en actif rentable.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#1E222B] leading-relaxed">
              Offrir aux PME, institutions et grands groupes guinéens des solutions full stack clés en main — autonomes, sécurisées et orientées génération de contacts — sans avoir à coordonner plusieurs prestataires isolés.
            </p>
          </div>
          <div className="p-8 sm:p-10 bg-[#0B0D12] text-white border border-[#C89B2B]/45">
            <p className="text-xs font-medium text-[#E2BC56] mb-3">Notre vision</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Devenir la référence digitale en Guinée et en Afrique de l’Ouest.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed">
              Imposer un standard durable où chaque site est rapide sur mobile 4G, chaque logiciel interne repose sur un cahier des charges irréprochable et chaque marque s’exprime avec justesse et régularité.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Nos trois valeurs fondatrices
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {VALUES.map((v) => (
              <div key={v.number} className="pt-6 border-t border-[#C89B2B]">
                <span className="text-xs font-semibold text-[#8C6812] tabular-nums">{v.number}.</span>
                <h3 className="font-serif text-2xl font-semibold text-[#0B0D12] mt-2">{v.title}</h3>
                <p className="mt-3 text-sm sm:text-base text-[#5B616E] leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-step methodology */}
      <section className="py-20 sm:py-24 bg-[#F5F6F8] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Notre méthode de travail en quatre temps
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {METHODOLOGY.map((m) => (
              <div key={m.step} className="bg-white border border-[#E5E7EB] p-7">
                <span className="font-serif text-3xl font-semibold text-[#C89B2B] tabular-nums">
                  {m.step}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mt-4">{m.title}</h3>
                <p className="mt-3 text-sm text-[#5B616E] leading-relaxed">{m.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team & dedicated contact */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="w-12 h-0.5 bg-[#C89B2B] mb-5" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              L’équipe &amp; votre interlocuteur dédié
            </h2>
            <p className="mt-3 text-base text-[#5B616E]">
              Un seul point de contact coordonne l’ensemble de nos spécialistes pour garantir clarté, réactivité et respect des délais.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {TEAM_ROLES.map((t) => (
              <div key={t.name} className="p-7 border border-[#E5E7EB] bg-[#F5F6F8]">
                <p className="text-xs font-medium text-[#8C6812]">{t.role}</p>
                <h3 className="font-serif text-xl font-semibold text-[#0B0D12] mt-2">{t.name}</h3>
                <p className="mt-3 text-sm text-[#5B616E] leading-relaxed">{t.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage area + key figures */}
      <section className="py-20 sm:py-24 bg-[#F5F6F8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C6812]">
              <MapPin className="w-4 h-4 text-[#C89B2B]" aria-hidden="true" />
              Zone d’intervention
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0D12]">
              Conakry, intérieur de la Guinée &amp; international
            </h2>
            <p className="text-base text-[#1E222B] leading-relaxed">
              À <strong>Conakry</strong>, nos équipes interviennent directement dans vos locaux pour les ateliers de cadrage, formations et séances photo/vidéo hebdomadaires (incluses dans l’abonnement réseaux sociaux).
            </p>
            <p className="text-sm sm:text-base text-[#5B616E] leading-relaxed">
              Pour l’<strong>intérieur du pays</strong> (Boké, Kamsar, Kindia, Mamou, Labé, Kankan, Siguiri, Nzérékoré), un dispositif tarifaire spécifique couvre les frais logistiques et de déplacement lors des missions sur site, précisé en toute transparence dans votre proposition commerciale. Les projets web et logiciels sont également conduits à distance pour l’Afrique de l’Ouest et l’international.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-6">
            <div className="p-7 bg-white border border-[#E5E7EB]">
              <p className="font-serif text-4xl font-semibold text-[#0B0D12]">
                <AnimatedCounter end={48} suffix="+" />
              </p>
              <p className="text-xs text-[#5B616E] mt-2">Projets livrés avec succès</p>
            </div>
            <div className="p-7 bg-white border border-[#E5E7EB]">
              <p className="font-serif text-4xl font-semibold text-[#8C6812]">
                <AnimatedCounter end={32} suffix="+" />
              </p>
              <p className="text-xs text-[#5B616E] mt-2">Entreprises accompagnées</p>
            </div>
            <div className="p-7 bg-white border border-[#E5E7EB]">
              <p className="font-serif text-4xl font-semibold text-[#0B0D12]">
                <AnimatedCounter end={8} />
              </p>
              <p className="text-xs text-[#5B616E] mt-2">Régions de Guinée couvertes</p>
            </div>
            <div className="p-7 bg-white border border-[#E5E7EB]">
              <p className="font-serif text-4xl font-semibold text-[#0B0D12]">
                <AnimatedCounter end={24} suffix="h" />
              </p>
              <p className="text-xs text-[#5B616E] mt-2">Délai moyen de réponse devis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E5E7EB] text-center">
        <div className="max-w-2xl mx-auto px-5">
          <h2 className="font-serif text-3xl font-semibold text-[#0B0D12]">
            Prêt à travailler avec notre équipe ?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5B616E]">
            Rencontrons-nous à Kaloum ou en visioconférence pour étudier votre projet.
          </p>
          <Link
            to="/contact"
            className="btn-gold-fill mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-sm font-semibold"
          >
            Prendre contact
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};
