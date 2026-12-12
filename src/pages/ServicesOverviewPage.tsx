import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { Breadcrumb } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';

export const ServicesOverviewPage: React.FC = () => {
  const { services, pack } = useSite();

  usePageSeo({
    path: '/services',
    fallbackTitle: 'Nos services digitaux & tarifs GNF | EINSOF DIGIT',
    fallbackDescription:
      'Sites web dès 1 500 000 GNF, logiciels sur mesure dès 20 000 000 GNF, réseaux sociaux dès 7 000 000 GNF/mois et Pack digital 3-en-1.',
  });

  return (
    <div className="bg-white text-[#0B0D12]">
      {/* Obsidian Header */}
      <section className="relative obsidian-hero-bg text-white border-b border-white/[0.08] py-16 sm:py-24 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 grid-fade-dark pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumb items={[{ label: 'Accueil', to: '/' }, { label: 'Services' }]} onDark />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#F0D47A] mb-4">
                Offres &amp; tarifs
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-bold text-white leading-[1.08]">
                Trois domaines d’expertise intégrés, des tarifs{' '}
                <span className="metallic-gold-text">clairs en GNF</span>.
              </h1>
              <p className="mt-5 text-base text-white/65 max-w-2xl leading-relaxed">
                Toutes nos réalisations web sont livrées full stack avec tableau de bord d’administration associé. Chaque offre fait l’objet d’un devis personnalisé valable 30 jours après recensement de vos besoins.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="p-7 bg-[#0B0D12]/90 border border-[#F0D47A]/35 text-center">
                <p className="text-xs font-medium text-[#F0D47A]">
                  Tarif d’entrée web
                </p>
                <p className="font-serif text-2xl sm:text-3xl font-bold metallic-gold-text mt-1 tabular-nums">
                  1 500 000 GNF
                </p>
                <p className="text-xs text-white/60 mt-2 leading-relaxed">
                  Montant d’entrée réel d’un site web full stack (vitrine avec tableau de bord d’administration inclus)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services detailed cards */}
      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {services.map((srv, idx) => (
            <article
              key={srv.id}
              className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E7EB] bg-white overflow-hidden"
            >
              <div
                className={`lg:col-span-5 min-h-[280px] bg-[#F5F6F8] ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <ResilientImage
                  src={srv.heroImage}
                  alt={srv.title}
                  fallbackLabel={srv.shortTitle}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#8C6812] tabular-nums">
                    Service 0{idx + 1} · {srv.shortTitle}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#0B0D12] mt-2 leading-snug">
                    {srv.title}
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-[#1E222B] leading-relaxed">
                    {srv.description}
                  </p>
                  <ul className="mt-6 space-y-2">
                    {srv.advantages.slice(0, 3).map((adv, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#5B616E]">
                        <Check className="w-4 h-4 text-[#C89B2B] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5B616E]">Tarif de référence</p>
                    <p className="font-serif text-2xl font-semibold text-[#0B0D12] tabular-nums">
                      {srv.startingPriceLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="btn-gold-fill inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B0D12] border border-[#0B0D12] text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Découvrir &amp; voir les tarifs
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/contact?service=${encodeURIComponent(srv.shortTitle)}`}
                      className="inline-flex items-center px-4 py-2.5 border border-[#E5E7EB] text-xs font-medium text-[#0B0D12] hover:border-[#C89B2B] transition-colors whitespace-nowrap"
                    >
                      Devis gratuit
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pack digital 3-en-1 */}
      {pack && (
        <section className="bg-[#0B0D12] text-white py-20 sm:py-24 border-t border-[#C89B2B]/45">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl">
              <div className="w-12 h-0.5 bg-[#E2BC56] mb-5" aria-hidden="true" />
              <p className="text-sm text-[#E2BC56] font-medium">{pack.subtitle}</p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold mt-2">{pack.title}</h2>
              <p className="font-serif text-3xl font-semibold text-[#E2BC56] tabular-nums mt-4">
                {pack.priceLabel}
              </p>
              <p className="mt-4 text-base text-white/80 leading-relaxed">{pack.description}</p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
              {pack.volets.map((v) => (
                <div key={v.code} className="p-6 border border-white/15 bg-white/[0.03]">
                  <span className="text-xs text-[#E2BC56] font-medium">{v.code}</span>
                  <h3 className="font-serif text-lg font-semibold text-white mt-1.5">{v.title}</h3>
                  <p className="mt-2.5 text-xs text-white/75 leading-relaxed">{v.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/12">
              <p className="text-xs text-white/60">{pack.validityNotice}</p>
              <Link
                to="/contact?service=Pack%20digital%20trois-en-un"
                className="btn-gold-fill inline-flex items-center gap-2 px-6 py-3 bg-[#C89B2B] border border-[#C89B2B] text-[#0B0D12] text-xs font-semibold whitespace-nowrap"
              >
                Demander une étude pour le Pack 3-en-1
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
